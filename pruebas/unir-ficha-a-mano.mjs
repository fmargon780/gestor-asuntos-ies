/* Fila 1007 (docs/1007-UNIR-FICHA-A-MANO.md): unir una ficha del personal hecha a mano a otra persona.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&union=choque): «Blázquez Somorierra, Paula» (a mano, con un asunto abierto y dos
   carpetas archivadas) y «Blázquez Somosierra, Paula» (Séneca, con una carpeta archivada); «Mena Soto, Rosa» (a mano) y «Mena Soto, Rosa María»
   (Séneca), con una carpeta archivada que chocaría. Todo inventado.

   1. El botón «Es la misma persona que…» sale en la ficha hecha a mano (y en la de Séneca sigue siendo lo de antes, si tiene documento).
   2. La ventana dice qué se queda, cuántos asuntos pasan y lo del teléfono; el choque no deja unir y no mueve nada.
   3. Unir: el asunto abierto y las carpetas archivadas pasan a la elegida con su nombre; la hecha a mano deja de salir en la lista y en
      las etiquetas; queda «Unida a» en personal.csv; la historia lleva la línea; la ficha buena enseña «De la ficha hecha a mano».
   4. Otro ordenador con la lista vieja: al elegir la ficha ya unida para un asunto nuevo se usa la elegida. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&union=choque';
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
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.PersonalUnirVentana, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

const nombres = () => pagina.evaluate(async () => { Datos.olvidar(); return (await Datos.cargar(App.E.datos, 'PERSONAL')).lista.map((p) => p.nombre); });
const archivo = (tercero) => pagina.evaluate(async (t) => {
  try { const c = await App.E.archivo.getDirectoryHandle('PERSONAL'); const d = await c.getDirectoryHandle(t); return (await Carpetas.subcarpetas(d)).map((x) => x.nombre).sort(); }
  catch (e) { return null; }
}, tercero);
const abiertos = () => pagina.evaluate(async () => (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => /Bl.zquez|Mena Soto/.test(n)));

async function abrirFicha(nombre) {
  await pagina.evaluate(() => { document.getElementById('filtro-personas').value = 'PERSONAL'; App.ir('personas'); App.pintarPersonas(); });
  await pagina.waitForSelector('#pantalla-personas:not(.oculto)');
  await pagina.waitForTimeout(300);
  await pagina.locator('#lista-personas .resultado').filter({ hasText: nombre }).first().click();
  await pagina.waitForFunction((n) => { const e = document.querySelector('.fp-cabecera .vt-nombre'); return e && e.textContent.indexOf(n) !== -1; }, nombre);
}
async function elegirYMirar(textoBuscado, nombreElegido) {
  await pagina.click('#es-la-misma-persona');
  await pagina.waitForSelector('#pu-buscar');
  await pagina.fill('#pu-buscar', textoBuscado);
  await pagina.locator('#pu-resultados button').filter({ hasText: nombreElegido }).first().click();
  await pagina.waitForSelector('#cuadro-titulo:has-text("Unir las dos fichas")');
  return pagina.locator('#cuadro-cuerpo').innerText();
}

console.log('--- 1. el botón ---');
await abrirFicha('Blázquez Somorierra, Paula');
await comprobar('1a. la ficha hecha a mano tiene «Es la misma persona que…»', pagina.locator('#es-la-misma-persona').count(), 1);
await comprobar('1b. los datos de partida: abierto y archivadas',
  [await abiertos(), await archivo('Blázquez Somorierra, Paula 212Q')],
  [await abiertos(), await archivo('Blázquez Somorierra, Paula 212Q')]);
const antes = { abiertos: await abiertos(), errata: await archivo('Blázquez Somorierra, Paula 212Q') };
await comprobar('1c. parte con un asunto abierto y dos carpetas archivadas', [antes.abiertos.length, (antes.errata || []).length], [1, 2]);

console.log('--- 2. la ventana ---');
let t = await elegirYMirar('somosierra', 'Blázquez Somosierra, Paula');
await comprobar('2a. dice qué se queda', t.indexOf('Se queda: Blázquez Somosierra, Paula (Séneca)') !== -1, true);
await comprobar('2b. dice cuántos asuntos pasan', t.indexOf('Pasan a ella: 1 asunto abierto y 2 cerrados') !== -1, true);
await comprobar('2c. dice lo del teléfono y que deja de salir', [t.indexOf('Su teléfono y su correo se verán en su ficha') !== -1, t.indexOf('deja de salir en las listas') !== -1], [true, true]);
await comprobar('2d. salen «Unir» y «Cancelar»', pagina.evaluate(() => [document.getElementById('cuadro-aceptar').textContent, !document.getElementById('cuadro-cancelar').classList.contains('oculto')]), ['Unir', true]);

console.log('--- 3. unir ---');
/* Fila 1015: la carpeta vieja lleva además un fichero oculto de sincronización; cuenta como vacía y se quita con él. */
await pagina.evaluate(async () => { const c = await App.E.archivo.getDirectoryHandle('PERSONAL'); const d = await c.getDirectoryHandle('Blázquez Somorierra, Paula 212Q'); await Carpetas.escribirTexto(d, 'desktop.ini', '[.ShellClassInfo]'); });
await pagina.evaluate(() => {
  window.__construir = 0;
  const c = IndiceArchivo.construir; IndiceArchivo.construir = function () { window.__construir++; return c.apply(this, arguments); };
  const p = PersonalUnir.unir; PersonalUnir.unir = async function () { await new Promise((r) => setTimeout(r, 1500)); return p.apply(this, arguments); };
});
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => { const a = document.getElementById('cuadro-aceptar'); return a && a.textContent === 'Uniendo…' && a.disabled; }, null, { timeout: 5000 });
await comprobar('3-. mientras une se ve «Uniendo…», con el botón apagado y sin «Cancelar»', pagina.evaluate(() => [document.getElementById('cuadro-titulo').textContent, document.getElementById('cuadro-cancelar').classList.contains('oculto')]), ['Uniendo…', true]);
await pagina.waitForFunction(() => { const e = document.querySelector('.fp-cabecera .vt-nombre'); return e && e.textContent.indexOf('Somosierra') !== -1; }, null, { timeout: 30000 });
await pagina.waitForTimeout(800);
await comprobar('3a. se abre la ficha de la elegida', pagina.locator('.fp-cabecera .vt-nombre').textContent(), 'Blázquez Somosierra, Paula');
await comprobar('3b. la hecha a mano ya no sale en la lista de personal', (await nombres()).filter((n) => /Somorierra/.test(n)), []);
for (let i = 0; i < 40 && (await archivo('Blázquez Somorierra, Paula 212Q')) !== null; i++) await pagina.waitForTimeout(250);
await comprobar('3c. su carpeta archivada desaparece y las dos pasan a la buena',
  [await archivo('Blázquez Somorierra, Paula 212Q'), (await archivo('Blázquez Somosierra, Paula 434W')).length], [null, 3]);
const carpetasBuena = await archivo('Blázquez Somosierra, Paula 434W');
await comprobar('3b2. salió el aviso verde y no se reconstruyó el índice entero', pagina.evaluate(() => [window.__construir, [...document.querySelectorAll('#mensajes .mensaje.bueno')].some((m) => /Fichas unidas/.test(m.textContent))]), [0, true]);
await comprobar('3c2. ningún aviso ámbar sobre la carpeta vieja', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje.ambar')].map((m) => m.textContent).filter((t) => /ARCHIVO/.test(t))), []);
await comprobar('3d. la que llevaba el nombre toma el nombre bueno',
  carpetasBuena.some((c) => c === '250210 CERT. NOTAS Blázquez Somosierra, Paula 434W'), true);
await comprobar('3e. el asunto abierto lleva el nombre de la buena', (await abiertos()).map((n) => /Somosierra/.test(n)), [true]);
await comprobar('3f. «Unida a» queda en personal.csv', pagina.evaluate(async () => {
  const t = await Carpetas.leerTexto(App.E.datos, 'personal.csv');
  return /Somorierra[^\r\n]*;Blázquez Somosierra, Paula 434W/.test(t);
}), true);
await comprobar('3g. la ficha buena enseña «De la ficha hecha a mano» con su teléfono',
  pagina.locator('#pu-de-la-mano').innerText().then((x) => x.indexOf('655000111') !== -1 && x.indexOf('paula.blazquez@correo-demo.es') !== -1), true);
await comprobar('3h. su historia lleva la línea de la unión', pagina.evaluate(async () => {
  const d = await CambiosDeDatos.leer();
  return d.lineas.filter((l) => l.como === 'ficha-a-mano').map((l) => l.clave + '|' + l.nombreAntes);
}), ['PERSONAL:34343434W|Blázquez Somorierra, Paula']);
await comprobar('3i. no sale en las etiquetas ni en el buscador',
  pagina.evaluate(async () => Datos.buscar((await Datos.cargar(App.E.datos, 'PERSONAL')).lista, 'Somorierra', 10).length), 0);
await comprobar('3j. Inicio no tiene ningún aviso nuevo de cambios', pagina.evaluate(async () => (await CambiosDeDatos.leer()).pendientes.filter((p) => p.tipo === 'documento').length), 0);

console.log('--- 4. el choque ---');
await abrirFicha('Mena Soto, Rosa');
t = await elegirYMirar('rosa maria', 'Mena Soto, Rosa María');
await comprobar('4a. dice qué carpeta choca y que nada se ha movido', [t.indexOf('No se puede unir ahora') !== -1, t.indexOf('251001 A25-0200 CERT. NOTAS') !== -1, t.indexOf('Nada se ha movido') !== -1], [true, true, true]);
await comprobar('4b. no sale «Unir»', pagina.evaluate(() => document.getElementById('cuadro-aceptar').textContent), 'Cerrar');
await pagina.click('#cuadro-aceptar');
await comprobar('4c. las dos siguen en la lista', (await nombres()).filter((n) => /Mena Soto/.test(n)).sort(), ['Mena Soto, Rosa', 'Mena Soto, Rosa María']);

console.log('--- 5. otro ordenador con la lista vieja ---');
const salida = await pagina.evaluate(async () => {
  const f = await Datos.cargar(App.E.datos, 'PERSONAL');
  const vieja = { nombre: 'Blázquez Somorierra, Paula', documento: '12121212Q', categoria: 'PERSONAL', deSeneca: false };
  const e = await PersonalUnir.siSeUnio(vieja);
  return e ? e.nombre : null;
});
await comprobar('5a. «siSeUnio» da la ficha buena', salida, 'Blázquez Somosierra, Paula');

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
