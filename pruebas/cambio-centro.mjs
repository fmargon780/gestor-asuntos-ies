/* Fila 809 (docs/809-CAMBIO-CENTRO.md): el expediente de cambio de centro, en el molde nuevo.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&cambiocentro=1): el tipo «Expediente de cambio de centro docente» como estaba
   antes (desactivado, con tres hitos y un asunto abierto) y, encima, el paquete `datos-biblioteca/cambio-centro.json` (pieza de la fila
   871), con dos asuntos nuevos.

   1. El tipo se activa y pasa a «Sin hitos»; los asuntos de antes no cambian.
   2. Los cinco datos nuevos, colgados del tipo y sin pedirse al crear.
   3. Los cuatro tipos de documento nuevos y ACUERDO, con su recorrido.
   4. Las seis plantillas de Word, sin duplicar, y lo que dice cada una (se rellenan con un asunto: sin «{{» ni «{campo:» sueltos).
   5. La guía: tres rótulos y once tareas, en su orden, con su papel, su «Cómo se hace» y las dos esperas a la Familia.
   6. Reglas comunes: una sola vez, solo consulta, falta lo previo, no duplica, el Word que alguien tocó no se pisa.
   7. Los asuntos nuevos llevan la lista con sus rótulos. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&cambiocentro=1';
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

const TIPO = 'Expediente de cambio de centro docente';
let pagina;
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.CambioCentro, null, { timeout: 90000 });
await hasta(async () => !!(await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-cambio-centro.json').catch(() => null)), null, 90000);
await hasta(() => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === 'Expediente de cambio de centro docente').length === 3, null, 60000);
await hasta(async () => ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.tipo === 'Expediente de cambio de centro docente').length >= 6, null, 60000);

/* ================= 1. EL TIPO ================= */
console.log('--- 1. el tipo ---');
await comprobar('1. el tipo está activo, sin hitos y es de alumnado', pagina.evaluate((T) => {
  const t = App.E.tipos.filter((x) => x.tipo === T)[0];
  return [t.nombreCorto, !!t.desactivado, !!t.sinHitos, Nombres.categoriasDe(t)];
}, TIPO), ['CAMBIO CENTRO', false, true, ['ALUMNADO']]);

/* ================= 2. LOS DATOS ================= */
console.log('--- 2. los datos ---');
await comprobar('2. los cinco datos nuevos, con su clase, colgados del tipo y sin pedirse al crear', pagina.evaluate((T) => {
  const nombres = ['Conductas imputadas', 'Instructor del expediente', 'Hechos probados', 'Atenuantes y agravantes', 'Fecha de efectos'];
  return nombres.map((n) => {
    const p = App.E.campos.propios.filter((x) => x.nombre === n);
    const e = (App.E.campos.porTipo[T] || []).filter((x) => p[0] && x.origen === 'propio' && x.id === p[0].id)[0];
    return [n, p.length, p[0] && p[0].clase, !!e, !!(e && e.sinPedirAlCrear), !!(e && e.obligatorio)];
  });
}, TIPO), [
  ['Conductas imputadas', 1, 'texto', true, true, false], ['Instructor del expediente', 1, 'texto', true, true, false],
  ['Hechos probados', 1, 'texto', true, true, false], ['Atenuantes y agravantes', 1, 'texto', true, true, false],
  ['Fecha de efectos', 1, 'fecha', true, true, false]]);

/* ================= 3. LOS TIPOS DE DOCUMENTO ================= */
console.log('--- 3. los tipos de documento ---');
await comprobar('3. los cuatro tipos de documento nuevos y ACUERDO están, una vez cada uno', pagina.evaluate(() =>
  ['ALEGACIONES', 'PROPUESTA RESOLUCIÓN', 'RESOLUCIÓN DISCIPLINARIA', 'VISTA DEL EXPEDIENTE', 'ACUERDO'].map((d) => App.E.tiposDocumento.filter((x) => x === d).length)), [1, 1, 1, 1, 1]);
const recorrido = (d) => pagina.evaluate((x) => { const r = RecorridoTipo.de(x); return [r.entra, r.firma, r.registro, r.envia, r.aquien, r.via]; }, d);
await comprobar('3. ALEGACIONES: nos llega · se registra de entrada', recorrido('ALEGACIONES'), [true, 'Nadie', true, false, '', '']);
await comprobar('3. PROPUESTA RESOLUCIÓN: nos llega · no se registra', recorrido('PROPUESTA RESOLUCIÓN'), [true, 'Nadie', false, false, '', '']);
await comprobar('3. RESOLUCIÓN DISCIPLINARIA: lo hacemos · firma Dirección · registro de salida · a la Familia en mano', recorrido('RESOLUCIÓN DISCIPLINARIA'), [false, 'Dirección', true, true, 'Familia', 'En mano']);
await comprobar('3. VISTA DEL EXPEDIENTE: lo hacemos · no firma nadie de la lista · registro de salida · a la Familia en mano', recorrido('VISTA DEL EXPEDIENTE'), [false, 'Nadie', true, true, 'Familia', 'En mano']);
await comprobar('3. ACUERDO, que no tenía recorrido, lo recibe: como la resolución', recorrido('ACUERDO'), [false, 'Dirección', true, true, 'Familia', 'En mano']);

/* ================= 4. LAS PLANTILLAS ================= */
console.log('--- 4. las plantillas ---');
const NOMBRES = ['Acuerdo de iniciación de expediente de cambio de centro', 'Comunicación a la Inspección del inicio', 'Medida provisional', 'Vista del expediente',
  'Resolución del expediente de cambio de centro', 'Comunicación a la Inspección de la resolución'];
const DOCS = ['ACUERDO', 'OFICIO', 'RESOLUCIÓN DISCIPLINARIA', 'VISTA DEL EXPEDIENTE', 'RESOLUCIÓN DISCIPLINARIA', 'OFICIO'];
await comprobar('4. las seis plantillas de Word del tipo, una vez cada una, con su tipo de documento', pagina.evaluate(async ([T, nombres]) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const d = (a.documentos || []).filter((x) => x.tipo === T);
  return nombres.map((n) => { const p = d.filter((x) => x.nombre === n); return [p.length, p[0] && p[0].tipoDocumento]; });
}, [TIPO, NOMBRES]), NOMBRES.map((n, i) => [1, DOCS[i]]));
await comprobar('4. quién firma: Dirección en todas menos la vista, que la firma el instructor y no lleva a nadie de la lista', pagina.evaluate(async ([T, nombres]) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const d = (a.documentos || []).filter((x) => x.tipo === T);
  return nombres.map((n) => d.filter((x) => x.nombre === n)[0].firmante || '');
}, [TIPO, NOMBRES]), ['direccion', 'direccion', 'direccion', '', 'direccion', 'direccion']);

/* Cada Word, rellenado con un asunto: lo que dice y que no queda ningún hueco sin poner. */
const MANO = { 'Conductas imputadas': 'Agresión a un compañero', 'Instructor del expediente': 'Luis Pérez Romero', 'Hechos probados': 'Los hechos de la prueba',
  'Atenuantes y agravantes': 'Sin atenuantes', 'Fecha de efectos': '2026-12-20' };
const rellenado = (nombre) => pagina.evaluate(async ([T, n, mano]) => {
  await App.verAbiertos();
  const asunto = App.E.listaAbiertos.filter((x) => /Castro Reina, Noa/.test(x.nombre) && x.ficha && x.ficha.tipo === T)[0];
  const doc = ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((x) => x.tipo === T && x.nombre === n)[0];
  const bytes = await App.leerFicheroDeLaApp('plantillas/' + doc.fichero, 'binario');
  const valores = await Plantillas.valoresDeAsunto(asunto, { fecha: U.hoyIso(), plantilla: doc });
  const rellenar = async (aMano) => {
    const r = await Docx.rellenar(bytes, Object.assign({}, valores, { aMano: aMano }));
    const xml = await Docx.leerEntradaDeTexto(await r.blob.arrayBuffer(), 'word/document.xml');
    return { faltan: r.faltan || [], texto: String(xml).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') };
  };
  /* Con los cinco datos nuevos escritos a mano: lo que falta es de la copia de pruebas (tutores, curso, sexo, provincia), no de los datos nuevos. */
  const uno = await rellenar(mano);
  const resto = {}; uno.faltan.forEach((f) => { resto[f] = 'DATO'; });
  const dos = await rellenar(Object.assign({}, mano, resto));
  /* {{MEMBRETE}} se sustituye después por la imagen del membrete (js/plantillas-documento.js): no cuenta. */
  const sueltos = (dos.texto.replace(/\{\{MEMBRETE\}\}/g, '').match(/\{[^{}]*\}+/g) || []).slice(0, 6);
  const faltan = uno.faltan.filter((f) => !/^MEMBRETE$|tutor|Año académico|sexo|Provincia/.test(f));
  return { faltan: faltan, texto: dos.texto, sueltos: sueltos };
}, [TIPO, nombre, MANO]);
const w = {};
for (const n of NOMBRES) w[n] = await rellenado(n);
await comprobar('4. las seis salen sin «{{» ni «{campo:» sueltos', Promise.resolve(NOMBRES.map((n) => w[n].sueltos)), [[], [], [], [], [], []]);
await comprobar('4. y no les falta ningún dato (con los cinco escritos a mano)', Promise.resolve(NOMBRES.map((n) => w[n].faltan)), [[], [], [], [], [], []]);
const lleva = (n, ...trozos) => trozos.map((t) => w[NOMBRES[n]].texto.indexOf(t) !== -1);
await comprobar('4. el acuerdo dice las conductas imputadas, el instructor, los 2 días y lleva el recibí', Promise.resolve(lleva(0, 'Agresión a un compañero', 'Luis Pérez Romero', '2 días lectivos', 'RECIBÍ', 'artículo 42')), [true, true, true, true, true]);
await comprobar('4. el acuerdo lleva el nombre del alumno y la tabla de datos', Promise.resolve(lleva(0, 'Castro Reina', 'N.º de identificación escolar')), [true, true]);
await comprobar('4. la comunicación del inicio va a la Inspección y cita las conductas y el instructor', Promise.resolve(lleva(1, 'Servicio de Inspección de Educación', 'artículo 43.3', 'Agresión a un compañero', 'Luis Pérez Romero')), [true, true, true, true]);
await comprobar('4. la medida provisional cita el artículo 45 y lleva el recibí', Promise.resolve(lleva(2, 'MEDIDA PROVISIONAL', 'artículo 45', 'RECIBÍ')), [true, true, true]);
await comprobar('4. la vista del expediente lleva 3 días, al pie «El instructor o la instructora» y su nombre', Promise.resolve(lleva(3, '3 días lectivos', 'El instructor o la instructora', 'Fdo.: Luis Pérez Romero', 'artículo 43.4')), [true, true, true, true]);
await comprobar('4. la resolución lleva hechos probados, atenuantes y agravantes, fecha de efectos y el recurso de alzada', Promise.resolve(lleva(4, 'Los hechos de la prueba', 'Sin atenuantes', 'efectos desde el 20', 'recurso de alzada', 'artículo 46', 'RECIBÍ')), [true, true, true, true, true, true]);
await comprobar('4. la comunicación de la resolución lleva la fecha de efectos', Promise.resolve(lleva(5, 'Resolución de procedimiento de cambio de centro', 'efectos desde el 20')), [true, true]);

/* ================= 5. LA GUÍA ================= */
console.log('--- 5. la guía ---');
const guia = () => pagina.evaluate(() => GuiasDelCentro.todas()['Expediente de cambio de centro docente'].filter((p) => p.listaDeTareas)[0].guion.map((g) => [g.texto, !!g.rotulo, g.papel || '', g.esperaA || '', !!g.comoSeHace]));
await comprobar('5. tres rótulos y once tareas, en su orden, con su papel y la espera a la Familia en las alegaciones', guia(), [
  ['Inicio', true, '', '', false],
  ['Preparar el acuerdo de iniciación', false, 'ACUERDO', '', true],
  ['Recibir las alegaciones', false, 'ALEGACIONES', 'tutor', true],
  ['Comunicar el inicio a la Inspección', false, 'OFICIO', '', true],
  ['Instrucción', true, '', '', false],
  ['Preparar la medida provisional', false, 'RESOLUCIÓN DISCIPLINARIA', '', true],
  ['Notificar la vista del expediente', false, 'VISTA DEL EXPEDIENTE', '', true],
  ['Recibir las alegaciones a la vista', false, 'ALEGACIONES', 'tutor', true],
  ['Recibir la propuesta del instructor', false, 'PROPUESTA RESOLUCIÓN', '', false],
  ['Resolución', true, '', '', false],
  ['Preparar la resolución', false, 'RESOLUCIÓN DISCIPLINARIA', '', true],
  ['Comunicar la resolución a la Inspección', false, 'OFICIO', '', true],
  ['Grabar la medida en Séneca', false, '', '', true],
  ['Abrir el traslado de matrícula', false, '', '', true]]);
await comprobar('5. el «Cómo se hace» de la tarea 1 y de la 11, tal cual', pagina.evaluate(() => {
  const g = GuiasDelCentro.todas()['Expediente de cambio de centro docente'].filter((p) => p.listaDeTareas)[0].guion.filter((x) => !x.rotulo);
  return [g[0].comoSeHace, g[10].comoSeHace];
}), ['Dirección lo acuerda en los 2 días siguientes a conocer la conducta. Lleva las conductas que se le imputan y el nombre del instructor, que es un profesor del centro. Se entrega en mano al alumno y, si es menor, a su familia, que firman el recibí. Desde que lo reciben tienen 2 días lectivos para alegar. En acoso escolar, la medida general es el cambio de centro (Decreto 483/2026).',
  'Cuando Dirección diga cuál es el centro nuevo, “Nuevo asunto” TRAS. MATR. VIVA.']);
await comprobar('5. los tres hitos de antes siguen guardados, sin usarse', pagina.evaluate(() => GuiasDelCentro.todas()['Expediente de cambio de centro docente'].filter((p) => !p.listaDeTareas).length), 3);

/* ================= 6. REGLAS COMUNES ================= */
console.log('--- 6. reglas comunes ---');
await comprobar('6. una segunda pasada no cambia nada (marca puesta) y con «solo consultar» no hace nada', pagina.evaluate(async () => {
  const ya = await CambioCentro.pasada();
  const antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  let c; try { c = await CambioCentro.pasada({ forzar: true }); } finally { SoloConsulta.activo = antes; }
  return [ya.estado, c];
}), ['ya', null]);
await comprobar('6. una pasada forzada no duplica tareas, plantillas ni datos', pagina.evaluate(async (T) => {
  let r = null;
  for (let i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) { r = await CambioCentro.pasada({ forzar: true }); if (!(r && r.estado === 'hecho')) await new Promise((o) => setTimeout(o, 250)); }
  const lista = GuiasDelCentro.todas()[T].filter((p) => p.listaDeTareas);
  const a = await Plantillas.cargar(App.E.gestor);
  return [r.estado, lista.length, lista[0].guion.length, (a.documentos || []).filter((p) => p.tipo === T).length,
    App.E.campos.propios.filter((p) => p.nombre === 'Instructor del expediente').length, r.hecho.length, r.saltado.some((s) => /ya tiene una lista|ya tiene|ya está/.test(s))];
}, TIPO), ['hecho', 1, 14, 6, 1, 0, true]);
await comprobar('6. si falta la marca de la fila 787, espera y no escribe nada', pagina.evaluate(async () => {
  const r = await PaqueteDeTipo.aplicar({ id: 'cc-espera', tipo: 'Expediente de cambio de centro docente', necesita: { marcas: ['paquete-no-existe.json'] }, marcas: { sinHitos: true } });
  return [r.estado, r.hecho.length];
}), ['espera', 0]);
await comprobar('6. el Word del acuerdo que puso la versión de antes pasa al de ahora; el que alguien tocó no se pisa y la nueva queda al lado', pagina.evaluate(async (T) => {
  const carpeta = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
  const hue = (b) => PaqueteDeTipoCalculo.huella(b);
  const bytesDe = (txt) => new TextEncoder().encode(txt).buffer;
  const doc = ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((x) => x.tipo === T && x.nombre === 'Acuerdo de iniciación de expediente de cambio de centro')[0];
  const nuevo = await App.leerFicheroDeLaApp('plantillas/' + doc.fichero, 'binario');
  const leer = async (f) => hue(await (await (await carpeta.getFileHandle(f)).getFile()).arrayBuffer());
  const paquete = (huellas) => ({ id: 'cc-al-dia', tipo: T, plantillas: { alDia: [{ nombre: doc.nombre, fichero: doc.fichero, huellas: huellas,
    alLado: { nombre: doc.nombre + ' (nueva versión)', fichero: 'acuerdo-nueva-prueba.docx' } }] } });
  const salida = [];
  /* (a) el Word es uno de los de antes: se sustituye */
  await Carpetas.escribirBytes(carpeta, doc.fichero, bytesDe('VERSION DE ANTES'));
  let r = await PaqueteDeTipo.aplicar(paquete([hue(bytesDe('VERSION DE ANTES'))]), { forzar: true });
  salida.push([r.estado, await leer(doc.fichero) === hue(nuevo), r.hecho.some((s) => /puesta al día/.test(s))]);
  /* (b) el Word ya es el de ahora: nada */
  r = await PaqueteDeTipo.aplicar(paquete(['0:0']), { forzar: true });
  salida.push([r.estado, r.hecho.length, r.saltado.some((s) => /ya está al día/.test(s))]);
  /* (c) alguien lo cambió: no se toca y la nueva queda al lado (una sola vez) */
  await Carpetas.escribirBytes(carpeta, doc.fichero, bytesDe('LO HE CAMBIADO YO'));
  r = await PaqueteDeTipo.aplicar(paquete(['0:0']), { forzar: true });
  const a1 = (await Plantillas.cargar(App.E.gestor)).documentos.filter((x) => x.tipo === T && /Acuerdo de iniciación/.test(x.nombre));
  salida.push([r.estado, await leer(doc.fichero) === hue(bytesDe('LO HE CAMBIADO YO')), await leer('acuerdo-nueva-prueba.docx') === hue(nuevo), a1.length]);
  r = await PaqueteDeTipo.aplicar(paquete(['0:0']), { forzar: true });
  const a2 = (await Plantillas.cargar(App.E.gestor)).documentos.filter((x) => x.tipo === T && /Acuerdo de iniciación/.test(x.nombre));
  salida.push([a2.length, r.saltado.some((s) => /la has cambiado tú/.test(s))]);
  /* se deja como estaba */
  await Carpetas.escribirBytes(carpeta, doc.fichero, nuevo);
  await Plantillas.guardar(App.E.gestor, (x) => { x.documentos = (x.documentos || []).filter((p) => p.fichero !== 'acuerdo-nueva-prueba.docx'); return x; });
  return salida;
}, TIPO), [['hecho', true, true], ['hecho', 0, true], ['hecho', true, true, 2], [2, true]]);

/* ================= 7. LOS ASUNTOS ================= */
console.log('--- 7. los asuntos ---');
const lista = (nombre) => pagina.evaluate(async (n) => {
  const a = App.E.listaAbiertos.filter((x) => x.ficha && x.ficha.tipo === 'Expediente de cambio de centro docente' && x.nombre.indexOf(n) !== -1)[0];
  if (!a) return 'no está';
  const d = await Hitos.leer();
  const e = (d.porAsunto[a.nombre] || { hitos: [{}] }).hitos[0];
  return (e.guionPropio || []).map((t) => [t.grupo || '', t.texto]);
}, nombre);
const ESPERADA = [['Inicio', 'Preparar el acuerdo de iniciación'], ['Inicio', 'Recibir las alegaciones'], ['Inicio', 'Comunicar el inicio a la Inspección'],
  ['Instrucción', 'Preparar la medida provisional'], ['Instrucción', 'Notificar la vista del expediente'], ['Instrucción', 'Recibir las alegaciones a la vista'], ['Instrucción', 'Recibir la propuesta del instructor'],
  ['Resolución', 'Preparar la resolución'], ['Resolución', 'Comunicar la resolución a la Inspección'], ['Resolución', 'Grabar la medida en Séneca'], ['Resolución', 'Abrir el traslado de matrícula']];
for (const n of ['Castro Reina, Noa', 'Delgado Prieto, Iker']) {
  await hasta(async (x) => { const a = App.E.listaAbiertos.filter((y) => y.nombre.indexOf(x) !== -1)[0]; const d = await Hitos.leer(); return !!(a && d.porAsunto[a.nombre] && (d.porAsunto[a.nombre].hitos[0].guionPropio || []).length === 11); }, n, 30000).catch(async () => {
    await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre.indexOf(x) !== -1)[0], 'abierto'), n); await pagina.waitForTimeout(1500);
  });
  await comprobar('7. el asunto nuevo de ' + n + ': las once tareas, cada una bajo su rótulo (Inicio, Instrucción, Resolución)', lista(n), ESPERADA);
}
await comprobar('7. el asunto de antes (Gallardo Reyes, Vera) sigue con sus tres hitos', pagina.evaluate(async () => {
  const a = App.E.listaAbiertos.filter((x) => /Gallardo Reyes/.test(x.nombre))[0];
  if (!a) return 'no está';
  App.abrirFicha(a);
  await new Promise((r) => setTimeout(r, 3000));
  return (await Hitos.hitosDe(a.nombre)).map((h) => h.titulo);
}), ['Acordar el inicio del expediente', 'Instruir el expediente', 'Resolver']);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
