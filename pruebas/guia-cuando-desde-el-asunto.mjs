/* Prueba de la fila 924 de docs/COLA.md (docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md): «Cuándo se hace» de cada tarea desde el
   asunto, con «Guía» encendido: el botón «Siempre» / «Solo si…», el panel sin ventana, el dato que se busca escribiendo (nunca
   un desplegable con todos), «+ Crear el dato», «Por qué vía», la herencia al escribir una tarea entre dos y lo que cambia (y lo
   que no) en este asunto y en los demás. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1300 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 3 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const { A, B } = await pagina.evaluate(async (t) => {
  const lista = [], otros = [];
  for (const a of App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)) (AsuntoSinHitos.es(await Hitos.hitosDe(a.nombre)) ? lista : otros).push(a.nombre);
  return { A: lista[0], B: lista[1] };
}, TIPO);
console.log('   (asuntos ' + A + ' y ' + B + ')');

/* La guía de la prueba: cuatro tareas (la tercera y la cuarta, con la misma condición) y dos más de otros casos. */
const CLASE = await pagina.evaluate((k) => SoloSi.valoresDe(App.E.listaAbiertos.filter((x) => x.nombre === k)[0]).campos['Clase del tercero'], A);
await pagina.evaluate(async ([t, clase]) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => {
    const p = pasos.filter((x) => x.listaDeTareas)[0];
    p.guion = [
      { id: 'gx-1', texto: 'Recibir la petición' },
      { id: 'gx-2', texto: 'Anotar la clase del tercero', soloSi: { campo: 'Clase del tercero', valores: [clase] } },
      { id: 'gx-3', texto: 'Llamar a la familia', soloSi: { campo: 'Por qué vía', valores: ['Teléfono'] } },
      { id: 'gx-4', texto: 'Dejar constancia de la llamada', soloSi: { campo: 'Por qué vía', valores: ['Teléfono'] } },
      { id: 'gx-5', texto: 'Archivar' }
    ];
  }, { sinLlevar: true });
}, [TIPO, CLASE]);
/* Los dos asuntos nacen de nuevo con esa guía (así sus tareas son solo las de la prueba). */
await pagina.evaluate(async ([ks, t]) => { for (const c of ks) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); } }, [[A, B], TIPO]);
/* Un dato de lista de otro tipo del centro (para encontrarlo al escribir) y la vía del asunto A: en persona. */
await pagina.evaluate(async (t) => {
  const otro = App.E.tipos.map((x) => x.tipo).filter((x) => x !== t)[0];
  await ListaNuevoListas.escribirCampo(otro, { nuevo: true, nombre: 'Motivo de la baja', valores: ['Traslado', 'Cambio de centro', 'A petición'] });
}, TIPO);
async function ponerVia(clave, via) { await pagina.evaluate(async ([k, v]) => { await App.anotar(k, { via: v, viaDato: '' }); HitosPanel.programarRepintado(); }, [clave, via]); }   /* como al guardar «Lo pide» (js/ficha-bloques.js) */
await ponerVia(A, 'PRESENCIAL');

const guion = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => [g.texto, g.soloSi ? g.soloSi.campo + '=' + g.soloSi.valores.join('/') : '']), TIPO);
const propiosCond = (k) => pagina.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return (h.guionPropio || []).map((x) => x.texto + '|' + (x.soloSi ? x.soloSi.campo + '=' + x.soloSi.valores.join('/') : '')); }, k);
const interruptor = () => pagina.locator('#ficha-guia .agi-sw');
const tarea = (texto) => pagina.locator('#ficha-guia .ash-tarea').filter({ has: pagina.locator('.agi-frase[value="' + texto + '"]') });
async function abrirFicha(clave) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(400);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const textosVisibles = () => pagina.locator('#ficha-guia .ash-tarea:not(.agi-gris)').evaluateAll((l) => l.map((x) => (x.querySelector('.agi-frase') ? x.querySelector('.agi-frase').value : x.querySelector('.ash-texto-tarea').textContent)));

await abrirFicha(B);
const antesDeB = await propiosCond(B);
await abrirFicha(A);

console.log('--- apagado ---');
await comprobar('1. apagado se ve la condición de la tarea que sale, sin botón', pagina.evaluate(() => [document.querySelectorAll('#ficha-guia .agc-boton').length, [...document.querySelectorAll('#ficha-guia .agc-apagada')].map((x) => x.textContent)]), [0, ['Solo si el tercero es ' + CLASE]]);
await comprobar('1. la tarea de «Por qué vía: Teléfono» no sale en un asunto que llegó en persona', textosVisibles(), ['Recibir la petición', 'Anotar la clase del tercero', 'Archivar']);

console.log('--- encendido: el botón de cada tarea ---');
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('2. cada tarea de la guía lleva su botón', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((t) => t.querySelector('.agc-boton') ? t.querySelector('.agc-boton').textContent : null)),
  ['Siempre', 'Solo si el tercero es ' + CLASE, 'Solo si Por qué vía: Teléfono', 'Solo si Por qué vía: Teléfono', 'Siempre']);
await comprobar('2. la de otro caso sale en gris y dice cuál', pagina.evaluate(() => { const g = document.querySelectorAll('#ficha-guia .ash-tarea.agi-gris'); return [g.length, /Otro caso: Solo si Por qué vía: Teléfono/.test(g[0].innerText)]; }), [2, true]);

console.log('--- el panel y el buscador de datos ---');
await tarea('Recibir la petición').locator('.agc-boton').click();
await esperar(() => document.querySelector('#ficha-guia .agc-panel'));
await comprobar('3. el panel dice «¿Cuándo se hace esta tarea?», con «Siempre» elegido', pagina.evaluate(() => [document.querySelector('#ficha-guia .agc-panel h4').textContent, document.querySelector('#ficha-guia .agc-modo[value="siempre"]').checked, !document.querySelector('#ficha-guia .agc-buscar')]), ['¿Cuándo se hace esta tarea?', true, true]);
await pagina.locator('#ficha-guia .agc-modo[value="solo"]').check();
await esperar(() => document.querySelector('#ficha-guia .agc-buscar'));
const sugerido = () => pagina.evaluate(() => ({ grupos: [...document.querySelectorAll('#ficha-guia .agc-sug .agc-grupo')].map((x) => x.textContent), datos: [...document.querySelectorAll('#ficha-guia .agc-dato')].map((x) => x.dataset.dato), crear: !!document.querySelector('#ficha-guia .agc-crear-boton') }));
const s0 = await sugerido();
await comprobar('3. sin escribir salen los de siempre y la línea de los demás, sin crear', [s0.grupos.filter((g) => g !== 'De este tipo de asunto'), ['Por qué vía', 'Clase del tercero', 'Enseñanza del alumno'].every((n) => s0.datos.indexOf(n) !== -1), s0.crear],
  [['Siempre disponibles', 'Los demás datos del centro salen al escribir.'], true, false]);
await comprobar('3. sin escribir no sale un dato que es de otro tipo', s0.datos.indexOf('Motivo de la baja'), -1);
await comprobar('3. cada dato enseña sus valores entre paréntesis', pagina.locator('#ficha-guia .agc-dato[data-dato="Por qué vía"]').innerText(), 'Por qué vía (Teléfono, Correo electrónico, iPasen / Séneca, En persona)');

await pagina.fill('#ficha-guia .agc-buscar', 'baja');
await esperar(() => document.querySelector('#ficha-guia .agc-dato[data-dato="Motivo de la baja"]'));
const s1 = await sugerido();
await comprobar('4. al escribir «baja» sale «Motivo de la baja», con su grupo (y, como no es un nombre exacto, «+ Crear»)', [s1.datos, s1.grupos.indexOf('Otros datos de lista del centro') !== -1, s1.crear], [['Motivo de la baja'], true, true]);
await comprobar('4. y con sus valores', pagina.locator('#ficha-guia .agc-dato[data-dato="Motivo de la baja"]').innerText(), 'Motivo de la baja (Traslado, Cambio de centro, A petición)');
const todosDeLista = await pagina.evaluate(async (t) => {
  const permitidos = [...TextoCondicional.camposDeLista(t).map((c) => c.nombre), 'Por qué vía', 'Clase del tercero', 'Enseñanza del alumno', ...(App.E.campos.propios || []).filter((p) => p.clase === 'lista').map((p) => p.nombre)];
  const salida = [];
  for (const q of ['', 'a', 'e', 'fecha', 'importe', 'nombre', 'baja']) salida.push(...AsuntoGuiaCuando.sugerencias(t, q).html.match(/data-dato="[^"]*"/g) || []);
  return salida.map((x) => x.slice(11, -1)).filter((n) => permitidos.indexOf(n) === -1);
}, TIPO);
await comprobar('4. nunca sale un dato que no sea una lista cerrada de valores', todosDeLista, []);

console.log('--- crear el dato ---');
await pagina.fill('#ficha-guia .agc-buscar', 'Motivo de la baja del alumno');
await esperar(() => document.querySelector('#ficha-guia .agc-crear-boton'));
const sp = await sugerido();
await comprobar('5. con un parecido a la vista, «+ Crear» avisa de mirarlo antes', [sp.datos, await pagina.locator('#ficha-guia .agc-crear').innerText()],
  [['Motivo de la baja'], '+ Crear el dato «Motivo de la baja del alumno» Mira antes si alguno de los de arriba ya sirve.']);
await pagina.fill('#ficha-guia .agc-buscar', 'Qué certificado pide');
await esperar(() => document.querySelector('#ficha-guia .agc-crear-boton') && !document.querySelector('#ficha-guia .agc-dato'));
await comprobar('5. sin parecidos no hay aviso', pagina.locator('#ficha-guia .agc-crear').innerText(), '+ Crear el dato «Qué certificado pide»');
await pagina.locator('#ficha-guia .agc-crear-boton').click();
await esperar(() => document.querySelector('.ln-capa #ln-nombre'));
await comprobar('5. el cuadro trae el nombre ya escrito y pide los valores', pagina.evaluate(() => [document.querySelector('#ln-nombre').value, !!document.querySelector('#ln-opciones')]), ['Qué certificado pide', true]);
await pagina.fill('#ln-opciones', 'Normal\nCon horario');
await pagina.click('#ln-crear');
await esperar(() => document.querySelector('#ficha-guia .agc-cambiar'));
await comprobar('5. queda elegido, con sus valores como casillas y «Cambiar»', pagina.evaluate(() => [document.querySelector('#ficha-guia .agc-solo b').textContent, [...document.querySelectorAll('#ficha-guia .agc-valor')].map((x) => x.textContent.trim())]), ['Qué certificado pide', ['Normal', 'Con horario']]);
await comprobar('5. es un dato de lista de este tipo', pagina.evaluate((t) => TextoCondicional.camposDeLista(t).filter((c) => c.nombre === 'Qué certificado pide').map((c) => c.valores), TIPO), [['Normal', 'Con horario']]);

console.log('--- marcar el valor ---');
await pagina.locator('#ficha-guia .agc-valor-caja[value="Normal"]').check();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[0].soloSi, TIPO);
await comprobar('6. la condición queda en la guía del tipo', (await guion())[0], ['Recibir la petición', 'Qué certificado pide=Normal']);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return h.guionPropio.some((x) => x.texto === 'Recibir la petición' && x.soloSi); }, A);
await comprobar('6. y en este asunto', (await propiosCond(A))[0], 'Recibir la petición|Qué certificado pide=Normal');
await comprobar('6. el otro asunto del tipo no ha cambiado', propiosCond(B), antesDeB);
await esperar(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].some((x) => x.querySelector('.agi-frase').value === 'Recibir la petición' && x.querySelector('.agc-boton.con')));
await comprobar('6. el botón dice la condición', tarea('Recibir la petición').locator('.agc-boton').innerText(), 'Solo si Qué certificado pide: Normal');
await comprobar('6. con el dato sin rellenar sale en amarillo, «Falta: Qué certificado pide»', tarea('Recibir la petición').locator('.ash-falta').innerText(), 'Falta: Qué certificado pide');
await tarea('Recibir la petición').locator('.ash-falta').click();
await esperar(() => document.querySelector('#ficha-guia .ash-rellenar-valor'));
await pagina.selectOption('#ficha-guia .ash-rellenar-valor', 'Con horario');
await esperar(() => { const t = [...document.querySelectorAll('#ficha-guia .ash-tarea')].filter((x) => x.querySelector('.agi-frase') && x.querySelector('.agi-frase').value === 'Recibir la petición')[0]; return t && t.classList.contains('agi-gris'); });
await comprobar('6. con el dato en otro valor, la tarea no sale: en gris, con su motivo', tarea('Recibir la petición').locator('.agi-motivo').innerText(), 'Otro caso: Solo si Qué certificado pide: Normal');
await comprobar('6. y no cuenta en el panel', pagina.locator('#ficha-guia .ash-cuenta').innerText().then((t) => /de 2 tareas/.test(t)), true);

console.log('--- Por qué vía ---');
await comprobar('7. en un asunto que llegó en persona, la tarea de «Teléfono» está en gris', tarea('Llamar a la familia').evaluate((x) => x.classList.contains('agi-gris')), true);
await ponerVia(A, 'TELEFONO');
await esperar(() => { const t = [...document.querySelectorAll('#ficha-guia .ash-tarea')].filter((x) => x.querySelector('.agi-frase') && x.querySelector('.agi-frase').value === 'Llamar a la familia')[0]; return t && !t.classList.contains('agi-gris'); });
await comprobar('7. al llegar por teléfono, sale con su casilla', tarea('Llamar a la familia').locator('.ash-casilla').isEnabled(), true);
await ponerVia(A, '');
await esperar(() => document.querySelector('#ficha-guia .ash-falta[data-campo="Por qué vía"]'));
await comprobar('7. con la vía sin apuntar sale en amarillo «Falta: Por qué vía»', tarea('Llamar a la familia').locator('.ash-falta').innerText(), 'Falta: Por qué vía');
await ponerVia(A, 'PRESENCIAL');
await esperar(() => !document.querySelector('#ficha-guia .ash-falta[data-campo="Por qué vía"]'));

console.log('--- una tarea escrita entre dos ---');
await tarea('Llamar a la familia').locator('.agi-debajo').click();
await esperar(() => document.querySelector('#ficha-guia .agc-ins-texto'));
await comprobar('8. entre dos con la misma condición, avisa de que la hereda', pagina.locator('#ficha-guia .agc-insertar .agc-nota').innerText(), 'Nace con la condición de las de su lado: Solo si Por qué vía: Teléfono.');
await pagina.fill('#ficha-guia .agc-ins-texto', 'Anotar lo que dice la familia');
await pagina.keyboard.press('Enter');
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.some((g) => g.texto === 'Anotar lo que dice la familia'), TIPO);
await comprobar('8. la tarea escrita entre dos hereda la condición y queda en su sitio', (await guion()).map((g) => g.join('|')).slice(2, 5), ['Llamar a la familia|Por qué vía=Teléfono', 'Anotar lo que dice la familia|Por qué vía=Teléfono', 'Dejar constancia de la llamada|Por qué vía=Teléfono']);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return h.guionPropio.some((x) => x.texto === 'Anotar lo que dice la familia'); }, A);
await comprobar('8. llega a este asunto con su condición', (await propiosCond(A)).filter((x) => /^Anotar lo que/.test(x)), ['Anotar lo que dice la familia|Por qué vía=Teléfono']);
await comprobar('8. el otro asunto no la recibe', propiosCond(B), antesDeB);

await tarea('Archivar').locator('.agi-debajo').click();
await esperar(() => document.querySelector('#ficha-guia .agc-ins-texto'));
await comprobar('9. al final de la lista nace en «Siempre»', pagina.locator('#ficha-guia .agc-insertar .agc-nota').innerText(), 'Nace en «Siempre».');
await pagina.fill('#ficha-guia .agc-ins-texto', 'Avisar a Jefatura');
await pagina.keyboard.press('Enter');
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.some((g) => g.texto === 'Avisar a Jefatura'), TIPO);
await comprobar('9. la de debajo de «Archivar» queda sin condición', (await guion()).filter((g) => g[0] === 'Avisar a Jefatura'), [['Avisar a Jefatura', '']]);
await tarea('Recibir la petición').locator('.agi-debajo').click();
await esperar(() => document.querySelector('#ficha-guia .agc-ins-texto'));
await comprobar('9. entre dos con condición distinta nace en «Siempre»', pagina.locator('#ficha-guia .agc-insertar .agc-nota').innerText(), 'Nace en «Siempre».');
await pagina.locator('#ficha-guia .agc-ins-cancelar').click();

console.log('--- cambiar los valores y volver a «Siempre» ---');
if (!(await pagina.locator('#ficha-guia .agc-valor-caja').count())) await tarea('Recibir la petición').locator('.agc-boton').click();   /* el panel sigue abierto desde antes: pulsar el botón lo cerraría */
await esperar(() => document.querySelector('#ficha-guia .agc-valor-caja'));
await pagina.locator('#ficha-guia .agc-valor-caja[value="Con horario"]').check();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[0].soloSi.valores.length === 2, TIPO);
await comprobar('10. se pueden marcar varios valores', (await guion())[0], ['Recibir la petición', 'Qué certificado pide=Normal/Con horario']);
await pagina.locator('#ficha-guia .agc-modo[value="siempre"]').check();
await esperar((t) => !GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[0].soloSi, TIPO);
await comprobar('10. «Siempre» quita la condición de la guía', (await guion())[0], ['Recibir la petición', '']);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return !h.guionPropio[0].soloSi; }, A);
await comprobar('10. y de este asunto', (await propiosCond(A))[0], 'Recibir la petición|');
await comprobar('10. el otro asunto sigue igual', propiosCond(B), antesDeB);

console.log('--- dos datos a la vez: se respetan ---');
await pagina.evaluate(async (t) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => {
    const g = pasos.filter((x) => x.listaDeTareas)[0].guion.filter((x) => x.texto === 'Archivar')[0];
    g.soloSi = { campo: 'Qué certificado pide', valores: ['Normal'], ademas: [{ campo: 'Por qué vía', valores: ['Teléfono'] }] };
  }, { sinLlevar: true });
}, TIPO);
await abrirFicha(B);
await abrirFicha(A);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await tarea('Archivar').locator('.agc-boton').click();
await esperar(() => document.querySelector('#ficha-guia .agc-panel'));
await comprobar('11. se enseña la segunda condición, y que se cambia en la pantalla grande', pagina.locator('#ficha-guia .agc-panel .agc-nota').innerText(), 'Además, solo si Por qué vía: Teléfono. Esto se cambia en la pantalla grande de la guía.');
await pagina.locator('#ficha-guia .agc-valor-caja[value="Con horario"]').check();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((x) => x.texto === 'Archivar')[0].soloSi.valores.length === 2, TIPO);
await comprobar('11. al cambiar los valores no se pierde la segunda', pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((x) => x.texto === 'Archivar')[0].soloSi.ademas, TIPO), [{ campo: 'Por qué vía', valores: ['Teléfono'] }]);

console.log('--- lo demás sigue como antes ---');
await abrirFicha(B);
await comprobar('12. en el otro asunto, con «Guía» apagado, no hay botones', pagina.evaluate(() => document.querySelectorAll('#ficha-guia .agc-boton, #ficha-guia .agc-panel').length), 0);
await comprobar('12. la pantalla grande de la guía ofrece «Por qué vía» entre sus datos', pagina.evaluate((t) => { GuiasCuando.ponerTipo(t, { conClase: true }); return GuiasCuando.campos().map((c) => c.nombre).indexOf('Por qué vía') !== -1; }, TIPO), true);

await comprobar('sin errores de consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' comprobación(es) fallan.'); process.exit(1); }
console.log('\nTodas las comprobaciones de «Cuándo se hace» desde el asunto pasan.');
