/* Fila 189 del Centro de datos (2-dic-2026): el gestor mira el Centro de datos cada 5 minutos mientras está abierto
   (js/centro-de-datos-cada-cinco-minutos.js). Con Chromium real y la copia de pruebas (`?demo=1&auto=1`); las
   llamadas a `CentroDeDatos.traer` se cuentan en vez de hacerse, y los 5 minutos se simulan (el reloj del navegador no se espera). */
import { chromium } from 'playwright';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const pagina = await navegador.newPage({ viewport: { width: 1280, height: 900 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript(() => {
  try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* nada */ }
  /* Apunta los relojes que pone la página, para ver el de 5 minutos sin esperarlo. */
  window.__intervalos = [];
  const set = window.setInterval.bind(window);
  window.setInterval = function (fn, ms) { window.__intervalos.push({ fn, ms }); return set(fn, ms); };
});
await pagina.goto(BASE + '?demo=1&auto=1');
await pagina.waitForSelector('#franja-demo', { timeout: 30000 });
await pagina.waitForFunction(() => window.CentroDeDatosCadaCinco && App.E && App.E.datos && App.E.registro, null, { timeout: 30000 });
await pagina.waitForTimeout(3500);   /* la mirada de la entrada sale a los 1,5 s */

/* Se cuenta en vez de traer. */
await pagina.evaluate(() => {
  window.__llamadas = [];
  window.__visibilidad = 'visible';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__visibilidad });
  CentroDeDatos.traer = async (op) => { window.__llamadas.push(JSON.stringify(op)); return { ok: true, tomados: [], fallos: [] }; };
});
const llamadas = () => pagina.evaluate(() => window.__llamadas.length);
const reloj5 = () => pagina.evaluate(() => window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar').length);

await comprobar('1. hay un solo reloj de 5 minutos y la constante dice 300000', pagina.evaluate(() => [window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar').length, CentroDeDatosCadaCinco.CADA_MS]), [1, 300000]);

await comprobar('2. con la pestaña visible, el reloj mira el Centro de datos sin avisar ni pedir permiso', pagina.evaluate(async () => {
  const r = window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar')[0];
  await r.fn();
  return [window.__llamadas.length, window.__llamadas[0]];
}), [1, '{"avisar":false,"pedir":false}']);

await comprobar('3. con la pestaña oculta, no mira', pagina.evaluate(async () => {
  window.__visibilidad = 'hidden';
  await window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar')[0].fn();
  return window.__llamadas.length;
}), 1);

await comprobar('4. al volver a la pestaña con menos de 5 minutos desde la última mirada, no mira', pagina.evaluate(async () => {
  CentroDeDatosCadaCinco._poner(Date.now() - 60 * 1000);
  window.__visibilidad = 'visible';
  document.dispatchEvent(new Event('visibilitychange'));
  await new Promise((r) => setTimeout(r, 200));
  return window.__llamadas.length;
}), 1);

await comprobar('5. al volver a la pestaña con más de 5 minutos, mira una vez', pagina.evaluate(async () => {
  CentroDeDatosCadaCinco._poner(Date.now() - 6 * 60 * 1000);
  window.__visibilidad = 'hidden';
  document.dispatchEvent(new Event('visibilitychange'));
  await new Promise((r) => setTimeout(r, 100));
  const oculta = window.__llamadas.length;
  window.__visibilidad = 'visible';
  document.dispatchEvent(new Event('visibilitychange'));
  await new Promise((r) => setTimeout(r, 200));
  return [oculta, window.__llamadas.length];
}), [1, 2]);

await comprobar('6. en «solo consulta» no mira', pagina.evaluate(async () => {
  const antes = window.__llamadas.length;
  const guardado = window.SoloConsulta;
  window.SoloConsulta = { activo: () => true };
  await window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar')[0].fn();
  window.SoloConsulta = guardado;
  return window.__llamadas.length - antes;
}), 0);

await comprobar('7. con un guardado en marcha espera a la vez siguiente', pagina.evaluate(async () => {
  const antes = window.__llamadas.length;
  const hay = ColaGuardado.hayGuardado;
  ColaGuardado.hayGuardado = () => true;
  await window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar')[0].fn();
  ColaGuardado.hayGuardado = hay;
  return window.__llamadas.length - antes;
}), 0);

await comprobar('8. el reloj sigue vivo: otra vez normal, mira', pagina.evaluate(async () => {
  const antes = window.__llamadas.length;
  await window.__intervalos.filter((i) => i.ms === 300000 && i.fn.name === 'mirar')[0].fn();
  return window.__llamadas.length - antes;
}), 1);

await comprobar('9. no se ha puesto un segundo reloj ni al repintar', reloj5(), 1);

await comprobar('sin errores de consola', errores.filter((e) => !/Failed to load resource|ERR_/.test(e)), []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallos.'); process.exit(1); }
console.log('\nTodas las pruebas pasan.');
