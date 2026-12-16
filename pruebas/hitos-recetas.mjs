/* Prueba en navegador de verdad de la fila 164 de docs/COLA.md
   (docs/HITOS-ACCIONES-EN-EL-HITO.md, puntos 3 y 4):

   a. Un paso con receta de comunicar lleva su botón (fila 638; antes, arriba en «Comunicar ▾»); al
      pulsarlo, el cuadro (Séneca, por la receta) se abre ya con la
      plantilla de la receta, y al terminar se marca ESE paso (el
      segundo), no el primero pendiente.
   b. Un documento del hito 2 se ve en la mesa del hito 3, en «De otros
      hitos», con su etiqueta; y uno de la carpeta sin hito, al final. El
      título cuenta «1 (y 2 más del asunto)».
   c. El editor del guion enseña la receta al elegir una acción, y la
      lee y la guarda; un paso con acción y sin receta sigue valiendo
      (los de antes, sin convertir nada).
   d. «Generar documento ▾» enseña arriba el paso con receta de generar,
      y «Registrar» el de registrar como título de su menú. */
import { chromium } from 'playwright';
import { abrirHito, verLaLista } from './apoyo/hito.mjs';
import fs from 'fs';

const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));

const ASUNTO = '260910 CONVALIDACION 26-27 Inventada Uno, Eva 9990001';
const GUIAS = {
  CONVALIDACION: [
    { id: 'p1', titulo: 'Recibir', cuerpo: '', opciones: [] },
    { id: 'p2', titulo: 'Revisar', cuerpo: '', opciones: [] },
    { id: 'p3', titulo: 'Comunicar', cuerpo: '', opciones: [],
      guion: [
        { id: 'g1', texto: 'Avisar a la tutoría', explicacion: '', accion: 'comunicar' },
        { id: 'g2', texto: 'Enviarla a la familia por iPasen', explicacion: '', accion: 'comunicar',
          receta: { a: 'tercero', via: 'seneca', plantilla: 'pl-2' } },
        { id: 'g3', texto: 'Generar el oficio', explicacion: '', accion: 'generar' },
        { id: 'g4', texto: 'Registrar la salida', explicacion: '', accion: 'registrar', receta: { sentido: 'salida' } }
      ] }
  ]
};
const PLANTILLAS = {
  lista: [
    { id: 'pl-1', tipo: 'CONVALIDACION', categoria: 'ALUMNADO', nombre: 'Primera', texto: 'Texto primero' },
    { id: 'pl-2', tipo: 'CONVALIDACION', categoria: 'ALUMNADO', nombre: 'Para la familia', texto: 'Texto para la familia' }
  ],
  documentos: []
};

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1400, height: 900 } });
const errores = [];
pagina.on('console', m => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript(preparacion);
await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');
await pagina.click('#btn-abiertos');
await pagina.click('#btn-archivo');
await pagina.fill('#campo-usuario', 'Francisco');
await pagina.waitForSelector('#btn-entrar:not([disabled])');
await pagina.evaluate(async ([guias, plantillas, a1]) => {
  const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR', { create: true });
  for (const [n, t] of [['guias.json', guias], ['plantillas.json', plantillas]]) {
    const h = await g.getFileHandle(n, { create: true });
    const w = await h.createWritable(); await w.write(JSON.stringify(t)); await w.close();
  }
  const d = await window.__disco.abiertos.getDirectoryHandle(a1, { create: true });
  await d.getFileHandle('260905 SOLICITUD.pdf', { create: true });
  await d.getFileHandle('260906 INFORME.pdf', { create: true });
  await d.getFileHandle('260907 SUELTO.pdf', { create: true });
}, [GUIAS, PLANTILLAS, ASUNTO]);
await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');
await pagina.evaluate(async (a1) => {
  await App.anotar(a1, { abiertoEl: U.ahora(), tipo: 'CONVALIDACION', categoria: 'ALUMNADO',
    tercero: 'Inventada Uno, Eva 9990001', curso: '26-27', grupo: '', descripcion: '', campos: {} });
  await App.verAbiertos();
}, ASUNTO);

await pagina.locator('.tarjeta-nombre', { hasText: 'Inventada Uno' }).first().click();
await pagina.waitForSelector('#ficha-guia .hito[data-id="p3"]', { state: 'attached' });
await pagina.evaluate(async (a1) => {
  await Hitos.anadirDocumento(a1, 'p1', '260905 SOLICITUD.pdf');
  await Hitos.anadirDocumento(a1, 'p2', '260906 INFORME.pdf');
  HitosPanel.programarRepintado();
}, ASUNTO);
await pagina.waitForTimeout(800);
await pagina.waitForTimeout(300);
await abrirHito(pagina, 'p3');
await pagina.waitForSelector('#ficha-guia.con-mesa .hito-en-mesa[data-id="p3"]');
await pagina.waitForTimeout(400);

console.log('--- b. los documentos del asunto, en la carpeta de la derecha (fila 425) ---');
await comprobar('la carpeta enseña los tres; ninguno es de este hito, así que sin «Hito N» y con «Traer a este hito»',
  pagina.evaluate(() => Array.from(document.querySelectorAll('#ficha-documentos .ficha-documento-fila')).map((d) =>
    [d.dataset.doc, (d.querySelector('.ficha-marca-hito') || {}).textContent || '', !!d.querySelector('.ficha-documento-traer') && !d.querySelector('.ficha-documento-traer').classList.contains('oculto')])),
  [['260905 SOLICITUD.pdf', '', true], ['260906 INFORME.pdf', '', true], ['260907 SUELTO.pdf', '', true]]);
await comprobar('a la izquierda ya no hay filas «De otros hitos» ni «sin hito»',
  pagina.evaluate(() => document.querySelectorAll('.hito-en-mesa .mesa-doc-ajeno, .hito-en-mesa .mesa-docs-apartado').length), 0);

console.log('--- d. «Generar documento» y «Registrar» (fila 638: cada uno, el botón de su tarea) ---');
await comprobar('la tarea con receta de generar lleva su botón «Generar documento»',
  pagina.evaluate(() => Array.from(document.querySelectorAll('.hito-en-mesa .guion-paso')).filter((p) => p.querySelector('.guion-accion-tarea[data-accion="generar"]')).map((p) => p.querySelector('.guion-paso-texto').textContent)),
  ['Generar el oficio']);
await pagina.evaluate(async (a1) => {
  await Hitos.anadirDocumento(a1, 'p3', '260907 SUELTO.pdf');
  HitosPanel.programarRepintado();
}, ASUNTO);
await pagina.waitForTimeout(800);
await comprobar('no hay botón «Registrar» en la cabecera (fila 434)', pagina.evaluate(() => document.querySelectorAll('.hito-en-mesa .mesa-registrar').length), 0);

console.log('--- a. la receta de comunicar ---');
await comprobar('los dos pasos pendientes de comunicar, con su texto y su botón',
  pagina.evaluate(() => Array.from(document.querySelectorAll('.hito-en-mesa .guion-paso')).filter((p) => p.querySelector('.guion-accion-tarea[data-accion="comunicar"]')).map((p) => p.querySelector('.guion-paso-texto').textContent + ' · ' + p.querySelector('.guion-accion-tarea').textContent)),
  ['Avisar a la tutoría · Enviar correo', 'Enviarla a la familia por iPasen · Enviar por Séneca']);
await pagina.click('.hito-en-mesa .guion-paso[data-id="g2"] .guion-accion-tarea');
await pagina.waitForSelector('#capa:not(.oculto) #seneca-formulario');
await comprobar('se abre el cuadro de Séneca (la vía de la receta) con su plantilla ya elegida',
  pagina.evaluate(() => [document.getElementById('seneca-plantilla').value,
    document.getElementById('seneca-cuerpo-texto').value.indexOf('Texto para la familia') > -1]), ['pl-2', true]);
await pagina.click('#seneca-copiar-texto');
await pagina.waitForTimeout(400);
/* Desde la fila 971 «Copiar el texto» ya no apunta nada: el que marca la tarea es el tercer botón, que además cierra la ventana. */
await pagina.click('#seneca-ya-enviado');
await pagina.waitForFunction(() => document.querySelector('#correo-rastro button') || document.getElementById('capa').classList.contains('oculto'));
/* En un asunto con hitos la ventana se queda abierta con el rastro: se cierra con Aceptar. */
if (await pagina.evaluate(() => !document.getElementById('capa').classList.contains('oculto'))) await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
await pagina.waitForTimeout(500);
await comprobar('al terminar, se marca ESE paso (g2), no el primero pendiente (g1)',
  pagina.evaluate(() => ['g1', 'g2'].map((id) => document.querySelector('.hito-en-mesa .guion-paso[data-id="' + id + '"]').classList.contains('hecho'))),
  [false, true]);

console.log('--- c. el editor del guion ---');
await comprobar('elegir «Comunicar» enseña su receta; se lee y se normaliza',
  pagina.evaluate(() => {
    const caja = document.createElement('div');
    caja.innerHTML = GuiasGuion.bloqueHTML([{ id: 'x1', texto: 'Avisar', accion: 'comunicar', receta: { a: 'tutores', via: 'correo', plantilla: 'pl-1' } },
                                           { id: 'x2', texto: 'Mirar', accion: '' }]);
    const recetas = caja.querySelectorAll('.guion-receta').length;
    const leido = GuiasGuion.normalizar(GuiasGuion.leer(caja));
    return [recetas, leido[0].receta, leido[1].receta || null];
  }), [1, { a: 'tutores', via: 'correo', plantilla: 'pl-1' }, null]);
await comprobar('un paso con acción y sin receta sigue siendo un paso con receta (sin detalles)',
  pagina.evaluate(() => GuiasGuion.normalizar([{ id: 'y', texto: 'Comunicar', accion: 'comunicar' }])[0]),
  { id: 'y', texto: 'Comunicar', explicacion: '', accion: 'comunicar', normativa: null });

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
