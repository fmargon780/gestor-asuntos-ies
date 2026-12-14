/* Prueba de la fila 964 de docs/COLA.md (docs/964-ABRIR-EL-ASUNTO-SIGUIENTE.md): la acción «Abrir otro asunto» de una tarea de la guía.
   La admisión de «Fuentes Calvo, Rubén» da paso a la matrícula: «Abrir el asunto» abre «Nuevo asunto» con el tipo, la misma persona y los datos comunes en ámbar;
   al crear, los dos quedan unidos («Sigue en» / «Viene de») y la tarea queda hecha. Con Chromium real y los datos inventados de la copia de pruebas
   (?demo=1&auto=1&aula=1). */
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

const ADMISION = 'ADMISION LISTA', MATRICULA = 'MATRICULA SIGUE LISTA', PERSONAL = 'PERSONAL SIGUE LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 2 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), ADMISION, { timeout: 40000 });
const [DANIEL, SARA] = await pagina.evaluate(async (tipo) => {
  const lista = App.E.listaAbiertos.filter((x) => x.nombre.indexOf('Fuentes Calvo') !== -1 || x.nombre.indexOf('Gallardo Reyes') !== -1);
  const d = lista.filter((x) => App.tipoDeAsunto(x) === tipo && x.nombre.indexOf('Fuentes Calvo') !== -1)[0].nombre;
  const s = lista.filter((x) => App.tipoDeAsunto(x) === tipo && x.nombre.indexOf('Gallardo Reyes') !== -1)[0].nombre;
  for (const a of [d, s]) { await Hitos.cambiar((x) => { delete x.porAsunto[a]; return x; }); await Hitos.crearDesdeGuia(a, tipo); }
  return [d, s];
}, ADMISION);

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
const estado = (k) => pagina.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return Hitos.guionDe(null, h).map((g) => g.hecho ? 'hecha' : 'sin'); }, k);
const unidos = () => pagina.evaluate(() => [...document.querySelectorAll('#ficha-unidos .ficha-unido')].map((p) => p.textContent.replace(/\s+/g, ' ').trim()));
const abiertosN = () => pagina.evaluate(() => App.E.listaAbiertos.length);

await abrirFicha(DANIEL);
console.log('--- el asunto: lo que ve la usuaria ---');
await comprobar('1. cada tarea enseña su resumen', pagina.locator('#ficha-guia .ash-tarea').evaluateAll((l) => l.map((x) => (x.querySelector('.ay-resumen') || {}).textContent || '')),
  ['Abrir otro asunto · MATRICULA SIGUE LISTA', 'Abrir otro asunto · PERSONAL SIGUE LISTA', 'Abrir otro asunto', '']);
await comprobar('1. las dos con tipo ofrecen «Abrir el asunto»', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => (x.querySelector('.ay-boton') || {}).textContent || '')), ['Abrir el asunto', 'Abrir el asunto', '', '']);
await comprobar('2. sin tipo contestado dice «Falta: de qué tipo es el asunto nuevo» y no hay botón', [await texto(fila(2).locator('.ay-falta')), await fila(2).locator('.ay-boton').count()], ['Falta: de qué tipo es el asunto nuevo', 0]);

console.log('--- el tipo no admite la clase de la persona: sale sin persona ---');
await fila(1).locator('.ay-boton').click();
await pagina.waitForSelector('#pantalla-nuevo:not(.oculto)', { timeout: 10000 });
await pagina.waitForTimeout(800);
await comprobar('3. «Nuevo asunto» con el tipo de personal y sin persona', pagina.evaluate(() => [App.E.nuevo.tipo, App.E.nuevo.tercero ? 'con persona' : 'sin persona']), [PERSONAL, 'sin persona']);
await comprobar('3. si la ventana se cierra sin crear, la tarea sigue sin hacer', (await pagina.evaluate(() => App.ir('abiertos')), await estado(DANIEL)), ['sin', 'sin', 'sin', 'sin']);

console.log('--- Abrir el asunto: «Nuevo asunto» con el tipo, la persona y los datos comunes en ámbar ---');
await abrirFicha(DANIEL);
const antes = await abiertosN();
await fila(0).locator('.ay-boton').click();
await pagina.waitForSelector('#pantalla-nuevo:not(.oculto)', { timeout: 10000 });
await esperar(() => document.querySelector('#campos-lista-nuevo .origen-aviso'));
await comprobar('4. tipo, persona y fecha de hoy', pagina.evaluate(() => [App.E.nuevo.tipo, App.E.nuevo.tercero && App.E.nuevo.tercero.nombre, document.getElementById('campo-fecha').value === U.hoyIso()]), [MATRICULA, 'Fuentes Calvo, Rubén', true]);
await comprobar('4. «Curso solicitado» sale escrito con el valor del primero y el ámbar «Viene de ADMISION LISTA …: revísalo»', pagina.evaluate(() => {
  const f = document.querySelector('#campos-lista-nuevo .campo-fila');
  return [f.querySelector('label').textContent, f.querySelector('select, input').value, /^Viene de ADMISION LISTA A26-\d+: revísalo/.test(f.querySelector('.origen-aviso').textContent.trim()), !!f.querySelector('[data-origen-bien]')];
}), ['Curso solicitado', '1.º Bachillerato', true, true]);
await pagina.locator('#campos-lista-nuevo [data-origen-bien]').click();
await comprobar('4. «Está bien» quita el ámbar y deja el dato', pagina.evaluate(() => [document.querySelectorAll('#campos-lista-nuevo .origen-aviso').length, document.querySelector('#campos-lista-nuevo select, #campos-lista-nuevo input').value]), [0, '1.º Bachillerato']);
await pagina.waitForTimeout(500);
await pagina.click('#btn-crear');
await esperar(() => !document.getElementById('pantalla-asunto').classList.contains('oculto') && document.querySelector('#ficha-unidos .ficha-unido'));
await pagina.waitForTimeout(800);
const nuevoDeFuentes = () => pagina.evaluate(() => App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'MATRICULA SIGUE LISTA' && x.nombre.indexOf('Fuentes') !== -1)[0].nombre);
await comprobar('5. se ha creado un asunto más', (await abiertosN()) - antes, 1);
await comprobar('5. el nuevo dice «Viene de: ADMISION LISTA A26-…»', (await unidos()).map((t) => /^Viene de: ADMISION LISTA A26-\d+$/.test(t)), [true]);
await pagina.locator('#ficha-unidos [data-unido]').click();
await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
await pagina.waitForTimeout(900);
await comprobar('5. pulsarlo lleva a la admisión, que dice «Sigue en: MATRICULA SIGUE LISTA A26-…»', (await unidos()).map((t) => /^Sigue en: MATRICULA SIGUE LISTA A26-\d+$/.test(t)), [true]);
await comprobar('5. la tarea queda hecha con la línea verde «Abierto <TIPO> <nº> · fecha · quién»', [(await estado(DANIEL))[0], (await fila(0).locator('.guion-hecha-linea').allInnerTexts()).map((t) => /^✔? ?Abierto MATRICULA SIGUE LISTA A26-\d+ · \d+-[a-z]{3}-\d{4} · .+$/.test(t.replace(/\s+/g, ' ').trim()))], ['hecha', [true]]);
await comprobar('5. el Registro de la admisión lo apunta', pagina.evaluate((c) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf('abierto MATRICULA SIGUE LISTA') !== -1).length, DANIEL), 1);
await comprobar('5. la unión se guarda por número de asunto', pagina.evaluate((c) => { const f = App.E.registro.asuntos[c]; const n = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'MATRICULA SIGUE LISTA' && x.nombre.indexOf('Fuentes') !== -1)[0], fn = App.E.registro.asuntos[n.nombre]; return [f.sigueEn.length, f.sigueEn[0] === fn.numero, fn.vieneDe === f.numero]; }, DANIEL), [1, true, true]);
await pagina.locator('#ficha-unidos [data-unido]').click();
await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
await pagina.waitForTimeout(700);
await comprobar('5. y «Sigue en» lleva a la matrícula', (await unidos()).map((t) => /^Viene de: ADMISION LISTA/.test(t)), [true]);

const DANIEL2 = DANIEL;

console.log('--- el nuevo a la papelera: desaparece «Sigue en» y la tarea vuelve a sin hacer ---');
await pagina.evaluate(async () => { const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'MATRICULA SIGUE LISTA' && x.nombre.indexOf('Fuentes') !== -1)[0]; await Papelera.mandarAsunto(a); await App.verAbiertos(); });
await abrirFicha(DANIEL2);
await pagina.waitForTimeout(1500);
await comprobar('7. ya no hay «Sigue en»', unidos(), []);
await comprobar('7. la tarea vuelve a sin hacer', estado(DANIEL2), ['sin', 'sin', 'sin', 'sin']);
await comprobar('7. y vuelve a ofrecer «Abrir el asunto»', texto(fila(0).locator('.ay-boton')), 'Abrir el asunto');

console.log('--- ya hay un asunto abierto igual: «Unir con ese» ---');
await abrirFicha(SARA);
const antesSara = await abiertosN();
await fila(0).locator('.ay-boton').click();
await pagina.waitForSelector('#pantalla-nuevo:not(.oculto)', { timeout: 10000 });
await esperar(() => document.querySelector('#duplicados-aviso .parecido-unir, .aviso-parecidos .parecido-unir'));
await comprobar('8. el recuadro rojo enseña «Unir con ese»', pagina.evaluate(() => [...document.querySelectorAll('.aviso-parecidos .parecido-unir')].map((b) => b.textContent)), ['Unir con ese']);
await pagina.locator('.aviso-parecidos .parecido-unir').click();
await pagina.waitForSelector('#ficha-guia .ash', { timeout: 15000 });
await pagina.waitForTimeout(1000);
await comprobar('8. no crea nada, une y marca la tarea', [(await abiertosN()) - antesSara, (await estado(SARA))[0], (await unidos()).map((t) => /^Sigue en: MATRICULA SIGUE LISTA A26-\d+$/.test(t))], [0, 'hecha', [true]]);

console.log('--- en un asunto de grupo cuenta por persona (fila 966) ---');
await comprobar('9. un grupo aún sin leer no ofrece el botón (la fila 966 lo hace persona a persona: pruebas/tareas-de-grupo.mjs)', pagina.evaluate(() => {
  const g = { ayuda: { tipo: 'abrirAsunto', tipoNuevo: 'MATRICULA SIGUE LISTA' } }, a = { nombre: 'x', ficha: { grupo: { nombre: '1A' } } };
  return AyudasTareaAsunto.ofertaDe(g, a);
}), null);

console.log('--- con «Guía» encendido: «+ Acción» ---');
await abrirFicha(DANIEL2);
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await fila(3).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await comprobar('10. «Abrir otro asunto» sale en «Sin documento» con su línea', pagina.evaluate(() => { const b = document.querySelector('#ficha-guia .ay-panel [data-ay-pon="abrirAsunto"]'); return [b.querySelector('b').textContent, b.querySelector('small').textContent]; }), ['Abrir otro asunto', 'Abre el asunto siguiente con la misma persona y deja los dos unidos.']);
await pagina.locator('#ficha-guia [data-ay-pon="abrirAsunto"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-busca-tipo]'));
await comprobar('10. pregunta «¿De qué tipo es el asunto nuevo?» y se busca escribiendo', pagina.evaluate(() => document.querySelector('#ficha-guia .ay-pregunta-titulo').textContent), '¿De qué tipo es el asunto nuevo?');
await pagina.locator('#ficha-guia [data-ay-busca-tipo]').fill('matricula sigue');
await comprobar('10. escribir filtra los tipos', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel label.ay-op[data-ay-busca-t]')].filter((l) => l.style.display !== 'none').map((l) => l.querySelector('b').textContent)), [MATRICULA]);
await comprobar('10. mientras no se elige, la tarea dice qué falta', texto(fila(3).locator('.ay-falta')), 'Falta: de qué tipo es el asunto nuevo');
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="tipoNuevo"][value="' + MATRICULA + '"]').check();
await pagina.waitForTimeout(900);
await comprobar('10. guardado en la guía del tipo, y la tarea ya ofrece «Abrir el asunto»', [await pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'sg-d4').map((g) => g.ayuda), ADMISION), await texto(fila(3).locator('.ay-boton'))], [[{ tipo: 'abrirAsunto', tipoNuevo: MATRICULA }], 'Abrir el asunto']);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
