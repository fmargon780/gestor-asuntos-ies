/* Prueba de la fila 835 de docs/COLA.md (docs/835-NOMBRE-DEL-AULA-DE-CONVIVENCIA.md): el tipo «EXPULSIÓN AULA CONVICENCIA» (con la
   errata) pasa solo a «EXPULSIÓN AULA CONVIVENCIA» al entrar, con su nombre corto, el nombre de antes como alias y un aviso; no pasa
   nada si el tipo ya está bien o si ya hay otro con el nombre bueno; y el tipo se encuentra con los dos nombres.
   Con Chromium real y los datos inventados (?demo=1&auto=1&aula=1). */

import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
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
/* (Fila 952, 14-dic-2026) Con ?aula=1 la app hace su propia pasada 4,5 s después de entrar (js/aula-convivencia.js, alEntrar). Si
   cae justo después de que la prueba ponga la errata, renombra ella y la pasada de la prueba sale null. Se anota cuándo acaba la
   de la app (la del retardo de 4500 ms) y la prueba no empieza hasta entonces. */
await pagina.addInitScript(() => {
  const original = window.setTimeout;
  window.__pasadaDeLaApp = 'sin lanzar';
  window.setTimeout = function (f, ms, ...resto) {
    if (ms === 4500 && typeof f === 'function' && window.__pasadaDeLaApp === 'sin lanzar') {
      window.__pasadaDeLaApp = 'esperando';
      const g = f;
      f = async function () { window.__pasadaDeLaApp = 'corriendo'; try { return await g.apply(this, arguments); } finally { window.__pasadaDeLaApp = 'acabada'; } };
    }
    return original.call(this, f, ms, ...resto);
  };
});
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVIVENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Lara Pardo/.test(x.nombre)), null, { timeout: 30000 });

await pagina.waitForFunction(() => window.__pasadaDeLaApp === 'acabada' && window.Demo && !Demo.montando, null, { timeout: 60000 });
/* ...y que el montaje de la demostración haya acabado de guardar: si no, la app recarga los tipos del disco y se lleva la errata. */
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'CERT. MATRICULA LISTA') && !ColaGuardado.hayGuardado(), null, { timeout: 60000 });

const BUENO = 'EXPULSIÓN AULA CONVIVENCIA', VIEJO = 'EXPULSIÓN AULA CONVICENCIA';
const esperarPasada = (extra) => pagina.evaluate(async () => {
  let r = null;
  for (let i = 0; i < 40 && !r; i++) { r = await AulaConvivencia.pasada(); if (!r) await new Promise((ok) => setTimeout(ok, 250)); }
  return r;
});

console.log('--- La demostración ya trae el nombre bueno ---');
await comprobar('1. el tipo se llama bien, con el nombre corto bueno y el de antes como alias', pagina.evaluate(() => { const x = App.E.tipos.filter((y) => /AULA CONV/.test(y.tipo))[0]; return [x.tipo, x.nombreCorto, x.alias.indexOf('EXPULSIÓN AULA CONVICENCIA') !== -1]; }), [BUENO, 'EXPUL. AULA CONVIVENCIA', true]);
await comprobar('2. con el nombre bueno, la pasada no cambia nada', pagina.evaluate(async () => { const r = await AulaConvivencia.pasada(); return r === null; }), true);

console.log('--- Un centro con el nombre de antes ---');
await pagina.evaluate((v) => { const x = App.E.tipos.filter((y) => y.tipo === 'EXPULSIÓN AULA CONVIVENCIA')[0]; x.tipo = v; x.nombreCorto = 'EXPUL. AULA CONVICENCIA'; x.alias = ['EXPULSIÓN CASA']; }, VIEJO);
await comprobar('3. el tipo con la errata se encuentra con el nombre de antes y con el bueno', pagina.evaluate(() => [!!AulaConvivencia.buscarTipo({ nombre: 'EXPULSIÓN AULA CONVIVENCIA', alias: ['EXPULSIÓN AULA CONVICENCIA'] }), !!AulaConvivencia.buscarTipo({ nombre: 'EXPULSIÓN AULA CONVICENCIA', alias: [] })]), [true, true]);
const r = await esperarPasada();
await comprobar('4. la pasada lo renombra, aunque la marca ya esté puesta', r && r.renombrado === true, true);
await comprobar('5. queda con el nombre bueno, su corto bueno y los nombres de antes como alias', pagina.evaluate(() => { const x = App.E.tipos.filter((y) => /AULA CONV/.test(y.tipo))[0]; return [x.tipo, x.nombreCorto, x.alias.slice().sort()]; }), [BUENO, 'EXPUL. AULA CONVIVENCIA', ['EXPUL. AULA CONVICENCIA', VIEJO, 'EXPULSIÓN CASA']]);
await comprobar('6. la guía y los asuntos abiertos siguen con el tipo', pagina.evaluate(() => [GuiasDelCentro.pasosDe('EXPULSIÓN AULA CONVIVENCIA').some((p) => p.listaDeTareas), App.E.tipos.filter((y) => /AULA CONV/.test(y.tipo)).length]), [true, 1]);
await comprobar('7. sale el aviso verde con el nombre nuevo', pagina.evaluate(() => /ya se llama «EXPULSIÓN AULA CONVIVENCIA»/.test(document.body.innerText)), true);
await comprobar('8. otra pasada ya no cambia nada', pagina.evaluate(async () => (await AulaConvivencia.pasada()) === null), true);
await comprobar('9. el tipo se sigue encontrando con el nombre de antes', pagina.evaluate(() => !!AulaConvivencia.buscarTipo({ nombre: 'EXPULSIÓN AULA CONVICENCIA', alias: [] })), true);

console.log('--- Si ya hay otro tipo con el nombre bueno ---');
await pagina.evaluate((v) => { const x = App.E.tipos.filter((y) => /AULA CONV/.test(y.tipo))[0]; window.__otro = JSON.parse(JSON.stringify(x)); window.__otro.tipo = 'EXPULSIÓN AULA CONVIVENCIA'; x.tipo = v; App.E.tipos.push(window.__otro); }, VIEJO);
await comprobar('10. no se renombra (haría falta unirlos)', pagina.evaluate(async () => { await AulaConvivencia.pasada(); return App.E.tipos.map((t) => t.tipo).filter((t) => /AULA CONV/.test(t)).sort(); }), [VIEJO, BUENO]);

await comprobar('11. la consola, sin errores', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
