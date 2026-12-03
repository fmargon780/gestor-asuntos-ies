/* Prueba de la fila 837 de docs/COLA.md (docs/837-CAMBIAR-UN-DATO-DEL-ASUNTO.md): «Cambiar» un dato ya escrito de un asunto
   (fecha, número, texto), con «Volver a generar» el documento que usaba el dato si aún no ha salido. Con Chromium real y los datos
   inventados (?demo=1&auto=1&aula=1). */

import { chromium } from 'playwright';
import { appendFileSync } from 'node:fs';
const traza = (t) => { if (process.env.TRAZA) appendFileSync(process.env.TRAZA, t + '\n'); };

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  traza('espera ' + titulo);
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVIVENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Lara Pardo/.test(x.nombre)), null, { timeout: 30000 });

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
const claves = await pagina.evaluate((t) => App.E.listaAbiertos.filter((a) => a.leido && a.leido.tipo === t).map((a) => a.nombre), TIPO);
const NUEVO = claves.filter((c) => /Rubio Vega/.test(c))[0], ARCHIVO_O_OTRO = null;
async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForTimeout(700);
  await pagina.evaluate(() => { const t = document.getElementById('ficha-datos-bloque'); const c = t && t.closest('.ficha-plegable'); if (c) c.classList.add('abierto'); });
}
const fila = (titulo) => pagina.locator('#ficha-datos-tramite .ficha-dato').filter({ has: pagina.locator('span:first-child', { hasText: new RegExp('^' + titulo) }) }).first();
const textoDeFila = (titulo) => fila(titulo).innerText().then((t) => t.replace(/\s+/g, ''));
async function cambiarCon(titulo, valor) {
  await fila(titulo).locator('.ficha-dato-cambiar-valor').click();
  await pagina.waitForSelector('#cambiar-dato-valor', { state: 'visible' });
  await pagina.fill('#cambiar-dato-valor', valor);
  await pagina.click('#cuadro-aceptar');
  await pagina.waitForTimeout(900);
}
const avisos = () => pagina.evaluate(() => Array.from(document.querySelectorAll('#mensajes .mensaje')).map((m) => m.innerText.replace(/\s+/g, ' ').trim()));
const quitarAvisos = () => pagina.evaluate(() => { document.getElementById('mensajes').innerHTML = ''; });
const ficherosDelAsunto = () => pagina.evaluate(async (k) => (await Carpetas.ficheros(App.E.listaAbiertos.filter((x) => x.nombre === k)[0].handle)).map((f) => f.nombre).filter((n) => /D26-/.test(n)).sort(), NUEVO);

await abrirFicha(NUEVO);
console.log('--- «Cambiar» en los datos ---');
await comprobar('1. «Primer día» y «Días lectivos» llevan «Cambiar»', [await fila('Primer día').locator('.ficha-dato-cambiar-valor').count(), await fila('Días lectivos').locator('.ficha-dato-cambiar-valor').count()], [1, 1]);

/* La nota, hecha con 3 días lectivos, sin registrar. */
traza('generando la nota');
const hecha = await pagina.evaluate(async (k) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  const h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0], g = Hitos.guionDe(a, h)[0];
  const p = (await PlantillasDocumento.plantillasDelAsunto(a)).filter((x) => x.tipoDocumento === g.papel)[0];
  const r = await PlantillasDocumento.generar(a, p, 'abierto', { hito: h, idPasoGuion: g.id });
  await TareaPapel.asignar(a, h, g, { numero: r.numero, nombre: r.nombre, firmas: TareaPapel.firmasDePlantilla(p), quienFirma: '' });
  if (window.WordVisor && WordVisor.cerrarSiAbierto) WordVisor.cerrarSiAbierto();
  return { numero: r.numero, nombre: r.nombre, plantilla: p.nombre };
}, NUEVO);
await abrirFicha(NUEVO);
const textoDelWord = (nombre) => pagina.evaluate(async ([k, n]) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  const h = await a.handle.getFileHandle(n);
  const xml = await Docx.leerEntradaDeTexto(new Uint8Array(await (await h.getFile()).arrayBuffer()), 'word/document.xml');
  return xml.replace(/<[^>]+>/g, '');
}, [NUEVO, nombre]);
await comprobar('2. la nota se hizo con «3 días lectivos»', /3 días lectivos/.test(await textoDelWord(hecha.nombre)), true);

console.log('--- Cambiar «Días lectivos» ---');
await fila('Días lectivos').locator('.ficha-dato-cambiar-valor').click();
await pagina.waitForSelector('#cambiar-dato-valor', { state: 'visible' });
await comprobar('3. la ventana trae el valor de ahora, y «Guardar» se apaga con la casilla vacía', await (async () => {
  const antes = await pagina.inputValue('#cambiar-dato-valor');
  await pagina.fill('#cambiar-dato-valor', '');
  const apagado = await pagina.evaluate(() => document.getElementById('cuadro-aceptar').disabled);
  await pagina.fill('#cambiar-dato-valor', '2');
  const encendido = await pagina.evaluate(() => !document.getElementById('cuadro-aceptar').disabled);
  return [antes, apagado, encendido];
})(), ['3', true, true]);
await pagina.click('#cuadro-cancelar');
await pagina.waitForTimeout(300);
await comprobar('4. cancelar no cambia nada', await textoDeFila('Días lectivos'), 'Díaslectivos3Cambiar');

await quitarAvisos();
await cambiarCon('Días lectivos', '1');
await comprobar('5. la ficha enseña 1 y el registro del asunto dice «Días lectivos: de 3 a 1»', [await textoDeFila('Días lectivos'), (await pagina.evaluate((k) => ((App.E.registro.asuntos[k] || {}).notas || []).map((n) => n.texto), NUEVO)).includes('Días lectivos: de 3 a 1')], ['Díaslectivos1Cambiar', true]);
const boton = pagina.locator('#mensajes .mensaje-boton');
await comprobar('6. el aviso verde trae «Volver a generar «…»»', [await boton.count(), (await boton.first().innerText()).replace(/\s+/g, ' ')], [1, 'Volver a generar «' + hecha.plantilla + '»']);
await boton.first().click();
await pagina.waitForFunction(async ([k, n]) => !(await Carpetas.ficheros(App.E.listaAbiertos.filter((x) => x.nombre === k)[0].handle)).some((f) => f.nombre === n), [NUEVO, hecha.nombre], { timeout: 15000 });
await pagina.waitForTimeout(1200);
const nuevaNota = await pagina.evaluate(async (k) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  const h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0], g = Hitos.guionDe(a, h)[0];
  if (window.WordVisor && WordVisor.cerrarSiAbierto) WordVisor.cerrarSiAbierto();
  return g.papelDoc;
}, NUEVO);
await comprobar('7. el documento viejo salió de la carpeta y la tarea tiene uno nuevo', [nuevaNota.numero !== hecha.numero, nuevaNota.nombre !== hecha.nombre, (await ficherosDelAsunto()).some((n) => n.indexOf(hecha.numero) !== -1)], [true, true, false]);
await comprobar('8. la nota nueva dice «1 día lectivo que comenzará»', /1 día lectivo que comenzará/.test(await textoDelWord(nuevaNota.nombre)), true);

console.log('--- «Primer día», con el calendario ---');
await abrirFicha(NUEVO);
await quitarAvisos();
await fila('Primer día').locator('.ficha-dato-cambiar-valor').click();
await pagina.waitForSelector('#cambiar-dato-valor[type="date"]', { state: 'visible' });
await pagina.fill('#cambiar-dato-valor', '2026-11-30');
await pagina.click('#cuadro-aceptar');
await pagina.waitForTimeout(900);
await comprobar('9. se cambia con el calendario y la ficha lo enseña', await textoDeFila('Primer día'), 'Primerdía30/11/2026Cambiar');
await pagina.locator('#mensajes .mensaje-boton').first().click();
await pagina.waitForTimeout(2500);
const nota3 = await pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; const h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0]; if (window.WordVisor && WordVisor.cerrarSiAbierto) WordVisor.cerrarSiAbierto(); return Hitos.guionDe(a, h)[0].papelDoc; }, NUEVO);
await comprobar('10. la nota rehecha lleva el día nuevo', /lunes 30 de noviembre/.test(await textoDelWord(nota3.nombre)), true);

console.log('--- Un documento que ya salió ---');
await pagina.evaluate(async ([k, n]) => { await DocumentosDatos.anotar(k, n, { registros: [{ ano: 2026, sentido: 'salida', modo: 'manual', numero: '1', codigo: 'S26-1' }] }); }, [NUEVO, nota3.numero]);
await abrirFicha(NUEVO);
await quitarAvisos();
await cambiarCon('Días lectivos', '2');
const avisosSalio = await avisos();
await comprobar('11. con la nota registrada, aviso ámbar y sin botón de volver a generar', [avisosSalio.some((t) => /ya salió con el dato anterior/.test(t)), await pagina.locator('#mensajes .mensaje-boton').count()], [true, 0]);
await comprobar('12. la nota no cambia', /1 día lectivo que comenzará/.test(await textoDelWord(nota3.nombre)), true);

console.log('--- Otros datos y otros asuntos ---');
await comprobar('13. un dato de texto de otro tipo de asunto se cambia igual', await (async () => {
  const otro = await pagina.evaluate(() => { const a = App.E.listaAbiertos.filter((x) => x.leido && x.leido.tipo && x.leido.tipo !== 'EXPULSIÓN AULA CONVIVENCIA' && x.leido.reconocido)[0]; return a ? a.nombre : ''; });
  if (!otro) return 'sin otro asunto';
  await pagina.evaluate(async (k) => { await DatosDelAsunto.guardar(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], 'Observación de prueba', 'primera'); }, otro);
  await abrirFicha(otro);
  await cambiarCon('Observación de prueba', 'segunda');
  return /segunda.*Cambiar/.test(await textoDeFila('Observación de prueba'));
})(), true);
await comprobar('14. lo que viene de la ficha de la persona, lo calculado o una lista no lleva «Cambiar»; en consulta o archivo, tampoco', await pagina.evaluate(() => {
  const f = { titulo: 'X', cambiarDato: { clase: 'texto', crudo: 'a' } };
  const abiertoSi = CambiarDato.botonHtml(f) !== '';
  const antes = FichaNucleo.modoActual;
  FichaNucleo.modoActual = 'archivo';
  const archivo = CambiarDato.botonHtml(f);
  FichaNucleo.modoActual = antes;
  return [abiertoSi, archivo === '', CambiarDato.aplica({ origen: 'fichero' }, 'texto'), CambiarDato.aplica({ origen: 'calculado' }, 'numero'), CambiarDato.aplica({ origen: 'propio' }, 'lista'), CambiarDato.aplica({ origen: 'propio' }, 'fecha')];
}), [true, true, false, false, false, true]);
await comprobar('15. la consola, sin errores', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
