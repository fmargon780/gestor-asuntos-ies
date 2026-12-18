/* Prueba de la fila 1020 de docs/COLA.md (docs/1020-ACCION-DESDE-AJUSTES.md): la guía de un tipo «sin hitos», a toda la pantalla (Ajustes del tipo),
   pone las acciones de las tareas como el asunto con «Guía» encendida, y «Guardar y llevar a los asuntos abiertos» guarda y la lleva.
   Con Chromium real y los datos inventados (?demo=1&auto=1&aula=1): «IPASEN ALUMNADO» (tareas con papel, sin asuntos abiertos) y
   «EXPULSIÓN AULA CONVIVENCIA» (tres asuntos abiertos, lista de tareas). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1100 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  if (JSON.stringify(real) !== JSON.stringify(esperado)) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const IPASEN = 'IPASEN ALUMNADO', AULA = 'EXPULSIÓN AULA CONVIVENCIA';
await pagina.waitForFunction(([i, t]) => window.Demo && !Demo.montando && GuiasDelCentro.pasosDe(i).some((p) => p.listaDeTareas) && App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 3 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), [IPASEN, AULA], { timeout: 40000 });

const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const guion = (t) => pagina.evaluate((x) => JSON.parse(JSON.stringify(GuiasDelCentro.pasosDe(x).filter((p) => p.listaDeTareas)[0].guion)), t);
const abrir = async (t) => { pagina.evaluate((x) => GuiasDelCentro.escribir(x, {}), t); await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila'); };
const fila = (n) => pagina.locator('#gsh-lista .gsh-fila').nth(n);
const cerrada = () => pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
const cancelar = async () => { await pagina.click('#gsh-cancelar'); await cerrada(); };
const marcas = (n) => fila(n).locator('.gsh-marca').allTextContents();
const nunca = (sel) => pagina.locator(sel).count();

console.log('--- la tarea sin papel ofrece «+ Acción»; la que lo tiene, lo de siempre ---');
await abrir(IPASEN);
await fila(0).click();
await comprobar('1. una tarea sin papel ni acción: «+ Acción», sin «Papel» ni casilla de copiar', Promise.all([nunca('#gsh-mas-accion'), nunca('#gsh-der .gsh-papel'), nunca('#gsh-d-copiar'), pagina.locator('#gsh-der .gsh-accion .etiqueta').innerText()]), [1, 0, 0, 'Acción']);
await fila(2).click();
await comprobar('1. una tarea con papel sigue con su papel y su casilla, sin «+ Acción»', Promise.all([nunca('#gsh-mas-accion'), nunca('#gsh-der .gsh-papel'), nunca('#gsh-d-copiar'), nunca('#gsh-recorrido')]), [0, 1, 1, 1]);
await pagina.locator('#gsh-d-copiar').check();
await comprobar('1. con la casilla puesta sigue sin «+ Acción» y enseña la carpeta', Promise.all([nunca('#gsh-mas-accion'), nunca('#gsh-copiar-form .tcp-elegir')]), [0, 1]);
await pagina.locator('#gsh-d-copiar').click();   /* al desmarcarla la casilla desaparece: no se puede esperar a verla sin marcar */
await comprobar('1. al desmarcarla, desaparecen la casilla y el desplegable y sale «+ Acción»', Promise.all([nunca('#gsh-mas-accion'), nunca('#gsh-d-copiar'), nunca('#gsh-der .gsh-papel')]), [1, 0, 0]);
await cancelar();

console.log('--- poner una acción, igual que en el asunto ---');
await abrir(IPASEN);
await fila(0).click();
await pagina.click('#gsh-mas-accion');
await comprobar('2. «+ Acción» abre «¿Qué acción lleva esta tarea?», con sus dos bloques y «No encuentro…»', pagina.evaluate(() => {
  const p = document.querySelector('#gsh-der .ay-panel');
  return [p.querySelector('h4').textContent, Array.from(p.querySelectorAll('.ay-bloque-rotulo')).map((x) => x.textContent), !!p.querySelector('[data-ay-noesta]'), p.querySelectorAll('[data-ay-pon]').length > 15];
}), ['¿Qué acción lleva esta tarea?', ['Con un documento', 'Sin documento'], true, true]);
await pagina.click('#gsh-der [data-ay-pon="registrar"]');
await comprobar('2. «Registrar»: su nombre, su línea y sus preguntas con todas las respuestas', pagina.evaluate(() => {
  const p = document.querySelector('#gsh-der .ay-panel');
  return [p.querySelector('h4').textContent, !!p.querySelector('[data-ay-doc]'), p.querySelectorAll('input[data-ay-q="sentido"]').length, !!p.querySelector('[data-ay-cambiar]'), !!p.querySelector('[data-ay-quitar]'), !!p.querySelector('[data-ay-cerrar]')];
}), ['Registrar', true, 2, true, true, false]);
await pagina.fill('#gsh-der [data-ay-doc]', 'SOLICITUD DE CREDENCIAL');
await pagina.press('#gsh-der [data-ay-doc]', 'Tab');
await pagina.locator('#gsh-der input[data-ay-q="sentido"]').first().check();
await comprobar('2. la marca de la izquierda lleva la acción y su documento', marcas(0), ['Registrar · SOLICITUD DE CREDENCIAL', 'Cómo se hace']);
await comprobar('2. el mapa se vuelve a dibujar con la tarea con acción (borde continuo)', pagina.locator('#gsh-mapa .gmd-caja').evaluateAll((l) => l.map((c) => c.classList.contains('con-ayuda'))), [true, true, true, true, false]);
await comprobar('2. nada llega a la guía del tipo hasta «Guardar»', guion(IPASEN).then((g) => g.filter((x) => x.ayuda).length), 0);
await pagina.click('#gsh-der [data-ay-cambiar]');
await comprobar('3. «Cambiar de acción» enseña otra vez la lista', pagina.locator('#gsh-der [data-ay-pon]').count().then((n) => n > 15), true);
await pagina.click('#gsh-der [data-ay-cerrar]');
await comprobar('3. «Cerrar» deja la acción de antes, con su respuesta', marcas(0), ['Registrar · SOLICITUD DE CREDENCIAL', 'Cómo se hace']);
await pagina.click('#gsh-der [data-ay-quitar]');
await comprobar('3. «Quitar la acción» la quita y vuelve «+ Acción»', Promise.all([marcas(0), nunca('#gsh-mas-accion')]), [['Cómo se hace'], 1]);
await cancelar();
await abrir(IPASEN);
await comprobar('4. «Cancelar» no guarda nada: al volver a abrir, la tarea sigue sin acción', guion(IPASEN).then((g) => g.filter((x) => x.ayuda).length), 0);
await fila(0).click();
await pagina.click('#gsh-mas-accion');
await pagina.click('#gsh-der [data-ay-pon="registrar"]');
await pagina.fill('#gsh-der [data-ay-doc]', 'SOLICITUD DE CREDENCIAL');
await pagina.press('#gsh-der [data-ay-doc]', 'Tab');
await pagina.click('#gsh-guardar');
await cerrada();
await pagina.waitForTimeout(400);
await comprobar('4. «Guardar» la guarda en la guía del tipo', guion(IPASEN).then((g) => [g[0].ayuda && g[0].ayuda.tipo, g[0].ayuda && g[0].ayuda.doc]), ['registrar', 'SOLICITUD DE CREDENCIAL']);
await abrir(IPASEN);
await comprobar('4. al volver a abrir, está', marcas(0), ['Registrar · SOLICITUD DE CREDENCIAL', 'Cómo se hace']);
await comprobar('4. sin asuntos abiertos del tipo, «Guardar y llevar…» sale apagado, con su nota', Promise.all([
  esperar(() => document.getElementById('gsh-llevar-nota') && document.getElementById('gsh-llevar-nota').textContent !== '').then(() => true),
  pagina.evaluate(() => [document.getElementById('gsh-guardar-llevar').disabled, document.getElementById('gsh-llevar-nota').textContent])]), [true, [true, 'No hay asuntos abiertos de este tipo']]);
await cancelar();

console.log('--- «Guardar y llevar a los asuntos abiertos» ---');
const asuntos = await pagina.evaluate(async (t) => {   /* los tres, como lista de tareas (el de antes de la pasada tiene hitos: se rehace) */
  const claves = App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).map((a) => a.nombre).slice(0, 3);
  for (const c of claves) if (!AsuntoSinHitos.es(await Hitos.hitosDe(c))) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); }
  return claves;
}, AULA);
for (const k of asuntos) {   /* abrir cada uno una vez: recibe la guía */
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + k + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(400);
}
const gAula = await guion(AULA);
const N = gAula.findIndex((g) => !g.papel && !g.rotulo);   /* una tarea sin papel: donde se pone la acción */
const hecha = await pagina.evaluate(async ([b, t, n]) => {   /* el segundo asunto: esa tarea, hecha */
  const g = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion;
  let id = '';
  await Hitos.cambiar((d) => {
    const h = AsuntoSinHitos.hitoDe(d.porAsunto[b].hitos);
    const x0 = h.guionPropio.filter((x) => x.origenGuia === g[n].id)[0];
    id = x0.id;
    h.guionHecho = h.guionHecho || {}; h.guionHecho[x0.id] = { hecho: true };
    return d;
  });
  return id;
}, [asuntos[1], AULA, N]);
const ayudaDe = (k, n) => pagina.evaluate(async ([c, i]) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); const x = h.guionPropio.filter((y) => y.origenGuia)[i]; return x && x.ayuda ? x.ayuda.tipo : null; }, [k, n]);
await pagina.evaluate(() => App.ir('abiertos'));
await abrir(AULA);
await fila(N).click();
await pagina.click('#gsh-mas-accion');
await pagina.click('#gsh-der [data-ay-pon="pagar"]');
await esperar(() => !document.getElementById('gsh-guardar-llevar').disabled);
await comprobar('5. en la cabecera, junto a «Guardar», sale «Guardar y llevar a los asuntos abiertos» y está activo', pagina.evaluate(() => {
  const b = document.getElementById('gsh-guardar-llevar'), g = document.getElementById('gsh-guardar');
  return [b.textContent, b.disabled, b.getBoundingClientRect().top < 120, g.parentNode === b.parentNode];
}), ['Guardar y llevar a los asuntos abiertos', false, true, true]);
await pagina.click('#gsh-guardar-llevar');
await pagina.waitForSelector('.gsh-confirma');
await comprobar('5. antes pide confirmar: cuántos asuntos, y «Guardar y llevar» / «Ahora no»', pagina.evaluate(() => {
  const c = document.querySelector('.gsh-confirma');
  return [c.querySelector('p').textContent.indexOf('Se guardará la guía y se pondrá al día los 3 asuntos abiertos de ') === 0, c.querySelector('#gsh-llevar-si').textContent, c.querySelector('#gsh-llevar-no').textContent];
}), [true, 'Guardar y llevar', 'Ahora no']);
await pagina.click('#gsh-llevar-no');
await comprobar('5. «Ahora no» vuelve a la pantalla sin guardar nada', Promise.all([nunca('.gsh-confirma'), nunca('#gsh-lista .gsh-fila'), guion(AULA).then((g) => g.filter((x) => x.ayuda).length), ayudaDe(asuntos[0], N)]), [0, 3, 0, null]);
await pagina.click('#gsh-guardar-llevar');
await pagina.waitForSelector('#gsh-llevar-si');
await pagina.click('#gsh-llevar-si');
await cerrada();
await esperar(() => [...document.querySelectorAll('#mensajes .mensaje')].some((m) => /La guía ha llegado a \d asuntos? abiertos?/.test(m.textContent)));
await comprobar('6. se guarda en la guía y sale el aviso verde de la fila 1018', Promise.all([guion(AULA).then((g) => g[N].ayuda && g[N].ayuda.tipo), pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje')].filter((m) => /La guía ha llegado/.test(m.textContent))[0].textContent.trim())]), ['pagar', 'La guía ha llegado a 3 asuntos abiertos.']);
const tareaHecha = await pagina.evaluate(async ([b, id]) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(b)); const x = h.guionPropio.filter((y) => y.id === id)[0]; return [!!x.ayuda, (h.guionHecho[id] || {}).hecho]; }, [asuntos[1], hecha]);
await comprobar('6. los abiertos reciben la acción en la tarea sin hacer', Promise.all([ayudaDe(asuntos[0], N), ayudaDe(asuntos[2], N)]), ['pagar', 'pagar']);
await comprobar('6. la tarea ya hecha no cambia', tareaHecha, [false, true]);

console.log('--- solo consultar ---');
await pagina.evaluate(() => { window.__activoAntes = SoloConsulta.activo; SoloConsulta.activo = () => true; });
await abrir(AULA);
await fila(N).click();
await comprobar('7. con «solo consultar» no sale «Guardar y llevar…» ni «+ Acción»', Promise.all([nunca('#gsh-guardar-llevar'), nunca('#gsh-mas-accion'), nunca('#gsh-der .ay-panel')]), [0, 0, 0]);
await cancelar();
await pagina.evaluate(() => { SoloConsulta.activo = window.__activoAntes; });

await comprobar('sin errores de consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' comprobación(es) fallan.'); process.exit(1); }
console.log('\nTodas las comprobaciones de la acción desde Ajustes pasan.');
