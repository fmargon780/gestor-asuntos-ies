/* Fila 808 (docs/808-ANULACION-Y-TRASLADO.md): la anulación de matrícula, a petición y de oficio, y la autorización del traslado de
   Bachillerato. Chromium real, con la copia de pruebas (?demo=1&auto=1&anulaciontraslado=1): «ANULACIÓN MATRÍCULA» y «TRAS. MATR. VIVA»
   como los dejan las filas 787 y 802, la pasada de la fila 808 (con la pieza de la fila 871, dos paquetes de `datos-biblioteca/`) y cuatro
   asuntos nuevos: una anulación a petición, una de oficio, un traslado de Bachillerato y uno de ESO.

   1. Los datos: «Cómo empieza la anulación» (dos opciones, se pide al crear) y «Respuesta a la petición de motivos» (no se pide al crear).
   2. RESOLUCIÓN ANULACIÓN: lo hacemos nosotros · firma Dirección · registro de salida · a la Familia por correo electrónico.
   3. Las plantillas: tres Word y un correo, con su tipo de documento y quién firma; sin marcas sueltas en los Word.
   4. Las guías: la de la anulación en sus seis tareas (sin el certificado de libros) y la del traslado con la autorización delante de Séneca.
   5. Una sola vez; una pasada forzada no duplica; con «solo consultar» no hace nada; falta lo previo = espera.
   6. Los asuntos nuevos: qué tareas salen en cada caso; el asunto de antes de la anulación sigue como estaba. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&anulaciontraslado=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
async function hasta(fn, arg, ms = 40000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}

const A = 'ANULACIÓN MATRÍCULA', T = 'TRAS. MATR. VIVA';
let pagina;
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.AnulacionTraslado, null, { timeout: 90000 });
await hasta(async () => !!(await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-anulacion-matricula.json').catch(() => null)) && !!(await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-traslado-autorizacion.json').catch(() => null)), null, 90000);
await hasta(() => App.E.listaAbiertos.filter((a) => a.ficha && (a.ficha.tipo === 'ANULACIÓN MATRÍCULA' || a.ficha.tipo === 'TRAS. MATR. VIVA')).length >= 6, null, 60000);
await hasta(async () => ((await Plantillas.cargar(App.E.gestor)).documentos || []).some((d) => d.nombre === 'Solicitud de anulación de matrícula'), null, 60000);

/* ================= 1. LOS DATOS ================= */
console.log('--- 1. los datos ---');
await comprobar('1. «Cómo empieza la anulación»: dos opciones, y se pide al crear', pagina.evaluate((tipo) => {
  const p = App.E.campos.propios.filter((x) => x.nombre === 'Cómo empieza la anulación')[0];
  const e = App.E.campos.porTipo[tipo].filter((c) => p && c.id === p.id)[0];
  return [p && p.clase, p && p.valores, !!e, !!(e && e.sinPedirAlCrear)];
}, A), ['lista', ['A petición del alumno', 'De oficio'], true, false]);
await comprobar('1. «Respuesta a la petición de motivos»: dos opciones, y no se pide al crear', pagina.evaluate((tipo) => {
  const p = App.E.campos.propios.filter((x) => x.nombre === 'Respuesta a la petición de motivos')[0];
  const e = App.E.campos.porTipo[tipo].filter((c) => p && c.id === p.id)[0];
  return [p && p.clase, p && p.valores, !!e, !!(e && e.sinPedirAlCrear), !!(e && e.obligatorio)];
}, A), ['lista', ['Sin respuesta', 'Motivos que no justifican la ausencia'], true, true, false]);
await comprobar('1. el traslado no gana ningún dato', pagina.evaluate((tipo) => (App.E.campos.porTipo[tipo] || []).length, T), 0);

/* ================= 2. RESOLUCIÓN ANULACIÓN ================= */
console.log('--- 2. el tipo de documento ---');
await comprobar('2. RESOLUCIÓN ANULACIÓN: lo hacemos · firma Dirección · registro de salida · a la Familia por correo', pagina.evaluate(() => [App.E.tiposDocumento.indexOf('RESOLUCIÓN ANULACIÓN') !== -1, RecorridoTipo.de('RESOLUCIÓN ANULACIÓN'),
  RecorridoTipo.pasosDe(RecorridoTipo.de('RESOLUCIÓN ANULACIÓN')).map((x) => x.t)]),
  [true, { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico' }, ['Generado', 'Firmado', 'Registrado', 'Enviado']]);
await comprobar('2. SOLICITUD-RESOLUCIÓN sigue como lo dejó la fila 802', pagina.evaluate(() => RecorridoTipo.pasosDe(RecorridoTipo.de('SOLICITUD-RESOLUCIÓN')).map((x) => x.t)),
  ['Recibido', 'Registrado de entrada', 'Firmado', 'Registrado de salida', 'Enviado']);

/* ================= 3. LAS PLANTILLAS ================= */
console.log('--- 3. las plantillas ---');
const plantillas = await pagina.evaluate(async (tipo) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const de = (l) => l.filter((p) => p.tipo === tipo).map((p) => [p.nombre, p.tipoDocumento || '', p.firmante || '', p.vistoBueno || '', (p.para || []).join('+')]).sort();
  return { docs: de(a.documentos || []), correos: de(a.lista || []) };
}, A);
await comprobar('3. los Word nuevos, con su tipo de documento y quién firma (siempre Dirección)', Promise.resolve(plantillas.docs.filter((d) => /Solicitud de anulación|Petición de motivos|Resolución de anulación/.test(d[0]))), [
  ['Petición de motivos de la ausencia', 'REQUERIMIENTO', 'direccion', '', ''],
  ['Resolución de anulación de matrícula de oficio', 'RESOLUCIÓN ANULACIÓN', 'direccion', '', ''],
  ['Solicitud de anulación de matrícula', 'SOLICITUD-RESOLUCIÓN', 'direccion', '', '']]);
await comprobar('3. el correo «Resolución de anulación de matrícula» propone al interesado y a sus tutores', Promise.resolve(plantillas.correos.filter((d) => d[0] === 'Resolución de anulación de matrícula').map((d) => d[4])), ['interesado+legales']);
await comprobar('3. la devolución de libros sigue en el tipo', Promise.resolve(plantillas.docs.filter((d) => d[0] === 'Devolución de libros de gratuidad').length), 1);
const word = (nombre) => pagina.evaluate(async ([tipo, n]) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const p = (a.documentos || []).filter((x) => x.tipo === tipo && x.nombre === n)[0];
  const bytes = await App.leerFicheroDeLaApp('plantillas/' + p.fichero, 'binario');
  const z = await Docx.leerEntradaDeTexto(bytes, 'word/document.xml');
  return z ? String(z).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : null;
}, [A, nombre]);
const solicitud = await word('Solicitud de anulación de matrícula');
const motivos = await word('Petición de motivos de la ausencia');
const oficio = await word('Resolución de anulación de matrícula de oficio');
if (solicitud && motivos && oficio) {
  await comprobar('3. la solicitud: la petición, la firma y debajo la resolución de Dirección que acepta', [/SOLICITUD DE ANULACI/.test(solicitud), /EXPONE/.test(solicitud), /SOLICITA/.test(solicitud), /RESOLUCI[ÓO]N DE LA DIRECCI/.test(solicitud), /ACEPTA/.test(solicitud), solicitud.indexOf('SOLICITA') < solicitud.indexOf('ACEPTA'), /Orden de 20 de febrero de 2020/.test(solicitud)], [true, true, true, true, true, true, true]);
  await comprobar('3. la petición de motivos: diez días hábiles, audiencia y firma de Dirección', [/diez d[ií]as h[aá]biles/.test(motivos), /art[ií]culo 82/.test(motivos), /estudios en el extranjero/.test(motivos), /Fdo\.:/.test(motivos)], [true, true, true, true]);
  await comprobar('3. la resolución de oficio: antecedentes, fundamentos y resuelve', [/ANTECEDENTES DE HECHO/.test(oficio), /FUNDAMENTOS DE DERECHO/.test(oficio), /RESUELVE/.test(oficio), /recurso de alzada/.test(oficio)], [true, true, true, true]);
  await comprobar('3. ningún Word lleva «{{» ni «{si:» sueltos de campos que la app no conoce', [solicitud, motivos].map((t) => /\{\{(?!\s*(MEMBRETE|NOMBRE|REFERENCIA|GRUPO|CURSO|LOCALIDAD|NOMBRE NATURAL|PROVINCIA|LUGAR Y FECHA|TRATAMIENTO FIRMANTE|FIRMANTE|CENTRO|TUTOR1|TUTOR2)\s*\}\})/.test(t)), [false, false]);
} else console.log('aviso  3. no se pudo leer algún Word nuevo desde la prueba (se mira en la prueba de plantillas del centro)');

/* Fila 895: el dato Curso ya dice «1º de Bachillerato»; los tres Word no lo repiten. */
const rellenados = await pagina.evaluate(async ([tipo, nombres, curso]) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const salida = {};
  for (const n of nombres) {
    const p = (a.documentos || []).filter((x) => x.tipo === tipo && x.nombre === n)[0];
    const bytes = await App.leerFicheroDeLaApp('plantillas/' + p.fichero, 'binario');
    const res = await Docx.rellenar(bytes, { centro: 'IES de Prueba', aMano: { Curso: curso } });
    const xml = await Docx.leerEntradaDeTexto(new Uint8Array(await res.blob.arrayBuffer()), 'word/document.xml');
    salida[n] = xml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  }
  return salida;
}, [A, ['Solicitud de anulación de matrícula', 'Petición de motivos de la ausencia', 'Resolución de anulación de matrícula de oficio'], '1º de Bachillerato']);
await comprobar('3. con un alumno de 1º de Bachillerato, el curso sale una sola vez en los tres Word', Promise.resolve(Object.values(rellenados).map((t) => [/Bachillerato de Bachillerato/.test(t), /1º de Bachillerato/.test(t), (t.match(/1º de Bachillerato/g) || []).length > 0])), [[false, true, true], [false, true, true], [false, true, true]]);

/* ================= 4. LAS GUÍAS ================= */
console.log('--- 4. las guías ---');
const guia = (tipo) => pagina.evaluate((t) => GuiasDelCentro.todas()[t].filter((p) => p.listaDeTareas)[0].guion.map((g) => [g.texto, g.papel || '', g.soloSi ? g.soloSi.campo + '=' + g.soloSi.valores.join('|') : '', !!g.comoSeHace]), tipo);
await comprobar('4. anulación: seis tareas en su orden, con papel y «Solo si»; sin el certificado de libros', guia(A), [
  ['Recibir y resolver la solicitud', 'SOLICITUD-RESOLUCIÓN', 'Cómo empieza la anulación=A petición del alumno', true],
  ['Pedir los motivos de la ausencia', 'REQUERIMIENTO', 'Cómo empieza la anulación=De oficio', true],
  ['Preparar la resolución de anulación', 'RESOLUCIÓN ANULACIÓN', 'Cómo empieza la anulación=De oficio', true],
  ['Anular la matrícula en Séneca y quitarle la unidad', '', '', false],
  ['Avisar a Jefatura y a la tutoría del grupo', '', '', true],
  ['Guardar el expediente en el archivo histórico', '', '', false]]);
await comprobar('4. «Pedir los motivos de la ausencia» espera a la Familia', pagina.evaluate((t) => {
  const g = GuiasDelCentro.todas()[t].filter((p) => p.listaDeTareas)[0].guion.filter((x) => x.texto === 'Pedir los motivos de la ausencia')[0];
  return [!!g.esperaA, !g.naceEsperando];
}, A), [true, true]);
await comprobar('4. los textos de «Cómo se hace» de las tres tareas nuevas', pagina.evaluate((t) => { const g = GuiasDelCentro.todas()[t].filter((p) => p.listaDeTareas)[0].guion; return [
  /^El impreso es la plantilla «Solicitud de anulación de matrícula»/.test(g[0].comoSeHace) && /hasta que acabe abril/.test(g[0].comoSeHace),
  /^Con la plantilla «Petición de motivos de la ausencia»\. Antes del 31 de octubre/.test(g[1].comoSeHace) && /diez días hábiles/.test(g[1].comoSeHace),
  /^Con la plantilla «Resolución de anulación de matrícula de oficio»/.test(g[2].comoSeHace) && /«No aplica»/.test(g[2].comoSeHace)]; }, A), [true, true, true]);
await comprobar('4. traslado: la autorización va justo delante de «Confirmar el traslado en Séneca…», solo en Bachillerato', guia(T), [
  ['Informe personal por traslado', 'INFORME PERSONAL TRASLADO', '', false],
  ['Historial académico', 'HISTORIAL ACADÉMICO', '', false],
  ['Recibir la autorización del traslado', 'RESOLUCION', 'Enseñanza del alumno=Bachillerato', true],
  ['Confirmar el traslado en Séneca y quitarle la unidad', '', '', false],
  ['Avisar a Jefatura', '', '', false],
  ['Certificado de devolución de libros', 'CERTIFICADO', 'Enseñanza del alumno=E.S.O.', true]]);
await comprobar('4. el texto de la autorización nombra los trimestres', pagina.evaluate((t) => { const x = GuiasDelCentro.todas()[t].filter((p) => p.listaDeTareas)[0].guion.filter((g) => g.texto === 'Recibir la autorización del traslado')[0].comoSeHace; return [/primer trimestre/.test(x), /segundo/.test(x), /tercer trimestre no se autoriza/.test(x), /Sin la autorización no se confirma/.test(x)]; }, T), [true, true, true, true]);

/* ================= 5. REGLAS COMUNES ================= */
console.log('--- 5. reglas comunes ---');
await comprobar('5. una segunda pasada no cambia nada (marcas puestas) y con «solo consultar» no hace nada', pagina.evaluate(async () => {
  const ya = await AnulacionTraslado.pasada();
  const antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  let c; try { c = await AnulacionTraslado.pasada({ forzar: true }); } finally { SoloConsulta.activo = antes; }
  return [ya['anulacion-matricula'].estado, ya['traslado-autorizacion'].estado, c];
}), ['ya', 'ya', null]);
await comprobar('5. una pasada forzada no duplica tareas, plantillas, valores ni datos', pagina.evaluate(async ([a, t]) => {
  let r = null;
  for (let i = 0; i < 40 && !(r && r['anulacion-matricula'].estado === 'hecho' && r['traslado-autorizacion'].estado === 'hecho'); i++) { r = await AnulacionTraslado.pasada({ forzar: true }); if (!r || r['anulacion-matricula'].estado !== 'hecho') await new Promise((o) => setTimeout(o, 250)); }
  const ga = GuiasDelCentro.todas()[a].filter((p) => p.listaDeTareas), gt = GuiasDelCentro.todas()[t].filter((p) => p.listaDeTareas);
  const pl = await Plantillas.cargar(App.E.gestor);
  const dato = (n) => App.E.campos.propios.filter((p) => p.nombre === n);
  return [r['anulacion-matricula'].estado, ga.length, ga[0].guion.length, gt.length, gt[0].guion.length,
    (pl.documentos || []).filter((p) => p.tipo === a && p.nombre === 'Solicitud de anulación de matrícula').length,
    (pl.lista || []).filter((p) => p.tipo === a && p.nombre === 'Resolución de anulación de matrícula').length,
    dato('Cómo empieza la anulación').length, dato('Cómo empieza la anulación')[0].valores.length, dato('Respuesta a la petición de motivos').length,
    App.E.tiposDocumento.filter((x) => x === 'RESOLUCIÓN ANULACIÓN').length];
}, [A, T]), ['hecho', 1, 6, 1, 6, 1, 1, 1, 2, 1, 1]);
await comprobar('5. el paquete de la fila 895 trae los tres Word y ninguna huella es la del Word de ahora', pagina.evaluate(async () => {
  const paquete = await App.leerFicheroDeLaApp('datos-biblioteca/anulacion-matricula-curso.json', 'json');
  const salida = [];
  for (const e of paquete.plantillas.alDia) {
    const ahora = PaqueteDeTipoCalculo.huella(await App.leerFicheroDeLaApp('plantillas/' + e.fichero, 'binario'));
    salida.push([e.nombre, e.huellas.length, e.huellas.indexOf(ahora) === -1, !e.alLado]);
  }
  return [paquete.tipo, salida];
}), [A, [['Solicitud de anulación de matrícula', 1, true, true], ['Petición de motivos de la ausencia', 1, true, true], ['Resolución de anulación de matrícula de oficio', 1, true, true]]]);
await comprobar('5. fila 895: el Word de antes se sustituye; el retocado no se toca, no se añade nada al lado y no hay aviso', pagina.evaluate(async (tipo) => {
  const carpeta = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
  const fichero = 'solicitud-anulacion-matricula.docx', nombre = 'Solicitud de anulación de matrícula';
  const ahora = new Uint8Array(await App.leerFicheroDeLaApp('plantillas/' + fichero, 'binario'));
  const con = (extra) => { const b = new Uint8Array(ahora.length + extra.length); b.set(ahora); b.set(extra, ahora.length); return b; };
  const leer = async () => new Uint8Array(await (await (await carpeta.getFileHandle(fichero)).getFile()).arrayBuffer());
  const numero = async () => ((await Plantillas.cargar(App.E.gestor)).documentos || []).length;
  const avisos = []; const aviso = U.aviso; U.aviso = function () { avisos.push([].slice.call(arguments)); };
  try {
    const viejo = con([0]);
    await Carpetas.escribirBytes(carpeta, fichero, viejo);
    const paquete = (id) => ({ id, tipo, plantillas: { alDia: [{ nombre, fichero, huellas: [PaqueteDeTipoCalculo.huella(viejo)] }] } });
    const n0 = await numero();
    const r1 = await PaqueteDeTipo.aplicar(paquete('anulacion-curso-prueba-1'), { forzar: true });
    const tras1 = (await leer()).length === ahora.length;
    const retocado = con([1, 2, 3]);
    await Carpetas.escribirBytes(carpeta, fichero, retocado);
    const r2 = await PaqueteDeTipo.aplicar(paquete('anulacion-curso-prueba-2'), { forzar: true });
    const tras2 = (await leer()).length === retocado.length;
    return [r1.estado, tras1, r2.estado, tras2, (await numero()) - n0, avisos.length];
  } finally { U.aviso = aviso; await Carpetas.escribirBytes(carpeta, fichero, ahora); }
}, A), ['hecho', true, 'hecho', true, 0, 0]);
await comprobar('5. si falta una marca de antes, espera y no escribe nada', pagina.evaluate(async (t) => {
  const r = await PaqueteDeTipo.aplicar({ id: 'anulacion-espera', tipo: 'TRAS. MATR. VIVA', necesita: { marcas: ['no-existe.json'] }, guia: [{ accion: 'quitar', texto: 'Avisar a Jefatura' }] });
  const marca = await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-anulacion-espera.json').catch(() => null);
  return [r.estado, !!marca, GuiasDelCentro.todas()[t].filter((p) => p.listaDeTareas)[0].guion.length];
}, T), ['espera', false, 6]);
await comprobar('5. el centro sin ese tipo: no lo crea', pagina.evaluate(async () => (await PaqueteDeTipo.aplicar({ id: 'anulacion-sin-tipo', tipo: 'TIPO QUE NO EXISTE', guia: [{ accion: 'quitar', texto: 'x' }] })).estado), 'sin-tipo');
await comprobar('5. la autorización: si alguien quitó «Confirmar el traslado…», la tarea no se pone y se dice', pagina.evaluate(() => {
  const pasos = [{ id: 'l', listaDeTareas: true, guion: [{ id: 'a', texto: 'Otra cosa' }] }];
  const r = PaqueteDeTipoCalculo.guia(pasos, [{ accion: 'anadir', antesDe: 'Confirmar el traslado en Séneca y quitarle la unidad', tarea: { texto: 'Recibir la autorización del traslado' } }], (t) => ({ id: 'n', texto: t.texto }));
  return [r.cambia, r.pasos[0].guion.length, r.saltado.length];
}), [false, 1, 1]);

/* ================= 6. LOS ASUNTOS ================= */
console.log('--- 6. los asuntos ---');
const nombreDe = (tipo, n) => pagina.evaluate(([t, x]) => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === t && a.nombre.indexOf(x) !== -1)[0].nombre, [tipo, n]);
const rubén = await nombreDe(A, 'Fuentes Calvo, Rubén'), vera = await nombreDe(A, 'Gallardo Reyes, Vera');
const diego = await nombreDe(T, 'Herrera Lozano, Diego'), marina = await nombreDe(T, 'Aguilar Ponce, Marina');
/* Qué sale de cada tarea en un asunto: «sale», «quita» (el «Solo si» no se cumple) o «falta» (falta el dato para saberlo). */
const sale = (nombre) => pagina.evaluate(async (n) => {
  const d = await Hitos.leer(); const e = (d.porAsunto[n] || { hitos: [{}] }).hitos[0];
  const v = SoloSi.valoresDe(SoloSi.asuntoDeClave(n));
  return (e.guionPropio || []).map((t) => [t.texto, t.soloSi ? SoloSi.estado(t.soloSi, v) : 'sale']);
}, nombre);
async function esperarGuia(nombre, cuantas) {
  for (let i = 0; i < 60; i++) {
    const r = await sale(nombre);
    if (r.length === cuantas) return r;
    await pagina.waitForTimeout(250);
  }
  return sale(nombre);
}
for (const n of [rubén, vera, diego, marina]) { await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'), n).catch(() => {}); await pagina.waitForTimeout(500); }
await comprobar('6. a petición del alumno: salen «Recibir y resolver…» y las tres del final; no salen la petición de motivos ni la resolución', esperarGuia(rubén, 6).then((r) => r.map((x) => x[1])), ['sale', 'quita', 'quita', 'sale', 'sale', 'sale']);
await comprobar('6. de oficio: salen la petición de motivos, la resolución y las tres del final; no sale «Recibir y resolver…»', esperarGuia(vera, 6).then((r) => r.map((x) => x[1])), ['quita', 'sale', 'sale', 'sale', 'sale', 'sale']);
await comprobar('6. en ningún asunto nuevo de anulación sale el certificado de libros', Promise.all([rubén, vera].map((n) => sale(n).then((r) => r.some((x) => /devolución de libros/.test(x[0]))))), [false, false]);
await comprobar('6. traslado de Bachillerato: sale «Recibir la autorización del traslado» justo antes de «Confirmar el traslado en Séneca…»', esperarGuia(diego, 6).then((r) => { const i = r.map((x) => x[0]).indexOf('Recibir la autorización del traslado'); return [r[i][1], r[i + 1][0]]; }), ['sale', 'Confirmar el traslado en Séneca y quitarle la unidad']);
await comprobar('6. traslado de ESO: no sale la autorización, y sí el certificado de libros', esperarGuia(marina, 6).then((r) => [r.filter((x) => /autorización/.test(x[0])).map((x) => x[1]), r.filter((x) => /libros/.test(x[0])).map((x) => x[1])]), [['quita'], ['sale']]);
await pagina.evaluate(() => App.abrirFicha(App.E.listaAbiertos.filter((x) => x.ficha && x.ficha.tipo === 'ANULACIÓN MATRÍCULA' && /Lara Vidal/.test(x.nombre))[0], 'abierto'));
await pagina.waitForSelector('.ash-cuenta', { timeout: 20000 });
await pagina.waitForTimeout(1500);
await comprobar('6. el asunto de antes de la anulación (de la fila 802) sigue con sus dos tareas en la ficha', pagina.evaluate(() => document.querySelector('.ash-cuenta').textContent.trim()), '0 de 2 tareas hechas');

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
