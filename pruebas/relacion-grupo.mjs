/* Fila 806 (docs/806-RELACION-DEL-GRUPO-PARA-FIRMAR.md): la relación del grupo para firmar. Chromium real, con la copia de pruebas
   (?demo=1&auto=1&relacion=1: el asunto de grupo «GRUPO Huelga de alumnado», con alumnado de cinco unidades y dos personas sin unidad).

   1. La plantilla «Relación del grupo para firmar»: la pone la app sola, sin tipo, con su Word (título y centro en el encabezado,
      la tabla con «Apellidos y nombre», «Sí», «No» y «Firma»); otra pasada no la duplica; con «solo consultar» no se pone;
      si ya hay una con ese nombre, no se toca.
   2. La ventana «Campo variable» ofrece «Tabla de las personas del grupo» (grupo «Asunto»), pide sus columnas y escribe lo escrito.
   3. «Generar documento ▾ › Otra plantilla…» en el asunto de grupo saca UN solo Word: una página por unidad, en orden natural, las
      personas por apellidos, «Sin unidad» al final, «Sí», «No» y «Firma» en blanco, la fila de títulos repetida, título y centro
      en el encabezado.
   4. Una plantilla con «Unidad» y «Nº escolar» en sus columnas los trae rellenos.
   5. En un asunto que no es de grupo, el campo sale en amarillo «[falta: Personas del grupo]».
   6. Una plantilla con el campo no se ofrece por persona (menú «Generar para todos ▾» de «Personas del grupo» y botón «… para cada
      relacionado» de la mesa del hito); una sin él, sí, igual que antes; en un asunto que no es de grupo nada cambia. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&relacion=1';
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
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.RelacionGrupo, null, { timeout: 90000 });
await pagina.waitForFunction(async () => ((await Plantillas.cargar(App.E.gestor)).documentos || []).some((d) => d.nombre === 'Relación del grupo para firmar'), null, { timeout: 60000 });
await pagina.waitForTimeout(2500);

const NOMBRE = 'Relación del grupo para firmar';
const plantillas = () => pagina.evaluate(async (n) => ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === n).map((d) => ({ id: d.id, tipo: d.tipo, categoria: d.categoria, fichero: d.fichero, tipoDocumento: d.tipoDocumento })), NOMBRE);
/* Una entrada de texto de un Word que está en una carpeta del asunto (o en PLANTILLAS si `asunto` es ''). */
const entrada = (asunto, fichero, parte) => pagina.evaluate(async ([a, f, e]) => {
  const dir = a ? await App.E.abiertos.getDirectoryHandle(a) : await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
  return Docx.leerEntradaDeTexto(await (await (await dir.getFileHandle(f)).getFile()).arrayBuffer(), e);
}, [asunto, fichero, parte]);
const docx = (asunto) => pagina.evaluate(async (a) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).map((f) => f.nombre).filter((n) => /\.docx$/i.test(n)).sort(), asunto);
const textos = (xml) => (xml.match(/<w:t[ >][^<]*<\/w:t>|<w:t>[^<]*<\/w:t>/g) || []).map((x) => x.replace(/<[^>]+>/g, ''));
const clave = (re) => pagina.evaluate((r) => App.E.listaAbiertos.filter((a) => new RegExp(r).test(a.nombre))[0].nombre, re);
async function abrir(nombre) {
  await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'), nombre);
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-generar-enviar .ficha-generar-cab');
  await pagina.waitForTimeout(1500);
}
async function generarOtra(palabra) {
  await pagina.click('#ficha-generar-enviar .ficha-generar-cab');
  await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Otra plantilla…');
  await pagina.waitForSelector('.plantilla-buscar-opcion');
  await pagina.fill('.plantilla-buscar-campo', palabra);
  await pagina.click('.plantilla-buscar-opcion');
}

/* ================= 1. LA PLANTILLA ================= */
console.log('--- 1. la plantilla ---');
const pl = (await plantillas());
await comprobar('1. una sola, sin tipo ni categoría, de «RELACION»', pl.map((p) => [p.tipo, p.categoria, p.fichero, p.tipoDocumento]), [['', '', 'relacion-del-grupo-para-firmar.docx', 'RELACION']]);
const enc = textos(await entrada('', pl[0].fichero, 'word/header1.xml'));
await comprobar('1. el título y el centro van en el encabezado de la página', enc, [NOMBRE, '{{CENTRO}}']);
const cuerpoPl = textos(await entrada('', pl[0].fichero, 'word/document.xml'));
await comprobar('1. el cuerpo es el hueco con sus cuatro columnas', cuerpoPl, ['{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Sí | No | Firma}}']);
await comprobar('1. otra pasada (forzada) no la duplica ni la toca', pagina.evaluate(async () => { const r = await RelacionGrupo.pasada({ forzar: true }); return [r.puesta, ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Relación del grupo para firmar').length]; }), [false, 1]);
await comprobar('1. con una del mismo nombre ya puesta (y distinta), no se toca', pagina.evaluate(async () => {
  await Plantillas.guardar(App.E.gestor, (d) => { d.documentos.forEach((p) => { if (p.nombre === 'Relación del grupo para firmar') p.texto = 'cambiada a mano'; }); return d; });
  await RelacionGrupo.pasada({ forzar: true });
  return ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Relación del grupo para firmar').map((d) => d.texto);
}), ['cambiada a mano']);
await comprobar('1. con «solo consultar» no se pone', pagina.evaluate(async () => {
  await Plantillas.guardar(App.E.gestor, (d) => { d.documentos = d.documentos.filter((p) => p.nombre !== 'Relación del grupo para firmar'); return d; });
  const antes = SoloConsulta.activo;
  SoloConsulta.activo = () => true;
  let r; try { r = await RelacionGrupo.pasada({ forzar: true }); } finally { SoloConsulta.activo = antes; }
  return [r, ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Relación del grupo para firmar').length];
}), [null, 0]);
await comprobar('1. y sin «solo consultar» se pone otra vez', pagina.evaluate(async () => { const r = await RelacionGrupo.pasada({ forzar: true }); return [r.puesta, ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Relación del grupo para firmar').length]; }), [true, 1]);
await pagina.evaluate(() => Plantillas.olvidar());

/* ================= 2. LA VENTANA «CAMPO VARIABLE» ================= */
console.log('--- 2. campo variable ---');
await pagina.evaluate(() => { window.__elegido = null; CamposElegir.abrir({ tipo: '', alElegir: (c) => { window.__elegido = c; } }); });
await pagina.waitForSelector('.capa-campos #ce-buscar');
await pagina.waitForFunction(() => document.querySelectorAll('.campos-grupo').length > 0);
await pagina.click('.campos-grupo[data-g="Asunto"]');
await comprobar('2. el grupo «Asunto» ofrece «Tabla de las personas del grupo»', pagina.$$eval('.campos-fila-campo .campos-fila-nombre', (f) => f.map((x) => x.firstChild.textContent.trim()).filter((t) => /personas del grupo/i.test(t))), ['Tabla de las personas del grupo']);
await pagina.click('.campos-fila-campo:has-text("Tabla de las personas del grupo")');
await pagina.waitForSelector('#cuadro-cuerpo #ce-columnas');
await comprobar('2. pide las columnas, con las de partida', pagina.inputValue('#ce-columnas'), 'Apellidos y nombre | Sí | No | Firma');
await comprobar('2. explica cuáles se rellenan solas', pagina.evaluate(() => /se rellenan solas/.test(document.getElementById('cuadro-cuerpo').textContent)), true);
await pagina.fill('#ce-columnas', 'Apellidos y nombre | Nº escolar | Observaciones');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => window.__elegido);
await comprobar('2. escribe lo escrito', pagina.evaluate(() => window.__elegido.marca), '{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Nº escolar | Observaciones}}');
/* vacío: las de partida; Cancelar no inserta */
await pagina.evaluate(() => { window.__elegido = null; CamposElegir.abrir({ tipo: '', alElegir: (c) => { window.__elegido = c; } }); });
await pagina.waitForSelector('.capa-campos #ce-buscar');
await pagina.click('.campos-grupo[data-g="Asunto"]');
await pagina.click('.campos-fila-campo:has-text("Tabla de las personas del grupo")');
await pagina.waitForSelector('#ce-columnas');
await pagina.fill('#ce-columnas', ' | ');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => window.__elegido);
await comprobar('2. sin columnas válidas, las de partida', pagina.evaluate(() => window.__elegido.marca), '{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Sí | No | Firma}}');
await pagina.evaluate(() => { window.__elegido = null; CamposElegir.abrir({ tipo: '', alElegir: (c) => { window.__elegido = c; } }); });
await pagina.waitForSelector('.capa-campos #ce-buscar');
await pagina.click('.campos-grupo[data-g="Asunto"]');
await pagina.click('.campos-fila-campo:has-text("Tabla de las personas del grupo")');
await pagina.waitForSelector('#ce-columnas');
await pagina.click('#cuadro-cancelar');
await pagina.waitForTimeout(300);
await comprobar('2. Cancelar no inserta nada', pagina.evaluate(() => window.__elegido), null);

/* ================= 3. GENERAR EN EL ASUNTO DE GRUPO ================= */
console.log('--- 3. generar en el asunto de grupo ---');
const grupo = await clave('GRUPO Huelga de alumnado$');
await abrir(grupo);
const antes = await docx(grupo);
await generarOtra('Relación del grupo');
await pagina.waitForFunction(async ([a, n]) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).filter((f) => /\.docx$/i.test(f.nombre)).length > n, [grupo, antes.length], { timeout: 30000 });
await pagina.waitForTimeout(800);
const nuevos = (await docx(grupo)).filter((n) => antes.indexOf(n) === -1);
await comprobar('3. sale un solo Word, de «RELACION»', [nuevos.length, /RELACION/.test(nuevos[0])], [1, true]);
const xml = await entrada(grupo, nuevos[0], 'word/document.xml');
const titulos = (xml.match(/<w:keepNext\/>[\s\S]*?<\/w:p>/g) || []).map((p) => textos(p)[0]);
await comprobar('3. una página por unidad, en orden, y «Sin unidad» al final', titulos, ['1º A', '1º Bach A', '2º B', '2º Bach B', '3º A', 'Sin unidad']);
await comprobar('3. salto de página antes de cada unidad menos la primera', (xml.match(/<w:pageBreakBefore\/>/g) || []).length, 5);
await comprobar('3. una tabla por página, cada una con su fila de títulos repetida', [(xml.match(/<w:tbl>/g) || []).length, (xml.match(/<w:tblHeader\/>/g) || []).length], [6, 6]);
const trozos = xml.split(/<w:keepNext\/>/).slice(1).map((t) => textos(t));
await comprobar('3. cada tabla: cabecera, y las personas por apellidos con «Sí», «No» y «Firma» vacías',
  trozos.map((t) => t.slice(0, 5)),
  [['1º A', 'Apellidos y nombre', 'Sí', 'No', 'Firma'], ['1º Bach A', 'Apellidos y nombre', 'Sí', 'No', 'Firma'], ['2º B', 'Apellidos y nombre', 'Sí', 'No', 'Firma'],
    ['2º Bach B', 'Apellidos y nombre', 'Sí', 'No', 'Firma'], ['3º A', 'Apellidos y nombre', 'Sí', 'No', 'Firma'], ['Sin unidad', 'Apellidos y nombre', 'Sí', 'No', 'Firma']]);
await comprobar('3. 2º B: sus dos personas por apellidos, con «Sí», «No» y «Firma» en blanco', trozos[2].slice(5), ['Castro Reina, Noa', '', '', '', 'Lara Quintero, Bruno', '', '', '']);
await comprobar('3. «Sin unidad»: la del personal y el alumno que no está en el listado, por apellidos', trozos[5].slice(5).filter((x, i) => i % 4 === 0), ['Bonilla Cascado, Manuel', 'Sinlistado Pérez, Aitor']);
const encGen = textos(await entrada(grupo, nuevos[0], 'word/header1.xml'));
const centro = await pagina.evaluate(async () => (await Plantillas.cargar(App.E.gestor)).centro || '');
await comprobar('3. el encabezado lleva el título y el nombre del centro, ya rellenado', [encGen[0], encGen[1] === centro && centro.length > 0, encGen[1].indexOf('{{')], [NOMBRE, true, -1]);
await comprobar('3. no queda ninguna marca ni «falta» en el cuerpo', [xml.indexOf('{{'), xml.indexOf('falta')], [-1, -1]);

/* ================= 4. UNA PLANTILLA CON «UNIDAD» Y «Nº ESCOLAR» ================= */
console.log('--- 4. columnas con datos ---');
await pagina.evaluate(async () => {
  const origen = ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Relación del grupo para firmar')[0];
  const carpeta = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
  const bytes = new Uint8Array(await (await (await carpeta.getFileHandle(origen.fichero)).getFile()).arrayBuffer());
  /* El mismo Word con otras columnas en el hueco. */
  const r = await Docx.ponerBloque(bytes, 'TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Sí | No | Firma', () => '<w:p><w:r><w:t xml:space="preserve">{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Nº escolar | Unidad | Firma}}</w:t></w:r></w:p>');
  await Carpetas.escribirBytes(carpeta, 'relacion-con-datos.docx', r.bytes, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  await Plantillas.guardar(App.E.gestor, (d) => { d.documentos.push({ id: 'pd-relacion-datos', nombre: 'Relación con datos', tipo: '', categoria: '', fichero: 'relacion-con-datos.docx', tipoDocumento: 'RELACION', texto: 'con datos' }); return d; });
  Plantillas.olvidar();
});
const antes2 = await docx(grupo);
await abrir(grupo);
await generarOtra('Relación con datos');
await pagina.waitForFunction(async ([a, n]) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).filter((f) => /\.docx$/i.test(f.nombre)).length > n, [grupo, antes2.length], { timeout: 30000 });
await pagina.waitForTimeout(800);
const nuevos2 = (await docx(grupo)).filter((n) => antes2.indexOf(n) === -1);
const xml2 = await entrada(grupo, nuevos2[0], 'word/document.xml');
const t2 = xml2.split(/<w:keepNext\/>/).slice(1).map((t) => textos(t));
await comprobar('4. «Nº escolar» y «Unidad» salen rellenos (3º A)', t2[4], ['3º A', 'Apellidos y nombre', 'Nº escolar', 'Unidad', 'Firma', 'Ibarra Nieto, Sara', '2100010', '3º A', '']);
await comprobar('4. «Sin unidad»: la columna «Unidad» sale vacía', t2[5].slice(5).filter((x, i) => i % 4 === 2), ['', '']);

/* ================= 5. FUERA DE UN ASUNTO DE GRUPO ================= */
console.log('--- 5. fuera de un asunto de grupo ---');
const suelto = await pagina.evaluate(() => App.E.listaAbiertos.filter((a) => !AsuntoDeGrupo.esGrupo(a) && a.ficha && a.ficha.categoria === 'ALUMNADO')[0].nombre);
await abrir(suelto);
const antes3 = await docx(suelto);
await generarOtra('Relación del grupo');
await pagina.waitForFunction(async ([a, n]) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(a))).filter((f) => /\.docx$/i.test(f.nombre)).length > n, [suelto, antes3.length], { timeout: 30000 });
await pagina.waitForTimeout(800);
const nuevos3 = (await docx(suelto)).filter((n) => antes3.indexOf(n) === -1);
const xml3 = await entrada(suelto, nuevos3[0], 'word/document.xml');
await comprobar('5. sale en amarillo «[falta: Personas del grupo]», sin tabla', [xml3.indexOf('[falta: Personas del grupo]') !== -1, /<w:highlight w:val="yellow"\/>/.test(xml3), xml3.indexOf('<w:tbl>')], [true, true, -1]);

/* ================= 6. NO SE OFRECE POR PERSONA ================= */
console.log('--- 6. por persona ---');
await pagina.evaluate(async () => {
  const origen = ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Relación del grupo para firmar')[0];
  await Plantillas.guardar(App.E.gestor, (d) => { d.documentos.push(Object.assign({}, origen, { id: 'pd-relacion-del-tipo', nombre: 'Relación del tipo', tipo: 'CERTIFICADO DE NOTAS', categoria: 'ALUMNADO' })); return d; });
  Plantillas.olvidar();
});
const dosB = await clave('GRUPO 2ºB$');
await abrir(dosB);
await pagina.evaluate(() => FichaTarjetas.abrir('relacionados'));
await pagina.waitForSelector('.pg-tabla');
await pagina.waitForTimeout(1500);
await comprobar('6. (las dos cuelgan del tipo del grupo)', pagina.evaluate(async () => Plantillas.documentosDeTipo(await Plantillas.cargar(App.E.gestor), 'ALUMNADO', 'CERTIFICADO DE NOTAS').map((p) => p.nombre).sort()), ['Certificado de notas', 'Relación del tipo']);
await pagina.click('.pg-generar');
await pagina.waitForSelector('.pg-menu button');
await comprobar('6. «Generar para todos ▾» ofrece la que no lleva el campo y no la que sí', pagina.locator('.pg-menu button').allTextContents(), ['Certificado de notas']);
await pagina.keyboard.press('Escape');
await comprobar('6. fuera de un asunto de grupo la lista queda tal cual', pagina.evaluate(async (s) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === s)[0];
  const lista = [{ id: 'x', fichero: 'relacion-del-grupo-para-firmar.docx' }];
  return (await RelacionGrupo.sinLasDelGrupo(lista, a)) === lista;
}, suelto), true);
await comprobar('6. la mesa del hito: sin «… para cada relacionado» en la del campo, con él en la otra', pagina.evaluate(async (g) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === g)[0];
  const ds = (await Plantillas.cargar(App.E.gestor)).documentos;
  const con = ds.filter((d) => d.id === 'pd-relacion-del-tipo')[0], sin = ds.filter((d) => d.nombre === 'Certificado de notas')[0];
  const caja = document.createElement('div');
  caja.innerHTML = [con, sin].map((p) => '<div class="mesa-plantilla" data-id="' + p.id + '"><button class="mesa-plantilla-cada">para cada</button></div>').join('');
  await RelacionGrupo.alPintarMesa(caja, a, [con, sin]);
  return [caja.querySelectorAll('[data-id="pd-relacion-del-tipo"] .mesa-plantilla-cada').length, caja.querySelectorAll('[data-id="' + sin.id + '"] .mesa-plantilla-cada').length,
    GenerarParaRelacionados.botonHTML(a, con) === '', GenerarParaRelacionados.botonHTML(a, sin) !== ''];
}, dosB), [0, 1, true, true]);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
