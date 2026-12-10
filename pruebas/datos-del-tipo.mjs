/* Fila 840 de docs/COLA.md (docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md): las piezas puras de «Datos del asunto» (js/datos-del-tipo.js), sin navegador y
   con `vm`, como pruebas/campos-pasos.mjs.
   1. Qué datos usan las plantillas del tipo (marca en un texto, {si:…=…} y «Solo si» de la guía), en el orden en que salen.
   2. Las dos tablas: de dónde sale cada dato, si viene solo, qué plantillas lo usan, la casilla y «en el hito …».
   3. La migración: lo que ya había se marca (plantilla o a mano) sin cambiar lo que se pide al crear.
   4. La casilla, «+ Añadir dato» (repetido, uno de los cinco de siempre) y la ✕.
   5. Los datos de las plantillas en un asunto: lo que viene solo, lo ya escrito y lo vacío que se escribe ahí. */
import fs from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../js/', import.meta.url).pathname;
const contexto = { console, window: {} };
vm.createContext(contexto);
for (const f of ['util.js', 'util-parecidos.js', 'util-pantalla.js', 'nombres-tipos.js', 'nombres-montar.js', 'nombres-terceros.js', 'nombres.js', 'campos-normalizar.js', 'campos-guardar.js', 'campos-valores.js', 'campos.js', 'datos-del-tipo.js']) {
  vm.runInContext(fs.readFileSync(raiz + f, 'utf8'), contexto, { filename: f });
}
contexto.window.Campos = contexto.Campos;
const { DatosDelTipo: D, Campos } = contexto;

let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const lista = [
  { id: 'p:tasa', nombre: 'Importe de la tasa', marca: '{campo:Importe de la tasa}', origen: 'Manual', propioId: 'tasa' },
  { id: 'p:motivo', nombre: 'Motivo de la solicitud', marca: '{campo:Motivo de la solicitud}', origen: 'Manual', propioId: 'motivo' },
  { id: 'h:nombrenatural', nombre: 'Nombre del tercero', marca: '{nombrenatural}', origen: 'Centro de datos', tabla: 'RegAlum' },
  { id: 'f:ALUMNADO:Unidad', nombre: 'Unidad', marca: '{campo:Unidad}', origen: 'Centro de datos', tabla: 'RegAlum', columna: 'Unidad' },
  { id: 'h:limite', nombre: 'Fecha límite', marca: '{limite}', origen: 'El asunto' },
  { id: 'h:curso', nombre: 'Año académico', marca: '{curso}', origen: 'El asunto' },
  { id: 'p:suelto', nombre: 'Suelto', marca: '{campo:Suelto}', origen: 'Manual', propioId: 'suelto' },
  { id: 'a:escrito', nombre: 'Escrito a mano', marca: '{campo:Escrito a mano}', origen: 'Manual', escritoAMano: true },
  { id: 'l:Columna', nombre: 'Columna', marca: '{campo:Columna}', origen: 'El asunto' }
];
const plantillas = [
  { nombre: 'Certificado', texto: 'Para {nombrenatural}: tasa {campo:Importe de la tasa}. {campo:Unidad}. {campo:Escrito a mano}' },
  { nombre: 'Correo listo', texto: '{curso} {{LIMITE}}\n{si:Motivo de la solicitud=Beca} {campo:Importe de la tasa}' }
];
const usados = D.usos(lista, plantillas, [{ campo: 'Motivo de la solicitud', donde: 'La guía' }, { campo: 'Nombre del tercero', donde: 'La guía' }]);

console.log('--- 1. qué datos usan las plantillas ---');
comprobar('los datos y quién los usa, por el orden en que salen', usados.map((u) => [u.campo.nombre, u.usadoPor]), [
  ['Importe de la tasa', ['Certificado', 'Correo listo']],
  ['Nombre del tercero', ['Certificado', 'La guía']],
  ['Unidad', ['Certificado']],
  ['Escrito a mano', ['Certificado']],
  ['Motivo de la solicitud', ['Correo listo', 'La guía']],
  ['Fecha límite', ['Correo listo']],
  ['Año académico', ['Correo listo']]
]);
comprobar('un dato que ninguna plantilla usa no sale, ni las columnas de la lista pegada', usados.some((u) => u.campo.nombre === 'Suelto' || u.campo.nombre === 'Columna'), false);
comprobar('sin plantillas ni guía, nada', D.usos(lista, [], []), []);

console.log('--- 2. las dos tablas ---');
const porTipo = [
  { origen: 'propio', id: 'tasa', obligatorio: true, enNombre: false },
  { origen: 'propio', id: 'suelto', obligatorio: false, enNombre: false, sinPedirAlCrear: true },
  { origen: 'propio', id: 'motivo', obligatorio: false, enNombre: false, hito: 'h-1' },
  { origen: 'fichero', columna: 'Teléfono', obligatorio: false, enNombre: false }
];
const t = D.clasificar({ usados, lista: porTipo, pide: ['limite', 'via'], anadidos: ['lopide'], config: { propios: [{ id: 'suelto', nombre: 'Suelto' }] }, tituloDeHito: (id) => (id === 'h-1' ? 'Resolver' : '') });
comprobar('plantillas: nombre · de dónde sale · viene solo · casilla · pide', t.plantillas.map((f) => [f.nombre, f.de, f.vieneSolo, f.casilla, f.pide]), [
  ['Importe de la tasa', 'Se escribe en el asunto', false, true, true],
  ['Nombre del tercero', 'Centro de datos · RegAlum', true, false, false],
  ['Unidad', 'Centro de datos · RegAlum', true, false, false],
  ['Escrito a mano', 'Se escribe en el asunto', false, true, false],
  ['Motivo de la solicitud', 'Se escribe en el asunto', false, false, false],
  ['Fecha límite', 'Se escribe en el asunto', false, true, true],
  ['Año académico', 'El asunto', true, true, false]
]);
comprobar('un dato en un hito lo dice y no lleva casilla', t.plantillas.filter((f) => f.hito).map((f) => [f.nombre, f.hito, f.tituloHito]), [['Motivo de la solicitud', 'h-1', 'Resolver']]);
comprobar('«Año académico» marcado en datosAlCrear de otro tipo: aquí solo por `pide`', t.plantillas.filter((f) => f.cinco).map((f) => [f.cinco, f.pide]), [['limite', true], ['curso', false]]);
comprobar('añadidos a mano: lo que ninguna plantilla usa, con su casilla; los cinco de siempre tienen su fila', t.aMano.map((f) => [f.nombre, f.de, f.pide, f.casilla]), [
  ['Quién lo pide', 'Se escribe en el asunto', false, true],
  ['Por qué vía', 'Se escribe en el asunto', true, true],
  ['Suelto', 'Se escribe en el asunto', false, true],
  ['Teléfono', 'Centro de datos', true, true]
]);
comprobar('las plantillas de un tipo sin nada guardado: todo sin pedir', D.clasificar({ usados, lista: [], pide: [], anadidos: [] }).plantillas.every((f) => !f.pide), true);

console.log('--- 3. la migración de lo que ya había ---');
const claves = ['propio:tasa'];
const m = D.migrar(porTipo, claves);
comprobar('lo que usa una plantilla pasa a «dePlantilla»; lo demás, a «aMano»; el de un hito se deja', m.lista.map((e) => [e.id || e.columna, !!e.dePlantilla, !!e.aMano, !!e.hito]), [
  ['tasa', true, false, false], ['suelto', false, true, false], ['motivo', false, false, true], ['Teléfono', false, true, false]]);
comprobar('hubo cambio', m.cambio, true);
comprobar('lo que se pedía al crear se sigue pidiendo (la tasa y «Teléfono»; «Suelto» y el del hito, no)', m.lista.map((e) => !e.sinPedirAlCrear && !e.hito), [true, false, false, true]);
comprobar('se migra una sola vez: la segunda no cambia nada', D.migrar(m.lista, claves).cambio, false);
comprobar('lo escrito por una versión sin esta fila se conserva al normalizar', Campos.normalizar({ porTipo: { X: [{ origen: 'propio', id: 'a', aMano: true, dePlantilla: true }] }, otra: 1 }).porTipo.X[0].aMano, true);
comprobar('y las claves que no se conocen', Campos.normalizar({ porTipo: {}, otra: 1 }).otra, 1);
comprobar('datosAnadidos se normaliza como datosAlCrear', Campos.normalizar({ datosAnadidos: { X: ['via', 'curso', 'raro', 'via'] } }).datosAnadidos, { X: ['curso', 'via'] });

console.log('--- 4. la casilla, «+ Añadir dato» y la ✕ ---');
const est = { lista: m.lista, pide: ['limite'], anadidos: [] };
const fila = (n) => t.plantillas.concat(t.aMano).filter((f) => f.nombre === n)[0];
const sinTasa = D.ponerPide(est, fila('Importe de la tasa'), false, claves);
comprobar('desmarcar un dato de plantilla que solo viene de ahí quita su entrada', sinTasa.lista.some((e) => e.id === 'tasa'), false);
const conSuelto = D.ponerPide(est, fila('Suelto'), true, claves);
comprobar('marcar uno añadido a mano le quita el «sin pedir al crear»', conSuelto.lista.filter((e) => e.id === 'suelto').map((e) => !!e.sinPedirAlCrear), [false]);
const sinSuelto = D.ponerPide(conSuelto, fila('Suelto'), false, claves);
comprobar('desmarcarlo lo deja en «Añadidos a mano», sin pedirlo', sinSuelto.lista.filter((e) => e.id === 'suelto').map((e) => [!!e.sinPedirAlCrear, !!e.aMano]), [[true, true]]);
const conEscrito = D.ponerPide(est, fila('Escrito a mano'), true, claves, { origen: 'propio', id: 'nuevo' });
comprobar('marcar un {campo:…} escrito a mano crea su entrada y la pone antes que los añadidos a mano', conEscrito.lista.map((e) => e.id || e.columna), ['tasa', 'nuevo', 'suelto', 'motivo', 'Teléfono']);
comprobar('con su marca de plantilla', conEscrito.lista[1].dePlantilla, true);
comprobar('uno de los cinco: pedir y dejar de pedir pasan entre datosAlCrear y datosAnadidos', [D.ponerPide(est, fila('Fecha límite'), false, claves), D.ponerPide(est, fila('Quién lo pide'), true, claves)].map((e) => [e.pide, e.anadidos]), [[[], ['limite']], [['limite', 'lopide'], []]]);
const a1 = D.anadir(est, { origen: 'propio', id: 'nuevo2' }, '', claves);
comprobar('añadir un dato: entra en «Añadidos a mano» sin pedirlo al crear', [a1.yaEstaba, a1.estado.lista.slice(-1)[0].aMano, a1.estado.lista.slice(-1)[0].sinPedirAlCrear], [false, true, true]);
comprobar('añadir uno que ya está: lo dice y no repite', [D.anadir(est, { origen: 'propio', id: 'suelto' }, '', claves).yaEstaba, D.anadir(est, null, 'limite', claves).yaEstaba], [true, true]);
comprobar('añadir uno de los cinco que no estaba', D.anadir(est, null, 'via', claves).estado.anadidos, ['via']);
comprobar('la ✕ quita de la lista; los de siempre, de las dos listas', [D.quitar(est, fila('Suelto')).lista.some((e) => e.id === 'suelto'), D.quitar({ lista: [], pide: ['limite'], anadidos: ['via'] }, { cinco: 'limite' }).pide], [false, []]);
comprobar('el estado de entrada no se toca', est.lista.some((e) => e.id === 'suelto' && e.sinPedirAlCrear), true);

console.log('--- 5. los datos de las plantillas en un asunto ---');
const datos = [
  { nombre: 'Nombre del tercero', valor: 'Marina Aguilar Ponce', falta: false, info: { guardado: false } },
  { nombre: 'Importe de la tasa', valor: '', falta: true, info: { clase: 'importe' } },
  { nombre: 'Motivo de la solicitud', valor: 'Beca', falta: false, info: { guardado: true, delAsunto: true } },
  { nombre: 'Tipo de ayuda', valor: '', falta: true, info: { clase: 'lista', valores: ['Beca', 'Otros'] } },
  { nombre: 'Unidad', valor: '', falta: false, info: {} },
  { nombre: 'Ya está', valor: 'x', falta: false, info: {} }
];
comprobar('abierto: lo que viene solo con «viene solo», lo escrito sin él y lo vacío con su caja (clase y opciones)', D.filasDeAsunto(datos, ['Ya está'], true), [
  { titulo: 'Nombre del tercero', valor: 'Marina Aguilar Ponce', vieneSolo: true, delPlantilla: true },
  { titulo: 'Importe de la tasa', falta: true, nombre: 'Importe de la tasa', clase: 'importe', valores: null, delPlantilla: true },
  { titulo: 'Motivo de la solicitud', valor: 'Beca', vieneSolo: false, delPlantilla: true },
  { titulo: 'Tipo de ayuda', falta: true, nombre: 'Tipo de ayuda', clase: 'lista', valores: ['Beca', 'Otros'], delPlantilla: true }
]);
comprobar('en consulta o en el archivo no sale ninguna casilla', D.filasDeAsunto(datos, [], false).some((f) => f.falta), false);
comprobar('un dato que el asunto ya tiene (sin tildes ni mayúsculas) no se repite', D.filasDeAsunto(datos, ['IMPORTE DE LA TASA', 'nombre del tercero'], true).map((f) => f.titulo), ['Motivo de la solicitud', 'Tipo de ayuda', 'Ya está']);

console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
