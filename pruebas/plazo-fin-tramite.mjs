/* Prueba en navegador de verdad de la fila 845 (docs/845-PLAZO-DESDE-EL-FIN-DEL-TRAMITE.md): el plazo para conservar
   un asunto cerrado cuenta desde el «Fin del trámite», no desde el día en que se cierra en la app.

   1. El cálculo: el día más reciente de lo enviado, registrado o fechado en los documentos; lo posterior al cierre no
      cuenta; sin documentos con fecha, el día del cierre.
   2. Al cerrar un asunto, su ficha y su entrada del índice llevan `finTramite`.
   3. La ficha del asunto cerrado enseña «Cerrado el …» y «Fin del trámite: …» con el lápiz; corregir lo deja
      «(corregido)» y sale igual en la ficha y en el índice.
   4. Reabrir y volver a cerrar: el corregido a mano se queda; el otro se calcula de nuevo.
   5. Los asuntos ya cerrados reciben el suyo con la pasada de fondo, una sola vez por ordenador.
   6. El plazo cuenta desde el fin del trámite y solo avisan los tipos con años Y con tabla de valoración. */
import { chromium } from 'playwright';
import fs from 'fs';

const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1600, height: 950 } });
const errores = [];
pagina.on('console', m => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript(preparacion);
await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
async function esperar(fn, arg) {
  for (let i = 0; i < 100; i++) {
    if (await pagina.evaluate(fn, arg)) return;
    await pagina.waitForTimeout(100);
  }
}

await pagina.click('#btn-abiertos');
await pagina.click('#btn-archivo');
await pagina.fill('#campo-usuario', 'Francisco');
await pagina.waitForSelector('#btn-entrar:not([disabled])');
await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');

console.log('--- 1. el cálculo ---');
const calcular = (ficha, cierre) => pagina.evaluate(([f, c]) => FinTramite.calcular(f, c), [ficha, cierre]);
const DOC = { tipo: 'RESOLUCION', fecha: '2026-11-10', registros: [{ codigo: '26SM0001', fecha: '2026-11-25' }], enviado: { cuando: '2026-11-20' } };
await comprobar('el día más reciente de envío, registro y fecha', calcular({ documentos: { 'D26-1': DOC } }, '2026-12-01T10:00:00.000Z'), '2026-11-25');
await comprobar('lo posterior al cierre no cuenta', calcular({ documentos: { 'D26-1': Object.assign({}, DOC, { fecha: '2026-12-10' }) } }, '2026-12-01T10:00:00.000Z'), '2026-11-25');
await comprobar('sin documentos con fecha, el día del cierre', calcular({ documentos: { 'D26-1': { tipo: 'X' } } }, '2026-12-01T10:00:00.000Z'), '2026-12-01');
await comprobar('sin documentos, el día del cierre', calcular({}, '2026-12-01T10:00:00.000Z'), '2026-12-01');
await comprobar('entiende dd/mm/aaaa y AAMMDD', calcular({ documentos: { a: { fecha: '03/11/2026' }, b: { fecha: '261105' } } }, '2026-12-01'), '2026-11-05');
await comprobar('corregido a mano, al cerrar no se toca', pagina.evaluate(() => FinTramite.alCerrar({ finTramite: '2026-01-02', finTramiteAMano: true }, '2026-12-01')), {});
await comprobar('sin corregir, al cerrar se calcula', pagina.evaluate(() => FinTramite.alCerrar({ finTramite: '2026-01-02' }, '2026-12-01T10:00:00.000Z')), { finTramite: '2026-12-01' });

console.log('--- 2. al cerrar un asunto ---');
const A = 'A26-0451 MATRICULA 26-27 Fin Uno, Ana 8450001';
const B = 'A26-0452 MATRICULA 26-27 Fin Dos, Ben 8450002';
const TA = 'Fin Uno, Ana 8450001', TB = 'Fin Dos, Ben 8450002';
await pagina.evaluate(async ([nombres, terceros, doc]) => {
  for (let i = 0; i < nombres.length; i++) {
    const h = await window.__disco.abiertos.getDirectoryHandle(nombres[i], { create: true });
    h._hijos.set('papel.txt', window.__disco.fich('papel.txt', 'contenido ' + i));
    const actual = await window.Carpetas.leerJson(window.App.E.gestor, 'asuntos.json') || { asuntos: {} };
    actual.asuntos[nombres[i]] = { tipo: 'MATRICULA', categoria: 'ALUMNADO', tercero: terceros[i], estado: 'abierto', notas: [],
      documentos: i === 0 ? { 'D26-90001': doc } : {} };
    await window.Carpetas.guardarJson(window.App.E.gestor, 'asuntos.json', actual);
  }
  await window.App.cargarRegistro();
  await window.App.verAbiertos();
}, [[A, B], [TA, TB], DOC]);
await pagina.evaluate(async () => { await App.reconstruirIndiceArchivo(); });   /* el índice ya existe: al cerrar se le añade la entrada */
const aceptar = async () => { await pagina.waitForSelector('#capa:not(.oculto)'); await pagina.click('#cuadro-aceptar'); };
async function cerrar(n) {
  await pagina.evaluate(async (nombre) => {
    const a = window.App.E.listaAbiertos.find((x) => x.nombre === nombre);
    window.__fin = 'esperando';
    window.ArchivarFondo.archivar(a).then(() => { window.__fin = 'liberado'; }, (e) => { window.__fin = 'error:' + e.message; });
  }, n);
  await aceptar();
  await pagina.waitForFunction(() => window.__fin === 'liberado', null, { timeout: 8000 });
  await pagina.waitForSelector('#archivando-fondo', { state: 'detached', timeout: 20000 });
}
await cerrar(A);
await cerrar(B);
const enCarpeta = (nombre) => pagina.evaluate(async (n) => {
  const r = await IndiceArchivo.leerDisco({ todos: true });
  const e = r.datos.asuntos.filter(x => x.nombre === n)[0];
  const sitio = await IndiceArchivo.resolverHandle(e);
  const f = await FichaArchivo.leer(sitio.handle);
  return { ficha: f && { fin: f.finTramite, mano: !!f.finTramiteAMano, cerrado: String(f.cerradoEl).slice(0, 10) }, indice: e.finTramite, indiceMano: !!e.finTramiteAMano };
}, nombre);
const hoy = await pagina.evaluate(() => String(new Date().toISOString()).slice(0, 10));
const dA = await enCarpeta(A), dB = await enCarpeta(B);
await comprobar('A: el fin del trámite es el último registro (25 de noviembre), no el cierre', [dA.ficha.fin, dA.indice], ['2026-11-25', '2026-11-25']);
await comprobar('B, sin documentos con fecha: el día del cierre', [dB.ficha.fin === dB.ficha.cerrado, dB.indice === dB.ficha.cerrado], [true, true]);

console.log('--- 3. la ficha del asunto cerrado y el lápiz ---');
async function abrirCerrado(nombre) {
  await pagina.evaluate(async (n) => {
    await App.verArchivo();
    let a = (App.E.listaArchivo || []).find(x => x.nombre === n);
    if (!a) { const r = await IndiceArchivo.leerDisco({ todos: true }); a = r.datos.asuntos.filter(x => x.nombre === n)[0]; }
    await FichaArchivo.completar(a);
    App.abrirFicha(a, 'archivado');
  }, nombre);
  await pagina.waitForSelector('.ficha-fin-tramite-linea');
}
const fila = () => pagina.locator('.ficha-fin-tramite-linea').innerText().then(t => t.replace(/\s+/g, ' ').trim());
await abrirCerrado(A);
const legibleCierre = dA.ficha.cerrado.split('-').reverse().join('/');
await comprobar('la ficha dice «Cerrado el …» y «Fin del trámite: 25/11/2026»', fila().then(t => t.replace(' ✎', '')), 'Cerrado el ' + legibleCierre + ' · Fin del trámite: 25/11/2026');
await comprobar('hay lápiz para corregirlo', pagina.locator('.fin-tramite-lapiz').count(), 1);
await pagina.click('.fin-tramite-lapiz');
await pagina.waitForSelector('#fin-tramite-fecha');
await pagina.fill('#fin-tramite-fecha', '2026-11-02');
await pagina.click('#cuadro-aceptar');
await esperar(() => /corregido/.test(document.querySelector('.ficha-fin-tramite-linea')?.textContent || ''));
await comprobar('corregido: sale la fecha nueva y «(corregido)»', fila().then(t => t.replace(' ✎', '')), 'Cerrado el ' + legibleCierre + ' · Fin del trámite: 02/11/2026 (corregido)');
const dA2 = await enCarpeta(A);
await comprobar('y se guarda en la ficha y en el índice', [dA2.ficha.fin, dA2.ficha.mano, dA2.indice, dA2.indiceMano], ['2026-11-02', true, '2026-11-02', true]);

console.log('--- 4. reabrir y volver a cerrar ---');
async function reabrir(nombre) {
  await pagina.evaluate(async (n) => {
    const r = await IndiceArchivo.leerDisco({ todos: true });
    const e = r.datos.asuntos.filter(x => x.nombre === n)[0];
    const a = (App.E.listaArchivo || []).find(x => x.nombre === n) || e;
    await FichaArchivo.completar(a);
    window.__fin = 'esperando';
    App.reabrirAsunto(a).then(() => { window.__fin = 'liberado'; }, (err) => { window.__fin = 'error:' + err.message; });
  }, nombre);
  await aceptar();
  await pagina.waitForFunction(() => window.__fin === 'liberado', null, { timeout: 8000 });
  await pagina.evaluate(() => App.verAbiertos());
}
await reabrir(A);
await cerrar(A);
const dA3 = await enCarpeta(A);
await comprobar('A (corregido a mano): se queda en 02/11', [dA3.ficha.fin, dA3.ficha.mano, dA3.indice], ['2026-11-02', true, '2026-11-02']);
await reabrir(B);
await pagina.evaluate(async (b) => { await DocumentosDatos.anotar(b, 'D26-90002', { tipo: 'OFICIO', enviado: { a: 'la familia', cuando: '2026-11-30', via: 'en mano', quien: 'x' } }); }, B);
await cerrar(B);
const dB3 = await enCarpeta(B);
await comprobar('B (sin corregir): se calcula de nuevo con el envío del 30 de noviembre', [dB3.ficha.fin, dB3.indice, dB3.ficha.mano], ['2026-11-30', '2026-11-30', false]);

console.log('--- 5. los asuntos que ya estaban cerrados ---');
const C = '210901 MATRICULA 21-22 Viejo Uno, Eva 8450003';
const D = '210902 MATRICULA 21-22 Viejo Dos, Leo 8450004';
await pagina.evaluate(async ([c, d, doc]) => {
  async function archivado(nombre, tercero, ficha) {
    const cat = await window.__disco.archivo.getDirectoryHandle('ALUMNADO', { create: true });
    const ter = await cat.getDirectoryHandle(tercero, { create: true });
    const car = await ter.getDirectoryHandle(nombre, { create: true });
    car._hijos.set('papel.txt', window.__disco.fich('papel.txt', 'x'));
    car._hijos.set('_ficha.json', window.__disco.fich('_ficha.json', JSON.stringify(ficha)));
  }
  await archivado(c, 'Viejo Uno, Eva 8450003', { estado: 'cerrado', tipo: 'MATRICULA', cerradoEl: '2022-07-01T10:00:00.000Z', documentos: { 'D21-1': doc } });
  await archivado(d, 'Viejo Dos, Leo 8450004', { estado: 'cerrado', tipo: 'MATRICULA', cerradoEl: '2022-07-02T10:00:00.000Z' });
  await App.reconstruirIndiceArchivo();
  localStorage.removeItem(FinTramitePasada.CLAVE);
}, [C, D, { tipo: 'X', fecha: '2022-05-10', enviado: { cuando: '2022-05-20' } }]);
await comprobar('antes de la pasada no lo llevan', pagina.evaluate(async ([c, d]) => {
  const r = await IndiceArchivo.leerDisco({ todos: true });
  return [c, d].map(n => r.datos.asuntos.filter(x => x.nombre === n)[0].finTramite || null);
}, [C, D]), [null, null]);
await comprobar('la pasada pone al día los dos', pagina.evaluate(() => FinTramitePasada.pasar()), 2);
const dC = await enCarpeta(C), dD = await enCarpeta(D);
await comprobar('C: el envío del 20 de mayo, en su ficha y en el índice', [dC.ficha.fin, dC.indice], ['2022-05-20', '2022-05-20']);
await comprobar('D, sin documentos con fecha: el día del cierre', [dD.ficha.fin, dD.indice], ['2022-07-02', '2022-07-02']);
await comprobar('una segunda vez no hace nada', pagina.evaluate(() => FinTramitePasada.pasar()), 0);

console.log('--- 6. el plazo cuenta desde el fin del trámite, y solo con tabla ---');
const plazo = (entrada, tipo) => pagina.evaluate(([e, t]) => {
  const p = Conservacion.plazoDe(e, [t], '2026-12-06');
  return p && [p.hasta, p.cumplido, p.finTramite, p.tabla];
}, [entrada, tipo]);
const CON = { tipo: 'X', conservarAnios: 4, tablaValoracion: 'TV 23' };
await comprobar('con fin del trámite de hace 5 años, cumplido aunque el cierre sea de hace 3',
  plazo({ tipo: 'X', finTramite: '2021-01-10', cerradoEl: '2023-06-01T10:00:00.000Z' }, CON), ['2025-01-10', true, '2021-01-10', 'TV 23']);
await comprobar('sin fin del trámite, cuenta desde el cierre (como antes de la pasada)',
  plazo({ tipo: 'X', cerradoEl: '2023-06-01T10:00:00.000Z' }, CON), ['2027-06-01', false, '2023-06-01', 'TV 23']);
await comprobar('con años y sin tabla, nunca avisa', plazo({ tipo: 'X', finTramite: '2001-01-10' }, { tipo: 'X', conservarAnios: 4 }), null);
await comprobar('con la tabla en blanco, tampoco', plazo({ tipo: 'X', finTramite: '2001-01-10' }, { tipo: 'X', conservarAnios: 4, tablaValoracion: '  ' }), null);
await comprobar('con tabla y sin años, tampoco', plazo({ tipo: 'X', finTramite: '2001-01-10' }, { tipo: 'X', tablaValoracion: 'TV 1' }), null);
await comprobar('«conservar hasta» sigue mandando', plazo({ tipo: 'X', finTramite: '2001-01-10', conservarHasta: '2030-01-01' }, CON), ['2030-01-01', false, '2001-01-10', 'TV 23']);

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
