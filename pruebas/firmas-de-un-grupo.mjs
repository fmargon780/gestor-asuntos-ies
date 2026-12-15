/* Prueba de la fila 972 de docs/COLA.md (docs/972-FIRMAS-DE-UN-GRUPO.md): «Poner a la firma» en un asunto de grupo.
   Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1): el asunto de grupo «GRUPO Entrega de libros» (seis personas: Noa con las dos firmas,
   Iker con una, Bruno y Sara sin ninguna, Vera sin certificado y Nerea con el suyo en la papelera; Sara tiene además un «CERTIFICADO DE NOTAS» firmado que no cuenta).
   Comprueba la cuenta «llegados N de M», que el botón no pregunta cuál, la espera única, que los PDF firmados que vuelven se colocan y suben la cuenta,
   que al llegar todos la tarea queda hecha y deja de esperar, que un documento nuevo la vuelve a sin hacer y que desmarcada a mano no se vuelve a marcar sola. */
import { chromium } from 'playwright';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1&aula=1';
let fallos = 0, ultimo = 'el principio';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 280000).unref();
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa, ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); } else console.log('bien   ' + titulo);
}
const errores = [];
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await (await navegador.newContext({ viewport: { width: 1500, height: 1300 } })).newPage();
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await p.goto(DIRECCION);
await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await p.waitForFunction(() => App.E.listaAbiertos.some((a) => App.tipoDeAsunto(a) === 'FIRMAS DE GRUPO LISTA'), null, { timeout: 40000 });
const GRUPO = await p.evaluate(async () => {
  const gr = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'FIRMAS DE GRUPO LISTA')[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[gr]; return d; });
  await Hitos.crearDesdeGuia(gr, 'FIRMAS DE GRUPO LISTA');
  await Plantillas.cargar(App.E.gestor);
  return gr;
});
async function abrirFicha(clave) {
  await p.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await p.waitForTimeout(400);
  await p.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await p.waitForSelector('#pantalla-asunto:not(.oculto)');
  await p.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await p.waitForTimeout(1200);
}
const fila = (n) => p.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const cuenta = () => p.evaluate(() => { const c = document.querySelector('#ficha-guia .ash-tarea .tg-cuenta'); return c ? c.textContent.replace(/\s+/g, ' ').trim() : ''; });
const esperarCuenta = (f) => p.waitForFunction((t) => { const c = document.querySelector('#ficha-guia .ash-tarea .tg-cuenta'); return c && c.textContent.replace(/\s+/g, ' ').trim() === t; }, f, { timeout: 20000 });
const estadoDe = () => p.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return Hitos.guionDe(null, h).map((g) => g.hecho ? 'hecha' : (g.espera ? 'espera' : 'sin')); }, GRUPO);
const esperas = () => p.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return Object.keys(h.guionHecho || {}).filter((k) => h.guionHecho[k].espera).length; }, GRUPO);
const registro = (frase) => p.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [GRUPO, frase]);
const alPonerAlDia = () => p.evaluate(async (c) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0];
  const colocados = await GrupoFirmas.revisar(a);
  await TareaGrupo.refrescar(a);
  const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c));
  await TareaGrupo.sincronizar(a, h);
  AsuntoSinHitos.repintar();
  return colocados;
}, GRUPO);
/* Un PDF firmado como el que vuelve de Séneca: con la «Ref.» del documento de esa persona y `firmas` firmas (de mentira: la app solo las cuenta). */
const soltar = (nombre, persona, firmas) => p.evaluate(async ([c, nom, per, f]) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0], docs = App.E.registro.asuntos[c].documentos;
  const numero = Object.keys(docs).filter((n) => docs[n].tipo === 'CERTIFICADO' && String(docs[n].generadoDe).indexOf(per) !== -1)[0];
  const PDFLib = await PdfHerramientas.cargarPdfLib(), doc = await PDFLib.PDFDocument.create(), fu = await doc.embedFont(PDFLib.StandardFonts.Helvetica), pg = doc.addPage([595, 842]);
  pg.drawText('Certificado firmado (copia de pruebas)', { x: 50, y: 780, size: 12, font: fu });
  pg.drawText('Ref. ' + numero, { x: 12, y: 82, size: 7, font: fu, rotate: PDFLib.degrees(90) });
  const bytes = await doc.save();
  let cola = ''; for (let i = 0; i < f; i++) cola += '\n% firma ' + (i + 1) + ' << /Type /Sig /Filter /Adobe.PPKLite /ByteRange [0 100 200 300] >>';
  const extra = new TextEncoder().encode(cola), junto = new Uint8Array(bytes.length + extra.length);
  junto.set(bytes, 0); junto.set(extra, bytes.length);
  await Carpetas.escribirBytes(a.handle, nom, junto, 'application/pdf');
  return numero;
}, [GRUPO, nombre, persona, firmas]);
const firmasDe = (numero) => p.evaluate(([c, n]) => (App.E.registro.asuntos[c].documentos[n] || {}).firmas || 0, [GRUPO, numero]);
const ficheros = () => p.evaluate(async (c) => (await Carpetas.ficheros(App.E.listaAbiertos.filter((x) => x.nombre === c)[0].handle)).map((f) => f.nombre).filter((n) => /Firmado/.test(n)), GRUPO);

await abrirFicha(GRUPO);
console.log('--- la cuenta antes de poner a la firma ---');
await esperarCuenta('llegados 1 de 4 ▾');
await comprobar('1. «llegados 1 de 4»: Vera (sin certificado), Nerea (en la papelera) y el de otro documento no cuentan', cuenta(), 'llegados 1 de 4 ▾');
await comprobar('1. el botón de la tarea es «Poner a la firma»', p.evaluate(() => (document.querySelector('#ficha-guia .ash-tarea .ay-boton') || {}).textContent), 'Poner a la firma');
await p.locator('#ficha-guia .ash-tarea .tg-cuenta').first().click();
await comprobar('2. «Faltan» enseña a los 3, con «falta 1 de 2 firmas» donde toca', p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea .tg-lista li')].map((l) => l.querySelector('.tg-nombre').textContent.replace(/\s+\d+$/, '') + (l.querySelector('.suave') ? ' ' + l.querySelector('.suave').textContent : ''))),
  ['Delgado Prieto, Iker · falta 1 de 2 firmas', 'Lara Quintero, Bruno', 'Ibarra Nieto, Sara']);

console.log('--- poner a la firma, una sola vez ---');
await fila(0).locator('.ay-boton').click();
await p.waitForFunction(() => { const t = document.querySelector('#ficha-guia .ash-tarea'); return !!t && /A la firma de Secretaría y Dirección/.test(t.innerText); }, null, { timeout: 20000 });
await comprobar('3. no ha preguntado cuál: sale «A la firma de Secretaría y Dirección» y la cuenta sigue', [await estadoDe(), await esperas()], [['espera', 'sin'], 1]);
await comprobar('3. la tarea nombra a quien se espera y cuenta los llegados', texto(fila(0)).then((t) => /A la firma de Secretaría y Dirección/.test(t) && /llegados 1 de 4/.test(t)), true);
await comprobar('3. el Registro apunta una sola línea de poner a la firma', registro('puestos a la firma').then((l) => l.length), 1);

console.log('--- vuelven los firmados ---');
const nBruno = await soltar('Firmado Bruno.pdf', 'Lara Quintero', 2);
await comprobar('4. un firmado con su referencia se coloca y sube la cuenta', [await alPonerAlDia(), await firmasDe(nBruno), (await ficheros()).length], [1, 2, 0]);
await esperarCuenta('llegados 2 de 4 ▴');
await comprobar('4. «llegados 2 de 4» y Bruno sale de «Faltan»', p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea .tg-lista li .tg-nombre')].map((l) => l.textContent.replace(/\s+\d+$/, ''))), ['Delgado Prieto, Iker', 'Ibarra Nieto, Sara']);
const nIker = await soltar('Firmado Iker.pdf', 'Delgado Prieto', 2);
await alPonerAlDia();
await comprobar('5. Iker, que tenía una firma, pasa a las dos', [await firmasDe(nIker), await cuenta()], [2, 'llegados 3 de 4 ▴']);
await comprobar('5. la tarea sigue esperando', estadoDe().then((e) => e[0]), 'espera');
const nSara = await soltar('Firmado Sara.pdf', 'Ibarra Nieto', 1);
await alPonerAlDia();
await comprobar('6. un firmado con una sola firma no basta: Sara sigue en «Faltan» con «falta 1 de 2 firmas»', [await firmasDe(nSara), await cuenta()], [1, 'llegados 3 de 4 ▴']);
await soltar('Firmado Sara 2.pdf', 'Ibarra Nieto', 2);
await alPonerAlDia();
await esperarCuenta('llegados 4 de 4 ▴');
await comprobar('7. al llegar todos, la tarea queda hecha y el asunto deja de esperar', [await estadoDe().then((e) => e[0]), await esperas()], ['hecha', 0]);
await comprobar('7. el Registro lo cuenta', registro('han llegado firmados los 4').then((l) => l.length), 1);

console.log('--- un documento nuevo ---');
await p.evaluate(async (c) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0], f = App.E.registro.asuntos[c];
  const vera = f.relacionados.filter((r) => /Gallardo/.test(r.nombre))[0], previo = Object.keys(f.documentos).filter((n) => f.documentos[n].tipo === 'CERTIFICADO')[0];
  const numero = (await Numeros.reservar('documentos', '')).numero, fecha = f.documentos[previo].fecha;
  const nombre = Nombres.montarDocumento({ fecha: fecha, tipo: 'CERTIFICADO', curso: vera.nombre, extension: 'pdf', numeroDoc: numero });
  const PDFLib = await PdfHerramientas.cargarPdfLib(), doc = await PDFLib.PDFDocument.create(); doc.addPage([595, 842]);
  await Carpetas.escribirBytes(a.handle, nombre, await doc.save(), 'application/pdf');
  await DocumentosDatos.anotar(c, numero, { tipo: 'CERTIFICADO', fecha: fecha, texto: vera.nombre, campos: [], valores: {}, registros: [], generadoDe: 'doc-demo-fg-entrega|' + vera.categoria + '|' + vera.nombre, hito: '' });
}, GRUPO);
await alPonerAlDia();
await esperarCuenta('llegados 4 de 5 ▴');
await comprobar('8. con la tarea hecha, un certificado nuevo la deja sin hacer y vuelve a esperar: 4 de 5', [await estadoDe().then((e) => e[0]), await esperas(), await cuenta()], ['espera', 1, 'llegados 4 de 5 ▴']);
await comprobar('8. el Registro dice que ha aparecido un documento nuevo', registro('Ha aparecido un documento nuevo').then((l) => l.length), 1);
const nVera = await soltar('Firmado Vera.pdf', 'Gallardo Reyes', 2);
await alPonerAlDia();
await esperarCuenta('llegados 5 de 5 ▴');
await comprobar('9. al llegar el último vuelve a quedar hecha', [await estadoDe().then((e) => e[0]), await esperas(), await firmasDe(nVera)], ['hecha', 0, 2]);

console.log('--- desmarcar a mano ---');
await p.waitForFunction(() => { const c = document.querySelector('#ficha-guia .ash-tarea .ash-casilla'); return !!c && c.checked; }, null, { timeout: 20000 });
await fila(0).locator('.ash-casilla').uncheck();
await p.waitForFunction(() => { const c = document.querySelector('#ficha-guia .ash-tarea .ash-casilla'); return !!c && !c.checked; }, null, { timeout: 20000 });
await p.waitForTimeout(800);
await alPonerAlDia();
await p.waitForTimeout(800);
await comprobar('10. desmarcada a mano, no se vuelve a marcar sola', estadoDe().then((e) => e[0]), 'sin');
await comprobar('10. la cuenta sigue en 5 de 5', cuenta(), 'llegados 5 de 5 ▴');

console.log('--- la consola ---');
await comprobar('11. sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\nHAY ' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
