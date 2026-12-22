/* Fila 864 (docs/notas-diseno/absentista-oficio-y-listado.md, parte B): el oficio y el listado del alumnado absentista.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&absentismo=1: el tipo «ALUMNADO ABSENTISTA» como estaba antes, tres alumnos
   inventados en el RegAlum con sus tutores y teléfonos, el organismo «Servicios Sociales Municipales» y un asunto nuevo del tipo).

   1. Los meses: la frase con uno, dos, tres meses y cruzando de año; lo que se propone; el último mes cubierto.
   2. El listado, lo puro: orden por unidad y apellidos; cuándo falta el teléfono; los avisos.
   3. La pasada del tipo: datos, tipo de documento, plantilla (firma Secretaría, visto bueno Dirección) y guía de cuatro tareas
      (la primera nace esperando a Jefatura); una segunda pasada no cambia nada; con «solo consultar» no hace nada.
   4. El asunto nuevo trae los meses puestos y las cuatro tareas; «Pegar una lista» con cuatro reconoce a tres y dice que uno no está.
   5. «Generar documento» saca UN Word: el oficio (sin «N/Ref.», con la frase de los meses y el destinatario) y, detrás, la tabla con
      tres filas por unidad y apellidos; el que no tiene teléfono sale con la celda vacía y el aviso ámbar lo cuenta; sin segundo
      tutor no avisa; la plantilla no se ofrece «para cada relacionado». */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&absentismo=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

/* Espera a una condición asíncrona de la página (`waitForFunction` no espera a una promesa): sondea hasta que se cumple. */
async function hasta(fn, arg, ms = 40000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}

let pagina;
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.AbsentismoTipo, null, { timeout: 90000 });
await pagina.waitForFunction(() => App.E.listaAbiertos.some((a) => a.ficha && a.ficha.tipo === 'ALUMNADO ABSENTISTA'), null, { timeout: 60000 });
await hasta(async () => ((await Plantillas.cargar(App.E.gestor)).documentos || []).some((d) => d.nombre === 'Oficio de remisión de alumnado absentista'), null, 60000);

/* ================= 1. LOS MESES ================= */
console.log('--- 1. los meses ---');
const frases = await pagina.evaluate(() => [
  AbsentismoMeses.frase('septiembre de 2026', 'septiembre de 2026'), AbsentismoMeses.frase('octubre de 2026', 'noviembre de 2026'),
  AbsentismoMeses.frase('octubre de 2026', 'diciembre de 2026'), AbsentismoMeses.frase('noviembre de 2026', 'enero de 2027'),
  AbsentismoMeses.frase('diciembre de 2026', 'enero de 2027'), AbsentismoMeses.frase('octubre de 2026', ''), AbsentismoMeses.frase('', ''),
  AbsentismoMeses.frase('diciembre de 2026', 'octubre de 2026'), AbsentismoMeses.frase('10/2026', '2026-11')]);
await comprobar('1. la frase con uno, dos, tres meses, cruzando de año, con uno solo, sin ninguno y al revés', frases, [
  'al mes de SEPTIEMBRE de 2026', 'a los meses de OCTUBRE y NOVIEMBRE de 2026', 'a los meses de OCTUBRE a DICIEMBRE de 2026',
  'a los meses de NOVIEMBRE de 2026 a ENERO de 2027', 'a los meses de DICIEMBRE de 2026 y ENERO de 2027', 'al mes de OCTUBRE de 2026', '', '',
  'a los meses de OCTUBRE y NOVIEMBRE de 2026']);
await comprobar('1. con septiembre cubierto, el 4-dic propone octubre y noviembre', pagina.evaluate(() => {
  const p = AbsentismoMeses.proponer('2026-12-04', { a: 2026, m: 9 }); return [AbsentismoMeses.textoDe(p.primero), AbsentismoMeses.textoDe(p.ultimo)]; }), ['octubre de 2026', 'noviembre de 2026']);
await comprobar('1. sin asunto anterior, solo el mes anterior; el 4-ene cruza de año', pagina.evaluate(() => {
  const a = AbsentismoMeses.proponer('2026-12-04', null), b = AbsentismoMeses.proponer('2027-01-04', { a: 2026, m: 11 });
  return [AbsentismoMeses.textoDe(a.primero), AbsentismoMeses.textoDe(a.ultimo), AbsentismoMeses.textoDe(b.primero), AbsentismoMeses.textoDe(b.ultimo)]; }),
['noviembre de 2026', 'noviembre de 2026', 'diciembre de 2026', 'diciembre de 2026']);
await comprobar('1. el último mes cubierto sale de los asuntos del tipo, con «Último mes» o, sin él, con «Primer mes»', pagina.evaluate(() => {
  const m = AbsentismoMeses.ultimoCubierto([
    { tipo: 'ALUMNADO ABSENTISTA', campos: [{ nombre: 'Primer mes', valor: 'septiembre de 2026' }, { nombre: 'Último mes', valor: 'octubre de 2026' }] },
    { tipo: 'ALUMNADO ABSENTISTA', campos: [{ nombre: 'Primer mes', valor: 'noviembre de 2026' }] },
    { tipo: 'OTRO TIPO', campos: [{ nombre: 'Último mes', valor: 'mayo de 2027' }] }]);
  return [m.a, m.m, AbsentismoMeses.ultimoCubierto([])]; }), [2026, 11, null]);

/* ================= 2. EL LISTADO, LO PURO ================= */
console.log('--- 2. el listado, lo puro ---');
await comprobar('2. por unidad en orden natural y, dentro, por apellidos', pagina.evaluate(() => AbsentismoListado.ordenar([
  { unidad: '10º', datos: { 'Alumno/a': 'B' } }, { unidad: '2º B', datos: { 'Alumno/a': 'Zeta' } }, { unidad: '2º B', datos: { 'Alumno/a': 'Álvarez' } }, { unidad: '1º A', datos: { 'Alumno/a': 'M' } }
]).map((f) => f.unidad + ':' + f.datos['Alumno/a'])), ['1º A:M', '2º B:Álvarez', '2º B:Zeta', '10º:B']);
await comprobar('2. falta el teléfono si ninguno de los dos tutores lo tiene', pagina.evaluate(() => [
  AbsentismoListado.faltaTelefono({ 'Teléfono': '', 'Teléfono 2': '' }), AbsentismoListado.faltaTelefono({ 'Teléfono': '600', 'Teléfono 2': '' }),
  AbsentismoListado.faltaTelefono({ 'Teléfono': '', 'Teléfono 2': '600' })]), [true, false, false]);
await comprobar('2. los avisos, con uno y con varios', pagina.evaluate(() => [AbsentismoListado.textoAviso(1), AbsentismoListado.textoAviso(3)]),
  ['A 1 alumno le falta el teléfono. Sale con la celda vacía.', 'A 3 alumnos les falta el teléfono. Salen con la celda vacía.']);

/* ================= 3. LA PASADA DEL TIPO ================= */
console.log('--- 3. la pasada del tipo ---');
await comprobar('3. el tipo está «Sin hitos» y tiene sus dos datos', pagina.evaluate(async () => {
  const t = App.E.tipos.filter((x) => x.tipo === 'ALUMNADO ABSENTISTA')[0];
  const c = await Campos.leer(App.E.gestor);
  const propios = (c.propios || []).filter((p) => /^(Primer|Último) mes$/.test(p.nombre)).map((p) => p.nombre).sort();
  const colgados = ((c.porTipo || {})['ALUMNADO ABSENTISTA'] || []).length;
  return [!!t.sinHitos, propios, colgados];
}), [true, ['Primer mes', 'Último mes'], 2]);
await comprobar('3. el tipo de documento «INFORME ABSENTISMO»: nos llega y no se registra', pagina.evaluate(() => [App.E.tiposDocumento.indexOf('INFORME ABSENTISMO') !== -1, RecorridoTipo.tiene('INFORME ABSENTISMO'), (RecorridoTipo.de ? RecorridoTipo.de('INFORME ABSENTISMO') : null)]), [true, true, { entra: true, firma: 'Nadie', registro: false, envia: false, aquien: '', via: '' }]);
await comprobar('3. la plantilla: tipo, tipo de documento, y firma Secretaría con visto bueno de Dirección', pagina.evaluate(async () =>
  ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Oficio de remisión de alumnado absentista')
    .map((d) => [d.tipo, d.tipoDocumento, d.firmante, d.vistoBueno, d.fichero])), [['ALUMNADO ABSENTISTA', 'OFICIO', 'secretaria', 'direccion', 'oficio-remision-absentismo.docx']]);
await comprobar('3. la guía: cuatro tareas, en su orden, con sus papeles', pagina.evaluate(async () => {
  const pasos = GuiasDelCentro.pasosDe('ALUMNADO ABSENTISTA');
  const lista = pasos.filter((p) => p.listaDeTareas)[0];
  return lista.guion.map((g) => [g.texto, g.papel || '', !!g.naceEsperando]);
}), [['Pedir a Jefatura el informe de absentismo de Séneca', 'INFORME ABSENTISMO', true], ['Señalar al alumnado del informe', '', false],
  ['Revisar y escanear los protocolos', '', false], ['Oficio con el listado de contacto', 'OFICIO', false]]);
await comprobar('3. una segunda pasada no cambia nada (marca puesta) y con «solo consultar» no hace nada', pagina.evaluate(async () => {
  const ya = await AbsentismoTipo.pasada();
  const antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  let c; try { c = await AbsentismoTipo.pasada({ forzar: true }); } finally { SoloConsulta.activo = antes; }
  return [ya.estado, c];
}), ['ya', null]);
await comprobar('3. una pasada forzada no duplica ninguna tarea', pagina.evaluate(async () => {
  await AbsentismoTipo.pasada({ forzar: true });
  const lista = (GuiasDelCentro.pasosDe('ALUMNADO ABSENTISTA')).filter((p) => p.listaDeTareas)[0];
  return lista.guion.length;
}), 4);

/* ================= 4. EL ASUNTO NUEVO ================= */
console.log('--- 4. el asunto nuevo ---');
const asunto = await pagina.evaluate(() => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === 'ALUMNADO ABSENTISTA')[0].nombre);
const esperado = await pagina.evaluate(() => {
  const N = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const h = new Date(); const a = new Date(h.getFullYear(), h.getMonth() - 1, 1);
  return { texto: N[a.getMonth()] + ' de ' + a.getFullYear(), frase: 'al mes de ' + N[a.getMonth()].toUpperCase() + ' de ' + a.getFullYear() };
});
await comprobar('4. trae «Primer mes» y «Último mes» puestos (el mes anterior al de hoy)', pagina.evaluate(async (n) => {
  const l = await Base.leer({ conAbiertos: true });
  const a = l.asuntos.filter((x) => x.tipo === 'ALUMNADO ABSENTISTA')[0];
  return (a.campos || []).filter((c) => /mes$/.test(c.nombre)).map((c) => [c.nombre, c.valor]).sort();
}, asunto), [['Primer mes', esperado.texto], ['Último mes', esperado.texto]]);
await comprobar('4. trae las cuatro tareas, y la primera nace esperando a Jefatura', pagina.evaluate(async (n) => {
  const d = await Hitos.leer(); const e = (d.porAsunto[n] || { hitos: [{}] }).hitos[0];
  const tareas = (e.guionPropio || []).map((t) => t.texto);
  const espera = Object.keys(e.guionHecho || {}).filter((k) => e.guionHecho[k] && e.guionHecho[k].espera).map((k) => (e.guionPropio.filter((t) => t.id === k)[0] || {}).texto);
  return [tareas, espera];
}, asunto), [['Pedir a Jefatura el informe de absentismo de Séneca', 'Señalar al alumnado del informe', 'Revisar y escanear los protocolos', 'Oficio con el listado de contacto'],
  ['Pedir a Jefatura el informe de absentismo de Séneca']]);

async function abrir(nombre) {
  await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'), nombre);
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-generar-enviar .ficha-generar-cab');
}
await abrir(asunto);
await pagina.evaluate(() => FichaTarjetas.abrir('relacionados'));
await pagina.waitForSelector('#rel-anadir-varios');
await pagina.click('#rel-anadir-varios');
await pagina.waitForSelector('#rel-pegar');
await pagina.click('#rel-pegar');
await pagina.fill('#lp-texto', 'Ruiz Moreno, Elena\nVega Lozano, Paula\nCastillo Pardo, Mario\nLorente Casas, Álvaro');
await pagina.click('#lp-reconocer');
await pagina.waitForSelector('.lp-apartado h4');
await comprobar('4. «Pegar una lista» con cuatro reconoce a tres y dice que uno no está', pagina.evaluate(() => Array.from(document.querySelectorAll('.lp-apartado h4')).map((h) => h.textContent)), ['Reconocidas (3)', 'No encontradas (1)']);
await pagina.click('#lp-senalar');
await pagina.waitForSelector('#varios-pie #rel-marcados-anadir');
await pagina.click('#varios-pie #rel-marcados-anadir');
await pagina.waitForFunction((n) => ((App.E.listaAbiertos.filter((a) => a.nombre === n)[0].ficha.relacionados) || []).length === 3, asunto, { timeout: 20000 });
await comprobar('4. quedan tres relacionados en el asunto', pagina.evaluate((n) => (App.E.listaAbiertos.filter((a) => a.nombre === n)[0].ficha.relacionados || []).length, asunto), 3);

/* ================= 5. GENERAR EL WORD ================= */
console.log('--- 5. generar el Word ---');
const entrada = (fichero, parte) => pagina.evaluate(async ([a, f, e]) => {
  const dir = await App.E.abiertos.getDirectoryHandle(a);
  return Docx.leerEntradaDeTexto(await (await (await dir.getFileHandle(f)).getFile()).arrayBuffer(), e);
}, [asunto, fichero, parte]);
const docx = () => pagina.evaluate(async (a) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).map((f) => f.nombre).filter((n) => /\.docx$/i.test(n)).sort(), asunto);
const textos = (xml) => (xml.match(/<w:t[ >][^<]*<\/w:t>|<w:t>[^<]*<\/w:t>/g) || []).map((x) => x.replace(/<[^>]+>/g, ''));
const antes = await docx();
await pagina.evaluate(() => {
  document.querySelectorAll('.mensaje').forEach((m) => m.remove());
  window.__avisos = [];
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains('mensaje')) window.__avisos.push(n.textContent.replace(/✕/g, '').replace(/\s+/g, ' ').trim()); }))).observe(document.body, { childList: true, subtree: true });
});
await pagina.click('#ficha-generar-enviar .ficha-generar-cab');
await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Otra plantilla…');
await pagina.waitForSelector('.plantilla-buscar-opcion');
await pagina.fill('.plantilla-buscar-campo', 'alumnado absentista');
await pagina.click('.plantilla-buscar-opcion');
/* Fila 1048: sin informe guardado avisa antes de generar; «Seguir». */
await pagina.waitForSelector('#cuadro-aceptar', { state: 'visible' });
await pagina.click('#cuadro-aceptar');
await hasta(async ([a, antes]) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).some((f) => /OFICIO.*\.docx$/i.test(f.nombre) && antes.indexOf(f.nombre) === -1), [asunto, antes]);
await hasta((n) => window.__avisos.some((x) => /^Documento generado/.test(x)), null);
const nuevos = (await docx()).filter((n) => antes.indexOf(n) === -1);
await comprobar('5. sale un solo Word, de «OFICIO»', [nuevos.length, /OFICIO/.test(nuevos[0])], [1, true]);
const xml = await entrada(nuevos[0], 'word/document.xml');
const t = textos(xml);
await comprobar('5. el oficio lleva la frase de los meses, el asunto y el destinatario del organismo, y no «N/Ref.»', [
  t.indexOf('Por la presente le remito listado alumnado absentista correspondiente ' + esperado.frase + '.') !== -1,
  t.some((x) => /Alumnado absentista/.test(x)), t.some((x) => /Servicios Sociales Municipales/.test(x)), t.some((x) => /Plaza Falsa, 1/.test(x)), t.some((x) => /serviciossociales@example\.com/.test(x)),
  t.some((x) => /N\/Ref/i.test(x)), xml.indexOf('{{'), xml.indexOf('falta')], [true, true, true, true, true, false, -1, -1]);
const firma = t.slice(t.indexOf('V.º B.º'));
await comprobar('5. la firma lleva las dos: Secretaría arriba y, con «V.º B.º», Dirección', [t.indexOf('V.º B.º') !== -1, firma.some((x) => /secretari/i.test(x)), firma.some((x) => /director/i.test(x)), firma.filter((x) => x === 'Firma digital').length], [true, true, true, 2]);
await comprobar('5. un salto de página y, detrás de la firma, el listado (dos tablas: la firma y el listado)', [(xml.match(/<w:br w:type="page"\/>|<w:pageBreakBefore\/>/g) || []).length >= 1, (xml.match(/<w:tbl>/g) || []).length], [true, 2]);
const tabla = xml.slice(xml.lastIndexOf('<w:tbl>'));
const celdas = textos(tabla);
const centro = await pagina.evaluate(async () => (await Plantillas.cargar(App.E.gestor)).centro || '');
await comprobar('5. título con los meses y el centro, y las seis columnas', celdas.slice(0, 8),
  ['Listado de contacto del alumnado absentista · ' + esperado.frase.replace(/^al mes de (\w+) de (\d+)$/, (m, a, b) => 'al mes de ' + a + ' de ' + b), centro, 'Alumno/a', 'Unidad', 'Tutor/a 1', 'Teléfono', 'Tutor/a 2', 'Teléfono']);
await comprobar('5. tres filas, por unidad y apellidos; sin segundo tutor, vacío; sin teléfono, vacío', celdas.slice(8), [
  'Ruiz Moreno, Elena', '1º B', 'Moreno Gil, Carmen', '600610001', 'Ruiz Pardo, Luis', '600610002',
  'Vega Lozano, Paula', '1º B', 'Lozano Díaz, Marta', '600620001', '', '',
  'Castillo Pardo, Mario', '2º A', 'Pardo León, Raquel', '', 'Castillo Sanz, Jorge', '']);
await comprobar('5. los títulos se repiten en cada hoja (la fila del título y la de las columnas)', (xml.match(/<w:tblHeader\/>/g) || []).length, 2);
await comprobar('5. el aviso ámbar cuenta al que no tiene teléfono (uno), una sola vez; sin segundo tutor no avisa', pagina.evaluate(() => window.__avisos.filter((x) => /teléfono|ya no está/i.test(x))),
  ['A 1 alumno le falta el teléfono. Sale con la celda vacía.']);
await hasta(() => Array.from(document.querySelectorAll('.mensaje')).some((m) => /le falta el teléfono/.test(m.textContent)), null);
await comprobar('5. el aviso ámbar sigue a la vista tras el «Documento generado», y sale después de él', pagina.evaluate(() => [
  Array.from(document.querySelectorAll('.mensaje')).some((m) => /le falta el teléfono/.test(m.textContent) && m.classList.contains('ambar')),
  window.__avisos.findIndex((x) => /^Documento generado/.test(x)) < window.__avisos.findIndex((x) => /le falta el teléfono/.test(x))]), [true, true]);

/* ================= 6. NO SE OFRECE POR PERSONA ================= */
console.log('--- 6. por persona ---');
await comprobar('6. en la mesa del hito, la plantilla con el listado no lleva «… para cada relacionado» y otra sí', pagina.evaluate(async (n) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === n)[0];
  const ds = (await Plantillas.cargar(App.E.gestor)).documentos || [];
  const con = ds.filter((d) => d.nombre === 'Oficio de remisión de alumnado absentista')[0], sin = ds.filter((d) => d.nombre === 'Certificado de notas')[0];
  const caja = document.createElement('div');
  caja.innerHTML = [con, sin].map((p) => '<div class="mesa-plantilla" data-id="' + p.id + '"><button class="mesa-plantilla-cada">para cada</button></div>').join('');
  await RelacionGrupo.alPintarMesa(caja, a, [con, sin]);
  return [RelacionGrupo.seHaceUnaVez(a), caja.querySelectorAll('[data-id="' + con.id + '"] .mesa-plantilla-cada').length, caja.querySelectorAll('[data-id="' + sin.id + '"] .mesa-plantilla-cada').length,
    GenerarParaRelacionados.botonHTML(a, con) === '', GenerarParaRelacionados.botonHTML(a, sin) !== ''];
}, asunto), [true, 0, 1, true, true]);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
