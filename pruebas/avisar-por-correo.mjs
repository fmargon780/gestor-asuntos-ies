/* Prueba de la fila 963 de docs/COLA.md (docs/963-AVISAR-POR-CORREO.md): la acción «Avisar por correo» de una tarea de la guía.
   Con «Guía» encendido, «+ Acción» la ofrece en «Sin documento» con sus preguntas («¿Con qué plantilla de correo?» y «¿Después se espera respuesta?»);
   en el asunto, «Avisar» abre el correo con la plantilla puesta y, al salir, la tarea queda hecha sola («Avisado por correo · fecha · quién»; fila 971), venga el correo
   de donde venga. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1); el envío es simulado. */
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

const TIPO = 'AVISO POR CORREO LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const A = await pagina.evaluate(async (tipo) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  await Plantillas.cargar(App.E.gestor);
  CorreoEnviar.tieneConexion = () => true;
  window.__enviados = [];
  CorreoEnviar.enviar = async (c) => { if (c && c.para) window.__enviados.push(c); return window.__falla ? { ok: false, motivo: 'El programa de Google no contesta' } : { ok: true, hilo: 'h' + window.__enviados.length, matricula: 'm1' }; };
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
const estado = () => pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).map((g) => g.hecho ? 'hecha' : (g.espera ? 'espera' : 'sin')); }, A);
const registro = (frase) => pagina.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [A, frase]);
const enviadas = () => pagina.evaluate((k) => ((App.E.registro.asuntos[k] || {}).plantillasEnviadas || []).map((x) => x.plantilla), A);

/* Abre el cuadro de Correo (por el botón de la tarea `n`, o por «Enviar ▾» de la cabecera si n es null) y manda el correo con esa plantilla. */
async function enviar({ tarea, plantilla, fallar }) {
  if (tarea != null) await fila(tarea).locator('.ay-boton').click();
  else await pagina.evaluate((k) => { CorreoNucleo.abrirCuadro(Gestor.asuntos().filter((x) => x.nombre === k)[0], false, {}); }, A);
  await pagina.waitForSelector('#capa:not(.oculto) #correo-formulario', { timeout: 15000 });
  await pagina.waitForTimeout(600);
  if (plantilla !== undefined) await pagina.locator('#correo-plantilla').selectOption(plantilla);
  const elegida = await pagina.locator('#correo-plantilla').inputValue();
  await pagina.evaluate((falla) => { window.__falla = falla; CorreoPara.vaciar(); CorreoPara.ponerDirecciones('para', ['familia@correo-demo.es'], 'Familia de prueba'); CorreoPara.repintar(); document.getElementById('correo-enviar').click(); }, !!fallar);
  await pagina.waitForSelector('#correo-resumen:not(.oculto) #correo-confirmar-envio', { timeout: 10000 });
  await pagina.click('#correo-confirmar-envio');
  await esperar(() => document.querySelector('#correo-resumen .aviso-ambar strong, #correo-resumen-aviso .aviso-rojo'));
  await pagina.waitForTimeout(900);
  await pagina.click('#cuadro-aceptar');
  await pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
  await pagina.waitForTimeout(700);
  return elegida;
}

await abrirFicha(A);
console.log('--- el asunto: lo que ve la usuaria ---');
await comprobar('1. cada tarea de aviso enseña su resumen', pagina.locator('#ficha-guia .ash-tarea').evaluateAll((l) => l.map((x) => (x.querySelector('.ay-resumen') || {}).textContent || '')),
  ['Avisar · Aviso a Jefatura y a la tutoría', 'Avisar · Aviso a Jefatura y a la tutoría', 'Avisar · Aviso a la familia', 'Avisar · se elige en cada asunto', 'Avisar · Aviso y esperar contestación · después se espera', 'Avisar', 'Avisar · Envío con la citación', '']);
await comprobar('1. las cinco con plantilla ofrecen «Avisar»', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => (x.querySelector('.ay-boton') || {}).textContent || '')), ['Avisar por correo', 'Avisar por correo', 'Avisar por correo', 'Avisar por correo', 'Avisar por correo', '', '', '']);
await comprobar('2. sin plantilla, o con una que adjunta un documento, dice «Falta: la plantilla de correo» y no hay botón', [await texto(fila(5).locator('.ay-falta')), await texto(fila(6).locator('.ay-falta')), await fila(5).locator('.ay-boton').count(), await fila(6).locator('.ay-boton').count()],
  ['Falta: la plantilla de correo', 'Falta: la plantilla de correo', 0, 0]);

console.log('--- Avisar: abre el correo con la plantilla y la tarea queda hecha al salir ---');
const elegida1 = await enviar({ tarea: 0 });
await comprobar('3. el correo se abre con la plantilla de la tarea', elegida1, 'pl-demo-av-jefatura');
await comprobar('3. solo la primera tarea con esa plantilla queda hecha', await estado(), ['hecha', 'sin', 'sin', 'sin', 'sin', 'sin', 'sin', 'sin']);
await comprobar('3. enseña «Avisado por correo · fecha · quién» en verde', (await lineaVerde(0)).map((t) => /^✔? ?Avisado por correo · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);
await comprobar('3. el asunto guarda con qué plantilla salió y el correo, en lo enviado', [await enviadas(), await pagina.evaluate(() => window.__enviados.length)], [['pl-demo-av-jefatura'], 1]);
await comprobar('3. y el Registro apunta que la tarea se hizo avisando', (await registro('avisado por correo')).length, 1);
await comprobar('3. la tarea hecha ya no ofrece el botón', await fila(0).locator('.ay-boton').count(), 0);

console.log('--- el mismo correo desde «Enviar ▾» de la cabecera ---');
await enviar({ tarea: null, plantilla: 'pl-demo-av-jefatura' });
await comprobar('4. un correo con esa plantilla desde la cabecera marca la segunda tarea, y solo esa', await estado(), ['hecha', 'hecha', 'sin', 'sin', 'sin', 'sin', 'sin', 'sin']);
await comprobar('4. con las dos hechas, un tercer correo con esa plantilla no marca nada más', (await enviar({ tarea: null, plantilla: 'pl-demo-av-jefatura' }), await estado()), ['hecha', 'hecha', 'sin', 'sin', 'sin', 'sin', 'sin', 'sin']);

console.log('--- «Se elige en cada asunto» ---');
await enviar({ tarea: null, plantilla: 'pl-demo-av-familia' });
await comprobar('5. un correo con otra plantilla marca la tarea de esa plantilla (la de la familia), no la de «Se elige en cada asunto»', await estado(), ['hecha', 'hecha', 'hecha', 'sin', 'sin', 'sin', 'sin', 'sin']);
await comprobar('5. «Avisar» de la tarea «Se elige…» abre el correo con las plantillas del tipo para elegir', pagina.evaluate(() => 1), 1);
const opciones = await (async () => {
  await fila(3).locator('.ay-boton').click();
  await pagina.waitForSelector('#capa:not(.oculto) #correo-formulario', { timeout: 15000 });
  await pagina.waitForTimeout(600);
  const l = await pagina.locator('#correo-plantilla option').allInnerTexts();
  await pagina.click('#cuadro-aceptar');
  await pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
  await pagina.waitForTimeout(400);
  return l;
})();
await comprobar('5. con las plantillas del tipo y las de aviso de siempre, como el cuadro de Correo', [opciones[0], opciones.indexOf('Aviso a Jefatura y a la tutoría') > 0, opciones.indexOf('Aviso a la familia') > 0], ['Sin plantilla', true, true]);
await enviar({ tarea: 3, plantilla: 'pl-demo-av-jefatura' });
await comprobar('5. enviado desde su propio botón, queda hecha aunque la plantilla sea la de otras tareas', await estado(), ['hecha', 'hecha', 'hecha', 'hecha', 'sin', 'sin', 'sin', 'sin']);

console.log('--- esperar respuesta, fallo y desmarcar ---');
await enviar({ tarea: 4 });
await comprobar('6. «Después se espera respuesta: Sí» la deja «Esperando a…» y no hecha', await estado(), ['hecha', 'hecha', 'hecha', 'hecha', 'espera', 'sin', 'sin', 'sin']);
await comprobar('6. la tarea que espera no enseña el botón «Avisar»', await fila(4).locator('.ay-boton').count(), 0);
const antes = await pagina.evaluate(() => window.__enviados.length);
await abrirFicha(A);
await fila(0).locator('.ash-casilla').uncheck();
await pagina.waitForTimeout(700);
await comprobar('7. desmarcar a mano la deja sin hacer y sin la línea verde', [(await estado())[0], await lineaVerde(0)], ['sin', []]);
await pagina.waitForTimeout(800);
await comprobar('7. y no se vuelve a marcar sola', (await estado())[0], 'sin');
const fallo = await enviar({ tarea: 0, fallar: true });
await comprobar('7. si el envío falla, la tarea no se marca y no se apunta ninguna plantilla más', [(await estado())[0], (await enviadas()).length, await pagina.evaluate(() => window.__enviados.length) - antes], ['sin', 6, 1]);
await pagina.evaluate(() => { window.__falla = false; });

console.log('--- con «Guía» encendido: «+ Acción» ---');
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await fila(7).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await comprobar('8. «Avisar» sale en «Sin documento», con su línea', pagina.evaluate(() => { const b = [...document.querySelectorAll('#ficha-guia .ay-panel [data-ay-pon="avisar"]')][0]; return [b.querySelector('b').textContent, b.querySelector('small').textContent]; }), ['Avisar', 'Abre el correo o el mensaje de Séneca con la plantilla y se marca al salir el aviso.']);
await pagina.locator('#ficha-guia [data-ay-pon="avisar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-busca-plantilla]'));
await comprobar('8. «¿Con qué plantilla de correo?» enseña las del tipo y las de aviso de siempre, sin las que adjuntan un documento, cada una con a quién va, y «Se elige en cada asunto»',
  pagina.evaluate(() => [document.querySelector('#ficha-guia .ay-pregunta-titulo').textContent, ...[...document.querySelectorAll('#ficha-guia .ay-panel label.ay-op')].filter((l) => l.querySelector('[data-ay-q="plantillaCorreo"]')).map((l) => l.querySelector('b').textContent + ' · ' + /va a/.test(l.innerText))]),
  ['¿Con qué plantilla de correo?', 'Aviso de avance · true', 'Aviso de cierre · true', 'Aviso a Jefatura y a la tutoría · true', 'Aviso a la familia · true', 'Aviso y esperar contestación · true', 'Se elige en cada asunto · false']);
await pagina.locator('#ficha-guia [data-ay-busca-plantilla]').fill('famil');
await comprobar('8. escribir filtra la lista', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel label.ay-op[data-ay-busca]')].filter((l) => l.style.display !== 'none').map((l) => l.querySelector('b').textContent)), ['Aviso a la familia']);
await comprobar('8. falta la plantilla y la tarea lo dice', texto(fila(7).locator('.ay-falta')), 'Falta: la plantilla de correo');
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="plantillaCorreo"][value="pl-demo-av-familia"]').check();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="espera"]'));
await comprobar('8. pregunta «¿Por dónde?» (fila 971) y después «¿Después se espera respuesta?»', [await texto(pagina.locator('#ficha-guia .ay-panel .ay-pregunta-titulo').nth(1)), await texto(pagina.locator('#ficha-guia .ay-panel .ay-pregunta-titulo').nth(2))], ['¿Por dónde?', '¿Después se espera respuesta?']);
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="espera"][value="No"]').check();
await pagina.waitForTimeout(800);
await comprobar('8. guardado en la guía del tipo', pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.id === 'av-d8').map((g) => g.ayuda), TIPO), [{ tipo: 'avisar', espera: 'No', plantillaCorreo: 'pl-demo-av-familia' }]);
await comprobar('8. la tarea ya ofrece «Avisar por correo»', texto(fila(7).locator('.ay-boton')), 'Avisar por correo');

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
