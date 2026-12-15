/* Prueba de la fila 988 de docs/COLA.md (docs/988-RECIBIR-UNA-PETICION-DE-PALABRA.md): la acción «Recibir una petición de palabra».
   En la lista de «+ Acción» (bloque «Sin documento») no pregunta nada; en el asunto, «Apuntar la petición» abre una ventana con «Quién vino»
   (las personas del asunto con su papel y «Otra persona»; ni cargos ni «Familia» sin nombre), «Día y hora» y «Qué pidió»; al guardar,
   la tarea queda hecha con su línea verde y el Registro, y desmarcarla quita la línea verde pero deja la del Registro.
   Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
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
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const TIPO = 'TRAMITE SIN PAPEL LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const A = await pagina.evaluate(async (tipo) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  return a;
}, TIPO);

async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(700);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const fila = (n) => pagina.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const lineaVerde = (n) => fila(n).locator('.guion-hecha-linea').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').trim()));
const hechas = () => pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).map((g) => !!g.hecho); }, A);
const registro = (frase) => pagina.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [A, frase]);
const TAREA = 'Recibir la petición en persona';
const N = 9;   /* la tarea de la demostración (la décima de la guía) */
async function abrirVentana() {
  await fila(N).locator('.ay-boton').click();
  await esperar(() => document.querySelector('.th-capa .th-cuadro'));
}
async function guardarVentana() {
  await pagina.locator('#th-ok').click();
  await esperar(() => !document.querySelector('.th-capa'));
  await pagina.waitForTimeout(500);
}

console.log('--- el asunto: la tarea y su botón ---');
await abrirFicha(A);
await comprobar('1. la tarea de la demostración enseña su resumen y el botón «Apuntar la petición», sin «Falta»', [await texto(fila(N).locator('.ay-resumen')), await texto(fila(N).locator('.ay-boton')), await fila(N).locator('.ay-falta').count()], ['Recibir una petición de palabra', 'Apuntar la petición', 0]);

console.log('--- la ventana ---');
await abrirVentana();
await comprobar('2. el título, los rótulos y los botones', [await pagina.locator('#th-titulo').innerText(), await pagina.evaluate(() => [...document.querySelectorAll('.th-rotulo')].map((x) => x.textContent)), await pagina.locator('#th-ok').innerText()], ['Petición de palabra · ' + TAREA, ['Quién vino', 'Día y hora', 'Qué pidió'], 'Guardar y marcar hecha']);
const opciones = await pagina.evaluate(() => [...document.querySelectorAll('#th-persona option')].map((o) => o.textContent));
console.log('   «Quién vino»: ' + JSON.stringify(opciones));
await comprobar('2. sale sin nadie elegido, termina en «Otra persona» y no hay cargos ni «Familia» sin nombre', [opciones[0], opciones[opciones.length - 1], opciones.filter((t) => /^(Familia|Tutor\/a|Dirección|Jefatura de Estudios|Secretaría)$/.test(t)).length], ['Sin decir', 'Otra persona', 0]);
await comprobar('2. hay al menos una persona del asunto con su papel entre paréntesis', opciones.filter((t) => /\(.+\)$/.test(t)).length > 0, true);
await comprobar('2. «Día y hora» trae el momento actual', pagina.evaluate(() => { const v = document.querySelector('#th-fecha').value, h = U.hoyIso(); return v.slice(0, 10) === h && /^\d\d:\d\d$/.test(v.slice(11)); }), true);
await comprobar('2. la casilla del nombre está oculta hasta elegir «Otra persona»', pagina.locator('#th-otra').isVisible(), false);
await pagina.locator('#th-persona').selectOption('otra');
await comprobar('2. al elegir «Otra persona» aparece la casilla del nombre', pagina.locator('#th-otra').isVisible(), true);
await pagina.locator('#th-no').click();
await esperar(() => !document.querySelector('.th-capa'));
await comprobar('2. «Cancelar» deja la tarea como estaba', [(await hechas())[N], await lineaVerde(N)], [false, []]);

console.log('--- guardar en blanco ---');
await abrirVentana();
await guardarVentana();
await comprobar('3. en blanco, la tarea queda hecha con «✔ Petición de palabra · …»', [(await hechas())[N], (await lineaVerde(N)).map((t) => /^✔ Petición de palabra · \d+-[a-z]{3}-\d{4} \d\d:\d\d · .+$/.test(t))], [true, [true]]);

console.log('--- desmarcar y volver a apuntar, con otra persona y lo pedido ---');
await fila(N).locator('.ash-casilla').uncheck();
await esperar((n) => !document.querySelectorAll('#ficha-guia .ash-tarea')[n].classList.contains('hecha'), N);
await pagina.waitForTimeout(600);
await comprobar('4. desmarcar quita la línea verde y deja otra vez el botón', [await lineaVerde(N), await texto(fila(N).locator('.ay-boton'))], [[], 'Apuntar la petición']);
await abrirVentana();
await pagina.locator('#th-persona').selectOption('otra');
await pagina.locator('#th-otra').fill('Sofía Vidal (abuela)');
await pagina.locator('#th-fecha').fill('2026-12-15T10:40');
await pagina.locator('#th-nota').fill('cambiar el teléfono de contacto');
await guardarVentana();
await comprobar('5. la línea verde dice persona, día y hora, quién lo apunta y lo pedido', (await lineaVerde(N)).map((t) => /^✔ Petición de Sofía Vidal \(abuela\) · 15-dic-2026 10:40 · .+ · cambiar el teléfono de contacto$/.test(t)), [true]);
await comprobar('5. el Registro dice lo mismo: persona, día y hora, y lo pedido', (await registro(TAREA)).filter((t) => /Petición de Sofía Vidal \(abuela\)/.test(t) && /15-dic-2026 10:40/.test(t) && /cambiar el teléfono de contacto/.test(t)).length, 1);
const antes = (await registro(TAREA)).length;
await fila(N).locator('.ash-casilla').uncheck();
await esperar((n) => !document.querySelectorAll('#ficha-guia .ash-tarea')[n].classList.contains('hecha'), N);
await pagina.waitForTimeout(600);
await comprobar('6. desmarcar quita la línea verde pero el Registro conserva lo que se pidió, y apunta «sin hacer»', [await lineaVerde(N), (await registro(TAREA)).filter((t) => /cambiar el teléfono de contacto/.test(t)).length, (await registro(TAREA)).length - antes], [[], 1, 1]);
await fila(N).locator('.ash-casilla').check();
await pagina.waitForTimeout(600);
await comprobar('6. marcarla a mano la deja hecha sin datos', [(await hechas())[N], await lineaVerde(N)], [true, []]);

console.log('--- la guía ---');
await comprobar('7. la acción se guarda en la guía como «peticion» sin más datos', pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'sd-d10').map((g) => g.ayuda), TIPO), [{ tipo: 'peticion' }]);

await comprobar('8. sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
