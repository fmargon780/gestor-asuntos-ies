/* Prueba de la fila 953 de docs/COLA.md (docs/953-ROBOT-RECORRIDO-ENTERO.md): el robot de Séneca hace el recorrido entero.
   Con Chromium real, los datos inventados de la copia de pruebas (?demo=1&auto=1), la extensión de verdad (puente.js, seneca-base.js,
   seneca.js y captura.js) sobre un `chrome.storage` de mentira (pruebas/apoyo/chrome-falso.js) y la copia local de Séneca
   (pruebas/apoyo/seneca-falso/, hecha con lo de docs/917-SENECA-VISTO.md: una sola página, aria-label, id fijos, clip apagado,
   casillas apagadas hasta elegir el tipo y una lista con varios asientos). El robot NUNCA pulsa guardar: lo hace la prueba, como la persona. */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1';
const SENECA = BASE.replace(/index\.html$/, '') + 'pruebas/apoyo/seneca-falso/index.html';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SHIM = leer('pruebas/apoyo/chrome-falso.js'), PUENTE = leer('extension-seneca/puente.js');
const ROBOT = ['seneca-base.js', 'seneca.js'].map((f) => leer('extension-seneca/' + f)).join('\n'), CAPTURA = leer('extension-seneca/captura.js');
const TIEMPOS = 'window.__robotSenecaTiempos = { menu: 5000, casilla: 2500, numero: 4000, adjuntar: 8000, lista: 5000, sellado: 8000, fuera: 1500, pulso: 1500 };';

let fallos = 0, ultimo = 'el principio';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 230000).unref();   /* por si algo espera para siempre */
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const errores = [];
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx = await navegador.newContext({ viewport: { width: 1500, height: 1000 } });
const app = await ctx.newPage();
app.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
app.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await app.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await app.addInitScript(SHIM + '\n' + PUENTE);
await app.goto(DIRECCION);
await app.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await app.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await app.evaluate(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); }; });
const avisos = () => app.evaluate(() => window.__avisos.map((x) => x[0]));
const ambar = () => app.evaluate(() => window.__avisos.filter((x) => x[1] === 'ambar').map((x) => x[0]));
const limpiarTodo = () => app.evaluate(() => { window.__avisos.length = 0; localStorage.removeItem('chrome-falso'); localStorage.removeItem('seneca-falso.estado'); localStorage.removeItem('seneca-falso.adjuntado'); localStorage.removeItem('seneca-falso.visorCerrado'); });

/* La pestaña de Séneca (copia local) con el robot puesto. `extra`: banderas de la copia (sinnuevo=1, sinlista=1, soloblob=1, sinmodo=1). */
let seneca = null;
async function abrirSeneca(extra) {
  if (seneca) await seneca.close().catch(() => {});
  seneca = await ctx.newPage();
  seneca.on('pageerror', (e) => errores.push('EXCEPCIÓN en Séneca: ' + e.message));
  await seneca.addInitScript(TIEMPOS + '\n' + SHIM + '\n' + ROBOT + '\n' + CAPTURA);
  await seneca.goto(SENECA + '?vista=portada' + (extra ? '&' + extra : ''));
  for (let i = 0; i < 60; i++) {   /* no vale waitForFunction(async…): se espera con un bucle (docs/LECCIONES.md, fila 912) */
    if (await app.evaluate(async () => (await RobotSeneca.consultar()).seneca === true)) return;
    await app.waitForTimeout(250);
  }
  throw new Error('Séneca no ha dado señales de vida');
}
const estadoSeneca = () => seneca.evaluate(() => JSON.parse(localStorage.getItem('seneca-falso.estado') || '{"aceptar":[]}'));
const titulo = () => seneca.evaluate(() => document.getElementById('titulo').textContent);
const casillas = () => seneca.evaluate(() => ['C_CATALOGO', 'X_PROASILIBCEN', 'D_TIP_REM', 'C_NUMIDE', 'T_RESUMEN', 'C_RECEPCION'].map((i) => { const x = document.getElementById(i); return x ? x.value : null; }));
const trabajo = () => app.evaluate(async () => (await RobotSeneca.consultar()).trabajo);

/* --- el asunto de prueba, con el oficio y el justificante --- */
const A = await app.evaluate(() => App.E.listaAbiertos[0].nombre);
const TIPO = 'PRUEBA ROBOT DE SENECA';
const OFI = '261207 OFICIO D26-93001.pdf', SOL = '261207 JUSTIFICANTE D26-98002.pdf', OTRO = '261207 OFICIO D26-93003.pdf';
await app.evaluate(async ([tipo, a, nombres]) => {
  App.E.tipos.push({ tipo: tipo, categoria: 'ALUMNADO', sinHitos: true });
  await App.guardarTipos();
  for (const t of ['OFICIO', 'JUSTIFICANTE']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  await App.guardarTiposDocumento();
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico', claseSenecaSalida: 'Oficios' });
  await RecorridoTipo.poner('JUSTIFICANTE', { entra: true, registro: true, claseSenecaEntrada: 'Informes' });
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; });
  await Hitos.crearDesdeGuia(a, tipo);
  const PDFLib = await PdfHerramientas.cargarPdfLib();
  const q = App.E.listaAbiertos.filter((x) => x.nombre === a)[0];
  for (const n of nombres) {
    const doc = await PDFLib.PDFDocument.create(); const f = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    doc.addPage([595, 842]).drawText('Documento de prueba ' + n, { x: 50, y: 700, size: 14, font: f });
    await Carpetas.escribirBytes(q.handle, n, await doc.save(), 'application/pdf');
  }
  /* El PDF que devolverá Séneca, con su sello de registro de salida. */
  const sel = await PDFLib.PDFDocument.create(); const g = await sel.embedFont(PDFLib.StandardFonts.Helvetica);
  const p = sel.addPage([595, 842]); p.drawText('Oficio de prueba', { x: 50, y: 700, size: 14, font: g });
  const d = new Date(); const fecha = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  p.drawText(d.getFullYear() + '/29700692/M000000000731SALIDA Fecha: ' + fecha + ' 10:15:00', { x: 50, y: 40, size: 9, font: g });
  const b = await sel.save(); let s = ''; b.forEach((x) => { s += String.fromCharCode(x); });
  localStorage.setItem('seneca-falso.sellado', btoa(s));
  await DocumentosDatos.anotar(a, 'D26-93001', { tipo: 'OFICIO', fecha: U.hoyIso(), firmas: 1, registros: [], campos: [], texto: '' });
}, [TIPO, A, [OFI, SOL, OTRO]]);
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
await app.evaluate(async ([k]) => {
  const h = (await Hitos.hitosDe(k))[0], l = Hitos.guionDe(null, h);
  await TareaPapel.asignar({ nombre: k }, h, l[0], { numero: 'D26-93001', nombre: 'a.docx' });
}, [A]);
const EXTRACTO = await app.evaluate(async ([k, n]) => AsuntoExtracto.extractoDeDocumento(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], n), [A, OFI]);
const registrarDoc = (nombre, opciones) => app.evaluate(async ([k, n, o]) => RegistrarConRobot.intentar(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], n, o), [A, nombre, opciones || {}]);

console.log('--- «Registrar» desde la guía: el robot va solo al libro, abre el asiento y lo rellena ---');
await abrirSeneca('');
await abrirFicha(A);
await app.waitForFunction(() => /Registrar/.test((document.querySelector('#ficha-guia .tp-boton') || {}).textContent || ''), null, { timeout: 15000 });
await app.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-boton').click();
await seneca.waitForFunction(() => document.getElementById('T_RESUMEN') && document.getElementById('T_RESUMEN').value !== '', null, { timeout: 25000 }).catch(async (e) => {
  console.log('DIAGNÓSTICO: ' + seneca.url() + '\n' + (await seneca.evaluate(() => (localStorage.getItem('chrome-falso') || '').replace(/"pdf":"[^"]{50,}"/g, '"pdf":"…"').replace(/"robot.pdf":"[^"]{50,}"/g, '"robot.pdf":"…"').slice(0, 1500))) + '\nAvisos: ' + JSON.stringify(await avisos()) + '\nErrores: ' + JSON.stringify(errores));
  throw e;
});
await comprobar('1. la pestaña de Séneca estaba en la portada y ha ido sola al asiento del Libro de salida', titulo(), 'ASIENTO DEL LIBRO DE SALIDA');
await app.waitForFunction(() => window.__avisos.some((x) => /Repásalo y pulsa Aceptar/.test(x[0])), null, { timeout: 10000 });
await comprobar('2. lo rellena en sus casillas: clase, destino, tipo (antes que el número), número, extracto y modo de envío', casillas(),
  ['Oficios', 'Proveedores', 'Persona jurídica', 'B12345678', EXTRACTO, 'Correo electrónico']);
await comprobar('3. aviso verde «He mandado el asiento a Séneca: Libro de salida. Repásalo y pulsa Aceptar.» y ya no sale «Ábrelo en Séneca»', avisos().then((l) => [l.some((t) => t === 'He mandado el asiento a Séneca: Libro de salida. Repásalo y pulsa Aceptar.'), l.some((t) => /Ábrelo en Séneca/.test(t))]), [true, false]);
await comprobar('4. la tarea queda con «Falta el sellado»', app.waitForFunction(() => document.querySelector('#ficha-guia .tp-paso.toca') && /Falta el sellado/.test(document.querySelector('#ficha-guia .tp-paso.toca').innerText), null, { timeout: 10000 }).then(() => true), true);

console.log('--- sin guardar: el robot espera, sin límite, y no pulsa ningún botón de guardar ---');
await seneca.waitForTimeout(9000);   /* más que cualquiera de los plazos de la prueba */
await comprobar('5. tras la espera no ha pulsado «Aceptar», «Aceptar e ir a nuevo asiento» ni el botón redondo; el clip sigue apagado; no hay aviso de fallo', Promise.all([estadoSeneca().then((e) => e.aceptar), seneca.evaluate(() => document.getElementById('clip').tagName), ambar()]), [[], 'DIV', []]);
await comprobar('6. el trabajo sigue a medias en la mesa', trabajo().then((t) => t && [t.nombrePdf, t.fase]), [OFI, 'guardar']);

console.log('--- la persona guarda en Séneca ---');
await seneca.click('[aria-label="Aceptar"]');
await app.waitForFunction(() => window.__avisos.some((x) => /He traído el sellado de Séneca/.test(x[0])), null, { timeout: 60000 });
await comprobar('7. tras guardar, el robot adjunta el PDF del asunto con su nombre', seneca.evaluate(() => JSON.parse(localStorage.getItem('seneca-falso.adjuntado'))).then((x) => x.nombre), OFI);
await comprobar('8. solo se ha guardado una vez (la persona)', estadoSeneca().then((e) => e.aceptar), ['Aceptar']);
await comprobar('9. el sellado que vuelve es el del asiento recién guardado (0731), no el de otro de la lista: se anota el registro de salida', app.evaluate(() => { const d = DocumentosDatos.de(App.E.registro.asuntos[App.E.listaAbiertos[0].nombre], 'D26-93001'); return (d.registros || []).map((r) => [r.sentido, r.numero]); }), [['S', '0731']]);
await comprobar('10. aviso «He traído el sellado de Séneca.»; ninguno ámbar', Promise.all([avisos().then((l) => l.filter((t) => t === 'He traído el sellado de Séneca.').length), ambar()]), [1, []]);
await comprobar('11. Séneca queda en la lista del libro y el visor del PDF, cerrado', Promise.all([titulo(), seneca.evaluate(() => [document.getElementById('visor-caja'), localStorage.getItem('seneca-falso.visorCerrado')])]), ['LIBRO DE SALIDA', [null, '1']]);
await abrirFicha(A);
await comprobar('12. la tarea pasa de «Falta el sellado» a «Registrado»', app.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-recorrido').innerText().then((t) => /✓ Registrado/.test(t) && !/Falta el sellado/.test(t)), true);

console.log('--- el Libro de entrada, y salir del asiento sin guardar ---');
await limpiarTodo();
await abrirSeneca('soloblob=1');
await comprobar('13. un papel de entrada va al Libro de entrada (y el sellado, si llegara, se leería del visor del PDF)', registrarDoc(SOL).then((r) => r.robot), true);
await seneca.waitForFunction(() => document.getElementById('T_RESUMEN') && document.getElementById('T_RESUMEN').value !== '', null, { timeout: 40000 });
await app.waitForFunction(() => window.__avisos.some((x) => /Libro de entrada\. Repásalo/.test(x[0])), null, { timeout: 20000 });
await comprobar('14. abre el asiento del Libro de entrada, con su clase y el modo de recepción «Entrega en mano»', Promise.all([titulo(), casillas().then((c) => [c[0], c[5]])]), ['ASIENTO DEL LIBRO DE ENTRADA', ['Informes', 'Entrega en mano']]);
await seneca.click('[aria-label="Volver"]');   /* sale del asiento sin guardar */
for (let i = 0; i < 60 && await trabajo(); i++) await app.waitForTimeout(250);
await comprobar('15. salir del asiento sin guardar cancela el registro, sin aviso de fallo y sin guardar nada', Promise.all([ambar(), estadoSeneca().then((e) => e.aceptar), titulo()]), [[], [], 'LIBRO DE ENTRADA']);
const sinPregunta = Promise.race([registrarDoc(OTRO, { sentido: 'S' }).then((r) => r.robot), new Promise((ok) => setTimeout(() => ok('COLGADO'), 20000))]);
await comprobar('16. un «Registrar» posterior de otro documento no pregunta por un registro a medias', sinPregunta.then(async (r) => [r, await app.evaluate(() => [document.getElementById('capa').classList.contains('oculto'), document.getElementById('cuadro-titulo').textContent, window.__avisos.slice(-3)])]).then(([r, x]) => r === true ? [r, x[0]] : [r, x]), [true, true]);

console.log('--- dos «Registrar» seguidos: «Hay un registro a medias» ---');
await seneca.waitForFunction(() => document.getElementById('T_RESUMEN') && document.getElementById('T_RESUMEN').value !== '', null, { timeout: 40000 });
const pregunta = app.evaluate(async ([k, n]) => RegistrarConRobot.intentar(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], n, { sentido: 'S' }), [A, OFI]);
await app.waitForSelector('#capa:not(.oculto)', { timeout: 10000 });
await comprobar('17. sale la pregunta, con el nombre del documento a medias y dos botones', app.evaluate(() => [document.getElementById('cuadro-titulo').textContent, document.getElementById('cuadro-cuerpo').textContent.indexOf('261207 OFICIO D26-93003.pdf') !== -1, document.getElementById('cuadro-cancelar').textContent, document.getElementById('cuadro-aceptar').textContent]), ['Hay un registro a medias', true, 'Seguir con él', 'Cancelarlo y registrar este']);
await app.click('#cuadro-cancelar');
await comprobar('18. «Seguir con él» no hace nada más: el trabajo sigue siendo el primero', pregunta.then(async (r) => [r.robot, r.cancelado, (await trabajo()).nombrePdf]), [false, true, OTRO]);
const pregunta2 = app.evaluate(async ([k, n]) => RegistrarConRobot.intentar(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], n, { sentido: 'S' }), [A, OFI]);
await app.waitForSelector('#capa:not(.oculto)', { timeout: 10000 });
await app.click('#cuadro-aceptar');
await comprobar('19. «Cancelarlo y registrar este» deja el trabajo nuevo', pregunta2.then(async (r) => [r.robot, (await trabajo()).nombrePdf]), [true, OFI]);

console.log('--- Séneca cerrado, robot antiguo y pasos que no se encuentran ---');
await limpiarTodo();
await seneca.close(); seneca = null;
await app.evaluate(() => { const o = JSON.parse(localStorage.getItem('chrome-falso') || '{}'); delete o['robot.latido']; localStorage.setItem('chrome-falso', JSON.stringify(o)); });
await comprobar('20. con Séneca cerrado no se manda nada y sale el aviso ámbar', registrarDoc(OFI, { sentido: 'S' }).then(async (r) => [r.robot, r.cancelado, await ambar(), await trabajo()]),
  [false, true, ['Séneca no está abierto en este navegador. Entra y vuelve a pulsar Registrar.'], null]);
await limpiarTodo();
await abrirSeneca('sinnuevo=1');
await registrarDoc(OFI, { sentido: 'S' });
await app.waitForFunction(() => window.__avisos.some((x) => x[1] === 'ambar'), null, { timeout: 30000 });
await comprobar('21. si falta el botón «Nuevo», el aviso ámbar dice en qué paso se ha parado y qué falta', ambar().then((l) => [l.length, /Me he detenido al abrir el asiento nuevo/.test(l[0]) && /«Nuevo»/.test(l[0]) && /Libro de salida/.test(l[0])]), [1, true]);
await limpiarTodo();
await abrirSeneca('sinmodo=1');
await registrarDoc(OFI, { sentido: 'S' });
await app.waitForFunction(() => window.__avisos.some((x) => /Repásalo y pulsa Aceptar/.test(x[0])), null, { timeout: 40000 });
await comprobar('22. si falta una casilla (el modo de envío), se rellena el resto y el aviso ámbar la nombra', ambar(), ['No he podido rellenar: Modo de envío. Ponlo tú.']);
await limpiarTodo();
await abrirSeneca('sinlista=1');
await registrarDoc(OFI, { sentido: 'S' });
await app.waitForFunction(() => window.__avisos.some((x) => /Repásalo y pulsa Aceptar/.test(x[0])), null, { timeout: 40000 });
await seneca.click('[aria-label="Aceptar"]');
await app.waitForFunction(() => window.__avisos.some((x) => x[1] === 'ambar'), null, { timeout: 40000 });
await comprobar('23. si el asiento guardado no sale en la lista, no se trae el sellado de otro: aviso ámbar y el documento no cambia', Promise.all([ambar().then((l) => /no encuentro el asiento/.test(l[0]) && /no traigo el sellado/.test(l[0])), avisos().then((l) => l.some((t) => /He traído el sellado/.test(t))), app.evaluate(() => { const d = DocumentosDatos.de(App.E.registro.asuntos[App.E.listaAbiertos[0].nombre], 'D26-93001'); return (d.registros || []).length; })]), [true, false, 1]);

console.log('--- el robot antiguo ---');
const antiguo = await ctx.newPage();
const errAntiguo = [];
antiguo.on('pageerror', (e) => errAntiguo.push(e.message));
await antiguo.addInitScript(`window.addEventListener('message', function (ev) { var m = ev.data; if (ev.source === window && m && m.robotSeneca === 1 && m.de === 'app' && m.tipo === 'hola') window.postMessage({ robotSeneca: 1, de: 'extension', tipo: 'presente', version: 1 }, location.origin); });`);
await antiguo.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await antiguo.goto(DIRECCION);
await antiguo.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await antiguo.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await comprobar('24. con el robot de la versión 1: aviso «El robot de este ordenador es antiguo.» y «Registrar» hace lo de siempre (no manda nada)', antiguo.evaluate(async () => {
  window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); };
  const a = App.E.listaAbiertos[0]; const r = await RegistrarConRobot.intentar(a, 'x.pdf', { sentido: 'S' });
  return [r.robot, r.cancelado, window.__avisos];
}), [false, false, [['El robot de este ordenador es antiguo.', 'ambar']]]);

console.log('--- lo de siempre ---');
await comprobar('25. sin errores en la consola', Promise.resolve(errores.concat(errAntiguo)), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
