/* Fila 840 (docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md): «Datos del asunto» en la pantalla de un tipo y en la ficha de un asunto.
   Chromium real con los datos de la copia de pruebas (?demo=1&auto=1); pantalla aprobada docs/pantallas/822.html.

   A. Ajustes › tipo FACTURA: el bloque «Datos del asunto» con sus dos tablas; ya no hay «Campos» ni «Datos de siempre»; nada de «Obligatorio».
   B. «+ Añadir dato» abre la ventana de elegir; añadir uno que ya está da el aviso ámbar; la ✕ lo quita con el aviso verde.
   C. La casilla «Pedir al crear el asunto» se guarda sola, y «Nuevo asunto» pide el dato marcado y deja dejarlo vacío.
   D. La ficha de un asunto de FACTURA: el dato vacío sale en amarillo con su casilla; al escribirlo se guarda, avisa y queda en el registro.
   E. Un «solo aquí» vacío sale en amarillo y conserva su ⋮; en un asunto del archivo no sale casilla.
   F. «Faltan datos» ya no tiene «Pedirlo antes». */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
async function comprobarQue(titulo, promesa) {
  const real = await promesa;
  if (!real) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await navegador.newPage({ viewport: { width: 1500, height: 1100 } });
const errores = [];
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-ajustes-plegado', JSON.stringify({ 'tipo:campos': true })); } catch (e) {}");
await p.goto(DIRECCION);
await p.waitForSelector('.pestana[data-pantalla="ajustes"]', { timeout: 30000 });
await p.waitForFunction(() => window.App && App.E && App.E.campos && App.E.tipos && App.E.tipos.length && window.AjustesTipoDatos, null, { timeout: 30000 });
/* La demostración de la fila 859 (js/demo/datos-cambiar-campos.js) pone «Kilómetros reconocidos» y «AITE - Kms reconocidos» en FACTURA y en sus plantillas. */
await p.waitForFunction(() => App.E.registro && (App.E.campos.porTipo.FACTURA || []).some((c) => c.id === 'p-aite-kms'), null, { timeout: 40000 });

const abrirTipo = async (nombre) => {
  await p.evaluate((n) => App.abrirTipoDeAsunto(App.E.tipos.filter((x) => x.tipo === n)[0]), nombre);
  await p.waitForSelector('#pantalla-tipo-asunto:not(.oculto)');
  await p.waitForSelector('#dt-mano');
  await p.waitForFunction(() => !!document.querySelector('#dt-plantillas') && !!document.querySelector('#dt-mano'));
};
const avisos = () => p.evaluate(() => Array.from(document.querySelectorAll('#mensajes .mensaje')).map((m) => m.textContent.replace(/\s+/g, ' ').trim()));
const hayAviso = (texto) => p.waitForFunction((t) => Array.from(document.querySelectorAll('#mensajes .mensaje')).some((m) => m.textContent.indexOf(t) !== -1), texto, { timeout: 10000 }).then(() => true, () => false);
const filasMano = () => p.evaluate(() => Array.from(document.querySelectorAll('#dt-mano tbody tr[data-clave]')).map((f) => f.cells[0].textContent.trim()));
const filasPlantillas = () => p.evaluate(() => Array.from(document.querySelectorAll('#dt-plantillas tbody tr[data-clave]')).map((f) => f.cells[0].textContent.trim()));
const esperarFilaMano = (nombre, hay) => p.waitForFunction(([n, h]) => Array.from(document.querySelectorAll('#dt-mano tbody tr[data-clave]')).some((f) => f.cells[0].textContent.indexOf(n) !== -1) === h, [nombre, hay]);

await p.click('.pestana[data-pantalla="ajustes"]');
await p.click('[data-ajustes-pestana="dia"]');
await abrirTipo('FACTURA');

console.log('--- A. el bloque «Datos del asunto» ---');
await comprobar('A. los títulos de las secciones: «Datos del asunto» en lugar de «Campos»',
  p.evaluate(() => Array.from(document.querySelectorAll('#tipo-asunto-cuerpo .tipo-asunto-seccion > summary .bloque-titulo')).map((t) => t.textContent.trim()).filter((t) => /Datos del asunto|^Campos$/.test(t))),
  ['Datos del asunto']);
await comprobar('A. dos tablas, con sus títulos',
  p.evaluate(() => Array.from(document.querySelectorAll('#pantalla-tipo-asunto .dt-titulo')).map((t) => t.textContent.trim())),
  ['Los que usan sus plantillas', 'Añadidos a mano']);
await comprobar('A. sin «Datos de siempre» ni «Obligatorio»',
  p.evaluate(() => { const t = document.getElementById('pantalla-tipo-asunto').textContent; return [t.indexOf('Datos de siempre') !== -1, t.indexOf('Obligatorio') !== -1]; }), [false, false]);
await comprobar('A. el botón «+ Añadir dato» y la nota del pie',
  p.evaluate(() => [document.getElementById('dt-anadir').textContent, document.querySelector('#pantalla-tipo-asunto details[data-seccion="campos"] .nota').textContent.indexOf('viene solo') !== -1]), ['+ Añadir dato', true]);
await comprobar('A. «Los que usan sus plantillas» trae los datos del correo y del Word (sin repetir)',
  filasPlantillas().then((f) => ['Kilómetros reconocidos', 'AITE - Kms reconocidos', 'Tipo de ayuda'].map((n) => f.indexOf(n) !== -1)), [true, true, true]);
await comprobar('A. «Añadidos a mano» trae el resto de lo que ya tenía el tipo (la migración no pierde nada)',
  filasMano().then((f) => [f.indexOf('Importe de la factura') !== -1, f.indexOf('Kilómetros reconocidos') === -1]), [true, true]);

console.log('--- B. + Añadir dato, repetido y ✕ ---');
const antes = (await filasMano()).length;
await p.click('#dt-anadir');
await p.waitForSelector('.capa-campos .campos-grupo');
await p.fill('#ce-buscar', 'Actividades desde');
await p.locator('.campos-fila-campo', { hasText: 'Actividades desde' }).last().click();
await esperarFilaMano('Actividades desde', true);
await comprobar('B. aviso verde al añadir', hayAviso('«Actividades desde» añadido a FACTURA.'), true);
await comprobar('B. una fila más en «Añadidos a mano»', filasMano().then((f) => f.length), antes + 1);
await comprobar('B. queda en campos.json (con su marca de «a mano»)',
  p.evaluate(async () => ((await Carpetas.leerJson(App.E.gestor, 'campos.json')).porTipo.FACTURA || []).some((c) => c.id === 'p-importe-factura' && c.aMano === true)), true);
await p.click('#dt-anadir');
await p.waitForSelector('.capa-campos .campos-grupo');
await p.fill('#ce-buscar', 'Actividades desde');
await p.locator('.campos-fila-campo', { hasText: 'Actividades desde' }).last().click();
await comprobar('B. el repetido da el aviso ámbar y no se repite', hayAviso('Ese dato ya está en el tipo.'), true);
await comprobar('B. sigue la misma cuenta', filasMano().then((f) => f.length), antes + 1);

console.log('--- C. «Pedir al crear el asunto» ---');
const casilla = p.locator('#dt-mano tbody tr', { hasText: 'Actividades desde' }).locator('.dt-pide');
await comprobar('C. recién añadido, sin pedir', casilla.isChecked(), false);
await casilla.check();
await comprobar('C. aviso verde al marcarla', hayAviso('Se pedirá «Actividades desde» al crear un asunto de FACTURA.'), true);
await comprobar('C. se guarda sola en campos.json (sin «sinPedirAlCrear»)',
  p.evaluate(async () => !((await Carpetas.leerJson(App.E.gestor, 'campos.json')).porTipo.FACTURA || []).filter((c) => c.id === 'p-act-desde')[0].sinPedirAlCrear), true);
await p.click('.pestana[data-pantalla="nuevo"]');
await p.click('.categoria-boton[data-categoria="EMPRESAS"]');
{
  const boton = p.getByRole('button', { name: 'FACTURA', exact: true });
  if (!(await boton.isVisible())) {
    const ver = p.locator('#btn-ver-tipos');
    if (await ver.isVisible() && /^Ver todos/.test((await ver.textContent()).trim())) await ver.click();
  }
  await boton.click();
}
await p.fill('#buscar-tercero', 'Suministros');
await p.waitForSelector('#resultados-tercero .resultado');
await p.click('#resultados-tercero .resultado');
await p.waitForSelector('#bloque-campos:not(.oculto)');
await comprobar('C. «Nuevo asunto» pide el dato marcado, sin asterisco y vacío (se puede dejar así)',
  p.evaluate(() => { const f = Array.from(document.querySelectorAll('#campos-lista-nuevo .campo-fila')).filter((x) => x.textContent.indexOf('Actividades desde') !== -1)[0];
    return f ? [f.querySelector('.etiqueta').textContent.trim(), f.querySelector('input,select').value] : null; }), ['Actividades desde', '']);
await p.click('.pestana[data-pantalla="ajustes"]');
await abrirTipo('FACTURA');

console.log('--- B2. la ✕ ---');
await p.locator('#dt-mano tbody tr', { hasText: 'Actividades desde' }).locator('.dt-quitar').click();
await esperarFilaMano('Actividades desde', false);
await comprobar('B. aviso verde al quitar', hayAviso('Quitado del tipo. Los asuntos que ya lo tienen lo conservan.'), true);
await comprobar('B. ya no está en campos.json',
  p.evaluate(async () => ((await Carpetas.leerJson(App.E.gestor, 'campos.json')).porTipo.FACTURA || []).some((c) => c.id === 'p-act-desde')), false);
await comprobarQue('B. quedó la copia de antes del primer cambio',
  p.evaluate(async () => !!(await Carpetas.leerJson(App.E.gestor, DatosDelTipoGuardar.COPIA))));

console.log('--- B3. un campo nuevo en una plantilla de Word sale al volver al tipo, sin recargar ---');
const resumenCampos = () => p.evaluate(() => document.querySelector('#pantalla-tipo-asunto details[data-seccion="campos"] > summary').textContent.replace(/\s+/g, ' '));
const cuentaTablas = () => p.evaluate(() => document.querySelectorAll('#dt-plantillas tbody tr[data-clave], #dt-mano tbody tr[data-clave]').length);
await p.evaluate(() => document.querySelectorAll('#pantalla-tipo-asunto details').forEach((d) => { d.open = true; }));
await comprobar('B3. antes, «Actividades desde» no está en «Los que usan sus plantillas»', filasPlantillas().then((f) => f.indexOf('Actividades desde') !== -1), false);
await comprobar('B3. la etiqueta cuenta las filas de las dos tablas', Promise.all([resumenCampos(), cuentaTablas()]).then(([r, n]) => r.indexOf(n + ' campos') !== -1), true);
await p.locator('#pantalla-tipo-asunto .tarjeta-tipo', { hasText: 'Informe de kilómetros' }).getByRole('button', { name: 'Retocar' }).click();
const DOC = '#retocar-plantilla .cep-doc .cep-hoja-interior';
await p.waitForSelector(DOC + ' p', { timeout: 20000 });
const xy = await p.evaluate((d) => {
  const w = document.createTreeWalker(document.querySelector(d), NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const i = n.nodeValue.indexOf('INFORME DE');
    if (i !== -1) { n.parentElement.scrollIntoView({ block: 'center' }); const r = document.createRange(); r.setStart(n, i + 7); r.setEnd(n, i + 7); const c = r.getClientRects()[0] || r.getBoundingClientRect(); return { x: c.left, y: c.top + c.height / 2 }; }
  }
  return null;
}, DOC);
await p.mouse.click(xy.x, xy.y);
await p.locator('.cep-menu-sel button', { hasText: 'Poner un campo aquí…' }).click();
await p.waitForSelector('#ce-buscar');
await p.fill('#ce-buscar', 'Actividades desde');
await p.locator('.campos-fila-campo', { hasText: 'Actividades desde' }).last().click();
await p.waitForFunction(() => !document.querySelector('#cer-guardar').disabled, null, { timeout: 15000 });
await p.click('#cer-guardar');
await p.waitForSelector('#retocar-plantilla', { state: 'detached', timeout: 20000 });
await comprobar('B3. al volver, sin hacer nada más, «Actividades desde» sale en «Los que usan sus plantillas»',
  p.waitForFunction(() => Array.from(document.querySelectorAll('#dt-plantillas tbody tr[data-clave]')).some((f) => f.cells[0].textContent.indexOf('Actividades desde') !== -1), null, { timeout: 15000 }).then(() => true, () => false), true);
await comprobar('B3. y la etiqueta «N campos» sigue contando las dos tablas',
  p.waitForFunction(() => { const n = document.querySelectorAll('#dt-plantillas tbody tr[data-clave], #dt-mano tbody tr[data-clave]').length; return document.querySelector('#pantalla-tipo-asunto details[data-seccion="campos"] > summary').textContent.indexOf(n + ' campos') !== -1; }, null, { timeout: 10000 }).then(() => true, () => false), true);

console.log('--- D. un asunto de FACTURA ---');
const nombreAsunto = await p.evaluate(() => Object.keys(App.E.registro.asuntos).sort().filter((k) => App.E.registro.asuntos[k].tipo === 'FACTURA' && App.E.registro.asuntos[k].estado !== 'archivado')
  .filter((k) => { const c = App.E.registro.asuntos[k].campos; return !c || Array.isArray(c) || !c['propio:p-aite-kms']; })[0]);
await comprobarQue('D. hay un asunto FACTURA abierto sin «AITE - Kms reconocidos»', !!nombreAsunto);
await p.evaluate(async (n) => { await App.ir('abiertos'); await App.abrirFicha(App.E.listaAbiertos.filter((x) => x.nombre === n)[0]); }, nombreAsunto);
await p.waitForSelector('#pantalla-asunto:not(.oculto)');
await p.locator('#ficha-plegables .plegable-cab', { hasText: 'Datos' }).first().click();
await p.waitForSelector('#ficha-datos-tramite .ficha-dato-falta');
const falta = p.locator('#ficha-datos-tramite .ficha-dato-falta', { hasText: 'AITE - Kms reconocidos' });
await comprobar('D. «AITE - Kms reconocidos» sale en amarillo, con su casilla «Falta: escríbelo aquí»',
  p.evaluate(() => { const f = Array.from(document.querySelectorAll('#ficha-datos-tramite .ficha-dato-falta')).filter((x) => x.textContent.indexOf('AITE - Kms reconocidos') !== -1)[0];
    return f ? [f.querySelectorAll('.adf-control').length, f.querySelector('.adf-control').placeholder] : null; }), [1, 'Falta: escríbelo aquí']);
await falta.locator('.adf-control').fill('60');
await falta.locator('.adf-control').press('Enter');
await comprobar('D. aviso verde «Guardado en el asunto.»', hayAviso('Guardado en el asunto.'), true);
await comprobar('D. el valor queda en el asunto',
  p.evaluate((n) => { const c = App.E.registro.asuntos[n].campos; return (c['propio:p-aite-kms'] || {}).valor; }, nombreAsunto), '60');
await comprobar('D. el registro del asunto lo apunta',
  p.evaluate(async (n) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === n)[0]; const notas = await Notas.frescas(a); return JSON.stringify(notas).indexOf('AITE - Kms reconocidos: 60') !== -1; }, nombreAsunto), true);
await comprobar('D. al repintar ya no sale como falta',
  p.waitForFunction(() => !Array.from(document.querySelectorAll('#ficha-datos-tramite .ficha-dato-falta')).some((x) => x.textContent.indexOf('AITE - Kms reconocidos') !== -1)).then(() => true, () => false), true);

console.log('--- E. solo aquí y archivo ---');
await p.evaluate(async (n) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === n)[0];
  await CampoColocar.colocar(a, { origen: 'propio', id: 'p-act-hasta' }, 'crear', 'aqui');
}, nombreAsunto);
await p.waitForSelector('#ficha-datos-tramite .ficha-dato-falta.ficha-dato-aqui');
await comprobar('E. un «solo aquí» vacío sale en amarillo, con su ⋮ y su casilla',
  p.evaluate(() => { const f = document.querySelector('#ficha-datos-tramite .ficha-dato-falta.ficha-dato-aqui');
    return [f.querySelectorAll('.campo-aqui-menu').length, f.querySelectorAll('.adf-control').length, f.textContent.indexOf('solo aquí') !== -1]; }), [1, 1, true]);

await comprobar('E. en un asunto del archivo o en solo consulta no sale casilla',
  p.evaluate(() => {
    const N = window.FichaNucleo, antes = N.modoActual, cfg = { origen: 'propio', id: 'p-act-hasta' };
    try {
      N.modoActual = 'abierto'; const abierto = !!AsuntoDatosFilas.paraRellenar(cfg, 'fecha');
      N.modoActual = 'archivo'; const archivo = !!AsuntoDatosFilas.paraRellenar(cfg, 'fecha');
      return [abierto, archivo];
    } finally { N.modoActual = antes; }
  }), [true, false]);

console.log('--- F. «Faltan datos» ---');
await comprobar('F. la ventana «Faltan datos» ya no ofrece «Pedirlo antes»',
  p.evaluate(() => {
    const a = App.E.listaAbiertos[0];
    const d = [{ nombre: 'Falta uno', valor: '', falta: true, info: { clase: 'texto' } }];
    const caja = document.createElement('div');
    caja.innerHTML = DatosDelAsuntoVista.html(a, d, { titulo: 'Plantilla «P»' });
    return [caja.querySelectorAll('.dap-antes-boton').length, caja.textContent.indexOf('Pedirlo antes') !== -1, caja.querySelectorAll('.dap-control').length];
  }), [0, false, 1]);

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
