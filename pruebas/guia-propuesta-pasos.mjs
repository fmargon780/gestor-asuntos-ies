/* Prueba de la fila 899 de docs/COLA.md (docs/899-REVISAR-LA-GUIA-PASO-A-PASO.md): la guía propuesta por Claude, tarea a tarea y paso a paso.
   Chromium real, copia de pruebas (?demo=1&auto=1, disco falso: nunca se tocan datos reales). Los tipos y propuestas de la demostración están en
   js/demo/datos-guia-propuesta.js y datos-biblioteca/guias-propuestas-demo.json.
   Casos: los pasos de una tarea con papel en su orden (generar, firma, registro, envío) con sus marcas; «Ver el texto» y «Así le llega» abren la
   plantilla solo para leer y al cerrarla vuelve la ventana en la misma tarea; «Todo lo que cambia» (una línea por cosa; pulsarla marca tareas);
   «Falta» en rojo y «Ponerla» no deja; y «Ponerla» da de alta las plantillas de la biblioteca y cambia lo que adjunta un correo (`adjuntar`). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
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
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.GuiasDelCentro && GuiasDelCentro.pasosDe('AUSENCIA JUSTIFICADA').length, null, { timeout: 30000 });

const A = 'CERTIFICADO DE CONVIVENCIA', C = 'CITACION POR FALTAS', F = 'AVISO A LA FAMILIA';
const capaCerrada = () => pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
const tarjeta = (t) => pagina.locator('#tabla-tipos .tarjeta-tipo[data-tipo="' + t + '"]');
const irAAjustes = async () => { await pagina.click('.pestana[data-pantalla="ajustes"]'); await pagina.evaluate(() => App.pintarTiposAjustes()); await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo'); };
const abrir = async (t) => { await irAAjustes(); await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo[data-tipo="' + t + '"] .tarjeta-tipo-propuesta'); await tarjeta(t).locator('.tarjeta-tipo-propuesta').click(); await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila'); await pagina.waitForSelector('#gp-der .gp-paso, #gp-der .gsh-grupo'); };
const elegir = (i) => pagina.locator('#gp-lista .gsh-fila').nth(i).click();
const pasos = () => pagina.locator('#gp-der .gp-paso').evaluateAll((l) => l.map((p) => p.querySelector('.gp-paso-cab b').textContent));
const marcas = () => pagina.locator('#gp-der .gp-paso > .gp-paso-cab .gp-m, #gp-der .gp-item-cab .gp-m').evaluateAll((l) => l.map((m) => m.textContent));
const cerrar = async () => { await pagina.click('#gp-cerrar'); await capaCerrada(); };

console.log('--- los pasos de una tarea ---');
await abrir(A);
await comprobar('1. un papel que nos llega y se registra: «Llega» y «Registrar de entrada»', (async () => { await elegir(2); return pasos(); })(), ['Llega', 'Registrar de entrada']);
await comprobar('1. y su recorrido sale como «Lo pone esta propuesta» (el centro aún no lo tiene)', marcas(), ['Lo pone esta propuesta', 'Lo pone esta propuesta']);
await comprobar('2. un papel que se genera con plantilla del centro con firmante: «Generar» y «Poner a la firma» (manda la plantilla)', (async () => { await elegir(4); return pasos(); })(), ['Generar el documento', 'Poner a la firma']);
await comprobar('2. la plantilla de Word ya está en el centro y dice quién firma', (async () => {
  const t = await pagina.locator('#gp-der').innerText();
  return [t.indexOf('Justificante de entrega del certificado') !== -1, t.indexOf('Ya está en el centro') !== -1, t.indexOf('Firma Secretaría') !== -1];
})(), [true, true, true]);
await comprobar('2. no hay «Todo lo que cambia» sobre plantillas (esta propuesta no trae ninguna)', pagina.locator('#gp-extras li').allInnerTexts().then((l) => l.filter((x) => /plantilla/i.test(x))), []);
await cerrar();

console.log('--- generar, firmar, registrar y enviar, con sus plantillas ---');
await abrir(C);
await elegir(1);
await comprobar('3. los cuatro pasos, en el orden en que pasarán', pasos(), ['Generar el documento', 'Poner a la firma', 'Registrar de salida', 'Enviar']);
await comprobar('3. «Generar» dice la plantilla y quién la firma; «Poner a la firma», lo que dice la plantilla', pagina.evaluate(() => {
  const t = (k) => document.querySelector('#gp-der .gp-paso[data-paso="' + k + '"]').innerText;
  return [t('generar').indexOf('Citación del centro') !== -1, t('generar').indexOf('Firma Jefatura de Estudios, con visto bueno de Dirección') !== -1, t('firma').indexOf('Firma Jefatura de Estudios, con visto bueno de Dirección') !== -1];
}), [true, true, true]);
await comprobar('3. «Enviar» dice a quién y por dónde, y la plantilla de correo con Para, Copia y asunto', pagina.evaluate(() => {
  const t = document.querySelector('#gp-der .gp-paso[data-paso="enviar"]').innerText;
  return [t.indexOf('A la familia por correo electrónico') !== -1, t.indexOf('Envío de la citación') !== -1, t.indexOf('Para: Tutores legales') !== -1, t.indexOf('Copia: Tutor/a del grupo') !== -1, t.indexOf('Asunto:') !== -1, t.indexOf('Así le llega') !== -1];
}), [true, true, true, true, true, true]);
await comprobar('3. el correo que cambia de adjunto ya no sale en este papel (ahora adjunta otro)', pagina.locator('#gp-der .gp-paso[data-paso="enviar"] .gp-item-cab b').allInnerTexts(), ['Envío de la citación']);
await comprobar('4. «Ver el texto» abre el Word solo para leerlo, sin nada que escribir', (async () => {
  await pagina.locator('#gp-der .gp-paso[data-paso="generar"] .gp-ver-texto').click();
  await pagina.waitForSelector('#gp-hoja .cep-hoja-interior, #gp-hoja p, #gp-hoja div', { timeout: 15000 });
  await pagina.waitForFunction(() => document.getElementById('gp-hoja') && document.getElementById('gp-hoja').innerText.trim().length > 20, null, { timeout: 15000 });
  return [await pagina.locator('#cuadro-titulo').innerText(), await pagina.evaluate(() => document.querySelectorAll('#capa .cuadro input:not([type=hidden]), #capa .cuadro textarea').length), await pagina.evaluate(() => document.querySelectorAll('#capa .cuadro [contenteditable=true]').length)];
})(), ['«Citación del centro»', 0, 0]);
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#gp-lista .gsh-fila.elegida');
await comprobar('4. al cerrarla vuelve la ventana, en la misma tarea', pagina.evaluate(() => [document.querySelector('.gsh-cab-titulo').textContent, document.querySelector('#gp-lista .gsh-fila.elegida .gp-texto').textContent]), ['Guía propuesta por Claude para ' + C, 'Preparar y enviar la citación']);
await comprobar('5. «Así le llega» enseña el correo entero', (async () => {
  await pagina.locator('#gp-der .gp-paso[data-paso="enviar"] .gp-ver-texto').click();
  await pagina.waitForSelector('.gp-llega');
  const t = await pagina.locator('.gp-llega').innerText();
  const titulo = await pagina.locator('#cuadro-titulo').innerText();
  return [titulo, t.indexOf('Para') !== -1, t.indexOf('Asunto') !== -1, t.indexOf('Les enviamos adjunta la citación') !== -1];
})(), ['Así le llega · Envío de la citación', true, true, true]);
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#gp-lista .gsh-fila.elegida');

console.log('--- lo que pone y lo que cambia ---');
await elegir(2);
await comprobar('6. la tarea con plantillas de la biblioteca y un correo que cambia: marcas', marcas(), ['Lo pone esta propuesta', 'Lo pone esta propuesta', 'Lo pone esta propuesta', 'Lo pone esta propuesta', 'Cambia · antes adjuntaba «CITACION», ahora «NOTA AULA CONVIVENCIA»', 'Lo pone esta propuesta']);
await comprobar('6. el correo que cambia dice lo de antes y lo de después', pagina.locator('#gp-der .gp-m-cambia').count(), 1);
/* «CITACION» puede estar ya en la demostración o no (otras piezas de la demostración se montan a su aire): sus dos líneas no cuentan. */
await comprobar('7. «Todo lo que cambia» tiene una línea por cada cosa', pagina.locator('#gp-extras li').allInnerTexts().then((l) => l.filter((x) => !/CITACION(:|$)/.test(x))), [
  'Tipo de documento nuevo: NOTA AULA CONVIVENCIA',
  'Recorrido nuevo de NOTA AULA CONVIVENCIA: Firma: Jefatura de Estudios · se registra de salida · a Familia por Correo electrónico',
  'Plantilla de Word nueva: «Nota a la familia sobre el aula de convivencia» (genera NOTA AULA CONVIVENCIA)',
  'La plantilla de correo «Recordatorio de la reunión» pasa a adjuntar «NOTA AULA CONVIVENCIA» (antes, «CITACION»)',
  'Plantilla de correo nueva: «Nota a la familia sobre el aula de convivencia (correo)» (adjunta NOTA AULA CONVIVENCIA)',
  'La guía nueva: 2 tareas', 'Los asuntos nuevos de este tipo serán una lista de tareas']);
await comprobar('7. pulsar una línea de un tipo de documento marca en la lista las tareas que lo usan', (async () => {
  await pagina.locator('#gp-extras li', { hasText: 'Plantilla de Word nueva' }).click();
  return pagina.locator('#gp-lista .gsh-fila').evaluateAll((l) => l.map((f) => f.classList.contains('gp-usa')));
})(), [false, false, true]);
await comprobar('7. y pulsarla otra vez las desmarca', (async () => {
  await pagina.locator('#gp-extras li', { hasText: 'Plantilla de Word nueva' }).click();
  return pagina.locator('#gp-lista .gsh-fila.gp-usa').count();
})(), 0);
await comprobar('8. nada de esto se ha escrito en el centro todavía', pagina.evaluate(async (t) => {
  const d = await Plantillas.cargar(App.E.gestor);
  return [(d.documentos || []).filter((x) => x.tipo === t).map((x) => x.nombre), (d.lista || []).filter((x) => x.tipo === t).map((x) => x.nombre + ':' + x.adjuntar)];
}, C), [['Citación del centro'], ['Envío de la citación:CITACION', 'Recordatorio de la reunión:CITACION']]);

console.log('--- ponerla ---');
await pagina.click('#gp-poner'); await pagina.click('#gp-si');
await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila', { timeout: 20000 });
await comprobar('9. se dan de alta las plantillas de la biblioteca y el correo pasa a adjuntar el otro tipo de documento', pagina.evaluate(async (t) => {
  const d = await Plantillas.cargar(App.E.gestor);
  return [(d.documentos || []).filter((x) => x.tipo === t).map((x) => x.nombre).sort(), (d.lista || []).filter((x) => x.tipo === t).map((x) => x.nombre + ':' + x.adjuntar).sort()];
}, C), [['Citación del centro', 'Nota a la familia sobre el aula de convivencia'], ['Envío de la citación:CITACION', 'Nota a la familia sobre el aula de convivencia (correo):NOTA AULA CONVIVENCIA', 'Recordatorio de la reunión:NOTA AULA CONVIVENCIA']]);
await pagina.click('#gsh-cancelar'); await capaCerrada();

console.log('--- lo que falta ---');
await abrir(F);
await comprobar('10. un papel que se envía sin plantilla de Word ni de correo: las dos faltas, en rojo', pagina.locator('#gp-der .gp-falta-paso').allInnerTexts(), [
  'Falta: ninguna plantilla de Word de este tipo genera ese documento (AVISO SUELTO).', 'Falta: ninguna plantilla de correo de este tipo adjunta AVISO SUELTO.']);
await comprobar('10. la tarea sale marcada en la lista', pagina.locator('#gp-lista .gsh-marca-aviso').allInnerTexts(), ['Falta una plantilla']);
await pagina.click('#gp-poner');
await comprobar('10. «Ponerla» no deja: aviso rojo y no pide confirmar', (async () => {
  await pagina.waitForSelector('#mensajes .mensaje.malo', { timeout: 5000 });
  const aviso = await pagina.locator('#mensajes .mensaje.malo').allInnerTexts().then((l) => l.join(' | '));
  return [aviso.indexOf('Esta propuesta tiene un fallo: díselo a Claude.') !== -1, await pagina.locator('#gp-si').count()];
})(), [true, 0]);
await comprobar('10. y por código tampoco se pone', pagina.evaluate(async (t) => { const p = await GuiaPropuesta.pendiente(t); const r = await GuiaPropuesta.poner(p); return [r.ok, r.texto]; }, F), [false, 'Esta propuesta tiene un fallo: díselo a Claude.']);
await cerrar();

console.log('--- paquete: `adjuntar` ---');
await comprobar('11. `adjuntar` solo cambia si lo de hoy es «de» (si lo cambió alguien, no se toca)', pagina.evaluate(() => {
  const c = [{ nombre: 'A', tipo: 'T', adjuntar: 'X' }, { nombre: 'B', tipo: 'T', adjuntar: 'Z' }, { nombre: 'C', tipo: 'T', adjuntar: 'Y' }, { nombre: 'D', tipo: 'OTRO', adjuntar: 'X' }];
  const r = PaqueteDeTipoCalculo.adjuntarDeCorreos(c, 'T', [{ nombre: 'A', de: 'X', a: 'Y' }, { nombre: 'B', de: 'X', a: 'Y' }, { nombre: 'C', de: 'X', a: 'Y' }, { nombre: 'D', de: 'X', a: 'Y' }, { nombre: 'E', de: 'X', a: 'Y' }]);
  return [r.mover.map((m) => m.plantilla.nombre), r.hecho.length, r.saltado.length];
}), [['A'], 1, 4]);

await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
