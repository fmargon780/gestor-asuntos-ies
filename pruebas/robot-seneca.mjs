/* Prueba de la fila 903 de docs/COLA.md (docs/903-ROBOT-DE-SENECA.md): el robot de Séneca. Con Chromium real, los datos
   inventados de la copia de pruebas (?demo=1&auto=1) y una copia local de las pantallas de Séneca
   (pruebas/apoyo/seneca-falso/, hecha a partir de docs/903-SENECA-VISTO.md). La extensión (extension-seneca/) se prueba
   con un `chrome.storage` de mentira (pruebas/apoyo/chrome-falso.js): sus guiones son los mismos que lleva instalada. */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1';
const SENECA = BASE.replace(/index\.html$/, '') + 'pruebas/apoyo/seneca-falso/index.html';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SHIM = leer('pruebas/apoyo/chrome-falso.js'), PUENTE = leer('extension-seneca/puente.js'), ROBOT = leer('extension-seneca/seneca.js');

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const contexto = await navegador.newContext({ viewport: { width: 1500, height: 1000 } });
const pagina = await contexto.newPage();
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
/* En la página del Gestor: el puente (con la extensión); sin él, no hay extensión. */
async function arrancar(conExtension) {
  await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
  if (conExtension) await pagina.addInitScript(SHIM + '\n' + PUENTE);
  await pagina.goto(DIRECCION);
  await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
  await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
}

console.log('--- las partes puras: de dónde sale cada campo ---');
await arrancar(false);
await comprobar('1. la clase del tercero decide la otra parte del asiento', pagina.evaluate(() => ['ALUMNADO', 'TUTORES LEGALES', 'EMPRESAS', 'ADMINISTRACIONES', 'PERSONAL'].map((c) => RobotSeneca.contraparteDe(c, { dni: '12345678Z', referencia: 'B12345678' }))), [
  { lista: 'Alumnado', tipo: 'Alumnado', documento: '' }, { lista: 'Tutores Legales', tipo: 'Familia de alumnado', documento: '12345678Z' },
  { lista: 'Proveedores', tipo: 'Persona jurídica', documento: 'B12345678' }, { lista: '', tipo: 'Unidad administrativa', documento: '' }, { lista: '', tipo: '', documento: '' }]);
await comprobar('2. el modo de envío sale de la vía; lo que no tiene equivalente, vacío', pagina.evaluate(() => ['Correo electrónico', 'En mano', 'Correo postal', 'iPasen', 'Tablón', ''].map(RobotSeneca.modoDe)), ['Correo electrónico', 'Entrega en mano', 'Correo ordinario', '', '', '']);
await comprobar('3. entrada o salida según el recorrido y el paso', pagina.evaluate(() => [RobotSeneca.sentidoDe({ entra: true }, 'registrado'), RobotSeneca.sentidoDe({ entra: false }, 'registrado'), RobotSeneca.sentidoDe({ entra: true, devuelve: true }, 'registrado'), RobotSeneca.sentidoDe({ entra: true, devuelve: true }, 'registradoSalida')]), ['E', 'S', 'E', 'S']);
await comprobar('4. en la entrada, la procedencia y el modo de recepción (vacío); en la salida, el destino y el modo de envío', pagina.evaluate(() => {
  const o = { clase: 'Oficios', contraparte: { lista: 'Proveedores', tipo: 'Persona jurídica', documento: 'B1' }, extracto: 'X', via: 'En mano' };
  return [RobotSeneca.camposDe('E', o).map((c) => c.etiqueta + '=' + c.valor), RobotSeneca.camposDe('S', o).map((c) => c.etiqueta + '=' + c.valor)];
}), [['Clase de documento=Oficios', 'Procedencia=Proveedores', 'Extracto=X', 'Modo de recepción=', 'Tipo=Persona jurídica', 'DNI/Pasaporte/CIF=B1'],
     ['Clase de documento=Oficios', 'Destino=Proveedores', 'Extracto=X', 'Modo de envío=Entrega en mano', 'Tipo=Persona jurídica', 'DNI/Pasaporte/CIF=B1']]);

console.log('--- «Clase en Séneca» en el recorrido ---');
await pagina.evaluate(async () => {
  for (const t of ['OFICIO']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico' });
});
await comprobar('5. el recorrido ofrece las quince clases y se guarda y se conserva al reabrir', (async () => {
  await pagina.evaluate(() => { RecorridoTipoVentana.editar('OFICIO'); });
  await pagina.waitForSelector('#rt-clase-seneca', { timeout: 8000 });
  const cuantas = await pagina.evaluate(() => document.querySelectorAll('#rt-clase-seneca option').length - 1);
  await pagina.selectOption('#rt-clase-seneca', 'Oficios');
  await pagina.click('#cuadro-aceptar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
  const guardada = await pagina.evaluate(() => RecorridoTipo.de('OFICIO').claseSeneca);
  await pagina.evaluate(() => { RecorridoTipoVentana.editar('OFICIO'); });
  await pagina.waitForSelector('#rt-clase-seneca', { timeout: 8000 });
  const alReabrir = await pagina.evaluate(() => document.getElementById('rt-clase-seneca').value);
  await pagina.click('#cuadro-cancelar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
  return [cuantas, guardada, alReabrir];
})(), [15, 'Oficios', 'Oficios']);
await comprobar('6. sin elegir, no se guarda nada de más', pagina.evaluate(async () => { await RecorridoTipo.poner('DNI', { entra: true, registro: true }); return Object.keys(RecorridoTipo.de('DNI')).indexOf('claseSeneca'); }), -1);

console.log('--- sin la extensión, «Registrar» hace lo de siempre ---');
await comprobar('7. sin la extensión no hay robot', pagina.evaluate(() => RobotSeneca.hayExtension()), false);
await navegador.close().catch(() => {});

/* ---- con la extensión ---- */
const nav2 = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx2 = await nav2.newContext({ viewport: { width: 1500, height: 1000 } });
const app = await ctx2.newPage();
const erroresApp = [];
app.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) erroresApp.push(m.text()); });
app.on('pageerror', (e) => erroresApp.push('EXCEPCIÓN: ' + e.message));
await app.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await app.addInitScript(SHIM + '\n' + PUENTE);
await app.goto(DIRECCION);
await app.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await app.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await app.evaluate(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); }; });
const avisos = () => app.evaluate(() => window.__avisos.map((x) => x[0]));

console.log('--- con la extensión ---');
await comprobar('8. con la extensión, la app la encuentra', app.evaluate(() => RobotSeneca.hayExtension()), true);

const A = await app.evaluate(() => App.E.listaAbiertos[0].nombre);
const TIPO = 'PRUEBA ROBOT DE SENECA';
await app.evaluate(async ([tipo, a]) => {
  App.E.tipos.push({ tipo: tipo, categoria: 'ALUMNADO', sinHitos: true });
  await App.guardarTipos();
  if (App.E.tiposDocumento.indexOf('OFICIO') === -1) App.E.tiposDocumento.push('OFICIO');
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico', claseSeneca: 'Oficios' });
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; });
  await Hitos.crearDesdeGuia(a, tipo);
}, [TIPO, A]);
async function abrirFicha(clave) {
  await app.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await app.waitForTimeout(400);
  await app.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await app.waitForSelector('#pantalla-asunto:not(.oculto)');
  await app.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await app.waitForTimeout(500);
}
await abrirFicha(A);
await app.fill('.ash-anadir-texto', 'Oficio de prueba');
await app.selectOption('.ash-anadir-papel', 'OFICIO');
await app.click('.ash-anadir-boton');
await app.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea').length >= 1, null, { timeout: 8000 });
const OFI = '261207 OFICIO D26-93001.pdf';
await app.evaluate(async ([k, n]) => {
  const PDFLib = await PdfHerramientas.cargarPdfLib();
  const doc = await PDFLib.PDFDocument.create(); const f = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Oficio de prueba', { x: 50, y: 700, size: 14, font: f });
  await Carpetas.escribirBytes(App.E.listaAbiertos.filter((x) => x.nombre === k)[0].handle, n, await doc.save(), 'application/pdf');
  /* El PDF que devolverá Séneca, con su sello de registro de salida. */
  const sel = await PDFLib.PDFDocument.create(); const g = await sel.embedFont(PDFLib.StandardFonts.Helvetica);
  const p = sel.addPage([595, 842]); p.drawText('Oficio de prueba', { x: 50, y: 700, size: 14, font: g });
  const d = new Date(); const fecha = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  p.drawText(d.getFullYear() + '/29700692/M000000000731SALIDA Fecha: ' + fecha + ' 10:15:00', { x: 50, y: 40, size: 9, font: g });
  const b = await sel.save(); let s = ''; b.forEach((x) => { s += String.fromCharCode(x); });
  localStorage.setItem('seneca-falso.sellado', btoa(s));
  await DocumentosDatos.anotar(k, 'D26-93001', { tipo: 'OFICIO', fecha: U.hoyIso(), firmas: 1, registros: [], campos: [], texto: '' });
  const h = (await Hitos.hitosDe(k))[0], l = Hitos.guionDe(null, h);
  await TareaPapel.asignar({ nombre: k }, h, l[0], { numero: 'D26-93001', nombre: 'a.docx' });
}, [A, OFI]);

/* La pestaña de Séneca (copia local) con el robot puesto. */
const seneca = await ctx2.newPage();
await seneca.addInitScript('window.__robotSenecaTiempos = { asiento: 8000, adjuntar: 20000 };\n' + SHIM + '\n' + ROBOT);
await seneca.goto(SENECA + '?libro=salida');
const marco = async () => seneca.frame({ url: /cuerpo\.html/ });
await abrirFicha(A);
await app.waitForFunction(() => /Registrar/.test((document.querySelector('#ficha-guia .tp-boton') || {}).textContent || ''), null, { timeout: 15000 });
await comprobar('9. el paso que toca es «Registrar»', app.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-boton').innerText(), 'Registrar');
const EXTRACTO = await app.evaluate(async ([k, n]) => AsuntoExtracto.extractoDeDocumento(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], n), [A, OFI]);
await app.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-boton').click();
await app.waitForFunction(() => document.querySelector('#ficha-guia .tp-paso.toca') && /Falta el sellado/.test(document.querySelector('#ficha-guia .tp-paso.toca').innerText), null, { timeout: 10000 });
await comprobar('10. «Registrar» deja la tarea con «Falta el sellado» y avisa de que el asiento está en Séneca', avisos().then((l) => l.some((t) => /Libro de salida/.test(t))), true);
await marco().then((m) => m.waitForFunction(() => document.getElementById('extracto').value !== '', null, { timeout: 15000 }));
await comprobar('11. el robot abre el asiento del Libro de salida y lo rellena: clase, destino, extracto, modo de envío, tipo y CIF', marco().then((m) => m.evaluate(() => ['clase', 'otra', 'extracto', 'modo', 'tipo', 'doc'].map((i) => document.getElementById(i).value))),
  ['Oficios', 'Proveedores', EXTRACTO, 'Correo electrónico', 'Persona jurídica', 'B12345678']);
await comprobar('12. la app dice «Repasa el asiento en Séneca y pulsa Guardar»', app.waitForFunction(() => window.__avisos.some((x) => /Repasa el asiento en Séneca y pulsa Guardar/.test(x[0]))).then(() => true), true);
await seneca.waitForTimeout(2500);
await comprobar('13. el robot no pulsa «Aceptar» y, sin guardar, no adjunta nada (el clip sigue apagado)', marco().then((m) => m.evaluate(() => [window.__senecaFalso.aceptar, document.getElementById('clip').disabled, getComputedStyle(document.getElementById('modal')).display, document.getElementById('adjuntos').children.length])), [0, true, 'none', 0]);

console.log('--- la persona guarda en Séneca ---');
await marco().then((m) => m.click('#aceptar'));
await seneca.waitForFunction(() => !!window.__adjuntado, null, { timeout: 15000 });
await comprobar('14. tras guardar, el robot adjunta el PDF del asunto con su nombre', seneca.evaluate(() => window.__adjuntado.nombre), OFI);
await comprobar('15. y solo se ha guardado una vez (lo hizo la persona)', marco().then((m) => m.evaluate(() => window.__senecaFalso.aceptar)), 1);
await app.waitForFunction(() => { const d = DocumentosDatos.de(App.E.registro.asuntos[App.E.listaAbiertos[0].nombre], 'D26-93001'); return d && (d.registros || []).length > 0; }, null, { timeout: 20000 });
await comprobar('16. el sellado vuelve a la app: se anota el registro de salida del documento', app.evaluate(() => { const d = DocumentosDatos.de(App.E.registro.asuntos[App.E.listaAbiertos[0].nombre], 'D26-93001'); return (d.registros || []).map((r) => [r.sentido, r.numero]); }), [['S', '0731']]);
await abrirFicha(A);
await comprobar('17. la tarea pasa de «Falta el sellado» a «Registrado»', app.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-recorrido').innerText().then((t) => /✓ Registrado/.test(t) && !/Falta el sellado/.test(t)), true);

console.log('--- si Séneca no es lo que se espera ---');
const seneca2 = await ctx2.newPage();
await seneca.close();
await app.evaluate(() => { window.__avisos.length = 0; localStorage.removeItem('chrome-falso'); });
await seneca2.addInitScript('window.__robotSenecaTiempos = { asiento: 5000, adjuntar: 20000 };\n' + SHIM + '\n' + ROBOT);
await seneca2.goto(SENECA + '?libro=salida&sin=1');
await app.evaluate(() => { const q = App.E.listaAbiertos[0]; window.__a = q; });
await app.evaluate(async () => {
  const PDFLib = await PdfHerramientas.cargarPdfLib();
  window.postMessage({ robotSeneca: 1, de: 'app', tipo: 'registrar', id: 'prueba-sin-asiento', libro: 'Libro de salida', nombrePdf: 'x.pdf', pdf: '', campos: [{ etiqueta: 'Extracto', valor: 'X' }] }, window.location.origin);
});
await app.waitForFunction(() => window.__avisos.length > 0, null, { timeout: 30000 });
await comprobar('18. si no encuentra el asiento nuevo, lo dice en ámbar y no se queda callado', app.evaluate(() => window.__avisos.map((x) => [/No he encontrado el asiento nuevo/.test(x[0]), x[1]])), [[true, 'ambar']]);

console.log('--- lo de siempre ---');
await comprobar('19. sin errores en la consola', Promise.resolve(errores.concat(erroresApp)), []);
await nav2.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
