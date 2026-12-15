/* Prueba de la fila 923 de docs/COLA.md (docs/923-LA-TAREA-CON-SU-AYUDA.md): la tarea con su ayuda. En el asunto, cada tarea con
   ayuda enseña su resumen y el botón de lo que toca, se marca sola con el documento y dice «Falta: …» si le falta una respuesta;
   las tareas seguidas del mismo documento van agrupadas; con «Guía» encendida, «+ Acción» abre las acciones, sus preguntas y las
   guarda en la guía. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1). */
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

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 2 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const { A, B } = await pagina.evaluate(async (tipo) => {
  for (const t of ['CERTIFICADO', 'INFORME']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  const CADA = AyudasTarea.CADA;
  const T = (id, texto, ayuda) => Object.assign({ id, texto, explicacion: '' }, ayuda ? { ayuda } : {});
  await GuiasDelCentro.cambiarPasos(tipo, (pasos) => {
    pasos.length = 0;
    pasos.push({ id: 'p-ay', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [
      T('g1', 'Solicitud', { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' }),
      T('g2', 'Emisión del certificado', { tipo: 'fuera', doc: 'CERTIFICADO' }),
      T('g3', 'Firma del certificado', { tipo: 'firma', doc: 'CERTIFICADO', quien: 'Dirección' }),
      T('g4', 'Registro de salida', { tipo: 'registrar', doc: 'CERTIFICADO', sentido: 'Salida' }),
      T('g5', 'Envío del certificado', { tipo: 'enviar', doc: 'CERTIFICADO', aquien: 'Quien lo pide', via: CADA, espera: 'No' }),
      T('g6', 'Una tarea sin ayuda'),
      T('g7', 'Firma sin elegir quién', { tipo: 'firma', doc: 'CERTIFICADO' }),
      T('g8', 'Envío que espera respuesta', { tipo: 'enviar', doc: 'INFORME', aquien: 'Familia', via: 'En mano', espera: 'Sí' })
    ] });
  }, { sinLlevar: true });
  const nombres = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo).slice(0, 2).map((a) => a.nombre);
  for (const a of nombres) { await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo); }
  return { A: nombres[0], B: nombres[1] };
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
/* Espera (sondeando) a que la función asíncrona devuelva algo cierto. */
async function hasta(fn, arg) {
  for (let i = 0; i < 60; i++) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(250); }
  throw new Error('no ha llegado a cumplirse: ' + fn.toString().slice(0, 120));
}
const fila = (n) => pagina.locator('#ficha-guia .ash-tarea').nth(n);
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();
const estado = (k) => pagina.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return Hitos.guionDe(null, h).map((g) => [(g.origenGuia || g.id), !!g.hecho, g.espera ? g.espera.quien : '']); }, k);
const hechas = (k) => estado(k).then((l) => l.filter((x) => x[1]).length);
async function anotarDoc(k, numero, tipo, datos) {
  await pagina.evaluate(async ([c, n, t, d]) => { await DocumentosDatos.anotar(c, n, Object.assign({ tipo: t, fecha: U.hoyIso(), registros: [], campos: [], texto: '' }, d || {})); }, [k, numero, tipo, datos]);
}
const guiaAyudas = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => g.ayuda ? [g.id, g.ayuda.tipo, g.ayuda.doc || '', g.ayuda.quien || ''] : [g.id]), TIPO);

console.log('--- la tarea con su ayuda, en el asunto ---');
await abrirFicha(A);
const textos = await pagina.locator('#ficha-guia .ash-tarea').evaluateAll((l) => l.map((x) => x.querySelector('.ash-texto-tarea').textContent));
await comprobar('1. salen las ocho tareas de la guía', textos.length, 8);
await comprobar('1. la tarea con ayuda enseña su resumen', texto(fila(3).locator('.ay-resumen')), 'Registrar · CERTIFICADO · Salida');
await comprobar('1. y el envío dice «se elige en cada asunto»', texto(fila(4).locator('.ay-resumen')), 'Enviar · CERTIFICADO · Quien lo pide · se elige en cada asunto');
await comprobar('1. la que no tiene ayuda no enseña resumen', await fila(5).locator('.ay-resumen').count(), 0);
await comprobar('1. cada ayuda ofrece su botón cuando toca (llamar, añadir uno hecho fuera)', [await texto(fila(0).locator('.ay-boton')), await texto(fila(1).locator('.ay-boton'))], ['Apuntar la llamada', 'Añadir uno ya hecho']);
await comprobar('1. las que esperan al documento no tienen botón y lo dicen', [await fila(2).locator('.ay-boton').count(), await texto(fila(2).locator('.ay-espera'))], [0, 'Espera: CERTIFICADO']);
await comprobar('1. con una respuesta sin contestar sale «Falta: …» en rojo y no hay botón', [await texto(fila(6).locator('.ay-falta')), await fila(6).locator('.ay-boton').count()], ['Falta: quién firma', 0]);
await comprobar('1. las cuatro tareas seguidas del mismo documento van agrupadas con su nombre', pagina.evaluate(() => [document.querySelectorAll('#ficha-guia .ash-tarea.ay-grupo').length, document.querySelector('#ficha-guia .ay-docgrupo').textContent]), [4, '📄 CERTIFICADO']);

console.log('--- se marca sola ---');
await comprobar('2. al principio no hay ninguna hecha', hechas(A), 0);
await anotarDoc(A, 'D26-92001', 'CERTIFICADO');
await abrirFicha(A);
await esperar(() => document.querySelectorAll('#ficha-guia .ash-tarea.hecha').length >= 1);
await comprobar('2. entra el documento del tipo: «Emisión» queda hecha', (await estado(A)).filter((x) => x[1]).map((x) => x[0]), ['g2']);
await comprobar('2. y ahora toca «Poner a la firma»', texto(fila(2).locator('.ay-boton')), 'Poner a la firma');
await anotarDoc(A, 'D26-92001', 'CERTIFICADO', { firmas: 1 });
await abrirFicha(A);
await esperar(() => document.querySelectorAll('#ficha-guia .ash-tarea.hecha').length >= 2);
await comprobar('2. vuelve firmado: «Firma» queda hecha y toca «Registrar»', [(await estado(A)).filter((x) => x[1]).map((x) => x[0]), await texto(fila(3).locator('.ay-boton'))], [['g2', 'g3'], 'Registrar']);
await anotarDoc(A, 'D26-92001', 'CERTIFICADO', { firmas: 1, registros: [{ ano: '26', sentido: 'E', modo: 'M', numero: '12', codigo: '26EM0012' }] });
await abrirFicha(A);
await comprobar('2. un registro de ENTRADA no vale para «Registro de salida»', (await estado(A)).filter((x) => x[1]).map((x) => x[0]), ['g2', 'g3']);
await anotarDoc(A, 'D26-92001', 'CERTIFICADO', { firmas: 1, registros: [{ ano: '26', sentido: 'E', modo: 'M', numero: '12', codigo: '26EM0012' }, { ano: '26', sentido: 'S', modo: 'M', numero: '33', codigo: '26SM0033' }] });
await abrirFicha(A);
await esperar(() => document.querySelectorAll('#ficha-guia .ash-tarea.hecha').length >= 3);
await comprobar('2. llega su registro de salida: «Registro» queda hecha y toca «Enviar»', [(await estado(A)).filter((x) => x[1]).map((x) => x[0]), await texto(fila(4).locator('.ay-boton'))], [['g2', 'g3', 'g4'], 'Enviar']);

console.log('--- «Se elige en cada asunto» y el envío ---');
await fila(4).locator('.ay-boton').click();
await esperar(() => document.querySelector('#ficha-guia .ay-pregunta'));
const via = await pagina.evaluate(() => RecorridoTipo.vias().filter((v) => !TareaPapel.viaEsCorreo(v) && !RecorridoTipo.viaEsVentanilla(v))[0]);
await comprobar('3. el botón pregunta «¿Por dónde?» en una línea, con las vías de la aplicación', texto(fila(4).locator('.ay-pregunta b')), '¿Por dónde?');
await fila(4).locator('.ay-resp[data-ay-valor="' + via + '"]').click();
await esperar((k) => { return document.querySelectorAll('#ficha-guia .ash-tarea.hecha').length >= 4; });
await comprobar('3. contestada, sigue sola: «Marcar enviado» apunta el envío y la tarea queda hecha', (await estado(A)).filter((x) => x[1]).map((x) => x[0]), ['g2', 'g3', 'g4', 'g5']);
await comprobar('3. la vía queda apuntada en el documento', pagina.evaluate(async (k) => { const f = App.E.registro.asuntos[k]; return !!(f.documentos['D26-92001'] && f.documentos['D26-92001'].enviado); }, A), true);

console.log('--- «Después se espera respuesta: Sí» ---');
await anotarDoc(A, 'D26-92002', 'INFORME');
await abrirFicha(A);
await comprobar('4. el envío que espera ofrece su botón', texto(fila(7).locator('.ay-boton')), 'Enviar');
await anotarDoc(A, 'D26-92002', 'INFORME', { enviado: { a: 'la familia', cuando: await pagina.evaluate(() => U.hoyIso()), via: 'En mano', quien: 'Prueba', aMano: true } });
await abrirFicha(A);
await hasta(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return Hitos.guionDe(null, h).some((g) => g.origenGuia === 'g8' && g.espera); }, A);
await comprobar('4. enviado: no queda hecha, queda esperando a la familia', (await estado(A)).filter((x) => x[0] === 'g8'), [['g8', false, 'tutor']]);

console.log('--- dos documentos del mismo tipo ---');
await anotarDoc(B, 'D26-93001', 'CERTIFICADO', { firmas: 0 });
await anotarDoc(B, 'D26-93002', 'CERTIFICADO', { firmas: 0 });
await abrirFicha(B);
await comprobar('5. con dos documentos del tipo, la tarea de firma ofrece su botón', texto(fila(2).locator('.ay-boton')), 'Poner a la firma');
await fila(2).locator('.ay-boton').click();
await esperar(() => document.querySelector('#ficha-guia .ay-pregunta'));
await comprobar('5. pregunta cuál de los dos', [await texto(fila(2).locator('.ay-pregunta b')), await fila(2).locator('.ay-resp').count()], ['¿Cuál de los CERTIFICADO es el de esta tarea?', await pagina.evaluate((k) => AyudasTarea.documentosDe({ nombre: k }, 'CERTIFICADO').length, B)]);
const docElegido = await fila(2).locator('.ay-resp').nth(1).getAttribute('data-ay-valor');
await fila(2).locator('.ay-resp').nth(1).click();
await hasta(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h)[2]; return !!g.espera; }, B);
await comprobar('5. se acuerda: queda a la firma con el documento elegido', pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h)[2]; return [g.espera && g.espera.paso, g.papelDoc && g.papelDoc.numero]; }, B), ['firmado', docElegido]);

console.log('--- «Apuntar la llamada» ---');
await abrirFicha(B);
await pagina.evaluate(() => { window.__llamada = null; Llamadas.abrirDeTarea = (a, h, g) => { window.__llamada = g.texto; }; });
await fila(0).locator('.ay-boton').click();
await comprobar('6. abre «Apuntar llamada» desde la tarea', pagina.evaluate(() => window.__llamada), 'Solicitud');

console.log('--- con «Guía» encendida: «+ Acción» ---');
await abrirFicha(A);
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('7. la tarea sin acción lleva «+ Acción»; las que ya tienen acción, no', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => !!x.querySelector('.ay-mas'))), [false, false, false, false, false, true, false, false]);
await fila(5).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel'));
await comprobar('7. salen las acciones, las de documento primero, y «No encuentro la acción que necesito»', pagina.locator('#ficha-guia .ay-eleccion b').allInnerTexts(), ['Recibir un documento', 'Generar un documento con una plantilla', 'Añadir documento', 'Poner a la firma', 'Registrar', 'Enviar', 'Copiar a otra carpeta', 'Llamar', 'Recibir una petición de palabra', 'Avisar', 'Abrir otro asunto', 'Grabar o cambiar datos', 'Rellenar datos del asunto', 'Comprobar', 'Entregar', 'Recoger', 'Publicar', 'Cobrar', 'Pagar', 'Archivar', 'No encuentro la acción que necesito']);
await comprobar('7. cada una con su línea', (await pagina.locator('#ficha-guia .ay-eleccion small').allInnerTexts()).length, 21);
await pagina.locator('#ficha-guia [data-ay-pon="firma"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="quien"]'));
await comprobar('7. «Poner a la firma» pregunta quién, con todas las respuestas y «Se elige en cada asunto»', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ay-panel [data-ay-q="quien"]')].map((r) => r.value)), await pagina.evaluate(() => RecorridoTipo.FIRMAS.filter((f) => f !== 'Nadie').concat([AyudasTarea.CADA])));
await comprobar('7. el documento nace sin contestar (la aplicación no lo adelanta) y la tarea dice «Falta: qué documento»', [await pagina.locator('#ficha-guia .ay-panel .ay-doc').inputValue(), await texto(fila(5).locator('.ay-falta')), await fila(5).locator('.ay-boton').count()], ['', 'Falta: qué documento', 0]);
await pagina.locator('#ficha-guia .ay-panel .ay-doc').fill('CERTIFICADO');
await pagina.locator('#ficha-guia .ay-panel .ay-doc').press('Tab');
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-q="quien"]') && document.querySelector('#ficha-guia .ay-panel .ay-doc').value === 'CERTIFICADO');
await comprobar('7. cada respuesta lleva la línea de lo que provocará', pagina.locator('#ficha-guia .ay-panel .ay-op').first().innerText().then((t) => /Se espera y se reclama a Administración; basta una firma\./.test(t)), true);
await pagina.locator('#ficha-guia .ay-panel [data-ay-q="quien"][value="Jefatura de Estudios"]').check();
await pagina.waitForFunction((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[5].ayuda.quien === 'Jefatura de Estudios', TIPO, { timeout: 15000 });
await hasta(() => { const r = document.querySelectorAll('#ficha-guia .ash-tarea')[5].querySelector('.ay-resumen'); return !!r && r.textContent.indexOf('Jefatura') !== -1; });
await comprobar('7. la respuesta se guarda en la guía del tipo', guiaAyudas().then((l) => l[5]), ['g6', 'firma', 'CERTIFICADO', 'Jefatura de Estudios']);
await comprobar('7. y el resumen sale bajo la tarea', texto(fila(5).locator('.ay-resumen')), 'Poner a la firma · CERTIFICADO · Jefatura de Estudios');
await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar]').click();
await esperar(() => !document.querySelector('#ficha-guia .ay-panel') || document.querySelector('#ficha-guia .ay-mas'));
await comprobar('7. «Quitar la acción» la deja en texto', guiaAyudas().then((l) => l[5]), ['g6']);

console.log('--- «No encuentro lo que necesito» ---');
await pagina.evaluate(() => { window.__aviso = null; window.Soporte = { abrir: (o) => { window.__aviso = o; return true; } }; });
await fila(5).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia [data-ay-noesta]'));
await pagina.locator('#ficha-guia [data-ay-noesta]').click();
await comprobar('8. manda un aviso de mejora con la frase y el tipo', pagina.evaluate(() => window.__aviso), { tipo: 'mejora', texto: 'Falta una acción para: Una tarea sin ayuda (' + TIPO + ')' });

console.log('--- lo que ya estaba no marca la tarea ---');
await comprobar('8. un documento que ya estaba al poner la ayuda no la marca; uno nuevo sí', pagina.evaluate(() => {
  const a = { nombre: 'X' }, ay = { tipo: 'recibir', doc: 'CERTIFICADO' }, g = { ayuda: ay, ayudaBase: { doc: 'CERTIFICADO', n: 2 } };
  const orig = TareaPapel.fichaDe;
  TareaPapel.fichaDe = () => ({ documentos: { 1: { tipo: 'CERTIFICADO' }, 2: { tipo: 'CERTIFICADO' } } });
  const igual = AyudasTarea.yaEstaba(a, g);
  TareaPapel.fichaDe = () => ({ documentos: { 1: { tipo: 'CERTIFICADO' }, 2: { tipo: 'CERTIFICADO' }, 3: { tipo: 'CERTIFICADO' } } });
  const nuevo = AyudasTarea.yaEstaba(a, g);
  TareaPapel.fichaDe = orig;
  return [igual, nuevo];
}), [true, false]);

console.log('--- una ayuda recién puesta no se marca sola ni adelanta nada ---');
const registro = (k, frase) => pagina.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [k, frase]);
const casillaG6 = () => pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h).filter((x) => x.origenGuia === 'g6')[0]; return !!(g && g.hecho); }, B);
await abrirFicha(B);   /* B ya tiene dos CERTIFICADO */
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
const antes = (await registro(B, 'Una tarea sin ayuda')).length;
for (const tipo of ['recibir', 'fuera', 'generar']) {
  if (await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar]').count()) { await pagina.locator('#ficha-guia .ay-panel [data-ay-quitar]').click(); await hasta(() => !document.querySelector('#ficha-guia .ay-panel') && !!document.querySelector('#ficha-guia .ay-mas')); }
  if (!(await pagina.locator('#ficha-guia .ay-panel').count())) await fila(5).locator('.ay-mas').click();   /* fila 985: «+ Acción» abre y cierra; si la lista ya está abierta, no se vuelve a pulsar */
  await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
  await pagina.locator('#ficha-guia [data-ay-pon="' + tipo + '"]').click();
  await esperar(() => document.querySelector('#ficha-guia .ay-panel .ay-doc'));
  await pagina.waitForTimeout(500);
  await comprobar('11. «' + tipo + '» sobre un asunto que ya tiene el documento: falta el documento, sin marcar y sin tocar el Registro', [await texto(fila(5).locator('.ay-falta')), await casillaG6(), (await registro(B, 'Una tarea sin ayuda')).length - antes], ['Falta: qué documento', false, 0]);
}
await pagina.locator('#ficha-guia [data-ay-quitar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-mas'));
await fila(5).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await pagina.locator('#ficha-guia [data-ay-pon="recibir"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel .ay-doc'));
await pagina.locator('#ficha-guia .ay-panel .ay-doc').fill('CERTIFICADO');
await pagina.locator('#ficha-guia .ay-panel .ay-doc').press('Tab');
await hasta(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h).filter((x) => x.origenGuia === 'g6')[0]; return !!(g && g.ayuda && g.ayuda.doc === 'CERTIFICADO' && g.ayudaBase); }, B);
await pagina.waitForTimeout(500);
await comprobar('11. contestado el documento, lo que ya estaba no la marca', [await casillaG6(), (await registro(B, 'Una tarea sin ayuda')).length - antes], [false, 0]);
await anotarDoc(B, 'D26-93005', 'CERTIFICADO');
await abrirFicha(B);
await hasta(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h).filter((x) => x.origenGuia === 'g6')[0]; return !!(g && g.hecho); }, B);
await comprobar('11. llega un documento nuevo del tipo: ahora sí se marca', casillaG6(), true);

console.log('--- desmarcar a mano se respeta ---');
const lineasAntes = (await registro(B, 'Una tarea sin ayuda')).length;
await fila(5).locator('.ash-casilla').uncheck();
await hasta(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h).filter((x) => x.origenGuia === 'g6')[0]; return !!(g && !g.hecho); }, B);
await abrirFicha(B);
await pagina.waitForTimeout(800);
await comprobar('12. desmarcada a mano, sigue desmarcada tras repintar', casillaG6(), false);
await comprobar('12. el Registro apunta una sola línea más: «Tarea sin hacer»', (await registro(B, 'Una tarea sin ayuda')).length - lineasAntes, 1);
await anotarDoc(B, 'D26-93006', 'CERTIFICADO');
await abrirFicha(B);
await hasta(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h).filter((x) => x.origenGuia === 'g6')[0]; return !!(g && g.hecho); }, B);
await comprobar('12. llega otro documento: cambia lo que hay y se vuelve a marcar sola', casillaG6(), true);

console.log('--- «Llamar» con «¿Después se espera respuesta?» ---');
await pagina.evaluate(async ([k, tipo]) => {
  await GuiasDelCentro.cambiarPasos(tipo, (pasos) => { const p = pasos.filter((x) => x.listaDeTareas)[0]; p.guion.push({ id: 'g9', texto: 'Llamar y esperar', explicacion: '', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'Sí' } }, { id: 'g10', texto: 'Llamar y seguir', explicacion: '', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' } }); });
}, [A, TIPO]);
await abrirFicha(A);
const llamar = (origen) => pagina.evaluate(async ([k, o]) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0], h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k));
  const g = Hitos.guionDe(a, h).filter((x) => x.origenGuia === o)[0];
  await Llamadas.marcarSiHablado(a, { h, g }, 'si');
  const h2 = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)), g2 = Hitos.guionDe(a, h2).filter((x) => x.origenGuia === o)[0];
  return [!!g2.hecho, g2.espera ? g2.espera.quien : ''];
}, [A, origen]);
await comprobar('13. «Llamar» con «Sí»: apuntada la llamada, queda «Esperando a…» y no hecha', llamar('g9'), [false, 'tutor']);
await comprobar('13. «Llamar» con «No»: queda hecha', llamar('g10'), [true, '']);
console.log('--- sin respuestas adelantadas; «Se elige en cada asunto» pregunta en una línea ---');
await comprobar('14. una ayuda de enviar o llamar recién puesta nace sin contestar, también «¿Después se espera respuesta?»', pagina.evaluate(() => [AyudasTarea.nueva('enviar'), AyudasTarea.nueva('llamar'), AyudasTarea.falta(AyudasTarea.nueva('llamar'))]), [{ tipo: 'enviar' }, { tipo: 'llamar' }, 'a quién']);
await pagina.evaluate(async ([tipo]) => {
  await GuiasDelCentro.cambiarPasos(tipo, (pasos) => { const p = pasos.filter((x) => x.listaDeTareas)[0]; p.guion.push({ id: 'g11', texto: 'Firma a elegir', explicacion: '', ayuda: { tipo: 'firma', doc: 'CERTIFICADO', quien: AyudasTarea.CADA } }, { id: 'g12', texto: 'Llamar a elegir', explicacion: '', ayuda: { tipo: 'llamar', aquien: AyudasTarea.CADA, espera: 'No' } }); });
}, [TIPO]);
await abrirFicha(B);
const ultimas = () => pagina.locator('#ficha-guia .ash-tarea');
const nF = await ultimas().count();
await ultimas().nth(nF - 2).locator('.ay-boton').click();
await esperar(() => document.querySelectorAll('#ficha-guia .ay-pregunta').length >= 1);
await comprobar('14. «Poner a la firma» con «Se elige» pregunta quién en una línea, sin ventana', [await texto(ultimas().nth(nF - 2).locator('.ay-pregunta b')), await pagina.locator('#capa:not(.oculto)').count()], ['¿Quién lo firma?', 0]);
await ultimas().nth(nF - 1).locator('.ay-boton').click();
await esperar(() => document.querySelectorAll('#ficha-guia .ay-pregunta').length >= 2);
await comprobar('14. «Llamar» con «A quién: Se elige» pregunta a quién en una línea', texto(ultimas().nth(nF - 1).locator('.ay-pregunta b')), '¿A quién?');
console.log('--- lo de siempre ---');
await abrirFicha(B);
await comprobar('9. con «Guía» apagada, una tarea sin ayuda sigue como antes (casilla, sin «+ Ayuda»)', pagina.evaluate(() => { const f = document.querySelectorAll('#ficha-guia .ash-tarea')[5]; return [!!f.querySelector('.ash-casilla'), !!f.querySelector('.ay-mas')]; }), [true, false]);
await comprobar('10. sin errores en la consola', errores, []);

await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
