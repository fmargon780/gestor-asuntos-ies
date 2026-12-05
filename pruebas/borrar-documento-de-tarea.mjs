/* Fila 832 (docs/832-BORRAR-DOCUMENTO-DE-UNA-TAREA.md): al borrar a mano un documento del asunto que está colgado de
   una o más tareas, el cuadro «¿Mandar a la papelera?» lo avisa y, al confirmar, esas tareas dejan de enseñarlo
   (o pasan a su gemelo, el Word o el PDF del mismo documento). La tarea hecha sigue hecha. Usa el disco de mentira
   de pruebas/navegador.mjs. */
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
/* Fila 107 (docs/FICHA-EN-TARJETAS.md): la ficha va en tarjetas. Esta
   prueba trabaja dentro de una: se entra con ella ya abierta en grande
   (`window.__tarjeta`; se cambia con FichaTarjetas.abrir). */
await pagina.addInitScript(() => {
  window.__tarjeta = 'documentos';
  window.addEventListener('DOMContentLoaded', () => {
    if (!window.FichaTarjetas) return;
    const alEntrar = FichaTarjetas.alEntrar;
    FichaTarjetas.alEntrar = function () {
      if (window.__tarjeta) FichaTarjetas.abrirAlEntrar(window.__tarjeta);
      return alEntrar();
    };
  });
});
await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
function comprobarQue(titulo, condicion, detalle) {
  if (!condicion) { fallos++; console.log('FALLA  ' + titulo + (detalle ? '\n   ' + detalle : '')); }
  else console.log('bien   ' + titulo);
}


const NOMBRE_ASUNTO = '260918 COMPRA Proveedor de Prueba SL 12345678A';
const DOC_A = '260918 SOLICITUD Presupuesto.pdf';        /* colgado de dos tareas */
const DOC_B = '260918 FACTURA Referencia.pdf';           /* colgado de una tarea */
const DOC_W = '260918 INFORME Gemelo.docx';              /* Word y PDF del mismo documento */
const DOC_P = '260918 INFORME Gemelo.pdf';
const DOC_L = '260918 NOTA Libre.pdf';                   /* en ninguna tarea */

/* Fila 832 (docs/832-BORRAR-DOCUMENTO-DE-UNA-TAREA.md): al borrar a mano un documento que está en una tarea,
   el cuadro lo avisa y, al confirmar, la tarea deja de enseñarlo. Tres tareas de registrar o comunicar, con
   su documento colgado: p1 y p2 con A; p3 con B; p4 con el Word (y su PDF en la carpeta); p5, hecha, con A. */
await pagina.click('#btn-abiertos');
await pagina.click('#btn-archivo');
await pagina.fill('#campo-usuario', 'Francisco');
await pagina.waitForSelector('#btn-entrar:not([disabled])');
await pagina.evaluate(async ({ asunto, docs }) => {
  const carpeta = await window.__disco.abiertos.getDirectoryHandle(asunto, { create: true });
  docs.forEach((d) => carpeta._hijos.set(d, window.__disco.fich(d, 'contenido de ' + d)));
}, { asunto: NOMBRE_ASUNTO, docs: [DOC_A, DOC_B, DOC_W, DOC_P, DOC_L] });
await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');
await pagina.evaluate(async ({ asunto, A, B, W }) => {
  await window.Hitos.anadirHito(asunto, 'Pedir presupuesto');
  await Hitos.cambiar((d) => {
    const h = d.porAsunto[asunto].hitos[0];
    h.guionPropio = [
      { id: 'p1', texto: 'Registrar la solicitud', accion: 'registrar' },
      { id: 'p2', texto: 'Enviar la solicitud', accion: 'comunicar' },
      { id: 'p3', texto: 'Registrar la factura', accion: 'registrar' },
      { id: 'p4', texto: 'Registrar el informe', accion: 'registrar' },
      { id: 'p5', texto: 'Archivar la solicitud', accion: 'registrar' }
    ];
    h.guionHecho = { p5: { hecho: true } };
    h.guionDocumento = { p1: { doc: A }, p2: { doc: A }, p3: { doc: B }, p4: { doc: W }, p5: { doc: A } };
    return d;
  });
}, { asunto: NOMBRE_ASUNTO, A: DOC_A, B: DOC_B, W: DOC_W });

await pagina.click('#btn-recargar');
await pagina.waitForSelector('#inicio-tabla-cuerpo tr');
await pagina.click('#inicio-tabla-cuerpo .nombre-pulsable');
await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
await pagina.evaluate(() => FichaTarjetas.abrir('documentos'));
await pagina.waitForSelector('#ficha-documentos .ficha-documento-fila');

const filaDe = (n) => pagina.locator('.ficha-documento-fila', { has: pagina.locator('.ficha-documento', { hasText: n }) });
const datos = () => pagina.evaluate(async (asunto) => {
  const h = (await Hitos.hitosDe(asunto))[0];
  const ficheros = [];
  for await (const p of FichaNucleo.actual.handle.entries()) ficheros.push(p[0]);
  return { docs: h.guionDocumento || null, hechas: Object.keys(h.guionHecho || {}).filter((k) => h.guionHecho[k].hecho), tareas: (h.guionPropio || []).length, ficheros: ficheros.sort() };
}, NOMBRE_ASUNTO);
async function borrar(n) {
  await filaDe(n).locator('.fila-menu-btn').click();
  await filaDe(n).locator('.fila-menu').getByRole('button', { name: 'Borrar', exact: true }).click();
  await pagina.waitForSelector('#capa:not(.oculto)');
}
const cuadro = () => pagina.locator('#cuadro-cuerpo').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
/* Aceptar el cuadro y esperar a que el borrado termine del todo (la fila se va y se han puesto al día las tareas). */
async function aceptar(n) {
  await pagina.click('#cuadro-aceptar');
  await cerrado();
  await pagina.waitForFunction((x) => !Array.from(document.querySelectorAll('.ficha-documento-fila')).some((f) => f.textContent.indexOf(x) !== -1), n);
}
const cerrado = () => pagina.waitForSelector('#capa.oculto', { state: 'attached' });

console.log('--- 1. dos tareas con el mismo documento: el cuadro las nombra ---');
await borrar(DOC_A);
await comprobar('1. el cuadro nombra las dos tareas (una vez cada una) y sigue diciendo lo de la papelera',
  cuadro(), DOC_A + ' Este documento está en las tareas «Registrar la solicitud», «Enviar la solicitud» y «Archivar la solicitud». Si lo borras, esas tareas se quedan sin documento. Se podrá recuperar desde Ajustes › Papelera.');
await pagina.click('#cuadro-cancelar');
await cerrado();
const antes = await datos();
await comprobar('1. cancelar no toca nada: el fichero y las tareas siguen como estaban',
  [antes.ficheros.indexOf(DOC_A) !== -1, Object.keys(antes.docs).sort()], [true, ['p1', 'p2', 'p3', 'p4', 'p5']]);

console.log('--- 2. confirmar: las tareas dejan de tener el documento ---');
await borrar(DOC_A);
await aceptar(DOC_A);
const d2 = await datos();
await comprobar('2. el documento se fue; p1, p2 y p5 ya no lo tienen; p3 y p4 siguen con el suyo',
  [d2.ficheros.indexOf(DOC_A) === -1, Object.keys(d2.docs).sort(), d2.docs.p3.doc, d2.docs.p4.doc], [true, ['p3', 'p4'], DOC_B, DOC_W]);
await comprobar('2. la tarea hecha sigue hecha y no se ha perdido ninguna tarea', [d2.hechas, d2.tareas], [['p5'], 5]);

console.log('--- 3. una sola tarea: el cuadro habla en singular ---');
await borrar(DOC_B);
await comprobar('3. «la tarea», no «las tareas»', cuadro(),
  DOC_B + ' Este documento está en la tarea «Registrar la factura». Si lo borras, la tarea se queda sin documento. Se podrá recuperar desde Ajustes › Papelera.');
await aceptar(DOC_B);
await comprobar('3. p3 ya no tiene documento', datos().then((d) => Object.keys(d.docs)), ['p4']);

console.log('--- 4. el Word con su PDF: sin aviso y la tarea pasa a enseñar el PDF ---');
await borrar(DOC_W);
await comprobar('4. el cuadro no habla de ninguna tarea', cuadro(), DOC_W + ' Se podrá recuperar desde Ajustes › Papelera.');
await aceptar(DOC_W);
const d4 = await datos();
await comprobar('4. p4 enseña ahora el PDF que queda', [d4.docs.p4.doc, d4.ficheros.indexOf(DOC_W) === -1, d4.ficheros.indexOf(DOC_P) !== -1], [DOC_P, true, true]);

console.log('--- 5. un documento que no está en ninguna tarea: el cuadro de siempre ---');
await borrar(DOC_L);
await comprobar('5. sin línea de tarea', cuadro(), DOC_L + ' Se podrá recuperar desde Ajustes › Papelera.');
await pagina.click('#cuadro-cancelar');
await cerrado();

console.log('--- 6. borrar el PDF que ya era el único: la tarea se queda sin documento ---');
await borrar(DOC_P);
await comprobar('6. el cuadro nombra la tarea', cuadro(),
  DOC_P + ' Este documento está en la tarea «Registrar el informe». Si lo borras, la tarea se queda sin documento. Se podrá recuperar desde Ajustes › Papelera.');
await aceptar(DOC_P);
await comprobar('6. ya ninguna tarea lleva documento', datos().then((d) => d.docs), null);

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
