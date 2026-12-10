/* Fila 843 (6-dic-2026, docs/843-LLAMADA-SIN-ASUNTO.md): apuntar una llamada desde Inicio, sin asunto, con Chromium real y los datos de la
   copia de pruebas (?demo=1&auto=1):
   - el botón del teléfono de la cabecera de Inicio y la ventana «Apuntar llamada» (Me han llamado, «¿De qué asunto es?» «Ninguno todavía»);
   - «Quién ha llamado»: casilla que se busca escribiendo entre alumnado, tutores, empresas…, con su teléfono y su botón de copiar;
   - sin asunto: «Llamada apuntada. Está en Por clasificar.», «N llamadas por clasificar» en «Ha llegado» y el bloque «Llamadas por clasificar (N)»;
   - dejarla suelta, «Llamadas sueltas (N)» con su buscador, corregir (sin «¿De qué asunto es?»), llevarla a un asunto (con su hora de entonces
     y la línea «Antes: …») y apuntar con asunto desde Inicio; ninguna llamada se borra; los directivos no ven el botón. */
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
const contexto = await navegador.newContext({ viewport: { width: 1500, height: 950 } });
const pagina = await contexto.newPage();
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.LlamadasSinAsunto && LlamadasSinAsunto.lista().length >= 5, null, { timeout: 60000 });
await pagina.waitForTimeout(1500);
await pagina.click('button.pestana[data-pantalla="abiertos"]');

const haLlegado = () => pagina.locator('#inicio-ha-llegado-linea').innerText();
async function esperarHaLlegado(texto) {
  await pagina.waitForFunction((t) => document.getElementById('inicio-ha-llegado-linea').innerText.indexOf(t) !== -1, texto, { timeout: 10000 });
}
async function abrirVentana() {
  await pagina.click('#btn-llamada-inicio');
  await pagina.waitForSelector('.ll-capa .ll-cuadro', { timeout: 8000 });
}
async function ventanaCerrada() { await pagina.waitForSelector('.ll-capa', { state: 'detached', timeout: 8000 }); await pagina.waitForTimeout(300); }
async function buscarPersona(texto) {
  await pagina.fill('#ll-buscar', texto);
  await pagina.waitForTimeout(150);
}
async function filasPersonas() {
  return pagina.evaluate(() => [...document.querySelectorAll('.ll-per')].map((f) => ({
    nombre: f.querySelector('.ll-q').firstChild.textContent.trim(), papel: f.querySelector('.ll-q small').textContent, tel: f.querySelector('.ll-tel').textContent })));
}

console.log('--- el botón de Inicio y la ventana ---');
await comprobar('el botón del teléfono está en la cabecera de Inicio, junto al tablón, con «Apuntar llamada» al pasar el ratón y sin texto', pagina.evaluate(() => {
  const b = document.getElementById('btn-llamada-inicio');
  const hueco = document.getElementById('inicio-tablon-hueco');
  return [!!b, b && b.title, b && b.textContent.trim(), !!(b && b.querySelector('svg')), b && b.offsetParent !== null,
    !!(hueco && b && (hueco.nextElementSibling === b.parentNode))];
}), [true, 'Apuntar llamada', '', true, true, true]);
await comprobar('«Ha llegado» dice «3 llamadas por clasificar» (las de la demostración)', haLlegado().then((t) => /3 llamadas por clasificar/.test(t)), true);
await abrirVentana();
await comprobar('la ventana sale con «Me han llamado» elegido, «Quién ha llamado» y «¿De qué asunto es?» vacío («Ninguno todavía»)', pagina.evaluate(() => [
  document.querySelector('#ll-sentido input:checked').value, document.getElementById('ll-rot-quien').textContent,
  document.getElementById('ll-asunto-q').placeholder, document.getElementById('ll-asunto-q').value,
  document.getElementById('ll-bloque-tarea').hidden, document.getElementById('ll-bloque-res').hidden, document.getElementById('ll-titulo').textContent]),
['recibida', 'Quién ha llamado', 'Ninguno todavía', '', true, true, 'Apuntar llamada']);
await comprobar('«He llamado yo» se puede elegir y entonces sale «Qué ha pasado» y el rótulo «A quién»', (async () => {
  await pagina.click('input[name="ll-sentido"][value="emitida"]');
  const r = await pagina.evaluate(() => [document.getElementById('ll-rot-quien').textContent, document.getElementById('ll-bloque-res').hidden]);
  await pagina.click('input[name="ll-sentido"][value="recibida"]');
  return r;
})(), ['A quién', false]);
await comprobar('«Apuntar» sin persona no apunta y dice qué falta (sin pedir el asunto)', (async () => {
  await pagina.click('#ll-ok');
  return pagina.evaluate(() => [document.getElementById('ll-falta').textContent, !!document.querySelector('.ll-capa')]);
})(), ['Di quién ha llamado.', true]);

console.log('--- «Quién ha llamado» ---');
await buscarPersona('aguilar');
const aguilar = await filasPersonas(); if (process.env.DEPURAR) console.log(JSON.stringify(aguilar.slice(0, 12)));
await comprobar('escribiendo «aguilar» sale su tutora, con lo que es (de quién) y su teléfono', [
  aguilar.some((f) => /Ponce Duarte, Rocío/.test(f.nombre) && /^tutor\/a legal de Aguilar Ponce, Marina y 1 más$/.test(f.papel) && f.tel === '600111222'),
  aguilar.every((f) => /\d/.test(f.tel))], [true, true]);
await buscarPersona('fuentes');
await comprobar('la familia de un alumno sin tutor en la lista sale como «tutores legales» de él, y el personal y las empresas con su clase', (async () => {
  const f = await filasPersonas();
  await buscarPersona('bonilla');
  const p = await filasPersonas();
  return [f.some((x) => x.nombre === 'La familia de Fuentes Calvo, Rubén' && x.papel === 'tutores legales' && x.tel === '600777888'), p.some((x) => /Bonilla Cascado, Manuel/.test(x.nombre) && x.papel === 'Personal')];
})(), [true, true]);
await buscarPersona('aguilar');
await comprobar('el botón de copiar existe en cada línea y copia el teléfono (solo números)', pagina.evaluate(() =>
  [...document.querySelectorAll('.ll-per')].every((f) => f.querySelector('.ll-cop') && /^\d+$/.test(f.querySelector('.ll-cop').dataset.copia))), true);
await buscarPersona('copisteria');
await comprobar('también salen las empresas («Empresa»)', filasPersonas().then((f) => f.some((x) => /Copister/.test(x.nombre) && x.papel === 'Empresa')), true);
await buscarPersona('a');
await comprobar('con una sola letra no sale nada (se escribe al menos dos)', filasPersonas().then((f) => f.length), 0);

console.log('--- sin asunto: queda «por clasificar» ---');
await buscarPersona('aguilar');
await pagina.locator('.ll-per', { hasText: 'Ponce Duarte, Rocío' }).first().click();
await pagina.fill('#ll-com', 'Quiere saber si ha llegado el justificante.');
await pagina.click('#ll-asunto-q');
const propios = await pagina.evaluate(() => [...document.querySelectorAll('.ll-asunto-op')].map((b) => b.dataset.nombre));
await comprobar('con una persona elegida, «¿De qué asunto es?» enseña primero sus asuntos abiertos sin escribir nada', propios.length > 0 && /Aguilar Ponce/.test(propios[0]), true);
await pagina.keyboard.press('Tab');
await pagina.evaluate(() => { document.getElementById('ll-asunto-lista').hidden = true; });
await pagina.click('#ll-ok');
await ventanaCerrada();
await comprobar('aviso verde «Llamada apuntada. Está en Por clasificar.»', pagina.evaluate(() => /Llamada apuntada\. Está en Por clasificar\./.test(document.getElementById('mensajes').textContent)), true);
await esperarHaLlegado('4 llamadas por clasificar');
await comprobar('«Ha llegado» sube a «4 llamadas por clasificar»', haLlegado().then((t) => /4 llamadas por clasificar/.test(t)), true);

console.log('--- «Por clasificar» con solo las llamadas ---');
await pagina.locator('#inicio-ha-llegado-linea button', { hasText: 'llamadas por clasificar' }).click();
await pagina.waitForSelector('#zona-llamadas:not(.oculto) .ll-pc-linea', { timeout: 8000 });
await comprobar('se abre «Por clasificar» enseñando solo las llamadas (nada de correos ni documentos)', pagina.evaluate(() => [
  document.getElementById('zona-clasificar').classList.contains('solo-llamadas'), getComputedStyle(document.getElementById('lista-sueltos')).display,
  getComputedStyle(document.getElementById('zona-llamadas')).display !== 'none', document.getElementById('sueltos-ver-tambien').textContent]),
  [true, 'none', true, 'Ver también los correos y los documentos']);
/* Fila 897: la llamada de la prueba no es siempre la primera (las de la demostración llevan «hoy 08:40»: antes de esa hora quedaba segunda), así que se busca entre todas; el orden lo comprueba el caso de después. */
await comprobar('el bloque dice «Llamadas por clasificar (4)» y cada línea trae día y hora, persona, Hablado o No contesta, comentario y quién la apuntó', pagina.evaluate(() => {
  const l = [...document.querySelectorAll('#zona-llamadas .ll-pc-linea')];
  const t = l.map((x) => x.querySelector('.ll-pc-texto').textContent);
  return [document.getElementById('ll-pc-plegar').textContent, l.length, t.some((x) => /Llamada recibida de .*Ponce Duarte, Rocío.*Hablado.*justificante/.test(x)), /Llamada a Copistería Central.*No contesta/.test(t.join('|')),
    l.every((x) => [...x.querySelectorAll('.ll-pc-llevar, .ll-pc-suelta, .registro-mas')].length === 3)];
}), ['Llamadas por clasificar (4)', 4, true, true, true]);
await comprobar('la más reciente arriba', pagina.evaluate(() => {
  const ids = [...document.querySelectorAll('#zona-llamadas .ll-pc-linea')].map((x) => x.dataset.id);
  const orden = LlamadasSinAsunto.porClasificar().map((x) => x.id);
  return JSON.stringify(ids) === JSON.stringify(orden);
}), true);
await comprobar('se pliega y se despliega', (async () => {
  await pagina.click('#ll-pc-plegar');
  const plegado = await pagina.evaluate(() => document.getElementById('ll-pc-cuerpo').hidden);
  await pagina.click('#ll-pc-plegar');
  return [plegado, await pagina.evaluate(() => document.getElementById('ll-pc-cuerpo').hidden)];
})(), [true, false]);
await comprobar('ninguna llamada tiene «Borrar»', pagina.evaluate(() => !/Borrar/.test(document.getElementById('zona-llamadas').textContent) && !document.querySelector('#zona-llamadas .registro-borrar')), true);

console.log('--- dejarla suelta y «Llamadas sueltas» ---');
await comprobar('«Llamadas sueltas (2)» al final del bloque', pagina.evaluate(() => document.getElementById('ll-pc-sueltas').textContent), 'Llamadas sueltas (2)');
await pagina.locator('.ll-pc-linea', { hasText: 'Copistería Central' }).locator('.ll-pc-suelta').click();
await pagina.waitForFunction(() => document.getElementById('ll-pc-sueltas') && document.getElementById('ll-pc-sueltas').textContent === 'Llamadas sueltas (3)', null, { timeout: 8000 });
await comprobar('«Dejarla suelta» la saca de la lista sin preguntar, lo dice y «Llamadas sueltas» sube a 3', pagina.evaluate(() => [
  document.getElementById('ll-pc-plegar').textContent, /Llamada dejada suelta/.test(document.getElementById('mensajes').textContent)]),
  ['Llamadas por clasificar (3)', true]);
await pagina.click('#ll-pc-sueltas');
await pagina.waitForSelector('.ll-ancha .ll-pc-linea');
await comprobar('la ventana enseña las 3 sueltas, la más reciente arriba, con «Llevar a un asunto» y «⋮» pero sin «Dejarla suelta»', pagina.evaluate(() => {
  const l = [...document.querySelectorAll('.ll-ancha .ll-pc-linea')];
  return [l.length, /Copistería Central/.test(l[0].textContent), l.every((x) => x.querySelector('.ll-pc-llevar') && x.querySelector('.registro-mas') && !x.querySelector('.ll-pc-suelta'))];
}), [3, true, true]);
await comprobar('el buscador encuentra por persona, por teléfono y por comentario', (async () => {
  const r = [];
  for (const q of ['inspeccion', '958 111', 'fotocopiadoras', 'zzzz']) {
    await pagina.fill('#ll-sueltas-buscar', q);
    r.push(await pagina.locator('.ll-ancha .ll-pc-linea').count());
  }
  return r;
})(), [1, 1, 1, 0]);
await pagina.keyboard.press('Escape');
await pagina.waitForSelector('.ll-ancha', { state: 'detached', timeout: 5000 });

console.log('--- corregir ---');
await pagina.locator('.ll-pc-linea', { hasText: 'Klein Soto' }).locator('.registro-mas').click();
await pagina.locator('.ll-pc-linea', { hasText: 'Klein Soto' }).locator('.ll-pc-corregir').click();
await pagina.waitForSelector('.ll-capa .ll-cuadro');
await comprobar('«Corregir llamada» sale con todo relleno y sin «¿De qué asunto es?»', pagina.evaluate(() => [
  document.getElementById('ll-titulo').textContent, document.getElementById('ll-otra').value, document.getElementById('ll-com').value,
  !!document.getElementById('ll-bloque-asunto'), document.getElementById('ll-ok').textContent]),
  ['Corregir llamada', 'La madre de Klein Soto, Ana · 600 222 444', 'Avisa de que Ana no vendrá toda la semana.', false, 'Guardar']);
await pagina.fill('#ll-com', 'Avisa de que Ana no vendrá hasta el lunes.');
await pagina.click('#ll-ok');
await ventanaCerrada();
await comprobar('al guardar queda «corregida» y lo de antes no se pierde (dos correcciones)', pagina.evaluate(() => {
  const e = LlamadasSinAsunto.porId('lls-demo-3');
  return [e.llamada.comentario, !!e.llamada.corregida, e.correcciones.length, /no vendrá toda la semana/.test(e.correcciones[1].antes), /corregida/.test(document.querySelector('.ll-pc-linea[data-id="lls-demo-3"]').textContent)];
}), ['Avisa de que Ana no vendrá hasta el lunes.', true, 2, true, true]);

console.log('--- llevar a un asunto ---');
await pagina.locator('.ll-pc-linea[data-id="lls-demo-3"] .ll-pc-llevar').click();
await pagina.waitForSelector('.ll-capa .ll-cuadro');
await comprobar('«Llevar a un asunto»: solo «¿De qué asunto es?», «Llevar» y «Nuevo asunto»', pagina.evaluate(() => [
  document.getElementById('ll-titulo').textContent, document.getElementById('ll-ok').textContent, !!document.getElementById('ll-nuevo'),
  document.getElementById('ll-sentido').hidden, document.getElementById('ll-com').hidden]), ['Llevar a un asunto', 'Llevar', true, true, true]);
await comprobar('sin elegir asunto, «Llevar» lo dice y no cierra', (async () => {
  await pagina.click('#ll-ok');
  return pagina.evaluate(() => [document.getElementById('ll-falta').textContent, !!document.querySelector('.ll-capa')]);
})(), ['Elige el asunto al que va la llamada.', true]);
await pagina.fill('#ll-asunto-q', 'Fuentes Calvo');
const opciones = await pagina.evaluate(() => [...document.querySelectorAll('.ll-asunto-op')].map((b) => b.dataset.nombre));
const elegido = opciones.find((n) => /SANCION/.test(n)) || opciones[0];
await pagina.locator('.ll-asunto-op', { hasText: elegido }).first().click();
await pagina.waitForTimeout(500);
await comprobar('al elegir un asunto con tareas sale «¿Es de una tarea?»', pagina.evaluate(() => !document.getElementById('ll-bloque-tarea').hidden), true);
await pagina.click('#ll-ok');
await ventanaCerrada();
await comprobar('la llamada sale de la lista, un aviso verde dice el número del asunto y queda en su Registro con su hora de entonces y la línea «Antes: …»', pagina.evaluate(async (nombre) => {
  const a = { nombre: nombre, ficha: App.E.registro.asuntos[nombre] };
  const lineas = RegistroAsunto.lineas(a).map((l) => l.texto);
  const aviso = /Llamada llevada al asunto/.test(document.getElementById('mensajes').textContent);
  return [!LlamadasSinAsunto.porId('lls-demo-3'), aviso, lineas.some((t) => /Llamada recibida de La madre de Klein Soto, Ana/.test(t) && /hasta el lunes/.test(t)),
    lineas.filter((t) => /corregida\. Antes:/.test(t)).length];
}, elegido), [true, true, true, 2]);
await comprobar('«Llamadas por clasificar (2)»: queda en el asunto y ya no en la lista', pagina.evaluate(() => document.getElementById('ll-pc-plegar').textContent), 'Llamadas por clasificar (2)');

console.log('--- llevar a una tarea y «Nuevo asunto» ---');
await pagina.locator('.ll-pc-linea[data-id="lls-demo-1"] .ll-pc-llevar').click();
await pagina.waitForSelector('.ll-capa .ll-cuadro');
await pagina.fill('#ll-asunto-q', 'Fuentes Calvo');
await pagina.locator('.ll-asunto-op', { hasText: elegido }).first().click();
await pagina.waitForTimeout(500);
await pagina.click('#ll-tarea');
await pagina.locator('.ll-hito').first().click();
await pagina.locator('.ll-ta').first().click();
const tareaElegida = await pagina.evaluate(() => document.getElementById('ll-tarea').textContent);
await pagina.click('#ll-ok');
await ventanaCerrada();
await comprobar('llevada a una tarea: queda bajo esa tarea (y no en «Por clasificar»)', pagina.evaluate(async ([nombre, texto]) => {
  const datos = await Hitos.leer();
  const hitos = datos.porAsunto[nombre].hitos;
  const hecho = hitos.some((h) => (h.notas || []).some((n) => n.llamada && n.llamada.id === 'll-demo-1' && n.llamada.tareaTexto && texto.indexOf(n.llamada.tareaTexto) !== -1));
  return [hecho, !LlamadasSinAsunto.porId('lls-demo-1')];
}, [elegido, tareaElegida.replace(/[▴▾]/g, '')]), [true, true]);
await pagina.evaluate(() => LlamadasSinAsunto.cambiar((d) => { d.llamadas.push({ id: 'lls-prueba-n', estado: 'clasificar', cuando: new Date().toISOString(), quien: 'Revisor', tercero: null, correcciones: [],
  llamada: { id: 'll-prueba-n', sentido: 'recibida', con: 'Prueba Nueva · 600 000 000', persona: '', telefono: '', resultado: 'si', comentario: 'Para «Nuevo asunto».' } }); }));
await pagina.waitForSelector('.ll-pc-linea[data-id="lls-prueba-n"]');
await pagina.locator('.ll-pc-linea[data-id="lls-prueba-n"] .ll-pc-llevar').click();
await pagina.waitForSelector('#ll-nuevo');
await pagina.click('#ll-nuevo');
await pagina.waitForSelector('#pantalla-nuevo:not(.oculto)', { timeout: 8000 });
await comprobar('«Nuevo asunto» abre «Nuevo asunto» recordando la llamada; al crearse el asunto, la llamada entra sola en él', (async () => {
  const antes = await pagina.evaluate(() => App.E.nuevo.llamadaSinAsunto);
  const dentro = await pagina.evaluate(async (nombre) => {
    for (const f of Gestor.alCrearAsunto) { try { await f(nombre, {}, null); } catch (e) { /* los demás módulos piden más datos */ } }
    const a = { nombre: nombre, ficha: App.E.registro.asuntos[nombre] };
    return [RegistroAsunto.lineas(a).some((l) => l.llamada && l.llamada.id === 'll-prueba-n'), !LlamadasSinAsunto.porId('lls-prueba-n')];
  }, elegido);
  return [antes, dentro];
})(), ['lls-prueba-n', [true, true]]);
await pagina.evaluate(() => App.irVista('departamento'));
await pagina.click('button.pestana[data-pantalla="abiertos"]');

console.log('--- apuntar con asunto desde Inicio ---');
await pagina.evaluate(() => App.irVista('departamento'));
await pagina.waitForTimeout(500);
await abrirVentana();
await buscarPersona('fuentes');
await pagina.locator('.ll-per', { hasText: 'La familia de Fuentes Calvo, Rubén' }).first().click();
await pagina.click('#ll-asunto-q');
await pagina.locator('.ll-asunto-op').first().click();
await pagina.waitForTimeout(500);
const nombreAsunto = await pagina.evaluate(() => document.getElementById('ll-asunto-q').value);
await pagina.fill('#ll-com', 'Llamó el padre por la sanción.');
await pagina.click('#ll-ok');
await ventanaCerrada();
await comprobar('con asunto queda como desde su cabecera: en su Registro y no en «Por clasificar»', pagina.evaluate(async (nombre) => {
  const a = { nombre: nombre, ficha: App.E.registro.asuntos[nombre] };
  return [RegistroAsunto.lineas(a).some((l) => /Llamó el padre por la sanción/.test(l.texto) && !!l.llamada),
    LlamadasSinAsunto.porClasificar().some((x) => /Llamó el padre/.test(x.llamada.comentario))];
}, nombreAsunto), [true, false]);

console.log('--- directivos y solo consulta ---');
await comprobar('un directivo no ve el botón ni el bloque', pagina.evaluate(() => {
  document.body.classList.add('perfil-directivo');
  const r = [getComputedStyle(document.getElementById('inicio-llamada-hueco')).display, getComputedStyle(document.getElementById('zona-llamadas')).display];
  document.body.classList.remove('perfil-directivo');
  return r;
}), ['none', 'none']);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' prueba(s) con fallos.'); process.exit(1); }
console.log('\nTodo bien.');
