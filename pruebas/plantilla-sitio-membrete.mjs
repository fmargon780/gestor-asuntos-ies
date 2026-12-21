/* Fila 819 (docs/819-MEMBRETE-EN-VER-Y-SIN-HUECO.md): «Ver» enseña el membrete y avisa si el Word no tiene sitio para él;
   «Cambiar» ofrece «Poner el membrete». Chromium real y la copia de pruebas. */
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
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(BASE + '?demo=1&auto=1&membrete=1');
await pagina.waitForSelector('#franja-demo', { timeout: 30000 });
await pagina.waitForTimeout(2500);
const p = pagina;
await p.evaluate(() => { App.ir('herramientas'); document.getElementById('bloque-plantillas').open = true; });
await p.waitForFunction(() => /\d+ de documentos · \d+ de correo/.test(document.getElementById('plantillas-resumen').textContent), null, { timeout: 15000 });
await p.click('#plantillas-abrir');
await p.waitForSelector('.pt-tabla');
const fila = (nombre) => p.locator('.pt-tabla tbody tr').filter({ has: p.locator('.pt-nombre', { hasText: nombre }) });
const visor = () => p.evaluate(() => ({
  imagenes: document.querySelectorAll('#word-visor section.docx img').length,
  franja: (document.querySelector('.word-visor-franja') || {}).textContent || '',
  marca: document.getElementById('word-visor').textContent.indexOf('{{MEMBRETE}}') !== -1 }));
async function ver(nombre) {
  await fila(nombre).locator('[data-accion="ver"]').click();
  await p.waitForSelector('#word-visor:not(.oculto) section.docx', { timeout: 30000 });
  await p.waitForTimeout(500);
  const r = await visor();
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => document.getElementById('word-visor').classList.contains('oculto'), null, { timeout: 5000 });
  return r;
}
const SIN = 'Este Word no tiene sitio para el membrete: no saldrá al generar.';

const con = await ver('Carta con membrete');
await comprobar('«Ver» con sitio: el membrete está puesto (imagen), sin la marca y sin línea de aviso', [con.imagenes > 0, con.marca, con.franja], [true, false, '']);
const sin = await ver('Carta sin membrete');
await comprobar('«Ver» sin sitio: sin imagen y con la línea de aviso', [sin.imagenes, sin.franja], [0, SIN]);

await fila('Carta con membrete').locator('[data-accion="cambiar"]').click();
await p.waitForSelector('#pd-nombre');
await p.waitForTimeout(500);
await comprobar('«Cambiar» con sitio: ni línea ni botón', p.evaluate(() => [!!document.getElementById('pd-poner-membrete'), document.getElementById('cuadro-cuerpo').textContent.indexOf('no tiene sitio') !== -1]), [false, false]);
await p.click('#cuadro-cancelar');

await fila('Carta sin membrete').locator('[data-accion="cambiar"]').click();
await p.waitForSelector('#pd-poner-membrete', { timeout: 10000 });
await comprobar('«Cambiar» sin sitio: la línea y el botón', p.evaluate(() => document.querySelector('.pd-sin-sitio').textContent.replace(/\s+/g, ' ').trim()), SIN + ' Poner el membrete');
await p.click('#pd-poner-membrete');
await p.waitForFunction(() => !document.getElementById('pd-poner-membrete'), null, { timeout: 10000 });
await comprobar('al pulsar: aviso verde y la línea desaparece', p.evaluate(() => [document.body.textContent.indexOf('Membrete puesto en la plantilla.') !== -1, document.querySelectorAll('.pd-sin-sitio').length]), [true, 0]);
await p.click('#cuadro-cancelar');

const despues = await ver('Carta sin membrete');
await comprobar('«Ver» después: ya enseña el membrete y sin aviso', [despues.imagenes > 0, despues.franja], [true, '']);

await comprobar('el Word anterior está en la papelera', p.evaluate(async () => (await Papelera.leer()).some((f) => f.clase === 'plantilla-word' && f.nombre === 'Carta sin membrete.docx')), true);
await comprobar('sin errores de consola', errores.filter((e) => !/Failed to load resource|ERR_/.test(e)), []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallos.'); process.exit(1); }
console.log('\nTodas las pruebas del membrete en las plantillas pasan.');
