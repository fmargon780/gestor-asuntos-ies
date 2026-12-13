/* Prueba de la fila 944 de docs/COLA.md (docs/944-RELLENAR-DATOS-Y-COMPROBAR.md): las acciones «Rellenar datos del asunto» y «Comprobar» de la
   tarea de la guía. En la guía, «¿Qué datos?» y «¿Qué datos se enseñan?» se buscan escribiendo y admiten varios; en el asunto, Rellenar enseña
   los datos para rellenarlos ahí mismo y se marca sola con todos puestos; Comprobar enseña los datos con su valor («(sin dato)») y
   «Está bien» / «Falta algo». Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1200 } });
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

const TIPO = 'PREGUNTAR MOTIVO LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const A = await pagina.evaluate((t) => App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)[0].nombre, TIPO);

const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const fila = (n) => pagina.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const hechas = () => pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).map((g) => !!g.hecho); }, A);
const registro = (frase) => pagina.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [A, frase]);
const guiaAyuda = (id) => pagina.evaluate(([t, i]) => { const g = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((x) => x.id === i)[0]; return g && g.ayuda ? [g.ayuda.tipo, g.ayuda.datos || g.ayuda.ver || null] : null; }, [TIPO, id]);
async function abrirFicha() {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + A + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(1200);
}

console.log('--- el asunto: las dos acciones ---');
await abrirFicha();
await comprobar('1. las cinco tareas; las de acción enseñan su resumen', pagina.locator('#ficha-guia .ash-tarea').evaluateAll((l) => l.map((x) => (x.querySelector('.ay-resumen') || {}).textContent || '')),
  ['Rellenar datos del asunto · Motivo de la consulta', '', 'Comprobar · DNI del alumnado o del personal, Fecha de nacimiento', 'Comprobar · Ninguno', '']);
await comprobar('1. Rellenar enseña el dato con una respuesta por botón, ninguna elegida, y todavía no está hecha', [await fila(0).locator('button[data-ad-valor]').allInnerTexts(), await fila(0).locator('button.boton-principal').count(), (await hechas())[0]], [['A petición', 'Traslado', 'Fallecimiento'], 0, false]);
await comprobar('1. la tarea que solo sale con «Traslado» todavía dice «Falta: …»', texto(fila(1).locator('.ash-falta, .ay-falta, .ash-sf').first()).catch(() => ''), await texto(fila(1).locator('.ash-falta, .ay-falta, .ash-sf').first()).catch(() => ''));

console.log('--- Rellenar: contestar el dato ---');
await pagina.locator('#ficha-guia .ash-anadir-texto').fill('dos');
await fila(0).locator('button[data-ad-valor="Traslado"]').click();
await esperar(() => (document.querySelectorAll('#ficha-guia .ash-tarea')[0] || document.body).classList.contains('hecha'));
await pagina.waitForTimeout(600);
await comprobar('2. al contestar con todos los datos puestos, la tarea se marca sola', (await hechas())[0], true);
await comprobar('2. la línea verde dice el dato con su valor, la fecha y quién', (await fila(0).locator('.guion-hecha-linea').allInnerTexts()).map((t) => /^✔ Motivo de la consulta: Traslado · \d+-[a-z]{3}-\d{4} · .+$/.test(t.trim())), [true]);
await comprobar('2. y el Registro lo apunta', (await registro('Preguntar el motivo')).filter((t) => /Motivo de la consulta: Traslado/.test(t)).length, 1);
await comprobar('2. lo que se estaba escribiendo en «Añadir tarea» no se pierde al repintar', pagina.locator('#ficha-guia .ash-anadir-texto').inputValue(), 'dos');
await pagina.locator('#ficha-guia .ash-anadir-texto').fill('');
await comprobar('2. al momento sale la tarea que depende de esa respuesta, sin «Falta»', (await texto(fila(1))).indexOf('Falta:'), -1);
await pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await DatosDelAsunto.guardar(a, 'Motivo de la consulta', '', ['A petición', 'Traslado', 'Fallecimiento']); }, A);
await abrirFicha();
await comprobar('2. vaciar el dato después no la desmarca', (await hechas())[0], true);

console.log('--- Comprobar: los datos y «Falta algo» ---');
await comprobar('3. enseña los datos con su valor y «(sin dato)» donde falta', texto(fila(2).locator('.ad-datos-linea')), 'DNI del alumnado o del personal: (sin dato) · Fecha de nacimiento: (sin dato)');
await comprobar('3. con «Ninguno» no enseña ningún dato, solo los dos botones', [await fila(3).locator('.ad-datos-linea').count(), await fila(3).locator('[data-hecha]').allInnerTexts()], [0, ['Está bien', 'Falta algo']]);
await fila(2).locator('[data-hecha="falta"]').click();
await esperar(() => document.querySelector('.th-capa .th-cuadro'));
await pagina.locator('#th-nota').fill('DNI caducado');
await pagina.locator('#th-ok').click();
await esperar(() => !document.querySelector('.th-capa'));
await pagina.waitForTimeout(700);
await comprobar('3. «Falta algo» deja la tarea sin hacer, en rojo, con lo escrito', [(await hechas())[2], (await fila(2).locator('.guion-falta-linea').allInnerTexts()).map((t) => /^Falta: DNI caducado · \d+-[a-z]{3}-\d{4} · .+$/.test(t.trim()))], [false, [true]]);
await comprobar('3. y el Registro lo apunta', (await registro('Comprobar la identidad')).filter((t) => /falta: DNI caducado/.test(t)).length, 1);
await fila(2).locator('[data-hecha="esta-bien"]').click();
await esperar(() => (document.querySelectorAll('#ficha-guia .ash-tarea')[2] || document.body).classList.contains('hecha'));
await pagina.waitForTimeout(600);
await comprobar('3. «Está bien» la marca hecha («✔ Comprobado») y quita lo rojo', [(await hechas())[2], (await fila(2).locator('.guion-hecha-linea').allInnerTexts()).map((t) => /^✔ Comprobado/.test(t.trim())), await fila(2).locator('.guion-falta-linea').count()], [true, [true], 0]);
await comprobar('3. y el Registro lo apunta', (await registro('Comprobar la identidad')).filter((t) => /Comprobado/.test(t)).length, 1);
await fila(2).locator('.ash-casilla').uncheck();
await pagina.waitForTimeout(900);
await comprobar('3. desmarcar la casilla quita la línea verde', [(await hechas())[2], await fila(2).locator('.guion-hecha-linea').count()], [false, 0]);
await fila(2).locator('.ash-casilla').check();
await esperar(() => (document.querySelectorAll('#ficha-guia .ash-tarea')[2] || document.body).classList.contains('hecha'));
await pagina.waitForTimeout(700);
await comprobar('3. marcar la casilla a mano = «Está bien»: queda hecha con la línea verde «✔ Comprobado»', [(await hechas())[2], (await fila(2).locator('.guion-hecha-linea').allInnerTexts()).map((t) => /^✔ Comprobado: está bien · \d+-[a-z]{3}-\d{4} · .+$/.test(t.trim())), await fila(2).locator('.guion-falta-linea').count()], [true, [true], 0]);
await comprobar('3. y el Registro lo apunta (dos «Comprobado»: el botón y la casilla)', (await registro('Comprobar la identidad')).filter((t) => /Comprobado/.test(t)).length, 2);
await fila(2).locator('.ash-casilla').uncheck();
await pagina.waitForTimeout(900);
await comprobar('3. y desmarcarla otra vez la deja sin hacer y sin línea', [(await hechas())[2], await fila(2).locator('.guion-hecha-linea').count()], [false, 0]);

console.log('--- Rellenar se marca sola si se rellena desde otro sitio ---');
await pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await Hitos.cambiar((d) => { const h = AsuntoSinHitos.hitoDe(d.porAsunto[k].hitos); delete h.guionHecho['dm-d1']; return d; }); }, A);
await abrirFicha();
await comprobar('4. con el dato ya puesto, la tarea sin hacer se vuelve a marcar sola al abrir', (await hechas())[0], true);
await pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await Hitos.cambiar((d) => { const h = AsuntoSinHitos.hitoDe(d.porAsunto[k].hitos); delete h.guionHecho['dm-d1']; return d; }); }, A);
await abrirFicha();
await pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await DatosDelAsunto.guardar(a, 'Motivo de la consulta', 'Fallecimiento', ['A petición', 'Traslado', 'Fallecimiento']); }, A);
await esperar(() => (document.querySelectorAll('#ficha-guia .ash-tarea')[0] || document.body).classList.contains('hecha'));
await comprobar('4. con el dato puesto desde otro sitio (sin volver a abrir el asunto), la tarea se marca sola', (await hechas())[0], true);

console.log('--- con «Guía» encendido: las preguntas de la guía ---');
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await fila(4).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await comprobar('5. en «Sin documento» salen Rellenar datos del asunto y Comprobar con su línea', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel .ay-eleccion')].filter((x) => /Rellenar|Comprobar/.test(x.querySelector('b').textContent)).map((x) => x.innerText.replace(/\s+/g, ' ').trim())),
  ['Rellenar datos del asunto Pide los datos que se elijan dentro de la tarea y se marca cuando están todos puestos.', 'Comprobar Enseña los datos que se eligen para compararlos con el papel, con «Está bien» y «Falta algo».']);
await pagina.locator('#ficha-guia [data-ay-pon="rellenar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-dato-nuevo="datos"]'));
await comprobar('5. Rellenar pregunta «¿Qué datos?» y la tarea dice «Falta: qué datos»', [await texto(pagina.locator('#ficha-guia .ay-pregunta-titulo')), await guiaAyuda('dm-d5')], ['¿Qué datos?', ['rellenar', null]]);
await comprobar('5. se buscan escribiendo: el datalist lleva los datos de lista del centro', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel datalist option')].map((o) => o.value).indexOf('Motivo de la consulta') !== -1), true);
const buscador = pagina.locator('#ficha-guia .ay-panel [data-ay-dato-nuevo="datos"]');
await buscador.fill('Motivo de la consulta');
await buscador.blur();
await esperar(() => document.querySelector('#ficha-guia .ay-panel .ay-chip'));
await comprobar('5. se elige el dato: queda como etiqueta y se guarda en la guía', [await pagina.locator('#ficha-guia .ay-panel .ay-chip').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').replace(' ×', '').trim())), await guiaAyuda('dm-d5')], [['Motivo de la consulta'], ['rellenar', ['Motivo de la consulta']]]);
await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar-dato]').first().click();
await esperar(() => !document.querySelector('#ficha-guia .ay-panel .ay-chip'));
await buscador.fill('Motivo de la consult'); await buscador.blur();
await esperar(() => document.querySelector('#cuadro-titulo') && /parecido/.test(document.querySelector('#cuadro-titulo').textContent) && getComputedStyle(document.getElementById('capa')).display !== 'none');
await comprobar('5. un nombre que se parece a uno que ya hay pregunta antes de crear otro', pagina.evaluate(() => [document.getElementById('cuadro-titulo').textContent, document.getElementById('cuadro-cuerpo').innerText.indexOf('Motivo de la consulta') !== -1]), ['Ya hay un dato parecido', true]);
await pagina.locator('#cuadro-aceptar').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel .ay-chip'));
await comprobar('5. «Usar …» elige el que ya había, sin crear un duplicado', [await pagina.locator('#ficha-guia .ay-panel .ay-chip').count(), await pagina.evaluate(() => CamposListaDatos.lista().then((l) => l.filter((c) => /^Motivo/.test(c.nombre)).length))], [1, 1]);
await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar-dato]').first().click();
await esperar(() => !document.querySelector('#ficha-guia .ay-panel .ay-chip'));
await comprobar('5. «×» quita el dato', guiaAyuda('dm-d5'), ['rellenar', null]);
await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar]').click();
await pagina.waitForTimeout(700);
await fila(4).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await pagina.locator('#ficha-guia [data-ay-pon="comprobar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-datos-campo="ver"]'));
await comprobar('6. Comprobar pregunta «¿Qué datos se enseñan?» con «Ninguno»', [await texto(pagina.locator('#ficha-guia .ay-pregunta-titulo')), await pagina.locator('#ficha-guia .ay-panel [data-ay-ninguno]').count()], ['¿Qué datos se enseñan?', 1]);
const ver = pagina.locator('#ficha-guia .ay-panel [data-ay-dato-nuevo="ver"]');
await ver.fill('Domicilio'); await ver.blur();
await esperar(() => document.querySelector('#ficha-guia .ay-panel .ay-chip'));
await comprobar('6. se eligen datos de la persona y se guarda', guiaAyuda('dm-d5'), ['comprobar', ['Domicilio']]);
await pagina.locator('#ficha-guia .ay-panel [data-ay-ninguno]').check();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-ninguno]:checked') && !document.querySelector('#ficha-guia .ay-panel .ay-chip'));
await comprobar('6. «Ninguno» lo deja sin datos', guiaAyuda('dm-d5'), ['comprobar', ['ninguno']]);

await comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
