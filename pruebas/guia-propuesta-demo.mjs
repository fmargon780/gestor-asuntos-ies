/* Prueba de la fila 900 de docs/COLA.md (docs/900-GUIAS-DE-CLAUDE-EN-LA-DEMOSTRACION.md): las propuestas REALES de `datos-biblioteca/guias-propuestas.json`
   salen también en la demostración, con sus tipos y plantillas inventados y el aviso, y las dos inventadas de antes siguen igual.
   Chromium real, copia de pruebas (?demo=1&auto=1, disco falso: nunca se tocan datos reales). Casos: la tarjeta de cada propuesta real, sus tareas y pasos con
   el aviso de lo inventado, sin «Falta», y «Ponerla» en la demostración. */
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

const capaCerrada = () => pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
const tarjeta = (t) => pagina.locator('#tabla-tipos .tarjeta-tipo[data-tipo="' + t + '"]');
const irAAjustes = async () => { await pagina.click('.pestana[data-pantalla="ajustes"]'); await pagina.evaluate(() => App.pintarTiposAjustes()); await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo'); };
const verTipo = (t) => pagina.evaluate((x) => { const o = App.E.tipos.find((y) => y.tipo === x); if (o) App.cambiarCategoriaAjustes(o.categoria); }, t);
const reales = await pagina.evaluate(async () => (await App.leerFicheroDeLaApp('datos-biblioteca/guias-propuestas.json', 'json')).propuestas.map((p) => p.tipo));

console.log('--- las propuestas reales en la demostración ---');
await irAAjustes();
await comprobar('1. las reales tienen su tarjeta con «Guía propuesta por Claude»', (async () => {
  const r = [];
  for (const t of reales) { await verTipo(t); await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo[data-tipo="' + t + '"] .tarjeta-tipo-propuesta'); r.push(await tarjeta(t).locator('.tarjeta-tipo-propuesta').innerText()); }
  return r;
})(), reales.map(() => 'Guía propuesta por Claude'));
await comprobar('1. y las dos inventadas de antes siguen saliendo', Promise.all(['CERTIFICADO DE CONVIVENCIA', 'AUSENCIA JUSTIFICADA'].map(async (t) => { await verTipo(t); return tarjeta(t).locator('.tarjeta-tipo-propuesta').count(); })), [1, 1]);
for (const t of reales) {
  await verTipo(t);
  await tarjeta(t).locator('.tarjeta-tipo-propuesta').click();
  await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
  await comprobar('2. ' + t + ': sus tareas reales y el aviso de lo inventado', pagina.evaluate(() => [document.querySelectorAll('#gp-lista .gsh-fila').length > 1, (document.querySelector('.gp-demo-aviso') || {}).textContent]), [true, 'En la demostración: plantillas y datos inventados para poder verla.']);
  await comprobar('2. ' + t + ': ninguna tarea con «Falta» y se puede poner', pagina.evaluate(async (x) => {
    const p = await GuiaPropuesta.pendiente(x);
    return [document.querySelectorAll('#gp-lista .gsh-marca-aviso').length, GuiaPropuesta.datosQueFaltan(p).length, GuiaPropuestaPasos.faltasDe(p, await GuiaPropuestaPasos.contexto(p)).length];
  }, t), [0, 0, 0]);
  await comprobar('2. ' + t + ': una tarea con papel enseña sus pasos', (async () => {
    const n = await pagina.locator('#gp-lista .gsh-fila').count();
    for (let i = 0; i < n; i++) { await pagina.locator('#gp-lista .gsh-fila').nth(i).click(); if (await pagina.locator('#gp-der .gp-paso').count()) return true; }
    return false;
  })(), true);
  await pagina.click('#gp-cerrar'); await capaCerrada();
}
await comprobar('3. «Ponerla» funciona en la demostración (EXPULSIÓN DEL CENTRO) y la tarjeta deja de decirlo', (async () => {
  const t = reales[reales.length - 1];
  await tarjeta(t).locator('.tarjeta-tipo-propuesta').click();
  await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
  await pagina.click('#gp-poner'); await pagina.click('#gp-si');
  await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila', { timeout: 20000 });
  await pagina.click('#gsh-cancelar'); await capaCerrada();
  await irAAjustes();
  return tarjeta(t).locator('.tarjeta-tipo-propuesta').count();
})(), 0);
await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
