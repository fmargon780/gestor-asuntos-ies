/* Fila 859 (docs/859-CAMBIAR-Y-UNIR-CAMPOS.md): «Cambiar» y «Unir con otro campo…» en Ajustes › El centro › Campos.
   Chromium real con los datos de la copia de pruebas (?demo=1&auto=1; js/demo/datos-cambiar-campos.js).

   A. Un campo de la app no tiene «Cambiar» ni «Unir»; uno del centro, sí.
   B. Cambiar el nombre: dice «Se cambiará en N plantillas» antes de guardar; cambia en el correo y en el Word; el valor de los asuntos sigue; un nombre repetido no se guarda.
   C. Cambiar el texto de una opción: pasa a los asuntos y a las marcas {si:}; una opción elegida no se quita.
   D. Cambiar la clase: la lista de valores que no encajan; esos valores salen en amarillo en el asunto.
   E. Un campo hecho a partir de otros abre su editor.
   F. Un Word que no se puede escribir: lo demás se cambia y sale el aviso ámbar con «Reintentar».
   G. Unir dos campos repetidos: el resumen, el valor que pasa, el que se apunta en el registro, las plantillas y los tipos. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
const errores = [];
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(DIRECCION);
await p.waitForSelector('.pestana[data-pantalla="ajustes"]', { timeout: 30000 });
await p.waitForFunction(() => window.App && App.E && App.E.campos && window.CamposCambiarPanel, null, { timeout: 30000 });
await p.waitForTimeout(3000);

/* Lo que hay en el almacén, mirado desde dentro. */
const valoresDe = (clave) => p.evaluate((k) => Object.keys(App.E.registro.asuntos).sort().map((n) => {
  const c = App.E.registro.asuntos[n].campos; const g = c && !Array.isArray(c) ? c[k] : null; return g ? [n.replace(/^\d{6}\s+/, ''), g.valor] : null;
}).filter(Boolean), clave);
const correo = () => p.evaluate(async () => { const a = await Plantillas.cargar(App.E.gestor); const x = a.lista.find((l) => l.id === 'pl-demo-kms'); return [x.asunto, x.texto]; });
const word = () => p.evaluate(async () => {
  const dir = await PlantillasDocumento._interno.carpetaDePlantillas();
  const b = await (await (await dir.getFileHandle('Informe de kilómetros.docx')).getFile()).arrayBuffer();
  const xml = await Docx.leerEntradaDeTexto(b, 'word/document.xml');
  return DatosDePlantilla.textoDeXml(xml);
});
const tipoPide = (id) => p.evaluate((i) => (App.E.campos.porTipo.FACTURA || []).some((e) => e.id === i), id);
const propio = (id) => p.evaluate((i) => { const c = App.E.campos.propios.find((x) => x.id === i); return c ? { nombre: c.nombre, clase: c.clase, valores: c.valores } : null; }, id);

await p.click('.pestana[data-pantalla="ajustes"]');
await p.waitForTimeout(1500);
await p.click('.pestana-ajustes[data-ajustes-pestana="centro"]');
await p.evaluate(() => { document.getElementById('bloque-lista-campos').open = true; });
await p.waitForSelector('#lista-campos-cuerpo tbody tr[data-id]', { timeout: 20000 });
async function elegir(nombre, id) {
  await p.fill('#cl-buscar', nombre);
  await p.waitForFunction((n) => { const f = document.querySelectorAll('#lista-campos-cuerpo tbody tr[data-id]'); return f.length > 0 && [...f].every((r) => r.textContent.toLowerCase().indexOf(n.toLowerCase()) !== -1); }, nombre);
  await p.click('#lista-campos-cuerpo tbody tr[data-id="' + id + '"]');
  await p.waitForFunction((n) => { const h = document.querySelector('#cl-detalle h3'); return !!h && h.textContent.indexOf(n) !== -1 && !!document.getElementById('cl-que') && (!!document.getElementById('cl-cambiar') || !!document.getElementById('ce-solo-lectura')); }, nombre);
}
async function cambiar(nombre, id) { await elegir(nombre, id); await p.click('#cl-cambiar'); await p.waitForSelector('#ced-nombre'); }
const dialogo = () => p.evaluate(() => document.getElementById('cuadro-cuerpo').innerText);
async function aceptar() { await p.click('#cuadro-aceptar'); }

console.log('--- A. quién tiene los botones ---');
await p.fill('#cl-buscar', 'Fecha de hoy');
await p.waitForFunction(() => { const f = document.querySelectorAll('#lista-campos-cuerpo tbody tr[data-id]'); return f.length > 0 && [...f].every((r) => /fecha de hoy/i.test(r.textContent)); });
await p.click('#lista-campos-cuerpo tbody tr[data-id]');
await p.waitForSelector('#cl-que');
await comprobar('A. un campo de la app: ni «Cambiar» ni «Unir»', p.evaluate(() => [!!document.getElementById('cl-cambiar'), !!document.getElementById('cl-unir'), !!document.getElementById('ce-solo-lectura')]), [false, false, true]);
await elegir('Kilómetros reconocidos', 'p:p-kms');
await comprobar('A. un campo del centro: «Cambiar» y «Unir con otro campo…»', p.evaluate(() => [document.getElementById('cl-cambiar').textContent, document.getElementById('cl-unir').textContent]), ['Cambiar', 'Unir con otro campo…']);

console.log('--- B. cambiar el nombre ---');
const antesKms = await valoresDe('propio:p-kms');
await comprobar('B. antes: hay valor en dos asuntos', antesKms.length, 2);
await p.click('#cl-cambiar');
await p.waitForSelector('#ced-nombre');
await p.fill('#ced-nombre', 'Kms reconocidos');
await p.click('#ced-guardar');
await p.waitForSelector('#cc-se-cambiara');
await comprobar('B. el diálogo dice en cuántas plantillas cambia', p.evaluate(() => document.getElementById('cc-se-cambiara').textContent), 'Se cambiará en 2 plantillas');
await comprobar('B. y las lista', dialogo().then((t) => [/Aviso de kilómetros reconocidos/.test(t), /Informe de kilómetros/.test(t)]), [true, true]);
await comprobar('B. sin aceptar, nada ha cambiado', correo().then((c) => c[0]), 'Kilómetros reconocidos: {campo:Kilómetros reconocidos}');
await aceptar();
await p.waitForFunction(() => !!App.E.campos.propios.find((c) => c.id === 'p-kms' && c.nombre === 'Kms reconocidos'));
await p.waitForFunction((t) => document.getElementById('mensajes').textContent.indexOf(t) !== -1, 'Campo «Kms reconocidos» cambiado.');
await comprobar('B. el correo lleva el nombre nuevo', correo(), ['Kilómetros reconocidos: {campo:Kms reconocidos}',
  'Se le reconocen {campo:Kms reconocidos} kilómetros ({campo:AITE - Kms reconocidos} según el AITE).\n\n{si:Tipo de ayuda=Beca} Al ser una beca, hace falta el justificante.']);
await comprobar('B. el Word lleva el nombre nuevo (y la marca partida del AITE sigue como estaba)', word().then((t) => [/\{campo:Kms reconocidos\}/.test(t), /\{campo:AITE - Kms reconocidos\}/.test(t)]), [true, true]);
await comprobar('B. el valor de los asuntos sigue en su sitio', valoresDe('propio:p-kms'), antesKms);
await comprobar('B. el tipo sigue pidiendo el campo', tipoPide('p-kms'), true);
await p.click('#cl-cambiar');
await p.waitForSelector('#ced-nombre');
await p.fill('#ced-nombre', 'aite - KMS reconocidos');
await p.click('#ced-guardar');
await comprobar('B. un nombre que ya existe no se guarda', p.evaluate(() => [document.getElementById('ced-error').textContent.length > 0, App.E.campos.propios.find((c) => c.id === 'p-kms').nombre]), [true, 'Kms reconocidos']);
await p.click('#ced-cancelar');
await p.waitForSelector('#cl-cambiar');

console.log('--- C. las opciones de una lista ---');
await cambiar('Tipo de ayuda', 'p:p-tipo-ayuda');
const filaBeca = p.locator('.ced-opcion[data-orig="Beca"] .ced-op-texto');
await filaBeca.fill('Beca general');
await p.click('#ced-guardar');
await p.waitForSelector('#cc-se-cambiara');
await comprobar('C. el diálogo cuenta las plantillas que usan la opción', p.evaluate(() => document.getElementById('cc-se-cambiara').textContent), 'Se cambiará en 2 plantillas');
await aceptar();
await p.waitForFunction(() => App.E.campos.propios.find((c) => c.id === 'p-tipo-ayuda').valores[0] === 'Beca general');
await p.waitForFunction((t) => document.getElementById('mensajes').textContent.indexOf(t) !== -1, 'Campo «Tipo de ayuda» cambiado.');
await comprobar('C. la lista lleva el texto nuevo', propio('p-tipo-ayuda'), { nombre: 'Tipo de ayuda', clase: 'lista', valores: ['Beca general', 'Traslado', 'Otros'] });
await comprobar('C. el asunto que la tenía elegida la sigue teniendo, con el texto nuevo', valoresDe('propio:p-tipo-ayuda').then((v) => v.map((x) => x[1])), ['Beca general']);
await comprobar('C. el {si:} del correo y del Word', Promise.all([correo().then((c) => /\{si:Tipo de ayuda=Beca general\}/.test(c[1])), word().then((t) => /\{si:Tipo de ayuda=Beca general\}/.test(t))]), [true, true]);
await p.click('#cl-cambiar');
await p.waitForSelector('#ced-nombre');
await p.click('.ced-opcion[data-orig="Beca general"] .ced-op-quitar');
await comprobar('C. una opción elegida no se quita: dice cuántos asuntos la tienen', p.evaluate(() => {
  const f = document.querySelector('.ced-opcion[data-orig="Beca general"]'); return [!!f, f.querySelector('.ced-op-aviso').textContent, !f.querySelector('.ced-op-aviso').classList.contains('oculto')]; }),
  [true, 'La tiene elegida 1 asunto: no se quita.', true]);
await p.click('.ced-opcion[data-orig="Otros"] .ced-op-quitar');
await comprobar('C. una opción que nadie tiene sí se quita', p.evaluate(() => document.querySelectorAll('.ced-opcion[data-orig="Otros"]').length), 0);
await p.click('#ced-anadir-opcion');
await p.evaluate(() => { const l = document.querySelectorAll('.ced-op-texto'); l[l.length - 1].value = 'traslado'; });
await p.click('#ced-guardar');
await comprobar('C. una opción repetida no se guarda', p.evaluate(() => document.getElementById('ced-error').textContent), 'La opción «traslado» está repetida.');
await p.click('#ced-guardar');
await p.click('#ced-cancelar');
await p.waitForSelector('#cl-cambiar');
await comprobar('C. cancelar no cambia nada', propio('p-tipo-ayuda').then((c) => c.valores), ['Beca general', 'Traslado', 'Otros']);

console.log('--- D. la clase, y lo que no encaja ---');
await cambiar('Día de la visita', 'p:p-dia-visita');
await p.selectOption('#ced-clase', 'fecha');
await p.click('#ced-guardar');
await p.waitForSelector('#cc-no-encajan');
await comprobar('D. el diálogo lista el valor que no es fecha', dialogo().then((t) => [/“mañana por la tarde” no es una fecha/.test(t), /amarillo/.test(t)]), [true, true]);
await aceptar();
await p.waitForFunction(() => App.E.campos.propios.find((c) => c.id === 'p-dia-visita').clase === 'fecha');
await comprobar('D. la clase cambia y el valor no se toca', Promise.all([propio('p-dia-visita').then((c) => c.clase), valoresDe('propio:p-dia-visita').then((v) => v.map((x) => x[1]))]), ['fecha', ['mañana por la tarde']]);
const asuntoAmarillo = (await valoresDe('propio:p-dia-visita'))[0][0];
await p.evaluate(() => App.ir('abiertos'));
await p.waitForTimeout(300);
await p.locator('.tarjeta-nombre, .nombre-pulsable', { hasText: new RegExp(asuntoAmarillo.replace(/^.*FACTURA /, '').replace(/[^\w ,.]/g, '.')) }).first().click();
await p.waitForSelector('#pantalla-asunto:not(.oculto)');
await p.waitForSelector('#ficha-campo-anadir', { state: 'attached' });
await p.waitForTimeout(400);
await comprobar('D. en «Campos de este asunto» el valor sale en amarillo', p.evaluate(() => {
  const f = [...document.querySelectorAll('.ficha-dato-ambar')].find((x) => /Día de la visita/.test(x.textContent)); return f ? /mañana por la tarde/.test(f.textContent) : null; }), true);
await p.evaluate(() => App.ir('ajustes'));
await p.waitForTimeout(500);
await p.click('.pestana-ajustes[data-ajustes-pestana="centro"]');

console.log('--- E. un campo hecho a partir de otros ---');
await elegir('Curso', 'c:curso');
await p.click('#cl-cambiar');
await p.waitForSelector('#ced-receta');
await comprobar('E. no pide clase ni opciones y ofrece cambiar cómo se calcula', p.evaluate(() => [!document.getElementById('ced-clase'), !!document.getElementById('ced-receta')]), [true, true]);
await p.click('#ced-receta');
await p.waitForSelector('#calc-nombre');
await comprobar('E. se abre el editor con el campo', p.evaluate(() => document.getElementById('calc-nombre').value), 'Curso');
await p.click('#calc-cancelar');
await p.waitForSelector('#cl-cambiar');

console.log('--- F. un Word que no se puede escribir ---');
await elegir('Tipo de ayuda', 'p:p-tipo-ayuda');
await p.click('#cl-cambiar');
await p.waitForSelector('#ced-nombre');
await p.evaluate(() => { window.__escribir = PlantillasDocumento._interno.guardarBlobEnCarpeta; PlantillasDocumento._interno.guardarBlobEnCarpeta = async () => { throw new Error('disco lleno'); }; });
await p.fill('#ced-nombre', 'Ayuda pedida');
await p.click('#ced-guardar');
await p.waitForSelector('#cc-se-cambiara');
await aceptar();
await p.waitForSelector('.mensaje.ambar .mensaje-boton');
await comprobar('F. el campo y el correo se cambian y el aviso ámbar trae «Reintentar»', Promise.all([propio('p-tipo-ayuda').then((c) => c.nombre), correo().then((c) => /\{si:Ayuda pedida=Beca general\}/.test(c[1])),
  p.evaluate(() => document.querySelector('.mensaje.ambar .mensaje-boton').textContent), word().then((t) => /\{si:Tipo de ayuda=Beca general\}/.test(t))]), ['Ayuda pedida', true, 'Reintentar', true]);
await p.evaluate(() => { PlantillasDocumento._interno.guardarBlobEnCarpeta = window.__escribir; });
await p.click('.mensaje.ambar .mensaje-boton');
await p.waitForFunction((t) => document.getElementById('mensajes').textContent.indexOf(t) !== -1, 'Plantillas de Word cambiadas.');
await comprobar('F. «Reintentar» escribe el Word', word().then((t) => /\{si:Ayuda pedida=Beca general\}/.test(t)), true);

console.log('--- G. unir dos campos repetidos ---');
await elegir('Kms reconocidos', 'p:p-kms');
await p.click('#cl-unir');
await p.waitForSelector('#cu-buscar');
await comprobar('G. el que se busca no es el propio campo', p.$$eval('.cu-candidato', (b) => b.some((x) => /^Kms reconocidos/.test(x.textContent))), false);
await p.fill('#cu-buscar', 'AITE');
await p.click('.cu-candidato');
await p.waitForSelector('#cu-los-dos');
await p.waitForFunction(() => !document.getElementById('cu-unir').disabled);
await comprobar('G. el resumen: plantillas, tipos, asuntos que pasan y asuntos con los dos', p.evaluate(() => [document.getElementById('cc-se-cambiara').textContent, document.getElementById('cu-tipos').textContent,
  document.getElementById('cu-asuntos').textContent, document.getElementById('cu-los-dos').textContent]), [
  'Se cambiará en 2 plantillas', 'Los tipos de asunto que pedían «AITE - Kms reconocidos» pasan a pedir «Kms reconocidos»: FACTURA.',
  'El valor de «AITE - Kms reconocidos» pasa a «Kms reconocidos» en 1 asunto.',
  'En 1 asunto estaban rellenos los dos: se queda el valor de «Kms reconocidos» y el de «AITE - Kms reconocidos» queda apuntado en el registro del asunto.']);
await p.click('#cu-unir');
await aceptar();
await p.waitForFunction(() => !App.E.campos.propios.find((c) => c.id === 'p-aite-kms'));
await p.waitForFunction((t) => document.getElementById('mensajes').textContent.indexOf(t) !== -1, 'Campos unidos');
const despues = await valoresDe('propio:p-kms');
await comprobar('G. el campo que desaparece ya no existe y los tipos no lo piden', Promise.all([propio('p-aite-kms'), tipoPide('p-aite-kms'), tipoPide('p-kms')]), [null, false, true]);
await comprobar('G. el valor pasa al que se queda (120, 80 y el que ya tenía, 45)', despues.map((x) => x[1]).sort(), ['120', '45', '80']);
await comprobar('G. los datos sueltos del que desaparece se quitan de los asuntos', valoresDe('propio:p-aite-kms'), []);
await comprobar('G. con los dos rellenos, el otro valor queda apuntado en el registro', p.evaluate(() => Object.keys(App.E.registro.asuntos).map((n) => (App.E.registro.asuntos[n].notas || []).filter((x) => x.auto && /Al unir los campos/.test(x.texto)).map((x) => x.texto)).flat()),
  ['Al unir los campos, «AITE - Kms reconocidos» tenía: 50']);
await comprobar('G. las plantillas: la marca del que desaparece ya no está y la del que se queda sí', Promise.all([
  correo().then((c) => [/\{campo:AITE/.test(c[1]), /\(\{campo:Kms reconocidos\} según el AITE\)/.test(c[1])]),
  word().then((t) => [/\{campo:AITE/.test(t), /\{campo:Kms reconocidos\} km en total/.test(t)])]), [[false, true], [false, true]]);
await comprobar('G. y el campo elegido pasa a ser el que se queda', p.evaluate(() => document.querySelector('#cl-detalle h3, #cl-detalle h4') ? document.querySelector('#cl-detalle').textContent.indexOf('Kms reconocidos') !== -1 : null), true);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
