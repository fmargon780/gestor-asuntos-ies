/* Prueba en navegador de verdad de la fila 804 (docs/804-VER-EL-DOCUMENTO-SIN-TAPAR-LOS-DATOS.md): el documento abierto,
   en una columna central, sin tapar las tareas ni los datos del asunto.

   A 1905 px, a 1366 px y a 1000 px:
     1. Con un PDF de «Documentos de la carpeta»: tres columnas (tareas · documento · bloques con «Datos» abierto); la fila
        del abierto, marcada; pulsar otro lo cambia sin cerrar y la marca pasa al nuevo.
     2. Ya no hay «← Carpeta»: «Cerrar el documento» devuelve las dos columnas.
     3. «Solo el documento» y «Ver tareas y datos».
     4. A 1366 px las tareas son una tira «Tareas» que se abre encima y se pliega; a 1000 px, también «Datos».
     5. Un Word dentro de la app: lo mismo, y su botón dice «Cerrar el documento».
     6. Sin asunto a la vista, el visor es la columna de siempre. */
import { chromium } from 'playwright';
import fs from 'fs';

const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));

const ASUNTO = '260905 MATRICULA 26-27 Pérez Ruiz, Ana 1234';
const GUIAS = {
  MATRICULA: [
    { id: 'm1', titulo: 'Recoger la solicitud', cuerpo: '', opciones: [] },
    { id: 'm2', titulo: 'Comprobar el expediente', cuerpo: '', opciones: [] },
    { id: 'm3', titulo: 'Grabar en Séneca', cuerpo: '', opciones: [] }
  ]
};
const DOCS = ['260901 SOLICITUD.pdf', '260902 JUSTIFICANTE.pdf', '260903 DNI.pdf'];

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function preparar(ancho, alto) {
  const pagina = await navegador.newPage({ viewport: { width: ancho, height: alto } });
  const errores = [];
  pagina.on('console', m => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
  pagina.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
  await pagina.addInitScript(preparacion);
  await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');
  await pagina.click('#btn-abiertos');
  await pagina.click('#btn-archivo');
  await pagina.fill('#campo-usuario', 'Francisco');
  await pagina.waitForSelector('#btn-entrar:not([disabled])');
  await pagina.evaluate(async ([guias, docs, asunto]) => {
    const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR', { create: true });
    const h = await g.getFileHandle('guias.json', { create: true });
    const w = await h.createWritable(); await w.write(JSON.stringify(guias)); await w.close();
    const c = await window.__disco.abiertos.getDirectoryHandle(asunto, { create: true });
    docs.forEach((d) => c._hijos.set(d, window.__disco.fich(d, '%PDF-1.4 de mentira')));
  }, [GUIAS, DOCS, ASUNTO]);
  await pagina.click('#btn-entrar');
  await pagina.waitForSelector('#aplicacion:not(.oculto)');
  await pagina.evaluate(async ([asunto, docs]) => {
    await App.anotar(asunto, { abiertoEl: U.ahora(), tipo: 'MATRICULA', categoria: 'ALUMNADO',
      tercero: 'Pérez Ruiz, Ana 1234', curso: '26-27', contacto: { nombre: 'Pérez Ruiz, Ana', campos: { 'Teléfono': '600666777', 'Correo electrónico': 'tutor.carla.larga@correo-demo.es' } }, grupo: '', descripcion: '', campos: {},
      notas: [{ texto: 'Llamó la madre para preguntar por el plazo', quien: 'Francisco', cuando: new Date().toISOString() }] });
    await Hitos.anadirDocumento(asunto, 'm1', docs[0]);
    await App.verAbiertos();
  }, [ASUNTO, DOCS]);
  await pagina.waitForTimeout(300);
  return { pagina, errores };
}


const hitoEnLaMesa = (pagina) => pagina.evaluate(() => (document.querySelector('#ficha-guia .hito-en-mesa') || {}).dataset?.id || null);

async function abrirFicha(pagina) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(200);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + ASUNTO + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .hito', { state: 'attached' });
  await pagina.waitForTimeout(500);
}

const caja = (pagina, sel) => pagina.evaluate((s) => { const e = document.querySelector(s); if (!e) return { x: 0, y: 0, w: 0, h: 0, r: 0, visible: false }; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, visible: r.width > 0 && r.height > 0 }; }, sel);
const visible = async (pagina, sel) => (await caja(pagina, sel)).visible;
const bloquesAbiertos = (pagina) => pagina.evaluate(() => Array.from(document.querySelectorAll('#ficha-plegables .ficha-plegable.abierto')).map((b) => b.dataset.tarjeta));
const marcada = (pagina) => pagina.evaluate(() => Array.from(document.querySelectorAll('#ficha-documentos .ficha-documento-fila.documento-abierto')).map((f) => f.dataset.doc));
const abrirPdf = (pagina, nombre) => pagina.evaluate(async ([asunto, n]) => {
  const c = await window.__disco.abiertos.getDirectoryHandle(asunto);
  await Visor.abrir(await c.getFileHandle(n), n, { asunto: null });
}, [ASUNTO, nombre]);

for (const [ancho, alto] of [[1905, 1000], [1366, 768], [1000, 800]]) {
  console.log('--- a ' + ancho + '×' + alto + ' ---');
  const { pagina, errores } = await preparar(ancho, alto);
  await abrirFicha(pagina);
  const tiraIzq = ancho < 1500, tiraDer = ancho < 1100;

  /* 6 (antes de abrir nada): sin documento, dos columnas y ni rastro de las tiras. */
  await comprobar('0. sin documento: dos columnas, sin centro ni tiras',
    [await visible(pagina, '#trabajo-doc'), await visible(pagina, '#trabajo-tira-izq'), await visible(pagina, '#trabajo-tira-der')], [false, false, false]);

  /* 1. */
  await pagina.locator('#ficha-plegables .plegable-cab', { hasText: 'Documentos de la carpeta' }).first().click();
  await pagina.locator('#ficha-documentos button.ficha-documento', { hasText: DOCS[0] }).click();
  await pagina.waitForSelector('#trabajo-doc #visor-lateral.en-trabajo');
  await pagina.waitForTimeout(400);
  await comprobar('1. el documento está en la columna central', pagina.evaluate(() => document.getElementById('trabajo-columnas').classList.contains('con-doc')), true);
  const doc = await caja(pagina, '#trabajo-doc'), izq = await caja(pagina, '#trabajo-izq'), der = await caja(pagina, '#trabajo-der');
  if (!tiraDer) await comprobar('1. el documento y los bloques se ven a la vez', [doc.visible, await visible(pagina, '#ficha-plegables'), await visible(pagina, '#ficha-datos-bloque')], [true, true, true]);
  else if (!(await visible(pagina, '#trabajo-der'))) await pagina.click('#trabajo-tira-der');
  /* Lo que se lee en «Datos» (revisor 804): el teléfono y el correo no se parten letra a letra en la columna estrecha. */
  await comprobar('1. el contacto de «Datos» se lee entero (teléfono y correo, en una o dos líneas)',
    pagina.evaluate(() => {
      const filas = Array.from(document.querySelectorAll('#trabajo-der .datos-dl dd')).filter((e) => /600|@/.test(e.textContent || '') && e.getBoundingClientRect().width > 0);
      return filas.length === 2 && filas.every((e) => e.getBoundingClientRect().height <= 44);   /* una o dos líneas de 20 px */
    }), true);
  await comprobar('1. «Datos» se ha abierto', (await bloquesAbiertos(pagina)).indexOf('datos') !== -1, true);
  if (!tiraIzq) {
    await comprobar('1. las tareas, a la izquierda, y se ven', [izq.visible, izq.x < doc.x, doc.x < der.x], [true, true, true]);
    await comprobar('1. el documento es la columna más ancha', doc.w > izq.w && doc.w > der.w, true);
    await comprobar('1. el hito sigue a la izquierda', hitoEnLaMesa(pagina), 'm1');
  }
  await comprobar('1. la fila del abierto, marcada', marcada(pagina), [DOCS[0]]);
  await pagina.locator('#ficha-documentos button.ficha-documento', { hasText: DOCS[1] }).click();
  await pagina.waitForTimeout(300);
  if (tiraDer && (await visible(pagina, '#trabajo-der'))) await pagina.click('#trabajo-tira-der');
  await comprobar('1. otro documento lo cambia sin cerrar y la marca pasa', [await marcada(pagina), await pagina.evaluate(() => Visor.nombreAbierto()), await pagina.evaluate(() => document.body.classList.contains('con-visor'))], [[DOCS[1]], DOCS[1], true]);

  /* 2. */
  await comprobar('2. «Cerrar el documento», y ningún «← Carpeta»',
    [await pagina.locator('#visor-volver').innerText(), await pagina.evaluate(() => document.body.innerText.indexOf('← Carpeta') === -1)], ['Cerrar el documento', true]);

  /* 3. */
  if (ancho >= 1100) {
    await pagina.locator('#visor-lateral .boton-solo-doc').click();
    await pagina.waitForTimeout(200);
    const solo = await caja(pagina, '#trabajo-doc'), c = await caja(pagina, '#trabajo-columnas');
    await comprobar('3. «Solo el documento»: a todo el ancho y sin las columnas de los lados',
      [Math.abs(solo.w - c.w) < 3, await visible(pagina, '#trabajo-izq'), await visible(pagina, '#trabajo-der'), await pagina.locator('#visor-lateral .boton-solo-doc').innerText()], [true, false, false, 'Ver tareas y datos']);
    await pagina.locator('#visor-lateral .boton-solo-doc').click();
    await pagina.waitForTimeout(200);
    await comprobar('3. «Ver tareas y datos» las devuelve (o vuelve la tira)', [await visible(pagina, '#trabajo-izq'), await visible(pagina, '#trabajo-der'), await pagina.locator('#visor-lateral .boton-solo-doc').innerText()], [!tiraIzq, !tiraDer, 'Solo el documento']);
  }

  /* 4. */
  if (tiraIzq) {
    await comprobar('4. las tareas son una tira «Tareas» (y las columnas de los lados no ocupan sitio)',
      [await pagina.locator('#trabajo-tira-izq').innerText(), await visible(pagina, '#trabajo-izq'), (await caja(pagina, '#trabajo-tira-izq')).w < 60], ['Tareas', false, true]);
    await pagina.click('#trabajo-tira-izq');
    await pagina.waitForTimeout(200);
    const t = await caja(pagina, '#trabajo-izq'), d = await caja(pagina, '#trabajo-doc');
    await comprobar('4. al pulsarla, las tareas se abren encima del documento', [t.visible, t.x < d.x + d.w, t.w > 250], [true, true, true]);
    await pagina.click('#trabajo-tira-izq');
    await pagina.waitForTimeout(150);
    await comprobar('4. y se pliegan al pulsar la tira otra vez', await visible(pagina, '#trabajo-izq'), false);
    await pagina.click('#trabajo-tira-izq');
    await pagina.waitForTimeout(150);
    if (!tiraDer) {
      await pagina.click('#trabajo-der .ficha-plegables', { position: { x: 8, y: 2 } }).catch(() => {});
      await pagina.waitForTimeout(150);
      await comprobar('4. y al pulsar dentro de la columna «Datos» de la derecha', await visible(pagina, '#trabajo-izq'), false);
      await pagina.click('#trabajo-tira-izq');
      await pagina.waitForTimeout(150);
    }
    await pagina.click('#visor-nombre');
    await pagina.waitForTimeout(150);
    await comprobar('4. y al pulsar fuera', await visible(pagina, '#trabajo-izq'), false);
  }
  if (tiraDer) {
    await comprobar('4. los bloques también son una tira «Datos»', [await pagina.locator('#trabajo-tira-der').innerText(), await visible(pagina, '#trabajo-der')], ['Datos', false]);
    await pagina.click('#trabajo-tira-der');
    await pagina.waitForTimeout(200);
    await comprobar('4. al pulsarla se abren encima, con «Datos» a la vista', [await visible(pagina, '#trabajo-der'), await visible(pagina, '#ficha-datos-bloque')], [true, true]);
    await pagina.click('#trabajo-tira-der');
    await pagina.waitForTimeout(150);
  } else {
    await comprobar('4. sin tira «Datos» a este ancho', await visible(pagina, '#trabajo-tira-der'), false);
  }
  if (ancho >= 1500) await comprobar('4. sin tira «Tareas» a este ancho', await visible(pagina, '#trabajo-tira-izq'), false);

  /* 2 (cierre). */
  await pagina.click('#visor-volver');
  await pagina.waitForTimeout(250);
  await comprobar('2. «Cerrar el documento» vuelve a las dos columnas',
    [await visible(pagina, '#trabajo-doc'), await pagina.evaluate(() => document.body.classList.contains('con-visor')), await marcada(pagina)], [false, false, []]);
  if (ancho >= 1100) {
    const i2 = await caja(pagina, '#trabajo-izq'), d2 = await caja(pagina, '#trabajo-der');
    await comprobar('2. dos columnas iguales, una al lado de otra', Math.abs(i2.w - d2.w) / (i2.w + d2.w) <= 0.02 && i2.x < d2.x, true);
  }

  /* 5. Un Word dentro de la app. */
  await pagina.mouse.move(ancho / 2, alto - 5);   /* el ratón fuera del menú de la izquierda, que al pasar por encima se ensancha */
  await pagina.evaluate(async () => {
    await WordVisor.abrir({ blob: new Blob(['x']), nombre: '260904 PRUEBA.docx', carpeta: null });
  });
  await pagina.waitForSelector('#trabajo-doc #word-visor.en-trabajo');
  await pagina.waitForTimeout(300);
  const conTiras = await pagina.evaluate(() => ['tira-izq', 'tira-der'].map((c) => document.getElementById('trabajo-columnas').classList.contains(c)));   /* el menú de la izquierda puede estar ensanchado y quitar sitio */
  await comprobar('5. un Word, en el centro, con los bloques a la vista (o en su tira) y «Datos» abierto',
    [await visible(pagina, '#trabajo-doc #word-visor'), conTiras[1] ? await visible(pagina, '#trabajo-tira-der') : await visible(pagina, '#ficha-plegables'), (await bloquesAbiertos(pagina)).indexOf('datos') !== -1], [true, true, true]);
  await comprobar('5. su botón dice «Cerrar el documento» y hay «Solo el documento»',
    [await pagina.locator('#word-visor .word-visor-volver').innerText(), await pagina.locator('#word-visor .boton-solo-doc').innerText()], ['Cerrar el documento', 'Solo el documento']);
  await abrirPdf(pagina, DOCS[2]);
  await pagina.waitForTimeout(300);
  await comprobar('5. abrir un PDF con el Word abierto lo sustituye (uno solo en el centro)', [await visible(pagina, '#trabajo-doc #visor-lateral'), await visible(pagina, '#trabajo-doc #word-visor')], [true, false]);
  await pagina.evaluate(async () => { await WordVisor.abrir({ blob: new Blob(['x']), nombre: '260904 PRUEBA.docx', carpeta: null }); });
  await pagina.waitForTimeout(300);
  await comprobar('5. y al revés: un Word sustituye al PDF', [await visible(pagina, '#trabajo-doc #visor-lateral'), await visible(pagina, '#trabajo-doc #word-visor')], [false, true]);
  await pagina.click('#word-visor .word-visor-volver');
  await pagina.waitForTimeout(250);
  await comprobar('5. cerrarlo devuelve las dos columnas', [await visible(pagina, '#trabajo-doc'), await visible(pagina, '#trabajo-izq')], [false, true]);

  /* 6. Fuera del asunto, el visor es la columna de siempre. */
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await abrirPdf(pagina, DOCS[2]);
  await pagina.waitForTimeout(300);
  await comprobar('6. fuera de un asunto, el visor está en <body> y no en el centro',
    pagina.evaluate(() => [document.getElementById('visor-lateral').parentNode === document.body, document.getElementById('visor-lateral').classList.contains('en-trabajo'), getComputedStyle(document.getElementById('visor-lateral')).position]), [true, false, 'fixed']);

  await comprobar('sin errores en la consola', errores, []);
  await pagina.close();
}

await navegador.close();
if (fallos) { console.log('\n' + fallos + ' FALLOS'); process.exit(1); }
console.log('\nTodo bien.');
