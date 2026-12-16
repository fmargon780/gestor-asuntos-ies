/* Prueba en navegador de verdad de la fila 150 de docs/COLA.md
   (docs/MESA-COMUNICAR-DEL-PASO-Y-GUION.md):

   1 y 2. Desde la fila 154 (docs/HITOS-ACCIONES-EN-EL-HITO.md) los pasos
      ya no llevan botón «Comunicar»: se comunica desde el botón de la tarea (fila 638; antes, «Comunicar ▾» de la
      cabecera del hito), y al terminar por Séneca se marca el primer paso
      pendiente con acción de comunicar (g1), no el segundo.
   3. (fila 224) El «⋮» de una tarea de la guía → «Abrir en la guía» (antes «Cambiar en la guía»)
      abre el mismo editor de siempre, con esa tarea resaltada, y el
      cambio se ve en otro asunto abierto del mismo tipo. */
import { chromium } from 'playwright';
import { abrirHito, verLaLista, comunicarDelHito } from './apoyo/hito.mjs';
import fs from 'fs';

const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));

const ASUNTO_1 = '260910 CONVALIDACION 26-27 Inventada Uno, Eva 9990001';
const ASUNTO_2 = '260911 CONVALIDACION 26-27 Inventada Dos, Ana 9990002';
const GUIAS = {
  CONVALIDACION: [
    { id: 'c1', titulo: 'Comunicar', cuerpo: '', opciones: [],
      guion: [
        { id: 'g1', texto: 'Avisar a la tutoría', explicacion: '', accion: 'comunicar' },
        { id: 'g2', texto: 'Avisar a la familia', explicacion: '', accion: 'comunicar' }
      ] },
    { id: 'c2', titulo: 'Resolver', cuerpo: '', opciones: [] }
  ]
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
await pagina.evaluate(async ([guias, asunto1, asunto2]) => {
  const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR', { create: true });
  const h = await g.getFileHandle('guias.json', { create: true });
  const w = await h.createWritable(); await w.write(JSON.stringify(guias)); await w.close();
  await window.__disco.abiertos.getDirectoryHandle(asunto1, { create: true });
  await window.__disco.abiertos.getDirectoryHandle(asunto2, { create: true });
}, [GUIAS, ASUNTO_1, ASUNTO_2]);
await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');
await pagina.evaluate(async ([asunto1, asunto2]) => {
  await App.anotar(asunto1, { abiertoEl: U.ahora(), tipo: 'CONVALIDACION', categoria: 'ALUMNADO',
    tercero: 'Inventada Uno, Eva 9990001', curso: '26-27', grupo: '', descripcion: '', campos: {} });
  await App.anotar(asunto2, { abiertoEl: U.ahora(), tipo: 'CONVALIDACION', categoria: 'ALUMNADO',
    tercero: 'Inventada Dos, Ana 9990002', curso: '26-27', grupo: '', descripcion: '', campos: {} });
  await App.verAbiertos();
}, [ASUNTO_1, ASUNTO_2]);

async function abrirMesaDe(nombreCorto) {
  await pagina.locator('.tarjeta-nombre', { hasText: nombreCorto }).first().click();
  await pagina.waitForSelector('#ficha-guia .hito', { state: 'attached' });
  await pagina.evaluate(() => FichaTarjetas.abrir('hitos'));
  await pagina.waitForTimeout(300);
  await abrirHito(pagina, 'c1');
  await pagina.waitForSelector('#ficha-guia.con-mesa .hito-en-mesa[data-id="c1"]');
  await pagina.waitForTimeout(300);
}

await abrirMesaDe('Inventada Uno');

/* 1 y 2: los pasos ya no llevan botón; «Comunicar ▾» de la cabecera. */
await comprobar('1. los pasos del guion no llevan botón «Comunicar»',
  pagina.evaluate(() => document.querySelectorAll('.hito-en-mesa .guion-paso .guion-accion-boton').length), 0);
/* Fila 638: ya no hay «Comunicar ▾» suelto; el mensaje de Séneca se abre con la misma función que el botón de una tarea. */
await comunicarDelHito(pagina, 'seneca');
await pagina.waitForSelector('#capa:not(.oculto) #seneca-copiar-texto');
await pagina.click('#seneca-copiar-texto');
/* Desde la fila 971 «Copiar el texto» ya no apunta nada: marca la tarea el tercer botón. */
await pagina.click('#seneca-ya-enviado');
await pagina.waitForFunction(() => document.querySelector('.hito-en-mesa .guion-paso[data-id="g1"].hecho'), null, { timeout: 15000 });

await comprobar('2. se marca el primer paso pendiente con acción de comunicar (g1)',
  pagina.evaluate(() => {
    const g1 = document.querySelector('.hito-en-mesa .guion-paso[data-id="g1"]');
    const g2 = document.querySelector('.hito-en-mesa .guion-paso[data-id="g2"]');
    return [g1 && g1.classList.contains('hecho'), g2 && g2.classList.contains('hecho')];
  }), [true, false]);

/* Cerrar el cuadro de Séneca («Cerrar» es #cuadro-aceptar: se abre sin
   botón Cancelar, U.preguntar(..., 'Cerrar', true)). */
/* Si la ventana sigue abierta (con el rastro del asunto), se cierra con «Aceptar». */
if (await pagina.evaluate(() => !document.getElementById('capa').classList.contains('oculto'))) await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));

/* 3. El «⋮» de la tarea g1 → «Abrir en la guía», desde la mesa. */
await pagina.waitForTimeout(300);
const filaG1 = pagina.locator('.hito-en-mesa .guion-paso[data-id="g1"]');
await comprobar('3. la tarea de la guía lleva su «⋮»', filaG1.locator('.guion-tarea-menu-boton').count(), 1);
/* El desplegable «Comunicar ▾» sigue abierto encima del guion: se cierra antes. */
await pagina.evaluate(() => HitoMesa.cerrarPanelSiAbierto());
/* Fila 302 (7-oct-2026): con la máquina cargada, la mesa se repinta (un refresco de la aplicación) justo entre
   abrir el «⋮» y pulsar «Abrir en la guía», y el menú se quita del DOM («element was detached»). Se repite el
   gesto entero hasta que el editor de la guía está abierto (como haría una persona), en vez de una pausa fija. */
let editorAbierto = false;
for (let intento = 0; intento < 6 && !editorAbierto; intento++) {
  try {
    await filaG1.locator('.guion-tarea-menu-boton').click({ timeout: 5000 });
    await pagina.locator('.ficha-menu:not(.oculto) .ficha-menu-opcion', { hasText: 'Abrir en la guía' }).click({ timeout: 5000 });
    await pagina.waitForSelector('#capa:not(.oculto) .paso-guion .guion-fila', { timeout: 8000 });
    editorAbierto = true;
  } catch (e) {
    await pagina.evaluate(() => { if (window.HitoMesa) HitoMesa.cerrarPanelSiAbierto(); });
    await pagina.keyboard.press('Escape');   /* cierra el menú si quedó abierto */
  }
}
await pagina.waitForSelector('#capa:not(.oculto) .paso-guion .guion-fila');
await comprobar('3. es el editor completo de la guía, con la tarea abierta',
  pagina.evaluate(() => [!!document.querySelector('#capa .guia-dos-col'), !!document.querySelector('#capa .guion-fila[data-id="g1"].guion-abierta'),
    !!document.querySelector('#capa .guia-aviso')]), [true, true, true]);
await comprobar('3. la tarea sale resaltada en el editor',
  pagina.evaluate(() => !!document.querySelector('#capa .paso-guion .guion-fila[data-id="g1"].guion-fila-resaltada')), true);
await pagina.fill('#capa .paso-guion .guion-fila[data-id="g1"] .guion-texto', 'Avisar a la tutoría (por iPasen)');
await pagina.evaluate(() => document.getElementById('cuadro-aceptar').click());
await pagina.waitForTimeout(400);

await comprobar('3. el cambio se ve en la mesa del mismo asunto',
  pagina.evaluate(() => {
    const p = document.querySelector('.hito-en-mesa .guion-paso[data-id="g1"] .guion-paso-texto');
    return p ? p.textContent : null;
  }), 'Avisar a la tutoría (por iPasen)');

await pagina.click('#ficha-volver');
await pagina.waitForTimeout(300);
await abrirMesaDe('Inventada Dos');
await comprobar('3. y en otro asunto abierto del mismo tipo',
  pagina.evaluate(() => {
    const p = document.querySelector('.hito-en-mesa .guion-paso[data-id="g1"] .guion-paso-texto');
    return p ? p.textContent : null;
  }), 'Avisar a la tutoría (por iPasen)');

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
await pagina.close();

console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien.');
await navegador.close();
process.exit(fallos ? 1 : 0);
