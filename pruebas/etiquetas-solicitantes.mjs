/* Prueba de la fila 992 (16-dic-2026, docs/992-ETIQUETAS-DE-SOLICITANTES.md): Etiquetas y los solicitantes de plaza.
   Chromium real con la copia de pruebas (datos inventados; no toca los reales).

   1. Sin ninguna casilla, el buscador encuentra a un matriculado, a un solicitante y a un antiguo que comparten letras, en
      ese orden y cada uno con su nota gris.
   2. Un antiguo elegido con el buscador, con «Incluir antiguos» sin marcar, se queda en la lista y en el contador.
   3. «Pegar una lista» reconoce a un solicitante (por nombre y por Nº de identificación escolar) sin casilla.
   4. El criterio «Solicitantes de plaza para el curso»: sale sin marcar nada, mete solo a los de ese curso, uno sin plaza
      cuenta en su «Curso de alta» y combinado con una unidad no sale nadie. Desmarcar a uno lo quita.
   5. La etiqueta «Alumno» del solicitante lleva su nombre y su Nº; sin Nº, solo el nombre. «Sobre» y «Tutores legales» avisan.
   6. Se recuerda al cerrar y volver a abrir, y «Empezar de cero» lo quita.
   7. El reparto entre terceros sigue igual. */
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

const curso = await pagina.evaluate(() => AltaSolicitante.textoDeCurso(U.cursoActual()));
const siguiente = await pagina.evaluate(() => AltaSolicitante.textoDeCurso(AltaSolicitante.cursoDeAno(AltaSolicitante.anoDeCurso(U.cursoActual()) + 1)));
console.log('(curso de hoy ' + curso + ', siguiente ' + siguiente + ')');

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
async function cerrarEtiquetas() { await pagina.click('#et-volver'); await pagina.waitForTimeout(200); }
async function abrirFiltro() { await pagina.evaluate(() => { document.querySelector('.repartir-filtro').open = true; }); }
async function marcarAntiguos(valor) {
  await abrirFiltro();
  if ((await casilla()) !== valor) { await pagina.click('#rf-antiguos'); await pagina.waitForTimeout(300); await abrirFiltro(); }
}
const buscar = async (t) => {
  await pagina.fill('#et-buscar-persona', t);
  await pagina.waitForTimeout(150);
  return pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#et-buscar-persona ~ .csg-lista li[data-i]'),
    (li) => { const d = li.querySelector('.csg-detalle'); return [li.textContent.replace(d ? d.textContent : '', '').trim(), d ? d.textContent : '']; }));
};
const pegarLista = async (t) => { await pagina.evaluate(() => { document.querySelector('.et-pegar').open = true; }); await pagina.fill('#et-pegado', t); await pagina.click('#et-pegar-usar'); await pagina.waitForTimeout(200); return pagina.locator('#et-pegado-aviso').textContent(); };
const quitarLista = async () => { const q = await pagina.$('#et-pegar-quitar'); if (q) { await q.click(); await pagina.waitForTimeout(200); } };
const lineasDeEtiqueta = (i) => pagina.evaluate((n) => { const E = EtiquetasPantallaNucleo.E; return EtiquetasDisenos.lineas(E.diseno, E.items[n].valores).map((l) => l.texto); }, i || 0);
const conPlaza = async (valor) => {
  await abrirFiltro();
  await pagina.fill('#rf-plaza', valor);
  await pagina.press('#rf-plaza', 'Enter');
  await pagina.waitForTimeout(300);
};

await abrirEtiquetas();
await comprobar('0. «Incluir antiguos» empieza sin marcar', casilla(), false);

console.log('--- 1. el buscador encuentra a todo el alumnado ---');
const san = await buscar('san');
await comprobar('1. matriculado, solicitante y antiguo, en ese orden, cada uno con su nota gris',
  san.filter((f) => /Moreno Sanz|Sánchez Pelayo|Moya Santana/.test(f[0])),
  [['Moreno Sanz, Hugo', '4º A'], ['Sánchez Pelayo, Rosa', 'solicitante · plaza para ' + curso + ' · pide 1º ESO'],
   ['Moya Santana, Elena', san.filter((f) => /Moya Santana/.test(f[0]))[0][1]]]);
await comprobar('1. la nota del antiguo sigue siendo la de siempre', san.filter((f) => /Moya Santana/.test(f[0]))[0][1].indexOf('antiguo · última matrícula ') === 0, true);
await comprobar('1. los tres grupos salen en su orden (matriculados, solicitantes, antiguos)', (() => {
  const orden = san.map((f) => (f[1].indexOf('solicitante') === 0 ? 1 : (f[1].indexOf('antiguo') === 0 ? 2 : 0)));
  return orden.every((v, i) => i === 0 || orden[i - 1] <= v);
})(), true);
await comprobar('1. un solicitante con plaza y curso solicitado',
  (await buscar('Tejada'))[0], ['Tejada Orduña, Pablo', 'solicitante · plaza para ' + curso + ' · pide 2º ESO']);
await comprobar('1. por Nº de identificación escolar', (await buscar('3000004'))[0][0], 'Uribe Cantero, Irene');
await comprobar('1. quien se dio de alta antes de la fila 868 sale con su curso de alta y lo que pide',
  (await buscar('Aspirante Escrito'))[0], ['Aspirante Escrito, Paula', 'solicitante · plaza para ' + curso + ' · pide 1º ESO']);
await comprobar('1. con la plaza del curso siguiente', (await buscar('Uribe'))[0][1], 'solicitante · plaza para ' + siguiente + ' · pide 1º ESO');
await comprobar('1. «Incluir antiguos» sigue sin marcar', casilla(), false);

console.log('--- 2. un antiguo elegido con el buscador se queda ---');
await buscar('Santana');
await pagina.press('#et-buscar-persona', 'Enter');
await comprobar('2. elegido, sale (con la casilla sin marcar)', resumen(), '1 persona · 1 etiqueta');
await comprobar('2. y en la lista, con su nota', pagina.evaluate(() => (document.querySelector('#et-lista .cc-nota') || {}).textContent || '').then((t) => t.indexOf('antiguo · última matrícula ') === 0), true);
await abrirFiltro();
await comprobar('2. marcar y desmarcar la casilla no lo quita', (async () => { await marcarAntiguos(true); await marcarAntiguos(false); return resumen(); })(), '1 persona · 1 etiqueta');
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);

console.log('--- 3. pegar una lista ---');
await comprobar('3. reconoce a un solicitante por nombre, sin casilla', pegarLista('Sánchez Pelayo, Rosa'), '1 de 1 línea encontrada.');
await comprobar('3. y sale una persona', resumen(), '1 persona · 1 etiqueta');
await comprobar('3. por Nº de identificación escolar, junto a un matriculado', pegarLista('3000002\n2100031'), '2 de 2 líneas encontradas.');
await comprobar('3. las dos entran', resumen(), '2 personas · 2 etiquetas');
await comprobar('3. un antiguo, como hoy, solo con la casilla', pegarLista('Moya Santana, Elena'), '0 de 1 línea encontrada.');
await quitarLista();
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);

console.log('--- 4. el criterio «Solicitantes de plaza para el curso» ---');
await abrirFiltro();
await comprobar('4. está a la vista sin marcar nada', pagina.evaluate(() => !!document.getElementById('rf-plaza')), true);
await comprobar('4. y no se mete a nadie hasta elegirlo', resumen(), '0 personas · 0 etiquetas');
await conPlaza(curso);
await comprobar('4. con el curso de hoy entran Paula y Elena Quintana (sin plaza: cuentan por su curso de alta), Rosa y Pablo', resumen(), '4 personas · 4 etiquetas');
await comprobar('4. la pastilla lo dice', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.bd-grupo-cond'), (s) => s.textContent.replace('✕', '').trim())),
  ['Solicitantes de plaza para el curso = ' + curso]);
await comprobar('4. la lista los enseña a los cuatro', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#et-lista .cc-lista li'), (li) => li.textContent.replace(/\s+/g, ' ').trim())).then((l) => [l.length, l.some((t) => t.indexOf('Quintana Vega, Elena') !== -1)]),
  [4, true]);
await conPlaza(siguiente);
await comprobar('4. con el curso siguiente, solo Irene', resumen(), '1 persona · 1 etiqueta');
await comprobar('4. la lista del curso siguiente tiene a Irene', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#et-lista .cc-lista li'), (li) => li.textContent)).then((l) => l.length === 1 && l[0].indexOf('Uribe Cantero, Irene') !== -1), true);
await conPlaza(curso);
await pagina.evaluate(() => { const c = document.querySelector('#et-lista .cc-lista input[type=checkbox]'); c.click(); });
await pagina.waitForTimeout(300);
await comprobar('4. desmarcar a una la quita de la cuenta', resumen(), '3 personas · 3 etiquetas');
await abrirFiltro();
await pagina.fill('#rf-unidad', '1º A');
await pagina.press('#rf-unidad', 'Enter');
await pagina.waitForTimeout(300);
await comprobar('4. con «Toda una unidad» además, no sale nadie (un solicitante no tiene unidad)', resumen(), '0 personas · 0 etiquetas');
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);

console.log('--- 5. la etiqueta ---');
await buscar('Sánchez Pelayo');
await pagina.press('#et-buscar-persona', 'Enter');
await comprobar('5. «Alumno» con Nº: apellidos y nombre y Nº, sin renglón de unidad', lineasDeEtiqueta(0), ['Sánchez Pelayo, Rosa', '3000002']);
await comprobar('5. lleva su nombre y su Nº de identificación escolar', pagina.evaluate(() => {
  const E = EtiquetasPantallaNucleo.E, t = EtiquetasDisenos.lineas(E.diseno, E.items[0].valores).map((l) => l.texto).join(' | ');
  return [E.diseno.id, t.indexOf('3000002') !== -1, t.indexOf('Rosa') !== -1, E.items[0].valores.unidad];
}), ['alumno', true, true, '']);
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await buscar('Tejada');
await pagina.press('#et-buscar-persona', 'Enter');
await comprobar('5. sin Nº de identificación escolar, solo el nombre', pagina.evaluate(() => {
  const E = EtiquetasPantallaNucleo.E, t = EtiquetasDisenos.lineas(E.diseno, E.items[0].valores).map((l) => l.texto).join(' | ');
  return [t.indexOf('Pablo') !== -1, E.items[0].valores.escolar, /\d{4,}/.test(t)];
}), [true, '', false]);
await comprobar('5. «Alumno» no avisa de dirección (no la lleva)', pagina.evaluate(() => EtiquetasPantallaNucleo.E.items[0].sinDireccion), false);
/* «Sobre»: sin dirección */
await pagina.click('[data-tarjeta="diseno"]');
await pagina.waitForTimeout(200);
const sobre = await pagina.evaluate(() => { const o = document.querySelector('#et-diseno'); return o ? Array.prototype.map.call(o.options, (x) => x.value + '=' + x.text) : null; });
await comprobar('5. hay diseño «Sobre» entre los de siempre', (sobre || []).some((x) => /sobre/i.test(x)), true);
const idSobre = ((sobre || []).filter((x) => /sobre/i.test(x))[0] || '').split('=')[0];
await pagina.selectOption('#et-diseno', idSobre);
await pagina.waitForTimeout(300);
await comprobar('5. con «Sobre» sale el aviso de sin dirección', pagina.evaluate(() => EtiquetasPantallaNucleo.E.items[0].sinDireccion), true);
await comprobar('5. y se ve en la hoja', pagina.evaluate(() => !!document.querySelector('.et-aviso')), true);
await pagina.selectOption('#et-diseno', 'alumno');
await pagina.waitForTimeout(300);
await pagina.click('[data-clase="tutores"]');
await pagina.waitForTimeout(400);
await comprobar('5. en «Tutores legales» sale «Sin tutores»', pagina.evaluate(() => { const E = EtiquetasPantallaNucleo.E; return [E.items.length, E.items[0].sinTutores, !!document.querySelector('.et-aviso-tutores')]; }), [1, true, true]);
await pagina.click('[data-clase="alumnado"]');
await pagina.waitForTimeout(300);
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);

console.log('--- 6. se recuerda ---');
await buscar('Sánchez Pelayo');
await pagina.press('#et-buscar-persona', 'Enter');
await conPlaza(siguiente);
await comprobar('6. dos personas elegidas (Rosa con el buscador, Irene con el criterio)', resumen(), '2 personas · 2 etiquetas');
await cerrarEtiquetas();
await abrirEtiquetas();
await comprobar('6. al volver a abrir siguen', resumen(), '2 personas · 2 etiquetas');
await comprobar('6. y el criterio', pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('.bd-grupo-cond'), (s) => s.textContent.replace('✕', '').trim())),
  ['Solicitantes de plaza para el curso = ' + siguiente]);
await pagina.click('#et-empezar');
await pagina.waitForTimeout(300);
await comprobar('6. «Empezar de cero» quita el criterio', pagina.evaluate(() => [document.querySelectorAll('.bd-grupo-cond').length, EtiquetasPantallaNucleo.E.filtro.conds.length]), [0, 0]);
await comprobar('6. y la cuenta queda en cero', resumen(), '0 personas · 0 etiquetas');

console.log('--- 7. el reparto no cambia ---');
const reparto = await pagina.evaluate(async () => {
  const fuente = await Datos.cargar(App.E.datos, 'ALUMNADO');
  const f = await RepartirFiltro.crear(fuente, []);
  f.conds = [{ tipo: 'unidad', valor: f.unidades[0].unidad }];
  return { solicitantes: f.listaSolicitantes.length, cursosPlaza: f.cursosPlaza.length, html: RepartirFiltro.html(f).indexOf('Solicitantes de plaza') === -1,
           nadie: !f.todas().some((p) => p.solicitante) };
});
await comprobar('7. en el reparto no hay criterio de solicitantes y con una unidad no entra ninguno', reparto, { solicitantes: 0, cursosPlaza: 0, html: true, nadie: true });

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
