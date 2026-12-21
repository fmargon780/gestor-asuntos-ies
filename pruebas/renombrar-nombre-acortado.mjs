/* Fila 1040 (docs/1040-RENOMBRAR-CARPETAS-CON-NOMBRE-ACORTADO.md): al corregir los datos de una persona de nombre de pila largo, las carpetas de sus asuntos
   abiertos que llevan el nombre acortado cambian como las demás. Chromium real, copia de pruebas (?demo=1&auto=1). Todo inventado. */
import { chromium } from 'playwright';
const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  if (JSON.stringify(real) !== JSON.stringify(esperado)) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(BASE + '?demo=1&auto=1');
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.TerceroRenombrar, null, { timeout: 90000 });
await pagina.waitForTimeout(1000);

/* Monta un asunto abierto (carpeta + ficha) y corre `preparar` y `aplicar` con un cambio de nombre. Devuelve lo que pasó. */
const caso = (antes, despues, nombreCarpeta, extra) => pagina.evaluate(async ([antes, despues, carpeta, extra]) => {
  const info = { categoria: 'ALUMNADO', textoAntes: antes, textoDespues: despues };
  const fechaTipo = '261201 A26-9999 PRUEBA ';
  const nombre = fechaTipo + carpeta;
  await App.E.abiertos.getDirectoryHandle(nombre, { create: true });
  await App.guardarRegistroFresco(async (r) => { r.asuntos[nombre] = { tercero: antes }; });
  const salida = {};
  try {
    const plan = await TerceroRenombrar.preparar(info);
    salida.afectados = plan.afectados.filter((n) => n.indexOf('A26-9999') !== -1).map((n) => n.slice(fechaTipo.length));
    salida.soloFicha = (plan.soloFicha || []).filter((n) => n.indexOf('A26-9999') !== -1).map((n) => n.slice(fechaTipo.length));
    const res = await TerceroRenombrar.aplicar(info, plan);
    salida.fallos = res.fallos;
    const carpetas = (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => n.indexOf('A26-9999') !== -1).map((n) => n.slice(fechaTipo.length));
    salida.carpetas = carpetas;
    salida.fichas = carpetas.map((c) => (App.E.registro.asuntos[fechaTipo + c] || {}).tercero);
  } finally {
    for (const c of (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => n.indexOf('A26-9999') !== -1)) { try { await App.E.abiertos.removeEntry(c, { recursive: true }); } catch (e) { /* nada */ } }
    await App.guardarRegistroFresco(async (r) => { Object.keys(r.asuntos).filter((n) => n.indexOf('A26-9999') !== -1).forEach((n) => { delete r.asuntos[n]; }); });
  }
  return salida;
}, [antes, despues, nombreCarpeta, extra || null]);

const P = 'Nombrelargo Dosapellidos, María Concepción Josefa Remedios Dolores Trinidad Soledad 7654321';
const PAC = 'Nombrelargo Dosapellidos, María C. J. R. D. T. S. 7654321';
const CASA = P.replace('Nombrelargo', 'Nombrelargo');   /* mismo, para claridad */

console.log('--- 1. se corrige el apellido: la carpeta acortada cambia ---');
const A = 'Caso Nombrelargo Dosapellidos, María Concepción Josefa Remedios Dolores Trinidad Soledad 7654321';
const r1 = await caso(A, A.replace('Caso', 'Casa'), 'Caso Nombrelargo Dosapellidos, María C. J. R. D. T. S. 7654321');
await comprobar('1. sale en los afectados', r1.afectados, ['Caso Nombrelargo Dosapellidos, María C. J. R. D. T. S. 7654321']);
await comprobar('1. la carpeta pasa a «Casa …» acortada y la ficha lleva el nombre entero', [r1.carpetas, r1.fichas, r1.fallos], [['Casa Nombrelargo Dosapellidos, María C. J. R. D. T. S. 7654321'], [A.replace('Caso', 'Casa')], []]);

console.log('--- 2. el nombre corregido ya no pasa de 40: pasa a entero ---');
const largo = 'Pérez García, María Concepción Josefa Remedios Dolores Trinidad Soledad 1111111';
const corto = 'Pérez García, Ana 1111111';
const r2 = await caso(largo, corto, 'Pérez García, María C. J. R. D. T. S. 1111111');
await comprobar('2. la carpeta lleva el nombre entero', [r2.carpetas, r2.fichas, r2.fallos], [[corto], [corto], []]);

console.log('--- 3. el nombre era corto y pasa de 40: pasa a acortado ---');
const r3 = await caso('Pérez García, Ana 1111111', largo, 'Pérez García, Ana 1111111');
await comprobar('3. la carpeta lleva el acortado y la ficha el entero', [r3.carpetas, r3.fichas, r3.fallos], [['Pérez García, María C. J. R. D. T. S. 1111111'], [largo], []]);

console.log('--- 4. el cambio no altera el acortado: la carpeta no se toca y la ficha sí ---');
const seg = 'Pérez García, María Concepción Josefa Remedios Dolores Trinidad Soledad 1111111';
const seg2 = 'Pérez García, María Concepción Jacinta Remedios Dolores Trinidad Soledad 1111111';
const r4 = await caso(seg, seg2, 'Pérez García, María C. J. R. D. T. S. 1111111');
await comprobar('4. no sale en la ventana (afectados), sí como «solo ficha»', [r4.afectados, r4.soloFicha], [[], ['Pérez García, María C. J. R. D. T. S. 1111111']]);
await comprobar('4. la carpeta sigue igual, la ficha lleva el nombre completo nuevo y no hay error', [r4.carpetas, r4.fichas, r4.fallos], [['Pérez García, María C. J. R. D. T. S. 1111111'], [seg2], []]);

console.log('--- 5. dos personas con el mismo nombre y distinto número ---');
const r5 = await pagina.evaluate(async () => {
  const fechaTipo = '261201 A26-9999 PRUEBA ';
  const a = 'Pérez García, María C. J. R. D. T. S. 1111111', b = 'Pérez García, María C. J. R. D. T. S. 2222222';
  for (const n of [a, b]) { await App.E.abiertos.getDirectoryHandle(fechaTipo + n, { create: true }); await App.guardarRegistroFresco(async (r) => { r.asuntos[fechaTipo + n] = { tercero: n }; }); }
  const info = { categoria: 'ALUMNADO', textoAntes: 'Pérez García, María Concepción Josefa Remedios Dolores Trinidad Soledad 1111111', textoDespues: 'Pérez García, María Concepción Josefa Remedios Dolores Trinidad Soledad 1111111'.replace('Pérez', 'Perez') };
  const plan = await TerceroRenombrar.preparar(info);
  await TerceroRenombrar.aplicar(info, plan);
  const c = (await Carpetas.subcarpetas(App.E.abiertos)).map((x) => x.nombre).filter((n) => n.indexOf('A26-9999') !== -1).map((n) => n.slice(fechaTipo.length)).sort();
  for (const n of c) { try { await App.E.abiertos.removeEntry(fechaTipo + n, { recursive: true }); } catch (e) { /* nada */ } }
  await App.guardarRegistroFresco(async (r) => { Object.keys(r.asuntos).filter((n) => n.indexOf('A26-9999') !== -1).forEach((n) => { delete r.asuntos[n]; }); });
  return c;
});
await comprobar('5. solo cambia la de la persona corregida', r5, ['Perez García, María C. J. R. D. T. S. 1111111', 'Pérez García, María C. J. R. D. T. S. 2222222']);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
