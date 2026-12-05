/* Prueba de lógica (jsdom, sin navegador) de la fila 839 de docs/COLA.md (docs/839-PONER-UN-CAMPO-CON-UN-CLIC.md):
   poner un campo en un punto de un párrafo, sin texto seleccionado (js/plantilla-insertar.js, el cambio `insertar` de
   js/plantilla-retocar.js y su aplicación en js/docx-sustituir.js, con la pieza `DocxParrafo.insertar` de la fila 873).
   1. `posicion`: principio, mitad, final, espacios que la vista junta, lo de delante ya no está, sin sitio.
   2. `enParrafo` sobre el XML de un párrafo: vacío (`<w:p/>`, con marca de párrafo), principio, mitad, final, varias carreras
      con su formato.
   3. En un .docx entero, por «Retocar»: se cuenta una vez, el Word guardado lleva el campo donde se pidió y nada más cambia;
      dos campos en un mismo párrafo (a la derecha y a la izquierda del anterior), uno detrás de un cambio de texto, quitar uno.
   4. Un campo en una línea vacía y qué párrafo del original es una línea vacía de la vista.
   5. Lo que apunta «Lo que has cambiado». */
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
win.Carpetas = { leerJson: async () => null, crear: async () => ({}), ficheros: async () => [] };
win.App = { E: {}, LARGO_MAXIMO_NOMBRE: 180 };
for (const f of ['util.js', 'plantillas.js', 'docx.js', 'genero.js', 'docx-parrafo.js', 'plantilla-insertar.js', 'docx-sustituir.js', 'plantilla-retocar.js']) {
  win.eval(fs.readFileSync(RAIZ + f, 'utf8'));
}
const { DocxParrafo, DocxSustituir, PlantillaInsertar, PlantillaRetocar } = win;

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const r = (t, rpr) => '<w:r>' + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + t + '</w:t></w:r>';
const p = (...runs) => '<w:p>' + runs.join('') + '</w:p>';

/* ---------- 1: la posición ---------- */
console.log('--- 1. la posición ---');
const P = PlantillaInsertar.posicion;
comprobar('1. sin nada delante: el principio', P('Se informa de que', ''), 0);
comprobar('1. en mitad de una palabra', P('Se informa de que', 'Se inf'), 6);
comprobar('1. entre dos palabras, detrás del espacio', P('Se informa de que', 'Se informa '), 11);
comprobar('1. entre dos palabras, pegado a la primera', P('Se informa de que', 'Se informa'), 10);
comprobar('1. al final', P('Se informa de que', 'Se informa de que'), 17);
comprobar('1. la vista junta los espacios dobles y el tabulador', P('Se  informa\tde que', 'Se informa de '), 15);
comprobar('1. línea vacía', P('', ''), 0);
comprobar('1. lo de delante ya no está entero: se busca el final', P('Hola {A} mundo y más', 'Hola {B} mundo'), 14);
comprobar('1. lo de delante no está en ningún sitio: no se sabe', P('Hola mundo', 'zzz'), null);

/* ---------- 2: el XML de un párrafo ---------- */
console.log('--- 2. el XML de un párrafo ---');
const E = (xml, antes, poner) => { const o = PlantillaInsertar.enParrafo(xml, antes, poner); return [o.puesto, DocxParrafo.leer(o.xml).texto]; };
comprobar('2. párrafo vacío sin etiquetas (<w:p/>)', E('<w:p/>', '', '{Nombre}'), [true, '{Nombre}']);
comprobar('2. párrafo vacío con su marca de párrafo', E('<w:p><w:pPr><w:rPr><w:b/></w:rPr></w:pPr></w:p>', '', '{Nombre}'), [true, '{Nombre}']);
comprobar('2. el vacío toma el formato de la marca de párrafo', /<w:r><w:rPr><w:b\/><\/w:rPr><w:t xml:space="preserve">\{Nombre\}<\/w:t><\/w:r>/.test(PlantillaInsertar.enParrafo('<w:p><w:pPr><w:rPr><w:b/></w:rPr></w:pPr></w:p>', '', '{Nombre}').xml), true);
const unaCarrera = p(r('Se informa de que el alumno'));
comprobar('2. principio', E(unaCarrera, '', '{X}'), [true, '{X}Se informa de que el alumno']);
comprobar('2. mitad, entre dos palabras', E(unaCarrera, 'Se informa de que ', '{X}'), [true, 'Se informa de que {X}el alumno']);
comprobar('2. final', E(unaCarrera, 'Se informa de que el alumno', '{X}'), [true, 'Se informa de que el alumno{X}']);
const variasCarreras = p(r('Se informa de que ', '<w:i/>'), r('Carla', '<w:b/>'), r(' Espejo debe presentar'));
comprobar('2. varias carreras: entre dos carreras toma el formato de la anterior', (() => {
  const o = PlantillaInsertar.enParrafo(variasCarreras, 'Se informa de que ', '{X}').xml;
  return [DocxParrafo.leer(o).texto, /<w:i\/><\/w:rPr><w:t xml:space="preserve">Se informa de que \{X\}<\/w:t>/.test(o), /<w:b\/><\/w:rPr><w:t xml:space="preserve">Carla<\/w:t>/.test(o)];
})(), ['Se informa de que {X}Carla Espejo debe presentar', true, true]);
comprobar('2. varias carreras: dentro de la carrera del medio', (() => {
  const o = PlantillaInsertar.enParrafo(variasCarreras, 'Se informa de que Ca', '{X}').xml;
  return [DocxParrafo.leer(o).texto, /<w:b\/><\/w:rPr><w:t xml:space="preserve">Ca\{X\}rla<\/w:t>/.test(o)];
})(), ['Se informa de que Ca{X}rla Espejo debe presentar', true]);
comprobar('2. varias carreras: al final, con el formato de la última', (() => {
  const o = PlantillaInsertar.enParrafo(variasCarreras, 'Se informa de que Carla Espejo debe presentar', '{X}').xml;
  return DocxParrafo.leer(o).texto;
})(), 'Se informa de que Carla Espejo debe presentar{X}');
comprobar('2. un campo con & y < se escribe escapado y se lee igual', E(unaCarrera, 'Se', '{A & B <C>}'), [true, 'Se{A & B <C>} informa de que el alumno']);
comprobar('2. sin campo o sin sitio, el párrafo queda igual', [PlantillaInsertar.enParrafo(unaCarrera, 'zzz', '{X}').puesto, PlantillaInsertar.enParrafo(unaCarrera, 'Se', '').puesto], [false, false]);

/* ---------- 3: un .docx entero, por «Retocar» ---------- */
console.log('--- 3. un .docx entero ---');
const CUERPO = [
  p(r('AVISO DE REVISIÓN', '<w:b/>')),                                          // 0
  p(r('Se informa de que el alumno '), r('Carla', '<w:b/>'), r(' Espejo debe presentar su documentación.')),   // 1
  '<w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p>',                      // 2: línea vacía
  p(r('Este aviso vale para el curso 2025.')),                                   // 3
  '<w:p><w:pPr><w:rPr><w:i/></w:rPr></w:pPr></w:p>',                             // 4: otra línea vacía, en cursiva
  p(r('Gracias.')),                                                              // 5
  p(r('En Localidad de pruebas, a 3 de octubre de 2026'))                        // 6
];
const documento = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + W + '><w:body>' + CUERPO.join('') +
  '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>';
const original = await construirZipDePrueba([
  { nombre: '[Content_Types].xml', texto: '<Types/>', comprimir: false },
  { nombre: 'word/document.xml', texto: documento, comprimir: true },
  { nombre: 'word/styles.xml', texto: '<styles/>', comprimir: false }
]);
const textos = async (bytes) => (await DocxSustituir.leerParrafos(bytes)).cuerpo;
const xmlDe = async (bytes) => DocxSustituir.xmlDelCuerpo(bytes);

let s = PlantillaRetocar.nueva(original);
await s.aplicar();
let res = await s.anadir({ tipo: 'insertar', indice: 1, antes: 'Se informa de que el alumno ', poner: '{Nombre del tercero}', nombreCampo: 'Nombre del tercero', buscar: '' });
comprobar('3. se acepta y cuenta una vez', [!!res.linea, s.veces(res.linea)], [true, 1]);
let t = await textos(s.trabajo.bytes);
comprobar('3. el párrafo lleva el campo donde se pidió', t[1], 'Se informa de que el alumno {Nombre del tercero}Carla Espejo debe presentar su documentación.');
comprobar('3. los demás párrafos, igual', t.filter((_, i) => i !== 1), (await textos(original)).filter((_, i) => i !== 1));
const xml1 = await xmlDe(s.trabajo.bytes);
comprobar('3. el Word guardado se puede releer y la negrita de «Carla» sigue', [t.length, /<w:b\/><\/w:rPr><w:t xml:space="preserve">Carla<\/w:t>/.test(xml1)], [CUERPO.length, true]);
comprobar('3. el original no se toca', (await textos(original))[1].indexOf('{Nombre') === -1, true);

res = await s.anadir({ tipo: 'insertar', indice: 1, antes: 'Se informa de que el alumno {Nombre del tercero}Carla Espejo debe presentar su documentación.', poner: '{Grupo}', nombreCampo: 'Grupo', buscar: '' });
t = await textos(s.trabajo.bytes);
comprobar('3. otro campo al final del mismo párrafo (la vista ya lleva el primero)', t[1], 'Se informa de que el alumno {Nombre del tercero}Carla Espejo debe presentar su documentación.{Grupo}');
res = await s.anadir({ tipo: 'insertar', indice: 1, antes: 'Se', poner: '{Curso}', nombreCampo: 'Curso', buscar: '' });
t = await textos(s.trabajo.bytes);
comprobar('3. otro a la izquierda de los anteriores', t[1], 'Se{Curso} informa de que el alumno {Nombre del tercero}Carla Espejo debe presentar su documentación.{Grupo}');
await s.quitar(s.lineas[0].id);
t = await textos(s.trabajo.bytes);
comprobar('3. quitar el primero: los otros dos siguen, el segundo busca su sitio por lo que queda delante', t[1], 'Se{Curso} informa de que el alumno Carla Espejo debe presentar su documentación.{Grupo}');

s = PlantillaRetocar.nueva(original);
await s.aplicar();
await s.anadir({ tipo: 'texto', buscar: 'el alumno', poner: 'la alumna' });
await s.anadir({ tipo: 'insertar', indice: 1, antes: 'Se informa de que la alumna ', poner: '{Nombre}', nombreCampo: 'Nombre', buscar: '' });
t = await textos(s.trabajo.bytes);
comprobar('3. un campo detrás de un texto ya cambiado', t[1], 'Se informa de que la alumna {Nombre}Carla Espejo debe presentar su documentación.');

s = PlantillaRetocar.nueva(original);
await s.aplicar();
res = await s.anadir({ tipo: 'insertar', indice: 3, antes: 'texto que no existe en ese párrafo', poner: '{X}', nombreCampo: 'X', buscar: '' });
comprobar('3. un punto que no se encuentra avisa y no cambia nada', [!!res.aviso, s.lineas.length, (await textos(s.trabajo.bytes))[3]], [true, 0, 'Este aviso vale para el curso 2025.']);

/* ---------- 4: líneas vacías ---------- */
console.log('--- 4. líneas vacías ---');
s = PlantillaRetocar.nueva(original);
await s.aplicar();
res = await s.anadir({ tipo: 'insertar', indice: 2, antes: '', poner: '{Fecha de hoy}', nombreCampo: 'Fecha de hoy', buscar: '' });
t = await textos(s.trabajo.bytes);
comprobar('4. un campo en una línea vacía: entra en esa línea', [t[2], t.length], ['{Fecha de hoy}', CUERPO.length]);
res = await s.anadir({ tipo: 'insertar', indice: 4, antes: '', poner: '{Firmante}', nombreCampo: 'Firmante', buscar: '' });
t = await textos(s.trabajo.bytes);
comprobar('4. y en otra con marca de párrafo en cursiva, con esa cursiva', [t[4], /<w:i\/><\/w:rPr><w:t xml:space="preserve">\{Firmante\}<\/w:t>/.test(await xmlDe(s.trabajo.bytes))], ['{Firmante}', true]);

/* Qué párrafo del original es una línea vacía de la vista (js/plantilla-retocar.js, parrafoOriginal). */
const vista = CUERPO.map((_, i) => ['AVISO DE REVISIÓN', 'Se informa de que el alumno Carla Espejo debe presentar su documentación.', '', 'Este aviso vale para el curso 2025.', '', 'Gracias.', 'En Localidad de pruebas, a 3 de octubre de 2026'][i]);
const todos = [0, 1, 2, 3, 4, 5, 6];
comprobar('4. la primera línea vacía de la vista es el párrafo 2', PlantillaRetocar.parrafoOriginal(vista, 2, vista, todos), 2);
comprobar('4. la segunda es el 4', PlantillaRetocar.parrafoOriginal(vista, 4, vista, todos), 4);
comprobar('4. si antes se ha quitado un párrafo, sigue siendo la misma línea vacía', PlantillaRetocar.parrafoOriginal(vista.filter((_, i) => i !== 0), 3, vista.filter((_, i) => i !== 0), todos.filter((i) => i !== 0)), 4);
comprobar('4. con otro número de párrafos en la vista que en el Word, por el puesto entre las vacías', PlantillaRetocar.parrafoOriginal(['x'].concat(vista), 5, vista, todos), 4);
comprobar('4. si no hay las mismas vacías, no se sabe', PlantillaRetocar.parrafoOriginal(['x', ''].concat(vista), 4, vista, todos), null);

/* ---------- 5: lo que apunta la lista ---------- */
console.log('--- 5. «Lo que has cambiado» ---');
comprobar('5. un campo puesto con un clic', PlantillaRetocar.descripcion({ tipo: 'insertar', nombreCampo: 'Fecha de hoy' }), { antes: 'Campo «Fecha de hoy» puesto', despues: '' });
comprobar('5. un campo en lugar de un texto', PlantillaRetocar.descripcion({ tipo: 'dato', buscar: 'el alumno', poner: '{Nombre}', nombreCampo: 'Nombre' }), { antes: '“el alumno”', despues: 'campo «Nombre»' });
comprobar('5. un cambio de siempre se describe como antes', PlantillaRetocar.descripcion({ tipo: 'dato', buscar: 'a', poner: '{b}' }), { antes: 'a', despues: '{b}' });

if (fallos) { console.log('\n' + fallos + ' fallos.'); process.exit(1); }
console.log('\nTodas las pruebas de «poner un campo con un clic» (lógica) pasan.');
