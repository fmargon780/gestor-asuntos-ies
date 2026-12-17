/* Fila 1006 (docs/1006-FICHA-A-MANO-CON-CESE.md): la ficha del personal hecha a mano dice que lo es y puede llevar fecha de cese.
   Chromium real, con la copia de pruebas (?demo=1&auto=1: `personal.csv` con «Mora Cuesta, Jacinto» (cese pasado), «Pardo Gil, Sofía»
   (cese por llegar), «Navas Gil, Ernesto» (sin cese) y «Ruiz Gómez, Ana», repetida con la de Séneca). Todo inventado.

   1. Los datos: cese pasado fuera, cese futuro o vacío dentro, la repetida con Séneca ya no se esconde pero no cuenta ni sale en las etiquetas.
   2. La cabecera: «Dada de alta a mano», «Repetida con Séneca» y «Ya no está en el centro desde el …»; la de Séneca no dice «a mano».
   3. «Cambiar los datos» tiene «Fecha de cese» (el alta nueva no); pasada, deja de estar en el centro; por llegar o vacía, sigue.
   4. Borrar quita la ficha del documento que se pasa y no la otra del mismo nombre. */
import { chromium } from 'playwright';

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
const pagina = await navegador.newPage({ viewport: { width: 1400, height: 900 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.Datos && Datos.soloRepetida, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

const fechaEn = (dias) => { const d = new Date(); d.setDate(d.getDate() + dias); return d; };
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const esp = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();

const datos = () => pagina.evaluate(async () => {
  Datos.olvidar();
  const f = await Datos.cargar(App.E.datos, 'PERSONAL');
  return { enElCentro: f.enElCentro, personas: f.lista.map((p) => [p.nombre, p.documento, p.deSeneca, p.enElCentro, !!p.repetidaConSeneca, p.fechaCese || '']) };
});
const de = (d, nombre, documento) => d.personas.filter((p) => p[0] === nombre && (!documento || p[1] === documento))[0];

console.log('--- 1. los datos ---');
let d = await datos();
await comprobar('1a. cese pasado: no está en el centro', de(d, 'Mora Cuesta, Jacinto')[3], false);
await comprobar('1b. cese por llegar: sigue en el centro', de(d, 'Pardo Gil, Sofía')[3], true);
await comprobar('1c. sin cese: en el centro, y es de alta a mano', [de(d, 'Navas Gil, Ernesto')[3], de(d, 'Navas Gil, Ernesto')[2]], [true, false]);
await comprobar('1d. la repetida con Séneca sale en la lista, marcada, y no cuenta',
  [de(d, 'Ruiz Gómez, Ana', '99887766Q')[4], de(d, 'Ruiz Gómez, Ana', '99887766Q')[3]], [true, false]);
await comprobar('1e. la de Séneca sale igual que antes, en el centro', [de(d, 'Ruiz Gómez, Ana', '88776655P')[4], de(d, 'Ruiz Gómez, Ana', '88776655P')[3]], [false, true]);
await comprobar('1f. el contador solo cuenta a quien está en el centro de verdad', d.enElCentro,
  d.personas.filter((p) => p[3]).length);

console.log('--- 2. la cabecera ---');
await pagina.evaluate(() => { document.getElementById('filtro-personas').value = 'PERSONAL'; App.ir('personas'); App.pintarPersonas(); });
await pagina.waitForSelector('#pantalla-personas:not(.oculto)');
await pagina.waitForTimeout(400);
async function cabecera(nombre, texto) {
  const fila = pagina.locator('#lista-personas .resultado').filter({ hasText: nombre }).filter(texto ? { hasText: texto } : {}).first();
  await fila.click();
  await pagina.waitForSelector('.fp-cabecera .vt-nombre');
  await pagina.waitForFunction((n) => document.querySelector('.fp-cabecera .vt-nombre').textContent.indexOf(n) !== -1, nombre);
  return pagina.locator('.fp-cabecera .vt-sub').textContent();
}
await comprobar('2a. la hecha a mano sin cese dice «En el centro» y «Dada de alta a mano»',
  (await cabecera('Navas Gil, Ernesto')).replace(/\s+/g, ' ').trim(), 'Mantenimiento · En el centro · Dada de alta a mano');
await comprobar('2b. la de Séneca no dice «a mano»', (await cabecera('Otero Campos, Marta')).indexOf('a mano') === -1, true);
await comprobar('2c. con el cese pasado dice desde cuándo no está',
  (await cabecera('Mora Cuesta, Jacinto')).indexOf('Ya no está en el centro desde el ' + esp(fechaEn(-40))) !== -1, true);
const filasRuiz = await pagina.locator('#lista-personas .resultado').filter({ hasText: 'Ruiz Gómez, Ana' }).count();
await comprobar('2d. en la lista salen las dos «Ruiz Gómez, Ana»', filasRuiz, 2);
await comprobar('2e. la repetida dice «Dada de alta a mano · Repetida con Séneca» y no «Ya no está»',
  (await cabecera('Ruiz Gómez, Ana', 'Repetida')).replace(/\s+/g, ' ').trim(), 'Administrativa · Dada de alta a mano · Repetida con Séneca');

console.log('--- 3. la casilla «Fecha de cese» ---');
await comprobar('3a. el alta nueva no la pide',
  pagina.evaluate(() => App.GANCHOS_TERCERO.PERSONAL.html('Fecha de cese', {}, { propio: '' })), '');
await cabecera('Navas Gil, Ernesto');
await pagina.click('#cambiar-tercero');
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3b. «Cambiar los datos» tiene «Fecha de cese» con calendario',
  pagina.evaluate(() => { const i = document.getElementById('alta-fecha-cese'); return i ? [i.type, i.value] : null; }), ['date', '']);
await pagina.fill('#alta-fecha-cese', iso(fechaEn(-3)));
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => { const s = document.querySelector('.fp-cabecera .vt-sub'); return s && /Ya no está en el centro desde el/.test(s.textContent); }, null, { timeout: 15000 });
await comprobar('3c. con la fecha pasada la cabecera dice «Ya no está en el centro desde el …»',
  (await pagina.locator('.fp-cabecera .vt-sub').textContent()).indexOf('desde el ' + esp(fechaEn(-3))) !== -1, true);
d = await datos();
await comprobar('3d. ya no cuenta como personal actual y se guarda como dd/mm/aaaa', [de(d, 'Navas Gil, Ernesto')[3], de(d, 'Navas Gil, Ernesto')[5]], [false, esp(fechaEn(-3))]);
await comprobar('3e. sale al buscarla para un asunto nuevo',
  pagina.evaluate(async () => Datos.buscar((await Datos.cargar(App.E.datos, 'PERSONAL')).lista, 'Navas', 10).map((p) => p.nombre)), ['Navas Gil, Ernesto']);
await comprobar('3f. y su pie dice que ya no está',
  pagina.evaluate(async () => App.piePersona((await Datos.cargar(App.E.datos, 'PERSONAL')).lista.filter((p) => p.nombre === 'Navas Gil, Ernesto')[0]).indexOf('Ya no está en el centro') !== -1), true);

await pagina.click('#cambiar-tercero');
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3g. al volver a abrir, la casilla trae la fecha', pagina.inputValue('#alta-fecha-cese'), iso(fechaEn(-3)));
await pagina.fill('#alta-fecha-cese', iso(fechaEn(30)));
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => { const s = document.querySelector('.fp-cabecera .vt-sub'); return s && /En el centro/.test(s.textContent); }, null, { timeout: 15000 });
d = await datos();
await comprobar('3h. con la fecha por llegar sigue en el centro', de(d, 'Navas Gil, Ernesto')[3], true);

console.log('--- 4. borrar por nombre y documento ---');
await pagina.evaluate(() => Datos.guardarEnLista(App.E.datos, 'PERSONAL', 'Ruiz Gómez, Ana', { 'Nombre': 'Ruiz Gómez, Ana', 'Documento': '99887766Q', 'Puesto': 'Administrativa' }));
await pagina.evaluate(() => Datos.anadirALista(App.E.datos, 'PERSONAL', { 'Nombre': 'Ruiz Gómez, Ana', 'Documento': '11112222R', 'Puesto': 'Otra' }));
await pagina.evaluate(() => Datos.quitarDeLista(App.E.datos, 'PERSONAL', 'Ruiz Gómez, Ana', '11112222R'));
d = await datos();
await comprobar('4a. se quita la del documento que se pasa y queda la otra del mismo nombre',
  d.personas.filter((p) => p[0] === 'Ruiz Gómez, Ana').map((p) => p[1]).sort(), ['88776655P', '99887766Q']);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
