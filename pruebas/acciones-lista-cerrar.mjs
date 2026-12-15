/* Prueba de la fila 985 de docs/COLA.md (docs/985-LISTA-DE-ACCIONES-PLEGABLE.md): la lista de acciones de una tarea de la guía se abre y se cierra con
   «+ Acción», lleva «Cerrar» en la cabecera (uno solo) y, con una acción puesta, «Cambiar de acción» deja elegir otra. Con Chromium real y los datos
   inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1200 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const TIPO = 'TRAMITE SIN PAPEL LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const A = await pagina.evaluate(async (tipo) => {
  await GuiasDelCentro.cambiarPasos(tipo, (pasos) => { const p = pasos.filter((x) => x.listaDeTareas)[0]; p.guion.push({ id: 'sd-x', texto: 'Una tarea sin acción', explicacion: '' }); }, { sinLlevar: true });
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  return a;
}, TIPO);

async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(700);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const fila = (n) => pagina.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const lineaVerde = (n) => fila(n).locator('.guion-hecha-linea').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').trim()));
const hechas = () => pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).map((g) => !!g.hecho); }, A);
const registro = (frase) => pagina.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [A, frase]);
const guiaAcciones = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => g.ayuda ? [g.id, g.ayuda.tipo, g.ayuda.aquienEntrega || (g.ayuda.donde ? JSON.stringify(g.ayuda.donde) : '')] : [g.id]), TIPO);
const ultima = () => pagina.locator('#ficha-guia .ash-tarea').last();
const panel = () => pagina.locator('#ficha-guia .ay-panel');
const abierto = () => pagina.evaluate(() => !!document.querySelector('#ficha-guia .ay-panel'));

console.log('--- «+ Acción» abre y cierra ---');
await abrirFicha(A);
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('1. la tarea sin acción lleva «+ Acción» y la lista está cerrada', [await texto(ultima().locator('.ay-mas')), await abierto()], ['+ Acción', false]);
await ultima().locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await comprobar('1. la primera pulsación abre «¿Qué acción lleva esta tarea?»', texto(pagina.locator('#ficha-guia .ay-panel h4').first()), '¿Qué acción lleva esta tarea?');
await ultima().locator('.ay-mas').click();
await esperar(() => !document.querySelector('#ficha-guia .ay-panel'));
await comprobar('1. otra pulsación la cierra', await abierto(), false);

console.log('--- «Cerrar» en la cabecera ---');
await ultima().locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await comprobar('2. hay un solo «Cerrar» y está en la cabecera, junto al título', pagina.evaluate(() => {
  const c = document.querySelectorAll('#ficha-guia .ay-panel [data-ay-cerrar]');
  return [c.length, c[0].textContent, !!c[0].closest('.ay-cabecera') && c[0].closest('.ay-cabecera').querySelector('h4').textContent];
}), [1, 'Cerrar', '¿Qué acción lleva esta tarea?']);
await comprobar('2. se ve sin bajar: queda por encima de la primera acción', pagina.evaluate(() => document.querySelector('#ficha-guia .ay-panel [data-ay-cerrar]').getBoundingClientRect().bottom <= document.querySelector('#ficha-guia .ay-panel [data-ay-pon]').getBoundingClientRect().top), true);
await pagina.locator('#ficha-guia .ay-panel [data-ay-cerrar]').click();
await esperar(() => !document.querySelector('#ficha-guia .ay-panel'));
await comprobar('2. «Cerrar» cierra la lista', await abierto(), false);

console.log('--- «Cambiar de acción» ---');
await ultima().locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="entregar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"]'));
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"][value="Jefatura de Estudios"]').check();
await esperar((t) => { const a = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.slice(-1)[0].ayuda; return a && a.aquienEntrega === 'Jefatura de Estudios'; }, TIPO);
await comprobar('3. con una acción y una respuesta, junto a su nombre sale «Cambiar de acción»', [await texto(pagina.locator('#ficha-guia .ay-panel .ay-cabecera h4')), await texto(pagina.locator('#ficha-guia .ay-panel [data-ay-cambiar]'))], ['Entregar', 'Cambiar de acción']);

/* cerrar sin elegir */
await pagina.locator('#ficha-guia [data-ay-cambiar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await comprobar('3. «Cambiar de acción» vuelve la lista, con un solo «Cerrar»', pagina.evaluate(() => document.querySelectorAll('#ficha-guia .ay-panel [data-ay-cerrar]').length), 1);
await pagina.locator('#ficha-guia .ay-panel [data-ay-cerrar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-cambiar]'));
await comprobar('3. «Cerrar» sin elegir deja la acción de antes con su respuesta', [await texto(pagina.locator('#ficha-guia .ay-panel .ay-cabecera h4')), await pagina.locator('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"][value="Jefatura de Estudios"]').isChecked(), (await guiaAcciones()).slice(-1)[0]], ['Entregar', true, ['sd-x', 'entregar', 'Jefatura de Estudios']]);

/* elegir la misma */
await pagina.locator('#ficha-guia [data-ay-cambiar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="entregar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-cambiar]'));
await comprobar('4. elegir la misma se queda como estaba, con su respuesta', [await pagina.locator('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"][value="Jefatura de Estudios"]').isChecked(), (await guiaAcciones()).slice(-1)[0]], [true, ['sd-x', 'entregar', 'Jefatura de Estudios']]);

/* elegir otra */
await pagina.locator('#ficha-guia [data-ay-cambiar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="archivar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="donde"]'));
await comprobar('5. elegir otra deja la nueva con sus preguntas sin contestar y la respuesta anterior borrada', [await texto(pagina.locator('#ficha-guia .ay-panel .ay-cabecera h4')), await pagina.locator('#ficha-guia .ay-panel [data-ay-q="donde"]:checked').count(), await pagina.locator('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"]').count()], ['Archivar', 0, 0]);
await comprobar('5. se guarda la nueva sin la respuesta de la otra', (await guiaAcciones()).slice(-1)[0], ['sd-x', 'archivar', '']);
await abrirFicha(A);
if (!(await pagina.locator('#ficha-guia .agi-sw.on').count())) { await pagina.locator('#ficha-guia .agi-sw').click(); await esperar(() => document.querySelector('#ficha-guia .agi-sw.on')); }
if (!(await abierto())) await ultima().locator('.ay-resumen').click();   /* el cuadro sigue abierto en este ordenador mientras no se cierre */
await esperar(() => document.querySelector('#ficha-guia .ay-panel .ay-cabecera h4'));
await comprobar('5. al volver a abrir el asunto, la tarea sigue con la nueva', texto(pagina.locator('#ficha-guia .ay-panel .ay-cabecera h4')), 'Archivar');

console.log('--- lo de siempre ---');
await pagina.locator('#ficha-guia [data-ay-quitar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-mas'));
await comprobar('6. «Quitar la acción» la deja en texto', [(await guiaAcciones()).slice(-1)[0], await abierto()], [['sd-x'], false]);
await ultima().locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="publicar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-cerrar]') && document.querySelector('#ficha-guia .ay-panel [data-ay-cambiar]'));
await pagina.locator('#ficha-guia .ay-panel [data-ay-cerrar]').click();
await esperar(() => !document.querySelector('#ficha-guia .ay-panel'));
await comprobar('6. «Hecho» cierra el cuadro y la acción se queda', [await texto(ultima().locator('.ay-resumen')), (await guiaAcciones()).slice(-1)[0]], ['Publicar', ['sd-x', 'publicar', '']]);
await comprobar('7. sin errores en la consola', errores, []);

await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
