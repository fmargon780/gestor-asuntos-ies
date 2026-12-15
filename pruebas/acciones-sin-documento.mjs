/* Prueba de la fila 942 de docs/COLA.md (docs/942-ACCIONES-DE-BOTON-Y-VENTANA.md): las acciones «Sin documento» de una tarea de la guía
   (Grabar o cambiar datos, Entregar, Recoger, Publicar, Pagar y Archivar). Con «Guía» encendido, «+ Acción» abre la lista en dos bloques
   y sus preguntas; en el asunto, cada botón abre su ventana, la tarea queda hecha con lo apuntado (línea verde y Registro) y
   desmarcarla lo quita. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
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
  await GuiasDelCentro.cambiarPasos(tipo, (pasos) => { const p = pasos.filter((x) => x.listaDeTareas)[0]; p.guion.push({ id: 'sd-x', texto: 'Una tarea sin acción', explicacion: '' }); }, { sinLlevar: true });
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
const guiaAcciones = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => g.ayuda ? [g.id, g.ayuda.tipo, g.ayuda.aquienEntrega || (g.ayuda.donde ? JSON.stringify(g.ayuda.donde) : '')] : [g.id]), TIPO);
const rotulos = () => pagina.evaluate(() => [...document.querySelectorAll('.th-rotulo')].map((x) => x.textContent));
/* Pulsa el botón de la fila `n`, espera la ventana y devuelve su cuerpo. */
async function abrirVentana(n) {
  await fila(n).locator('.ay-boton').click();
  await esperar(() => document.querySelector('.th-capa .th-cuadro'));
}
async function guardarVentana() {
  await pagina.locator('#th-ok').click();
  await esperar(() => !document.querySelector('.th-capa'));
  await pagina.waitForTimeout(500);
}

console.log('--- el asunto: lo que ve la usuaria ---');
await abrirFicha(A);
const resumenes = await pagina.locator('#ficha-guia .ash-tarea').evaluateAll((l) => l.map((x) => (x.querySelector('.ay-resumen') || {}).textContent || ''));
await comprobar('1. salen las once tareas y las de acción enseñan su resumen', resumenes, ['Grabar o cambiar datos', 'Entregar · Dirección', 'Recoger · se elige en cada asunto', 'Publicar', 'Pagar', 'Archivar · Archivo del centro', 'Entregar', 'Cobrar · Fotocopia', 'Cobrar · se elige en cada asunto', 'Recibir una petición de palabra', '']);
await comprobar('1. cada una ofrece el botón de su acción', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => (x.querySelector('.ay-boton') || {}).textContent || '')), ['Grabado', 'Entregado', 'Recogido', 'Publicado', 'Pagado', 'Archivado', '', 'Cobrado', 'Cobrado', 'Apuntar la petición', '']);
await comprobar('1. «Entregar» sin contestar a quién dice «Falta: a quién se entrega» y no hay botón', [await texto(fila(6).locator('.ay-falta')), await fila(6).locator('.ay-boton').count()], ['Falta: a quién se entrega', 0]);

console.log('--- Grabado: los pasos, y dejar la tarea hecha con lo apuntado ---');
await abrirVentana(0);
await comprobar('2. la ventana «Grabado» enseña los pasos de «Cómo se hace» y «Copiar los pasos»', [await pagina.locator('.th-pasos li').allInnerTexts(), await pagina.locator('#th-copiar').count(), await pagina.locator('#th-fecha').inputValue() === await pagina.evaluate(() => U.hoyIso())], [['Entrar en Séneca', 'Alumnado › Matrícula', 'Grabar los datos y guardar'], 1, true]);
await pagina.locator('#th-nota').fill('Matrícula grabada');
await guardarVentana();
await comprobar('2. la tarea queda hecha y enseña lo apuntado en verde, con la fecha y quién', (await lineaVerde(0)).map((t) => /^✔ Grabado · \d+-[a-z]{3}-\d{4} · .+ · Matrícula grabada$/.test(t)), [true]);
await comprobar('2. y deja su línea en el Registro del asunto', (await registro('Grabar la matrícula en Séneca')).filter((t) => /Grabado/.test(t) && /Matrícula grabada/.test(t)).length, 1);

console.log('--- Entregado: cancelar no hace nada; con la persona propuesta ---');
await abrirVentana(1);
await comprobar('3. «Entregado» propone a Dirección, que es lo que dice la guía', pagina.evaluate(() => { const s = document.querySelector('#th-persona'); return [document.querySelector('label[for="th-persona"]').textContent, s.options[s.selectedIndex].textContent]; }), ['A quién se entrega', 'Dirección']);
await pagina.locator('#th-no').click();
await esperar(() => !document.querySelector('.th-capa'));
await comprobar('3. «Cancelar» deja la tarea como estaba', (await hechas())[1], false);
await abrirVentana(1);
await guardarVentana();
await comprobar('3. guardar sin tocar nada deja hecha la tarea con la persona propuesta', (await lineaVerde(1)).map((t) => /^✔ Entregado a Dirección · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);

console.log('--- Recogido: «Se elige en cada asunto» y guardar en blanco ---');
await abrirVentana(2);
await comprobar('4. «Recogido» sale sin nadie propuesto y se elige en la ventana', pagina.evaluate(() => { const s = document.querySelector('#th-persona'); return [document.querySelector('label[for="th-persona"]').textContent, s.options[s.selectedIndex].textContent, s.options.length > 3]; }), ['De quién se recoge', 'Nadie en concreto', true]);
await guardarVentana();
await comprobar('4. en blanco, la tarea queda hecha igualmente', (await lineaVerde(2)).map((t) => /^✔ Recogido · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);

console.log('--- Publicado: el aviso de «Expuesto hasta» ---');
await abrirVentana(3);
await comprobar('5. «Publicado» pide «Publicado el» y «Expuesto hasta»', rotulos(), ['Publicado el', 'Expuesto hasta', 'Nota']);
await pagina.locator('#th-hasta').fill(await pagina.evaluate(() => U.hoyIso()));
await guardarVentana();
await comprobar('5. la línea verde dice hasta cuándo y que avisa ese día', (await lineaVerde(3)).map((t) => /^✔ Publicado hasta el \d+-[a-z]{3}-\d{4} \(aviso ese día\) · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);
const avisos = () => pagina.evaluate(async () => AvisosExposicion.queTerminan(await Hitos.leer(), Gestor.asuntos(), U.hoyIso(), Hitos.guionDe).map((x) => x.tarea));
await comprobar('5. ese día sale el aviso de la tarea en Inicio', avisos(), ['Publicar la lista en el tablón']);

console.log('--- Pagado y Archivado ---');
await abrirVentana(4);
await comprobar('6. «Pagado» no pregunta «Cobro o Pago»: título, importe, forma, fecha y nota', [await pagina.locator('#th-titulo').innerText(), await pagina.locator('input[name="th-cp"]').count(), await rotulos()], ['Pagado · Pagar la tasa', 0, ['Importe en euros', 'Forma', 'Fecha', 'Nota']]);
await pagina.locator('#th-importe').fill('245,30');
await pagina.locator('#th-forma').selectOption('Transferencia');
await guardarVentana();
await comprobar('6. la línea verde dice el importe y cómo', (await lineaVerde(4)).map((t) => /^✔ Pagados 245,30 € por transferencia · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);
await abrirVentana(5);
await comprobar('6. «Archivado» propone el sitio de la guía', pagina.evaluate(() => { const s = document.querySelector('#th-donde'); return [document.querySelector('label[for="th-donde"]').textContent, s.options[s.selectedIndex].textContent]; }), ['Dónde queda el papel', 'Archivo del centro']);
await pagina.locator('#th-detalle').fill('caja 2025-26');
await guardarVentana();
await comprobar('6. la línea verde dice dónde queda el papel y el detalle', (await lineaVerde(5)).map((t) => /^✔ Archivado en Archivo del centro · caja 2025-26 · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);
await comprobar('6. seis tareas hechas', (await hechas()).filter(Boolean).length, 6);

console.log('--- desmarcar la casilla ---');
const antes = (await registro('Publicar la lista en el tablón')).length;
await fila(3).locator('.ash-casilla').uncheck();
await esperar(() => !document.querySelectorAll('#ficha-guia .ash-tarea')[3].classList.contains('hecha'));
await pagina.waitForTimeout(600);
await comprobar('7. quita la línea verde, el aviso y deja el botón otra vez', [await lineaVerde(3), await avisos(), await texto(fila(3).locator('.ay-boton'))], [[], [], 'Publicado']);
await comprobar('7. y el Registro apunta una sola línea: «Tarea sin hacer»', (await registro('Publicar la lista en el tablón')).length - antes, 1);
await fila(3).locator('.ash-casilla').check();
await pagina.waitForTimeout(600);
await comprobar('7. marcarla a mano la deja hecha sin datos', [(await hechas())[3], await lineaVerde(3)], [true, []]);

console.log('--- con «Guía» encendido: «+ Acción» ---');
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('8. la tarea sin acción lleva «+ Acción»', texto(fila(10).locator('.ay-mas')), '+ Acción');
await fila(10).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await comprobar('8. la lista va en dos bloques con su rótulo y, debajo, «No encuentro la acción que necesito»', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel .ay-bloque-rotulo, #ficha-guia .ay-panel .ay-eleccion b')].map((x) => x.textContent)),
  ['Con un documento', 'Recibir un documento', 'Generar un documento con una plantilla', 'Añadir documento', 'Poner a la firma', 'Registrar', 'Enviar', 'Copiar a otra carpeta',
   'Sin documento', 'Llamar', 'Recibir una petición de palabra', 'Avisar', 'Abrir otro asunto', 'Grabar o cambiar datos', 'Rellenar datos del asunto', 'Comprobar', 'Entregar', 'Recoger', 'Publicar', 'Cobrar', 'Pagar', 'Archivar', 'No encuentro la acción que necesito']);
await comprobar('8. ningún texto del panel dice «ayuda»', pagina.evaluate(() => /ayuda/i.test(document.querySelector('#ficha-guia .ay-panel').innerText)), false);
await comprobar('8. el título es «¿Qué acción lleva esta tarea?»', texto(pagina.locator('#ficha-guia .ay-panel h4').first()), '¿Qué acción lleva esta tarea?');
await pagina.locator('#ficha-guia [data-ay-pon="entregar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"]'));
await comprobar('9. «Entregar» pregunta «¿A quién se entrega?» con todas las respuestas y «Se elige en cada asunto»', [await texto(pagina.locator('#ficha-guia .ay-pregunta-titulo')), await pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"]')].map((r) => r.value))],
  ['¿A quién se entrega?', ['La persona del asunto', 'Familia', 'Tutor/a del grupo', 'Dirección', 'Jefatura de Estudios', 'Secretaría', 'Se elige en cada asunto']]);
await comprobar('9. sin contestar la tarea dice «Falta: a quién se entrega»', texto(fila(10).locator('.ay-falta')), 'Falta: a quién se entrega');
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"][value="Jefatura de Estudios"]').check();
await pagina.waitForFunction((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.slice(-1)[0].ayuda.aquienEntrega === 'Jefatura de Estudios', TIPO, { timeout: 15000 });
await esperar(() => { const r = document.querySelectorAll('#ficha-guia .ash-tarea')[10].querySelector('.ay-resumen'); return !!r && r.textContent.indexOf('Jefatura') !== -1; });
await comprobar('9. la respuesta se guarda en la guía y el resumen la dice', [(await guiaAcciones()).slice(-1)[0], await texto(fila(10).locator('.ay-resumen'))], [['sd-x', 'entregar', 'Jefatura de Estudios'], 'Entregar · Jefatura de Estudios']);
await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-mas'));
await comprobar('9. «Quitar la acción» la deja en texto', (await guiaAcciones()).slice(-1)[0], ['sd-x']);
await fila(10).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="recoger"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="aquienEntrega"]'));
await comprobar('10. «Recoger» pregunta «¿De quién se recoge?»', texto(pagina.locator('#ficha-guia .ay-pregunta-titulo')), '¿De quién se recoge?');
await pagina.locator('#ficha-guia [data-ay-quitar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-mas'));
await fila(10).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="archivar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="donde"]'));
const sitios = await pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel [data-ay-q="donde"]')].map((r) => r.value));
await comprobar('10. «Archivar» pregunta «¿Dónde queda el papel?» con los sitios de «Sitios» y «Se elige en cada asunto»', [await texto(pagina.locator('#ficha-guia .ay-pregunta-titulo')), sitios.indexOf('Archivo del centro') !== -1, sitios[sitios.length - 1]], ['¿Dónde queda el papel?', true, 'Se elige en cada asunto']);
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="donde"][value="Archivo del centro"]').check();
await pagina.waitForFunction((t) => { const a = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.slice(-1)[0].ayuda; return a && a.donde && a.donde.sitio === 'st-archivo'; }, TIPO, { timeout: 15000 });
await esperar(() => { const r = document.querySelectorAll('#ficha-guia .ash-tarea')[10].querySelector('.ay-resumen'); return !!r && r.textContent.indexOf('Archivo') !== -1; });
await comprobar('10. el sitio se guarda como sitio y el resumen lo dice', [(await guiaAcciones()).slice(-1)[0], await texto(fila(10).locator('.ay-resumen'))], [['sd-x', 'archivar', '{"sitio":"st-archivo"}'], 'Archivar · Archivo del centro']);
await pagina.locator('#ficha-guia [data-ay-quitar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-mas'));
for (const [tipo, nombre] of [['grabar', 'Grabar o cambiar datos'], ['publicar', 'Publicar'], ['pagar', 'Pagar']]) {
  await fila(10).locator('.ay-mas').click();
  await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
  await pagina.locator('#ficha-guia [data-ay-pon="' + tipo + '"]').click();
  await esperar((n) => document.querySelector('#ficha-guia .ay-panel h4') && document.querySelector('#ficha-guia .ay-panel h4').textContent === n, nombre);
  await comprobar('11. «' + nombre + '» no pregunta nada y la tarea ya ofrece su botón', [await pagina.locator('#ficha-guia .ay-panel [data-ay-q]').count(), await texto(fila(10).locator('.ay-boton'))], [0, { grabar: 'Grabado', publicar: 'Publicado', pagar: 'Pagado' }[tipo]]);
  await pagina.locator('#ficha-guia [data-ay-quitar]').click();
  await esperar(() => document.querySelector('#ficha-guia .ay-mas'));
}

console.log('--- lo de siempre ---');
await comprobar('12. sin errores en la consola', errores, []);

await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
