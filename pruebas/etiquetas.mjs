/* Prueba de la fila 344 (14-oct-2026, docs/ETIQUETAS.md): imprimir etiquetas.
   Chromium real con los datos de la copia de pruebas (?demo=1&auto=1): alumnado con direcciones, dos hermanos
   (Aguilar Ponce), una alumna sin dirección (Gallardo Reyes), varias unidades y personal con especialidad.

   1. Herramientas → «Etiquetas» abre la pantalla a todo el ancho; filtro por una unidad: la cuenta coincide.
   2. Modelo 3×8 y diseño «Alumno»: 24 casillas por hoja, nombre, unidad y número escolar, por apellidos.
   3. Casillas gastadas: la primera etiqueta va en la sexta; «Quitar todos los huecos» las desmarca (fila 374).
   4. Diseño «Sobre»: dos hermanos, una sola etiqueta «Familia de …»; la familia sin dirección, con su aviso.
   5. «Copias por persona» = 3.
   6. «Nuevo modelo» 2×2: cada etiqueta, un cuarto del A4.
   7. Un diseño propio de dos renglones se guarda en _GESTOR/etiquetas.json y sale en la vista previa.
   8. «Guardar PDF»: A4 con las hojas que dice el pie, y la letra a tamaño real.
   9. (Fila 584: pasó a etiquetas-desde-el-grupo.mjs, apartada con la idea 593.)
   10. Pestaña Personal con el diseño «Profesor».
   11. (Fila 721) Pestaña «Tutores legales»: misma selección, diseño «Tutores», una etiqueta por familia, «Sin tutores».
   12. (Fila 870) Un tutor elegido solo: se busca por su nombre, sale su etiqueta con su nombre solo, no sale en «Alumnado»,
       se recuerda y «Empezar de cero» lo quita. */
import { chromium } from 'playwright';
import { tarjetasSolas } from './apoyo/etiquetas-tarjetas.mjs';
import fs from 'node:fs';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 }, acceptDownloads: true });
tarjetasSolas(pagina);
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false, null, { timeout: 60000 });
await pagina.waitForTimeout(3000);

/* Fila 350: los criterios del filtro y los del personal se eligen escribiendo; modelo y diseño siguen siendo listas. */
const poner = async (id, v) => {
  await pagina.asegurar('#' + id);
  if ((await pagina.evaluate((i) => document.getElementById(i).tagName, id)) === 'SELECT') return pagina.selectOption('#' + id, v);
  await pagina.fill('#' + id, v);
  await pagina.press('#' + id, 'Enter');
};
const textos = () => pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.et-hoja[data-hoja="0"] .et-casilla'), (c) =>
  Array.prototype.map.call(c.querySelectorAll('.et-linea'), (l) => l.textContent)));
const pie = () => pagina.locator('#et-cuenta').textContent();
async function esperarVista() { await pagina.waitForSelector('.et-hoja'); await pagina.waitForTimeout(200); }

console.log('--- 1. abrir y filtrar ---');
await pagina.evaluate(() => App.ir('herramientas'));
await pagina.waitForSelector('#bloque-etiquetas');
await pagina.evaluate(() => { document.getElementById('bloque-etiquetas').open = true; });
await pagina.click('#etiquetas-abrir');
await esperarVista();
await comprobar('1. la pantalla ocupa el ancho y la lista de bloques se esconde', pagina.evaluate(() => [
  document.getElementById('etiquetas-vista').getBoundingClientRect().width > 1000, document.getElementById('herramientas-lista').classList.contains('oculto')]), [true, true]);
await pagina.evaluate(() => { document.querySelector('.repartir-filtro').open = true; });
await poner('rf-unidad', '2º B');
await pagina.waitForSelector('.bd-grupo-cond');
await comprobar('1. con la unidad 2º B, la cuenta del filtro y la de abajo coinciden', pagina.evaluate(() => [
  document.querySelector('.repartir-filtro-resumen').textContent, document.getElementById('et-resumen').textContent]), ['6 alumnos en el filtro', '6 personas · 6 etiquetas']);

console.log('--- 2. modelo 3×8 y diseño Alumno ---');
await poner('et-modelo', 'avery-L7159');
await poner('et-diseno', 'alumno');
await pagina.waitForTimeout(200);
await comprobar('2. 24 casillas por hoja', pagina.evaluate(() => document.querySelectorAll('.et-hoja[data-hoja="0"] .et-casilla').length), 24);
const t2 = (await textos()).filter((x) => x.length);
await comprobar('2. nombre, unidad y número escolar, por apellidos', [t2.length, t2[0], t2[5]],
  [6, ['Castro Reina, Noa', '2º B', '2100004'], ['Pardo Luna, Nerea', '2º B', '2100016']]);
await comprobar('2. el pie', pie(), '1 hoja · 6 etiquetas');

console.log('--- 3. hoja empezada ---');
for (const i of [0, 1, 2, 3, 4]) await pagina.click('.et-hoja[data-hoja="0"] .et-casilla[data-casilla="' + i + '"]');
const t3 = await pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.et-hoja[data-hoja="0"] .et-casilla'), (c, i) => [i, c.classList.contains('et-gastada'), (c.querySelector('.et-linea') || {}).textContent || ''])
  .filter((x) => x[1] || x[2]));
await comprobar('3. cinco gastadas y la primera etiqueta en la sexta', [t3.slice(0, 5).map((x) => x[1]), t3[5]], [[true, true, true, true, true], [5, false, 'Castro Reina, Noa']]);
await pagina.click('#et-hoja-nueva');
await comprobar('3. «Quitar todos los huecos» las desmarca', pagina.evaluate(() => document.querySelectorAll('.et-gastada').length), 0);

console.log('--- 4. Sobre y hermanos ---');
await pagina.click('.repartir-filtro-resumen ~ * >> nth=-1').catch(() => {});
await pagina.evaluate(() => { document.querySelector('[data-quitar="0"]').click(); });
await pagina.waitForTimeout(300);
/* Fila 450: sin filtro ya no sale todo el alumnado; los hermanos y la alumna sin dirección se piden con una lista pegada. */
await pagina.evaluate(() => { document.querySelector('.et-pegar').open = true; });
await pagina.fill('#et-pegado', 'Aguilar Ponce, Marina\nAguilar Ponce, Pablo\nGallardo Reyes, Vera');
await pagina.click('#et-pegar-usar');
await pagina.waitForTimeout(300);
await poner('et-diseno', 'sobre');
await pagina.waitForTimeout(300);
const alumnos = await pagina.evaluate(() => document.getElementById('et-resumen').textContent);
const sobres = (await textos()).filter((x) => x.length);
const aguilar = sobres.filter((x) => /Aguilar/.test(x[0]));
await comprobar('4. los hermanos Aguilar, una sola etiqueta con la dirección de casa', aguilar,
  [['Familia de Marina y Pablo Aguilar Ponce', 'Calle Mayor 4', '14900 Lucena', 'Córdoba']]);
const vera = sobres.filter((x) => /Vera/.test(x[0]));
await comprobar('4. la familia sin dirección sale con el aviso «Sin dirección» y se cuenta en el pie', pagina.evaluate(() => [
  document.querySelectorAll('.et-sin-direccion .et-aviso').length, /familia sin dirección/.test(document.querySelector('.et-pie').textContent)]), [1, true]);
await comprobar('4. y solo lleva el nombre', vera, [['Familia de Vera Gallardo Reyes']]);
await comprobar('4. una menos que personas (los hermanos se unen)', pagina.evaluate((a) => {
  const n = parseInt(a, 10); return document.querySelectorAll('.et-hoja .et-casilla:not(.et-libre):not(.et-gastada)').length === n - 1; }, alumnos), true);

console.log('--- 5. copias ---');
await poner('et-diseno', 'alumno');
await pagina.fill('#et-copias', '3');
await pagina.waitForTimeout(300);
const n5 = await pagina.evaluate(() => parseInt(document.getElementById('et-resumen').textContent, 10));
const c5 = (await textos()).filter((x) => x.length);
await comprobar('5. cada persona sale tres veces seguidas y la cuenta lo dice', [c5[0][0] === c5[1][0] && c5[1][0] === c5[2][0] && c5[3][0] !== c5[2][0],
  (await pagina.locator('#et-resumen').textContent()).replace(/^\d+ personas/, 'N personas').indexOf('N personas · ' + (n5 * 3) + ' etiquetas')], [true, 0]);
await pagina.fill('#et-copias', '1');

console.log('--- 6. nuevo modelo 2×2 ---');
await pagina.click('#et-modelo-nuevo');
await pagina.fill('#em-nombre', 'Cuatro');
await pagina.fill('#em-filas', '2');
await pagina.fill('#em-columnas', '2');
await comprobar('6. dice cuánto mide cada etiqueta', pagina.locator('#em-medida').textContent(), 'Cada etiqueta mide 105 × 148,5 mm');
await pagina.click('#em-guardar');
await pagina.waitForSelector('#et-modelo');
await pagina.waitForTimeout(300);
await comprobar('6. el modelo propio queda elegido y cada etiqueta mide un cuarto del A4', pagina.evaluate(() => {
  const m = document.getElementById('et-modelo'); const txt = m.options[m.selectedIndex].textContent;
  return [txt, document.querySelectorAll('.et-hoja[data-hoja="0"] .et-casilla').length, document.getElementById('et-medida-modelo').textContent];
}), ['Cuatro · 2 × 2 (propio)', 4, '2 × 2 · 105 × 148,5 mm · A4']);
await comprobar('6. guardado en _GESTOR/etiquetas.json', pagina.evaluate(async () => (await Carpetas.leerJson(App.E.gestor, 'etiquetas.json')).modelos.map((m) => [m.nombre, m.filas, m.columnas])), [['Cuatro', 2, 2]]);

console.log('--- 7. diseño propio ---');
await pagina.click('#et-diseno-nuevo');
await pagina.fill('#ed-nombre', 'Examen');
await pagina.selectOption('.et-renglon[data-i="0"] [data-r="dato"]', 'apellidosNombre');
await pagina.check('.et-renglon[data-i="0"] [data-r="negrita"]');
await pagina.click('#ed-mas');
await pagina.selectOption('.et-renglon[data-i="1"] [data-r="dato"]', 'texto');
await pagina.fill('.et-renglon[data-i="1"] [data-r="texto"]', 'Examen');
await comprobar('7. mientras se edita, la vista previa ya lo enseña', pagina.evaluate(() => {
  const c = document.querySelector('.et-hoja[data-hoja="0"] .et-casilla:not(.et-libre)'); return Array.prototype.map.call(c.querySelectorAll('.et-linea'), (l) => l.textContent); }),
  ['Aguilar Ponce, Marina', 'Examen']);
await pagina.click('#ed-guardar');
await pagina.waitForSelector('#et-diseno');
await pagina.waitForTimeout(300);
await comprobar('7. guardado: dos renglones, el primero en negrita', pagina.evaluate(async () => {
  const d = (await Carpetas.leerJson(App.E.gestor, 'etiquetas.json')).disenos[0]; return [d.nombre, d.renglones.map((r) => [r.dato, r.texto || '', r.negrita])]; }),
  ['Examen', [['apellidosNombre', '', true], ['texto', 'Examen', false]]]);
await comprobar('7. sale en la vista previa y queda elegido', pagina.evaluate(() => {
  const s = document.getElementById('et-diseno'); const c = document.querySelector('.et-hoja[data-hoja="0"] .et-casilla:not(.et-libre)');
  return [s.options[s.selectedIndex].textContent, Array.prototype.map.call(c.querySelectorAll('.et-linea'), (l) => l.textContent + (l.style.fontWeight === '700' ? '*' : ''))]; }),
  ['Examen (propio)', ['Aguilar Ponce, Marina*', 'Examen']]);

console.log('--- 8. PDF ---');
await poner('et-modelo', 'avery-L7159');
await poner('et-diseno', 'alumno');
await pagina.waitForTimeout(300);
const cuenta8 = await pie();
const [descarga] = await Promise.all([pagina.waitForEvent('download'), pagina.click('#et-guardar-pdf')]);
const ruta = await descarga.path();
const bytes = fs.readFileSync(ruta);
const hoy = new Date();
const aammdd = String(hoy.getFullYear()).slice(2) + String(hoy.getMonth() + 1).padStart(2, '0') + String(hoy.getDate()).padStart(2, '0');
await comprobar('8. se llama «AAMMDD ETIQUETAS <diseño>.pdf»', descarga.suggestedFilename(), aammdd + ' ETIQUETAS Alumno.pdf');
const info = await pagina.evaluate(async (b64) => {
  const L = await PdfHerramientas.cargarPdfLib();
  const d = await L.PDFDocument.load(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  const s = d.getPage(0).getSize();
  return [d.getPageCount(), Math.round(s.width * 100) / 100, Math.round(s.height * 100) / 100];
}, bytes.toString('base64'));
await comprobar('8. A4 y tantas hojas como dice el pie (' + cuenta8 + ')', info, [parseInt(cuenta8, 10), 595.28, 841.89]);
await comprobar('8. el texto está en el PDF', pagina.evaluate(async (b64) => {
  const L = await PdfHerramientas.cargarPdfLib();
  const d = await L.PDFDocument.load(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  return d.getPage(0).node.Contents() ? true : false;
}, bytes.toString('base64')), true);
await comprobar('8. aviso de impresión a tamaño real', pagina.locator('.et-pie-nota').textContent(), 'En el cuadro de impresión, elige tamaño real (100 %), no «Ajustar».');

console.log('--- 10. personal ---');
await pagina.evaluate(() => App.ir('herramientas'));
await pagina.evaluate(() => { document.getElementById('bloque-etiquetas').open = true; });
await pagina.click('#etiquetas-abrir');
await esperarVista();
await pagina.click('[data-clase="personal"]');
await poner('et-diseno', 'profesor');
await poner('et-pclase', 'Todo el personal');   /* fila 450: sin criterio no hay nadie; «Todo el personal» lo pide */
await pagina.waitForTimeout(300);
const prof = (await textos()).filter((x) => x.length);
await comprobar('10. el diseño Profesor lleva apellidos, nombre y departamento (o puesto)', prof.map((x) => x.join(' | ')).sort(),
  ['Cabello Ruiz, Esperanza | Inglés', 'Navas Gil, Ernesto | Mantenimiento', 'Otero Campos, Marta | Matemáticas', 'Pardo Gil, Sofía | Limpieza', 'Reyes Palma, Fernando | Lengua', 'Ruiz Gómez, Ana | Auxiliar administrativa', 'Uceda Molina, Patricia | Jefatura de Estudios', 'Vidal Cano, Ramón | Ordenanza']);
await poner('et-pdepto', 'Matemáticas');
await comprobar('10. el filtro por departamento', pagina.locator('#et-resumen').textContent(), '1 persona · 1 etiqueta');

console.log('--- 11. tutores legales (fila 721) ---');
const abrirEtiquetas = async () => {
  await pagina.evaluate(() => App.ir('herramientas'));
  await pagina.evaluate(() => { document.getElementById('bloque-etiquetas').open = true; });
  await pagina.click('#etiquetas-abrir');
  await esperarVista();
};
await abrirEtiquetas();
await comprobar('11. «A quién» tiene tres pestañas, en este orden', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.et-pestana'), (b) => b.textContent)), ['Alumnado', 'Tutores legales', 'Personal']);
await pagina.click('[data-clase="alumnado"]');
await pagina.evaluate(() => { document.querySelector('.et-pegar').open = true; });
await pagina.fill('#et-pegado', 'Aguilar Ponce, Marina\nAguilar Ponce, Pablo\nGallardo Reyes, Vera\nKlein Soto, Ana');
await pagina.click('#et-pegar-usar');
await pagina.waitForTimeout(300);
const resumenAlumnado = await pagina.locator('#et-resumen').textContent();
await pagina.click('[data-clase="tutores"]');
await pagina.waitForTimeout(300);
await comprobar('11. la selección es la misma al pasar de «Alumnado» a «Tutores legales»', pagina.locator('#et-resumen').textContent(), resumenAlumnado.replace(/ · \d+ etiquetas?$/, '') + ' · 3 etiquetas');
await pagina.asegurar('#et-diseno');
await comprobar('11. solo hay diseños para tutores, y el elegido es «Tutores»', pagina.evaluate(() => {
  const s = document.getElementById('et-diseno'); return [s.value, Array.prototype.map.call(s.options, (o) => o.textContent)]; }), ['tutores', ['Tutores']]);
await comprobar('11. la casilla dice «Copias por familia»', pagina.evaluate(() => document.querySelector('label[class="etiqueta"] #et-copias').parentElement.textContent.trim()), 'Copias por familia');
const tut = (await textos()).filter((x) => x.length);
await comprobar('11. los hermanos Aguilar, una sola etiqueta con sus dos tutores una sola vez, «Tutores de» y la dirección de casa',
  tut.filter((x) => /Ponce Duarte/.test(x[0])),
  [['Rocío Ponce Duarte y Joaquín Aguilar Reyes', 'Tutores de Marina y Pablo Aguilar Ponce', 'Calle Mayor 4', '14900 Lucena', 'Córdoba']]);
await comprobar('11. con un solo tutor, «Tutor de…»', tut.filter((x) => /^Tutor de /.test(x[1] || '')).map((x) => x.slice(0, 2)), [['Elena Soto Mora', 'Tutor de Ana Klein Soto']]);
await comprobar('11. sin tutores sale igual, con el aviso ámbar y la cuenta en el pie', pagina.evaluate(() => [
  Array.prototype.map.call(document.querySelectorAll('.et-casilla:has(.et-aviso-tutores) .et-linea'), (l) => l.textContent),
  document.querySelectorAll('.et-aviso-tutores').length, document.querySelector('.et-aviso-tutores').textContent, /1 familia sin tutores/.test(document.querySelector('.et-pie').textContent)]),
  [['Tutores de Vera Gallardo Reyes'], 1, 'Sin tutores', true]);
await pagina.fill('#et-copias', '2');
await pagina.waitForTimeout(300);
const rep = (await textos()).filter((x) => x.length);
await comprobar('11. dos copias por familia, seguidas', [rep.length, JSON.stringify(rep[0]) === JSON.stringify(rep[1]), JSON.stringify(rep[1]) !== JSON.stringify(rep[2])], [6, true, true]);
await pagina.fill('#et-copias', '1');
await pagina.waitForTimeout(200);
await pagina.click('#et-diseno-nuevo');
await pagina.fill('#ed-nombre', 'Cartas a las familias');
await comprobar('11. un diseño nuevo desde esta pestaña vale para «Tutores legales», una por familia', pagina.evaluate(() => [
  document.getElementById('ed-para').value, document.getElementById('ed-familia').checked, document.getElementById('ed-familia').disabled]), ['tutores', true, true]);
await comprobar('11. y ofrece los datos de los tutores', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.et-renglon[data-i="0"] [data-r="dato"] option'), (o) => o.value).filter((v) => /^tutores/.test(v))), ['tutoresNombres', 'tutoresDe']);
await pagina.selectOption('.et-renglon[data-i="0"] [data-r="dato"]', 'tutoresNombres');
await pagina.click('#ed-guardar');
await pagina.waitForSelector('#et-diseno');
await pagina.waitForTimeout(300);
await pagina.asegurar('#et-diseno');
await comprobar('11. el diseño para tutores sale en esta pestaña', pagina.evaluate(() => Array.prototype.map.call(document.getElementById('et-diseno').options, (o) => o.textContent)), ['Tutores', 'Cartas a las familias (propio)']);
await pagina.click('[data-clase="alumnado"]');
await pagina.waitForTimeout(300);
await pagina.asegurar('#et-diseno');
await comprobar('11. en «Alumnado» siguen los de antes y no sale el de tutores', pagina.evaluate(() => Array.prototype.map.call(document.getElementById('et-diseno').options, (o) => o.textContent)), ['Sobre', 'Alumno', 'Examen (propio)']);
await comprobar('11. la selección sigue al volver a «Alumnado»', pagina.locator('#et-resumen').textContent(), resumenAlumnado);
await pagina.click('[data-clase="tutores"]');
await pagina.waitForTimeout(600);
await abrirEtiquetas();
await comprobar('11. al dejar la pantalla y volver, sigue en «Tutores legales» y con lo elegido', pagina.evaluate(() => [
  document.querySelector('.et-pestana.et-activa').textContent, document.getElementById('et-resumen').textContent]), ['Tutores legales', resumenAlumnado.replace(/ · \d+ etiquetas?$/, '') + ' · 3 etiquetas']);
const cuentaTut = await pie();
const [descargaTut] = await Promise.all([pagina.waitForEvent('download'), pagina.click('#et-guardar-pdf')]);
const infoTut = await pagina.evaluate(async (b64) => {
  const L = await PdfHerramientas.cargarPdfLib();
  return (await L.PDFDocument.load(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)))).getPageCount();
}, fs.readFileSync(await descargaTut.path()).toString('base64'));
await comprobar('11. el PDF tiene las hojas que dice el pie (' + cuentaTut + ')', infoTut, parseInt(cuentaTut, 10));

console.log('--- 12. un solo tutor (fila 870) ---');
await abrirEtiquetas();
await pagina.click('[data-clase="tutores"]');
await pagina.click('#et-empezar');
await pagina.asegurar('#et-diseno');
await pagina.selectOption('#et-diseno', 'tutores');   /* sección 11 dejó recordado su diseño propio */
await pagina.waitForTimeout(300);
const buscarTutor = async (texto) => {
  await pagina.fill('#et-buscar-persona', texto);
  await pagina.waitForSelector('.et-buscar-persona .csg-lista li[data-i]');
};
const sugerencias = () => pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.et-buscar-persona .csg-lista li[data-i]'), (l) => l.textContent.replace(/\s+/g, ' ').trim()));
await buscarTutor('Ponce Duarte');
await comprobar('12. el buscador encuentra a la tutora por su nombre y dice de quién es', await sugerencias(), ['Rocío Ponce Duarte tutor de Marina y Pablo Aguilar Ponce']);
await pagina.press('#et-buscar-persona', 'Enter');
await pagina.waitForTimeout(300);
await comprobar('12. sale su etiqueta con su nombre solo, «Tutor de …» y la dirección de casa', (await textos()).filter((x) => x.length),
  [['Rocío Ponce Duarte', 'Tutor de Marina y Pablo Aguilar Ponce', 'Calle Mayor 4', '14900 Lucena', 'Córdoba']]);
await comprobar('12. en la lista con casillas es una línea más', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#et-lista .cc-lista li'), (l) => l.textContent.replace(/\s+/g, ' ').trim())),
  ['Rocío Ponce Duarte · tutor de Marina y Pablo Aguilar Ponce añadida ✕']);
await comprobar('12. la cuenta', [await pagina.locator('#et-resumen').textContent(), await pie()], ['1 persona · 1 etiqueta', '1 hoja · 1 etiqueta']);
await buscarTutor('Ponce Duarte');
await pagina.press('#et-buscar-persona', 'Enter');
await comprobar('12. elegirlo otra vez dice que ya está', pagina.locator('#et-buscar-aviso').textContent(), 'Ya está en la lista.');
await buscarTutor('Aguilar Ponce, Marina');
await comprobar('12. al buscar a la hija sale ella, con su unidad', (await sugerencias()).filter((x) => /^Aguilar Ponce, Marina/.test(x)).length, 1);
await pagina.press('#et-buscar-persona', 'Enter');
await pagina.waitForTimeout(300);
await comprobar('12. con la hija y su tutora salen dos etiquetas: la de la familia y la de ella sola', (await textos()).filter((x) => x.length).map((x) => x[0] + ' | ' + x[1]),
  ['Rocío Ponce Duarte y Joaquín Aguilar Reyes | Tutores de Marina Aguilar Ponce', 'Rocío Ponce Duarte | Tutor de Marina y Pablo Aguilar Ponce']);
await pagina.click('[data-clase="alumnado"]');
await pagina.waitForTimeout(300);
await comprobar('12. en «Alumnado» no está ni en la lista ni en la hoja', pagina.evaluate(() => [
  /Rocío/.test(document.getElementById('et-lista').textContent), /Rocío/.test(document.querySelector('.et-vista').textContent), document.getElementById('et-resumen').textContent]),
  [false, false, '1 persona · 1 etiqueta']);
await pagina.click('[data-clase="tutores"]');
await pagina.waitForTimeout(300);
await abrirEtiquetas();
await comprobar('12. al dejar la pantalla y volver, el tutor sigue elegido', [await pagina.locator('.et-pestana.et-activa').textContent(), (await textos()).filter((x) => x.length).length], ['Tutores legales', 2]);
await pagina.evaluate(() => { document.querySelector('#et-lista [data-cc-clave^="t:"]').click(); });
await pagina.waitForTimeout(300);
await comprobar('12. al desmarcarlo en la lista, su etiqueta desaparece', (await textos()).filter((x) => x.length).length, 1);
await pagina.evaluate(() => { document.querySelector('#et-lista [data-cc-clave^="t:"]').click(); });
await pagina.waitForTimeout(300);
await comprobar('12. al volver a marcarlo, vuelve', (await textos()).filter((x) => x.length).length, 2);
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await comprobar('12. «Empezar de cero» lo quita', [await pagina.locator('#et-resumen').textContent(), (await textos()).filter((x) => x.length).length], ['0 personas · 0 etiquetas', 0]);
await abrirEtiquetas();
await comprobar('12. y no vuelve al dejar la pantalla y regresar', (await textos()).filter((x) => x.length).length, 0);
await buscarTutor('Ponce Duarte');
await pagina.press('#et-buscar-persona', 'Enter');
await pagina.waitForTimeout(300);
await pagina.click('#et-lista [data-cc-quitar]');
await pagina.waitForTimeout(300);
await comprobar('12. con su ✕ de la lista se quita del todo', (await textos()).filter((x) => x.length).length, 0);
await pagina.click('[data-clase="alumnado"]');
await pagina.click('#et-empezar');
await pagina.fill('#et-buscar-persona', 'Ponce Duarte');
await pagina.waitForSelector('.et-buscar-persona .csg-lista li');
await comprobar('12. en «Alumnado» el buscador no ofrece tutores', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.et-buscar-persona .csg-lista li'), (l) => l.textContent.trim())), ['Nada coincide.']);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
