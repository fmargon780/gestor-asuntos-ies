/* Prueba de la fila 971 de docs/COLA.md (docs/971-AVISAR-POR-SENECA.md): «Avisar» por Séneca desde una tarea de la guía.
   Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1): el tipo «AVISO POR SENECA LISTA» (Moreno Sanz, Hugo, con sus dos tutores
   legales con usuario de Séneca) y el asunto de grupo «GRUPO Aviso por Séneca» (seis personas, Vera sin correo). Comprueba la pregunta «¿Por dónde?», los tres botones
   de la tarea, la ventana de Séneca con su tercer botón («3. Ya lo he enviado en Séneca»), que copiar el texto ya no apunta nada, que un aviso cuenta salga por
   la vía que salga, y el grupo («A quién se avisa», la cuenta y «¿Quitar también a las N personas avisadas?»). */
import { chromium } from 'playwright';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1&aula=1';
let fallos = 0, ultimo = 'el principio';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 280000).unref();
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa, ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); } else console.log('bien   ' + titulo);
}
const errores = [];
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await (await navegador.newContext({ viewport: { width: 1500, height: 1300 } })).newPage();
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await p.goto(DIRECCION);
await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await p.waitForFunction(() => App.E.listaAbiertos.some((a) => /AVISO POR SENECA LISTA/.test(App.tipoDeAsunto(a))) && App.E.listaAbiertos.some((a) => /AVISO POR SENECA GRUPO/.test(App.tipoDeAsunto(a))), null, { timeout: 40000 });
const [A, GRUPO] = await p.evaluate(async () => {
  const una = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'AVISO POR SENECA LISTA')[0].nombre;
  const gr = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'AVISO POR SENECA GRUPO LISTA')[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[una]; delete d.porAsunto[gr]; return d; });
  await Hitos.crearDesdeGuia(una, 'AVISO POR SENECA LISTA'); await Hitos.crearDesdeGuia(gr, 'AVISO POR SENECA GRUPO LISTA');
  await Plantillas.cargar(App.E.gestor);
  return [una, gr];
});
async function abrirFicha(clave) {
  await p.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await p.waitForTimeout(400);
  await p.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await p.waitForSelector('#pantalla-asunto:not(.oculto)');
  await p.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await p.waitForTimeout(900);
}
const esperar = (js, arg) => p.waitForFunction(js, arg, { timeout: 20000 });
const fila = (n) => p.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const lineaVerde = (n) => fila(n).locator('.guion-hecha-linea').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').trim()));
const estadoDe = (k) => p.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return Hitos.guionDe(null, h).map((g) => g.hecho ? 'hecha' : (g.espera ? 'espera' : 'sin')); }, k);
const registro = (k, frase) => p.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [k, frase]);
const botones = () => p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => (x.querySelector('.ay-boton') || {}).textContent || ''));
const tercero = () => p.locator('#seneca-ya-enviado');
const textoTercero = async () => (await texto(tercero()));
const esperarTercero = (frase) => p.waitForFunction((f) => { const b = document.getElementById('seneca-ya-enviado'); return b && b.textContent.replace(/\s+/g, ' ').trim() === f; }, frase, { timeout: 20000 });
async function cerrarVentana() { await p.evaluate(() => document.getElementById('cuadro-aceptar').click()); await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto')); await p.waitForTimeout(500); }
const ventanaCerrada = () => p.evaluate(() => document.getElementById('capa').classList.contains('oculto'));

await abrirFicha(A);
console.log('--- los botones de la tarea ---');
await comprobar('1. «Por Séneca» → «Avisar por Séneca»; sin respuesta → «Avisar por correo»; «Se elige en cada asunto» → «Avisar ▾»', botones(), ['Avisar por Séneca', 'Avisar por correo', 'Avisar ▾', '']);
await comprobar('1. el resumen de la tarea dice «Por Séneca»', texto(fila(0).locator('.ay-resumen')), 'Avisar · Aviso de la anulación a la familia · Por Séneca');
await fila(2).locator('.ay-boton').click();
await comprobar('1. «Avisar ▾» despliega «Por correo» y «Por Séneca»', p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')[2].querySelectorAll('.ay-avisar-correo, .ay-avisar-seneca')].map((b) => b.textContent.trim())), ['Por correo', 'Por Séneca']);
await p.keyboard.press('Escape'); await p.mouse.click(5, 5);

console.log('--- «Avisar por Séneca»: la ventana ---');
await fila(0).locator('.ay-boton').click();
await p.waitForSelector('#capa:not(.oculto) #seneca-formulario', { timeout: 20000 });
await esperarTercero('3. Ya lo he enviado en Séneca — marcará "Avisar a la familia de la anulación"');
await comprobar('2. el título es el del mensaje de Séneca y está la plantilla de la tarea puesta', [await texto(p.locator('#cuadro-titulo')), await p.locator('#seneca-plantilla').inputValue()], ['Mensaje por Séneca', 'pl-demo-se-familia']);
await comprobar('2. el texto sale relleno y con el texto propio para Séneca de la plantilla', (await p.locator('#seneca-cuerpo-texto').inputValue()).split('\n').filter((l) => l.indexOf('Les ') === 0), ['Les comunicamos que ya está tramitada la anulación de matrícula de Hugo Moreno Sanz.']);
await comprobar('2. la lista de usuarios enseña los de los dos tutores legales', p.evaluate(() => [...document.querySelectorAll('#seneca-destinatarios .marcado-chip')].map((c) => c.textContent.replace('×', '').trim())), ['@tutor1.hmoreno', '@tutor2.hmoreno']);
await comprobar('2. hay tres botones numerados', p.evaluate(() => [...document.querySelectorAll('.seneca-pasos .boton')].map((b) => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 29))), ['1. Copiar el asunto', '2. Copiar el texto', '3. Ya lo he enviado en Séneca']);
await comprobar('2. el asunto sale compuesto', (await p.locator('#seneca-asunto').inputValue()).length > 0, true);

console.log('--- copiar el texto no apunta nada ---');
await p.click('#seneca-copiar-texto');
await p.waitForFunction(() => document.getElementById('seneca-copiar-texto').textContent.trim() === 'Copiado');
await p.waitForTimeout(600);
await comprobar('3. «2. Copiar el texto» no deja ninguna línea en el Registro', (await registro(A, 'Mensaje por Séneca')).length, 0);
await comprobar('3. y la tarea sigue sin hacer', await estadoDe(A), ['sin', 'sin', 'sin', 'sin']);
await cerrarVentana();
await comprobar('3. cerrar sin pulsar el tercer botón deja la tarea sin hacer y el Registro sin nada', [await estadoDe(A), (await registro(A, 'Mensaje por Séneca')).length], [['sin', 'sin', 'sin', 'sin'], 0]);

console.log('--- el tercer botón también sale desde la cabecera, dice qué marcará y cambia con la plantilla ---');
await p.evaluate((k) => { CorreoNucleo.abrirCuadro(Gestor.asuntos().filter((x) => x.nombre === k)[0], true, {}); }, A);
await p.waitForSelector('#capa:not(.oculto) #seneca-formulario', { timeout: 20000 });
await p.waitForTimeout(600);
await p.locator('#seneca-plantilla').selectOption('');
await esperarTercero('3. Ya lo he enviado en Séneca');
await comprobar('4. sin plantilla de aviso, el botón no dice que marque nada', await textoTercero(), '3. Ya lo he enviado en Séneca');
await p.locator('#seneca-plantilla').selectOption('pl-demo-se-jefatura');
await esperarTercero('3. Ya lo he enviado en Séneca — marcará "Avisar a Jefatura de la anulación"');
await comprobar('4. con la plantilla de otra tarea («Por correo») dice la que marcará esa', await textoTercero(), '3. Ya lo he enviado en Séneca — marcará "Avisar a Jefatura de la anulación"');
await tercero().click();
await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 20000 });
await p.waitForTimeout(900);
await comprobar('5. un mensaje de Séneca con la plantilla de una tarea «Por correo» la marca', await estadoDe(A), ['sin', 'hecha', 'sin', 'sin']);
await comprobar('5. con la línea verde «Avisado por Séneca · fecha · quién»', (await lineaVerde(1)).map((t) => /^✔? ?Avisado por Séneca · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);
await comprobar('5. el Registro lleva el mensaje con su asunto, su texto y sus destinatarios, una sola vez', (await registro(A, 'Mensaje por Séneca')).map((t) => [t.indexOf('asunto: "') !== -1, t.indexOf('Se ha anulado la matrícula de Hugo Moreno Sanz.') !== -1, t.indexOf('destinatarios: @tutor1.hmoreno, @tutor2.hmoreno') !== -1]), [[true, true, true]]);
await comprobar('5. el asunto guarda con qué plantilla y por qué vía salió', p.evaluate((k) => (App.E.registro.asuntos[k].plantillasEnviadas || []).map((x) => [x.plantilla, x.via]), A), [['pl-demo-se-jefatura', 'seneca']]);

console.log('--- el botón de la tarea y la doble pulsación ---');
await fila(0).locator('.ay-boton').click();
await p.waitForSelector('#capa:not(.oculto) #seneca-formulario', { timeout: 20000 });
await esperarTercero('3. Ya lo he enviado en Séneca — marcará "Avisar a la familia de la anulación"');
await p.evaluate(() => { const b = document.getElementById('seneca-ya-enviado'); b.click(); b.click(); });
await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 20000 });
await p.waitForTimeout(900);
await comprobar('6. pulsarlo dos veces seguidas lo apunta una sola vez: tarea hecha «Avisado por Séneca» y un solo mensaje más en el Registro', [await estadoDe(A), (await registro(A, 'Mensaje por Séneca')).length], [['hecha', 'hecha', 'sin', 'sin'], 2]);
await comprobar('6. y la tarea hecha ya no ofrece el botón', await fila(0).locator('.ay-boton').count(), 0);

console.log('--- un correo marca una tarea «Por Séneca»; desmarcar a mano ---');
await abrirFicha(A);
await fila(0).locator('.ash-casilla').uncheck();
await p.waitForTimeout(900);
await comprobar('7. desmarcar a mano la deja sin hacer y sin la línea verde, y no se vuelve a marcar sola', [(await estadoDe(A))[0], await lineaVerde(0)], ['sin', []]);
await p.waitForTimeout(800);
await comprobar('7. pasado un momento sigue sin hacer', (await estadoDe(A))[0], 'sin');
await p.evaluate(async (k) => { await AvisarPorCorreo.alEnviar(Gestor.asuntos().filter((x) => x.nombre === k)[0], { plantilla: 'pl-demo-se-familia', hilo: 'h1' }, null); }, A);
await p.waitForTimeout(600);
await comprobar('7. un correo enviado con la plantilla de una tarea «Por Séneca» la marca («Avisado por correo»)', [(await estadoDe(A))[0], (await p.evaluate((k) => Hitos.hitosDe(k).then((hs) => Hitos.guionDe(null, AsuntoSinHitos.hitoDe(hs))[0].hechoCon.texto), A)).replace(/ · .*/, '')], ['hecha', 'Avisado por correo']);

console.log('--- «Se elige en cada asunto»: «Avisar ▾» › «Por Séneca» ---');
await abrirFicha(A);
await fila(2).locator('.ay-boton').click();
await p.locator('#ficha-guia .ash-tarea').nth(2).locator('.ay-avisar-seneca').click();
await p.waitForSelector('#capa:not(.oculto) #seneca-formulario', { timeout: 20000 });
await esperarTercero('3. Ya lo he enviado en Séneca — marcará "Avisar a quien toque"');
await comprobar('8. la tarea de «Se elige en cada asunto» se marca solo desde su propio botón', await textoTercero(), '3. Ya lo he enviado en Séneca — marcará "Avisar a quien toque"');
await tercero().click();
await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 20000 });
await p.waitForTimeout(900);
await comprobar('8. y queda hecha', await estadoDe(A), ['hecha', 'hecha', 'hecha', 'sin']);

console.log('--- la acción en la guía: «¿Por dónde?» ---');
await p.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await fila(3).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await comprobar('9. «+ Acción» enseña «Avisar» (ya no «Avisar por correo») con su línea', p.evaluate(() => { const b = document.querySelector('#ficha-guia .ay-panel [data-ay-pon="avisar"]'); return [b.querySelector('b').textContent, b.querySelector('.suave') ? b.querySelector('.suave').textContent : b.textContent.replace(b.querySelector('b').textContent, '').trim()]; }), ['Avisar', 'Abre el correo o el mensaje de Séneca con la plantilla y se marca al salir el aviso.']);
await p.locator('#ficha-guia [data-ay-pon="avisar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="viaAviso"]'));
await comprobar('9. «¿Por dónde?» con sus tres respuestas, cada una con su línea', p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel label.ay-op')].filter((l) => l.querySelector('[data-ay-q="viaAviso"]')).map((l) => [l.querySelector('b').textContent, l.querySelector('.suave').textContent.replace(/^— /, '')])),
  [['Por correo', 'El botón abre la ventana de correo.'], ['Por Séneca', 'El botón abre la ventana del mensaje de Séneca.'], ['Se elige en cada asunto', 'El botón ofrece las dos.']]);
await comprobar('9. «Por correo» sale marcada si no se contestó (como las tareas de antes)', p.evaluate(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="viaAviso"][value="Por correo"]').checked), true);
await p.locator('#ficha-guia .ay-panel [data-ay-q="viaAviso"][value="Por Séneca"]').check();
await p.waitForTimeout(700);
await comprobar('9. lo contestado se guarda en la guía del tipo', p.evaluate(() => GuiasDelCentro.pasosDe('AVISO POR SENECA LISTA').filter((x) => x.listaDeTareas)[0].guion.filter((g) => g.id === 'se-d4').map((g) => g.ayuda.viaAviso)), ['Por Séneca']);

console.log('--- un asunto de grupo ---');
await abrirFicha(GRUPO);
await esperar(() => document.querySelector('#ficha-guia .tg-cuenta'));
await comprobar('10. las dos tareas cuentan «0 de 6» y su botón es «Avisar por Séneca»', [await p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => ((x.querySelector('.tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim())), await botones()], [['0 de 6 ▾', '0 de 6 ▾'], ['Avisar por Séneca', 'Avisar por Séneca']]);
await fila(0).locator('.ay-boton').click();
await p.waitForSelector('#capa:not(.oculto) #seneca-formulario', { timeout: 20000 });
await esperarTercero('3. Ya lo he enviado en Séneca a estas 6');
await comprobar('11. «A quién se avisa» enseña las seis, todas marcadas', p.evaluate(() => [document.querySelector('#seneca-a-quien .etiqueta').textContent, document.querySelectorAll('#seneca-a-quien .sg-marca').length, document.querySelectorAll('#seneca-a-quien .sg-marca:checked').length]), ['A quién se avisa', 6, 6]);
await esperar(() => document.getElementById('seneca-aviso-persona'));
await comprobar('11. una plantilla con datos de cada persona avisa en ámbar de que en Séneca saldrá lo mismo para todos', await texto(p.locator('#seneca-aviso-persona')), 'Esta plantilla lleva datos de cada persona; en Séneca saldrá el mismo texto para todos.');
await comprobar('11. y no sale la caja de datos que faltan que se guardaría en el asunto de grupo', await p.locator('#seneca-faltan-datos').count(), 0);
await p.locator('#seneca-a-quien .sg-marca').first().uncheck();
await esperarTercero('3. Ya lo he enviado en Séneca a estas 5');
await comprobar('11. desmarcar a una cambia el botón: «a estas 5»', await textoTercero(), '3. Ya lo he enviado en Séneca a estas 5');
await tercero().click();
await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 20000 });
await esperar(() => ((document.querySelector('#ficha-guia .tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim() === '5 de 6 ▾');
await comprobar('12. suma las cinco marcadas a la cuenta y la tarea sigue sin hacer', [await estadoDe(GRUPO), (await registro(GRUPO, 'Mensaje por Séneca')).length], [['sin', 'sin'], 1]);
await fila(0).locator('.ay-boton').click();
await p.waitForSelector('#capa:not(.oculto) #seneca-formulario', { timeout: 20000 });
await esperarTercero('3. Ya lo he enviado en Séneca a estas 1');
await comprobar('12. la segunda vez solo se ofrece a la que faltaba', await p.evaluate(() => document.querySelectorAll('#seneca-a-quien .sg-marca').length), 1);
await tercero().click();
await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 20000 });
await esperar(() => ((document.querySelector('#ficha-guia .tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim() === '6 de 6 ▾');
await comprobar('12. con las seis avisadas (también la que no tiene correo) la tarea queda hecha', (await estadoDe(GRUPO))[0], 'hecha');

console.log('--- desmarcar a mano en un grupo ---');
await fila(0).locator('.ash-casilla').uncheck();
await p.waitForSelector('#capa:not(.oculto)');
await comprobar('13. pregunta «¿Quitar también a las 6 personas avisadas?»', await texto(p.locator('#cuadro-titulo')), '¿Quitar también a las 6 personas avisadas?');
await p.click('#cuadro-cancelar');
await p.waitForTimeout(1200);
await comprobar('13. con «No» la tarea queda desmarcada y la cuenta sigue en 6 de 6', [(await estadoDe(GRUPO))[0], await p.evaluate(() => ((document.querySelector('#ficha-guia .tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim())], ['sin', '6 de 6 ▾']);
await p.waitForTimeout(1200);
await comprobar('13. y no se vuelve a marcar sola', (await estadoDe(GRUPO))[0], 'sin');
await fila(0).locator('.ash-casilla').check();
await p.waitForTimeout(900);
await fila(0).locator('.ash-casilla').uncheck();
await p.waitForSelector('#capa:not(.oculto)');
await p.click('#cuadro-aceptar');
await p.waitForTimeout(1500);
await comprobar('13. con «Sí» las seis vuelven a «Faltan»: 0 de 6 y la tarea sin hacer', [(await estadoDe(GRUPO))[0], await p.evaluate(() => ((document.querySelector('#ficha-guia .tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim())], ['sin', '0 de 6 ▾']);

console.log('--- lo de siempre ---');
await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
