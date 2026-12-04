/* Prueba de la fila 810 (docs/810-FACTURA-REPETIDA.md): avisar si llega una factura que ya tenemos.
   Copia de pruebas (demo), Chromium real: nunca se tocan datos reales. Con el juego de datos de js/demo/datos-factura-repetida.js:
   un asunto FACTURA de Papelería La Esquina con la F-118 de este año ya guardada, y dos sueltos en «Por clasificar» con la F-118
   (uno de este año, otro del año anterior). */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1700, height: 1100 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);
const limpio = (t) => (t || '').replace(/\s+/g, ' ').trim();

const REPETIDA = 'Factura Papelería La Esquina.pdf';
const DEL_ANO_PASADO = 'Factura Papelería La Esquina del año pasado.pdf';
const tarjeta = (nombre) => p.locator('#lista-sueltos .tarjeta-suelto').filter({ hasText: nombre });
/* Espera a que la tarjeta termine de leerse (la primera vez hace falta cargar pdf.js). */
async function leida(nombre) {
  await p.waitForFunction((n) => {
    const t = [...document.querySelectorAll('#lista-sueltos .tarjeta-suelto')].find((x) => x.textContent.indexOf(n) !== -1);
    return t && t.textContent.indexOf('Leyendo el documento') === -1;
  }, nombre, { timeout: 30000 });
}

console.log('--- 1. «Por clasificar»: la tarjeta de la factura repetida ---');
await p.evaluate(() => App.ir('abiertos'));
await p.click('.panel[data-vista="clasificar"]');
await p.waitForSelector('#lista-sueltos .tarjeta-suelto');
await leida(REPETIDA);
await leida(DEL_ANO_PASADO);
const aviso = tarjeta(REPETIDA).locator('.factura-repetida');
await comprobar('1a. la factura de este año avisa en rojo', aviso.count(), 1);
await comprobar('1b. el texto del aviso',
  aviso.innerText().then(limpio).then((t) => /^Factura repetida: la F-118 de Papelería La Esquina, S\.L\. ya está en A26-\d{4} \(\d{2}-[a-z]{3}-\d{4}\)$/.test(t) ? 'bien' : t), 'bien');
await comprobar('1c. el número del asunto es un botón', aviso.locator('button.factura-repetida-asunto').count(), 1);
await comprobar('1d. la del año anterior no lleva aviso', tarjeta(DEL_ANO_PASADO).locator('.factura-repetida').count(), 0);
await comprobar('1e. los botones de la tarjeta siguen ahí (se avisa, no se impide)',
  tarjeta(REPETIDA).getByRole('button', { name: 'Guardar en un asunto' }).count(), 1);

console.log('--- 2. el número del asunto abre ese asunto ---');
const numeroAsunto = limpio(await aviso.locator('button').innerText());
await aviso.locator('button').click();
await p.waitForSelector('#pantalla-asunto:not(.oculto)', { timeout: 10000 });
await comprobar('2a. se abre la ficha del asunto con esa factura', p.locator('#pantalla-asunto').innerText().then((t) => t.indexOf(numeroAsunto) !== -1), true);

console.log('--- 3. guardar la factura repetida en un asunto COMPRA: casilla «Nº de factura» ---');
await p.evaluate(() => App.ir('abiertos'));
await p.click('.panel[data-vista="clasificar"]');
await p.waitForSelector('#lista-sueltos .tarjeta-suelto');
await tarjeta(REPETIDA).getByRole('button', { name: 'Guardar en un asunto' }).click();
await p.waitForSelector('#enlace-todos');
await p.fill('#enlace-buscar', 'Esquina');
await p.waitForTimeout(400);
const compra = await p.evaluate(() => { const e = [...document.querySelectorAll('#enlace-todos .enlace-asunto')].find((x) => /COMPRA/.test(x.dataset.nombre)); return e ? e.dataset.nombre : ''; });
await comprobar('3a. hay un asunto COMPRA de Papelería La Esquina', compra !== '', true);
await p.locator('#enlace-todos .enlace-asunto[data-nombre="' + compra + '"]').click();
await p.waitForSelector('#doc-guardar');
await p.selectOption('#doc-tipo', 'FACTURA');
await p.waitForFunction(() => document.getElementById('doc-factura-num') && document.getElementById('doc-factura-num').value !== '', null, { timeout: 30000 });
await comprobar('3b. con tipo FACTURA sale la casilla, rellena con lo leído', p.locator('#doc-factura-num').inputValue(), 'F-118');
await comprobar('3c. la casilla se ve', p.locator('#doc-factura').isVisible(), true);
await comprobar('3d. debajo, la línea roja de factura repetida', p.locator('#doc-factura-aviso .factura-repetida').count(), 1);
await p.fill('#doc-factura-num', 'F-999');
await p.waitForTimeout(500);
await comprobar('3e. con otro número, la línea desaparece', p.locator('#doc-factura-aviso .factura-repetida').count(), 0);
await p.fill('#doc-factura-num', 'f 118');
await p.waitForTimeout(500);
await comprobar('3f. «f 118» no es «F-118» (solo se ignoran mayúsculas y espacios, no el guion)', p.locator('#doc-factura-aviso .factura-repetida').count(), 0);
await p.fill('#doc-factura-num', ' f-118 ');
await p.waitForTimeout(500);
await comprobar('3g. « f-118 » (con espacios y minúsculas) sí avisa', p.locator('#doc-factura-aviso .factura-repetida').count(), 1);
const otroTipo = await p.evaluate(() => [...document.querySelectorAll('#doc-tipo option')].map((o) => o.value).find((v) => v && v !== 'FACTURA' && v !== '__nuevo__'));
await p.selectOption('#doc-tipo', otroTipo);
await comprobar('3h. con otro tipo de documento la casilla no sale', p.locator('#doc-factura').isVisible(), false);
await p.selectOption('#doc-tipo', 'FACTURA');
await comprobar('3i. al volver a FACTURA, vuelve con lo escrito', p.locator('#doc-factura-num').inputValue(), ' f-118 ');
await p.fill('#doc-factura-num', 'F-118');
await p.click('#doc-guardar');
await p.waitForTimeout(2000);
const guardado = await p.evaluate((n) => {
  const f = App.E.registro.asuntos[n] || {};
  const doc = Object.keys(f.documentos || {}).map((k) => f.documentos[k]).find((d) => d.factura);
  return { pedido: f.pedido && f.pedido.factura && f.pedido.factura.num, doc: doc && doc.factura && doc.factura.num, nif: doc && doc.factura && doc.factura.nif };
}, compra);
await comprobar('3j. se guarda igual aunque esté repetida; el número queda en la ficha del documento', guardado.doc, 'F-118');
await comprobar('3k. con el NIF del proveedor', guardado.nif, 'B87654321');
await comprobar('3l. y pasa solo al «Nº» de «Pedido y factura», que estaba vacío', guardado.pedido, 'F-118');

console.log('--- 4. «Pedido y factura»: el «Nº» a mano ---');
await p.evaluate((n) => { FichaTarjetas.abrirAlEntrar('pedido'); Navegacion.abrirAbierto(n); }, compra);
await p.waitForSelector('[data-tarjeta=pedido].abierto #ficha-pedido #mf-num', { timeout: 15000 });
await comprobar('4a. el número que pasó está en la casilla del bloque', p.locator('#mf-num').inputValue(), 'F-118');
await comprobar('4b. avisa de la F-118 del otro asunto (se guardó igual), y no de sí mismo ni de su propio documento', p.locator('#mf-repetida .factura-repetida').count(), 1);
await p.fill('#mf-num', 'F-777');
await p.press('#mf-num', 'Tab');
await p.waitForTimeout(800);
await comprobar('4c. otro número sin coincidencia: sin aviso', p.locator('#mf-repetida .factura-repetida').count(), 0);
await p.fill('#mf-num', ' f-118');
await p.press('#mf-num', 'Tab');
await p.waitForTimeout(800);
await comprobar('4d. el número de una factura guardada en otro asunto, escrito a mano: avisa', p.locator('#mf-repetida .factura-repetida').count(), 1);

console.log(errores.length ? 'ERRORES DE CONSOLA: ' + errores.join(' | ') : 'sin errores de consola');
await comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
