/* Prueba de lógica (jsdom) de la fila 859 (docs/859-CAMBIAR-Y-UNIR-CAMPOS.md): las piezas puras de «Cambiar» y «Unir».
   1. js/campos-cambio-marcas.js: marcas {campo:}, {{campo:}}, {si:} en texto; sin tildes ni mayúsculas; hermanos de una persona; marca de un campo de la app.
   2. El mismo cambio en el XML de Word (marca entera, partida en carreras, varias en un párrafo) y dentro de un .docx (DocxSustituir.reescribir).
   3. `soloSi` de las guías (nombre y valores, también en `ademas`).
   4. js/campos-cambiar-plan.js: opciones (cambiadas, quitadas, repetidas, vacías), valores que no encajan, quién tiene una opción, textos.
   5. js/campos-unir-plan.js: resumen, unir en la ficha (mover o apuntar), unir en campos.json (también si el que queda es de la app), opciones que faltan, quién lo usa.
   6. js/campos-cambiar-resumen.js: lo que se dice antes de guardar. */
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
for (const f of ['util.js', 'docx-parrafo.js', 'docx.js', 'docx-sustituir.js', 'campos-clases.js', 'campos-cambio-marcas.js', 'campos-cambiar-plan.js',
  'campos-unir-plan.js', 'campos-cambiar-resumen.js']) win.eval(fs.readFileSync(RAIZ + f, 'utf8'));
win.eval("window.Campos = { claveDeCampo: function (c) { return c.origen === 'fichero' ? 'fichero:' + c.columna : c.origen + ':' + c.id; } };");
const M = win.CamposCambioMarcas, PL = win.CamposCambiarPlan, UP = win.CamposUnirPlan, RS = win.CamposCambiarResumen, Docx = win.Docx, Sust = win.DocxSustituir;
const plan = (de, a, extra) => Object.assign({ de, a, opciones: [] }, extra || {});
const copia = (o) => JSON.parse(JSON.stringify(o));

// 1. texto
const T = 'Hola {campo:Kms}, {{campo:kms}} y {campo: KMS } ({si:Kms=Sí}) {campo:Otro}';
const r1 = M.cambiarTexto(T, plan('Kms', 'Kilómetros'));
comprobar('1. renombrar: las tres marcas y el {si:}', r1.texto, 'Hola {campo:Kilómetros}, {{campo:Kilómetros}} y {campo:Kilómetros} ({si:Kilómetros=Sí}) {campo:Otro}');
comprobar('1. renombrar: cuenta cuatro', r1.veces, 4);
comprobar('1. sin tildes ni mayúsculas', M.cambiarTexto('{campo:ÁREA}', plan('area', 'Zona')).texto, '{campo:Zona}');
comprobar('1. mismo nombre: nada cambia', M.hayCambio(T, plan('Kms', 'Kms')), false);
comprobar('1. otro campo con nombre parecido no se toca', M.cambiarTexto('{campo:Kms totales}', plan('Kms', 'X')).texto, '{campo:Kms totales}');
comprobar('1. hermanos de una persona', M.cambiarTexto('{campo:Padre (DNI)} y {campo:Padre}', plan('Padre', 'Tutor', { hermanos: true })).texto, '{campo:Tutor (DNI)} y {campo:Tutor}');
comprobar('1. sin hermanos, el (DNI) no se toca', M.cambiarTexto('{campo:Padre (DNI)}', plan('Padre', 'Tutor')).texto, '{campo:Padre (DNI)}');
comprobar('1. campo de la app: se pone su marca', M.cambiarTexto('{campo:Kms}', plan('Kms', 'Curso', { marca: '{{CURSO}}' })).texto, '{{CURSO}}');
const opc = plan('Tipo', 'Tipo', { opciones: [{ de: 'Beca', a: 'Beca general' }] });
comprobar('1. cambio de opción en {si:}', M.cambiarTexto('{si:Tipo=Beca} x {si:Tipo=Otros}', opc).texto, '{si:Tipo=Beca general} x {si:Tipo=Otros}');
comprobar('1. cambio de opción: sin renombre no toca {campo:}', M.cambiarTexto('{campo:Tipo}', opc).texto, '{campo:Tipo}');
comprobar('1. {si:} de otro campo no se toca', M.hayCambio('{si:Otro=Beca}', opc), false);

// 2. XML
const t = (s) => '<w:t xml:space="preserve">' + s + '</w:t>';
const r = (s) => '<w:r><w:rPr><w:b/></w:rPr>' + t(s) + '</w:r>';
const par = (...x) => '<w:p><w:pPr/>' + x.join('') + '</w:p>';
const texto = (xml) => win.DocxParrafo.leer(xml).texto;
const p1 = par(r('Total: {campo:AITE - K'), r('ms reconocidos} km'));
const x1 = M.cambiarParrafoXml(p1, plan('AITE - Kms reconocidos', 'Kms AITE'));
comprobar('2. marca partida en dos carreras', texto(x1.xml), 'Total: {campo:Kms AITE} km');
comprobar('2. conserva el formato (negrita)', (x1.xml.match(/<w:b\/>/g) || []).length >= 1, true);
const p2 = par(r('{campo:Kms} y {campo:'), r('Kms} y {si:Kms=1}'));
comprobar('2. varias marcas en un párrafo', texto(M.cambiarParrafoXml(p2, plan('Kms', 'Km')).xml), '{campo:Km} y {campo:Km} y {si:Km=1}');
comprobar('2. párrafo sin la marca: igual', M.cambiarParrafoXml(p1, plan('Nada', 'Algo')).xml, p1);
const doc = '<w:document><w:body>' + par(r('{campo:Kms}')) + '<w:p/>' + par(r('otra {campo:Kms}')) + '</w:body></w:document>';
const x2 = M.cambiarDocumentoXml(doc, plan('Kms', 'Km'));
comprobar('2. documento entero: dos párrafos', [x2.veces, (x2.xml.match(/\{campo:Km\}/g) || []).length], [2, 2]);
comprobar('2. documento: el párrafo vacío queda', x2.xml.indexOf('<w:p/>') !== -1, true);

const zip = await construirZipDePrueba([
  { nombre: '[Content_Types].xml', texto: '<Types/>' },
  { nombre: 'word/document.xml', texto: doc, comprimir: true },
  { nombre: 'word/media/uno.txt', texto: 'no se toca' }
]);
const rz = await Sust.reescribir(zip, (n) => /document\.xml$/.test(n), (xml) => M.cambiarDocumentoXml(xml, plan('Kms', 'Km')).xml);
const ent = win.Docx.interno.leerDirectorioCentral(rz.bytes);
comprobar('2. .docx: mismas entradas', ent.map((e) => e.nombre), ['[Content_Types].xml', 'word/document.xml', 'word/media/uno.txt']);
const dx = ent.filter((e) => e.nombre === 'word/document.xml')[0];
comprobar('2. .docx: el XML nuevo se lee', new TextDecoder().decode(await win.Docx.interno.datosDeEntrada(rz.bytes, dx)).indexOf('{campo:Km}') !== -1, true);
const otro = ent.filter((e) => e.nombre === 'word/media/uno.txt')[0];
comprobar('2. .docx: lo demás queda igual', new TextDecoder().decode(await win.Docx.interno.datosDeEntrada(rz.bytes, otro)), 'no se toca');

// 3. soloSi
const guia = { pasos: [{ soloSi: { campo: 'Tipo de ayuda', valores: ['Beca', 'Otros'], ademas: [{ campo: 'tipo de ayuda', valores: ['Beca'] }, { campo: 'Zona', valores: ['A'] }] } }, { soloSi: { campo: 'Zona', valores: ['A'] } }] };
const g1 = copia(guia);
const n3 = M.cambiarSoloSi(g1, plan('Tipo de ayuda', 'Ayuda', { opciones: [{ de: 'Beca', a: 'Beca general' }] }));
comprobar('3. soloSi: nombre y valores, también en ademas', [n3, g1.pasos[0].soloSi.campo, g1.pasos[0].soloSi.valores, g1.pasos[0].soloSi.ademas[0], g1.pasos[0].soloSi.ademas[1].campo, g1.pasos[1].soloSi.campo],
  [2, 'Ayuda', ['Beca general', 'Otros'], { campo: 'Ayuda', valores: ['Beca general'] }, 'Zona', 'Zona']);

// 4. plan de cambio
const o1 = PL.opciones(['Beca', 'Traslado', 'Otros'], [{ orig: 'Beca', texto: 'Beca general' }, { orig: 'Traslado', texto: 'Traslado' }, { orig: null, texto: 'Nueva' }]);
comprobar('4. opciones: cambiada, quitada y añadida', [o1.error, o1.valores, o1.cambiadas, o1.quitadas, o1.anadidas], ['', ['Beca general', 'Traslado', 'Nueva'], [{ de: 'Beca', a: 'Beca general' }], ['Otros'], ['Nueva']]);
comprobar('4. opciones: repetida', PL.opciones(['A'], [{ orig: 'A', texto: 'A' }, { orig: null, texto: 'a' }]).error, 'La opción «a» está repetida.');
comprobar('4. opciones: una existente vacía', PL.opciones(['A', 'B'], [{ orig: 'A', texto: ' ' }, { orig: 'B', texto: 'B' }]).error, 'Una opción no puede quedar vacía: escríbela o quítala.');
comprobar('4. opciones: ninguna', PL.opciones(['A'], []).error, 'Escribe al menos una opción para la lista.');
const asuntos = {
  '260101 A uno': { campos: { 'propio:p': { valor: 'Beca' }, 'propio:f': { valor: 'mañana' } } },
  '260102 A dos': { campos: { 'propio:p': { valor: 'beca' }, 'propio:f': { valor: '2026-05-04' } } },
  '260103 A tres': { campos: { 'propio:p': { valor: 'Otros' } } },
  '260104 A cuatro': { campos: [] }
};
comprobar('4. la tienen elegida (sin tildes ni mayúsculas)', PL.conLaOpcion(asuntos, 'propio:p', 'Beca'), ['260101 A uno', '260102 A dos']);
const ne = PL.noEncajan(asuntos, 'propio:f', 'fecha', []);
comprobar('4. a Fecha: solo «mañana» no encaja', ne.map((v) => [v.asunto, v.valor, v.motivo]), [['260101 A uno', 'mañana', '“mañana” no es una fecha']]);
comprobar('4. a lista: lo que no es opción', PL.noEncajan(asuntos, 'propio:p', 'lista', ['Beca', 'Traslado']).map((v) => v.motivo), ['«Otros» no es una de las opciones']);
comprobar('4. a texto: todo encaja', PL.noEncajan(asuntos, 'propio:f', 'texto', []), []);
comprobar('4. textos', [PL.textoSeCambiara(1), PL.textoSeCambiara(3), PL.textoLaTienen(1), PL.textoLaTienen(2)],
  ['Se cambiará en 1 plantilla', 'Se cambiará en 3 plantillas', 'La tiene elegida 1 asunto', 'La tienen elegida 2 asuntos']);
comprobar('4. planDeCambio: hermanos solo en personaAsunto', [PL.planDeCambio({ nombre: 'P', clase: 'personaAsunto' }, { nombre: 'Q' }).hermanos, PL.planDeCambio({ nombre: 'P', clase: 'texto' }, { nombre: 'Q' }).hermanos], [true, false]);

// 5. unir
const K = { origen: 'propio', id: 'k', nombre: 'Kms', clase: 'texto', opciones: [] }, A = { origen: 'propio', id: 'a', nombre: 'AITE Kms', clase: 'texto', opciones: [] };
const vs = {
  u: { campos: { 'propio:k': { valor: '120' } } }, d: { campos: { 'propio:a': { valor: '80' } } },
  t: { campos: { 'propio:k': { valor: '45' }, 'propio:a': { valor: '50' } } }, n: { campos: {} }
};
comprobar('5. resumen: queda Kms, va AITE', UP.resumen(vs, K, A), { conValor: 2, pasan: 1, losDos: 1 });
const fd = { campos: { 'propio:a': { valor: '80', enNombre: true } } };
const s1 = UP.unirEnFicha(fd, K, A, { quien: 'F', cuando: 'hoy' });
comprobar('5. unir en la ficha: el valor pasa', [fd.campos, s1.movido, s1.apartado], [{ 'propio:k': { valor: '80', enNombre: false } }, true, null]);
const ft = { campos: { 'propio:k': { valor: '45' }, 'propio:a': { valor: '50' } } };
const s2 = UP.unirEnFicha(ft, K, A, { quien: 'F', cuando: 'hoy' });
comprobar('5. unir con los dos: se queda el del que queda y el otro va a notas', [ft.campos, s2.apartado, ft.notas], [{ 'propio:k': { valor: '45' } }, '50',
  [{ texto: 'Al unir los campos, «AITE Kms» tenía: 50', quien: 'F', cuando: 'hoy', auto: true }]]);
const fv = { campos: {} };
comprobar('5. asunto sin ninguno: nada cambia', [UP.unirEnFicha(fv, K, A, {}).cambiado, fv.notas], [false, undefined]);
const fp = { campos: {}, camposPropiosDelAsunto: [{ origen: 'propio', id: 'a' }] };
UP.unirEnFicha(fp, K, A, {});
comprobar('5. «solo aquí»: pasa al que se queda', fp.camposPropiosDelAsunto, [{ origen: 'propio', id: 'k' }]);
const fq = { campos: {}, camposPropiosDelAsunto: [{ origen: 'propio', id: 'k' }, { origen: 'propio', id: 'a' }] };
UP.unirEnFicha(fq, K, A, {});
comprobar('5. «solo aquí»: si ya estaba, no se repite', fq.camposPropiosDelAsunto, [{ origen: 'propio', id: 'k' }]);
const cfg = {
  propios: [{ id: 'k', nombre: 'Kms' }, { id: 'a', nombre: 'AITE Kms' }, { id: 'z', nombre: 'Z' }],
  calculados: [{ id: 'c1', nombre: 'Doble', origen: 'propio', pasos: [{ id: 'a' }] }],
  porTipo: { X: [{ origen: 'propio', id: 'a', obligatorio: true }, { origen: 'propio', id: 'z' }], Y: [{ origen: 'propio', id: 'k' }, { origen: 'propio', id: 'a' }], Z: [{ origen: 'propio', id: 'z' }] },
  desconocido: { sigue: true }
};
const cu = UP.unirEnConfig(cfg, K, A, []);
comprobar('5. campos.json: desaparece, los tipos piden el que queda', [cu.propios.map((p) => p.id), cu.porTipo.X, cu.porTipo.Y, cu.porTipo.Z.length, cu.desconocido],
  [['k', 'z'], [{ origen: 'propio', id: 'k', obligatorio: true }, { origen: 'propio', id: 'z' }], [{ origen: 'propio', id: 'k' }], 1, { sigue: true }]);
comprobar('5. campos.json: el original no se toca', cfg.propios.length, 3);
const L1 = { origen: 'propio', id: 'l1', nombre: 'L1', clase: 'lista', opciones: ['Beca'] }, L2 = { origen: 'propio', id: 'l2', nombre: 'L2', clase: 'lista', opciones: ['beca', 'Traslado'] };
comprobar('5. opciones que faltan (sin tildes ni mayúsculas)', UP.opcionesQueFaltan(L1, L2), ['Traslado']);
const cl = UP.unirEnConfig({ propios: [{ id: 'l1', valores: ['Beca'] }, { id: 'l2', valores: ['x'] }], porTipo: {} }, L1, L2, ['Traslado']);
comprobar('5. campos.json: las opciones se añaden', cl.propios[0].valores, ['Beca', 'Traslado']);
const APP = { origen: 'app', id: '', nombre: 'Curso', clase: 'texto', marca: '{{CURSO}}' };
comprobar('5. queda un campo de la app: plan con su marca', UP.planDeMarcas(APP, A).marca, '{{CURSO}}');
comprobar('5. queda uno del centro: sin marca', UP.planDeMarcas(K, A).marca, undefined);
comprobar('5. queda uno de la app: los valores no pasan, se apuntan', UP.resumen(vs, APP, A), { conValor: 2, pasan: 0, losDos: 0 });
const fa = { campos: { 'propio:a': { valor: '80' } } };
const sa = UP.unirEnFicha(fa, APP, A, { quien: 'F', cuando: 'hoy' });
comprobar('5. queda uno de la app: el valor va a notas', [fa.campos, sa.apartado, fa.notas.length], [{}, '80', 1]);
const ca = UP.unirEnConfig(cfg, APP, A, []);
comprobar('5. queda uno de la app: los tipos dejan de pedir el que desaparece', [ca.porTipo.X.map((e) => e.id), ca.porTipo.Y.map((e) => e.id)], [['z'], ['k']]);
const c9 = { origen: 'calculado', id: 'c9', nombre: 'Base' }, cfgC = { calculados: [{ id: 'c9', nombre: 'Base', pasos: [] }, { id: 'c1', nombre: 'Doble', pasos: [{ id: 'c9' }] }] };
comprobar('5. quién lo usa: un calculado parte de él', [UP.quienLoUsa(cfgC, c9), UP.quienLoUsa(cfgC, { origen: 'calculado', id: 'c1', nombre: 'Doble' }), UP.quienLoUsa(cfgC, K)], [['Doble'], [], []]);

// 6. resumen
const u = { total: 2, plantillas: [{ donde: 'Correo «Aviso»' }, { donde: 'Word «Informe»' }], otros: ['Guías'] };
const h1 = RS.usos(u);
comprobar('6. usos: dice cuántas plantillas y lista', [h1.indexOf('Se cambiará en 2 plantillas') !== -1, h1.indexOf('Word «Informe»') !== -1, h1.indexOf('También cambia en') !== -1], [true, true, true]);
comprobar('6. usos: ninguna', RS.usos({ total: 0, plantillas: [], otros: [] }).indexOf('No lo usa ninguna plantilla') !== -1, true);
comprobar('6. usos: escapa', RS.usos({ total: 1, plantillas: [{ donde: '<b>x</b>' }], otros: [] }).indexOf('<b>x</b>'), -1);
const h2 = RS.noEncajan([{ asunto: '260101 A uno', valor: 'x', motivo: '“x” no es una fecha' }], 'Fecha');
comprobar('6. no encajan: motivo, asunto sin fecha y amarillo', [h2.indexOf('“x” no es una fecha, en el asunto A uno') !== -1, h2.indexOf('amarillo') !== -1], [true, true]);
comprobar('6. no encajan: ninguno, nada', RS.noEncajan([], 'Fecha'), '');
const h3 = RS.unir({ queda: 'Kms', desaparece: 'AITE Kms', usos: u, tipos: ['FACTURA'], faltan: [], resumen: { conValor: 3, pasan: 2, losDos: 1 }, appQueda: false, claseDistinta: null });
comprobar('6. unir: asuntos, los dos y tipos', [h3.indexOf('pasa a «Kms» en 2 asuntos') !== -1, h3.indexOf('En 1 asunto estaban rellenos los dos') !== -1, h3.indexOf('FACTURA') !== -1], [true, true, true]);
const h4 = RS.unir({ queda: 'Kms', desaparece: 'B', usos: { total: 0, plantillas: [], otros: [] }, tipos: [], faltan: [], resumen: { conValor: 0, pasan: 0, losDos: 0 }, appQueda: false, claseDistinta: null });
comprobar('6. unir: ninguno relleno los dos', h4.indexOf('En ningún asunto estaban rellenos los dos') !== -1, true);

console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
