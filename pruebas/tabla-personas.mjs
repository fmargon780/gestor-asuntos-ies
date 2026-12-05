/* Prueba de lógica (jsdom) de la fila 872 (docs/872-PIEZA-TABLA-DE-PERSONAS.md): js/tabla-personas.js y su apoyo en js/docx-tabla.js.
   1. Tabla de tres personas (columnas sin tildes ni mayúsculas, ordenadas por apellidos).
   2. Corte por unidad: tres unidades y una persona sin unidad («Sin unidad» al final, salto de página entre unidades).
   3. Columna que no es de datos: sale vacía.
   4. Fila de títulos repetida (w:tblHeader) en cada tabla.
   5. Las tablas de hoy (Docx.ponerTabla sin opciones) siguen igual.
   6. El hueco: nombre registrado, «POR UNIDAD», columnas de fábrica, hueco ajeno -> null.
   7. El .docx resultante se abre y trae las tablas. */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { construirZipDePrueba } from './apoyo/zip-de-prueba.mjs';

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
['docx.js', 'docx-tabla.js', 'tabla-personas.js'].forEach((f) => win.eval(fs.readFileSync(RAIZ + f, 'utf8')));
const Docx = win.Docx, T = win.TablaPersonas;

const per = (nombre, nie, unidad) => ({ unidad, datos: { 'Apellidos y nombre': nombre, 'Nº escolar': nie, Unidad: unidad } });
const tres = [per('Pérez Gil, Ana', '111', ''), per('Álvarez Roa, Luis', '222', ''), per('Zamora Sanz, Eva', '333', '')];
const textos = (xml) => (xml.match(/<w:t [^>]*>([^<]*)<\/w:t>/g) || []).map((x) => x.replace(/<[^>]+>/g, ''));
const cuenta = (xml, s) => xml.split(s).length - 1;

// 1. tres personas
let x = T.xml(['Apellidos y nombre', 'Nº escolar'], tres, {});
comprobar('1. tres personas: una tabla, cabecera y filas por apellidos',
  [cuenta(x, '<w:tbl>'), textos(x)], [1, ['Apellidos y nombre', 'Nº escolar', 'Álvarez Roa, Luis', '222', 'Pérez Gil, Ana', '111', 'Zamora Sanz, Eva', '333']]);
x = T.xml(['APELLIDOS Y NOMBRE', 'nº ESCOLAR'], tres, {});
comprobar('1. columnas sin tildes ni mayúsculas ni «º»', textos(x).slice(2, 4), ['Álvarez Roa, Luis', '222']);
comprobar('1. claveColumna', [T.claveColumna('Nº Id. Escolar'), T.claveColumna('TELÉFONO')], ['n id escolar', 'telefono']);

// 2. por unidad
const diez = [per('Gil, A', '1', '2ºB'), per('Roa, B', '2', '1ºA'), per('Sanz, C', '3', '10ºA'), per('Mora, D', '4', '2ºB'), per('Profe, P', '', '')];
x = T.xml(['Apellidos y nombre', 'Unidad'], diez, { porUnidad: true });
comprobar('2. cinco personas: cuatro tablas (tres unidades y «Sin unidad»)', cuenta(x, '<w:tbl>'), 4);
const titulos = (x.match(/<w:p><w:pPr><w:keepNext\/>[\s\S]*?<\/w:p>/g) || []);
comprobar('2. títulos en orden natural y «Sin unidad» al final', titulos.map((t) => textos(t)[0]), ['1ºA', '2ºB', '10ºA', 'Sin unidad']);
comprobar('2. salto de página antes de todos los títulos menos el primero', titulos.map((t) => t.includes('<w:pageBreakBefore/>')), [false, true, true, true]);
comprobar('2. la unidad 2ºB lleva sus dos personas por apellidos', textos(x.split('<w:pageBreakBefore/>')[1]).slice(3), ['Gil, A', '2ºB', 'Mora, D', '2ºB']);
x = T.xml(['Apellidos y nombre'], [per('Solo, A', '1', '')], { porUnidad: true });
comprobar('2. solo gente sin unidad: una tabla bajo «Sin unidad»', [cuenta(x, '<w:tbl>'), textos(x)[0]], [1, 'Sin unidad']);
comprobar('2. sin personas: una tabla con la cabecera', [cuenta(T.xml(['A', 'B'], [], { porUnidad: true }), '<w:tbl>'), textos(T.xml(['A', 'B'], [], {}))], [1, ['A', 'B']]);

// 3. columna que no es de datos
x = T.xml(['Apellidos y nombre', 'Sí', 'No', 'Firma'], [per('Gil, A', '1', '')], {});
comprobar('3. columnas Sí / No / Firma vacías', textos(x).slice(4), ['Gil, A', '', '', '']);

// 4. fila de títulos repetida
x = T.xml(['A'], diez, { porUnidad: true });
comprobar('4. cada tabla repite su fila de títulos', [cuenta(x, '<w:tblHeader/>'), cuenta(x, '<w:tbl>')], [4, 4]);

// 5. las tablas de hoy siguen igual
const cuerpo = (inner) => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + inner + '</w:body></w:document>';
const par = (t) => '<w:p><w:r><w:t xml:space="preserve">' + t + '</w:t></w:r></w:p>';
const zipDe = (xml) => construirZipDePrueba([
  { nombre: '[Content_Types].xml', texto: '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>', comprimir: true },
  { nombre: 'word/document.xml', texto: xml, comprimir: true }]);
let r = await Docx.ponerTabla(await zipDe(cuerpo(par('Antes') + par('{{TABLA X: a | b}}') + par('Después'))), 'TABLA X: a | b', ['a', 'b'], [['1', '2']]);
let doc = await Docx.leerEntradaDeTexto(r.bytes, 'word/document.xml');
comprobar('5. ponerTabla de siempre: encontrado, sin w:tblHeader, una tabla, el resto intacto',
  [r.encontrado, doc.includes('tblHeader'), cuenta(doc, '<w:tbl>'), doc.includes('Antes'), doc.includes('Después'), doc.includes('{{')], [true, false, 1, true, true, false]);
comprobar('5. ponerTabla de siempre: misma tabla que tablaXml sin opciones', doc.includes(Docx.tablaXml(['a', 'b'], [['1', '2']])), true);

// 6. el hueco
const h = T.deHueco('TABLA PERSONAS DEL ASUNTO: Apellidos y nombre | Sí | Firma');
comprobar('6. hueco registrado con sus columnas', h && [h.nombre, h.columnas, h.porUnidad], ['PERSONAS DEL ASUNTO', ['Apellidos y nombre', 'Sí', 'Firma'], false]);
comprobar('6. «POR UNIDAD» corta por unidad', T.deHueco('{{tabla personas del asunto por unidad: A | B}}').porUnidad, true);
comprobar('6. sin columnas: las de fábrica', T.deHueco('TABLA PERSONAS DEL ASUNTO').columnas, ['Apellidos y nombre', 'Nº escolar', 'Unidad']);
comprobar('6. un hueco ajeno no es de aquí', [T.deHueco('TABLA TUTORIAS'), T.deHueco('DATO X: y')], [null, null]);
T.registrar('PERSONAS DEL GRUPO', { columnas: ['Apellidos y nombre'], porUnidad: true });
comprobar('6. otra fila pone su propio nombre y su corte de fábrica', T.deHueco('TABLA PERSONAS DEL GRUPO SIN UNIDADES').porUnidad, false);
comprobar('6. …y de fábrica corta', T.deHueco('TABLA PERSONAS DEL GRUPO').porUnidad, true);

// 7. el .docx resultante
r = await T.ponerEn(await zipDe(cuerpo(par('Hola') + par('{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Firma}}') + par('Adiós'))), 'TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Firma', diez);
doc = await Docx.leerEntradaDeTexto(r.bytes, 'word/document.xml');
comprobar('7. el .docx se abre: tablas y títulos dentro, el resto intacto',
  [r.encontrado, cuenta(doc, '<w:tbl>'), doc.includes('Sin unidad'), doc.includes('Hola'), doc.includes('Adiós'), doc.includes('{{')], [true, 4, true, true, true, false]);
const bien = new win.DOMParser().parseFromString(doc, 'application/xml');
comprobar('7. el XML está bien formado', bien.getElementsByTagName('parsererror').length, 0);
r = await T.ponerEn(await zipDe(cuerpo(par('Hola'))), 'TABLA PERSONAS DEL GRUPO', diez);
comprobar('7. sin hueco: no encontrado', r.encontrado, false);

if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\nTodo bien.');
