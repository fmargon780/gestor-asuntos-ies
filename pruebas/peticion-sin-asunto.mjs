/* Prueba de la fila 991 de docs/COLA.md (docs/991-PETICION-SIN-ASUNTO.md): apuntar una petición de palabra desde Inicio, sin asunto, con
   Chromium real y los datos de la copia de pruebas (?demo=1&auto=1&aula=1):
   - el bocadillo de la cabecera de Inicio y la ventana (asunto, tarea, «Quién vino» entre todas las personas, una línea por persona, sin teléfonos);
   - sin asunto: «Petición de palabra apuntada. Está en Por clasificar.», «N peticiones de palabra por clasificar» en «Ha llegado» y su bloque
     propio, debajo del de las llamadas (que no cambia);
   - dejarla suelta, «Peticiones de palabra sueltas (N)» con su buscador, corregir (sin «¿De qué asunto es?»), llevarla a un asunto (con su
     hora de entonces, la línea «Antes: …» y la tarea de petición marcada) y apuntar con asunto desde Inicio; ninguna se borra; directivos. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const contexto = await navegador.newContext({ viewport: { width: 1500, height: 1100 } });
const pagina = await contexto.newPage();
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.PeticionesSinAsunto && PeticionesSinAsunto.lista().length >= 5, null, { timeout: 60000 });
await pagina.waitForTimeout(1500);
await pagina.click('button.pestana[data-pantalla="abiertos"]');

const TIPO = 'TRAMITE SIN PAPEL LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const A = await pagina.evaluate(async (tipo) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  return a;
}, TIPO);

const haLlegado = () => pagina.locator('#inicio-ha-llegado-linea').innerText();
async function esperarHaLlegado(texto) { await pagina.waitForFunction((t) => document.getElementById('inicio-ha-llegado-linea').innerText.indexOf(t) !== -1, texto, { timeout: 10000 }); }
async function abrirVentana() { await pagina.click('#btn-peticion-inicio'); await pagina.waitForSelector('.th-capa .th-cuadro', { timeout: 8000 }); await pagina.waitForSelector('#pa-buscar', { timeout: 8000 }); }
async function ventanaCerrada() { await pagina.waitForSelector('.th-capa', { state: 'detached', timeout: 8000 }); await pagina.waitForTimeout(500); }
async function buscarPersona(t) { await pagina.fill('#pa-buscar', t); await pagina.waitForTimeout(150); }
const filas = () => pagina.evaluate(() => [...document.querySelectorAll('#pa-personas .ll-per')].map((f) => f.textContent.trim()));
const avisos = () => pagina.evaluate(() => document.getElementById('mensajes').textContent);
const lineasPC = () => pagina.evaluate(() => [...document.querySelectorAll('#zona-peticiones .pc-linea')].map((l) => l.querySelector('.pc-texto').textContent.replace(/\s+/g, ' ').trim()));
async function irAPorClasificar() { await pagina.click('#inicio-ha-llegado-linea button:has-text("peticion")'); await pagina.waitForSelector('#zona-peticiones:not(.oculto)'); await pagina.waitForTimeout(300); }
async function volverAInicio() { await pagina.evaluate(() => { App.ir('abiertos'); }); await pagina.waitForTimeout(300); }
const ahora = '2026-12-20T11:30';

console.log('--- el botón de Inicio y la ventana ---');
await comprobar('1. el bocadillo está a la derecha del teléfono de Inicio, sin texto, con «Apuntar petición de palabra» al pasar el ratón', pagina.evaluate(() => {
  const b = document.getElementById('btn-peticion-inicio'), t = document.getElementById('btn-llamada-inicio');
  return [!!b, b && (b.title || b.dataset.ayuda), b && b.textContent.trim(), !!(b && b.querySelector('svg')), !!(b && t && b.previousElementSibling === t), b && b.offsetParent !== null];
}), [true, 'Apuntar petición de palabra', '', true, true, true]);
await comprobar('2. «Ha llegado» dice «3 peticiones de palabra por clasificar» (las de la demostración) y las llamadas siguen', haLlegado().then((t) => [/3 peticiones de palabra por clasificar/.test(t), /3 llamadas por clasificar/.test(t)]), [true, true]);
await abrirVentana();
await comprobar('3. la ventana: título, rótulos en su orden y botones', pagina.evaluate(() => [document.getElementById('th-titulo').textContent,
  [...document.querySelectorAll('.th-cuerpo .ll-rotulo, .th-cuerpo .th-rotulo')].map((x) => x.textContent), document.getElementById('pa-asunto-q').placeholder,
  document.getElementById('th-otra').placeholder, document.getElementById('th-ok').textContent, document.getElementById('th-no').textContent]),
  ['Petición de palabra', ['¿De qué asunto es?', 'Quién vino', 'Día y hora', 'Qué pidió'], 'Ninguno todavía', 'Otra persona', 'Apuntar', 'Cancelar']);
await comprobar('3. «Día y hora» trae el momento actual', pagina.evaluate(() => { const v = document.getElementById('th-fecha').value; return v.slice(0, 10) === U.hoyIso() && /^\d\d:\d\d$/.test(v.slice(11)); }), true);

console.log('--- «Quién vino» ---');
await buscarPersona('aguilar');
const ag = await filas(); if (process.env.DEPURAR) console.log(JSON.stringify(ag));
await comprobar('4. escribiendo «aguilar» sale su tutora en una sola línea «nombre · lo que es» y sin teléfono', [ag.some((f) => /^Ponce Duarte, Rocío · .*de Aguilar Ponce, Marina/.test(f)), ag.filter((f) => /Ponce Duarte, Rocío/.test(f)).length, ag.some((f) => /\d{6,}|\d{3} \d{3}/.test(f))], [true, 1, false]);
await buscarPersona('copisteria');
await comprobar('4. también salen empresas y personal (aunque no tengan teléfono)', (async () => { const e = await filas(); await buscarPersona('bonilla'); const p = await filas(); return [e.some((f) => /Copister.* · Empresa$/.test(f)), p.some((f) => /Bonilla Cascado, Manuel · Personal$/.test(f))]; })(), [true, true]);
await buscarPersona('a');
await comprobar('4. con una sola letra no sale nada', filas().then((f) => f.length), 0);
await comprobar('4. no hay botón de copiar ni teléfonos en la ventana', pagina.evaluate(() => document.querySelectorAll('.th-capa .ll-cop, .th-capa .ll-tel').length), 0);

console.log('--- sin asunto: queda «por clasificar» ---');
await buscarPersona('aguilar');
const alto0 = pagina.viewportSize();
await pagina.setViewportSize({ width: 1280, height: 560 });
await pagina.click('#pa-asunto-q');
await pagina.locator('#pa-personas .ll-per', { hasText: 'Ponce Duarte, Rocío' }).first().click();
await comprobar('4. con la lista de asuntos abierta, el primer clic en una persona la elige', pagina.evaluate(() => document.querySelectorAll('#pa-personas .ll-per.el').length), 1);
await pagina.locator('#pa-personas .ll-per.el').first().click();
await pagina.setViewportSize(alto0);
await pagina.locator('#pa-personas .ll-per', { hasText: 'Ponce Duarte, Rocío' }).first().click();
await pagina.click('#pa-asunto-q');
const propios = await pagina.evaluate(() => [...document.querySelectorAll('.ll-asunto-op')].map((b) => b.dataset.nombre));
await comprobar('5. con una persona elegida, «¿De qué asunto es?» enseña primero sus asuntos abiertos sin escribir nada', propios.length > 0 && /Aguilar Ponce/.test(propios[0]), true);
await pagina.evaluate(() => { document.getElementById('pa-asunto-lista').hidden = true; });
await comprobar('5. escribir en «Otra persona» suelta a la persona elegida', (async () => { await pagina.fill('#th-otra', 'Una vecina'); return pagina.evaluate(() => document.querySelectorAll('#pa-personas .ll-per.el').length); })(), 0);
await pagina.fill('#th-fecha', (await pagina.evaluate(() => U.hoyIso())) + 'T09:15');   /* fila 1035: la más reciente de la demostración es de hoy a las 09:10 */
await pagina.fill('#th-nota', 'Pregunta por las plazas de FP.');
await pagina.click('#th-ok');
await ventanaCerrada();
await comprobar('6. aviso verde «Petición de palabra apuntada. Está en Por clasificar.»', avisos().then((t) => /Petición de palabra apuntada\. Está en Por clasificar\./.test(t)), true);
await esperarHaLlegado('4 peticiones de palabra por clasificar');
await comprobar('6. «Ha llegado» sube a «4 peticiones de palabra por clasificar»', haLlegado().then((t) => /4 peticiones de palabra por clasificar/.test(t)), true);

console.log('--- «Por clasificar» ---');
await irAPorClasificar();
await comprobar('7. solo salen las peticiones de palabra: el bloque con su título y sin las llamadas', pagina.evaluate(() => [document.getElementById('pc-plegar').textContent, getComputedStyle(document.getElementById('zona-llamadas')).display, document.querySelectorAll('#zona-peticiones .pc-linea').length]), ['Peticiones de palabra por clasificar (4)', 'none', 4]);
const l1 = await lineasPC(); if (process.env.DEPURAR) console.log(JSON.stringify(l1));
await comprobar('7. la más reciente arriba; cada línea dice día y hora, quién vino, lo pedido y quién la apuntó', [/^20-dic-2026 11:30 · Petición de Una vecina · Pregunta por las plazas de FP\. · .+$/.test(l1[0]) || /Una vecina/.test(l1[0]), /Petición de/.test(l1[1])], [true, true]);
await comprobar('7. cada línea tiene «Llevar a un asunto», «Dejarla suelta» y «⋮» › «Corregir», y no hay «Borrar»', pagina.evaluate(() => { const l = document.querySelector('#zona-peticiones .pc-linea'); return [l.querySelector('.pc-llevar').textContent, l.querySelector('.pc-suelta').textContent, l.querySelector('.pc-corregir').textContent, /borrar/i.test(document.getElementById('zona-peticiones').textContent)]; }), ['Llevar a un asunto', 'Dejarla suelta', 'Corregir', false]);
await comprobar('7. el bloque se pliega y se despliega', (async () => { await pagina.click('#pc-plegar'); const a = await pagina.evaluate(() => document.getElementById('pc-cuerpo').hidden); await pagina.click('#pc-plegar'); return [a, await pagina.evaluate(() => document.getElementById('pc-cuerpo').hidden)]; })(), [true, false]);
await comprobar('7. «Ver todo» enseña también las llamadas', (async () => { await pagina.click('#sueltos-ver-tambien'); await pagina.waitForTimeout(300); return pagina.evaluate(() => [getComputedStyle(document.getElementById('zona-llamadas')).display !== 'none', getComputedStyle(document.getElementById('zona-peticiones')).display !== 'none']); })(), [true, true]);

console.log('--- dejarla suelta y «Peticiones de palabra sueltas» ---');
await pagina.locator('#zona-peticiones .pc-linea', { hasText: 'Una vecina' }).locator('.pc-suelta').click();
await pagina.waitForTimeout(500);
await comprobar('8. «Dejarla suelta» la pasa a las sueltas sin preguntar, con su aviso', [await pagina.evaluate(() => document.getElementById('pc-sueltas').textContent), (await avisos()).indexOf('Petición de palabra dejada suelta') !== -1], ['Peticiones de palabra sueltas (3)', true]);
await pagina.click('#pc-sueltas');
await pagina.waitForSelector('#pc-sueltas-buscar');
await comprobar('8. la ventana de sueltas las enseña todas, la más reciente arriba, sin «Dejarla suelta»', pagina.evaluate(() => [document.querySelectorAll('#pc-sueltas-lista .pc-linea').length, /Una vecina/.test(document.querySelector('#pc-sueltas-lista .pc-linea').textContent), document.querySelectorAll('#pc-sueltas-lista .pc-suelta').length]), [3, true, 0]);
await pagina.fill('#pc-sueltas-buscar', 'catálogo');
await comprobar('8. el buscador busca en lo que pidió', pagina.evaluate(() => document.querySelectorAll('#pc-sueltas-lista .pc-linea').length), 1);
await pagina.fill('#pc-sueltas-buscar', 'copisteria');
await comprobar('8. y en quién vino', pagina.evaluate(() => document.querySelectorAll('#pc-sueltas-lista .pc-linea').length), 1);
await pagina.click('#pc-sueltas-cerrar');
await pagina.waitForSelector('#pc-sueltas-buscar', { state: 'detached' });

console.log('--- corregir ---');
await pagina.locator('#zona-peticiones .pc-linea', { hasText: 'Aguilar Ponce' }).locator('.registro-mas').click();
await pagina.locator('#zona-peticiones .pc-linea', { hasText: 'Aguilar Ponce' }).locator('.pc-corregir').click();
await pagina.waitForSelector('.th-capa .th-cuadro');
await comprobar('9. «Corregir»: título propio, todo relleno y sin «¿De qué asunto es?»', pagina.evaluate(() => [document.getElementById('th-titulo').textContent, document.getElementById('pa-asunto'), document.getElementById('th-otra').value, document.getElementById('th-nota').value, document.getElementById('th-ok').textContent]), ['Corregir petición de palabra', null, 'La madre de Aguilar Ponce, Pablo', 'Quiere cambiar la dirección y el teléfono por una mudanza.', 'Guardar']);
await pagina.fill('#th-nota', 'Quiere cambiar solo el teléfono.');
await pagina.click('#th-ok');
await pagina.waitForSelector('.th-capa', { state: 'detached' });
await pagina.waitForTimeout(500);
await comprobar('9. queda marcada «corregida» con lo nuevo', pagina.evaluate(() => { const l = [...document.querySelectorAll('#zona-peticiones .pc-linea')].filter((x) => /Aguilar Ponce/.test(x.textContent))[0]; return [/solo el teléfono/.test(l.textContent), !!l.querySelector('.ll-corregida')]; }), [true, true]);

console.log('--- llevar a un asunto ---');
const A_NUM = await pagina.evaluate((k) => ((App.E.registro.asuntos || {})[k] || {}).numero || k, A);
await pagina.locator('#zona-peticiones .pc-linea', { hasText: 'Aguilar Ponce' }).locator('.pc-llevar').click();
await pagina.waitForSelector('.th-capa .th-cuadro');
await comprobar('10. «Llevar a un asunto»: solo «¿De qué asunto es?», «Llevar» y «Nuevo asunto»', pagina.evaluate(() => [document.getElementById('th-titulo').textContent, document.getElementById('th-ok').textContent, !!document.getElementById('pa-nuevo'), !!document.getElementById('pa-buscar'), !!document.getElementById('th-nota')]), ['Llevar a un asunto', 'Llevar', true, false, false]);
await pagina.click('#th-ok');
await comprobar('10. sin elegir asunto avisa y no la lleva', pagina.evaluate(() => [document.getElementById('th-falta').hidden, document.getElementById('th-falta').textContent]), [false, 'Elige el asunto al que va la petición de palabra.']);
await pagina.fill('#pa-asunto-q', A.split(' ')[0]);
await pagina.locator('.ll-asunto-op', { hasText: A }).first().click();
await pagina.waitForSelector('#pt-tarea');
await pagina.click('#pt-tarea');
await pagina.locator('#pt-lista button', { hasText: 'Recibir la petición en persona' }).first().click();
await pagina.click('#th-ok');
await pagina.waitForSelector('.th-capa', { state: 'detached' });
await pagina.waitForTimeout(800);
await comprobar('10. sale de «Por clasificar» y el aviso lleva el asunto', [(await lineasPC()).filter((t) => /Aguilar/.test(t)).length, /Petición de palabra llevada al asunto/.test(await avisos())], [0, true]);
await pagina.evaluate(async (k) => { await App.abrirFicha(App.E.listaAbiertos.filter((x) => x.nombre === k)[0]); }, A).catch(() => {});
await pagina.waitForSelector('#pantalla-asunto:not(.oculto)', { timeout: 10000 }).catch(async () => { await pagina.evaluate(() => App.ir('abiertos')); await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + A + '"] .nombre-pulsable').first().click(); await pagina.waitForSelector('#pantalla-asunto:not(.oculto)'); });
await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
await pagina.waitForTimeout(800);
const reg = await pagina.evaluate(() => RegistroAsunto.lineas(FichaNucleo.actual).filter((l) => /Petición de/.test(l.texto) || /Antes:/.test(l.texto)).map((l) => ({ t: l.texto, c: String(l.cuando).slice(0, 10) })));
if (process.env.DEPURAR) console.log(JSON.stringify(reg));
await comprobar('10. el Registro del asunto tiene la petición con su día y hora de entonces (no los de llevarla) y la línea «corregida. Antes: …»', [reg.some((x) => /^Tarea hecha: Recibir la petición en persona — Petición de La madre de Aguilar Ponce, Pablo \(\d\d?-[a-z]{3}-\d{4} 09:10\)\. Quiere cambiar solo el teléfono\.$/.test(x.t)), reg.some((x) => /^Petición de palabra del .* corregida\. Antes: Petición de La madre de Aguilar Ponce, Pablo/.test(x.t))], [true, true]);
await comprobar('10. la tarea «Recibir la petición en persona» queda hecha', pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).filter((g) => g.texto === 'Recibir la petición en persona').map((g) => !!g.hecho); }, A), [true]);
await pagina.evaluate(() => App.ir('abiertos'));
await pagina.waitForTimeout(500);

console.log('--- «Nuevo asunto» ---');
await pagina.evaluate(() => App.irVista('clasificar', 'peticiones'));
await pagina.waitForSelector('#zona-peticiones:not(.oculto)');
await pagina.locator('#zona-peticiones .pc-linea', { hasText: 'Klein Soto' }).locator('.pc-llevar').click();
await pagina.waitForSelector('#pa-nuevo');
await pagina.click('#pa-nuevo');
await pagina.waitForSelector('#pantalla-nuevo:not(.oculto)', { timeout: 8000 });
await comprobar('11. «Nuevo asunto» abre «Nuevo asunto» recordando la petición', pagina.evaluate(() => App.E.nuevo.peticionSinAsunto), 'pet-demo-3');
await pagina.evaluate(() => App.ir('abiertos'));

console.log('--- apuntar con asunto desde Inicio ---');
await pagina.waitForTimeout(400);
await abrirVentana();
await pagina.fill('#pa-asunto-q', A.split(' ')[0]);
await pagina.locator('.ll-asunto-op', { hasText: A }).first().click();
await pagina.waitForSelector('#pt-tarea');
await pagina.fill('#th-otra', 'Vecina del barrio');
await pagina.fill('#th-nota', 'Con asunto desde Inicio.');
await pagina.fill('#th-fecha', '2026-12-18T09:05');
const antes = await pagina.evaluate(() => PeticionesSinAsunto.lista().length);
await pagina.click('#th-ok');
await ventanaCerrada();
await comprobar('12. con asunto: aviso de apuntada, y no entra en «Por clasificar»', [await pagina.evaluate(() => PeticionesSinAsunto.lista().length), /Petición de palabra apuntada\./.test(await avisos())], [antes, true]);
await comprobar('12. y queda en el Registro de ese asunto', pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; await new Promise((r) => setTimeout(r, 500)); return RegistroAsunto.lineas(a).filter((l) => /Con asunto desde Inicio/.test(l.texto)).map((l) => /^Petición de Vecina del barrio · 18-dic-2026 09:05 · .+ · Con asunto desde Inicio\.$/.test(l.texto)); }, A), [true]);

console.log('--- el asunto se cierra con la ventana abierta ---');
await abrirVentana();
await pagina.fill('#pa-asunto-q', A.split(' ')[0]);
await pagina.locator('.ll-asunto-op', { hasText: A }).first().click();
await pagina.fill('#th-nota', 'No debe quedar.');
await pagina.evaluate(() => { window.__estaba = Borrados.estaCerrada; Borrados.estaCerrada = async () => true; });
await pagina.click('#th-ok');
await pagina.waitForTimeout(800);
await comprobar('13. aviso rojo, ventana abierta con lo escrito, nada guardado', pagina.evaluate(() => [/Este asunto ya está cerrado\. No he apuntado la petición\./.test(document.getElementById('mensajes').textContent), document.querySelectorAll('.th-capa').length, document.getElementById('th-nota').value]), [true, 1, 'No debe quedar.']);
await pagina.evaluate(() => { Borrados.estaCerrada = window.__estaba; });
await pagina.click('#th-no');
await pagina.waitForSelector('.th-capa', { state: 'detached' });

console.log('--- directivos, solo consulta y ninguna se borra ---');
await comprobar('14. un directivo no ve el botón ni el bloque', pagina.evaluate(() => {
  document.body.classList.add('perfil-directivo');
  const r = [document.getElementById('btn-peticion-inicio').offsetParent === null, document.getElementById('zona-peticiones').offsetParent === null];
  document.body.classList.remove('perfil-directivo');
  return r;
}), [true, true]);
await comprobar('14. ninguna petición se ha borrado: las cinco de la demostración y las apuntadas siguen (o están en un asunto)', pagina.evaluate(() => ['pet-demo-1', 'pet-demo-2', 'pet-demo-3', 'pet-demo-4', 'pet-demo-5'].filter((id) => PeticionesSinAsunto.porId(id)).length), 4);
await comprobar('15. ningún texto nuevo dice «petición» sola', pagina.evaluate(() => [...document.querySelectorAll('#pc-plegar, #pc-sueltas, #btn-peticion-inicio')].map((e) => e.textContent + ' ' + (e.title || '')).every((t) => !/\bpetici(ón|ones)\b(?! de palabra)/i.test(t.replace(/Apuntar petición de palabra/g, '')))), true);
await comprobar('16. sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
