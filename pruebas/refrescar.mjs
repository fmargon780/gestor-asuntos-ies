/* Fila 857 (docs/857-BOTON-REFRESCAR.md), con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1).
   El botón «Refrescar» está al final del menú; cambia por debajo (en el fichero de datos) la descripción de un asunto y,
   al pulsarlo, se ve el cambio en Inicio y en la ficha abierta sin pasar por la pantalla de entrar; lo escrito en una casilla
   sigue ahí; mientras refresca dice «Refrescando…» y no se puede pulsar otra vez; sale «Refrescado». */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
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

console.log('--- 1. el botón ---');
await comprobar('hay un solo botón «Refrescar»', pagina.locator('#btn-refrescar').count(), 1);
await comprobar('está al final del menú, justo encima de la línea de la sesión',
  pagina.evaluate(() => { const b = document.getElementById('btn-refrescar'); return b.nextElementSibling && b.nextElementSibling.id; }), 'usuario-pie');
await comprobar('dice «Refrescar»', pagina.locator('#btn-refrescar').innerText().then((t) => t.replace('↻', '').trim()), 'Refrescar');
await comprobar('no está en la pantalla de entrar', pagina.evaluate(() => !document.getElementById('arranque').contains(document.getElementById('btn-refrescar'))), true);

const A = await pagina.evaluate(() => App.E.listaAbiertos[0].nombre);
/* Cambia por debajo el fichero de datos, sin tocar lo que la app tiene en memoria. */
const cambiarEnDisco = (texto) => pagina.evaluate(async ([k, t]) => {
  const r = await Carpetas.leerJson(App.E.gestor, App.FICHERO_ASUNTOS);
  r.asuntos[k] = Object.assign({}, r.asuntos[k], { descripcion: t });
  await Carpetas.escribirTexto(App.E.gestor, App.FICHERO_ASUNTOS, JSON.stringify(r));
}, [A, texto]);
const descripcionEnMemoria = () => pagina.evaluate((k) => (App.E.registro.asuntos[k] || {}).descripcion || '', A);
const pulsar = async () => {
  await pagina.locator('#btn-refrescar').click();
  await pagina.waitForFunction(() => !document.getElementById('btn-refrescar').disabled, null, { timeout: 30000 });
};

console.log('--- 2. Inicio ---');
await cambiarEnDisco('Cambio de prueba 857 en Inicio');
await comprobar('antes de refrescar la app no lo sabe', descripcionEnMemoria(), '');
await pulsar();
await comprobar('tras refrescar lo sabe', descripcionEnMemoria(), 'Cambio de prueba 857 en Inicio');
await comprobar('sigue en Inicio, sin la pantalla de entrar',
  pagina.evaluate(() => [!document.getElementById('pantalla-abiertos').classList.contains('oculto'), document.getElementById('arranque').classList.contains('oculto')]), [true, true]);
await comprobar('sale «Refrescado»', pagina.locator('#mensajes').innerText().then((t) => /Refrescado/.test(t)), true);
await comprobar('el botón vuelve a decir «Refrescar» y se puede pulsar', pagina.evaluate(() => { const b = document.getElementById('btn-refrescar'); return [b.disabled, b.innerText.replace('↻', '').trim()]; }), [false, 'Refrescar']);

console.log('--- 3. mientras refresca ---');
await pagina.evaluate(() => { window.__estados = []; const b = document.getElementById('btn-refrescar'); new MutationObserver(() => window.__estados.push([b.disabled, b.innerText.replace('↻', '').trim()])).observe(b, { childList: true, subtree: true, attributes: true }); });
await pulsar();
const estados = await pagina.evaluate(() => window.__estados);
await comprobar('pasó por «Refrescando…» con el botón apagado', estados.some((e) => e[0] === true && e[1] === 'Refrescando…'), true);

console.log('--- 4. la ficha abierta y lo escrito ---');
await pagina.evaluate((k) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === k)[0], 'abierto'), A);
await pagina.waitForFunction(() => document.getElementById('ficha-asunto-cuerpo').children.length > 0, null, { timeout: 10000 });
await comprobar('la ficha tiene la descripción de antes', pagina.evaluate(() => FichaNucleo.actual.ficha.descripcion), 'Cambio de prueba 857 en Inicio');
await pagina.evaluate(() => { document.getElementById('ficha-nota-texto').value = 'texto a medio escribir'; });
/* Nada guardándose por detrás: si no, un guardado de la app podría pisar el cambio hecho por debajo. */
await pagina.waitForFunction(() => !ColaGuardado.hayGuardado(), null, { timeout: 10000 });
await pagina.waitForTimeout(500);
await cambiarEnDisco('Segundo cambio de prueba 857');
await pagina.evaluate(() => { document.getElementById('ficha-asunto-cuerpo').firstElementChild.dataset.marca = 'vieja'; });
await pulsar();
await pagina.waitForTimeout(300);
await comprobar('sigue en la ficha del mismo asunto', pagina.evaluate((k) => App.fichaAbierta() === k, A), true);
await comprobar('la ficha se ha vuelto a pintar', pagina.evaluate(() => !document.querySelector('#ficha-asunto-cuerpo [data-marca=vieja]')), true);
await comprobar('la ficha trabaja ya con el cambio', pagina.evaluate(() => FichaNucleo.actual.ficha.descripcion), 'Segundo cambio de prueba 857');
await comprobar('lo que estaba escrito sigue ahí', pagina.evaluate(() => (document.getElementById('ficha-nota-texto') || {}).value === 'texto a medio escribir'), true);

console.log('--- 5. Ajustes y Herramientas ---');
for (const p of ['ajustes', 'herramientas']) {
  await pagina.evaluate((x) => App.ir(x), p);
  await pagina.waitForTimeout(500);
  await pulsar();
  await comprobar('en ' + p + ' sigue en la misma pantalla', pagina.evaluate((x) => !document.getElementById('pantalla-' + x).classList.contains('oculto'), p), true);
}

console.log('--- 6. no escribe nada y no da errores ---');
await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' PRUEBAS FALLAN' : '\nTodas las pruebas de refrescar pasan.');
process.exit(fallos ? 1 : 0);
