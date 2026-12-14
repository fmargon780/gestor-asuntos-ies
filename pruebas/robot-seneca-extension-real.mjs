/* Prueba de la fila 953 de docs/COLA.md (docs/953-ROBOT-RECORRIDO-ENTERO.md): la extensión «Robot de Séneca» CARGADA DE VERDAD en Chromium
   (su manifiesto, su `chrome.storage` y su guion en el mundo de la página para pillar el PDF), con la copia local de Séneca. Se copia la carpeta
   `extension-seneca/` a una temporal y solo se cambian las direcciones donde actúa (Séneca de verdad → la copia local). El recorrido entero y
   los avisos están en pruebas/robot-seneca-recorrido.mjs; aquí, que de verdad funciona instalada. */
import { chromium } from 'playwright';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1';
const SENECA = BASE.replace(/index\.html$/, '') + 'pruebas/apoyo/seneca-falso/index.html';
const ORIGEN = new URL(BASE).origin;
const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'robot-seneca-'));
for (const f of fs.readdirSync(new URL('../extension-seneca/', import.meta.url))) fs.copyFileSync(new URL('../extension-seneca/' + f, import.meta.url), path.join(carpeta, f));
const manifiesto = JSON.parse(fs.readFileSync(path.join(carpeta, 'manifest.json'), 'utf8'));
manifiesto.content_scripts.forEach((c) => { c.matches = c.js[0] === 'puente.js' ? [ORIGEN + '/index.html*', ORIGEN + '/?*'] : [ORIGEN + '/pruebas/apoyo/seneca-falso/*']; });
fs.writeFileSync(path.join(carpeta, 'manifest.json'), JSON.stringify(manifiesto, null, 2));

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
setTimeout(() => { console.log('SE HA COLGADO'); process.exit(1); }, 150000).unref();
const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-datos-'));
const ctx = await chromium.launchPersistentContext(datos, {
  headless: true, channel: 'chromium', executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--disable-extensions-except=' + carpeta, '--load-extension=' + carpeta], viewport: { width: 1400, height: 900 }
});
const errores = [];
const app = await ctx.newPage();
app.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
app.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await app.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await app.goto(DIRECCION);
await app.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await app.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await app.evaluate(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); }; });

await comprobar('1. instalada de verdad: la app la encuentra, es la versión 2 y aún no hay Séneca abierto', app.evaluate(async () => { const e = await RobotSeneca.consultar(); return [await RobotSeneca.hayExtension(), e.version, e.seneca, e.trabajo]; }), [true, 2, false, null]);

const seneca = await ctx.newPage();
const erroresSeneca = [];
seneca.on('pageerror', (e) => erroresSeneca.push(e.message));
await seneca.goto(SENECA + '?vista=portada');
let abierto = false;
for (let i = 0; i < 40 && !abierto; i++) { abierto = await app.evaluate(async () => (await RobotSeneca.consultar()).seneca === true); if (!abierto) await app.waitForTimeout(250); }
await comprobar('2. con la página de Séneca abierta, el latido del robot lo dice', Promise.resolve(abierto), true);

const A = await app.evaluate(() => App.E.listaAbiertos[0].nombre), OFI = '261207 OFICIO D26-93001.pdf';
await app.evaluate(async ([k, n]) => {
  if (App.E.tiposDocumento.indexOf('OFICIO') === -1) App.E.tiposDocumento.push('OFICIO');
  await App.guardarTiposDocumento();
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico', claseSenecaSalida: 'Oficios' });
  const PDFLib = await PdfHerramientas.cargarPdfLib();
  const q = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  const doc = await PDFLib.PDFDocument.create(); const f = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Oficio de prueba', { x: 50, y: 700, size: 14, font: f });
  await Carpetas.escribirBytes(q.handle, n, await doc.save(), 'application/pdf');
  const sel = await PDFLib.PDFDocument.create(); const g = await sel.embedFont(PDFLib.StandardFonts.Helvetica);
  const p = sel.addPage([595, 842]); p.drawText('Oficio de prueba', { x: 50, y: 700, size: 14, font: g });
  const d = new Date(); const fecha = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  p.drawText(d.getFullYear() + '/29700692/M000000000731SALIDA Fecha: ' + fecha + ' 10:15:00', { x: 50, y: 40, size: 9, font: g });
  const b = await sel.save(); let s = ''; b.forEach((x) => { s += String.fromCharCode(x); });
  localStorage.setItem('seneca-falso.sellado', btoa(s));
  await DocumentosDatos.anotar(k, 'D26-93001', { tipo: 'OFICIO', fecha: U.hoyIso(), firmas: 1, registros: [], campos: [], texto: '' });
}, [A, OFI]);

const r = await app.evaluate(async ([k, n]) => RegistrarConRobot.intentar(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], n, { sentido: 'S' }), [A, OFI]);
await comprobar('3. «Registrar» manda el trabajo al robot', r.robot, true);
await seneca.waitForFunction(() => document.getElementById('T_RESUMEN') && document.getElementById('C_RECEPCION') && document.getElementById('C_RECEPCION').value !== '', null, { timeout: 40000 });
await comprobar('4. el robot instalado va solo al Libro de salida, abre el asiento y lo rellena', seneca.evaluate(() => [document.getElementById('titulo').textContent, document.getElementById('C_CATALOGO').value, document.getElementById('C_RECEPCION').value]), ['ASIENTO DEL LIBRO DE SALIDA', 'Oficios', 'Correo electrónico']);
await app.waitForFunction(() => window.__avisos.some((x) => /Repásalo y pulsa Aceptar/.test(x[0])), null, { timeout: 10000 });
await seneca.click('[aria-label="Aceptar"]');
await app.waitForFunction(() => window.__avisos.some((x) => /sellado/.test(x[0])), null, { timeout: 60000 });
await comprobar('5. tras guardar la persona, adjunta, trae el sellado (el PDF que pide Séneca, pillado en el mundo de la página) y lo apunta', app.evaluate(() => [window.__avisos.map((x) => x[0]).filter((t) => /sellado/.test(t)), (DocumentosDatos.de(App.E.registro.asuntos[App.E.listaAbiertos[0].nombre], 'D26-93001').registros || []).map((x) => [x.sentido, x.numero])]), [['He traído el sellado de Séneca.'], [['S', '0731']]]);
await comprobar('6. sin errores en la consola', Promise.resolve(errores.concat(erroresSeneca)), []);
await ctx.close();
fs.rmSync(carpeta, { recursive: true, force: true }); fs.rmSync(datos, { recursive: true, force: true });
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
