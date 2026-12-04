/* Fila 810: factura repetida en la bandeja. Montaje copiado de pruebas/bandeja-adjuntos.mjs.
   (Aquel, en su origen:) Prueba en navegador de verdad de leer por dentro los adjuntos PDF de
   un correo de la bandeja (18-sep-2026, fila 49,
   docs/ADJUNTOS-DE-CORREO-POR-DENTRO.md).

   Manda el correo: el PDF solo rellena el tercero o el tipo cuando el
   correo no los adivina, y aporta el registro/la fecha del propio
   documento, que el correo nunca trae. Si el correo ya encontró algo,
   el PDF no lo pisa, aunque traiga un dato distinto.

   Reutiliza el disco de mentira de pruebas/navegador.mjs, el montaje
   de la bandeja de mentira de pruebas/correos.mjs, y el PDF de mentira
   de pruebas/dar-de-alta-desde-documento.mjs (copiado aquí para no
   atar los ficheros de prueba entre sí, mismo criterio que usa ese
   fichero con pruebas/registro.mjs). */
import { chromium } from 'playwright';
import fs from 'fs';

function pdfConTexto(texto) {
  const escapado = String(texto).replace(/([()\\])/g, '\\$1');
  const stream = 'BT /F1 8 Tf 20 750 Td (' + escapado + ') Tj ET';
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] ' +
      '/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  for (let i = 0; i < objetos.length; i++) {
    offsets.push(pdf.length);
    pdf += (i + 1) + ' 0 obj\n' + objetos[i] + '\nendobj\n';
  }
  const inicioXref = pdf.length;
  let xref = 'xref\n0 ' + (objetos.length + 1) + '\n0000000000 65535 f \n';
  for (const off of offsets) xref += String(off).padStart(10, '0') + ' 00000 n \n';
  pdf += xref;
  pdf += 'trailer\n<< /Size ' + (objetos.length + 1) + ' /Root 1 0 R >>\n' +
         'startxref\n' + inicioXref + '\n%%EOF';
  return pdf;
}

const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1600, height: 950 } });
const errores = [];
pagina.on('console', m => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript(preparacion);
await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const ANA_DNI = '12345678Z';
const BEA_DNI = '87654321X';
const BEA_CORREO = 'tutora-bea@example.com';

await pagina.click('#btn-abiertos');
await pagina.click('#btn-archivo');
await pagina.fill('#campo-usuario', 'Francisco');
await pagina.waitForSelector('#btn-entrar:not([disabled])');

await pagina.evaluate(async ([anaDni, beaDni, beaCorreo]) => {
  const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR', { create: true });
  g._hijos.set('tipos.json', window.__disco.fich('tipos.json', JSON.stringify([
    { tipo: 'BAJA MEDICA', categoria: 'PERSONAL', palabrasClave: ['reposo', 'facultativo'] },
    { tipo: 'SOLICITUD', categoria: 'ALUMNADO', palabrasClave: ['plaza'] }
  ])));
  const d = await g.getDirectoryHandle('datos', { create: true });
  const csv = [
    'Alumno/a;Nº Id. Escolar;Curso;Unidad;Año de la matrícula;Estado Matrícula;Fecha de nacimiento;DNI/Pasaporte;Email tutor 1',
    'Con Dni, Ana;1000001;3º de E.S.O.;3º A;2026;Matriculada;10/05/2010;' + anaDni + ';',
    'Reconocida, Bea;1000002;3º de E.S.O.;3º A;2026;Matriculada;10/05/2010;' + beaDni + ';' + beaCorreo
  ].join('\r\n') + '\r\n';
  d._hijos.set('RegAlum.csv', window.__disco.fich('RegAlum.csv', csv));
}, [ANA_DNI, BEA_DNI, BEA_CORREO]);

await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');

/* La bandeja de correos: una carpeta de mentira, como en pruebas/correos.mjs */
await pagina.evaluate(async () => {
  window.__bandeja = await window.__disco.archivo.getDirectoryHandle('GESTOR-BANDEJA', { create: true });
  const antes = window.showDirectoryPicker;
  window.showDirectoryPicker = async function (opciones) {
    if (opciones && opciones.id === 'gestor-bandeja') return window.__bandeja;
    return antes(opciones);
  };
});

function correoDeMentira(id, cambios) {
  return Object.assign({
    id: id,
    asunto: 'Un correo cualquiera',
    fecha: '2026-09-18T09:00:00.000Z',
    fechaUltimo: '2026-09-18T09:00:00.000Z',
    mensajes: 1,
    de: { nombre: 'Alguien', correo: id + '@fuera.es' },
    correos: [id + '@fuera.es'],
    adjuntos: []
  }, cambios || {});
}

async function dejarElCorreo(datos) {
  await pagina.evaluate((d) => {
    const b = window.__bandeja;
    b._hijos.set(d.id + '.json', window.__disco.fich(d.id + '.json', JSON.stringify(d)));
    (d.adjuntos || []).forEach(a => {
      const contenido = (d.__pdf && d.__pdf[a]) || 'un adjunto cualquiera';
      const tipo = /\.pdf$/i.test(a) ? 'application/pdf' : 'image/jpeg';
      b._hijos.set(a, window.__disco.fich(a, contenido, tipo));
    });
  }, datos);
}

/* Señalar la carpeta una vez, por Ajustes (igual que pruebas/correos.mjs):
   solo así window.Bandeja se queda con ella señalada de verdad, y no
   solo con window.__bandeja puesta a mano. */
async function senalarLaBandeja() {
  await pagina.evaluate(() => App.ir('ajustes'));
  await pagina.evaluate(() => App.cambiarPestanaAjustes('ordenador'));
  await pagina.waitForSelector('#bloque-bandeja');
  await pagina.evaluate(() => { document.getElementById('bloque-bandeja').open = true; });
  await pagina.click('#botones-bandeja .boton');
  await pagina.waitForTimeout(600);
}

/* La bandeja solo mira cada 90s: forzar una mirada nueva y entrar en
   "Por clasificar" con la barra desplegada (fila 27, 17-sep-2026). */
async function mirarLaBandeja() {
  await pagina.evaluate(() => window.Bandeja.mirarDeNuevo());
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.click('.panel[data-vista="clasificar"]');
  await pagina.waitForTimeout(200);
  const boton = pagina.locator('#btn-correos-sin-clasificar');
  if ((await boton.getAttribute('aria-expanded')) !== 'true') await boton.click();
  await pagina.waitForTimeout(900);
}

await senalarLaBandeja();
/* La primera vez hace falta cargar pdf.js: se espera a que la línea deje de decir «Leyendo…». */
async function esperarLinea(id) {
  await pagina.waitForFunction((id) => {
    const el = document.querySelector('#bandeja-correos [data-adjuntos-de="' + id + '"]');
    return !el || el.textContent !== 'Leyendo los documentos…';
  }, id, { timeout: 15000 });
}

/* Fila 810 (docs/810-FACTURA-REPETIDA.md): un correo con una factura adjunta que ya tenemos lleva la línea roja de factura repetida. */
console.log('--- fila 810: la bandeja avisa de una factura repetida ---');
await pagina.evaluate(async () => {
  await App.guardarRegistroFresco(async (registro) => {
    registro.asuntos['260912 FACTURA 26-27 Papelería Sur, S.L. B11223344'] = {
      estado: 'abierto', tipo: 'FACTURA', categoria: 'EMPRESAS', tercero: 'Papelería Sur, S.L. B11223344', numero: 'A26-0412',
      documentos: { 'D26-00001': { tipo: 'FACTURA', fecha: '2026-11-12', factura: { num: 'F-118', fecha: '2026-11-12', nif: 'B11223344' } } }
    };
  });
});
const TEXTO = (fecha) => 'Papeleria Sur, S.L. NIF B11223344 Factura num. F-118 Fecha factura: ' + fecha;
await dejarElCorreo(correoDeMentira('correoA', { adjuntos: ['correoA - factura.pdf'], __pdf: { 'correoA - factura.pdf': pdfConTexto(TEXTO('20/11/2026')) } }));
await dejarElCorreo(correoDeMentira('correoB', { adjuntos: ['correoB - factura.pdf'], __pdf: { 'correoB - factura.pdf': pdfConTexto(TEXTO('20/11/2025')) } }));
await dejarElCorreo(correoDeMentira('correoC', { adjuntos: ['correoC - factura.pdf'], __pdf: { 'correoC - factura.pdf': pdfConTexto('Papeleria Sur, S.L. NIF B11223344 Factura num. F-777 Fecha factura: 20/11/2026') } }));
await mirarLaBandeja();
await esperarLinea('correoA'); await esperarLinea('correoB'); await esperarLinea('correoC');
const linea = (id) => pagina.locator('#bandeja-correos [data-adjuntos-de="' + id + '"]');
await comprobar('810a. la misma factura de este año: línea roja con el asunto',
  linea('correoA').locator('.factura-repetida').innerText().then(t => t.replace(/\s+/g, ' ').trim()), 'Factura repetida: la F-118 de Papelería Sur, S.L. ya está en A26-0412 (12-nov-2026)');
await comprobar('810b. el mismo número de otro año: sin aviso', linea('correoB').locator('.factura-repetida').count(), 0);
await comprobar('810c. otro número: sin aviso', linea('correoC').locator('.factura-repetida').count(), 0);
await comprobar('810d. el número del asunto es un botón', linea('correoA').locator('button.factura-repetida-asunto').count(), 1);

await comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
