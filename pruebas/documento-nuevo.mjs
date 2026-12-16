/* Fila 1004 (docs/1004-CAMBIO-DE-DOCUMENTO.md): reconocer a la misma persona cuando cambia de documento (NIE a DNI).
   Chromium real, con la copia de pruebas (?demo=1&auto=1&cambios=documento). Todo inventado.

   1. `DocumentoNuevo.parejas` (pura): personal y tutores; sin pareja si hay dos del mismo nombre, si el documento viejo sigue o si cambia el nombre.
   2. Un listado nuevo de alumnado y otro de personal: el tutor sin carpetas se une solo (línea, tutores.csv, sin aviso); la tutora con carpetas y la
      persona del personal dejan un aviso.
   3. El aviso, su ventana («Ahora no» lo deja; «Es la misma persona» renombra las dos carpetas, pasa la historia y la casilla Hombre/Mujer).
   4. «Son personas distintas» quita el aviso y no vuelve a proponerse.
   5. A mano: «Es la misma persona que…» en la ficha del personal.
   6. «Solo consulta»: el botón no sale y la ventana va sin botones. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(BASE + '?demo=1&auto=1&cambios=documento');
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.DocumentoNuevoAviso, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

const avisos = () => pagina.evaluate(async () => {
  await DocumentoNuevoAviso.recalcular(true);
  InicioPlegados.poner('avisos', false); AvisosLinea.refrescar();
  return Array.from(document.querySelectorAll('#avisos-linea [data-aviso^="cambio-datos-documento"]')).map((b) => b.textContent).sort();
});
const carpetas = () => pagina.evaluate(async () => {
  const f = (n) => n.replace(/^.* (?=Ruiz|Lozano)/, '');
  const abiertos = (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => /Ruiz Benítez|Lozano Vera/.test(n)).map(f).sort();
  const r = {};
  for (const cat of ['TUTORES LEGALES', 'PERSONAL']) r[cat] = (await Carpetas.subcarpetas(await App.E.archivo.getDirectoryHandle(cat))).map((c) => c.nombre).filter((n) => /Ruiz Benítez|Lozano Vera/.test(n)).sort();
  return { abiertos, archivo: r };
});
const lineas = (clave) => pagina.evaluate(async (k) => (await CambiosDeDatos.leer()).lineas.filter((l) => l.clave === k).map((l) => CambiosDeDatos.textoDeCambios(l.cambios) + ' | ' + l.origen), clave);
const ficha = (categoria, documento) => pagina.evaluate(async ([cat, doc]) => {
  const p = (await Datos.cargar(App.E.datos, cat)).lista.filter((x) => x.documento === doc)[0];
  if (!p) return null;
  App.verFicha(p);
  await new Promise((r) => setTimeout(r, 700));
  const t = document.querySelector('#ficha-persona [data-tarjeta="cambios"]');
  return { lineas: t ? Array.from(t.querySelectorAll('.cambio-de-datos > span')).map((e) => e.textContent.replace(/^\d+-\w+-\d+ · /, '')) : [], boton: !!document.getElementById('es-la-misma-persona') };
}, [categoria, documento]);

const aPersonas = async () => { await pagina.evaluate(() => App.ir('personas')); await pagina.waitForSelector('#buscar-personas'); };

console.log('--- 1. emparejar ---');
await comprobar('1. personal y tutores',
  pagina.evaluate(() => {
    const per = (n, d) => ({ nombre: n, documento: d });
    const p1 = DocumentoNuevo.parejas([per('Lozano Vera, Carmen', 'X1234567L'), per('Otra Dos, Ana', '11111111A'), per('Doble Nombre, Eva', '22222222B'), per('Doble Nombre, Eva', '33333333C')],
      [per('LOZANO VERA, CARMEN', '99999999R'), per('Otra Dos, Ana', '11111111A'), per('Doble Nombre, Eva', '44444444D')], 'PERSONAL').map((p) => p.documentoAntes + '>' + p.documentoDespues);
    const al = (id, t) => ({ id, nombre: 'Alumno ' + id, categoria: 'ALUMNADO', campos: Object.assign({ 'Documento Primer tutor': t[0], 'Documento Segundo tutor': t[1] || '', 'Nombre Primer tutor': 'Rosa', 'Primer apellido Primer tutor': 'Gil',
      'Nombre Segundo tutor': t[1] ? 'Luis' : '', 'Primer apellido Segundo tutor': t[1] ? 'Mora' : '' }) });
    const antes = [al('1', ['Y1111111A']), al('2', ['Y1111111A']), al('3', ['Y2222222B', 'Y3333333C']), al('4', ['Y4444444D'])];
    const despues = [al('1', ['11111111H']), al('2', ['11111111H']), al('3', ['22222222J', 'Y3333333C']), al('4', ['Y4444444D'])];
    despues[3].campos['Nombre Primer tutor'] = 'Otra';   /* cambia también el nombre: no se une sola */
    despues[3].campos['Documento Primer tutor'] = '55555555K';
    const p2 = DocumentoNuevo.parejas(antes, despues, 'ALUMNADO').map((p) => p.documentoAntes + '>' + p.documentoDespues);
    return { p1, p2 };
  }), { p1: ['X1234567L>99999999R'], p2: ['Y1111111A>11111111H', 'Y2222222B>22222222J'] });

console.log('--- 2. un listado nuevo de Séneca ---');
await comprobar('2a. la casilla Hombre/Mujer de la tutora, antes de que cambie su documento',
  pagina.evaluate(async () => { await Genero.guardar({ nombre: 'Ruiz Benítez, María', documento: 'Y1234567X', categoria: 'TUTORES LEGALES' }, 'TUTORES LEGALES', 'M'); return await Genero.sexoDe({ nombre: 'Ruiz Benítez, María', documento: 'Y1234567X' }, 'TUTORES LEGALES'); }), 'M');
await comprobar('2b. el listado de alumnado: el tutor sin carpetas se une solo; la tutora con carpetas, a la espera',
  pagina.evaluate(async () => {
    const f = await App.E.datos.getFileHandle('RegAlum.csv');
    const filas = (await (await f.getFile()).text()).replace(/(\r?\n)+$/, '').split(/\r?\n/).map((x) => x.split(';'));
    const col = filas[0].indexOf('Documento Primer tutor');
    filas.filter((x) => x[1] === '2100003')[0][col] = '45123456K';
    filas.filter((x) => x[1] === '2100005')[0][col] = '30111222B';
    const csv = filas.map((x) => x.join(';')).join('\r\n') + '\r\n';
    await TraerDatos.copiarUno({ name: 'RegAlum.csv', getFile: async () => new Blob([csv], { type: 'text/csv' }) }, 'ALUMNADO');
    const d = await CambiosDeDatos.leer();
    const tutores = (await Datos.cargar(App.E.datos, 'TUTORES LEGALES')).lista.filter((x) => /Cano Mora/.test(x.nombre)).map((x) => x.documento);
    return { pendientes: d.pendientes.filter((p) => p.tipo === 'documento').map((p) => p.nombre + ' ' + p.documentoAntes + '>' + p.documentoDespues),
      pedro: d.lineas.filter((l) => l.clave === 'TUTORES LEGALES:30111222B').map((l) => CambiosDeDatos.textoDeCambios(l.cambios) + ' | ' + l.origen), tutores };
  }), { pendientes: ['Ruiz Benítez, María Y1234567X>45123456K'], pedro: ['documento: X7654321L → 30111222B | seneca'], tutores: ['30111222B'] });
await comprobar('2c. el listado de personal: Carmen cambia de NIE a DNI; Irene y su homónima no se tocan',
  pagina.evaluate(async () => {
    let fichero = null;
    for await (const [n] of App.E.datos.entries()) if (/^RelPerCen \d/.test(n)) fichero = n;
    const f = await App.E.datos.getFileHandle(fichero);
    const csv = (await (await f.getFile()).text()).split('X1234567L').join('11112222C');
    await TraerDatos.copiarUno({ name: fichero, getFile: async () => new Blob([csv], { type: 'text/csv' }) }, 'PERSONAL');
    const d = await CambiosDeDatos.leer();
    return d.pendientes.filter((p) => p.tipo === 'documento').map((p) => p.nombre + ' ' + p.documentoAntes + '>' + p.documentoDespues).sort();
  }), ['Lozano Vera, Carmen X1234567L>11112222C', 'Ruiz Benítez, María Y1234567X>45123456K']);

console.log('--- 3. el aviso y su ventana ---');
await comprobar('3a. dos avisos, y ninguno del tutor sin carpetas',
  avisos(), ['Ha cambiado el documento de Lozano Vera, Carmen', 'Ha cambiado el documento de Ruiz Benítez, María']);
await pagina.click('#avisos-linea [data-aviso^="cambio-datos-documento"]:has-text("Ruiz Benítez")');
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3b. la ventana: antes con su NIE, ahora con su DNI, sus dos carpetas y los tres botones',
  pagina.evaluate(() => ({ titulo: document.getElementById('cuadro-titulo').textContent, cuerpo: document.getElementById('cuadro-cuerpo').innerText,
    botones: [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent, document.getElementById('dn-distintas') && document.getElementById('dn-distintas').textContent] })).then((r) => ({
      titulo: r.titulo, botones: r.botones, antes: /Ruiz Benítez, María · NIE Y1234567X/.test(r.cuerpo), ahora: /Ruiz Benítez, María · DNI 45123456K/.test(r.cuerpo),
      abierto: /Ruiz Benítez, María 567X/.test(r.cuerpo), archivo: /ARCHIVO › TUTORES LEGALES › Ruiz Benítez, María 567X/.test(r.cuerpo) })),
  { titulo: '¿Es la misma persona?', botones: ['Es la misma persona', 'Ahora no', 'Son personas distintas'], antes: true, ahora: true, abierto: true, archivo: true });
await pagina.click('#cuadro-cancelar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await comprobar('3c. «Ahora no»: nada cambia y los dos avisos siguen', Promise.all([carpetas().then((c) => c.abiertos), avisos().then((t) => t.length)]),
  [['Lozano Vera, Carmen 567L', 'Ruiz Benítez, María 567X'].sort(), 2]);
await pagina.click('#avisos-linea [data-aviso^="cambio-datos-documento"]:has-text("Ruiz Benítez")');
await pagina.waitForSelector('#capa:not(.oculto)');
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
for (let i = 0; i < 60; i++) {   /* waitForFunction con async no espera de verdad (docs/LECCIONES.md) */
  if (await pagina.evaluate(async () => (await CambiosDeDatos.leer()).pendientes.every((p) => p.nombre !== 'Ruiz Benítez, María'))) break;
  await pagina.waitForTimeout(500);
}
await pagina.waitForTimeout(500);
await comprobar('3d. «Es la misma persona»: las dos carpetas terminan en el DNI nuevo',
  carpetas().then((c) => ({ abiertos: c.abiertos.filter((n) => /Ruiz/.test(n)), archivo: c.archivo['TUTORES LEGALES'] })),
  { abiertos: ['Ruiz Benítez, María 456K'], archivo: ['Ruiz Benítez, María 456K'] });
await comprobar('3e. el aviso de la tutora desaparece y el de Carmen sigue', avisos(), ['Ha cambiado el documento de Lozano Vera, Carmen']);
await comprobar('3f. su ficha tiene la línea del documento y su casilla Hombre/Mujer la sigue',
  Promise.all([aPersonas().then(() => ficha('TUTORES LEGALES', '45123456K')), pagina.evaluate(() => Genero.sexoDe({ nombre: 'Ruiz Benítez, María', documento: '45123456K' }, 'TUTORES LEGALES'))]),
  [{ lineas: ['documento: Y1234567X → 45123456K · lo trajo Séneca'], boton: true }, 'M']);
await comprobar('3g. y en la lista de tutores sale una sola vez (el guardado cambió de documento)',
  pagina.evaluate(async () => (await Datos.cargar(App.E.datos, 'TUTORES LEGALES')).lista.filter((x) => /Ruiz Benítez/.test(x.nombre)).map((x) => x.documento)), ['45123456K']);

console.log('--- 4. «Son personas distintas» ---');
await pagina.evaluate(() => App.ir('abiertos'));
await pagina.waitForTimeout(1200);
await avisos();
await pagina.waitForTimeout(500);
await pagina.click('#avisos-linea [data-aviso^="cambio-datos-documento"]');
await pagina.waitForSelector('#capa:not(.oculto)');
await pagina.click('#dn-distintas');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await pagina.waitForTimeout(800);
await comprobar('4a. quita el aviso y no une nada', Promise.all([avisos(), carpetas().then((c) => c.abiertos.filter((n) => /Lozano/.test(n)))]), [[], ['Lozano Vera, Carmen 567L']]);
await comprobar('4b. con el mismo cambio otra vez, no vuelve a proponerse',
  pagina.evaluate(async () => {
    const per = (n, d) => ({ nombre: n, documento: d });
    await DocumentoNuevo.detectar('PERSONAL', [per('Lozano Vera, Carmen', 'X1234567L')], [per('Lozano Vera, Carmen', '11112222C')]);
    return (await CambiosDeDatos.leer()).pendientes.filter((p) => p.tipo === 'documento').length;
  }), 0);

console.log('--- 5. a mano ---');
await aPersonas();
const irene = await ficha('PERSONAL', '12312312Z');
await comprobar('5a. la ficha de la persona del personal tiene «Es la misma persona que…»', irene && irene.boton, true);
await pagina.click('#es-la-misma-persona');
await pagina.waitForSelector('#dn-buscar');
await pagina.fill('#dn-buscar', 'aranda gil');
await pagina.waitForTimeout(400);
await comprobar('5b. la casilla busca escribiendo y no ofrece a ella misma',
  pagina.evaluate(() => Array.from(document.querySelectorAll('#dn-resultados button')).map((b) => b.textContent)), ['Aranda Gil, Irene · DNI 66554433F']);
await pagina.click('#dn-resultados button');
await pagina.waitForFunction(() => document.getElementById('cuadro-titulo').textContent === '¿Es la misma persona?');
await comprobar('5c. la ventana, con la elegida en «Antes» y los botones «Es la misma persona» y «Cancelar»',
  pagina.evaluate(() => ({ botones: [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent], distintas: !!document.getElementById('dn-distintas'),
    antes: /Aranda Gil, Irene · DNI 66554433F/.test(document.getElementById('cuadro-cuerpo').innerText), ahora: /Aranda Gil, Irene María · DNI 12312312Z/.test(document.getElementById('cuadro-cuerpo').innerText) })),
  { botones: ['Es la misma persona', 'Cancelar'], distintas: false, antes: true, ahora: true });
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await pagina.waitForTimeout(1200);
await comprobar('5d. queda «unido a mano por …»', lineas('PERSONAL:12312312Z'), ['documento: 66554433F → 12312312Z | a-mano']);

console.log('--- 6. solo consulta ---');
await comprobar('6. sin el botón en la ficha',
  pagina.evaluate(async () => { SoloConsulta.activo = () => true; const p = (await Datos.cargar(App.E.datos, 'PERSONAL')).lista.filter((x) => x.documento === '12312312Z')[0]; App.verFicha(p); await new Promise((r) => setTimeout(r, 600)); return !!document.getElementById('es-la-misma-persona'); }), false);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log(fallos + ' fallos'); process.exit(1); }
console.log('Todo bien.');
