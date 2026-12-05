/* Prueba de la fila 708 de docs/COLA.md (docs/708-LISTA-DE-TAREAS-POR-LIQUIDAR.md): un asunto de lista de tareas de un tipo que
   se liquida (SEGURO ESCOLAR puesto «Sin hitos», con guía de tres tareas) pasa solo a «Por liquidar» al marcar su última tarea,
   «Deshacer» y desmarcar lo sacan, el estado de Inicio dice «Por liquidar» y el botón del panel dice lo mismo que el de la cabecera.
   Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1). */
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
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) { /* sin almacenamiento */ }");
/* La pasada «al entrar» de por-liquidar.js (temporizador de 2,5 s) se apunta para esperar a que acabe antes de crear nada (como por-liquidar-al-cambiar-tipo). */
await pagina.addInitScript(`(function () {
  var orig = window.setTimeout; window.__pasadasAlEntrar = { programadas: 0, acabadas: 0 };
  window.setTimeout = function (fn, ms) {
    if (ms === 2500 && typeof fn === 'function') {
      window.__pasadasAlEntrar.programadas++;
      var f = fn;
      fn = async function () { try { return await f.apply(this, arguments); } finally { window.__pasadasAlEntrar.acabadas++; } };
    }
    return orig.apply(this, [fn, ms].concat([].slice.call(arguments, 2)));
  };
})();`);
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await pagina.waitForFunction(() => window.__pasadasAlEntrar.programadas > 0 && window.__pasadasAlEntrar.acabadas >= window.__pasadasAlEntrar.programadas, null, { timeout: 30000 });

const A = '261002 A26-0901 SEGURO ESCOLAR Lista Uno, Ana 7780001';
const B = '261002 A26-0902 PRUEBA LISTA SIN LIQUIDAR Lista Dos, Eva 7780002';
const C = '261002 A26-0903 SEGURO ESCOLAR Lista Tres, Pía 7780003';
await pagina.evaluate(async ([a, b, c]) => {
  App.E.tipos.filter((t) => t.tipo === 'SEGURO ESCOLAR')[0].sinHitos = true;
  App.E.tipos.push({ tipo: 'PRUEBA LISTA SIN LIQUIDAR', categoria: 'ALUMNADO', sinHitos: true, liquidar: false });
  await App.guardarTipos();
  const tareas = (t) => Guias.normalizar([{ id: 'l-' + t, titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [{ id: 'a' + t, texto: 'Primera tarea' }, { id: 'b' + t, texto: 'Segunda tarea' }, { id: 'c' + t, texto: 'Tercera tarea' }] }]);
  await GuiasDelCentro.guardarPasos('SEGURO ESCOLAR', tareas('s'), { sinLlevar: true });
  await GuiasDelCentro.guardarPasos('PRUEBA LISTA SIN LIQUIDAR', tareas('p'), { sinLlevar: true });
  for (const [n, tipo] of [[a, 'SEGURO ESCOLAR'], [b, 'PRUEBA LISTA SIN LIQUIDAR'], [c, 'SEGURO ESCOLAR']]) {
    await App.E.abiertos.getDirectoryHandle(n, { create: true });
    await App.anotar(n, { abiertoEl: U.ahora(), tipo: tipo, categoria: 'ALUMNADO', tercero: n.split(' ').slice(-4).join(' '), curso: '26-27', grupo: '', descripcion: '', campos: {} });
  }
  await App.verAbiertos();
  for (const [n, tipo] of [[a, 'SEGURO ESCOLAR'], [b, 'PRUEBA LISTA SIN LIQUIDAR'], [c, 'SEGURO ESCOLAR']]) {
    await Hitos.cambiar((d) => { delete d.porAsunto[n]; return d; });
    await AsuntoSinHitos.crear(n, tipo);
  }
  await App.verAbiertos();
}, [A, B, C]);

const porLiquidar = (k) => pagina.evaluate((n) => PorLiquidar.estaPorLiquidar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), k);
const hechas = (k) => pagina.evaluate(async (n) => { const h = (await Hitos.hitosDe(n)).filter((x) => x.listaDeTareas)[0]; return Hitos.guionDe(null, h).map((g) => !!g.hecho); }, k);
const estadoEnInicio = (k) => pagina.evaluate(async (n) => {
  await App.ir('abiertos');
  const fila = document.querySelector('#inicio-tabla-cuerpo tr[data-asunto="' + n + '"], #lista-abiertos tr[data-asunto="' + n + '"]');
  const m = fila && fila.querySelector('.marca-hito');
  return m ? m.textContent.trim() : null;
}, k);
const textoDeInicio = (k, quiere) => pagina.waitForFunction(([n, q]) => {
  const fila = document.querySelector('tr[data-asunto="' + n + '"]');
  const m = fila && fila.querySelector('.marca-hito');
  return !!m && (q === null || m.textContent.indexOf(q) !== -1);
}, [k, quiere], { timeout: 10000 }).then(() => estadoEnInicio(k));
async function abrirFicha(k) {
  await pagina.evaluate((n) => App.abrirFicha(Gestor.asuntos().filter((x) => x.nombre === n)[0], 'abierto'), k);
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash-tarea', { timeout: 10000 });
}
const casilla = (i) => pagina.locator('#ficha-guia .ash-tarea .ash-casilla').nth(i);
async function marcar(i, quiere) {
  await casilla(i)[quiere ? 'check' : 'uncheck']();
  await pagina.waitForFunction(([i, q]) => { const c = document.querySelectorAll('#ficha-guia .ash-tarea .ash-casilla')[i]; return !!c && c.checked === q && !c.disabled; }, [i, quiere], { timeout: 10000 });
}
const avisoVerde = () => pagina.evaluate(() => [...document.querySelectorAll('.mensaje')].filter((m) => /Pasa a Por liquidar/.test(m.textContent)).length);
const quitarAvisos = () => pagina.evaluate(() => document.querySelectorAll('.mensaje').forEach((m) => m.remove()));
const panelBoton = () => pagina.locator('#ficha-guia .ash-cerrar').textContent().then((t) => t.trim());

console.log('--- 1. con las tres tareas sin hacer ---');
await comprobar('1. el asunto no está en Por liquidar', porLiquidar(A), false);
await comprobar('1. en Inicio dice «Tarea 1 de 3 · …»', textoDeInicio(A, 'Tarea 1 de 3').then((t) => /^Tarea 1 de 3/.test(t)), true);

console.log('--- 2. marcar las tres ---');
await abrirFicha(A);
await marcar(0, true);
await marcar(1, true);
await comprobar('2. con dos hechas todavía no pasa', [await porLiquidar(A), await avisoVerde()], [false, 0]);
await marcar(2, true);
await pagina.waitForFunction((n) => PorLiquidar.estaPorLiquidar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), A, { timeout: 10000 });
await comprobar('2. sale «Pasa a Por liquidar.» con «Deshacer»', pagina.evaluate(() => [[...document.querySelectorAll('.mensaje')].filter((m) => /Pasa a Por liquidar/.test(m.textContent)).length, !!document.querySelector('.mensaje-boton')]), [1, true]);
await comprobar('2. entra como automático', pagina.evaluate((n) => Gestor.asuntos().filter((x) => x.nombre === n)[0].ficha.porLiquidar.auto, A), true);
await pagina.evaluate(() => App.ir('abiertos'));
await pagina.click('.inicio-pestana[data-pestana="liq"]');
await pagina.waitForSelector('.inicio-pestana.activa[data-pestana="liq"]');
await comprobar('2. está en la pestaña «Por liquidar»', pagina.evaluate((n) => !!document.querySelector('#inicio-tabla-cuerpo tr[data-asunto="' + n + '"]'), A), true);
await pagina.click('.inicio-pestana[data-pestana="adm"]');
await pagina.waitForSelector('.inicio-pestana.activa[data-pestana="adm"]');
await comprobar('2. y ya no está en «En Administración»', pagina.evaluate((n) => !!document.querySelector('#inicio-tabla-cuerpo tr[data-asunto="' + n + '"]'), A), false);
await pagina.click('.inicio-pestana[data-pestana="todos"]');
await pagina.waitForSelector('.inicio-pestana.activa[data-pestana="todos"]');
await comprobar('2. en «Todos los abiertos» su estado dice «Por liquidar»', textoDeInicio(A, 'Por liquidar'), 'Por liquidar');

console.log('--- 3. «Deshacer» ---');
await pagina.click('.mensaje-boton');
await pagina.waitForFunction((n) => !PorLiquidar.estaPorLiquidar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), A, { timeout: 10000 });
await comprobar('3. la tercera tarea vuelve a estar sin hacer', hechas(A), [true, true, false]);
await pagina.click('.inicio-pestana[data-pestana="adm"]');
await pagina.waitForSelector('.inicio-pestana.activa[data-pestana="adm"]');
await comprobar('3. el asunto vuelve a «En Administración»', pagina.evaluate((n) => !!document.querySelector('#inicio-tabla-cuerpo tr[data-asunto="' + n + '"]'), A), true);

console.log('--- 4. volver a marcarla y desmarcar una ---');
await quitarAvisos();
await abrirFicha(A);
await marcar(2, true);
await pagina.waitForFunction((n) => PorLiquidar.estaPorLiquidar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), A, { timeout: 10000 });
await comprobar('4. al marcarla otra vez pasa de nuevo', porLiquidar(A), true);
await marcar(0, false);
await pagina.waitForFunction((n) => !PorLiquidar.estaPorLiquidar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), A, { timeout: 10000 });
await comprobar('4. al desmarcar una sale de «Por liquidar»', [await porLiquidar(A), await hechas(A)], [false, [false, true, true]]);
await pagina.evaluate(() => App.ir('abiertos'));
await pagina.click('.inicio-pestana[data-pestana="adm"]');
await pagina.waitForSelector('.inicio-pestana.activa[data-pestana="adm"]');
await comprobar('4. y vuelve a «En Administración»', pagina.evaluate((n) => !!document.querySelector('#inicio-tabla-cuerpo tr[data-asunto="' + n + '"]'), A), true);

console.log('--- 5. pasado a mano con tareas sin hacer ---');
await comprobar('5. antes: el estado de Inicio dice «Tarea 1 de 3»', textoDeInicio(C, 'Tarea 1 de 3').then((t) => /^Tarea 1 de 3/.test(t)), true);
await pagina.evaluate((n) => PorLiquidar.pasar(Gestor.asuntos().filter((x) => x.nombre === n)[0], { auto: false }), C);
await pagina.evaluate(() => App.ir('abiertos'));
await pagina.click('.inicio-pestana[data-pestana="todos"]');
await pagina.waitForSelector('.inicio-pestana.activa[data-pestana="todos"]');
await comprobar('5. pasado a mano con tareas sin hacer, dice «Por liquidar»', textoDeInicio(C, 'Por liquidar'), 'Por liquidar');
const conHitos = await pagina.evaluate(async () => {
  const a = Gestor.asuntos().filter((x) => x.nombre !== 'x' && !(PorLiquidar.estaPorLiquidar(x)) && x.ficha && x.ficha.tipo && !AsuntoSinHitos.tipoSinHitos(x.ficha.tipo))[0];
  const hs = await Hitos.hitosDe(a.nombre);
  return { n: a.nombre, pendientes: hs.filter((h) => h.estado !== 'hecho' && !h.listaDeTareas).length };
});
await pagina.evaluate((n) => PorLiquidar.pasar(Gestor.asuntos().filter((x) => x.nombre === n)[0], { auto: false }), conHitos.n);
await pagina.evaluate(() => App.ir('abiertos'));
await pagina.click('.inicio-pestana[data-pestana="todos"]');
await comprobar('5. un asunto con hitos sin hacer pasado a mano también dice «Por liquidar» (tenía hitos pendientes)', Promise.all([Promise.resolve(conHitos.pendientes > 0), textoDeInicio(conHitos.n, 'Por liquidar')]), [true, 'Por liquidar']);

console.log('--- 6. el botón del panel ---');
await pagina.evaluate((n) => PorLiquidar.quitar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), C);
await abrirFicha(C);
for (let i = 0; i < 3; i++) await marcar(i, true);
await pagina.waitForFunction((n) => PorLiquidar.estaPorLiquidar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), C, { timeout: 10000 }).catch(() => {});
await pagina.evaluate((n) => PorLiquidar.quitar(Gestor.asuntos().filter((x) => x.nombre === n)[0]), C);
await abrirFicha(C);
await pagina.waitForSelector('#ficha-guia .ash-cerrar');
await comprobar('6. todas hechas y fuera de «Por liquidar»: el botón del panel dice «Pasar a Por liquidar»', panelBoton(), 'Pasar a Por liquidar');
await comprobar('6. igual que el de la cabecera', pagina.evaluate(() => (document.querySelector('#ficha-archivar button') || {}).textContent.trim()), 'Pasar a Por liquidar');
await abrirFicha(B);
for (let i = 0; i < 3; i++) await marcar(i, true);
await pagina.waitForSelector('#ficha-guia .ash-cerrar');
await comprobar('6. en un tipo que no se liquida, «Cerrar el asunto»', [await panelBoton(), await porLiquidar(B)], ['Cerrar el asunto', false]);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
