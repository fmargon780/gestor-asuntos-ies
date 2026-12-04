/* Fila 856 (docs/856-ABRIR-RAPIDO.md), con Chromium real.
   1. scripts/juntar-piezas.mjs: la copia que se publica queda con una hoja de estilos y un fichero de código
      (más js/abriendo.js y las tres js/pagina-*.js), con todas las piezas de las tres listas y todas las hojas, en su orden;
      las listas ya no están en la copia. El repositorio no cambia.
   2. La copia juntada abre sin errores y pide muy pocos ficheros propios.
   3. Mientras abre sale «Abriendo el Gestor…» (o «Hay una versión nueva: poniéndola…» si este navegador abrió otra
      versión) y «Entrar» está apagado; al terminar la línea desaparece y se apunta la versión abierta.
   4. Si una pieza no carga, sale en rojo y «Entrar» sigue apagado.
   5. En el repositorio sin juntar (servidor de la tanda) la línea también desaparece al terminar. */
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marcaDeVersion, versionDeJs, versionarIndex } from '../scripts/versionar-copia.mjs';
import { juntar, piezasDeCodigo, hojasDeEstilo } from '../scripts/juntar-piezas.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (ok) console.log('bien   ' + titulo);
  else { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
}

/* ---------- la copia, montada como la acción: se junta y después se versiona ---------- */
const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'junta-'));
const FUERA = new Set(['_sitio', '.git', 'node_modules', 'docs', 'pruebas', 'plantilla', 'apps-script', 'herramientas', '.github',
  'CLAUDE.md', '.claude', '.gitignore', '.vercelignore', 'vercel.json', 'mudada', 'README.md', 'package.json', 'package-lock.json', 'scripts']);
for (const e of fs.readdirSync(RAIZ)) { if (!FUERA.has(e)) fs.cpSync(path.join(RAIZ, e), path.join(copia, e), { recursive: true }); }
const version = versionDeJs(fs.readFileSync(path.join(copia, 'js/version.js'), 'utf8'));
const marca = marcaDeVersion(version);
const piezasRepo = piezasDeCodigo(RAIZ);
const hojasRepo = hojasDeEstilo(fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8'));
const r = juntar(copia);
fs.writeFileSync(path.join(copia, 'index.html'), versionarIndex(fs.readFileSync(path.join(copia, 'index.html'), 'utf8'), marca));

console.log('--- 1. lo que deja el programa ---');
comprobar('junta todas las piezas de código de las tres listas', r.piezas, piezasRepo.length);
comprobar('hay muchas piezas (la lista no está vacía)', piezasRepo.length > 300, true);
comprobar('junta todas las hojas de estilo', r.hojas, hojasRepo.length);
const junto = fs.readFileSync(path.join(copia, 'js/app-' + marca + '.js'), 'utf8');
comprobar('el fichero junto lleva las piezas en el orden de las listas', piezasRepo.map((p) => junto.indexOf('/* ---- ' + p + ' ---- */')).every((n, i, a) => n >= 0 && (i === 0 || n > a[i - 1])), true);
comprobar('las listas ya no están en la copia', ['1', '2', '3'].filter((n) => fs.existsSync(path.join(copia, 'js/cargar-piezas-' + n + '.js'))), []);
const index = fs.readFileSync(path.join(copia, 'index.html'), 'utf8');
const locales = [...index.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]*)"/g)].map((m) => m[1].replace(/\?v=.*$/, ''));
comprobar('index.html pide solo: una hoja, el icono, js/abriendo.js, las tres pagina-* y el fichero junto',
  locales, ['css/app-' + marca + '.css', 'favicon.svg', 'js/abriendo.js', 'js/pagina-inicio-y-asuntos.js', 'js/pagina-herramientas-y-ajustes.js', 'js/pagina-ajustes-y-tipo.js', 'js/app-' + marca + '.js']);
comprobar('#arranque lleva la versión de la copia', index.indexOf('data-version="' + version + '"') !== -1, true);
comprobar('el repositorio sigue con sus piezas sueltas', fs.existsSync(path.join(RAIZ, 'js/cargar-piezas-1.js')) && /cargar-piezas-1\.js/.test(fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8')), true);

/* ---------- servidor de la copia, con una pieza que se puede retener o hacer fallar ---------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json' };
let pedidos = [];
const servidor = http.createServer((q, s) => {
  const url = new URL(q.url, 'http://x');
  pedidos.push(url.pathname);
  const f = path.join(copia, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!f.startsWith(copia) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; }
  s.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  s.end(fs.readFileSync(f));
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + servidor.address().port + '/';

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const VISTAS = "try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}";

async function abrir(previa, modo) {
  const ctx = await navegador.newContext();
  const p = await ctx.newPage();
  const errores = [];
  p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1 && m.text().indexOf('Failed to load resource') === -1) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await p.addInitScript(VISTAS + (previa ? "try { localStorage.setItem('gestor.ultimaVersionAbierta', " + JSON.stringify(previa) + '); } catch (e) {}' : ''));
  let soltar;
  const puerta = new Promise((ok) => { soltar = ok; });
  if (modo === 'retener') await p.route(/\/js\/app-[^/]*\.js/, async (ruta) => { await puerta; await ruta.continue(); });
  if (modo === 'fallar') await p.route(/\/js\/app-[^/]*\.js/, (ruta) => ruta.abort());
  return { ctx, p, errores, soltar };
}
const estado = (p) => p.evaluate(() => ({
  linea: (document.getElementById('arranque-abriendo') || {}).textContent || null,
  rojo: !!document.querySelector('#arranque-abriendo.aviso-rojo'),
  entrarApagado: document.getElementById('btn-entrar').disabled
}));

console.log('--- 2. la primera vez que este navegador abre el Gestor ---');
{
  const { ctx, p, errores, soltar } = await abrir('', 'retener');
  pedidos = [];
  const ir = p.goto(base, { waitUntil: 'commit' });
  await p.waitForSelector('#arranque-abriendo', { timeout: 20000 });
  await p.waitForTimeout(300);
  let e = await estado(p);
  comprobar('mientras abre: «Abriendo el Gestor…»', e.linea, 'Abriendo el Gestor…');
  comprobar('mientras abre: «Entrar» apagado', e.entrarApagado, true);
  soltar();
  await ir;
  await p.waitForFunction(() => !document.getElementById('arranque-abriendo'), null, { timeout: 60000 });
  e = await estado(p);
  comprobar('al terminar: la línea ya no está', e.linea, null);
  comprobar('al terminar: se apunta la versión abierta', await p.evaluate(() => localStorage.getItem('gestor.ultimaVersionAbierta')), version);
  comprobar('abrir no da errores', errores, []);
  comprobar('la app arrancó con la versión de la copia', await p.evaluate(() => window.App && App.VERSION), version);
  const propios = pedidos.filter((x) => !/^\/favicon/.test(x));
  comprobar('al abrir pide como mucho una decena de ficheros propios', propios.length <= 12, true);
  console.log('       (pidió ' + propios.length + ': ' + propios.join(' ').slice(0, 300) + ')');
  /* «Entrar» solo se enciende cuando ya está lista y hay carpetas señaladas. */
  const guarda = await p.evaluate(() => {
    App.E.abiertos = {}; App.E.archivo = {};
    window.GestorAbriendo.activo = true; App.revisarArranque();
    const durante = document.getElementById('btn-entrar').disabled;
    window.GestorAbriendo.activo = false; App.revisarArranque();
    return [durante, document.getElementById('btn-entrar').disabled];
  });
  comprobar('con carpetas señaladas, «Entrar» sigue apagado mientras abre y se enciende al terminar', guarda, [true, false]);
  await ctx.close();
}

console.log('--- 3. este navegador ya abrió otra versión ---');
{
  const { ctx, p, soltar } = await abrir('otra-version-vieja', 'retener');
  const ir = p.goto(base, { waitUntil: 'commit' });
  await p.waitForSelector('#arranque-abriendo', { timeout: 20000 });
  await p.waitForTimeout(300);
  comprobar('sale «Hay una versión nueva: poniéndola…»', (await estado(p)).linea, 'Hay una versión nueva: poniéndola…');
  soltar(); await ir;
  await p.waitForFunction(() => !document.getElementById('arranque-abriendo'), null, { timeout: 60000 });
  comprobar('al terminar se apunta la versión nueva', await p.evaluate(() => localStorage.getItem('gestor.ultimaVersionAbierta')), version);
  await ctx.close();
}

console.log('--- 4. la misma versión que ya abrió ---');
{
  const { ctx, p, soltar } = await abrir(version, 'retener');
  const ir = p.goto(base, { waitUntil: 'commit' });
  await p.waitForSelector('#arranque-abriendo', { timeout: 20000 });
  await p.waitForTimeout(300);
  comprobar('sale «Abriendo el Gestor…», no la de versión nueva', (await estado(p)).linea, 'Abriendo el Gestor…');
  soltar(); await ir; await ctx.close();
}

console.log('--- 5. una pieza que no carga ---');
{
  const { ctx, p } = await abrir('', 'fallar');
  await p.goto(base, { waitUntil: 'load' });
  await p.waitForTimeout(800);
  const e = await estado(p);
  comprobar('sale en rojo y dice qué no cargó', e.rojo && /^No se ha podido cargar «js\/app-.*\.js/.test(e.linea || ''), true);
  comprobar('«Entrar» sigue apagado', e.entrarApagado, true);
  await ctx.close();
}

console.log('--- 6. el repositorio sin juntar (servidor de la tanda) ---');
{
  const local = process.env.DIRECCION || 'http://localhost:8123/index.html';
  const ctx = await navegador.newContext();
  const p = await ctx.newPage();
  const errores = [];
  p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await p.addInitScript(VISTAS);
  await p.goto(local, { waitUntil: 'load', timeout: 60000 });
  await p.waitForFunction(() => window.GestorAbriendo && window.GestorAbriendo.activo === false, null, { timeout: 60000 });
  comprobar('sin juntar: la línea desaparece al terminar de cargar', (await estado(p)).linea, null);
  comprobar('sin juntar: sin versión de copia no se apunta nada', await p.evaluate(() => localStorage.getItem('gestor.ultimaVersionAbierta')), null);
  comprobar('sin juntar: sin errores', errores, []);
  await ctx.close();
}

await navegador.close();
servidor.close();
fs.rmSync(copia, { recursive: true, force: true });
console.log(fallos ? '\n' + fallos + ' PRUEBAS FALLAN' : '\nTodas las pruebas de abrir rápido pasan.');
process.exit(fallos ? 1 : 0);
