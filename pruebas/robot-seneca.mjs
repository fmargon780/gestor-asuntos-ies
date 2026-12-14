/* Prueba de la fila 903 de docs/COLA.md (docs/903-ROBOT-DE-SENECA.md): el robot de Séneca. Con Chromium real, los datos
   inventados de la copia de pruebas (?demo=1&auto=1) y una copia local de las pantallas de Séneca
   (pruebas/apoyo/seneca-falso/). Aquí, las partes puras y el recorrido del tipo; la extensión (extension-seneca/) se prueba con un
   `chrome.storage` de mentira (pruebas/apoyo/chrome-falso.js) en pruebas/robot-seneca-recorrido.mjs. */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SHIM = leer('pruebas/apoyo/chrome-falso.js'), PUENTE = leer('extension-seneca/puente.js');

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const contexto = await navegador.newContext({ viewport: { width: 1500, height: 1000 } });
const pagina = await contexto.newPage();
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
/* En la página del Gestor: el puente (con la extensión); sin él, no hay extensión. */
async function arrancar(conExtension) {
  await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
  if (conExtension) await pagina.addInitScript(SHIM + '\n' + PUENTE);
  await pagina.goto(DIRECCION);
  await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
  await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
}

console.log('--- las partes puras: de dónde sale cada campo ---');
await arrancar(false);
await comprobar('1. la clase del tercero decide la otra parte del asiento (más casos en pruebas/robot-seneca-tercero.mjs)', pagina.evaluate(() => [['ALUMNADO', { dni: '12345678Z' }], ['TUTORES LEGALES', { dni: '12345678Z' }], ['EMPRESAS', { referencia: 'B12345678' }], ['ADMINISTRACIONES', { nombre: 'Delegación Territorial de Educación' }], ['OTROS', {}]].map(([c, v]) => { const r = RobotSeneca.contraparteDe(c, v); return [r.lista, r.tipo, r.documento]; })),
  [['Alumnado', 'Alumnado', '12345678Z'], ['Tutores Legales', 'Familia de alumnado', '12345678Z'], ['Proveedores', 'Persona jurídica', 'B12345678'], ['Delegación Territorial Educación', 'Unidad administrativa', ''], ['', '', '']]);
await comprobar('2. el modo de envío sale de la vía; lo que no tiene equivalente, vacío', pagina.evaluate(() => ['Correo electrónico', 'En mano', 'Correo postal', 'iPasen', 'Tablón', ''].map(RobotSeneca.modoDe)), ['Correo electrónico', 'Entrega en mano', 'Correo ordinario', '', '', '']);
await comprobar('3. entrada o salida según el recorrido y el paso', pagina.evaluate(() => [RobotSeneca.sentidoDe({ entra: true }, 'registrado'), RobotSeneca.sentidoDe({ entra: false }, 'registrado'), RobotSeneca.sentidoDe({ entra: true, devuelve: true }, 'registrado'), RobotSeneca.sentidoDe({ entra: true, devuelve: true }, 'registradoSalida')]), ['E', 'S', 'E', 'S']);
await comprobar('4. las casillas llevan el id de Séneca, con el tipo ANTES que el número; entrada: procedencia y modo de recepción (sin correo, «Entrega en mano»); salida: destino y modo de envío', pagina.evaluate(() => {
  const o = { clase: 'Oficios', contraparte: { lista: 'Proveedores', tipo: 'Persona jurídica', documento: 'B1' }, extracto: 'X', via: 'En mano' };
  return [RobotSeneca.casillasDe('E', o).map((c) => c.id + '=' + c.valor + (c.esperar ? '*' : '')), RobotSeneca.casillasDe('S', o).map((c) => c.id + '=' + c.valor + (c.esperar ? '*' : ''))];
}), [['C_CATALOGO=Oficios', 'X_PROASILIBCEN=Proveedores', 'D_TIP_REM=Persona jurídica', 'C_NUMIDE=B1*', 'T_RESUMEN=X', 'C_RECEPCION=Entrega en mano'],
     ['C_CATALOGO=Oficios', 'X_PROASILIBCEN=Proveedores', 'D_TIP_REM=Persona jurídica', 'C_NUMIDE=B1*', 'T_RESUMEN=X', 'C_RECEPCION=Entrega en mano']]);

console.log('--- «Clase en el Libro de salida» en el recorrido (fila 954: una casilla por libro; más en pruebas/clase-de-cada-libro.mjs) ---');
await pagina.evaluate(async () => {
  for (const t of ['OFICIO']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico' });
});
await comprobar('5. el recorrido ofrece las quince clases de salida, se guarda y se conserva al reabrir', (async () => {
  await pagina.evaluate(() => { RecorridoTipoVentana.editar('OFICIO'); });
  await pagina.waitForSelector('#rt-clase-salida', { timeout: 8000 });
  const cuantas = await pagina.evaluate(() => document.querySelectorAll('#rt-clase-salida-lista option').length);
  await pagina.fill('#rt-clase-salida', 'Oficios');
  await pagina.dispatchEvent('#rt-clase-salida', 'change');
  await pagina.click('#cuadro-aceptar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
  const guardada = await pagina.evaluate(() => RecorridoTipo.de('OFICIO').claseSenecaSalida);
  await pagina.evaluate(() => { RecorridoTipoVentana.editar('OFICIO'); });
  await pagina.waitForSelector('#rt-clase-salida', { timeout: 8000 });
  const alReabrir = await pagina.evaluate(() => document.getElementById('rt-clase-salida').value);
  await pagina.click('#cuadro-cancelar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
  return [cuantas, guardada, alReabrir];
})(), [15, 'Oficios', 'Oficios']);
await comprobar('6. sin elegir, no se guarda nada de más', pagina.evaluate(async () => { await RecorridoTipo.poner('DNI', { entra: true, registro: true }); return Object.keys(RecorridoTipo.de('DNI')).filter((k) => k.indexOf('claseSeneca') === 0); }), []);

console.log('--- sin la extensión, «Registrar» hace lo de siempre ---');
await comprobar('7. sin la extensión no hay robot', pagina.evaluate(() => RobotSeneca.hayExtension()), false);
await navegador.close().catch(() => {});

/* ---- con la extensión: lo de la fila 953 (el recorrido entero con la copia local de Séneca) está en pruebas/robot-seneca-recorrido.mjs ---- */
const nav2 = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx2 = await nav2.newContext({ viewport: { width: 1500, height: 1000 } });
const app = await ctx2.newPage();
const erroresApp = [];
app.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) erroresApp.push(m.text()); });
app.on('pageerror', (e) => erroresApp.push('EXCEPCIÓN: ' + e.message));
await app.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await app.addInitScript(SHIM + '\n' + PUENTE);
await app.goto(DIRECCION);
await app.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await app.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
console.log('--- con la extensión ---');
await comprobar('8. con la extensión, la app la encuentra y es la versión 2', app.evaluate(async () => { const e = await RobotSeneca.consultar(); return [await RobotSeneca.hayExtension(), e.version, e.seneca, e.trabajo]; }), [true, 2, false, null]);

console.log('--- lo de siempre ---');
await comprobar('9. sin errores en la consola', Promise.resolve(errores.concat(erroresApp)), []);
await nav2.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
