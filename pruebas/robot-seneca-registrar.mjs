/* Prueba de la fila 910 de docs/COLA.md (docs/910-ROBOT-EN-TODOS-LOS-REGISTRAR.md): el robot de Séneca entra desde cualquier «Registrar»
   (el de la lista de documentos de la ficha, el «⋯» del documento en la mesa del hito y la tarea «Registrar» de una guía antigua).
   Con Chromium real, los datos inventados de la copia de pruebas, la extensión simulada (pruebas/apoyo/chrome-falso.js) y la copia
   local de Séneca (pruebas/apoyo/seneca-falso/). */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
/* La extensión de mentira: contesta «presente» (versión 2, con Séneca abierto y sin nada a medias) y apunta lo que la app le manda. El recorrido
   entero con la extensión de verdad y la copia local de Séneca está en pruebas/robot-seneca-recorrido.mjs (fila 953). */
const STUB = `(function () {
  window.__enviados = [];
  function r(m) { window.postMessage(Object.assign({ robotSeneca: 1, de: 'extension' }, m), location.origin); }
  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== window || !m || m.robotSeneca !== 1 || m.de !== 'app') return;
    if (m.tipo === 'hola') r({ tipo: 'presente', version: 2, n: m.n || '', seneca: true, trabajo: null });
    if (m.tipo === 'registrar') window.__enviados.push({ libro: m.libro, sentido: m.sentido, nombrePdf: m.nombrePdf, casillas: m.casillas });
  });
  r({ tipo: 'presente', version: 2 });
})();`;
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const errores = [];
async function abrir(navegador, conExtension) {
  const ctx = await navegador.newContext({ viewport: { width: 1500, height: 1000 } });
  const app = await ctx.newPage();
  app.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
  app.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await app.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
  if (conExtension) await app.addInitScript(STUB);
  await app.goto(DIRECCION);
  await app.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
  await app.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
  await app.evaluate(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); }; });
  return { ctx, app };
}

console.log('--- las partes puras ---');
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const sin = await abrir(nav, false);
await comprobar('1. el sentido de la tarea de la guía', sin.app.evaluate(() => [{ receta: { sentido: 'entrada' } }, { receta: { sentido: 'salida' } }, { receta: {} }, null].map(RegistrarConRobot.sentidoDeReceta)), ['E', 'S', '', '']);
await comprobar('2. el sentido del recorrido del tipo (sin recorrido guardado, no se sabe)', sin.app.evaluate(() => [
  RegistrarConRobot.sentidoDeTipo(false, { entra: true }, false), RegistrarConRobot.sentidoDeTipo(true, { entra: true }, false), RegistrarConRobot.sentidoDeTipo(true, { entra: false }, false),
  RegistrarConRobot.sentidoDeTipo(true, { entra: true, devuelve: true }, false), RegistrarConRobot.sentidoDeTipo(true, { entra: true, devuelve: true }, true)]), ['', 'E', 'S', 'E', 'S']);

const A = await sin.app.evaluate(() => App.E.listaAbiertos[0].nombre);
const OFI = '261207 OFICIO D26-93001.pdf', SOL = '261207 JUSTIFICANTE D26-98002.pdf', RARO = '261207 TIPO-SIN-RECORRIDO D26-98003.pdf';
async function prepararAsunto(app) {
  await app.evaluate(async ([k, nombres]) => {
    for (const t of ['OFICIO', 'JUSTIFICANTE']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
    await App.guardarTiposDocumento();
    await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico', claseSenecaSalida: 'Oficios' });
    await RecorridoTipo.poner('JUSTIFICANTE', { entra: true, registro: true, claseSenecaEntrada: 'Comunicaciones' });
    const PDFLib = await PdfHerramientas.cargarPdfLib();
    const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
    for (const n of nombres) {
      const doc = await PDFLib.PDFDocument.create(); const f = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      doc.addPage([595, 842]).drawText('Documento de prueba ' + n, { x: 50, y: 700, size: 14, font: f });
      await Carpetas.escribirBytes(a.handle, n, await doc.save(), 'application/pdf');
    }
    await DocumentosDatos.anotar(k, 'D26-93001', { tipo: 'OFICIO', fecha: U.hoyIso(), firmas: 1, registros: [], campos: [], texto: '' });
  }, [A, [OFI, SOL, RARO]]);
}
async function abrirFicha(app, clave) {
  await app.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await app.waitForTimeout(400);
  await app.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await app.waitForSelector('#pantalla-asunto:not(.oculto)');
  await app.waitForTimeout(800);
  await app.evaluate(() => FichaTarjetas.abrir('documentos'));   /* la lista de documentos de la ficha */
}
async function esperarRobot() {
  try { await app.waitForFunction(() => window.__enviados.length > 0, null, { timeout: 10000 }); }
  catch (e) { console.log('NO LLEGÓ AL ROBOT. Avisos: ' + JSON.stringify(await avisos(app)) + ' · cuadro: ' + (await app.evaluate(() => document.getElementById('capa').className + ' | ' + document.getElementById('cuadro-titulo').textContent))); throw e; }
}
const libros = () => app.evaluate(() => window.__enviados.map((x) => x.libro));
const clase = () => app.evaluate(() => { const e = window.__enviados[window.__enviados.length - 1]; const c = e && e.casillas.filter((x) => x.id === 'C_CATALOGO')[0]; return c ? c.valor : null; });
const recepcion = () => app.evaluate(() => { const e = window.__enviados[window.__enviados.length - 1]; const c = e && e.casillas.filter((x) => x.id === 'C_RECEPCION')[0]; return c ? c.valor : null; });
const avisos = (app) => app.evaluate(() => window.__avisos.map((x) => x[0]));
/* Pulsa «Registrar» de un documento en la ficha (puede estar dentro de un menú). */

await prepararAsunto(sin.app);
await abrirFicha(sin.app, A);
console.log('--- sin la extensión: todo como siempre ---');
await comprobar('3. sin la extensión, «Registrar» abre el cuadro de siempre y no manda nada', sin.app.evaluate(async ([k, n]) => {
  let abierto = 0; const o = Registro.abrirCuadro; Registro.abrirCuadro = async function () { abierto++; };
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  await HitosDocumentoMenu.registrar(a, { id: 'h' }, n, 'salida');
  Registro.abrirCuadro = o;
  return [abierto, window.__avisos.some((x) => /robot/.test(x[0]))];
}, [A, OFI]), [1, false]);
await sin.ctx.close();

/* ---- con la extensión ---- */
const con = await abrir(nav, true);
const app = con.app;
await prepararAsunto(app);
await abrirFicha(app, A);
await comprobar('4. con la extensión, la app la encuentra', app.evaluate(() => RobotSeneca.hayExtension()), true);
await app.evaluate(() => { window.__abierto = 0; window.__abrirOriginal = Registro.abrirCuadro; Registro.abrirCuadro = async function () { window.__abierto++; }; });
const abierto = () => app.evaluate(() => window.__abierto);
const limpiar = () => app.evaluate(() => { window.__avisos.length = 0; window.__enviados.length = 0; document.getElementById('cuadro-cancelar').click(); });

console.log('--- el «Registrar» de la lista de documentos de la ficha ---');
async function pulsarFicha(nombre) {
  const fila = app.locator('.ficha-documento-fila[data-doc="' + nombre + '"]').first();
  await fila.waitFor({ timeout: 10000 });
  await app.mouse.click(5, 5);   /* cierra un menú abierto antes */
  await fila.locator('.fila-menu-btn').click();
  await fila.locator('.ficha-documento-registrar').click();
}
await pulsarFicha(OFI);
await esperarRobot();
await comprobar('5. documento «lo hacemos» (OFICIO): va al Libro de salida y no se abre el cuadro de siempre', Promise.all([libros().then((l) => l.indexOf('Libro de salida') !== -1), abierto()]), [true, 0]);
await comprobar('5b. fila 954: lleva la clase del Libro de salida elegida en el recorrido', clase(), 'Oficios');
await limpiar();
await pulsarFicha(SOL);
await esperarRobot();
await comprobar('6. documento «nos llega» (JUSTIFICANTE): va al Libro de entrada', libros().then((l) => l.indexOf('Libro de entrada') !== -1), true);

await comprobar('6b. fila 954: lleva la clase del Libro de entrada elegida en el recorrido', clase(), 'Comunicaciones');
await comprobar('6c. fila 955: documento añadido a mano: modo de recepción «Entrega en mano»', recepcion(), 'Entrega en mano');
await limpiar();
await app.evaluate(async ([k]) => { await DocumentosDatos.anotar(k, 'D26-98002', { deCorreo: true }); }, [A]);
await pulsarFicha(SOL);
await esperarRobot();
await comprobar('6d. fila 955: documento que entró desde un correo: modo de recepción «Correo electrónico»', recepcion(), 'Correo electrónico');

console.log('--- un tipo sin recorrido guardado: «¿Entrada o salida?» ---');
await limpiar();
await pulsarFicha(RARO);
await app.waitForSelector('#capa:not(.oculto)', { timeout: 8000 });
await comprobar('7. sale la pregunta con «Entrada», «Salida» y «Cancelar»', app.evaluate(() => [document.getElementById('cuadro-titulo').textContent, document.getElementById('reg-robot-entrada').textContent, document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent]), ['¿Entrada o salida?', 'Entrada', 'Salida', 'Cancelar']);
await app.click('#cuadro-cancelar');
await app.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
await app.waitForTimeout(600);
await comprobar('8. «Cancelar» no hace nada: ni robot ni cuadro de siempre', Promise.all([libros().then((l) => l.length), abierto()]), [0, 0]);
await pulsarFicha(RARO);
await app.waitForSelector('#capa:not(.oculto)', { timeout: 8000 });
await app.click('#cuadro-aceptar');
await esperarRobot();
await comprobar('9. «Salida» lo manda al Libro de salida', libros().then((l) => l.indexOf('Libro de salida') !== -1), true);
await limpiar();
await pulsarFicha(RARO);
await app.waitForSelector('#capa:not(.oculto)', { timeout: 8000 });
await app.click('#reg-robot-entrada');
await esperarRobot();
await comprobar('10. «Entrada» lo manda al Libro de entrada', libros().then((l) => l.indexOf('Libro de entrada') !== -1), true);
await comprobar('10b. fila 954: un tipo sin clase para el libro la deja vacía y avisa con el libro (sin tipo reconocible: «El tipo de este documento»)', Promise.all([clase(), avisos(app).then((l) => l.filter((t) => /no tiene clase/.test(t)))]), ['', ['El tipo de este documento no tiene clase para el Libro de entrada. Elígela en su recorrido.']]);

console.log('--- la mesa del hito: el «⋯» del documento y la tarea de una guía antigua ---');
await limpiar();
await app.evaluate(async ([k, n]) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await HitosDocumentoMenu.registrar(a, { id: 'h' }, n); }, [A, OFI]);
await esperarRobot();
await comprobar('11. «Registrar» del «⋯» (sin sentido de tarea): sigue el recorrido del tipo, Libro de salida', Promise.all([libros().then((l) => l.indexOf('Libro de salida') !== -1), abierto()]), [true, 0]);
await limpiar();
await app.evaluate(async ([k, n]) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await HitosDocumentoMenu.registrar(a, { id: 'h' }, n, RegistrarConRobot.sentidoDeReceta({ receta: { sentido: 'entrada' } })); }, [A, OFI]);
await esperarRobot();
await comprobar('12. tarea de la guía con sentido Entrada: Libro de entrada, aunque el tipo diga salida', libros().then((l) => l.indexOf('Libro de entrada') !== -1), true);
await limpiar();
await app.evaluate(async ([k, n]) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await HitosDocumentoMenu.registrar(a, { id: 'h' }, n, RegistrarConRobot.sentidoDeReceta({ receta: { sentido: 'salida' } })); }, [A, SOL]);
await esperarRobot();
await comprobar('13. tarea de la guía con sentido Salida: Libro de salida, aunque el tipo diga entrada', libros().then((l) => l.indexOf('Libro de salida') !== -1), true);

console.log('--- lo de siempre ---');
await comprobar('14. sin errores en la consola', Promise.resolve(errores), []);
await nav.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
