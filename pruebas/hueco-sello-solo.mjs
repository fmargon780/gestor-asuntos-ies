/* Prueba de la fila 902 de docs/COLA.md (docs/902-HUECO-PARA-EL-SELLO-SOLO.md): la app deja sola el sitio del sello de
   registro la primera vez que un PDF va a una firma o a un registro. Con Chromium real y los datos inventados de la copia
   de pruebas (?demo=1&auto=1): los PDF se montan aquí, con pdf-lib, en la carpeta de un asunto de la demostración. */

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

const A = await pagina.evaluate(() => App.E.listaAbiertos[0].nombre);

/* Ayudas dentro de la página: montar un PDF, leerlo, mirar si un lado está libre y recoger los avisos. */
await pagina.evaluate(() => {
  window.__avisos = [];
  const original = U.aviso;
  U.aviso = function (texto, clase) { window.__avisos.push([String(texto), clase]); return original.apply(this, arguments); };
  window.__asunto = () => App.E.listaAbiertos.filter((x) => x.nombre === window.__A)[0];
  window.__pdf = async (nombre, textos, firmado) => {
    const PDFLib = await PdfHerramientas.cargarPdfLib();
    const doc = await PDFLib.PDFDocument.create();
    const fuente = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const pagina = doc.addPage([595, 842]);
    textos.forEach((t) => pagina.drawText(t[0], { x: t[1], y: t[2], size: 14, font: fuente }));
    let bytes = await doc.save();
    if (firmado) {
      const extra = new TextEncoder().encode('\n% firma 1 << /Type /Sig /Filter /Adobe.PPKLite /ByteRange [0 100 200 300] >>');
      const junto = new Uint8Array(bytes.length + extra.length); junto.set(bytes, 0); junto.set(extra, bytes.length); bytes = junto;
    }
    await Carpetas.escribirBytes(window.__asunto().handle, nombre, bytes, 'application/pdf');
  };
  window.__bytes = async (nombre, dir) => {
    const d = dir || window.__asunto().handle;
    const f = await (await d.getFileHandle(nombre)).getFile();
    return Array.from(new Uint8Array(await f.arrayBuffer()));
  };
  window.__huella = async (nombre) => { try { const b = await window.__bytes(nombre); let h = 0; for (const x of b) h = (h * 31 + x) % 1000000007; return b.length + ':' + h; } catch (e) { return 'no está'; } };
  window.__libre = async (nombre, lado, dir) => {
    const bytes = new Uint8Array(await window.__bytes(nombre, dir));
    return PrepararDocumento.todoLibre(await PrepararDocumento.abrirConPdfJs(bytes), 1.5, 0, [lado]);
  };
  window.__previas = async () => (await VersionesPrevias.listar(window.__asunto().handle)).map((f) => f.nombre);
  window.__selloMirado = (n) => { const d = DocumentosDatos.de(App.E.registro.asuntos[window.__A], n); return !!(d && d.selloMirado); };
});
await pagina.evaluate((k) => { window.__A = k; }, A);
/* Solo los avisos del sello: la demostración suelta alguno suyo (migraciones de las guías) cuando le toca. */
const avisos = () => pagina.evaluate(() => { const l = window.__avisos.filter((x) => /sello/i.test(x[0])); window.__avisos.length = 0; return l; });
const DERECHA = [['Texto en la esquina de arriba a la derecha', 300, 825], ['Cuerpo', 50, 700]];
const IZQUIERDA = [['Membrete arriba a la izquierda', 40, 825], ['Cuerpo', 50, 700]];
const LIBRE = [['Cuerpo', 50, 700]];
async function anotar(numero, tipo, datos) {
  await pagina.evaluate(async ([k, n, t, d]) => { await DocumentosDatos.anotar(k, n, Object.assign({ tipo: t, fecha: U.hoyIso(), registros: [], campos: [], texto: '' }, d || {})); }, [A, numero, tipo, datos]);
}
const registrarDelDocumento = (nombre) => pagina.evaluate(([n]) => HuecoSelloSolo.alRegistrar(window.__asunto(), n), [nombre]);
/* «Registrar» y, ya acabado, lo que pasó: [resultado, ¿el fichero sigue igual?, avisos]. Se espera a cada cosa por separado: los avisos salen mientras se hace. */
async function registrando(nombre) {
  const antes = await pagina.evaluate((n) => window.__huella(n), nombre);
  await avisos();
  const r = await registrarDelDocumento(nombre);
  const igual = (await pagina.evaluate((n) => window.__huella(n), nombre)) === antes;
  return [r, igual, await avisos()];
}

await pagina.evaluate(async () => {
  for (const t of ['SOLICITUD', 'OFICIO', 'INFORME', 'DNI']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  await RecorridoTipo.poner('SOLICITUD', { entra: true, registro: true });
  await RecorridoTipo.poner('INFORME', { entra: true, registro: true });
  await RecorridoTipo.poner('DNI', { entra: true, registro: false });
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: false });
  await RecorridoTipo.poner('MIXTO', { entra: true, devuelve: true, registro: true, firma: 'Dirección', registroSalida: true, envia: false });
});

console.log('--- los lados del sello según el recorrido ---');
await comprobar('1. el que llega y se registra: arriba a la derecha', pagina.evaluate(() => HuecoSelloSolo.lados(RecorridoTipo.de('SOLICITUD'), false)), ['D']);
await comprobar('2. el que sale y se registra: arriba a la izquierda', pagina.evaluate(() => HuecoSelloSolo.lados(RecorridoTipo.de('OFICIO'), false)), ['I']);
await comprobar('3. «nos llega y lo devolvemos» con los dos registros: los dos lados', pagina.evaluate(() => HuecoSelloSolo.lados(RecorridoTipo.de('MIXTO'), false)), ['D', 'I']);
await comprobar('4. sin registro en el recorrido: ningún lado, salvo que se pulse «Registrar» (el sentido natural)', pagina.evaluate(() => [HuecoSelloSolo.lados(RecorridoTipo.de('DNI'), false), HuecoSelloSolo.lados(RecorridoTipo.de('DNI'), true)]), [[], ['D']]);

console.log('--- «Registrar» de un papel que llega (registro de entrada) ---');
const SOL1 = '261207 SOLICITUD D26-92001.pdf', SOL2 = '261207 SOLICITUD D26-92002.pdf', INF = '261207 INFORME D26-92003.pdf', OFI1 = '261207 OFICIO D26-92004.pdf', OFI2 = '261207 OFICIO D26-92005.pdf', WORD = '261207 SOLICITUD D26-92006.docx';
await pagina.evaluate(async ([a, b, c, d, e]) => { await window.__pdf(a, [['Texto en la esquina de arriba a la derecha', 300, 825], ['Cuerpo', 50, 700]]); await window.__pdf(b, [['Membrete arriba a la izquierda', 40, 825], ['Cuerpo', 50, 700]]); await window.__pdf(c, [['Cuerpo', 50, 700]]); await window.__pdf(d, [['Membrete arriba a la izquierda', 40, 825], ['Cuerpo', 50, 700]]); await window.__pdf(e, [['Membrete arriba a la izquierda', 40, 825], ['Cuerpo', 50, 700]], true); }, [SOL1, SOL2, INF, OFI1, OFI2]);
await anotar('D26-92001', 'SOLICITUD'); await anotar('D26-92002', 'SOLICITUD'); await anotar('D26-92003', 'INFORME'); await anotar('D26-92004', 'OFICIO'); await anotar('D26-92005', 'OFICIO', { firmas: 1 });
await pagina.evaluate(async (n) => { await Carpetas.escribirBytes(window.__asunto().handle, n, new Uint8Array([80, 75, 3, 4]), 'application/octet-stream'); }, WORD);
await anotar('D26-92006', 'SOLICITUD');
await comprobar('5. antes: el sitio de arriba a la derecha está ocupado', pagina.evaluate((n) => window.__libre(n, 'D'), SOL1), false);
await avisos();
await comprobar('6. «Registrar» con texto arriba a la derecha: lo hace', registrarDelDocumento(SOL1), 'hecho');
await comprobar('7. aviso verde «He hecho hueco para el sello»', avisos(), [['He hecho hueco para el sello.', 'bueno']]);
await comprobar('8. el sitio de arriba a la derecha queda libre', pagina.evaluate((n) => window.__libre(n, 'D'), SOL1), true);
await comprobar('9. el original sin tocar está en versiones previas, con el texto arriba a la derecha', pagina.evaluate(async () => { const previas = await window.__previas(); const nombre = previas.filter((n) => /D26-92001/.test(n))[0]; if (!nombre) return previas; const h = await VersionesPrevias.carpeta(window.__asunto().handle, false); return [nombre, await window.__libre(nombre, 'D', h)]; }), ['261207 SOLICITUD D26-92001 SIN HUECO.pdf', false]);
await comprobar('10. queda apuntado que ya se miró', pagina.evaluate(() => window.__selloMirado('D26-92001')), true);
await comprobar('11. al pulsar «Registrar» otra vez, no lo vuelve a tocar ni avisa', registrando(SOL1), ['nada', true, []]);
await comprobar('12. texto solo arriba a la izquierda en un registro de entrada: no se toca y no hay aviso', registrando(SOL2), ['libre', true, []]);
await comprobar('13. con el sitio libre: ni se toca ni hay aviso', registrando(INF), ['libre', true, []]);
await comprobar('14. un Word no recibe nada', registrando(WORD), ['nada', true, []]);

console.log('--- PDF con firma electrónica ---');
await pagina.evaluate(() => RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: false }));
await comprobar('15. con firma y texto en el sitio: no se toca, ni un byte, y avisa en ámbar', registrando(OFI2), ['firmado', true, [['El texto pisa el sitio del sello, pero el PDF lleva firma electrónica y no se puede cambiar.', 'ambar']]]);

console.log('--- el que sale (registro de salida) ---');
await comprobar('16. el membrete arriba a la izquierda de un papel que sale: lo hace', registrando(OFI1).then(async (r) => [r[0], await pagina.evaluate((n) => window.__libre(n, 'I'), OFI1), r[2]]), ['hecho', true, [['He hecho hueco para el sello.', 'bueno']]]);

console.log('--- hueco que no cabe, solo consulta y fallos ---');
const NC = '261207 SOLICITUD D26-92007.pdf';
await pagina.evaluate((n) => window.__pdf(n, [['Texto en la esquina de arriba a la derecha', 300, 825], ['Cuerpo', 50, 700]]), NC);
await anotar('D26-92007', 'SOLICITUD');
await pagina.evaluate(() => { window.__medidasOriginal = App.margenesPdfLeer; App.margenesPdfLeer = async () => ({ arribaCm: 30, abajoCm: 2.5 }); });
await comprobar('17. si el hueco no cabe: aviso ámbar y el fichero igual', registrando(NC).then((r) => { return [r[0], r[1], r[2].map((x) => x[1])]; }), ['no-cabe', true, ['ambar']]);
await pagina.evaluate(() => { App.margenesPdfLeer = window.__medidasOriginal; });
const SC = '261207 SOLICITUD D26-92008.pdf';
await pagina.evaluate((n) => window.__pdf(n, [['Texto en la esquina de arriba a la derecha', 300, 825], ['Cuerpo', 50, 700]]), SC);
await anotar('D26-92008', 'SOLICITUD');
await pagina.evaluate(() => { window.__activoOriginal = SoloConsulta.activo; SoloConsulta.activo = () => true; });
await comprobar('18. en solo consulta no se escribe nada', registrando(SC), ['nada', true, []]);
await pagina.evaluate(() => { SoloConsulta.activo = window.__activoOriginal; });

console.log('--- «Poner a la firma» y «Registrar» de la tarea de papel ---');
const TIPO = 'PRUEBA HUECO DEL SELLO';
await pagina.evaluate(async ([tipo, a]) => {
  App.E.tipos.push({ tipo: tipo, categoria: 'ALUMNADO', sinHitos: true });
  await App.guardarTipos();
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; });
  await Hitos.crearDesdeGuia(a, tipo);
}, [TIPO, A]);
await pagina.evaluate(() => { window.__rutas = []; window.__botonOriginal = RutaCarpetas.botonDocumento; RutaCarpetas.botonDocumento = (a, modo, doc) => ({ click: () => window.__rutas.push(doc.nombre) }); });
await abrirFicha(A);
await pagina.fill('.ash-anadir-texto', 'Oficio de prueba');
await pagina.selectOption('.ash-anadir-papel', 'OFICIO');
await pagina.click('.ash-anadir-boton');
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea').length >= 1, null, { timeout: 8000 });
const OFI3 = '261207 OFICIO D26-92009.pdf';
await pagina.evaluate((n) => window.__pdf(n, [['Membrete arriba a la izquierda', 40, 825], ['Cuerpo', 50, 700]]), OFI3);
await anotar('D26-92009', 'OFICIO');
await pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0], l = Hitos.guionDe(null, h); await TareaPapel.asignar({ nombre: k }, h, l[0], { numero: 'D26-92009', nombre: 'a.docx' }); }, A);
await abrirFicha(A);
await avisos();
await pagina.waitForSelector('#ficha-guia .tp-boton', { timeout: 15000 });
await comprobar('19. el botón de la tarea es «Poner a la firma»', pagina.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-boton').innerText(), 'Poner a la firma');
await pagina.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-boton').click();
await pagina.waitForSelector('#cuadro-titulo:has-text("¿Quién lo firma?")', { timeout: 8000 });
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#ficha-guia .ash-espera', { timeout: 10000 });
await comprobar('20. «Poner a la firma» hace el hueco con aviso verde y la tarea queda a la firma', (async () => [await pagina.evaluate((n) => window.__libre(n, 'I'), OFI3), (await avisos()).filter((x) => /hueco para el sello/.test(x[0])), await pagina.evaluate(() => window.__selloMirado('D26-92009'))])(), [true, [['He hecho hueco para el sello.', 'bueno']], true]);
await comprobar('21. el original está en versiones previas', pagina.evaluate(async () => (await window.__previas()).filter((n) => /D26-92009/.test(n))), ['261207 OFICIO D26-92009 SIN HUECO.pdf']);
const HUELLAT = await pagina.evaluate((n) => window.__huella(n), OFI3);
await pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0], g = Hitos.guionDe(null, h)[0]; await Hitos.cambiar((d) => { const x = Hitos.buscar(d.porAsunto[k].hitos, h.id); delete x.guionHecho[g.id].espera; return d; }); await DocumentosDatos.anotar(k, 'D26-92009', { firmas: 1 }); }, A);
await abrirFicha(A);
await pagina.waitForFunction(() => /Registrar/.test((document.querySelector('#ficha-guia .tp-boton') || {}).textContent || ''), null, { timeout: 15000 });
await pagina.locator('#ficha-guia .ash-tarea').nth(0).locator('.tp-boton').click();
await pagina.waitForFunction(() => document.querySelector('#ficha-guia .tp-paso.toca') && /Falta el sellado/.test(document.querySelector('#ficha-guia .tp-paso.toca').innerText), null, { timeout: 8000 });
await comprobar('22. «Registrar» de la tarea ya no lo toca, sigue copiando la ruta y avisa solo de lo suyo', Promise.all([pagina.evaluate((n) => window.__huella(n), OFI3).then((h) => h === HUELLAT), pagina.evaluate(() => window.__rutas), avisos().then((l) => l.filter((x) => /sello/.test(x[0])))]), [true, [OFI3], []]);

await pagina.evaluate(() => { RutaCarpetas.botonDocumento = window.__botonOriginal; });
console.log('--- «Registrar» desde la ficha ---');
const FICHA = '261207 SOLICITUD D26-92010.pdf';
const B = await pagina.evaluate(() => App.E.listaAbiertos[1].nombre);
await pagina.evaluate((k) => { window.__A = k; }, B);
await pagina.evaluate((n) => window.__pdf(n, [['Texto en la esquina de arriba a la derecha', 300, 825], ['Cuerpo', 50, 700]]), FICHA);
await pagina.evaluate(async (k) => { await DocumentosDatos.anotar(k, 'D26-92010', { tipo: 'SOLICITUD', fecha: U.hoyIso(), registros: [], campos: [], texto: '' }); }, B);
await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
await pagina.waitForTimeout(400);
await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + B + '"] .nombre-pulsable').first().click();
await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
await pagina.waitForTimeout(1500);
await pagina.evaluate(() => FichaTarjetas.abrir('documentos'));
await pagina.waitForSelector('#ficha-documentos .ficha-documento-fila', { timeout: 15000 });
await comprobar('23. el botón «Registrar» del documento hace el hueco y abre el cuadro de registro', (async () => {
  await avisos();
  const fila = pagina.locator('#ficha-documentos .ficha-documento-fila').filter({ hasText: 'D26-92010' }).first();
  await fila.locator('.fila-menu-btn').first().click();
  await fila.getByRole('button', { name: 'Registrar', exact: true }).click();
  await pagina.waitForSelector('#cuadro-titulo:has-text("Registrar")', { timeout: 10000 });
  const r = [await pagina.evaluate((n) => window.__libre(n, 'D'), FICHA), (await avisos()).filter((x) => /hueco para el sello/.test(x[0])).length];
  await pagina.click('#cuadro-cancelar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
  return r;
})(), [true, 1]);

console.log('--- «Registrar» desde la mesa del hito ---');
const MESA = '261207 SOLICITUD D26-92011.pdf';
await pagina.evaluate((n) => window.__pdf(n, [['Texto en la esquina de arriba a la derecha', 300, 825], ['Cuerpo', 50, 700]]), MESA);
await pagina.evaluate(async (k) => { await DocumentosDatos.anotar(k, 'D26-92011', { tipo: 'SOLICITUD', fecha: U.hoyIso(), registros: [], campos: [], texto: '' }); }, B);
await comprobar('24. «Registrar» del documento en la mesa del hito hace el hueco y abre el cuadro', (async () => {
  await avisos();
  await pagina.evaluate(async ([k, n]) => { const h = (await Hitos.hitosDe(k))[0]; HitosDocumentoMenu.registrar(window.__asunto(), h, n); }, [B, MESA]);
  await pagina.waitForSelector('#cuadro-titulo:has-text("Registrar")', { timeout: 10000 });
  const r = [await pagina.evaluate((n) => window.__libre(n, 'D'), MESA), (await avisos()).filter((x) => /hueco para el sello/.test(x[0])).length];
  await pagina.click('#cuadro-cancelar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
  return r;
})(), [true, 1]);

console.log('--- lo de siempre ---');
await comprobar('25. sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);

async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(500);
}
