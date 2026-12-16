/* Prueba de la fila 990 de docs/COLA.md (docs/990-PETICION-DESDE-LA-CABECERA.md): «Apuntar petición de palabra» desde la cabecera del asunto.
   El bocadillo a la derecha del teléfono, la ventana («¿Es de una tarea?», «Quién vino», «Día y hora», «Qué pidió», «Apuntar»), lo que queda
   en el Registro con o sin tarea, la tarea de «Recibir una petición de palabra» que se marca sola, el asunto cerrado con la ventana abierta,
   «solo consulta» y el asunto con hitos. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1200 } });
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
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 40000 });

const TIPO = 'TRAMITE SIN PAPEL LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const A = await pagina.evaluate(async (tipo) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  return a;
}, TIPO);

async function abrirFicha(clave, lista) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  if (lista) await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForSelector('.pc-boton-cabecera', { timeout: 10000 });
  await pagina.waitForTimeout(700);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const fila = (n) => pagina.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const lineaVerde = (n) => fila(n).locator('.guion-hecha-linea').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').trim()));
const hechas = () => pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).map((g) => !!g.hecho); }, A);
const registro = (frase) => pagina.evaluate((f) => RegistroAsunto.lineas(FichaNucleo.actual).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), frase);
const todoElRegistro = () => pagina.evaluate(() => RegistroAsunto.lineas(FichaNucleo.actual).map((l) => l.texto));
async function abrirVentana() {
  await pagina.locator('.pc-boton-cabecera').click();
  await esperar(() => document.querySelector('.th-capa .th-cuadro'));
}
async function apuntar() {
  await pagina.locator('#th-ok').click();
  await esperar(() => !document.querySelector('.th-capa'));
  await pagina.waitForTimeout(600);
}
async function elegirTarea(texto) {
  await pagina.locator('#pt-tarea').click();
  await pagina.locator('#pt-lista button', { hasText: texto }).first().click();
}
const TAREA = 'Recibir la petición en persona';
const N = 9;

console.log('--- el botón de la cabecera (asunto de lista de tareas) ---');
await abrirFicha(A, true);
await comprobar('1. hay un bocadillo sin texto, con «Apuntar petición de palabra» al pasar el ratón, justo a la derecha del teléfono y antes de «Ruta»', pagina.evaluate(() => {
  const b = document.querySelector('.pc-boton-cabecera'), t = document.querySelector('.ll-boton-cabecera');
  return [b.title || b.dataset.ayuda, b.textContent.trim(), !!b.querySelector('svg'), b.previousElementSibling === t, b.parentNode.nextElementSibling.id, b.offsetWidth === t.offsetWidth || Math.abs(b.offsetWidth - t.offsetWidth) <= 2];
}), ['Apuntar petición de palabra', '', true, true, 'ficha-ruta', true]);

console.log('--- la ventana ---');
await abrirVentana();
await comprobar('2. título, rótulos y botones; «¿Es de una tarea?» sale porque el asunto tiene tareas', pagina.evaluate(() => [
  document.querySelector('#th-titulo').textContent,
  [...document.querySelectorAll('.th-capa .th-cuerpo .ll-rotulo, .th-capa .th-cuerpo .th-rotulo')].map((x) => x.textContent),
  document.querySelector('#th-ok').textContent, document.querySelector('#th-no').textContent]),
  ['Petición de palabra', ['¿Es de una tarea?', 'Quién vino', 'Día y hora', 'Qué pidió'], 'Apuntar', 'Cancelar']);
await comprobar('2. «¿Es de una tarea?» empieza en «Ninguna» y, en una lista de tareas, enseña directamente las tareas', (async () => {
  const antes = await texto(pagina.locator('#pt-tarea'));
  await pagina.locator('#pt-tarea').click();
  const op = await pagina.evaluate(() => [...document.querySelectorAll('#pt-lista button')].map((b) => b.textContent));
  await pagina.locator('#pt-tarea').click();
  return [antes.replace(/[▴▾]/g, '').trim(), op[0], op.length > 3, op.filter((t) => /^[▸▾]/.test(t)).length];
})(), ['Ninguna', 'Ninguna', true, 0]);
const opciones = await pagina.evaluate(() => [...document.querySelectorAll('#th-persona option')].map((o) => o.textContent));
await comprobar('2. «Quién vino»: sin nadie, personas con su papel y «Otra persona»', [opciones[0], opciones[opciones.length - 1], opciones.filter((t) => /\(.+\)$/.test(t)).length > 0], ['Sin decir', 'Otra persona', true]);
await comprobar('2. «Día y hora» trae el momento actual', pagina.evaluate(() => { const v = document.querySelector('#th-fecha').value; return v.slice(0, 10) === U.hoyIso() && /^\d\d:\d\d$/.test(v.slice(11)); }), true);
const reg0 = (await todoElRegistro()).length;
await pagina.locator('#th-no').click();
await esperar(() => !document.querySelector('.th-capa'));
await comprobar('2. «Cancelar» no apunta nada', [(await todoElRegistro()).length, (await hechas())[N]], [reg0, false]);

console.log('--- sin tarea ---');
await abrirVentana();
await pagina.locator('#th-persona').selectOption('otra');
await pagina.locator('#th-otra').fill('Rosa Campos (madre)');
await pagina.locator('#th-fecha').fill('2026-12-14T09:15');
await pagina.locator('#th-nota').fill('cambiar dirección y teléfono');
const hechasAntes = await hechas();
await apuntar();
await comprobar('3. sin tarea: el Registro dice persona, día y hora escritos, quien apunta y lo pedido', (await registro('cambiar dirección y teléfono')).map((t) => /^Petición de Rosa Campos \(madre\) · 14-dic-2026 09:15 · .+ · cambiar dirección y teléfono$/.test(t)), [true]);
await comprobar('3. sin tarea: ninguna tarea cambia', await hechas(), hechasAntes);
await comprobar('3. aviso verde «Petición de palabra apuntada.»', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje')].map((x) => x.textContent).some((t) => t.indexOf('Petición de palabra apuntada.') !== -1)), true);
await comprobar('3. la línea del Registro lleva el día escrito en la ventana (no el del guardado)', pagina.evaluate(() => RegistroAsunto.lineas(FichaNucleo.actual).filter((l) => l.texto.indexOf('cambiar dirección y teléfono') !== -1).map((l) => String(l.cuando).slice(0, 10))), ['2026-12-14']);

console.log('--- en blanco ---');
await abrirVentana();
await pagina.locator('#th-fecha').fill('2026-12-13T08:05');
await apuntar();
await comprobar('4. todo en blanco: «Petición de palabra · <día hora> · <quien>»', (await registro('13-dic-2026 08:05')).map((t) => /^Petición de palabra · 13-dic-2026 08:05 · .+$/.test(t)), [true]);

console.log('--- con la tarea «Recibir una petición de palabra» ---');
await abrirVentana();
await elegirTarea(TAREA);
await comprobar('5. el botón muestra la tarea elegida', texto(pagina.locator('#pt-tarea')).then((t) => t.replace(/[▴▾]/g, '').trim()), TAREA);
await pagina.locator('#th-persona').selectOption('otra');
await pagina.locator('#th-otra').fill('Sofía Vidal (abuela)');
await pagina.locator('#th-fecha').fill('2026-12-15T10:40');
await pagina.locator('#th-nota').fill('pide el certificado');
const antes5 = (await registro('pide el certificado')).length;
await apuntar();
await comprobar('5. la tarea queda hecha con su línea verde, como desde su botón', [(await hechas())[N], (await lineaVerde(N)).map((t) => /^✔ Petición de Sofía Vidal \(abuela\) · 15-dic-2026 10:40 · .+ · pide el certificado$/.test(t))], [true, [true]]);
await comprobar('5. y en el Registro hay una sola línea de esa petición', [antes5, (await registro('pide el certificado')).length], [0, 1]);
await comprobar('5. aviso «Petición de palabra apuntada y tarea marcada.»', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje')].map((x) => x.textContent).some((t) => t.indexOf('apuntada y tarea marcada') !== -1)), true);
await fila(N).locator('.ash-casilla').uncheck();
await esperar((n) => !document.querySelectorAll('#ficha-guia .ash-tarea')[n].classList.contains('hecha'), N);
await pagina.waitForTimeout(600);
await comprobar('5. desmarcar la tarea quita la línea verde y el Registro conserva la petición', [await lineaVerde(N), (await registro('pide el certificado')).length > 0], [[], true]);

console.log('--- con una tarea que ya estaba hecha, y con otra tarea ---');
await fila(N).locator('.ash-casilla').check();
await pagina.waitForTimeout(600);
await abrirVentana();
await elegirTarea(TAREA + ' (hecha)'.slice(0, 0));
await pagina.locator('#th-nota').fill('segunda visita');
await apuntar();
await comprobar('6. si la tarea de petición ya está hecha, solo queda la línea del Registro, nombrándola, y la tarea sigue sin datos', [(await registro('segunda visita')).map((t) => /· segunda visita · tarea: Recibir la petición en persona$/.test(t)), await lineaVerde(N)], [[true], []]);
const OTRA = await pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).filter((g) => g.accion !== 'peticion' && !g.pregunta)[0].texto; }, A);
const hechas6 = await hechas();
await abrirVentana();
await elegirTarea(OTRA);
await pagina.locator('#th-nota').fill('otra tarea distinta');
await apuntar();
await comprobar('6. con otra tarea no se marca nada y el Registro la nombra', [(await registro('otra tarea distinta')).map((t) => t.endsWith('· tarea: ' + OTRA)), await hechas()], [[true], hechas6]);

console.log('--- el asunto se cierra con la ventana abierta ---');
await abrirVentana();
await pagina.locator('#th-nota').fill('no debe quedar');
await pagina.evaluate(() => { window.__estaba = Borrados.estaCerrada; Borrados.estaCerrada = async () => true; });
const reg7 = (await todoElRegistro()).length;
await pagina.locator('#th-ok').click();
await pagina.waitForTimeout(800);
await comprobar('7. aviso rojo, la ventana sigue abierta con lo escrito y no se apunta nada', [await pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje')].map((x) => x.textContent).some((t) => t.indexOf('Este asunto ya está cerrado. No he apuntado la petición.') !== -1)),
  await pagina.locator('.th-capa').count(), await pagina.locator('#th-nota').inputValue(), (await todoElRegistro()).length], [true, 1, 'no debe quedar', reg7]);
await pagina.evaluate(() => { Borrados.estaCerrada = window.__estaba; });
await pagina.locator('#th-no').click();
await esperar(() => !document.querySelector('.th-capa'));

console.log('--- solo consulta ---');
await pagina.evaluate(() => { window.__sc = SoloConsulta.activo; SoloConsulta.activo = () => true; FichaNucleo.pintarCabecera && 0; });
await comprobar('8. en solo consulta, un botón nuevo sale apagado', pagina.evaluate(() => PeticionCabecera.boton().disabled), true);
await pagina.evaluate(() => { SoloConsulta.activo = window.__sc; });

console.log('--- la tarea con su botón sigue como antes y el teléfono no cambia ---');
await comprobar('9. «Apuntar la petición» y el teléfono siguen en su sitio', pagina.evaluate((n) => [document.querySelectorAll('.ll-boton-cabecera').length, document.querySelectorAll('#ficha-guia .ash-tarea')[n].querySelector('.ay-boton') ? 1 : 0, (document.querySelector('.ll-boton-cabecera').title || document.querySelector('.ll-boton-cabecera').dataset.ayuda)], N), [1, 0, 'Apuntar llamada']);

console.log('--- un asunto con hitos ---');
await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
await pagina.waitForTimeout(400);
await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto*="SANCION Fuentes Calvo"] .tarjeta-nombre').first().click();
await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
await pagina.waitForSelector('.pc-boton-cabecera', { timeout: 10000 });
await pagina.waitForTimeout(700);
await comprobar('10. el bocadillo está también en el asunto con hitos', pagina.locator('.pc-boton-cabecera').count(), 1);
await abrirVentana();
await pagina.locator('#pt-tarea').click();
await comprobar('10. «¿Es de una tarea?» enseña primero los hitos (sin sus tareas) y, al pulsar uno, sus tareas', (async () => {
  const hitos = await pagina.evaluate(() => [...document.querySelectorAll('#pt-lista button.ll-hito')].map((b) => b.textContent));
  const antes = await pagina.locator('#pt-lista button.ll-ta').count();
  await pagina.locator('#pt-lista button.ll-hito').first().click();
  const despues = await pagina.locator('#pt-lista button.ll-ta').count();
  return [hitos.length > 0, antes, despues > 0];
})(), [true, 0, true]);
await pagina.locator('#th-no').click();
await esperar(() => !document.querySelector('.th-capa'));

console.log('--- texto ---');
await comprobar('11. ningún texto nuevo dice «petición» sola: siempre «petición de palabra»', pagina.evaluate(() => [PeticionCabecera.TEXTO, PeticionCabecera.avisoDe(false), PeticionCabecera.avisoDe(true)].every((t) => /petición de palabra/i.test(t))), true);
await comprobar('12. sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
