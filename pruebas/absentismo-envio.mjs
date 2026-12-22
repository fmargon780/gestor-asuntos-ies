/* Fila 1048 (docs/1048-ENVIO-DE-ABSENTISMO-EN-UN-PDF.md): el envío del alumnado absentista. Chromium real,
   ?demo=1&auto=1&absentismo=1. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&absentismo=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 60000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.AbsentismoEnvio, null, { timeout: 120000 });

async function hasta(fn, arg, ms = 60000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}
await hasta(async () => DocCampos.campos('PROTOCOLO ABSENTISMO').length === 1 &&
  ((await Plantillas.cargar(App.E.gestor)).documentos || []).some((d) => AbsentismoEnvio.esOficio(d)), null, 120000);

const asunto = await pagina.evaluate(() => App.E.listaAbiertos.find((a) => a.ficha && a.ficha.tipo === 'ALUMNADO ABSENTISTA').nombre);
const ficheros = (re) => pagina.evaluate(async ([n, r]) => (await Carpetas.ficheros(App.E.listaAbiertos.find((a) => a.nombre === n).handle))
  .map((f) => f.nombre).filter((x) => new RegExp(r, 'i').test(x)).sort(), [asunto, re]);
const paginas = (nombre) => pagina.evaluate(async ([n, f]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  return PdfHerramientas.contarPaginas(new Uint8Array(await (await (await a.handle.getFileHandle(f)).getFile()).arrayBuffer()));
}, [asunto, nombre]);
const textoWord = (nombre) => pagina.evaluate(async ([n, f]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const xml = await Docx.leerEntradaDeTexto(await (await (await a.handle.getFileHandle(f)).getFile()).arrayBuffer(), 'word/document.xml');
  return xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
}, [asunto, nombre]);
const cerrarCapas = () => pagina.evaluate(() => {
  document.querySelectorAll('.capa-absentismo').forEach((c) => c.remove());
  if (window.WordVisor) WordVisor.cerrarSiAbierto();
  document.querySelectorAll('.mensaje').forEach((m) => m.remove());
});

async function guardarComo(fichero, tipo, alumno) {
  await pagina.evaluate(([n, f]) => { Documentos.abrir(App.E.listaAbiertos.find((x) => x.nombre === n), { ponerNombre: f }); }, [asunto, fichero]);
  await pagina.waitForSelector('#doc-guardar');
  await pagina.selectOption('#doc-tipo', tipo);
  if (alumno) {
    await pagina.fill('#doc-campos-tipo [data-doc-clase="persona"]', alumno);
    await pagina.click('#doc-campos-tipo .csg-lista li >> nth=0');
  }
  await pagina.click('#doc-guardar');
  await hasta(async ([n, f]) => !(await Carpetas.ficheros(App.E.listaAbiertos.find((a) => a.nombre === n).handle)).some((x) => x.nombre === f), [asunto, fichero]);
  await pagina.waitForSelector('#capa', { state: 'hidden' });
  await cerrarCapas();
}

async function abrirFicha() {
  await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.find((a) => a.nombre === x), 'abierto'), asunto);
  await pagina.waitForSelector('#ficha-generar-enviar .ficha-generar-cab');
}
async function pedirOficio() {
  await cerrarCapas();
  await abrirFicha();
  await pagina.click('#ficha-generar-enviar .ficha-generar-cab');
  await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Otra plantilla…');
  await pagina.waitForSelector('.plantilla-buscar-opcion');
  await pagina.fill('.plantilla-buscar-campo', 'alumnado absentista');
  await pagina.click('.plantilla-buscar-opcion');
}
async function generarOficio() {
  const antes = await ficheros('OFICIO.*\\.docx$');
  await pedirOficio();
  await hasta(async ([n, k]) => (await Carpetas.ficheros(App.E.listaAbiertos.find((a) => a.nombre === n).handle)).filter((f) => /OFICIO.*\.docx$/i.test(f.nombre)).length > k, [asunto, antes.length]);
  await pagina.waitForSelector('.word-visor-hoja section.docx');
  return (await ficheros('OFICIO.*\\.docx$')).filter((x) => antes.indexOf(x) === -1)[0];
}
async function guardarPdf() {
  await pagina.click('.word-visor-pdf');
  const si = pagina.locator('#cuadro-aceptar:visible');
  await pagina.waitForTimeout(300);
  if (await si.count()) await si.click();
  await hasta(() => Array.from(document.querySelectorAll('.mensaje')).some((m) => /PDF guardado/.test(m.textContent)), null, 60000);
  await pagina.waitForTimeout(800);
  return pagina.evaluate(() => Array.from(document.querySelectorAll('.mensaje')).map((m) => m.textContent.replace(/✕/g, '').trim()).filter((t) => /PDF/.test(t)));
}
const lineas = async () => {
  await abrirFicha();
  await pagina.waitForSelector('.abs-envio', { state: 'attached' });
  await pagina.waitForTimeout(1200);
  return pagina.evaluate(() => Array.from(document.querySelectorAll('.abs-cuadra')).map((e) => e.textContent));
};

console.log('--- la frase ---');
await comprobar('la frase de 0, 1 y 2 protocolos', pagina.evaluate(() => [0, 1, 2].map(AbsentismoEnvio.frase)),
  ['', 'Se adjunta 1 protocolo de absentismo.', 'Se adjuntan 2 protocolos de absentismo.']);

console.log('--- sin informe ---');
await pedirOficio();
await pagina.waitForSelector('#cuadro-aceptar', { state: 'visible' });
await comprobar('sin informe avisa antes de generar', pagina.evaluate(() => document.getElementById('capa').textContent.indexOf(AbsentismoEnvio.SIN_INFORME) !== -1), true);
await pagina.click('#cuadro-cancelar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await comprobar('y si se cancela no genera nada', ficheros('OFICIO.*\\.docx$'), []);

console.log('--- con informe y un protocolo ---');
await guardarComo('informe de absentismo de Seneca.pdf', 'INFORME ABSENTISMO');
await guardarComo('protocolo escaneado 1.pdf', 'PROTOCOLO ABSENTISMO', 'Castillo Pardo');
const word1 = await generarOficio();
await comprobar('el oficio dice 1 protocolo', textoWord(word1).then((t) => t.indexOf('Se adjunta 1 protocolo de absentismo.') !== -1), true);
const hojas = await pagina.evaluate(() => document.querySelectorAll('.word-visor-hoja section.docx').length);
const dichos = await guardarPdf();
await comprobar('el aviso verde dice que lleva el informe', Promise.resolve(dichos.some((t) => /Lleva detrás el informe de absentismo\./.test(t))), true);
const pdf1 = word1.replace(/\.docx$/i, '.pdf');
await comprobar('el PDF: el oficio y el listado, y detrás las 2 páginas del informe', paginas(pdf1), hojas + 2);
await comprobar('la tarea del oficio no avisa de nada', lineas(), []);
/* El sello de salida cae sobre el escudo del informe (páginas giradas): el hueco deja las mismas páginas y el sitio libre. */
await comprobar('hacer hueco para el sello no estropea las páginas unidas', pagina.evaluate(async ([n, f]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const bytes = new Uint8Array(await (await (await a.handle.getFileHandle(f)).getFile()).arrayBuffer());
  const medidas = await App.margenesPdfLeer();
  const nuevo = await PdfMargenes.conHueco(bytes, medidas.arribaCm, 0);
  return [await PdfHerramientas.contarPaginas(nuevo) === await PdfHerramientas.contarPaginas(bytes),
    await PrepararDocumento.todoLibre(await PrepararDocumento.abrirConPdfJs(nuevo), medidas.arribaCm, 0, ['I'])];
}, [asunto, pdf1]), [true, true]);

console.log('--- otro protocolo después ---');
await guardarComo('protocolo escaneado 2.pdf', 'PROTOCOLO ABSENTISMO', 'Aguilar Ponce');
await comprobar('avisa de que ya no cuadra', lineas(), ['El oficio dice 1 protocolo y ahora hay 2. Genéralo de nuevo.']);
await comprobar('el correo marca los dos protocolos', pagina.evaluate(async ([n, f]) => (await AbsentismoEnvio.adjuntosDe(App.E.listaAbiertos.find((a) => a.nombre === n), f)).length, [asunto, pdf1]), 2);
const word2 = await generarOficio();
await comprobar('el nuevo dice 2', textoWord(word2).then((t) => t.indexOf('Se adjuntan 2 protocolos de absentismo.') !== -1), true);
await cerrarCapas();
await comprobar('y el aviso desaparece', lineas(), []);

console.log('--- un informe que no se puede unir ---');
await pagina.evaluate(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const f = (await Carpetas.ficheros(a.handle)).find((x) => /INFORME ABSENTISMO/.test(x.nombre));
  await Carpetas.escribirBytes(a.handle, f.nombre, new TextEncoder().encode('%PDF-1.7 roto'), 'application/pdf');
}, asunto);
await cerrarCapas();
await generarOficio();
const hojas3 = await pagina.evaluate(() => document.querySelectorAll('.word-visor-hoja section.docx').length);
const nombre3 = await pagina.evaluate(() => WordVisor.nombrePdf(WordVisor.nombre()));
const dichos3 = await guardarPdf();
await comprobar('guarda sin él y dice por qué', Promise.resolve(dichos3.some((t) => t === 'El PDF va sin el informe de absentismo: está protegido o roto.')), true);
await comprobar('con solo las páginas del oficio', paginas(nombre3), hojas3);

await comprobar('sin errores en la consola', Promise.resolve(errores.filter((e) => !/Invalid PDF|parse|roto/i.test(e))), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
