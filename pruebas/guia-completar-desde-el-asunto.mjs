/* Prueba de la fila 1021 de docs/COLA.md (docs/1021-COMPLETAR-LA-GUIA-DESDE-EL-ASUNTO.md): con «Guía» encendida, cada tarea se completa
   desde el asunto con «Cómo se hace», «Después se espera a» y los rótulos (franja que se escribe, ↑ ↓ ✕, «+ Añadir rótulo»), igual que
   desde Ajustes. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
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
  const lista = [];
  for (const a of App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)) if (AsuntoSinHitos.es(await Hitos.hitosDe(a.nombre))) lista.push(a.nombre);
  return { A: lista[0], B: lista[1] };
}, TIPO);
console.log('   (asuntos ' + A + ' y ' + B + ')');

/* La guía de la prueba: un rótulo con dos tareas debajo, una tarea sin rótulo y una de otro caso (gris) bajo otro rótulo. */
await pagina.evaluate(async (t) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => {
    const p = pasos.filter((x) => x.listaDeTareas)[0];
    p.guion = [
      { id: 'gr-1', texto: 'Al recibirla', rotulo: true },
      { id: 'gx-1', texto: 'Recibir la petición', comoSeHace: 'Mirar el registro de entrada.' },
      { id: 'gx-2', texto: 'Anotar la petición' },
      { id: 'gx-3', texto: 'Archivar' },
      { id: 'gr-2', texto: 'Solo por teléfono', rotulo: true },
      { id: 'gx-4', texto: 'Llamar a la familia', soloSi: { campo: 'Por qué vía', valores: ['Teléfono'] } }
    ];
  }, { sinLlevar: true });
}, TIPO);
await pagina.evaluate(async ([ks, t]) => { for (const c of ks) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); } }, [[A, B], TIPO]);
await pagina.evaluate(async ([k]) => { await App.anotar(k, { via: 'PRESENCIAL', viaDato: '' }); HitosPanel.programarRepintado(); }, [A]);

const guion = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => (g.rotulo ? '[' + g.texto + ']' : g.texto)), TIPO);
const campoGuia = (id, campo) => pagina.evaluate(([t, i, c]) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === i)[0][c] || '', [TIPO, id, campo]);
const interruptor = () => pagina.locator('#ficha-guia .agi-sw');
const tarea = (texto) => pagina.locator('#ficha-guia .ash-tarea').filter({ has: pagina.locator('.agi-frase[value="' + texto + '"]') });
const franjas = () => pagina.locator('#ficha-guia .ash-rotulo').evaluateAll((l) => l.map((x) => (x.querySelector('.agr-texto') ? x.querySelector('.agr-texto').value : x.textContent)));
const orden = () => pagina.locator('#ficha-guia .ash-lista > *').evaluateAll((l) => l.map((x) => (x.classList.contains('ash-rotulo') ? '[' + (x.querySelector('.agr-texto') ? x.querySelector('.agr-texto').value : x.textContent) + ']' : x.querySelector('.agi-frase') ? x.querySelector('.agi-frase').value : '?')));
async function abrirFicha(clave) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(400);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });

await abrirFicha(B);
await abrirFicha(A);

console.log('--- apagada: nada nuevo ---');
await comprobar('1. con «Guía» apagada no hay botones nuevos ni franjas que se escriban', pagina.evaluate(() => document.querySelectorAll('#ficha-guia .agm-boton, #ficha-guia .agr, #ficha-guia .agm-anadir-rotulo').length), 0);
await comprobar('1. la ⓘ de «Cómo se hace» sigue desplegando el texto sin dejar escribirlo', (async () => {
  await pagina.locator('#ficha-guia .ash-como-boton').first().click();
  await esperar(() => document.querySelector('#ficha-guia .ash-como'));
  return pagina.evaluate(() => [document.querySelector('#ficha-guia .ash-como').textContent, document.querySelectorAll('#ficha-guia .agm-como-texto').length]);
})(), ['Mirar el registro de entrada.', 0]);
await comprobar('1. el rótulo se ve como siempre, sin campo', franjas(), ['Al recibirla']);

console.log('--- encendida: los botones ---');
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('2. cada tarea lleva «Cómo se hace», «Después se espera a: Nadie» y «Dónde se hace: Ninguno» (menos la tarea en gris) en la línea de «Cuándo se hace»', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((t) => [...t.querySelectorAll('.agc > button')].map((b) => b.textContent))),
  [['Siempre', 'Cómo se hace', 'Después se espera a: Nadie', 'Dónde se hace: Ninguno'], ['Siempre', 'Cómo se hace', 'Después se espera a: Nadie', 'Dónde se hace: Ninguno'], ['Siempre', 'Cómo se hace', 'Después se espera a: Nadie', 'Dónde se hace: Ninguno'], ['Solo si Por qué vía: Teléfono', 'Cómo se hace', 'Después se espera a: Nadie']]);
await comprobar('2. (fila 1038) con «Guía» encendida no queda la ⓘ ni el texto desplegado antes: «Cómo se hace» sale una sola vez', pagina.evaluate(() => [document.querySelectorAll('#ficha-guia .ash-como-boton').length, document.querySelectorAll('#ficha-guia .ash-como').length]), [0, 0]);
await comprobar('2. el que ya tiene «Cómo se hace» sale resaltado y los demás no', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .agm-como-boton')].map((b) => b.classList.contains('con'))), [true, false, false, false]);
await comprobar('2. ni «Papel» ni «Copia a otra carpeta» bajo las tareas', pagina.evaluate(() => /Papel|Copia a otra carpeta/.test(document.querySelector('#ficha-guia .ash-lista').innerText)), false);

console.log('--- «Cómo se hace» ---');
await tarea('Anotar la petición').locator('.agm-como-boton').click();
await esperar(() => document.querySelector('#ficha-guia .agm-como-texto'));
await comprobar('3. abre un cuadro de texto con el ejemplo', pagina.evaluate(() => [document.querySelector('#ficha-guia .agm-como-texto').placeholder, document.querySelector('#ficha-guia .agm-como-texto').value, document.querySelectorAll('.capa:not(.oculto)').length]), ['Explicación, pasos, ruta de Séneca o normativa', '', 0]);
await pagina.fill('#ficha-guia .agm-como-texto', 'Primero el nombre, después el motivo.');
await pagina.locator('#ficha-guia .agi-nota').click();   /* salir del cuadro */
await esperar(() => document.querySelector('#ficha-guia .agm-como-boton.con') && [...document.querySelectorAll('#ficha-guia .agm-como-boton.con')].length === 2);
await comprobar('3. se guarda en la guía del tipo al salir', campoGuia('gx-2', 'comoSeHace'), 'Primero el nombre, después el motivo.');
await comprobar('3. el botón queda resaltado', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .agm-como-boton')].map((b) => b.classList.contains('con'))), [true, true, false, false]);
await esperar(() => document.querySelector('#ficha-guia .agm-como-texto'));
await comprobar('3. el texto sigue en el cuadro, aún abierto', pagina.locator('#ficha-guia .agm-como-texto').inputValue(), 'Primero el nombre, después el motivo.');
await tarea('Anotar la petición').locator('.agm-como-boton').click();
await comprobar('3. pulsar otra vez el botón cierra el cuadro', pagina.evaluate(() => document.querySelectorAll('#ficha-guia .agm-como-texto').length), 0);
await abrirFicha(B);
await abrirFicha(A);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await tarea('Anotar la petición').locator('.agm-como-boton').click();
await esperar(() => document.querySelector('#ficha-guia .agm-como-texto'));
await comprobar('3. (con «Guía» encendida otra vez) el texto sigue', pagina.locator('#ficha-guia .agm-como-texto').inputValue(), 'Primero el nombre, después el motivo.');
await pagina.fill('#ficha-guia .agm-como-texto', '');
await pagina.locator('#ficha-guia .agi-nota').click();
await esperar((t) => !GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'gx-2')[0].comoSeHace, TIPO);
await comprobar('3. dejarlo vacío lo quita de la guía', campoGuia('gx-2', 'comoSeHace'), '');
await tarea('Anotar la petición').locator('.agm-como-boton').click();   /* cerrar */

console.log('--- «Después se espera a» ---');
await tarea('Archivar').locator('.agm-espera-boton').click();
await esperar(() => document.querySelector('#ficha-guia .gsh-espera-a'));
await comprobar('4. abre la lista con «Nadie» y «Familia»', pagina.evaluate(() => { const o = [...document.querySelectorAll('#ficha-guia .gsh-espera-a option')].map((x) => x.textContent); return [o[0], o.indexOf('Familia') !== -1]; }), ['Nadie', true]);
await pagina.selectOption('#ficha-guia .gsh-espera-a', { label: 'Familia' });
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'gx-3')[0].esperaA, TIPO);
await comprobar('4. se guarda en la guía al elegir', campoGuia('gx-3', 'esperaA'), 'tutor');
await esperar(() => !document.querySelector('#ficha-guia .gsh-espera-a'));
await comprobar('4. la lista se cierra y el botón dice «Familia», resaltado', tarea('Archivar').locator('.agm-espera-boton').evaluate((b) => [b.textContent, b.classList.contains('con')]), ['Después se espera a: Familia', true]);
await comprobar('4. con la guía de Ajustes se ve lo mismo', pagina.evaluate((t) => GuiaEsperaA.etiqueta(GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'gx-3')[0]), TIPO), '⏳ Familia');
await comprobar('4. y este asunto sabe a quién espera tras hacer la tarea', pagina.evaluate(async ([k, t]) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = h.guionPropio.filter((x) => x.texto === 'Archivar')[0]; return EsperaDespues.quienDice(AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(t)), g, ''); }, [A, TIPO]), 'tutor');
await tarea('Archivar').locator('.agm-espera-boton').click();
await pagina.selectOption('#ficha-guia .gsh-espera-a', { label: 'Nadie' });
await esperar((t) => !GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'gx-3')[0].esperaA, TIPO);
await comprobar('4. «Nadie» lo quita', campoGuia('gx-3', 'esperaA'), '');

console.log('--- los rótulos ---');
await comprobar('5. la lista lleva los rótulos en su sitio, también el de debajo de las tareas en gris', orden(), ['[Al recibirla]', 'Recibir la petición', 'Anotar la petición', 'Archivar', '[Solo por teléfono]', 'Llamar a la familia']);
await comprobar('5. cada franja es un campo de texto con ↑ ↓ ✕', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .agr')].map((r) => [r.querySelectorAll('input.agr-texto').length, r.querySelectorAll('.agr-subir').length, r.querySelectorAll('.agr-bajar').length, r.querySelectorAll('.agr-quitar').length])), [[1, 1, 1, 1], [1, 1, 1, 1]]);
await pagina.fill('#ficha-guia .agr[data-rotulo="gr-1"] .agr-texto', 'Nada más llegar');
await pagina.locator('#ficha-guia .agi-nota').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[0].texto === 'Nada más llegar', TIPO);
await comprobar('5. se escribe el rótulo y queda en la guía', (await guion())[0], '[Nada más llegar]');
await esperar(() => document.querySelector('#ficha-guia .agr[data-rotulo="gr-2"]'));
await pagina.locator('#ficha-guia .agr[data-rotulo="gr-2"] .agr-subir').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[3].id === 'gr-2', TIPO);
await comprobar('5. «↑» mueve solo el rótulo', guion(), ['[Nada más llegar]', 'Recibir la petición', 'Anotar la petición', '[Solo por teléfono]', 'Archivar', 'Llamar a la familia']);
await esperar(() => document.querySelectorAll('#ficha-guia .ash-lista > .ash-rotulo').length === 2);
await comprobar('5. y en el asunto «Archivar» cambia de grupo con él', pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return h.guionPropio.filter((x) => x.texto === 'Archivar')[0].grupo || ''; }, A), 'Solo por teléfono');
await pagina.locator('#ficha-guia .agr[data-rotulo="gr-2"] .agr-bajar').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[4].id === 'gr-2', TIPO);
await comprobar('5. «↓» lo vuelve a bajar', guion(), ['[Nada más llegar]', 'Recibir la petición', 'Anotar la petición', 'Archivar', '[Solo por teléfono]', 'Llamar a la familia']);

console.log('--- «+ Añadir rótulo» ---');
await pagina.locator('#ficha-guia .agm-anadir-rotulo').click();
await esperar(() => document.querySelector('#ficha-guia .agr-nuevo .agr-texto'));
await comprobar('6. pone un campo nuevo, vacío y con el cursor dentro, al final de la lista', pagina.evaluate(() => { const l = [...document.querySelectorAll('#ficha-guia .ash-lista > *')]; const n = document.querySelector('#ficha-guia .agr-nuevo .agr-texto'); return [l[l.length - 1].classList.contains('agr-nuevo'), n.value, document.activeElement === n]; }), [true, '', true]);
await pagina.locator('#ficha-guia .agi-nota').click();   /* salir sin escribir */
await esperar(() => !document.querySelector('#ficha-guia .agr-nuevo'));
await comprobar('6. un rótulo sin texto no se guarda', guion(), ['[Nada más llegar]', 'Recibir la petición', 'Anotar la petición', 'Archivar', '[Solo por teléfono]', 'Llamar a la familia']);
await pagina.locator('#ficha-guia .agm-anadir-rotulo').click();
await esperar(() => document.querySelector('#ficha-guia .agr-nuevo .agr-texto'));
await pagina.fill('#ficha-guia .agr-nuevo .agr-texto', 'Al terminar');
await pagina.locator('#ficha-guia .agi-nota').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.length === 7, TIPO);
await comprobar('6. con texto se guarda, al final de la guía', guion(), ['[Nada más llegar]', 'Recibir la petición', 'Anotar la petición', 'Archivar', '[Solo por teléfono]', 'Llamar a la familia', '[Al terminar]']);
await esperar(() => document.querySelector('#ficha-guia .agr[data-rotulo]:not([data-rotulo=""]):last-of-type'));
await comprobar('6. el último rótulo sale aunque no tenga tareas debajo', franjas(), ['Nada más llegar', 'Solo por teléfono', 'Al terminar']);
await pagina.locator('#ficha-guia .ash-lista > .agr').last().locator('.agr-quitar').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.length === 6, TIPO);
await comprobar('6. «✕» quita el rótulo de la guía y sus tareas se quedan', guion(), ['[Nada más llegar]', 'Recibir la petición', 'Anotar la petición', 'Archivar', '[Solo por teléfono]', 'Llamar a la familia']);

console.log('--- la guía de Ajustes tiene lo mismo ---');
await comprobar('7. el editor de la guía trae el «Cómo se hace», a quién se espera y los rótulos puestos desde el asunto', pagina.evaluate((t) => { const g = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion; return [g[0].texto, g[0].rotulo, g.filter((x) => x.id === 'gx-1')[0].comoSeHace]; }, TIPO), ['Nada más llegar', true, 'Mirar el registro de entrada.']);

console.log('--- solo consultar y asunto cerrado: no sale nada ---');
await pagina.evaluate(() => { window.__sc = SoloConsulta.activo; SoloConsulta.activo = () => true; AsuntoSinHitos.repintar(); });
await comprobar('8. en «solo consultar» no sale el interruptor ni nada nuevo', pagina.evaluate(() => document.querySelectorAll('#ficha-guia .agi-sw, #ficha-guia .agm-boton, #ficha-guia .agr, #ficha-guia .agm-anadir-rotulo').length), 0);
await pagina.evaluate(() => { SoloConsulta.activo = window.__sc; AsuntoSinHitos.repintar(); });

console.log('--- el otro asunto del tipo no cambia solo ---');
await abrirFicha(B);
await comprobar('9. sin «Guía», el otro asunto sigue sin botones', pagina.evaluate(() => document.querySelectorAll('#ficha-guia .agm-boton').length), 0);

await comprobar('sin errores de consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' comprobación(es) fallan.'); process.exit(1); }
console.log('\nTodas las comprobaciones de completar la guía desde el asunto pasan.');
