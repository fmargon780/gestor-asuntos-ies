/* Fila 1047 (docs/1047-PROTOCOLOS-DE-ABSENTISMO.md): cada protocolo con su alumno. Chromium real,
   ?demo=1&auto=1&absentismo=1&pesado=1. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&absentismo=1&pesado=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 60000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.AbsentismoProtocolos, null, { timeout: 120000 });

async function hasta(fn, arg, ms = 60000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}
await hasta(async () => {
  const a = App.E.listaAbiertos.find((x) => x.ficha && x.ficha.tipo === 'ALUMNADO ABSENTISTA');
  return !!a && (await Carpetas.ficheros(a.handle)).some((f) => /grande\.pdf$/.test(f.nombre)) && DocCampos.campos('PROTOCOLO ABSENTISMO').length === 1;
}, null, 120000);

const asunto = await pagina.evaluate(() => App.E.listaAbiertos.find((a) => a.ficha && a.ficha.tipo === 'ALUMNADO ABSENTISTA').nombre);
const relacionados = () => pagina.evaluate((n) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).map((r) => r.nombre.replace(/ \d+$/, '')).sort(), asunto);
const filas = () => pagina.evaluate(() => Array.from(document.querySelectorAll('.abs-prot')).map((li) => li.querySelector('.abs-prot-alumno').textContent + ' ' + (li.querySelector('.suave') || { textContent: '' }).textContent).sort());

async function nombrar(fichero) {
  await pagina.evaluate(([n, f]) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); Documentos.abrir(a, { ponerNombre: f }); }, [asunto, fichero]);
  await pagina.waitForSelector('#doc-guardar', { timeout: 60000 });
  await pagina.selectOption('#doc-tipo', 'PROTOCOLO ABSENTISMO');
  await pagina.waitForSelector('#doc-campos-tipo [data-doc-clase="persona"]', { timeout: 60000 });
}
async function elegir(texto) {
  await pagina.fill('#doc-campos-tipo [data-doc-clase="persona"]', texto);
  await pagina.click('#doc-campos-tipo .csg-lista li >> nth=0');
}
const sigueSinGuardar = () => pagina.evaluate(async (n) => (await Carpetas.ficheros(App.E.listaAbiertos.find((a) => a.nombre === n).handle)).some((f) => f.nombre === 'protocolo escaneado 1.pdf'), asunto);

console.log('--- sin alumno no se guarda ---');
await nombrar('protocolo escaneado 1.pdf');
await pagina.click('#doc-guardar');
await pagina.waitForTimeout(600);
await comprobar('1. sin elegir alumno no se guarda', sigueSinGuardar(), true);
await pagina.fill('#doc-campos-tipo [data-doc-clase="persona"]', 'Fulano Inventado');
await pagina.keyboard.press('Escape');
await pagina.evaluate(() => document.getElementById('doc-guardar').click());
await pagina.waitForTimeout(600);
await comprobar('1. con un nombre escrito que no es de la lista, tampoco', sigueSinGuardar(), true);
await elegir('Castillo Pardo');
await pagina.click('#doc-guardar');
await hasta(async (n) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).length === 1, asunto);
await comprobar('2. el alumno queda en el asunto', relacionados(), ['Castillo Pardo, Mario']);
await pagina.waitForSelector('#capa', { state: 'hidden' });
await nombrar('protocolo escaneado 2.pdf');
await elegir('Aguilar Ponce, Marina');
await pagina.click('#doc-guardar');
await hasta(async (n) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).length === 2, asunto);
await pagina.waitForSelector('#capa', { state: 'hidden' });

console.log('--- bajo la tarea ---');
await pagina.evaluate((n) => App.abrirFicha(App.E.listaAbiertos.find((a) => a.nombre === n), 'abierto'), asunto);
await hasta(() => document.querySelectorAll('.abs-prot').length === 2);
await comprobar('3. los dos, con su alumno y su unidad', filas(), ['Aguilar Ponce, Marina · 1º A', 'Castillo Pardo, Mario · 2º A'].map((x) => x));
await comprobar('3. sin pasar de 20 MB no hay aviso', pagina.locator('.abs-protocolos .abs-peso').count(), 0);
await comprobar('4. el listado del oficio los lleva', pagina.evaluate(async (n) => (await AbsentismoListado.filasDe(App.E.listaAbiertos.find((a) => a.nombre === n))).filas.length, asunto), 2);

console.log('--- más de 20 MB ---');
await nombrar('protocolo escaneado grande.pdf');
await elegir('Vega Lozano');
await pagina.click('#doc-guardar');
await pagina.waitForSelector('.capa-absentismo .abs-reducir', { timeout: 60000 });
await comprobar('5. al guardar, el aviso', pagina.evaluate(() => /Gmail no admite más de 20 MB por correo\./.test(document.querySelector('.capa-absentismo').textContent)), true);
await pagina.click('.capa-absentismo .abs-reducir');
await pagina.waitForSelector('.capa-absentismo', { state: 'detached', timeout: 90000 });
await comprobar('5. «Reducir el tamaño» lo baja de 20 MB y el original queda en versiones previas', pagina.evaluate(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  return [await AbsentismoProtocolos.peso(a) <= CorreoAdjuntos.MAXIMO_BYTES, (await VersionesPrevias.listar(a.handle)).length];
}, asunto), [true, 1]);

console.log('--- borrado y otro tipo ---');
await comprobar('6. un protocolo que ya no está en la carpeta sale de la lista', pagina.evaluate(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const antes = await AbsentismoProtocolos.de(a);
  await a.handle.removeEntry(antes[0].nombre);
  return [antes.length, (await AbsentismoProtocolos.de(a)).length];
}, asunto), [3, 2]);
await pagina.evaluate((n) => FichaDocumentos.pintar(App.E.listaAbiertos.find((x) => x.nombre === n)), asunto);
await hasta(() => document.querySelectorAll('.abs-prot').length === 2);
console.log('bien   6. y de debajo de la tarea');
await comprobar('7. en otro tipo de asunto no sale nada', pagina.evaluate(() => AbsentismoProtocolos.debajoHTML({ texto: 'Revisar y escanear los protocolos' }, { ficha: { tipo: 'MATRICULA' }, nombre: 'x' }, true)), '');

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
