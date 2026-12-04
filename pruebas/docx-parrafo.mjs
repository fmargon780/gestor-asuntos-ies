/* Prueba de lógica (jsdom) de la fila 873 (docs/873-PIEZA-ESCRIBIR-EN-UN-PARRAFO.md): js/docx-parrafo.js.
   1. Leer: texto seguido y mapa letra -> trozo.
   2. Insertar: párrafo vacío (con y sin marca de formato, y <w:p/>), principio, mitad, final, varias carreras, escapado.
   3. Sustituir: una carrera, texto partido en tres carreras, varias apariciones, sin tildes / sin mayúsculas, sin hallazgo.
   4. El .docx resultante se abre y conserva el formato de alrededor. */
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
win.eval(fs.readFileSync(RAIZ + 'docx-parrafo.js', 'utf8'));
win.eval(fs.readFileSync(RAIZ + 'docx.js', 'utf8'));
const P = win.DocxParrafo, Docx = win.Docx;

const t = (s) => '<w:t xml:space="preserve">' + s + '</w:t>';
const r = (rpr, s) => '<w:r>' + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + t(s) + '</w:r>';
const N = '<w:b/>', C = '<w:i/>';
const par = (...runs) => '<w:p><w:pPr><w:jc w:val="both"/></w:pPr>' + runs.join('') + '</w:p>';
const texto = (xml) => P.leer(xml).texto;

// 1. leer
const p1 = par(r(N, 'Hola '), r(C, 'mun'), r('', 'do &amp; co'));
const l = P.leer(p1);
comprobar('1. leer: texto seguido, con entidades decodificadas', l.texto, 'Hola mundo & co');
comprobar('1. leer: mapa letra -> trozo', [l.mapa[0], l.mapa[5], l.mapa[8], l.mapa[14]], [0, 1, 2, 2]);
comprobar('1. leer: cada trozo conoce su carrera', l.trozos.map((x) => x.carrera), [0, 1, 2]);

// 2. insertar
comprobar('2. párrafo vacío: carrera nueva tras pPr', P.insertar('<w:p><w:pPr><w:jc w:val="both"/></w:pPr></w:p>', 0, 'Hola'),
  '<w:p><w:pPr><w:jc w:val="both"/></w:pPr><w:r>' + t('Hola') + '</w:r></w:p>');
comprobar('2. párrafo vacío con formato de la marca de párrafo', P.insertar('<w:p><w:pPr><w:rPr><w:b/></w:rPr></w:pPr></w:p>', 0, 'X'),
  '<w:p><w:pPr><w:rPr><w:b/></w:rPr></w:pPr><w:r><w:rPr><w:b/></w:rPr>' + t('X') + '</w:r></w:p>');
comprobar('2. <w:p/> vacío', P.insertar('<w:p/>', 0, 'X'), '<w:p><w:r>' + t('X') + '</w:r></w:p>');
comprobar('2. párrafo sin texto pero con carrera vacía: usa su formato', P.insertar('<w:p><w:r><w:rPr><w:b/></w:rPr></w:r></w:p>', 0, 'X'),
  '<w:p><w:r><w:rPr><w:b/></w:rPr>' + t('X') + '</w:r></w:p>');
comprobar('2. principio (formato de la primera carrera)', P.insertar(p1, 0, '[A]'), par(r(N, '[A]Hola '), r(C, 'mun'), r('', 'do &amp; co')));
comprobar('2. mitad dentro de una carrera', P.insertar(p1, 6, '-'), par(r(N, 'Hola '), r(C, 'm-un'), r('', 'do &amp; co')));
comprobar('2. final (formato de la última carrera)', P.insertar(p1, 999, '.'), par(r(N, 'Hola '), r(C, 'mun'), r('', 'do &amp; co.')));
comprobar('2. justo en el borde entre carreras: formato de la letra anterior', P.insertar(p1, 5, '_'), par(r(N, 'Hola _'), r(C, 'mun'), r('', 'do &amp; co')));
comprobar('2. se escapa < & >', texto(P.insertar(p1, 0, '<a&b>')), '<a&b>Hola mundo & co');
comprobar('2. el XML lleva el texto escapado', P.insertar('<w:p/>', 0, '<&>').includes('&lt;&amp;&gt;'), true);
comprobar('2. texto vacío no cambia nada', P.insertar(p1, 3, ''), p1);

// 3. sustituir
let s = P.sustituir(par(r(N, 'Hola mundo')), 'mundo', 'Ana');
comprobar('3. una carrera', [s.xml, s.veces], [par(r(N, 'Hola Ana')), 1]);
const tres = par(r(N, 'Estimado {no'), r(C, 'mbre'), r('<w:u w:val="single"/>', '} Pérez'));
s = P.sustituir(tres, '{nombre}', 'Luis');
comprobar('3. partido en tres carreras: manda el formato de la primera', s.xml, par(r(N, 'Estimado Luis'), r(C, ''), r('<w:u w:val="single"/>', ' Pérez')));
comprobar('3. partido en tres: texto final', [texto(s.xml), s.veces], ['Estimado Luis Pérez', 1]);
s = P.sustituir(par(r(N, 'ab ab '), r(C, 'a'), r('', 'b ab')), 'ab', 'X');
comprobar('3. varias apariciones (una partida en dos carreras)', [texto(s.xml), s.veces], ['X X X X', 4]);
comprobar('3. la aparición partida deja el formato de su primera letra', s.xml, par(r(N, 'X X '), r(C, 'X'), r('', ' X')));
s = P.sustituir(par(r(N, 'Información')), 'INFORMACION', 'Dato', { sinTildes: true, sinMayusculas: true });
comprobar('3. sin tildes ni mayúsculas', [texto(s.xml), s.veces], ['Dato', 1]);
comprobar('3. exacto por defecto: no encuentra con otra tilde/mayúscula', P.sustituir(par(r(N, 'Información')), 'informacion', 'x').veces, 0);
comprobar('3. solo sin mayúsculas', P.sustituir(par(r(N, 'Ana ANA')), 'ana', 'B', { sinMayusculas: true }).veces, 2);
comprobar('3. no aparece: mismo xml', P.sustituir(p1, 'zzz', 'x'), { xml: p1, veces: 0 });
comprobar('3. buscar vacío: mismo xml', P.sustituir(p1, '', 'x'), { xml: p1, veces: 0 });
comprobar('3. lo nuevo se escapa y contiene lo viejo sin bucle', texto(P.sustituir(par(r(N, 'a & b')), '&', '&&<').xml), 'a &&< b');
comprobar('3. sustituir por vacío', texto(P.sustituir(par(r(N, 'Hola '), r(C, 'mundo')), 'a m', '').xml), 'Holundo');

// 4. el .docx resultante se abre y conserva el formato
const doc = (cuerpo) => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + cuerpo + '</w:body></w:document>';
const nuevoXml = doc(P.sustituir(tres, '{nombre}', 'Luis').xml + P.insertar('<w:p><w:pPr><w:jc w:val="both"/></w:pPr></w:p>', 0, 'Vacío') + P.insertar(par(r(N, 'Fin')), 99, '.'));
const zip = await construirZipDePrueba([
  { nombre: '[Content_Types].xml', texto: '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>', comprimir: true },
  { nombre: 'word/document.xml', texto: nuevoXml, comprimir: true }
]);
const leido = await Docx.leerEntradaDeTexto(zip, 'word/document.xml');
comprobar('4. el .docx se abre y el XML es el escrito', leido, nuevoXml);
const parrafos = leido.match(/<w:p\b[\s\S]*?<\/w:p>/g);
comprobar('4. tres párrafos con su texto', parrafos.map(texto), ['Estimado Luis Pérez', 'Vacío', 'Fin.']);
comprobar('4. conserva negrita, cursiva y subrayado de alrededor', [/<w:b\/>/.test(parrafos[0]), /<w:i\/>/.test(parrafos[0]), /w:u w:val="single"/.test(parrafos[0]), /w:jc/.test(parrafos[1])], [true, true, true, true]);

if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\nTodo bien');
