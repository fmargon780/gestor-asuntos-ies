/* Prueba de la fila 950 (14-dic-2026, docs/950-ETIQUETAS-DEL-ALUMNADO-ANTIGUO.md): Etiquetas con «Incluir antiguos».
   Chromium real con la copia de pruebas (datos inventados; no toca los reales).

   1. Sin la casilla, un antiguo no sale en la lista pegada; el buscador sí lo encuentra (fila 992), con su nota gris.
   2. Con la casilla, el buscador lo encuentra con su nota gris «antiguo · última matrícula …»; la lista pegada lo reconoce.
   3. Con la casilla, «Toda una unidad» (la de su última matrícula) lo incluye y «Curso de su última matrícula» deja solo a
      los de ese curso; sin la casilla ese criterio no existe.
   4. La etiqueta de un antiguo lleva la unidad de su última matrícula; con un hermano actual sale una sola de familia.
   5. Desmarcar la casilla lo quita de la lista y del contador sin perder a los demás; volver a marcarla lo devuelve; se recuerda.
      (Fila 992: un antiguo elegido con el buscador no desaparece al desmarcarla.)
   6. El reparto entre terceros sigue igual. */
import { chromium } from 'playwright';
import { tarjetasSolas } from './apoyo/etiquetas-tarjetas.mjs';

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
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
tarjetasSolas(pagina);
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false, null, { timeout: 60000 });
await pagina.waitForTimeout(3000);

/* El antiguo de la copia de pruebas y un actual de su unidad, con los mismos tutores y dirección para que sean hermanos. */
const datos = await pagina.evaluate(async () => {
  const f = await Datos.cargar(App.E.datos, 'ALUMNADO');
  const ant = f.lista.filter((p) => !p.matriculado && p.anoUltima)[0];
  /* Fila 974: el hermano tiene que tener un tutor con nombre (en la demostración, casi todos llevan los datos del tutor vacíos y no forman familia). */
  const conTutor = (p) => Datos.tutoresDe(p).some((t) => t.nombre || t.documento);
  const hermano = f.lista.filter((p) => p.matriculado && p.unidad === ant.unidadUltima && conTutor(p))[0]
    || f.lista.filter((p) => p.matriculado && conTutor(p))[0];
  ant.campos = Object.assign({}, hermano.campos);   /* en memoria: la copia de pruebas se vuelve a sacar al recargar */
  const actuales = f.lista.filter((p) => p.matriculado && p.unidad === ant.unidadUltima).length;
  return { id: ant.id, nombre: ant.nombre, apellido: ant.nombre.split(',')[0], unidad: ant.unidadUltima, curso: U.cursoDeAno(ant.anoUltima), actuales, hermano: hermano.nombre, hermanoUnidad: hermano.unidad };
});
console.log('(antiguo: ' + datos.nombre + ' · ' + datos.curso + ' · ' + datos.unidad + '; ' + datos.actuales + ' actuales en su unidad)');

const resumen = () => pagina.locator('#et-resumen').textContent();
const casilla = () => pagina.evaluate(() => { const c = document.getElementById('rf-antiguos'); return c ? c.checked : null; });
async function abrirEtiquetas() {
  await pagina.evaluate(() => App.ir('herramientas'));
  await pagina.waitForSelector('#bloque-etiquetas');
  await pagina.evaluate(() => { document.getElementById('bloque-etiquetas').open = true; });
  await pagina.click('#etiquetas-abrir');
  await pagina.waitForSelector('.et-hoja');
  await pagina.waitForTimeout(300);
}
async function abrirFiltro() { await pagina.evaluate(() => { document.querySelector('.repartir-filtro').open = true; }); }
async function marcarAntiguos(valor) {
  await abrirFiltro();
  if ((await casilla()) !== valor) { await pagina.click('#rf-antiguos'); await pagina.waitForTimeout(300); await abrirFiltro(); }
}
const buscar = async (t) => {
  await pagina.fill('#et-buscar-persona', t);
  await pagina.waitForTimeout(150);
  return pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#et-buscar-persona ~ .csg-lista li[data-i]'), (li) => li.textContent));
};
const pegarLista = async (t) => { await pagina.evaluate(() => { document.querySelector('.et-pegar').open = true; }); await pagina.fill('#et-pegado', t); await pagina.click('#et-pegar-usar'); await pagina.waitForTimeout(200); return pagina.locator('#et-pegado-aviso').textContent(); };
const quitarLista = async () => { const q = await pagina.$('#et-pegar-quitar'); if (q) { await q.click(); await pagina.waitForTimeout(200); } };
const nota = 'antiguo · última matrícula ' + datos.curso + (datos.unidad ? ' · ' + datos.unidad : '');

console.log('--- 1. sin la casilla ---');
await abrirEtiquetas();
await abrirFiltro();
await comprobar('1. la casilla «Incluir antiguos» está sin marcar', casilla(), false);
await comprobar('1. el buscador sí lo encuentra, con su nota (fila 992: el buscador busca siempre en todo el alumnado)', buscar(datos.apellido.slice(0, 5)).then((h) => [h.length, h[0].indexOf(nota) !== -1]), [1, true]);
await comprobar('1. la lista pegada no lo reconoce (0 de 1)', pegarLista(datos.id), '0 de 1 línea encontrada.');
await comprobar('1. no hay criterio «Curso de su última matrícula»', pagina.locator('#rf-curso').count(), 0);
await quitarLista();

console.log('--- 2. con la casilla ---');
await marcarAntiguos(true);
await comprobar('2. la casilla queda marcada', casilla(), true);
const hallados = await buscar(datos.apellido.slice(0, 5));
await comprobar('2. el buscador lo encuentra con su nota', [hallados.length, hallados[0].indexOf(datos.nombre) !== -1, hallados[0].indexOf(nota) !== -1], [1, true, true]);
await pagina.press('#et-buscar-persona', 'Enter');
await comprobar('2. elegirlo deja una persona y una etiqueta', resumen(), '1 persona · 1 etiqueta');
await comprobar('2. en la lista lleva la nota gris', pagina.evaluate(() => { const n = document.querySelector('#et-lista .cc-nota'); return n ? n.textContent : null; }), nota);
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await comprobar('2. «Empezar de cero» desmarca la casilla', casilla(), false);
await marcarAntiguos(true);
await comprobar('2. la lista pegada lo reconoce por número escolar (1 de 1)', pegarLista(datos.id), '1 de 1 línea encontrada.');
await comprobar('2. y por nombre', pegarLista(datos.nombre), '1 de 1 línea encontrada.');
await comprobar('2. con la lista pegada sale solo él', resumen(), '1 persona · 1 etiqueta');
await quitarLista();

console.log('--- 3. el filtro ---');
await abrirFiltro();
await pagina.fill('#rf-unidad', datos.unidad);
await pagina.press('#rf-unidad', 'Enter');
await pagina.waitForSelector('.bd-grupo-cond');
await comprobar('3. «Toda una unidad» con la de su última matrícula incluye al antiguo', resumen(), (datos.actuales + 1) + ' personas · ' + (datos.actuales + 1) + ' etiquetas');
await abrirFiltro();
await pagina.fill('#rf-curso', datos.curso);
await pagina.press('#rf-curso', 'Enter');
await pagina.waitForTimeout(300);
await comprobar('3. «Curso de su última matrícula» deja solo a los de ese curso (y se combina con la unidad)', resumen(), '1 persona · 1 etiqueta');
await comprobar('3. la pastilla lo dice', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.bd-grupo-cond'), (s) => s.textContent.replace('✕', '').trim())),
  ['Unidad = ' + datos.unidad, 'Curso de su última matrícula = ' + datos.curso]);

console.log('--- 4. la etiqueta ---');
const et = await pagina.evaluate((id) => {
  const N = EtiquetasPantallaNucleo, E = N.E;
  const a = E.antiguos.filter((p) => p.id === id)[0];
  const h = E.matriculados.filter((p) => Datos.tutoresDe(p).some((t) => t.nombre || t.documento) && p.campos && JSON.stringify(p.campos) === JSON.stringify(a.campos))[0];
  const v = EtiquetasDatos.valores(a, 'alumnado', {});
  return { unidad: v.unidad, escolar: v.escolar, grupos: h ? EtiquetasDatos.familias([h, a], E.indice).length : -1 };
}, datos.id);
await comprobar('4. el dato «Unidad» es el de su última matrícula y el número escolar el suyo', [et.unidad, et.escolar], [datos.unidad, datos.id]);
await comprobar('4. un antiguo y su hermano actual salen en una sola etiqueta de familia', et.grupos, 1);

console.log('--- 5. desmarcar y recordar ---');
await abrirFiltro();
await pagina.click('[data-quitar="1"]');
await pagina.waitForTimeout(300);
await abrirFiltro();
await comprobar('5. quitar el curso devuelve a toda la unidad', resumen(), (datos.actuales + 1) + ' personas · ' + (datos.actuales + 1) + ' etiquetas');
await marcarAntiguos(false);
await comprobar('5. desmarcar la casilla quita al antiguo y deja a los actuales', resumen(), datos.actuales + ' personas · ' + datos.actuales + ' etiquetas');
await comprobar('5. sin la casilla ya no hay criterio de curso', pagina.locator('#rf-curso').count(), 0);
await marcarAntiguos(true);
await comprobar('5. volver a marcarla lo devuelve', resumen(), (datos.actuales + 1) + ' personas · ' + (datos.actuales + 1) + ' etiquetas');
await pagina.evaluate(() => EtiquetasPantalla.cerrar());
await abrirEtiquetas();
await abrirFiltro();
await comprobar('5. al volver a abrir Etiquetas la casilla sigue marcada y el trabajo igual', [await casilla(), await resumen()], [true, (datos.actuales + 1) + ' personas · ' + (datos.actuales + 1) + ' etiquetas']);

console.log('--- 5b. un antiguo elegido en el buscador y la casilla desmarcada ---');
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await marcarAntiguos(true);
await buscar(datos.apellido.slice(0, 5));
await pagina.press('#et-buscar-persona', 'Enter');
await comprobar('5b. elegido en el buscador, sale', resumen(), '1 persona · 1 etiqueta');
await marcarAntiguos(false);
await comprobar('5b. fila 992: con la casilla desmarcada sigue en la lista y en el contador (lo elegido con el buscador no se pierde)', [await resumen(), await pagina.locator('#et-lista .cc-lista li').count()], ['1 persona · 1 etiqueta', 1]);
await marcarAntiguos(true);
await comprobar('5b. al volver a marcarla sigue, sin haber perdido la selección', resumen(), '1 persona · 1 etiqueta');

console.log('--- 5c. fila 974: trasladadas y anuladas ---');
const hoy = await pagina.evaluate(() => (EtiquetasPantallaNucleo.E.antiguos.length ? EtiquetasPantallaNucleo.E.antiguos : []).filter((p) => p.id === '2100050')[0].cursoUltimo);
const notaT = 'antiguo · última matrícula ' + hoy + ' (trasladada) · 1º A';
const notaA = 'antiguo · última matrícula ' + hoy + ' (anulada) · 3º A';
const notaX = 'antiguo · última matrícula ' + hoy + ' (trasladada) · 3º A';   /* normal en el curso anterior (2º B) y trasladada en este (3º A) */
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await marcarAntiguos(false);
await comprobar('5c. sin la casilla no entran en la lista ni en el contador (el buscador sí los encuentra, fila 992)', (async () => { const n = []; for (const t of ['Zurit', 'Yañez', 'Xifr']) n.push((await buscar(t)).length); return [n, await resumen()]; })(), [[1, 1, 1], '0 personas · 0 etiquetas']);
await marcarAntiguos(true);
const t5 = await buscar('Zurit'), a5 = await buscar('Yañez'), x5 = await buscar('Xifr');
await comprobar('5c. con la casilla, la trasladada sale con «(trasladada)» y la unidad de su matrícula', [t5.length, t5[0].indexOf('Zurita Campos, Alba') !== -1, t5[0].indexOf(notaT) !== -1], [1, true, true]);
await comprobar('5c. la anulada sale con «(anulada)»', [a5.length, a5[0].indexOf(notaA) !== -1], [1, true]);
await comprobar('5c. quien tuvo una normal y luego una trasladada sale con la unidad de la trasladada, no la de la normal', [x5.length, x5[0].indexOf(notaX) !== -1], [1, true]);
await comprobar('5c. el antiguo de siempre sale como antes, sin paréntesis', buscar(datos.apellido.slice(0, 5)).then((h) => [h.length, h[0].indexOf(nota) !== -1, h[0].indexOf('(') === -1]), [1, true, true]);
await comprobar('5c. la lista pegada reconoce a la trasladada por su número escolar', pegarLista('2100050'), '1 de 1 línea encontrada.');
await quitarLista();
await abrirFiltro();
await pagina.fill('#rf-curso', hoy);
await pagina.press('#rf-curso', 'Enter');
await pagina.waitForTimeout(300);
await comprobar('5c. «Curso de su última matrícula» ofrece el curso actual y deja a los tres de este curso (ningún matriculado)', resumen(), '3 personas · 3 etiquetas');
await pagina.click('[data-quitar="0"]');
await pagina.waitForTimeout(300);
await abrirFiltro();
await pagina.fill('#rf-unidad', '1º A');
await pagina.press('#rf-unidad', 'Enter');
await pagina.waitForSelector('.bd-grupo-cond');
const en1A = await pagina.evaluate(() => EtiquetasPantallaNucleo.E.matriculados.filter((p) => p.unidad === '1º A').length);
await comprobar('5c. «Toda una unidad» (1º A) incluye a la trasladada además de los matriculados', resumen(), (en1A + 1) + ' personas · ' + (en1A + 1) + ' etiquetas');
const sobre = await pagina.evaluate(() => {
  const E = EtiquetasPantallaNucleo.E, a = E.antiguos.filter((p) => p.id === '2100050')[0];
  const v = EtiquetasDatos.valores(a, 'alumnado', {});
  return { unidad: v.unidad, direccion: JSON.stringify(v).indexOf('Calle Demo') !== -1, estado: /trasladad|anulad/i.test(JSON.stringify(v)) };
});
await comprobar('5c. los datos de su etiqueta llevan su unidad y su dirección, y ningún estado', sobre, { unidad: '1º A', direccion: true, estado: false });
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await marcarAntiguos(false);
await comprobar('5c. con la casilla sin marcar vuelve todo a como estaba (el buscador la encuentra, la lista queda vacía)', buscar('Zurit').then(async (h) => [h.length, await resumen()]), [1, '0 personas · 0 etiquetas']);

console.log('--- 6. el reparto no cambia ---');
const reparto = await pagina.evaluate(async () => {
  const fuente = await Datos.cargar(App.E.datos, 'ALUMNADO');
  const f = await RepartirFiltro.crear(fuente, []);
  const antes = f.unidades.length;
  f.antiguos = true; f.reponer();
  f.conds = [{ tipo: 'unidad', valor: f.unidades[0].unidad }];
  const solo = f.todas().every((p) => p.matriculado && !p.antiguo);
  return { sinAntiguos: f.listaAntiguos.length, mismasUnidades: f.unidades.length === antes, cursos: f.cursos.length, solo,
           html: RepartirFiltro.html(f).indexOf('Curso de su última matrícula') === -1 };
});
await comprobar('6. en el reparto la casilla no añade antiguos ni el criterio de curso', reparto, { sinAntiguos: 0, mismasUnidades: true, cursos: 0, solo: true, html: true });

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
