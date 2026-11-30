/* Prueba de la fila 801 (docs/792-CORREGIR-EL-CATALOGO.md): corregir el catálogo de material. Copia de pruebas
   (demo), Chromium real: el disco es falso, nunca se tocan datos reales. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);

const limpio = (t) => t.replace(/\s+/g, ' ').trim();
const cerrado = () => p.waitForSelector('#capa.oculto', { state: 'attached', timeout: 10000 });
const abierto = () => p.locator('#capa:not(.oculto)').count();
const cats = () => p.locator('.material-cat').allInnerTexts().then((t) => t.map(limpio));
const filas = () => p.locator('.material-catalogo > .material-caja:nth-child(2) .material-fila').count();
const detalle = () => p.locator('.material-catalogo > .material-caja:nth-child(3) h3').innerText().then(limpio);
const pestanas = () => p.locator('#material-pestanas').innerText().then(limpio);
const aceptar = async () => { await p.click('#cuadro-aceptar'); await cerrado(); };
const esperarCat = (txt) => p.waitForFunction((t) => [...document.querySelectorAll('.material-cat')].some((d) => d.innerText.replace(/\s+/g, ' ').trim() === t), txt);

await p.click('#pestana-material');
await p.waitForSelector('#material-busca');
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');

console.log('--- 1. el nombre de la categoría ---');
await comprobar('1a. antes: «Papel» con 4 artículos (el que ya no se compra no cuenta) y la pestaña con 14', Promise.all([p.locator('.material-cat').first().innerText().then(limpio), pestanas().then((t) => /Catálogo \(14\)/.test(t))]), ['Papel 4', true]);
await p.click('#material-cambiar-car');
await p.waitForSelector('#material-cn');
await comprobar('1b. «Cambiar» abre «Cambiar la categoría» con el Nombre relleno', Promise.all([p.locator('#cuadro-titulo').innerText(), p.inputValue('#material-cn')]), ['Cambiar la categoría', 'Papel']);
await comprobar('1c. una categoría con artículos no tiene «Borrar la categoría»', p.locator('#material-cat-borrar').count(), 0);
await p.fill('#material-cn', 'sobres');
await p.click('#cuadro-aceptar');
await p.waitForTimeout(600);
await comprobar('1d. el nombre de otra categoría no deja guardar y el cuadro sigue abierto', abierto(), 1);
await p.click('#cuadro-cancelar');
await cerrado();
await p.click('#material-cambiar-car');
await p.waitForSelector('#material-cn');
await p.fill('#material-cn', 'Folios');
await aceptar();
await esperarCat('Folios 4');
await comprobar('1e. el nombre nuevo sale en la columna de categorías y en el artículo', Promise.all([cats().then((t) => t[0]), detalle()]), ['Folios 4', 'Folios A4 80 g Blanco']);
await p.click('[data-pestana=falta]');
await p.waitForSelector('#material-busca');
await comprobar('1f. y en «Lo que falta»', p.locator('#material-cuerpo table tbody tr td:nth-child(2)').first().innerText(), 'Folios A4 80 g Blanco');
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');

console.log('--- 2. cambiar un artículo ---');
await comprobar('2a. el recuadro tiene los tres botones', p.locator('#material-art-cambiar, #material-art-dejar, #material-art-borrar').allInnerTexts(), ['Cambiar…', 'Dejar de comprarlo', 'Borrar']);
await p.click('#material-art-cambiar');
await p.waitForSelector('#material-anom');
await comprobar('2b. «Cambiar el artículo» sale relleno, con su nombre y la línea de los pedidos', Promise.all([
  p.locator('#cuadro-titulo').innerText(), p.locator('#material-ac').evaluate((s) => s.options[s.selectedIndex].text),
  p.locator('[data-i]').evaluateAll((l) => l.map((s) => s.value)), p.locator('#material-au').inputValue(), p.locator('#material-anom').innerText(),
  p.locator('#cuadro-cuerpo').innerText().then((t) => t.indexOf('Los pedidos ya hechos conservan el nombre que tenían.') !== -1)
]), ['Cambiar el artículo', 'Folios', ['A4', '80 g', 'Blanco'], 'paquete de 500 hojas', 'Folios A4 80 g Blanco', true]);
await p.selectOption('[data-i="1"]', '160 g');
await p.click('#cuadro-aceptar');
await p.waitForTimeout(600);
await comprobar('2c. dejarlo igual que otro artículo no deja guardar y el cuadro sigue abierto', abierto(), 1);
await p.selectOption('[data-i="1"]', '__nuevo');
await p.fill('[data-i="1"] + input', '90 g');
await aceptar();
await p.waitForFunction(() => document.querySelector('.material-catalogo > .material-caja:nth-child(3) h3').innerText.indexOf('90 g') !== -1);
await comprobar('2d. cambia el nombre y conserva su tabla de precios', Promise.all([detalle(), p.locator('.material-precios-tabla tbody tr').count()]), ['Folios A4 90 g Blanco', 3]);
await p.click('[data-pestana=falta]');
await p.waitForSelector('#material-busca');
await comprobar('2e. lo apuntado en «Lo que falta» enseña el nombre nuevo', p.locator('#material-cuerpo table tbody tr td:nth-child(2)').first().innerText(), 'Folios A4 90 g Blanco');
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');

console.log('--- 3. dejar de comprarlo ---');
await p.click('#material-art-dejar');
await p.waitForSelector('#cuadro-cuerpo');
await comprobar('3a. pide confirmación', p.locator('#cuadro-cuerpo').innerText().then(limpio), '¿Dejar de comprar «Folios A4 90 g Blanco»? Ya no saldrá al apuntar lo que falta. Sus precios y pedidos se conservan.');
await aceptar();
await esperarCat('Folios 3');
await comprobar('3b. sale de la tabla, baja la cuenta de la categoría y la de la pestaña', Promise.all([filas(), pestanas()]), [3, await pestanas()]);
await comprobar('3c. la pestaña dice 13', pestanas().then((t) => /Catálogo \(13\)/.test(t)), true);
await comprobar('3d. «Ver también los que ya no se compran (2)»', p.locator('#material-ver-bajas').innerText(), 'Ver también los que ya no se compran (2)');
await p.click('[data-pestana=falta]');
await p.waitForSelector('#material-busca');
await p.fill('#material-busca', 'a4 90');
await comprobar('3e. no sale en el buscador de «Lo que falta»', p.locator('.material-sug-fila').allInnerTexts(), ['+ Nuevo artículo…']);
await p.fill('#material-busca', '');
await comprobar('3f. la línea ya apuntada sigue, con «ya no se compra»', p.locator('#material-cuerpo table tbody tr td:nth-child(2)').first().innerText().then(limpio), 'Folios A4 90 g Blanco ya no se compra');
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');
await p.click('#material-ver-bajas');
await p.waitForFunction(() => document.querySelectorAll('.material-baja').length === 2);
await comprobar('3g. salen en gris con «ya no se compra» y el enlace pasa a «Ocultar…»', Promise.all([filas(), p.locator('.material-baja .material-chip').allInnerTexts(), p.locator('#material-ver-bajas').innerText()]), [5, ['ya no se compra', 'ya no se compra'], 'Ocultar los que ya no se compran']);
await p.locator('.material-baja').first().click();
await p.waitForSelector('#material-art-volver');
await comprobar('3h. elegido, el recuadro dice «Ya no se compra.» y ofrece «Volver a comprarlo»', Promise.all([p.locator('.material-catalogo > .material-caja:nth-child(3) .explica').first().innerText(), p.locator('#material-art-dejar').count()]), ['Se compra por paquete de 500 hojas. Ya no se compra.', 0]);
await p.click('#material-art-volver');
await p.waitForFunction(() => document.querySelectorAll('.material-baja').length === 1);
await comprobar('3i. «Volver a comprarlo» lo devuelve a la tabla', Promise.all([cats().then((t) => t[0]), pestanas().then((t) => /Catálogo \(14\)/.test(t))]), ['Folios 4', true]);

console.log('--- 4. borrar un artículo ---');
await p.locator('.material-fila:not(.material-baja)').first().click();
await p.click('#material-art-borrar');
await p.waitForTimeout(600);
await comprobar('4a. con precios no se borra: aviso y ningún cuadro', Promise.all([abierto(), filas()]), [0, 5]);
await p.click('#material-ver-bajas');
await p.locator('.material-cat', { hasText: 'Cartulina' }).click();
await p.locator('.material-fila', { hasText: 'Rojo' }).click();
await p.click('#material-art-borrar');
await p.waitForSelector('#cuadro-cuerpo');
await comprobar('4b. sin precios ni pedidos pide confirmación, sin hablar de «Lo que falta»', p.locator('#cuadro-cuerpo').innerText().then(limpio), '¿Borrar «Cartulina A4 Rojo Mate 180 g»? No se puede deshacer.');
await p.click('#cuadro-cancelar');
await cerrado();
await p.click('[data-pestana=falta]');
await p.waitForSelector('#material-busca');
await p.fill('#material-busca', 'cartulina rojo');
await p.click('.material-sug-fila[data-i="0"]');
await p.click('#material-apuntar');
await p.waitForFunction(() => document.querySelectorAll('#material-cuerpo table tbody tr').length === 5);
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');
await p.locator('.material-cat', { hasText: 'Cartulina' }).click();
await p.locator('.material-fila', { hasText: 'Rojo' }).click();
await p.click('#material-art-borrar');
await p.waitForSelector('#cuadro-cuerpo');
await comprobar('4c. si estaba en «Lo que falta», la confirmación lo dice', p.locator('#cuadro-cuerpo').innerText().then(limpio), '¿Borrar «Cartulina A4 Rojo Mate 180 g»? No se puede deshacer. También se quitará de «Lo que falta».');
await aceptar();
await p.waitForFunction(() => document.querySelectorAll('.material-catalogo .material-fila').length === 2);
await p.click('[data-pestana=falta]');
await p.waitForSelector('#material-busca');
await comprobar('4d. se borra del catálogo y de «Lo que falta»', Promise.all([filasDe(), pestanas().then((t) => /Catálogo \(13\)/.test(t))]), [4, true]);
async function filasDe() { return p.locator('#material-cuerpo table tbody tr').count(); }

console.log('--- 5. borrar una categoría vacía ---');
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');
await p.locator('.material-cat', { hasText: 'Fundas' }).click();
await p.click('#material-cambiar-car');
await p.waitForSelector('#material-cat-borrar');
await p.click('#material-cat-borrar');
await p.waitForSelector('#cuadro-cuerpo');
await comprobar('5a. «Borrar la categoría» pide confirmación', p.locator('#cuadro-cuerpo').innerText().then(limpio), '¿Borrar la categoría «Fundas»?');
await aceptar();
await p.waitForFunction(() => ![...document.querySelectorAll('.material-cat')].some((d) => d.innerText.indexOf('Fundas') !== -1));
await comprobar('5b. la categoría ya no está', cats().then((t) => t.some((x) => x.indexOf('Fundas') !== -1)), false);

console.log('--- 6. al recargar la copia sigue igual ---');
await p.click('[data-pestana=falta]');
await p.click('[data-pestana=catalogo]');
await p.waitForSelector('.material-catalogo');
await comprobar('6a. lo borrado no vuelve', cats().then((t) => [t.some((x) => x.indexOf('Fundas') !== -1), t[0]]), [false, 'Folios 4']);

await comprobar('7. ningún error en la consola', Promise.resolve(errores), []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\nTodo bien.');
