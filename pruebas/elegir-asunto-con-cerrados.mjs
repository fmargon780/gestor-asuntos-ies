/* Prueba de la fila 959 (docs/959-GUARDAR-CORREO-EN-ASUNTO-CERRADO.md): la ventana «Elegir asunto» (correos y «Por clasificar») lista, detrás de los
   abiertos, los asuntos cerrados del ARCHIVO con «Cerrado»; el buscador los halla por nombre, persona y número; elegir uno devuelve su ficha de cerrado;
   y el índice se reconstruye solo, una vez, si un correo nombra un número que nadie conoce. Copia de pruebas (demo), Chromium real. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1700, height: 1100 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1&latido=hoy');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);

const CERRADO = await p.evaluate(async () => {
  const r = await IndiceArchivo.leerDisco({ todos: true });
  const e = r.datos.asuntos.filter((x) => /Ibarra Nieto, Sara/.test(x.tercero || ''))[0];
  await CerradosReconocer.cargado();
  return { nombre: e.nombre, numero: e.numero, categoria: e.categoria };
});

console.log('--- 1. la lista de la ventana ---');
const lista = await p.evaluate(() => {
  const sin = ElegirAsunto.todos().map((x) => x.nombre);
  const con = ElegirAsunto.todos(true);
  return { sinCerrados: sin.length, conCerrados: con.length, ultimoCerrado: con[con.length - 1].ficha.estado,
    abiertosAntes: con.slice(0, sin.length).every((x) => x.ficha.estado !== 'cerrado'), repetidos: con.length - new Set(con.map((x) => x.nombre)).size };
});
comprobar('1a. con cerrados salen más que sin ellos, los abiertos primero y sin repetir', [lista.conCerrados > lista.sinCerrados, lista.abiertosAntes, lista.ultimoCerrado, lista.repetidos], [true, true, 'cerrado', 0]);

console.log('--- 2. buscar y elegir ---');
await p.evaluate(() => { window.__elegido = 'pendiente'; ElegirAsunto.elegir({ titulo: 'Guardar este correo en un asunto', conCerrados: true }).then((r) => { window.__elegido = r; }); });
await p.waitForSelector('#enlace-buscar');
const filas = async (q) => {
  await p.fill('#enlace-buscar', q);
  await p.waitForTimeout(200);
  return p.locator('#enlace-todos .enlace-asunto').evaluateAll((b) => b.map((x) => [x.dataset.nombre, /Cerrado/.test(x.querySelector('.marca-tipo') ? x.querySelector('.marca-tipo').textContent : '')]));
};
comprobar('2a. por la persona sale el cerrado, con su marca', (await filas('Ibarra')).filter((f) => f[0] === CERRADO.nombre), [[CERRADO.nombre, true]]);
comprobar('2b. por el número sale el cerrado', (await filas(CERRADO.numero)).map((f) => f[0]).includes(CERRADO.nombre), true);
comprobar('2c. por el nombre sale el cerrado', (await filas(CERRADO.nombre.split(' ').slice(1).join(' '))).map((f) => f[0]).includes(CERRADO.nombre), true);
await p.fill('#enlace-buscar', 'Ibarra');
await p.locator('#enlace-todos .enlace-asunto[data-nombre="' + CERRADO.nombre.replace(/"/g, '\\"') + '"]').click();
await p.waitForFunction(() => window.__elegido !== 'pendiente');
comprobar('2d. elegirlo devuelve su ficha de cerrado, con la categoría', await p.evaluate(() => [window.__elegido.nombre, window.__elegido.ficha.estado, window.__elegido.ficha.categoria]), [CERRADO.nombre, 'cerrado', CERRADO.categoria]);

console.log('--- 3. sin la opción, la ventana es la de siempre ---');
await p.evaluate(() => { ElegirAsunto.elegir({ titulo: 'x' }); });
await p.waitForSelector('#enlace-buscar');
comprobar('3. sin «conCerrados» no sale ningún cerrado', await p.locator('#enlace-todos .enlace-asunto .marca-tipo').count(), 0);
await p.keyboard.press('Escape');

console.log('--- 4. el índice se reconstruye solo si falta un número ---');
const rec = await p.evaluate(async () => {
  await CerradosReconocer.cargado();
  let n = 0;
  const comoEra = IndiceArchivo.construir; IndiceArchivo.construir = function () { n++; return comoEra.apply(this, arguments); };
  const conocido = await CerradosReconocer.recuperarSiFalta(['Re: algo A26-0001 y nada más'], null);
  const falta = await CerradosReconocer.recuperarSiFalta(['MATRICULA Alguien · A99-9999'], null);
  const otraVez = await CerradosReconocer.recuperarSiFalta(['MATRICULA Alguien · A99-9998'], null);
  IndiceArchivo.construir = comoEra;
  return { n, falta, otraVez };
});
comprobar('4. un número desconocido reconstruye el índice una vez, no más', [rec.falta, rec.otraVez, rec.n], [true, false, 1]);

comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallo(s)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
