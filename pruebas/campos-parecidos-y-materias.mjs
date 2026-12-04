/* Prueba de lógica (jsdom) de la fila 838 (docs/838-VENTANA-DE-ELEGIR-CAMPO.md): lo que no necesita pantalla.

   1. La palabra genérica sola (Importe, Fecha… Día) pide «de qué»; con más palabras, no.
   2. Los parecidos: comparten una palabra de cuatro letras o más (sin «para», «como»…), en el nombre o en el «Qué es»,
      sin tildes ni mayúsculas; «del» y «la» no cuentan.
   3. Las materias: las de partida sin la clave, el reparto por materias con «Sin materia» al final, y que una materia con campos cuenta sus usos.
   4. Leer y guardar `campos.json`: `que`, `materia` y `materias` se leen, y las claves que no se conocen se conservan. */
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
win.App = { E: {} };
for (const f of ['util.js', 'campos-normalizar.js', 'campos-parecidos.js', 'campos-materias.js']) win.eval(fs.readFileSync(RAIZ + f, 'utf8'));
const { CamposParecidos: P, CamposMaterias: M, CamposNucleo: N } = win;

console.log('--- 1. la palabra genérica sola ---');
for (const n of ['Importe', 'fecha', 'NOMBRE', 'Número', 'numero', 'Hora', 'Lugar', 'Motivo', 'Cantidad', 'Total', 'Dato', 'Día', 'dia']) {
  comprobar('1. «' + n + '» sola es genérica', P.esGenerica(n), true);
}
comprobar('1. «Importe de la tasa» ya no', P.esGenerica('Importe de la tasa'), false);
comprobar('1. una palabra que no está en la lista tampoco', P.esGenerica('Proveedor'), false);
comprobar('1. con espacios alrededor sigue siendo una sola palabra', P.esGenerica('  Importe '), true);

console.log('--- 2. los parecidos ---');
const lista = [
  { nombre: 'Importe de la factura', que: 'Dinero total que dice la factura del proveedor, con IVA' },
  { nombre: 'Fecha de la factura', que: 'Fecha que lleva la factura del proveedor' },
  { nombre: 'Hora de salida de la actividad', que: 'Hora a la que sale el grupo del instituto' },
  { nombre: 'Nombre del tercero', que: 'Apellidos y nombre de la persona del asunto' },
  { nombre: 'Lugar de la actividad', que: '' }
];
const nombres = (n) => P.parecidos(n, lista).map((c) => c.nombre);
comprobar('2. comparte una palabra del nombre', nombres('Importe de la tasa'), ['Importe de la factura']);
comprobar('2. comparte una palabra del «Qué es»', nombres('Coste del proveedor'), ['Importe de la factura', 'Fecha de la factura']);
comprobar('2. sin tildes ni mayúsculas', nombres('ACTIVIDAD'), ['Hora de salida de la actividad', 'Lugar de la actividad']);
comprobar('2. «del», «para» y «la» no cuentan', nombres('Nota del curso para la clase'), []);
comprobar('2. las palabras de menos de cuatro letras no cuentan', nombres('Sol y mar'), []);
comprobar('2. nada parecido: ninguno', nombres('Talla de camiseta'), []);
comprobar('2. existe(): mismo nombre sin tildes', P.existe('importe DE LA factura', lista), true);
comprobar('2. existe(): otro nombre', P.existe('Importe', lista), false);

console.log('--- 3. las materias ---');
comprobar('3. sin la clave valen las cinco de partida', M.de({}), ['Actividades extraescolares', 'Certificados', 'Compras y facturas', 'Convivencia', 'Matrícula']);
comprobar('3. con la clave vale la guardada, aunque esté vacía', [M.de({ materias: ['A', 'B'] }), M.de({ materias: [] })], [['A', 'B'], []]);
const campos = [
  { id: 1, nombre: 'a', materia: 'Compras y facturas' }, { id: 2, nombre: 'b' }, { id: 3, nombre: 'c', materia: 'Certificados' },
  { id: 4, nombre: 'd', materia: 'Compras y facturas' }, { id: 5, nombre: 'e', materia: 'Rara' }
];
comprobar('3. el reparto: en el orden de la lista, luego las que solo usan los campos, y «Sin materia» al final',
  M.agrupar(campos, M.de({})).map((m) => [m.nombre, m.campos.map((c) => c.id)]),
  [['Certificados', [3]], ['Compras y facturas', [1, 4]], ['Rara', [5]], ['Sin materia', [2]]]);
comprobar('3. una materia sin campos no sale', M.agrupar([], M.de({})), []);
comprobar('3. los usos de una materia', [M.usos(campos, 'Compras y facturas').length, M.usos(campos, 'Convivencia').length], [2, 0]);
comprobar('3. validar: vacía, repetida (sin tildes) y buena', [M.validar('', ['A']), M.validar(' a ', ['A']), M.validar('B', ['A'])], ['Ponle un nombre a la materia.', 'Ya hay una materia con ese nombre.', '']);
comprobar('3. validar: dejar el mismo nombre al cambiarlo no es repetirlo', M.validar('A', ['A'], 'A'), '');

console.log('--- 4. leer campos.json ---');
const leido = N.normalizar({
  propios: [{ id: 'p1', nombre: 'Importe de la tasa', clase: 'importe', grupo: 'Del trámite', materia: ' Certificados ', que: ' Dinero de la tasa ', cosaNueva: { a: 1 } },
    { id: 'p2', nombre: 'Viejo', grupo: 'Inventado' }],
  calculados: [], porTipo: {}, materias: ['Matrícula', 'matrícula', '  ', 'Convivencia'], otraClaveDeOtraVersion: { x: [1, 2] }
});
comprobar('4. el propio lleva «Qué es», materia y grupo nuevo', [leido.propios[0].que, leido.propios[0].materia, leido.propios[0].grupo], ['Dinero de la tasa', 'Certificados', 'Del trámite']);
comprobar('4. un propio sin ellos no los lleva (la forma de siempre) y un grupo raro vuelve a Asunto', [Object.keys(leido.propios[1]).sort(), leido.propios[1].grupo], [['clase', 'grupo', 'id', 'nombre', 'valores'], 'Asunto']);
comprobar('4. las materias se limpian: sin repetir ni vacías', leido.materias, ['Matrícula', 'Convivencia']);
comprobar('4. se conserva una clave de otra versión, arriba y dentro de un campo', [leido.otraClaveDeOtraVersion, leido.propios[0].cosaNueva], [{ x: [1, 2] }, { a: 1 }]);
comprobar('4. sin la clave «materias» no se inventa', 'materias' in N.normalizar({}), false);
comprobar('4. los grupos que se guardan: ocho, sin «De este tipo»', N.GRUPOS_GUARDABLES, ['Persona', 'Tutores', 'Asunto', 'Documento', 'Fechas', 'Centro', 'Firmantes', 'Del trámite']);

if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\ntodo bien');
