/* Fila 1046 (docs/1046-LEER-EL-INFORME-DE-ABSENTISMO.md): leer el informe de absentismo y añadir a sus alumnos.
   Chromium real, con ?demo=1&auto=1&absentismo=1 (informe inventado en la carpeta del asunto y en «Por clasificar»).
   1. Lo puro: un nombre partido en dos renglones, una unidad que sigue en otra página sin repetirse, una suma que no
      cuadra, hueco que no es 0, texto vertical fuera; el cruce (varios, no está, ya no está, otra unidad).
   2. Guardar el informe abre la ventana con sus filas; marcados, en amarillo, buscar y elegir.
   3. «Añadir al asunto los N», la tarea hecha y «Ya está» al reabrir; cerrar sin pulsar no añade.
   4. Cambiando los meses cambia lo marcado; un PDF que no es el informe da el aviso con «Pegar una lista».
   5. El paquete pone al día el «Cómo se hace». */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&absentismo=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.AbsentismoInforme, null, { timeout: 90000 });

/* Espera a una condición asíncrona (`waitForFunction` no espera a una promesa). */
async function hasta(fn, arg, ms = 40000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}
await hasta(async () => {
  const a = App.E.listaAbiertos.find((x) => x.ficha && x.ficha.tipo === 'ALUMNADO ABSENTISTA');
  return !!a && (await Carpetas.ficheros(a.handle)).some((f) => /Seneca\.pdf$/.test(f.nombre));
}, null, 90000);

console.log('--- 1. lo puro ---');
await comprobar('1. nombre partido, unidad que sigue, suma que no cuadra, hueco que no es 0', pagina.evaluate(() => {
  const t = (str, x, y, pagina = 1, horizontal = true) => ({ str, x, y, ancho: str.length * 4, pagina, horizontal });
  const cab = (y, p) => ['Septiembre', 'Octubre', 'Noviembre', 'Diciembre', 'Enero', 'Total'].map((m, i) => t(m, 230 + i * 55 - m.length * 2, y, p));
  const num = (v, col, lado, y, p) => t(String(v), 230 + col * 55 + lado * 12 - 2, y, p);
  const r = AbsentismoInformeLeer.leer([
    t('AÑO ACADÉMICO 2026/2027', 30, 20), t('MARGEN', 10, 100, 1, false), t('Unidad: 1º ESO A', 30, 40), ...cab(60, 1),
    t('Apellido Muy Largo,', 30, 90), t('Nombre Segundo', 30, 101), num(2, 1, -1, 101, 1), num(7, 1, 1, 101, 1), num(2, 5, -1, 101, 1), num(7, 5, 1, 101, 1),
    ...cab(20, 2), t('Solo , Uno', 30, 50, 2), num(1, 0, -1, 50, 2), num(3, 5, -1, 50, 2)]);
  return [r.curso, r.alumnos.map((a) => [a.nombre, a.unidad, a.meses, a.total, a.cuadra])];
}), [2026, [['Apellido Muy Largo, Nombre Segundo', '1º ESO A', { octubre: { dias: 2, modulos: 7 } }, { dias: 2, modulos: 7 }, true],
  ['Solo, Uno', '1º ESO A', { septiembre: { dias: 1 } }, { dias: 3 }, false]]]);
await comprobar('1. «1º ESO A» es «1º A»', pagina.evaluate(() => [AbsentismoInformeLeer.claveUnidad('1º ESO A'), AbsentismoInformeLeer.claveUnidad('1º A')]), ['1a', '1a']);

console.log('--- 2. guardar el informe abre la ventana ---');
const asunto = await pagina.evaluate(() => App.E.listaAbiertos.find((a) => a.ficha && a.ficha.tipo === 'ALUMNADO ABSENTISTA').nombre);
const relacionados = () => pagina.evaluate((n) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).length, asunto);
await pagina.evaluate((n) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  Documentos.abrir(a, { ponerNombre: 'informe de absentismo de Seneca.pdf' }); }, asunto);
await pagina.waitForSelector('#doc-guardar');
await pagina.selectOption('#doc-tipo', 'INFORME ABSENTISMO');
await pagina.click('#doc-guardar');
await pagina.waitForSelector('.abs-fila', { timeout: 30000 });
const filas = () => pagina.evaluate(() => Array.from(document.querySelectorAll('.abs-fila')).map((tr) => [
  tr.querySelector('.abs-nombre').firstChild.textContent.trim(), tr.querySelector('.abs-marca').checked,
  tr.classList.contains('abs-duda'), !!tr.querySelector('.abs-etq')]));
await comprobar('2. una fila por alumno: marcados, sin marcar y en amarillo', filas(), [
  ['Nieto Salas, Hugo', true, false, false], ['Ruiz Moreno, Elena', true, false, false], ['Benali, Yasmina', true, false, false],
  ['Vega Lozano, Paula', true, false, false], ['Castillo Pardo, Mario', false, false, false], ['Nieto Salas, Hugo', false, false, false],
  ['Fernández de Córdoba Villanueva, María de los Ángeles', true, false, false], ['Soto Gil, Ana', false, true, false],
  ['Prieto Vidal, Noa', false, true, false], ['Lorente Casas, Álvaro', false, true, false]]);
await comprobar('2. otra unidad: se ven las dos', pagina.evaluate(() => /Informe: 1º ESO C\s*Centro: 1º B/.test(document.querySelectorAll('.abs-fila')[3].children[2].textContent)), true);
await comprobar('2. el que ya no está no se puede marcar', pagina.evaluate(() => document.querySelectorAll('.abs-marca')[8].disabled), true);
await comprobar('2. las columnas: el mes del oficio y el total', pagina.evaluate(() => document.querySelectorAll('.abs-tabla th').length), 5);
await comprobar('2. sin avisos arriba', pagina.evaluate(() => Array.from(document.querySelectorAll('.abs-aviso')).map((e) => e.textContent)), []);
await comprobar('2. el botón dice cuántos', pagina.textContent('.abs-anadir'), 'Añadir al asunto los 5');
await pagina.click('.abs-cerrar');
await comprobar('3. cerrar sin pulsar no añade a nadie', relacionados(), 0);

console.log('--- 3. añadir ---');
await pagina.evaluate(() => { const b = document.getElementById('cuadro-aceptar'); if (b && !document.getElementById('capa').classList.contains('oculto')) b.click(); });
await pagina.waitForSelector('#capa', { state: 'hidden' });
await pagina.evaluate((n) => App.abrirFicha(App.E.listaAbiertos.find((a) => a.nombre === n), 'abierto'), asunto);
await pagina.click('.abs-abrir');
await pagina.waitForSelector('.abs-fila');
await pagina.click('.abs-fila:nth-child(8) .abs-candidata >> nth=1');
await pagina.fill('.abs-fila:nth-child(10) .csg-entrada', 'Castillo Pardo');
await pagina.click('.abs-fila:nth-child(10) .csg-lista li >> nth=0');
await comprobar('3. al elegir y buscar, sube la cuenta (el buscado es Mario, una vez)', pagina.textContent('.abs-anadir'), 'Añadir al asunto los 7');
await pagina.click('.abs-anadir');
await hasta((n) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).length === 7, asunto);
await comprobar('3. quedan siete en el asunto', relacionados(), 7);
await hasta(async (n) => {
  const h = (await Hitos.hitosDe(n)); const lista = Array.isArray(h) ? h : h.hitos;
  return Hitos.guionDe(App.E.listaAbiertos.find((a) => a.nombre === n), lista[0]).some((g) => g.texto === 'Señalar al alumnado del informe' && g.hecho);
}, asunto);
console.log('bien   3. la tarea queda hecha');
await pagina.waitForSelector('.abs-abrir');
await pagina.click('.abs-abrir');
await pagina.waitForSelector('.abs-fila');
await comprobar('3. al reabrir, los añadidos dicen «Ya está»', filas().then((f) => f.filter((x) => x[3]).length), 7);
await pagina.click('.abs-cerrar');

console.log('--- 4. otros meses y otro PDF ---');
await comprobar('4. con otro mes en el asunto, cambia lo marcado', pagina.evaluate(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const original = AbsentismoMeses.delAsunto(a)[0];
  const otro = Demo.absentismoInforme.meses();
  const nombres = ['septiembre', 'octubre', 'noviembre', 'diciembre', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio'];
  const l = await AbsentismoInforme.leerFichero(a, (await AbsentismoInforme.ultimoInforme(a)).nombre);
  return [!!original, l.alumnos.filter((x) => AbsentismoInformeLeer.faltasEn(x, [nombres[otro.mes]])).length,
    l.alumnos.filter((x) => AbsentismoInformeLeer.faltasEn(x, [nombres[otro.otro]])).length];
}, asunto), [true, 8, 3]);
await pagina.evaluate((n) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); AbsentismoInforme.abrir(a, 'justificante.pdf'); }, asunto);
await pagina.waitForSelector('.abs-pegar');
await comprobar('4. un PDF que no es el informe: aviso y «Pegar una lista»', pagina.textContent('.abs-cuerpo'),
  'No he podido leer los alumnos de este informe. Puedes añadirlos con «Pegar una lista».');
await pagina.click('.abs-pegar');
await pagina.waitForSelector('#lp-texto');
console.log('bien   4. «Pegar una lista» se abre');

console.log('--- 5. la guía ---');
await comprobar('5. el «Cómo se hace» de la tarea habla de «Alumnos del informe»', pagina.evaluate(() => {
  const l = GuiasDelCentro.pasosDe('ALUMNADO ABSENTISTA').find((p) => p.listaDeTareas);
  return /Alumnos del informe/.test(l.guion.find((g) => g.texto === 'Señalar al alumnado del informe').comoSeHace);
}), true);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
