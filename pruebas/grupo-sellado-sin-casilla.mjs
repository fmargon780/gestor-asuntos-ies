/* Prueba de la fila 986 de docs/COLA.md (docs/986-FIRMADO-Y-SELLADO-EN-GRUPO.md): en un asunto de grupo SIN la casilla «Estos documentos se registran en Séneca»,
   un PDF que vuelve de Séneca firmado y sellado a la vez, con la «Ref.» de un documento de su persona, se coloca solo: ocupa el nombre del documento, apunta su registro
   y sus firmas (sube «llegados N de M»), sin el aviso ámbar. Uno sellado sin referencia sigue dando el aviso ámbar y no sale en la tarjeta. Con Chromium real y los datos
   inventados (?demo=1&auto=1&aula=1, asunto «GRUPO Entrega de libros»). */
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
const soltarViejo = (nombre, persona, firmas) => p.evaluate(async ([c, nom, per, f]) => {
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


/* Un PDF firmado y sellado como el que vuelve de la bandeja de firmas de Séneca: con la «Ref.» de la persona (si se da) y el sello como texto. */
const soltar = (nombre, persona, firmas, registro) => p.evaluate(async ([c, nom, per, f, reg]) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0], docs = App.E.registro.asuntos[c].documentos;
  const numero = per ? Object.keys(docs).filter((n) => docs[n].tipo === 'CERTIFICADO' && String(docs[n].generadoDe).indexOf(per) !== -1)[0] : '';
  const PDFLib = await PdfHerramientas.cargarPdfLib(), doc = await PDFLib.PDFDocument.create(), fu = await doc.embedFont(PDFLib.StandardFonts.Helvetica), pg = doc.addPage([595, 842]);
  pg.drawText('Certificado firmado y sellado (copia de pruebas)', { x: 50, y: 780, size: 12, font: fu });
  if (numero) pg.drawText('Ref. ' + numero, { x: 50, y: 700, size: 9, font: fu });
  const d = new Date(), fecha = ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
  pg.drawText('2026/29700692/M0000000' + reg + 'SALIDA Fecha: ' + fecha + ' 09:30:00', { x: 50, y: 40, size: 9, font: fu });
  const bytes = await doc.save();
  let cola = ''; for (let i = 0; i < f; i++) cola += '\n% firma ' + (i + 1) + ' << /Type /Sig /Filter /Adobe.PPKLite /ByteRange [0 100 200 300] >>';
  const extra = new TextEncoder().encode(cola), junto = new Uint8Array(bytes.length + extra.length);
  junto.set(bytes, 0); junto.set(extra, bytes.length);
  await Carpetas.escribirBytes(a.handle, nom, junto, 'application/pdf');
  return numero;
}, [GRUPO, nombre, persona, firmas, registro]);
const registrosDe = (numero) => p.evaluate(([c, n]) => ((App.E.registro.asuntos[c].documentos[n] || {}).registros || []).length, [GRUPO, numero]);
const nombres = () => p.evaluate(async (c) => (await Carpetas.ficheros(App.E.listaAbiertos.filter((x) => x.nombre === c)[0].handle)).map((f) => f.nombre), GRUPO);
const avisoAmbar = () => p.evaluate(() => document.querySelectorAll('#ficha-sellos .aviso-sello').length);
const sinColocar = () => p.evaluate(() => { const e = document.querySelector('.pg-sin-colocar strong'); return e ? e.textContent : ''; });

await p.evaluate((c) => App.anotar(c, { registroPorPersona: false }), GRUPO);
await abrirFicha(GRUPO);
await esperarCuenta('llegados 1 de 4 ▾');
await comprobar('0. el asunto no tiene marcada la casilla de registrar en Séneca', p.evaluate((c) => App.E.registro.asuntos[c].registroPorPersona, GRUPO), false);
await fila(0).locator('.ay-boton').click();
await p.waitForFunction(() => { const t = document.querySelector('#ficha-guia .ash-tarea'); return !!t && /A la firma de Secretaría y Dirección/.test(t.innerText); }, null, { timeout: 20000 });

console.log('--- firmado y sellado, con referencia ---');
const nBruno = await soltar('Descarga Bruno.pdf', 'Lara Quintero', 2, '00415');
await abrirFicha(GRUPO);
await p.waitForFunction(async ([c, n]) => ((App.E.registro.asuntos[c].documentos[n] || {}).registros || []).length === 1, [GRUPO, nBruno], { timeout: 30000 });
await alPonerAlDia();
await esperarCuenta('llegados 2 de 4 ▾');
await comprobar('1. el PDF ocupa el nombre del documento de su persona, con su registro y sus firmas', [await registrosDe(nBruno), await firmasDe(nBruno), (await nombres()).indexOf('Descarga Bruno.pdf') === -1, (await nombres()).some((n) => n.indexOf(nBruno) !== -1)], [1, 2, true, true]);
await comprobar('1. «llegados 2 de 4»', cuenta(), 'llegados 2 de 4 ▾');
await p.waitForTimeout(1500);
await comprobar('1. no sale el aviso ámbar por ese PDF', avisoAmbar(), 0);

console.log('--- sellado sin referencia ---');
await soltar('Sin referencia.pdf', '', 0, '00416');
await abrirFicha(GRUPO);
await p.waitForSelector('#ficha-sellos .aviso-sello', { timeout: 20000 });
await comprobar('2. sigue dando el aviso ámbar y no sale en la tarjeta', [await avisoAmbar(), await sinColocar(), (await nombres()).indexOf('Sin referencia.pdf') !== -1], [1, '', true]);
await comprobar('2. la casilla sigue sin marcar', p.evaluate((c) => !!App.E.registro.asuntos[c].registroPorPersona, GRUPO), false);
await comprobar('3. sin errores en la consola', errores, []);

await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
