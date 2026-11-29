/* Prueba de la fila 750 (docs/583-COMPRAS-DE-MATERIAL.md, parte 1): la lógica pura del catálogo y de lo que
   falta (js/material-datos.js), sin navegador ni disco. */
import fs from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../js/', import.meta.url).pathname;
const contexto = { console };
contexto.window = contexto;
vm.createContext(contexto);
for (const f of ['util.js', 'material-datos.js']) vm.runInContext(fs.readFileSync(raiz + f, 'utf8'), contexto, { filename: f });
const M = contexto.Material;

let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const cat = M.normalizarCatalogo(null);
const falta = M.normalizarFalta(null);

console.log('--- categorías ---');
const cartulina = M.crearCategoria(cat, { nombre: 'Cartulina', car: M.caracteristicasDe('Formato, Color, Acabado, Gramaje, formato, '), sin: false });
comprobar('1a. las características repetidas o vacías se quitan', cartulina.categoria.car, ['Formato', 'Color', 'Acabado', 'Gramaje']);
comprobar('1b. una categoría sin nombre no se crea', M.crearCategoria(cat, { nombre: ' ', car: ['A'] }).ok, false);
comprobar('1c. una categoría sin características no se crea', M.crearCategoria(cat, { nombre: 'Algo', car: [] }).ok, false);
comprobar('1d. dos categorías con el mismo nombre (otras mayúsculas) no se crean', M.crearCategoria(cat, { nombre: 'cartulina', car: ['A'] }).ok, false);
const grapas = M.crearCategoria(cat, { nombre: 'Pequeño material', car: ['Tipo', 'Medida'], sin: true }).categoria;

console.log('--- artículos ---');
const a3 = M.crearArticulo(cat, { cat: cartulina.categoria.id, v: ['A3', 'Azul', 'Satinado', '180 g'], u: 'paquete de 50' });
const a4 = M.crearArticulo(cat, { cat: cartulina.categoria.id, v: ['A4', 'Azul', 'Mate', '180 g'], u: 'paquete de 100' });
comprobar('2a. el nombre empieza por el de la categoría', M.nombreDe(cat, a3.articulo), 'Cartulina A3 Azul Satinado 180 g');
comprobar('2b. la A3 satinada y la A4 mate son dos artículos', cat.articulos.length, 2);
comprobar('2c. el valor «Azul» entra una sola vez en su lista', cartulina.categoria.vals.Color, ['Azul']);
comprobar('2d. un artículo igual (otras mayúsculas) no se guarda y lo dice', (() => { const r = M.crearArticulo(cat, { cat: cartulina.categoria.id, v: ['a4', 'azul', 'mate', '180 G'], u: 'paquete de 100' }); return [r.ok, r.error]; })(), [false, 'Ese artículo ya existe: Cartulina A4 Azul Mate 180 g']);
comprobar('2e. un valor escrito con otras mayúsculas usa el que ya había', (() => { const r = M.crearArticulo(cat, { cat: cartulina.categoria.id, v: ['A4', 'azul', 'Mate', '200 g'], u: 'Paquete de 100' }); return [r.articulo.v[1], r.articulo.u]; })(), ['Azul', 'paquete de 100']);
comprobar('2f. sin nombre de categoría delante: «Grapas 24/6»', M.nombreDe(cat, M.crearArticulo(cat, { cat: grapas.id, v: ['Grapas', '24/6'], u: 'caja de 1000' }).articulo), 'Grapas 24/6');
comprobar('2g. sin «se compra por» no se guarda', M.crearArticulo(cat, { cat: grapas.id, v: ['Clips', ''], u: '' }).ok, false);
comprobar('2h. sin ningún valor no se guarda', M.crearArticulo(cat, { cat: grapas.id, v: ['', ''], u: 'caja' }).ok, false);
comprobar('2i. el valor nuevo que ya estaba con otras mayúsculas se elige y se avisa', M.resolverValor(['Azul', 'Rojo'], ' azul '), { valor: 'Azul', yaEstaba: true });
comprobar('2j. un valor nuevo de verdad se queda tal cual', M.resolverValor(['Azul'], 'Verde'), { valor: 'Verde', yaEstaba: false });

console.log('--- cambiar las características ---');
const antes = M.nombreDe(cat, a4.articulo);
M.cambiarCaracteristicas(cat, cartulina.categoria.id, ['Gramaje', 'Formato', 'Color', 'Acabado', 'Textura'], false);
comprobar('3a. cambiar el orden conserva los datos de los artículos', a4.articulo.v, ['180 g', 'A4', 'Azul', 'Mate', '']);
comprobar('3b. y el nombre cambia solo de orden', M.nombreDe(cat, a4.articulo), 'Cartulina 180 g A4 Azul Mate');
comprobar('3c. una característica nueva empieza con su lista vacía', cartulina.categoria.vals.Textura, []);
M.cambiarCaracteristicas(cat, cartulina.categoria.id, ['Formato', 'Color', 'Acabado', 'Gramaje'], false);
comprobar('3d. quitar una característica quita su valor y lo demás se conserva', M.nombreDe(cat, a4.articulo), antes);

console.log('--- buscar ---');
comprobar('4a. todas las palabras, en cualquier orden', M.buscar(cat, 'azul a3').map((a) => M.nombreDe(cat, a)), ['Cartulina A3 Azul Satinado 180 g']);
comprobar('4b. sin tildes ni mayúsculas', M.buscar(cat, 'PEQUENO tipo grapas').length, 0);
comprobar('4c. el nombre de la categoría también cuenta aunque no vaya delante', M.buscar(cat, 'pequeño grapas').map((a) => M.nombreDe(cat, a)), ['Grapas 24/6']);
comprobar('4d. nada escrito, nada sugerido', M.buscar(cat, '  '), []);
comprobar('4e. una palabra que no está no sugiere nada', M.buscar(cat, 'tóner'), []);

console.log('--- lo que falta ---');
const ahora = { a: a4.articulo.id, c: 2, para: 'Administración', q: 'Diego', f: '2026-11-25' };
const l1 = M.apuntar(falta, ahora);
comprobar('5a. apuntar crea una línea con quién y cuándo', [l1.ok, l1.suma, falta.lineas[0].q, falta.lineas[0].f], [true, false, 'Diego', '2026-11-25']);
const l2 = M.apuntar(falta, { ...ahora, c: 3, para: 'administración' });
comprobar('5b. lo mismo para el mismo destino suma la cantidad', [l2.suma, falta.lineas.length, falta.lineas[0].c], [true, 1, 5]);
M.apuntar(falta, { ...ahora, para: 'Conserjería' });
comprobar('5c. para otro destino es otra línea', falta.lineas.length, 2);
comprobar('5d. sin cantidad no se apunta', M.apuntar(falta, { ...ahora, c: 0 }).ok, false);
comprobar('5e. sin artículo no se apunta', M.apuntar(falta, { ...ahora, a: '' }).ok, false);
comprobar('5f. cambiar la cantidad de una línea', [M.ponerCantidad(falta, falta.lineas[0].id, 7), falta.lineas[0].c, M.ponerCantidad(falta, falta.lineas[0].id, 0)], [true, 7, false]);
const id0 = falta.lineas[0].id;
M.quitar(falta, [id0]);
comprobar('5g. quitar saca la línea y deja su lápida', [falta.lineas.length, falta.quitadas], [1, [id0]]);
const vieja = M.normalizarFalta({ lineas: [{ id: id0, a: 'x', c: 1 }, { id: 'otra', a: 'y', c: 1 }], quitadas: [id0] });
comprobar('5h. lo quitado no resucita aunque llegue de una copia vieja', M.sinQuitadas(vieja).lineas.map((l) => l.id), ['otra']);
comprobar('5i. destinos de fábrica', M.destinosDe(M.normalizarFalta(null)), ['Administración', 'Dirección', 'Jefatura de estudios', 'Conserjería']);
const nd = M.anadirDestino(falta, 'Dpto. de Lengua');
comprobar('5j. un destino nuevo se añade; otra vez, con otras mayúsculas, no', [nd.ok, M.anadirDestino(falta, 'dpto. de lengua').yaEstaba, M.destinosDe(falta).length], [true, true, 5]);
comprobar('5k. un fichero roto no rompe la lectura', [M.normalizarCatalogo({ categorias: 'x', articulos: [null, { id: 'a' }] }).articulos.length, M.normalizarFalta({ lineas: [null, 3] }).lineas.length], [0, 0]);

console.log('--- corregir el catálogo (fila 801) ---');
const papel = M.crearCategoria(cat, { nombre: 'Papel', car: ['Formato', 'Color'], sin: false }).categoria;
const pa = M.crearArticulo(cat, { cat: papel.id, v: ['A4', 'Blanco'], u: 'paquete' }).articulo;
const pb = M.crearArticulo(cat, { cat: papel.id, v: ['A3', 'Blanco'], u: 'paquete' }).articulo;
comprobar('6a. cambiar el nombre de una categoría cambia el nombre de sus artículos', (() => { const r = M.cambiarCategoria(cat, papel.id, { nombre: 'Folios', car: ['Formato', 'Color'], sin: false }); return [r.ok, M.nombreDe(cat, pa)]; })(), [true, 'Folios A4 Blanco']);
comprobar('6b. no deja poner el nombre de otra categoría (otras mayúsculas) y no cambia nada', (() => { const r = M.cambiarCategoria(cat, papel.id, { nombre: 'cartulina', car: ['Formato'], sin: false }); return [r.ok, r.error, papel.nombre, papel.car]; })(), [false, 'Ya hay una categoría que se llama «cartulina».', 'Folios', ['Formato', 'Color']]);
comprobar('6c. dejar el mismo nombre (otras mayúsculas) vale: no cuenta contra sí misma', M.cambiarCategoria(cat, papel.id, { nombre: 'FOLIOS', car: ['Formato', 'Color'], sin: false }).ok, true);
comprobar('6d. sin nombre o sin características no se cambia', [M.cambiarCategoria(cat, papel.id, { nombre: ' ', car: ['A'] }).ok, M.cambiarCategoria(cat, papel.id, { nombre: 'X', car: [] }).ok], [false, false]);
comprobar('6e. una categoría con artículos no se borra', M.borrarCategoria(cat, papel.id).ok, false);
M.ponerBaja(cat, pa.id, true); M.ponerBaja(cat, pb.id, true);
comprobar('6f. ni aunque solo tenga de los que ya no se compran', M.borrarCategoria(cat, papel.id).ok, false);
const vacia = M.crearCategoria(cat, { nombre: 'Etiquetas', car: ['Tamaño'], sin: false }).categoria;
comprobar('6g. una categoría vacía se borra y deja su lápida', (() => { const r = M.borrarCategoria(cat, vacia.id); return [r.ok, !!M.categoriaDe(cat, vacia.id), cat.borradas]; })(), [true, false, [vacia.id]]);
comprobar('6h. una copia vieja no resucita la categoría borrada', M.normalizarCatalogo({ categorias: [{ id: vacia.id, nombre: 'Etiquetas', car: ['Tamaño'] }, { id: 'otra', nombre: 'Otra', car: ['A'] }], borradas: [vacia.id] }).categorias.map((c) => c.id), ['otra']);
comprobar('6i. «ya no se compra» no sale en el buscador ni en la cuenta', [M.buscar(cat, 'folios a4').length, M.articulosDe(cat, papel.id, false).length, M.articulosDe(cat, papel.id, true).length], [0, 0, 2]);
comprobar('6j. y se conserva al releer; «volver a comprarlo» lo devuelve', (() => { const n = M.normalizarCatalogo(JSON.parse(JSON.stringify(cat))); const baja = n.articulos.filter((a) => a.baja).length; M.ponerBaja(cat, pa.id, false); return [baja, 'baja' in pa, M.buscar(cat, 'folios a4').length]; })(), [2, false, 1]);
const pc = M.crearArticulo(cat, { cat: papel.id, v: ['A5', 'Blanco'], u: 'paquete' }).articulo;
comprobar('6k. cambiar un artículo conserva su id y cambia su nombre', (() => { const r = M.cambiarArticulo(cat, pc.id, { cat: papel.id, v: ['A5', 'Crema'], u: 'Paquete' }); return [r.ok, r.articulo.id === pc.id, M.nombreDe(cat, pc), papel.vals.Color.indexOf('Crema') !== -1]; })(), [true, true, 'FOLIOS A5 Crema', true]);
comprobar('6l. no deja dejarlo igual que otro, y dejarlo como estaba sí vale', [M.cambiarArticulo(cat, pc.id, { cat: papel.id, v: ['a4', 'blanco'], u: 'paquete' }).error, M.cambiarArticulo(cat, pc.id, { cat: papel.id, v: ['A5', 'Crema'], u: 'paquete' }).ok], ['Ese artículo ya existe: FOLIOS A4 Blanco', true]);
comprobar('6m. cambiarlo de categoría lo pasa a la otra', (() => { const r = M.cambiarArticulo(cat, pc.id, { cat: grapas.id, v: ['Clips', '32'], u: 'caja' }); return [r.ok, pc.cat === grapas.id, M.nombreDe(cat, pc), M.articulosDe(cat, papel.id, true).length]; })(), [true, true, 'Clips 32', 2]);
comprobar('6n. sin «se compra por» o sin valores no se cambia', [M.cambiarArticulo(cat, pc.id, { cat: grapas.id, v: ['Clips', '32'], u: '' }).ok, M.cambiarArticulo(cat, pc.id, { cat: grapas.id, v: ['', ''], u: 'caja' }).ok], [false, false]);
const asuntos = { 'A26-0001': { pedido: { lineas: [{ a: 'otro' }, { a: pb.id }] } }, 'A26-0002': {} };
comprobar('6o. tiene uso si hay precio, petición de precio o pedido', [M.tieneUso('x1', { precios: [{ a: 'x1' }] }, {}), M.tieneUso('x2', { peticiones: [{ a: 'x2' }] }, {}), M.tieneUso(pb.id, { precios: [] }, asuntos), M.tieneUso(pa.id, { precios: [{ a: 'x1' }], peticiones: [] }, asuntos)], [true, true, true, false]);
comprobar('6p. borrar un artículo lo quita y deja su lápida; una copia vieja no lo resucita', (() => { const r = M.borrarArticulo(cat, pa.id); const n = M.normalizarCatalogo({ articulos: [{ id: pa.id, cat: papel.id, v: ['A4'], u: 'x' }], borrados: cat.borrados }); return [r.ok, !!M.articuloDe(cat, pa.id), cat.borrados.indexOf(pa.id) !== -1, n.articulos.length]; })(), [true, false, true, 0]);
comprobar('6q. las líneas de «Lo que falta» de un artículo', M.lineasDe({ lineas: [{ id: 'l1', a: 'x' }, { id: 'l2', a: 'y' }, { id: 'l3', a: 'x' }] }, 'x').map((l) => l.id), ['l1', 'l3']);

if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\nTodo bien.');
