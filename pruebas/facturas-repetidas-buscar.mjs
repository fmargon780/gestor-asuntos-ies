/* Prueba de FacturasRepetidas.buscar (fila 810, docs/810-FACTURA-REPETIDA.md): qué es «la misma factura». Pura, sin navegador. */
import fs from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../js/', import.meta.url).pathname;
const contexto = { console, window: {} };
vm.createContext(contexto);
vm.runInContext(fs.readFileSync(raiz + 'facturas-repetidas.js', 'utf8'), contexto, { filename: 'facturas-repetidas.js' });
const { FacturasRepetidas } = contexto;

let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const registro = { asuntos: {
  'A': { numero: 'A26-0412', tercero: 'Papelería Sur, S.L. B11223344',
    documentos: { 'D26-00001': { factura: { num: 'F-118', fecha: '2026-11-12', nif: 'B11223344' } }, 'D26-00002': { factura: null }, 'D26-00003': { tipo: 'PEDIDO' } } },
  'B': { numero: 'A26-0500', tercero: 'Copistería Moya, S.L. B99887766', pedido: { factura: { num: 'C 77', f: '2026-03-02' }, lineas: [{}] } },
  'C': { numero: 'A26-0600', tercero: 'Sin Fecha, S.L. B55667788', documentos: { 'D26-00009': { factura: { num: 'X1', fecha: '', nif: '' } } } }
} };
const r = (nif, num, fecha, excepto) => { const c = FacturasRepetidas.buscar(nif, num, fecha, registro, excepto); return c && { asunto: c.asunto, numeroAsunto: c.numeroAsunto, proveedor: c.proveedor, fecha: c.fecha }; };

comprobar('1. misma factura: NIF, número y año', r('B11223344', 'F-118', '12/11/2026'), { asunto: 'A', numeroAsunto: 'A26-0412', proveedor: 'Papelería Sur, S.L.', fecha: '2026-11-12' });
comprobar('2. el número, sin mayúsculas ni espacios', r('B11223344', ' f-118 ', '2026-01-05') && 'coincide', 'coincide');
comprobar('3. otro año: no es la misma', r('B11223344', 'F-118', '03/05/2025'), null);
comprobar('4. otro proveedor: no es la misma', r('B87654321', 'F-118', '12/11/2026'), null);
comprobar('5. otro número: no es la misma', r('B11223344', 'F-119', '12/11/2026'), null);
comprobar('6. sin fecha en la que llega: avisa igual', r('B11223344', 'F-118', '') && 'coincide', 'coincide');
comprobar('7. sin fecha en la guardada: avisa y la fecha va vacía', r('B55667788', 'X1', '10/10/2026'), { asunto: 'C', numeroAsunto: 'A26-0600', proveedor: 'Sin Fecha, S.L.', fecha: '' });
comprobar('8. el «Nº» del bloque «Pedido y factura» cuenta, con el NIF del tercero', r('B99887766', 'c77', '02/03/2026') && 'coincide', 'coincide');
comprobar('9. no avisa del propio documento', r('B11223344', 'F-118', '12/11/2026', { asunto: 'A', doc: 'D26-00001' }), null);
comprobar('10. sí de otro documento del mismo asunto', r('B11223344', 'F-118', '12/11/2026', { asunto: 'A', doc: 'D26-00077' }) && 'coincide', 'coincide');
comprobar('11. desde el bloque, no cuenta ningún documento del propio asunto', r('B11223344', 'F-118', '12/11/2026', { asunto: 'A', bloque: true }), null);
comprobar('12. sin NIF o sin número no se busca', [r('', 'F-118', '12/11/2026'), r('B11223344', '', '12/11/2026')], [null, null]);
comprobar('13. los documentos sin factura (null o ausente) no cuentan', FacturasRepetidas.guardadas(registro).length, 3);
comprobar('14. el NIF al final del tercero', [FacturasRepetidas.nifDelTercero('Papelería Sur, S.L. B11223344'), FacturasRepetidas.nifDelTercero('Aguilar Ponce, Marina 2100001')], ['B11223344', '']);
comprobar('15. lo que se apunta del documento', [FacturasRepetidas.anotacion(' F-118 ', '12/11/2026', 'b-1122 3344'), FacturasRepetidas.anotacion('', '12/11/2026', 'B1')], [{ num: 'F-118', fecha: '2026-11-12', nif: 'B11223344' }, null]);

console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
