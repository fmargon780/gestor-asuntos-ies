/* Fila 994 (16-dic-2026, docs/994-PLAZA-DE-CURSOS-ANTERIORES.md), con Chromium real y la copia de pruebas (?demo=1&auto=1):
   1. «Plaza para el curso» lleva un tercer botón «Un curso anterior» con una lista de los diez cursos anteriores.
   2. Elegir curso en la lista marca el botón; el aviso de edad sirve con ese curso.
   3. Sin curso en la lista no deja guardar y avisa.
   4. Alta con un curso anterior: se guarda como 22-23; «Cambiar los datos» abre marcado y guarda; uno fuera de la lista se añade.
   5. Las cuentas de la lista. */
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
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 950 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.AltaSolicitante, null, { timeout: 60000 });
await pagina.waitForTimeout(1500);

const texto = (sel) => pagina.locator(sel).first().textContent().then((t) => t.trim()).catch(() => '');
async function abrirAlta() {
  await pagina.evaluate(() => { window.__r = 'esperando'; App.altaTercero('ALUMNADO', '', (p) => { window.__r = p ? 'persona:' + p.nombre : 'nadie'; }); });
  await pagina.waitForSelector('#capa:not(.oculto) #alta-apellidos');
}
async function abrirCambio(nombre) {
  await pagina.evaluate(async (n) => {
    window.__r = 'esperando';
    const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.nombre === n)[0];
    App.cambiarDatosDelTercero(p, null).then((v) => { window.__r = v ? 'guardado' : 'null'; });
  }, nombre);
  await pagina.waitForSelector('#capa:not(.oculto) #alta-apellidos');
}
async function quedaAbierto() { await pagina.waitForTimeout(250); return pagina.locator('#capa').isVisible(); }
const campoPlaza = (nombre) => pagina.evaluate(async (n) => (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.nombre === n)[0].campos['Plaza para el curso'], nombre);
const estado = () => pagina.evaluate(() => [[...document.querySelectorAll('#alta-plaza input')].map((i) => i.checked), document.getElementById('alta-plaza-anterior-curso').value]);

console.log('--- 1. la lista ---');
await abrirAlta();
const actual = await pagina.evaluate(() => parseInt(U.cursoActual(), 10) + 2000);
const esperados = []; for (let k = 1; k <= 10; k++) esperados.push((actual - k) + '-' + (actual - k + 1));
await comprobar('1. tercer botón «Un curso anterior»', pagina.locator('#alta-plaza label').nth(2).textContent().then((t) => t.trim()), 'Un curso anterior');
await comprobar('1. la lista: (elegir curso) y diez cursos, del más reciente al más antiguo',
  pagina.evaluate(() => [...document.getElementById('alta-plaza-anterior-curso').options].map((o) => o.textContent)), ['(elegir curso)'].concat(esperados));

console.log('--- 2. elegir y la edad ---');
await pagina.fill('#alta-apellidos', 'Histórica Prueba, Rosa');
await pagina.fill('.alta-campo[data-campo="Fecha de nacimiento"]', '2010-03-03');
await pagina.selectOption('#alta-plaza-anterior-curso', '22-23');
await comprobar('2. elegir en la lista marca solo el tercer botón', estado(), [[false, false, true], '22-23']);
await comprobar('2. aviso de edad con ese curso', texto('#alta-aviso-edad'), 'Nacido en 2010: en 2022-2023 le toca 1º de E.S.O.');
await pagina.check('#alta-plaza-1');
await comprobar('2. pulsar uno de los dos de siempre vale ese', texto('#alta-aviso-edad').then((t) => t.indexOf('en 2022-2023') === -1), true);

console.log('--- 3. sin curso en la lista ---');
await pagina.selectOption('#alta-plaza-anterior-curso', '');
await pagina.check('#alta-plaza-anterior');
await pagina.click('#cuadro-aceptar');
await comprobar('3. no cierra', quedaAbierto(), true);
await comprobar('3. avisa', pagina.locator('body').textContent().then((t) => t.indexOf('Elige el curso anterior en la lista') !== -1), true);

console.log('--- 4. guardar y cambiar los datos ---');
await pagina.selectOption('#alta-plaza-anterior-curso', '22-23');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => window.__r !== 'esperando', null, { timeout: 15000 });
await comprobar('4. se guarda como 22-23', campoPlaza('Histórica Prueba, Rosa'), '22-23');
await abrirCambio('Histórica Prueba, Rosa');
await comprobar('4. «Cambiar los datos» abre con el tercer botón y 2022-2023', estado(), [[false, false, true], '22-23']);
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => window.__r !== 'esperando', null, { timeout: 15000 });
await comprobar('4. guarda sin tocar nada', [await pagina.evaluate(() => window.__r), await campoPlaza('Histórica Prueba, Rosa')], ['guardado', '22-23']);
await pagina.evaluate(async () => {
  const d = await Datos.cargar(App.E.datos, 'ALUMNADO'); const p = d.lista.filter((x) => x.nombre === 'Histórica Prueba, Rosa')[0];
  p.campos['Plaza para el curso'] = '12-13';
});
await abrirCambio('Histórica Prueba, Rosa');
await comprobar('4. un curso fuera de la lista se añade al final, marcado', pagina.evaluate(() => {
  const o = [...document.getElementById('alta-plaza-anterior-curso').options]; return [o[o.length - 1].textContent, o[o.length - 1].selected, document.getElementById('alta-plaza-anterior').checked];
}), ['2012-2013', true, true]);
await pagina.click('#cuadro-cancelar');

console.log('--- 5. las cuentas ---');
await comprobar('5. los diez de la lista con el curso 2026-2027', pagina.evaluate(() => { const a = AltaSolicitante.plazas('2026-12-06').anteriores; return [a.length, a[0], a[9]]; }),
  [10, { valor: '25-26', texto: '2025-2026' }, { valor: '16-17', texto: '2016-2017' }]);

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
