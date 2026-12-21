/* Fila 1042 (docs/1042-FORMULARIOS-DEL-CENTRO-EN-PDF.md): formularios del centro en PDF, tal cual.
   Con Chromium real y la copia de pruebas con `&pdf=1` (dos plantillas en PDF del tipo BAJA MEDICA); el envío del correo es simulado. */
import { chromium } from 'playwright';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const PDF = (t) => Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n% ' + t + '\ntrailer<</Root 1 0 R>>\n%%EOF\n');
const p = await navegador.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1&pdf=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 30000 });
await p.waitForTimeout(1500);
const esperar = (js, arg) => p.waitForFunction(js, arg, { timeout: 15000 });
/* `waitForFunction(async …)` no espera de verdad (docs/LECCIONES.md): se espera con un bucle. */
async function hasta(fn, arg, ms = 15000) {
  const fin = Date.now() + ms;
  while (Date.now() < fin) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); }
  throw new Error('No se cumplió a tiempo: ' + fn.toString().slice(0, 120));
}
const aviso = (re) => p.waitForFunction((r) => [...document.querySelectorAll('#mensajes .mensaje')].some((m) => new RegExp(r).test(m.textContent)), re, { timeout: 15000 });
async function elegirFicheros(accion, ficheros) {
  const [sel] = await Promise.all([p.waitForEvent('filechooser', { timeout: 10000 }), accion()]);
  await sel.setFiles(ficheros);
}
async function pantallaPlantillas() {
  await p.evaluate(() => { App.ir('herramientas'); document.getElementById('bloque-plantillas').open = true; });
  await p.waitForFunction(() => /\d+ de documentos · \d+ de correo/.test(document.getElementById('plantillas-resumen').textContent), null, { timeout: 15000 });
  await p.click('#plantillas-abrir');
  await p.waitForSelector('.pt-tabla');
}
const fila = (nombre) => p.locator('.pt-tabla tbody tr').filter({ has: p.locator('.pt-nombre', { hasText: nombre }) });

console.log('--- 1. la pantalla de plantillas ---');
await pantallaPlantillas();
await comprobar('1. la pestaña se llama «Documentos»', p.locator('.pt-pestana').first().innerText().then((t) => t.replace(/\d+/, 'N')), 'Documentos (N)');
await comprobar('1. la plantilla en PDF lleva la marca «PDF» y la de Word no', [await fila('Solicitud de permiso').locator('.pt-etiqueta-pdf').count(), await fila('Certificado de notas').locator('.pt-etiqueta-pdf').count()], [1, 0]);
await comprobar('1. el PDF tiene «Ver» y «Cambiar», no «Retocar»', fila('Solicitud de permiso').locator('.pt-acciones > button').allInnerTexts(), ['Ver', 'Cambiar']);
await fila('Solicitud de permiso').locator('summary').click();
await comprobar('1. su menú «⋮»: Descargar el PDF, Sustituir, Dejar fuera de uso, Borrar', fila('Solicitud de permiso').locator('.pt-menu button').allInnerTexts(), ['Descargar el PDF', 'Sustituir el fichero…', 'Dejar fuera de uso…', 'Borrar']);
const [descarga] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), fila('Solicitud de permiso').locator('[data-accion="descargar"]').click()]);
await comprobar('1. «Descargar el PDF» baja el fichero tal cual', descarga.suggestedFilename(), 'Solicitud de permiso.pdf');
await fila('Autorización escaneada').locator('[data-accion="ver"]').click();
await p.waitForSelector('#pdf-formulario:not(.oculto) iframe');
await comprobar('1. «Ver» abre el PDF en grande, sin «Enviar por correo»', [await p.locator('#pdf-formulario .word-visor-nombre').innerText(), await p.locator('#pdf-formulario .pdf-formulario-enviar').isVisible()], ['Autorización escaneada', false]);
await p.click('#pdf-formulario .pdf-formulario-cerrar');
await comprobar('1. se cierra', p.locator('#pdf-formulario').evaluate((e) => e.classList.contains('oculto')), true);

console.log('--- 2. «+ Nueva plantilla» con un PDF ---');
await p.click('#pt-nueva');
await p.waitForSelector('#pd-traer-word');
await comprobar('2. el botón dice «Traer un fichero del ordenador…»', p.locator('#pd-traer-word').innerText(), 'Traer un fichero del ordenador…');
await elegirFicheros(() => p.click('#pd-traer-word'), { name: 'Hoja de salida.pdf', mimeType: 'application/pdf', buffer: PDF('salida') });
await esperar(() => document.getElementById('pd-fichero').value === 'Hoja de salida.pdf');
await comprobar('2. con el PDF elegido se esconden quien firma, visto bueno y el logo', p.evaluate(() => [document.getElementById('pd-solo-word').classList.contains('oculto'), !document.getElementById('pd-nota-pdf').classList.contains('oculto')]), [true, true]);
await p.fill('#pd-nombre', 'Hoja de salida');
await p.fill('#pd-tipo-doc', 'FORMULARIO');
await p.selectOption('#pd-categoria', 'PERSONAL');
await p.selectOption('#pd-tipo', 'BAJA MEDICA');
await p.click('#cuadro-aceptar');
await aviso('Plantilla de documento creada');
await esperar(() => Plantillas.enMemoria().documentos.some((d) => d.nombre === 'Hoja de salida'));
await comprobar('2. se guarda sin quien firma ni visto bueno', p.evaluate(() => { const d = Plantillas.enMemoria().documentos.filter((x) => x.nombre === 'Hoja de salida')[0]; return [d.fichero, d.firmante, d.vistoBueno, d.tipoDocumento]; }), ['Hoja de salida.pdf', '', '', 'FORMULARIO']);
await comprobar('2. el fichero está en la carpeta de plantillas', p.evaluate(async () => (await Carpetas.ficheros(await PlantillasDocumento._interno.carpetaDePlantillas())).some((f) => f.nombre === 'Hoja de salida.pdf')), true);
await comprobar('2. un fichero que no es un PDF se rechaza', (async () => {
  await p.click('#pt-nueva'); await p.waitForSelector('#pd-traer-word');
  await elegirFicheros(() => p.click('#pd-traer-word'), { name: 'falso.pdf', mimeType: 'application/pdf', buffer: Buffer.from('esto no es un pdf') });
  await aviso('no es un PDF');
  await p.click('#cuadro-cancelar');
  return true;
})(), true);

console.log('--- 3. «Traer varios PDF…» ---');
await p.waitForSelector('#pt-varios');
await elegirFicheros(() => p.click('#pt-varios'), [
  { name: 'Uno.pdf', mimeType: 'application/pdf', buffer: PDF('uno') },
  { name: 'Dos.pdf', mimeType: 'application/pdf', buffer: PDF('dos') },
  { name: 'Roto.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nada') }]);
await p.waitForSelector('.pv-tabla tbody tr');
await comprobar('3. una línea por fichero, con el nombre propuesto', p.evaluate(() => [...document.querySelectorAll('.pv-tabla tbody tr')].map((t) => [t.querySelector('.pv-fichero').firstChild.textContent, t.querySelector('.pv-nombre').value])), [['Uno.pdf', 'Uno'], ['Dos.pdf', 'Dos'], ['Roto.pdf', 'Roto']]);
await comprobar('3. el que no es PDF lo dice', p.locator('.pv-tabla tbody tr').nth(2).locator('.pt-ambar').first().innerText(), 'No sirve: no es un PDF.');
const f1 = p.locator('.pv-tabla tbody tr').nth(0);
await f1.locator('.pv-tipo').fill('BAJA MEDICA');
await f1.locator('.pv-doc').fill('FORMULARIO');
await f1.locator('.pv-nombre').fill('Formulario uno');
await p.click('#pv-guardar');
await aviso('Plantilla en PDF creada');
await comprobar('3. la completa se da de alta y sale de la tabla; la incompleta se queda diciendo qué falta', p.evaluate(() => [
  Plantillas.enMemoria().documentos.filter((d) => d.nombre === 'Formulario uno').map((d) => [d.fichero, d.tipo, d.categoria, d.tipoDocumento]),
  [...document.querySelectorAll('.pv-tabla tbody tr')].map((t) => t.querySelector('.pv-fichero').firstChild.textContent),
  (document.querySelector('.pv-falta') || {}).textContent]),
  [[['Uno.pdf', 'BAJA MEDICA', 'PERSONAL', 'FORMULARIO']], ['Dos.pdf', 'Roto.pdf'], 'Falta el tipo de asunto, el tipo de documento.']);
/* Que todo se vea: el revisor encontró la tabla cortada por la derecha dentro del cuadro. */
const loQueSeSale = () => p.evaluate(() => {
  const c = document.getElementById('cuadro-cuerpo'), r = c.getBoundingClientRect(), mal = [];
  if (c.scrollWidth > c.clientWidth + 1) mal.push('el cuadro se desplaza de lado');
  document.querySelectorAll('.pv-tabla, .pv-tabla input, .pv-tabla button, .pv-tabla .pt-ambar').forEach((e) => { const x = e.getBoundingClientRect(); if (!x.width || x.left < r.left - 1 || x.right > r.right + 1) mal.push(e.className); });
  return mal;
});
for (const ancho of [1920, 1400, 1000, 700]) {
  await p.setViewportSize({ width: ancho, height: 1000 });
  await comprobar('3. a ' + ancho + ' px de ancho se ven todas las columnas, «Quitar» y lo que falta', loQueSeSale(), []);
}
await p.setViewportSize({ width: 1400, height: 1000 });
if (process.env.CAPTURA) await p.screenshot({ path: process.env.CAPTURA });
await p.locator('.pv-tabla tbody tr').nth(0).locator('.pv-quitar').click();
await comprobar('3. una línea se puede quitar', p.locator('.pv-tabla tbody tr').count(), 1);
await p.click('#cuadro-aceptar');
await comprobar('3. al cerrar, el cuadro vuelve a su ancho normal', p.waitForSelector('#capa', { state: 'hidden' }).then(() => p.evaluate(() => document.querySelector('#capa .cuadro').classList.contains('cuadro-ancho'))), false);
await p.evaluate(() => PlantillasPantalla.cerrar());

console.log('--- 4. en el asunto ---');
const A = await p.evaluate(() => App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'BAJA MEDICA')[0].nombre);
await p.evaluate(async () => { App.ir('abiertos'); await Plantillas.cargar(App.E.gestor); CorreoEnviar.tieneConexion = () => true; window.__enviados = [];
  CorreoEnviar.enviar = async (c) => { if (c.accion === 'numero') { window.__numeros = (window.__numeros || 0) + 1; return { ok: true, numero: c.minimo + 1 }; } window.__enviados.push(c); return window.__falla ? { ok: false, motivo: 'El programa de Google no contesta' } : { ok: true, hilo: 'h' + window.__enviados.length, matricula: 'm1' }; }; });
async function abrirFicha() {
  await p.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'), A);
  await p.waitForSelector('#pantalla-asunto:not(.oculto)');
  await p.waitForSelector('#ficha-generar-enviar .ficha-generar-cab');
  await p.waitForTimeout(500);
}
const ficheros = () => p.evaluate(async (a) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).map((f) => f.nombre).sort(), A);
const lineas = (frase) => p.evaluate(([c, f]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf(f) !== -1).map((l) => l.texto), [A, frase]);
await abrirFicha();
const antes = await ficheros();
const contadorAntes = await p.evaluate(() => Numeros.proximo ? JSON.stringify(Numeros.proximo('documentos', '')) : '');
await p.click('#ficha-generar-enviar .ficha-generar-cab');
await comprobar('4. en «Generar documento ▾» el PDF sale con la marca «PDF»', p.locator('.ficha-menu:not(.oculto) .ficha-menu-opcion').allInnerTexts().then((t) => t.filter((x) => /PDF/.test(x)).sort()), ['Autorización escaneada · PDF', 'Formulario uno · PDF', 'Hoja de salida · PDF', 'Solicitud de permiso · PDF']);
await p.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Solicitud de permiso · PDF');
await p.waitForSelector('#pdf-formulario:not(.oculto) iframe');
await comprobar('4. se abre el PDF con Imprimir, Enviar por correo y Cerrar; no se guarda nada', [await p.locator('#pdf-formulario .word-visor-botones button').allInnerTexts(), JSON.stringify(await ficheros()) === JSON.stringify(antes)], [['Imprimir', 'Enviar por correo', 'Cerrar'], true]);
await p.click('#pdf-formulario .pdf-formulario-imprimir');
await esperar((a) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === a)[0]).some((l) => /Impreso el formulario «Solicitud de permiso»/.test(l.texto)), A);
await p.click('#pdf-formulario .pdf-formulario-imprimir');
await p.waitForTimeout(500);
await comprobar('4. imprimir deja una sola línea (aunque se pulse dos veces), ningún fichero y el mismo contador', [(await lineas('Impreso el formulario «Solicitud de permiso»')).length, JSON.stringify(await ficheros()) === JSON.stringify(antes),
  await p.evaluate(() => Numeros.proximo ? JSON.stringify(Numeros.proximo('documentos', '')) : '')], [1, true, contadorAntes]);

console.log('--- 5. enviar por correo ---');
await p.click('#pdf-formulario .pdf-formulario-enviar');
await p.waitForSelector('#correo-formulario .adjunto-marca');
await comprobar('5. el cuadro de Correo trae el PDF marcado como «aún sin guardar»', p.evaluate(() => [...document.querySelectorAll('#correo-formulario .adjunto-marca')].filter((c) => c.checked).map((c) => c.value)), ['«Solicitud de permiso» · PDF aún sin guardar']);
await p.click('#cuadro-cancelar, #cuadro-aceptar >> visible=true').catch(() => {});
await p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 10000 });
await comprobar('5. cerrar sin enviar no deja nada en el asunto', JSON.stringify(await ficheros()) === JSON.stringify(antes), true);
async function prepararEnvio(falla) {
  await p.evaluate((f) => { window.__falla = f; }, falla);
  await p.click('#pdf-formulario .pdf-formulario-enviar');
  await p.waitForSelector('#correo-formulario .adjunto-marca');
  await p.evaluate(() => { const para = document.querySelector('#correo-formulario .correo-para-lista input[type=checkbox], #correo-formulario input.para-marca'); if (para && !para.checked) para.click(); });
}
await p.evaluate((a) => { window.__asunto = a; }, A);
await prepararEnvio(true);
await p.evaluate(() => { CorreoCuadro.pintarResumen(Gestor.asuntos().filter((x) => x.nombre === window.__asunto)[0], { para: 'alguien@example.invalid', cc: '', cco: '', asunto: 'Formulario', cuerpo: 'Hola', cuerpoHtml: '', adjuntos: ['«Solicitud de permiso» · PDF aún sin guardar'], plantilla: '', falta: [] }); });
await p.click('#correo-confirmar-envio');
await p.waitForSelector('#correo-resumen .aviso-rojo');
await comprobar('5. un envío que falla no deja copia', JSON.stringify(await ficheros()) === JSON.stringify(antes), true);
await p.evaluate(() => { window.__falla = false; });
await p.click('#correo-confirmar-envio');
await p.waitForSelector('#correo-resumen .aviso-ambar', { timeout: 8000 }).catch(async (e) => { console.log('RESUMEN: ' + (await p.locator('#correo-resumen').innerText()) + ' | enviados ' + (await p.evaluate(() => window.__enviados.length)) + ' | boton ' + (await p.evaluate(() => { const b = document.getElementById('correo-confirmar-envio'); return b ? b.disabled + ':' + b.textContent : 'nada'; })) + ' | ' + errores.join(' // ')); throw e; });
await p.waitForTimeout(800);
const despues = await ficheros();
const nuevo = despues.filter((n) => antes.indexOf(n) === -1 && /FORMULARIO/.test(n));   /* el otro fichero nuevo es el PDF del correo enviado (fila 236) */
await comprobar('5. al enviar queda una sola copia, con su número y su tipo de documento', [nuevo.length, /^\d{6} FORMULARIO D\d{2}-\d+\.pdf$/.test(nuevo[0] || '')], [1, true]);
await comprobar('5. el correo salió con ese mismo nombre (el del reintento también)', p.evaluate(() => window.__enviados.map((e) => e.adjuntos.map((a) => a.nombre)).map((l) => l[l.length - 1]).filter((x, i, l) => l.indexOf(x) === i).length), 1);
await comprobar('5. y está apuntado como documento del asunto, con su tipo de documento y la plantilla', p.evaluate(async (n) => { const num = (n.match(/D\d{2}-\d+/) || [''])[0]; const d = DocumentosDatos.porNumero ? null : null; const r = App.E.registro.asuntos[window.__asunto].documentos[num] || {}; return [r.tipo, !!r.plantilla]; }, nuevo[0]), ['FORMULARIO', true]);
await comprobar('5. el número se pidió una sola vez (el reintento usa el mismo)', p.evaluate(() => window.__numeros), 1);
await p.click('#cuadro-aceptar').catch(() => {});

await p.click('#cuadro-aceptar').catch(() => {});
await p.click('#pdf-formulario .pdf-formulario-cerrar');
console.log('--- 6. sustituir el PDF por un Word ---');
await pantallaPlantillas();
const docx = Buffer.from(await p.evaluate(() => { const P = Demo.plantilla; return Array.from(P.docx([P.p([P.r('SOLICITUD EN WORD', true)], true), P.p([P.r('Hola {{NOMBRE NATURAL}}')])])); }));
const idAntes = await p.evaluate(() => Plantillas.enMemoria().documentos.filter((d) => d.nombre === 'Solicitud de permiso')[0].id);
await fila('Solicitud de permiso').locator('summary').click();
await elegirFicheros(() => fila('Solicitud de permiso').locator('[data-accion="sustituir"]').click(), { name: 'Solicitud nueva.docx', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: docx });
await esperar(() => Plantillas.enMemoria().documentos.some((d) => d.nombre === 'Solicitud de permiso' && /\.docx$/.test(d.fichero)));
await comprobar('6. es la misma plantilla (mismo id, nombre y tipo de documento) y ya es un Word', p.evaluate(() => { const d = Plantillas.enMemoria().documentos.filter((x) => x.nombre === 'Solicitud de permiso')[0]; return [d.id, d.fichero, d.tipoDocumento]; }), [idAntes, 'Solicitud nueva.docx', 'FORMULARIO']);
await comprobar('6. ya no lleva la marca «PDF» y vuelve «Retocar»', [await fila('Solicitud de permiso').locator('.pt-etiqueta-pdf').count(), await fila('Solicitud de permiso').locator('[data-accion="retocar"]').count()], [0, 1]);
await p.evaluate(() => PlantillasPantalla.cerrar());
await abrirFicha();
const antes6 = await ficheros();
await p.click('#ficha-generar-enviar .ficha-generar-cab');
await p.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Solicitud de permiso');
await hasta(async (a) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).some((f) => /FORMULARIO.*\.docx$/.test(f.nombre)), A);
await comprobar('6. ahora «Generar documento» saca un Word en la carpeta, como siempre', (await ficheros()).filter((n) => antes6.indexOf(n) === -1 && /\.docx$/.test(n)).length, 1);
await p.keyboard.press('Escape');

console.log('--- 7. una tarea de generar con un PDF ---');
const marcada = await p.evaluate(async (a) => {
  const asunto = App.E.listaAbiertos.filter((x) => x.nombre === a)[0];
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; });
  await Hitos.crearDesdeGuia(a, App.tipoDeAsunto(asunto));
  const hs = await Hitos.hitosDe(a); const h = hs[0];
  const g = Hitos.guionDe(asunto, h).filter((x) => !x.hecho)[0];
  const pdf = Plantillas.enMemoria().documentos.filter((d) => d.nombre === 'Autorización escaneada')[0];
  window.__tarea = { h: h.id, g: g.id };
  await PlantillasDocumento.generar(asunto, pdf, 'abierto', { hito: h, idPasoGuion: g.id });
  return Hitos.guionDe(asunto, Hitos.buscar(await Hitos.hitosDe(a), h.id)).filter((x) => x.id === g.id)[0].hecho ? 'hecha' : 'sin';
}, A);
await comprobar('7. al abrir el PDF desde la tarea, la tarea sigue sin marcar', marcada, 'sin');
await p.waitForSelector('#pdf-formulario:not(.oculto) iframe');
await p.click('#pdf-formulario .pdf-formulario-imprimir');
await hasta(async ([a, t]) => { const asunto = App.E.listaAbiertos.filter((x) => x.nombre === a)[0]; const h = Hitos.buscar(await Hitos.hitosDe(a), t.h); return !!Hitos.guionDe(asunto, h).filter((x) => x.id === t.g)[0].hecho; }, [A, await p.evaluate(() => window.__tarea)]);
await comprobar('7. al imprimir, la tarea queda hecha y la línea va al hito (una sola vez), no a la libreta', [(await lineas('Impreso el formulario «Autorización escaneada»')).length, await p.evaluate(async ([a, t]) => { const h = Hitos.buscar(await Hitos.hitosDe(a), t.h); const asunto = App.E.listaAbiertos.filter((x) => x.nombre === a)[0]; return [JSON.stringify(h).indexOf('Impreso el formulario «Autorización escaneada»') !== -1, JSON.stringify((asunto.ficha || {}).notas || []).indexOf('Impreso el formulario «Autorización escaneada»') !== -1]; }, [A, await p.evaluate(() => window.__tarea)])], [1, [true, false]]);
await p.click('#pdf-formulario .pdf-formulario-cerrar');

console.log('--- 8. solo consultar ---');
await p.evaluate(() => { localStorage.setItem('gestor.soloConsulta', '1'); });
await p.reload();
await p.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 30000 });
await p.waitForTimeout(1500);
await comprobar('8. en solo consultar «Generar documento ▾» no sale en la cabecera', p.evaluate(async (x) => { App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'); await new Promise((r) => setTimeout(r, 800)); return !!document.querySelector('#ficha-generar-enviar .ficha-generar-cab'); }, A), false);
await p.evaluate(async (x) => { const a = App.E.listaAbiertos.filter((y) => y.nombre === x)[0]; await Plantillas.cargar(App.E.gestor); await PlantillaPdf.abrir(a, Plantillas.enMemoria().documentos.filter((d) => d.nombre === 'Autorización escaneada')[0], {}); }, A);
await p.waitForSelector('#pdf-formulario:not(.oculto) iframe');
const lineasAntes = (await lineas('Impreso el formulario')).length;
await p.evaluate(() => PlantillaPdf.imprimir());
await p.waitForTimeout(600);
await comprobar('8. «Ver» sí; «Enviar por correo» apagado e imprimir no apunta nada', [await p.locator('#pdf-formulario .pdf-formulario-enviar').isDisabled(), (await lineas('Impreso el formulario')).length - lineasAntes], [true, 0]);

await comprobar('sin errores de consola', errores.filter((e) => !/Failed to load resource|ERR_|download/.test(e)), []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallos.'); process.exit(1); }
console.log('\nTodas las pruebas de los formularios en PDF pasan.');
