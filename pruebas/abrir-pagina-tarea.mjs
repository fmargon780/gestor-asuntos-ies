/* Prueba de la fila 965 de docs/COLA.md (docs/965-LLEVAR-A-LA-PAGINA-DONDE-SE-HACE.md): «Dónde se hace», llevar a la pantalla de Séneca o a la página de internet.
   Con Chromium real, los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1), la extensión de verdad (puente.js, seneca-base.js y seneca.js) sobre un
   `chrome.storage` de mentira (pruebas/apoyo/chrome-falso.js) y la copia local de Séneca (pruebas/apoyo/seneca-falso/). El robot solo recorre el menú: no rellena ni pulsa nada más. */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1&aula=1';
const SENECA = BASE.replace(/index\.html$/, '') + 'pruebas/apoyo/seneca-falso/index.html';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SHIM = leer('pruebas/apoyo/chrome-falso.js'), PUENTE = leer('extension-seneca/puente.js');
const ROBOT = ['seneca-base.js', 'seneca.js'].map((f) => leer('extension-seneca/' + f)).join('\n');
const TIEMPOS = 'window.__robotSenecaTiempos = { menu: 4000, casilla: 2500, numero: 4000, adjuntar: 8000, lista: 5000, sellado: 8000, fuera: 1500, pulso: 1500 };';

let fallos = 0, ultimo = 'el principio';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 230000).unref();
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const errores = [];
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx = await navegador.newContext({ viewport: { width: 1500, height: 1100 } });

async function nuevaApp(conRobot) {
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
  p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
  await p.addInitScript('window.__abiertas = []; window.open = function () { window.__abiertas.push([].slice.call(arguments)); return null; };');
  if (conRobot) await p.addInitScript(SHIM + '\n' + PUENTE);
  await p.goto(DIRECCION);
  await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
  await p.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
  await p.waitForFunction(() => App.E.listaAbiertos.some((a) => App.tipoDeAsunto(a) === 'DONDE SE HACE LISTA'), null, { timeout: 40000 });
  return p;
}

const TIPO = 'DONDE SE HACE LISTA';
let app = await nuevaApp(true);
const DIEGO = await app.evaluate(async (tipo) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  return a;
}, TIPO);

async function abrirFicha(p, clave) {
  await p.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await p.waitForTimeout(400);
  await p.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await p.waitForSelector('#pantalla-asunto:not(.oculto)');
  await p.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await p.waitForTimeout(700);
}
const fila = (p, n) => p.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const botones = (p) => p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => (x.querySelector('.ap-boton') || {}).textContent || ''));
const mensaje = async (p, n) => (await fila(p, n).locator('.ap-mensaje').count()) ? texto(fila(p, n).locator('.ap-mensaje')) : '';
const estado = (p) => p.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return Hitos.guionDe(null, h).map((g) => g.hecho ? 'hecha' : 'sin'); }, DIEGO);
const abiertas = (p) => p.evaluate(() => { const l = window.__abiertas; window.__abiertas = []; return l; });

/* La pestaña de Séneca (copia local) con el robot puesto, en su portada. */
let seneca = null;
async function abrirSeneca() {
  if (seneca) await seneca.close().catch(() => {});
  seneca = await ctx.newPage();
  seneca.on('pageerror', (e) => errores.push('EXCEPCIÓN en Séneca: ' + e.message));
  await seneca.addInitScript(TIEMPOS + '\n' + SHIM + '\n' + ROBOT);
  await seneca.goto(SENECA + '?vista=portada');
  for (let i = 0; i < 60; i++) {
    if (await app.evaluate(async () => (await RobotSeneca.consultar()).seneca === true)) return;
    await app.waitForTimeout(250);
  }
  throw new Error('Séneca no ha dado señales de vida');
}
const tituloSeneca = () => seneca.evaluate(() => document.getElementById('titulo').textContent);
const estadoSeneca = () => seneca.evaluate(() => JSON.parse(localStorage.getItem('seneca-falso.estado') || '{"aceptar":[],"asientos":[]}'));

await abrirFicha(app, DIEGO);
console.log('--- el asunto: los botones de «Dónde se hace» ---');
await comprobar('1. cada tarea con «Dónde se hace» lleva su botón; la que no, no', botones(app), ['Abrir en Séneca', 'Abrir la página', 'Abrir en Séneca', '']);
await comprobar('1. la tarea con acción conserva su botón «Grabado» además del de Séneca', [await texto(fila(app, 0).locator('.ay-boton')), await texto(fila(app, 0).locator('.ap-boton'))], ['Grabado', 'Abrir en Séneca']);

console.log('--- Abrir la página ---');
await fila(app, 1).locator('.ap-boton').click();
await comprobar('2. abre la dirección en una pestaña nueva, sin dar acceso a la de origen', abiertas(app), [['https://example.org/instruccion', '_blank', 'noopener,noreferrer']]);
await comprobar('2. abrir no marca la tarea', estado(app), ['sin', 'sin', 'sin', 'sin']);

console.log('--- Abrir en Séneca sin Séneca abierto ---');
await fila(app, 0).locator('.ap-boton').click();
await app.waitForTimeout(1500);
await comprobar('3. dice «Abre Séneca y entra; después vuelve a pulsar.» y no recorre nada', [await mensaje(app, 0), await abiertas(app)], ['Abre Séneca y entra; después vuelve a pulsar.', []]);

console.log('--- Abrir en Séneca con Séneca abierto: el robot recorre la ruta ---');
await abrirSeneca();
await fila(app, 0).locator('.ap-boton').click();
await app.waitForFunction(() => /Séneca está en/.test((document.querySelector('#ficha-guia .ap-mensaje') || {}).textContent || ''), null, { timeout: 20000 });
await comprobar('4. Séneca queda en el Libro de salida y la app lo dice', [await tituloSeneca(), await mensaje(app, 0)], ['LIBRO DE SALIDA', 'Séneca está en: Comunicaciones › Registro electrónico › Libro de salida']);
await comprobar('4. el robot no ha pulsado «Nuevo», «Aceptar» ni nada más, y no se ha marcado la tarea', [(await estadoSeneca()).aceptar, await estado(app)], [[], ['sin', 'sin', 'sin', 'sin']]);

console.log('--- un nombre de la ruta que no está en el menú ---');
await abrirSeneca();
await fila(app, 2).locator('.ap-boton').click();
await app.waitForFunction(() => /paso 2 de 2/.test((document.querySelectorAll('#ficha-guia .ash-tarea')[2].querySelector('.ap-mensaje') || {}).textContent || ''), null, { timeout: 20000 });
await comprobar('5. el robot se para y la app dice en qué paso y qué nombre no encuentra', await mensaje(app, 2), 'Me he parado en el paso 2 de 2 de la ruta: no encuentro «Menú que ya no existe» en Séneca. He dejado Séneca donde está; sigue tú a mano o corrige la ruta en la guía.');
await comprobar('5. Séneca se queda donde estaba, con el menú abierto', seneca.evaluate(() => [document.getElementById('titulo').textContent, !document.getElementById('m1').hidden]), ['Séneca · Inicio', true]);

console.log('--- el robot está registrando: se espera a que acabe ---');
await abrirSeneca();
await app.evaluate(() => { chrome.storage.local.set({ 'robot.trabajo': { id: 'rX', fase: 'espera', nombrePdf: 'papel.pdf', libro: 'Libro de salida', inicio: Date.now() } }); });
await fila(app, 0).locator('.ap-boton').click();
await app.waitForTimeout(1200);
await comprobar('6. dice que Séneca está registrando y espera', await mensaje(app, 0), 'Séneca está registrando un documento. Espero a que acabe para llevarte a la pantalla.');
await comprobar('6. mientras tanto Séneca no se mueve', tituloSeneca(), 'Séneca · Inicio');
await app.evaluate(() => { chrome.storage.local.remove('robot.trabajo'); });
await app.waitForFunction(() => /Séneca está en/.test((document.querySelector('#ficha-guia .ap-mensaje') || {}).textContent || ''), null, { timeout: 20000 });
await comprobar('6. al acabar el registro, el robot lleva a la pantalla', tituloSeneca(), 'LIBRO DE SALIDA');

console.log('--- sin el robot: la entrada de Séneca y la ruta escrita ---');
const sinRobot = await nuevaApp(false);
await abrirFicha(sinRobot, DIEGO);
await fila(sinRobot, 0).locator('.ap-boton').click();
await sinRobot.waitForTimeout(1500);
await comprobar('7. abre la página de entrada de Séneca en una pestaña nueva', (await abiertas(sinRobot)).map((l) => [l[0], l[1]]), [['https://seneca.juntadeandalucia.es/', '_blank']]);
await comprobar('7. y deja la ruta escrita bajo la tarea', await mensaje(sinRobot, 0), 'Sigue la ruta a mano en Séneca: Comunicaciones › Registro electrónico › Libro de salida');
await sinRobot.close();

console.log('--- con «Guía» encendido: «Dónde se hace» ---');
await abrirFicha(app, DIEGO);
await app.locator('#ficha-guia .agi-sw').click();
await app.waitForSelector('#ficha-guia .agi-sw.on');
await app.waitForSelector('#ficha-guia .ap-donde-boton');
await comprobar('8. cada tarea lleva el botón «Dónde se hace: …» como último de su línea, y el panel cerrado', app.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((t) => { var b = t.querySelectorAll('.agc > button'); return [b[b.length - 1].textContent, t.querySelectorAll('.ap-donde').length]; })),
  [['Dónde se hace: Séneca', 0], ['Dónde se hace: Página de internet', 0], ['Dónde se hace: Séneca', 0], ['Dónde se hace: Ninguno', 0]]);
await comprobar('8. solo los botones con algo puesto salen resaltados', app.evaluate(() => [...document.querySelectorAll('#ficha-guia .ap-donde-boton')].map((b) => b.classList.contains('con'))), [true, true, true, false]);
await fila(app, 0).locator('.ap-donde-boton').click();
await app.waitForSelector('#ficha-guia .ap-donde');
await comprobar('8. al pulsarlo se abren las tres respuestas en un renglón, sin el rótulo «Dónde se hace:» dentro', app.evaluate(() => [...document.querySelectorAll('#ficha-guia .ap-donde')].map((d) => [...d.querySelectorAll('.ap-op')].map((l) => l.textContent.trim()).join(' | ') + '|' + d.querySelectorAll('b').length)),
  ['Ninguno | Una pantalla de Séneca | Una página de internet|0']);
await comprobar('8. Séneca pide «Ruta» (con la que tiene)', app.evaluate(() => document.querySelector('#ficha-guia .ap-ruta').value), 'Comunicaciones › Registro electrónico › Libro de salida');
await fila(app, 0).locator('.ap-donde-boton').click();
await comprobar('8. pulsarlo otra vez lo cierra', app.evaluate(() => document.querySelectorAll('#ficha-guia .ap-donde').length), 0);
await fila(app, 1).locator('.ap-donde-boton').click();
await app.waitForSelector('#ficha-guia .ap-url');
await comprobar('8. la página pide «Dirección»', app.evaluate(() => document.querySelector('#ficha-guia .ap-url').value), 'https://example.org/instruccion');
await fila(app, 1).locator('.ap-donde-boton').click();
await fila(app, 3).locator('.ap-donde-boton').click();
await app.waitForSelector('#ficha-guia .ap-donde');
await comprobar('8. «Ninguno» es lo que traen las tareas sin «Dónde se hace»', app.evaluate(() => document.querySelectorAll('#ficha-guia .ash-tarea')[3].querySelector('[data-ap-tipo=""]').checked), true);
await fila(app, 3).locator('[data-ap-tipo="seneca"]').check();
await app.waitForSelector('#ficha-guia .ash-tarea:nth-child(4) .ap-ruta, #ficha-guia .ash-tarea:nth-of-type(4) .ap-ruta');
await comprobar('8. con Séneca elegido y sin ruta, la tarea aún no ofrece botón', botones(app), ['Abrir en Séneca', 'Abrir la página', 'Abrir en Séneca', '']);
await fila(app, 3).locator('.ap-ruta').fill('Alumnado › Matrícula › Anular');
await fila(app, 3).locator('.ap-ruta').press('Tab');
await app.waitForTimeout(900);
await comprobar('8. al escribir la ruta, sale «Abrir en Séneca» y se guarda en la guía del tipo', [await botones(app), await app.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'dh-d4').map((g) => g.abrir), TIPO)],
  [['Abrir en Séneca', 'Abrir la página', 'Abrir en Séneca', 'Abrir en Séneca'], [{ tipo: 'seneca', ruta: ['Alumnado', 'Matrícula', 'Anular'] }]]);
await fila(app, 3).locator('[data-ap-tipo="web"]').check();
await app.waitForSelector('#ficha-guia .ap-url');
await fila(app, 3).locator('.ap-url').fill('javascript:alert(1)');
await fila(app, 3).locator('.ap-url').press('Tab');
await app.waitForTimeout(700);
await comprobar('8. una dirección que no es http ni https no se guarda', app.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'dh-d4').map((g) => g.abrir), TIPO), [{ tipo: 'web', url: '' }]);
await fila(app, 3).locator('.ap-url').fill('https://www.juntadeandalucia.es/');
await fila(app, 3).locator('.ap-url').press('Tab');
await app.waitForTimeout(900);
await comprobar('8. con una dirección buena, sale «Abrir la página»', botones(app), ['Abrir en Séneca', 'Abrir la página', 'Abrir en Séneca', 'Abrir la página']);
await fila(app, 3).locator('[data-ap-tipo=""]').check();
await app.waitForTimeout(900);
await comprobar('8. «Ninguno» quita el botón y lo guardado', [await botones(app), await app.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'dh-d4').map((g) => g.abrir || null), TIPO)], [['Abrir en Séneca', 'Abrir la página', 'Abrir en Séneca', ''], [null]]);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
