/* Prueba de lógica (jsdom, sin navegador) de la fila 812 de docs/COLA.md (docs/812-TABLAS-AL-CONVERTIR-UN-PDF.md):
   las tablas y los recuadros de un PDF (js/pdf-a-tablas.js) y su paso al .docx nuevo (js/docx-crear.js), con líneas inventadas.
   1. De las órdenes de dibujo del PDF a líneas rectas (rectángulos, trazos, rellenos delgados, recortes que no cuentan).
   2. De las líneas a tablas: filas y columnas, celdas unidas, un recuadro, un marco de adorno que no cuenta, dos tablas.
   3. El texto: cada trozo a su celda; lo de fuera, en párrafos; todo en su orden.
   4. El .docx: filas, columnas, celdas unidas, texto de cada celda; un cambio de campo variable dentro de una celda se aplica.
   5. La pregunta de «columnas sin líneas» solo sale si fuera de las tablas hay un listado sin líneas. */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../js/', import.meta.url));
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
const win = dom.window;
Object.assign(win, { DecompressionStream, CompressionStream, TextEncoder, TextDecoder, Blob, Response });
win.Carpetas = { leerJson: async () => null, crear: async () => ({}), ficheros: async () => [] };
win.App = { E: {}, LARGO_MAXIMO_NOMBRE: 180 };
for (const f of ['util.js', 'plantillas.js', 'docx.js', 'genero.js', 'docx-sustituir.js', 'docx-crear.js', 'pdf-a-parrafos.js', 'pdf-a-tablas.js']) {
  win.eval(fs.readFileSync(RAIZ + f, 'utf8'));
}
const { Docx, DocxSustituir, DocxCrear, PdfAParrafos: P, PdfATablas: T } = win;

/* Los números de las órdenes de pdf.js 4.10 (los de `pdfjsLib.OPS`). */
const OPS = { save: 10, restore: 11, transform: 12, constructPath: 91, stroke: 20, closeStroke: 21, fill: 22, eoFill: 23, fillStroke: 24, eoFillStroke: 25,
  closeFillStroke: 26, closeEOFillStroke: 27, endPath: 28, clip: 29, eoClip: 30, moveTo: 13, lineTo: 14, curveTo: 15, curveTo2: 16, curveTo3: 17, closePath: 18, rectangle: 19 };
const t = (texto, x, y, alto = 11) => ({ texto, x, y, ancho: texto.length * alto * 0.5, alto });

console.log('--- 1. las líneas de la página ---');
const rectangulo = (x, y, w, h) => [[OPS.rectangle], [x, y, w, h], [x, y, x + w, y + h]];
const camino = (ops, datos) => [ops, datos, []];
let f = T.formasDe([OPS.constructPath, OPS.stroke], [camino(...rectangulo(50, 600, 200, 80)), null], OPS);
comprobar('1. un rectángulo con trazo son cuatro líneas', [f.h.length, f.v.length], [2, 2]);
f = T.formasDe([OPS.constructPath, OPS.fill], [camino(...rectangulo(50, 600, 200, 80)), null], OPS);
comprobar('1. un rectángulo relleno y grueso (un fondo) no son líneas', [f.h.length, f.v.length], [0, 0]);
f = T.formasDe([OPS.constructPath, OPS.fill, OPS.constructPath, OPS.fill], [camino(...rectangulo(50, 600, 200, 0.8)), null, camino(...rectangulo(50, 600, 0.8, 80)), null], OPS);
comprobar('1. un rectángulo relleno muy delgado es una línea (horizontal y vertical)', [f.h.length, f.v.length], [1, 1]);
f = T.formasDe([OPS.constructPath, OPS.clip, OPS.endPath], [camino(...rectangulo(0, 0, 595, 842)), null, null], OPS);
comprobar('1. un recorte no dibuja nada', [f.h.length, f.v.length], [0, 0]);
f = T.formasDe([OPS.save, OPS.transform, OPS.constructPath, OPS.stroke, OPS.restore, OPS.constructPath, OPS.stroke],
  [null, [1, 0, 0, 1, 100, 200], camino([OPS.moveTo, OPS.lineTo], [0, 0, 50, 0]), null, null, camino([OPS.moveTo, OPS.lineTo], [0, 0, 0, 50]), null], OPS);
comprobar('1. la matriz mueve las líneas y «restaurar» la quita', [f.h, f.v], [[{ y: 200, x0: 100, x1: 150 }], [{ x: 0, y0: 0, y1: 50 }]]);
f = T.formasDe([OPS.constructPath, OPS.stroke], [camino([OPS.moveTo, OPS.lineTo], [0, 0, 50, 30]), null], OPS);
comprobar('1. una línea en diagonal no cuenta', [f.h.length, f.v.length], [0, 0]);

console.log('--- 2. las tablas ---');
const linea = (xs, ys) => ({ h: ys.map((y) => ({ y, x0: xs[0], x1: xs[xs.length - 1] })), v: xs.map((x) => ({ x, y0: ys[ys.length - 1], y1: ys[0] })) });
const PAG = { ancho: 595, alto: 842 };
let r = P && T.rejillas(linea([50, 230, 410, 545], [740, 716, 692, 668]), PAG);
comprobar('2. una rejilla de 3 columnas y 3 filas: nueve celdas', [r.length, r[0].celdas.length, r[0].xs.length - 1, r[0].ys.length - 1], [1, 9, 3, 3]);
let fo = linea([50, 230, 410, 545], [740, 716, 692, 668]);
fo.v = fo.v.filter((s) => s.x !== 410).concat([{ x: 410, y0: 692, y1: 740 }]);   /* sin la línea de en medio en la última fila */
r = T.rejillas(fo, PAG);
comprobar('2. una celda unida en columnas (Curso y Grupo de la última fila)', r[0].celdas.filter((c) => c.cols > 1).map((c) => [c.f, c.c, c.cols, c.filas]), [[2, 1, 2, 1]]);
let fv = linea([50, 230, 410], [740, 716, 692]);
fv.h = fv.h.filter((s) => s.y !== 716).concat([{ y: 716, x0: 230, x1: 410 }]);   /* sin la línea de en medio en la primera columna */
r = T.rejillas(fv, PAG);
comprobar('2. una celda unida en filas (la primera columna)', r[0].celdas.filter((c) => c.filas > 1).map((c) => [c.f, c.c, c.cols, c.filas]), [[0, 0, 1, 2]]);
r = T.rejillas(linea([50, 545], [600, 520]), PAG);
comprobar('2. un recuadro es una rejilla de una celda', [r.length, r[0].celdas.length], [1, 1]);
r = T.rejillas(linea([20, 575], [820, 20]), PAG);
comprobar('2. un marco que ocupa casi toda la hoja es un adorno: no cuenta', r.length, 0);
const dos = { h: linea([50, 300], [700, 650]).h.concat(linea([50, 300], [400, 350]).h), v: linea([50, 300], [700, 650]).v.concat(linea([50, 300], [400, 350]).v) };
comprobar('2. dos tablas separadas son dos rejillas', T.rejillas(dos, PAG).length, 2);
const troceada = { h: [], v: [] };
[[50, 150], [150, 250]].forEach(([a, b]) => [700, 676, 652].forEach((y) => troceada.h.push({ y, x0: a, x1: b })));
[[700, 676], [676, 652]].forEach(([a, b]) => [50, 150, 250].forEach((x) => troceada.v.push({ x, y0: b, y1: a })));
r = T.rejillas(troceada, PAG);
comprobar('2. las líneas dibujadas por trozos (celda a celda) forman una sola tabla de 2 × 2', [r.length, r[0].celdas.length], [1, 4]);
comprobar('2. líneas sueltas que no se cruzan, o una sola, no son tabla', [T.rejillas({ h: [{ y: 700, x0: 50, x1: 500 }], v: [] }, PAG).length, T.rejillas({ h: [{ y: 700, x0: 50, x1: 500 }, { y: 600, x0: 50, x1: 500 }], v: [] }, PAG).length], [0, 0]);

console.log('--- 3. el texto en sus celdas ---');
const forma = linea([50, 230, 410, 545], [740, 716, 692, 668]);
const items = [t('Hoja de ejemplo', 50, 780, 14),
  t('Alumno', 56, 724), t('Curso', 236, 724), t('Grupo', 416, 724),
  t('Marina', 56, 700), t('1 ESO', 236, 700), t('1 A', 416, 700),
  t('Pablo', 56, 676), t('3 ESO', 236, 676), t('3 A', 416, 676),
  t('Fecha de hoy', 50, 600)];
let m = T.montar([{ ...PAG, items }], [forma]);
const resumen = (b) => b.tabla ? { tabla: b.tabla.filas.map((fi) => fi.map((c) => c.parrafos.map((p) => p.texto).join('+'))) } : b.texto;
comprobar('3. la tabla en su sitio entre el título y la fecha, con cada texto en su celda', m.bloques.map(resumen), [
  'Hoja de ejemplo', { tabla: [['Alumno', 'Curso', 'Grupo'], ['Marina', '1 ESO', '1 A'], ['Pablo', '3 ESO', '3 A']] }, 'Fecha de hoy']);
comprobar('3. los anchos de las columnas siguen a las del PDF', m.bloques[1].tabla.anchos, [180, 180, 135]);
comprobar('3. un párrafo por cada texto, sin repetidos: tantos «no repetido» como párrafos del Word', m.repetidos, [false, false, false, false, false, false, false, false, false, false, false]);
comprobar('3. hay tablas', m.hayTablas, true);
const sinLineas = T.montar([{ ...PAG, items }], [{ h: [], v: [] }]);
comprobar('3. sin líneas, todo sale en párrafos y nada es tabla', [sinLineas.hayTablas, sinLineas.bloques.some((b) => b.tabla)], [false, false]);
comprobar('3. la cabecera de dos páginas se marca repetida aunque haya tabla en medio', T.montar([{ ...PAG, items: [t('Cabecera del centro', 50, 800, 9)].concat(items) }, { ...PAG, items: [t('Cabecera del centro', 50, 800, 9), t('Otra cosa', 50, 700)] }], [forma, null]).repetidos.slice(0, 2), [true, false]);

console.log('--- 4. el .docx ---');
const unida = linea([50, 230, 410, 545], [740, 716, 692, 668]);
unida.v = unida.v.filter((s) => s.x !== 410).concat([{ x: 410, y0: 692, y1: 740 }]);   /* última fila: Curso y Grupo unidos */
unida.h = unida.h.filter((s) => s.y !== 716).concat([{ y: 716, x0: 230, x1: 545 }]);   /* primera columna: las dos primeras filas unidas */
const itemsU = [t('Nombre {{n}}', 56, 724), t('Curso', 236, 724), t('Grupo', 416, 724), t('Unido', 236, 700), t('Otro', 416, 700), t('Dos', 56, 676), t('Tres', 236, 676)];
const mu = T.montar([{ ...PAG, items: itemsU }], [unida]);
const bytes = DocxCrear.crear([{ texto: 'Antes', centrado: false }].concat(mu.bloques));
const xml = await Docx.leerEntradaDeTexto(bytes, 'word/document.xml');
comprobar('4. una tabla con sus filas, y tres columnas en la rejilla', [(xml.match(/<w:tr>/g) || []).length, (xml.match(/<w:gridCol /g) || []).length], [3, 3]);
comprobar('4. celdas unidas en columnas (gridSpan) y en filas (vMerge)', [/<w:gridSpan w:val="2"\/>/.test(xml), /<w:vMerge w:val="restart"\/>/.test(xml), /<w:vMerge\/>/.test(xml)], [true, true, true]);
comprobar('4. bordes finos y columnas fijas', [/<w:tblBorders>/.test(xml), /<w:insideV w:val="single"/.test(xml), /<w:tblLayout w:type="fixed"\/>/.test(xml)], [true, true, true]);
comprobar('4. se abre y el texto sale en su orden (las celdas unidas llevan un párrafo vacío aparte)', DocxSustituir.textosDeParrafos(xml).filter((x) => x !== ''), ['Antes', 'Nombre {{n}}', 'Curso', 'Grupo', 'Unido', 'Otro', 'Dos', 'Tres']);
comprobar('4. los párrafos que cuenta el programa son los mismos que los de «repetidos»', [DocxSustituir.parrafosConImagen(xml).length, 1 + mu.repetidos.length], [8, 8]);
comprobar('4. el .docx acaba con un párrafo detrás de la tabla (Word lo pide)', /<\/w:tbl><w:p\/><w:sectPr\/>/.test(xml), true);
const cambiado = await DocxSustituir.aplicar(bytes, { cambios: [{ id: 'x', buscar: 'Nombre {{n}}', poner: '{nombreNatural}' }] });
comprobar('4. un campo variable dentro de una celda se aplica', DocxSustituir.textosDeParrafos(await Docx.leerEntradaDeTexto(cambiado.bytes, 'word/document.xml')).indexOf('{nombreNatural}') !== -1, true);
const llena = await Docx.rellenar(cambiado.bytes, { nombreNatural: 'Pablo Aguilar' });
comprobar('4. y al generar con ella se rellena dentro de la celda', DocxSustituir.textosDeParrafos(await Docx.leerEntradaDeTexto(new Uint8Array(await llena.blob.arrayBuffer()), 'word/document.xml')).indexOf('Pablo Aguilar') !== -1, true);

console.log('--- 5. columnas sin líneas ---');
const listado = [t('Alumna Marina Aguilar', 50, 500), t('Curso 1 de la ESO', 230, 500), t('Grupo 1 A', 420, 500),
  t('Alumno Pablo Aguilar', 50, 484), t('Curso 3 de la ESO', 230, 484), t('Grupo 3 A', 420, 484),
  t('Alumna Noa Castro', 50, 468), t('Curso 2 de la ESO', 230, 468), t('Grupo 2 B', 420, 468)];
comprobar('5. un listado sin líneas, fuera de las tablas: sale la pregunta', P.tieneTabla(T.montar([{ ...PAG, items: items.concat(listado) }], [forma]).paginasSinTabla), true);
comprobar('5. una tabla con líneas, sola: no se pregunta nada', P.tieneTabla(T.montar([{ ...PAG, items }], [forma]).paginasSinTabla), false);
comprobar('5. el mismo listado sin ninguna línea: se pregunta como hoy', P.tieneTabla(T.montar([{ ...PAG, items: listado }], [null]).paginasSinTabla), true);

console.log(fallos ? '\n' + fallos + ' fallos' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
