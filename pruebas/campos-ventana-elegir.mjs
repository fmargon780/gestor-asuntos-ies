/* Fila 838 (4-dic-2026, docs/838-VENTANA-DE-ELEGIR-CAMPO.md): la ventana de elegir un campo, más clara, y Ajustes › El centro › Campos.
   Chromium real con los datos de la copia de pruebas (?demo=1&auto=1).

   A. Los nueve grupos en su orden; se abre por «De este tipo» (con tipo) o por Persona (sin tipo); sin pastillas ni botones de crear.
   B. «Qué es» bajo cada nombre; «Del trámite» por materias, con «Sin materia» al final.
   C. El buscador mira «Qué es» y la materia; «+ Crear» solo si el nombre no existe.
   D. Crear: palabra genérica sola, «¿Es alguno de estos?», «Qué es» obligatorio, el campo queda guardado con su grupo y su materia.
   E. Guardar `campos.json` conserva las claves que no se conocen.
   F. Ajustes: cambiar «Qué es», grupo y materia; crear, renombrar y quitar materias (una con campos no se quita). */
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
await p.waitForFunction(() => window.App && App.E && App.E.campos && window.CamposElegir, null, { timeout: 30000 });
await p.waitForTimeout(3000);

async function abrir(tipo) {
  await p.evaluate((t) => { window.__elegido = null; CamposElegir.abrir({ tipo: t, alElegir: (c, para) => { window.__elegido = c; } }); }, tipo);
  await p.waitForSelector('.capa-campos #ce-buscar');
  await p.waitForFunction(() => document.querySelectorAll('.campos-grupo').length > 0);
}
const grupos = () => p.$$eval('.campos-elegir-grupos .campos-grupo', (g) => g.map((x) => x.firstChild.textContent));
const activo = () => p.$eval('.campos-grupo.on', (g) => g.firstChild.textContent);
const nombres = () => p.$$eval('.campos-fila-campo .campos-fila-nombre', (f) => f.map((x) => x.firstChild.textContent.trim()));
const cerrada = () => p.locator('.capa-campos').count();

console.log('--- A. los grupos ---');
await abrir('CERTIFICADO DE NOTAS');
await comprobar('A. los nueve grupos, en su orden (con lista pegada, el suyo va después)', grupos().then((g) => g.slice(0, 9)), ['De este tipo', 'Persona', 'Tutores', 'Asunto', 'Documento', 'Fechas', 'Centro', 'Firmantes', 'Del trámite']);
await comprobar('A. con tipo se abre por «De este tipo»', activo(), 'De este tipo');
await comprobar('A. «De este tipo» trae los campos que ya usan sus plantillas', nombres().then((n) => n.includes('Fecha de hoy') && n.includes('Nombre del tercero, en orden normal')), true);
await comprobar('A. ya no hay pastillas ni los botones de crear del pie, y el pie manda a Ajustes', p.evaluate(() => [
  !document.querySelector('.campos-elegir-usados'), !document.getElementById('ce-nuevo-manual'), !document.getElementById('ce-nuevo-calculado'),
  document.getElementById('ce-pie-ajustes').textContent]), [true, true, true, 'Crear un campo a partir de otros: Ajustes › El centro › Campos']);
await p.keyboard.press('Escape');
await abrir('');
await comprobar('A. sin tipo se abre por Persona', activo(), 'Persona');
await p.keyboard.press('Escape');

console.log('--- B. «Qué es» y las materias ---');
await abrir('CERTIFICADO DE NOTAS');
await p.click('.campos-grupo[data-g="Del trámite"]');
await comprobar('B. «Del trámite» va por rótulos de materia y «Sin materia» al final', p.$$eval('#ce-centro .campos-materia', (h) => h.map((x) => x.textContent)), ['Actividades extraescolares', 'Compras y facturas', 'Convivencia', 'Sin materia']);   /* fila 860: los campos de la app ya traen su materia */
await comprobar('B. cada línea trae su «Qué es» bajo el nombre', p.$$eval('.campos-fila-campo', (f) => f.filter((x) => /Importe de la factura/.test(x.textContent)).map((x) => x.querySelector('.campos-fila-que').textContent)), ['Dinero total que dice la factura del proveedor, con IVA']);
await comprobar('B. el contador del grupo cuenta sus campos', p.$$eval('.campos-grupo', (g) => g.filter((x) => x.dataset.g === 'Del trámite').map((x) => x.lastChild.textContent)), ['16']);   /* 3 del centro y 13 de la app (fila 860) */

console.log('--- C. el buscador y «+ Crear» ---');
await p.fill('#ce-buscar', 'proveedor');
await comprobar('C. una palabra que solo está en el «Qué es» encuentra el campo', nombres(), ['Importe de la factura', 'Fecha de la factura']);
await p.fill('#ce-buscar', 'compras');
await comprobar('C. por la materia también', nombres(), ['Importe de la factura', 'Fecha de la factura']);
await p.fill('#ce-buscar', 'Importe');
await comprobar('C. un nombre que ya existe no ofrece crearlo', p.locator('#ce-crear-linea').count(), 0);
await p.fill('#ce-buscar', 'zzz nuevo');
await comprobar('C. sin resultados, la única línea es «+ Crear»', p.evaluate(() => [document.querySelectorAll('.campos-fila-campo').length, document.getElementById('ce-crear-linea').firstChild.textContent]), [0, '+ Crear «zzz nuevo»']);
await p.fill('#ce-buscar', 'proveedor');
await comprobar('C. con resultados, «+ Crear» es la última línea', p.evaluate(() => { const c = document.getElementById('ce-centro'); return c.lastElementChild.id; }), 'ce-crear-linea');

console.log('--- D. crear ---');
await p.fill('#ce-buscar', 'Cantidad');
await p.click('#ce-crear-linea');
await comprobar('D. una palabra genérica sola pide de qué es', p.evaluate(() => [document.querySelector('.campos-crear-paso h3').textContent, document.getElementById('ccp-nombre').value, !!document.getElementById('cmn-nombre')]), ['«Cantidad» de qué', 'Cantidad de ', false]);
await p.click('#ccp-seguir');
await comprobar('D. con una sola palabra no se sigue', p.evaluate(() => [!!document.getElementById('cmn-nombre'), !document.getElementById('ccp-error').classList.contains('oculto')]), [false, true]);
await p.fill('#ccp-nombre', 'Cantidad de camisetas');
await p.click('#ccp-seguir');
await p.waitForSelector('#cmn-nombre');
await comprobar('D. sin parecidos, va al formulario con el nombre ya escrito, «Del trámite» y «Crear y poner»', p.evaluate(() => [document.getElementById('cmn-nombre').value, document.getElementById('cmn-grupo').value, document.getElementById('cmn-crear').textContent,
  [...document.querySelectorAll('#cmn-grupo option')].map((o) => o.textContent)]), ['Cantidad de camisetas', 'Del trámite', 'Crear y poner', ['Persona', 'Tutores', 'Asunto', 'Documento', 'Fechas', 'Centro', 'Firmantes', 'Del trámite']]);
const antes = await p.evaluate(() => App.E.campos.propios.length);
await p.click('#cmn-crear');
await comprobar('D. sin «Qué es», aviso ámbar y no se crea', p.evaluate((n) => [document.getElementById('cmn-error').textContent, App.E.campos.propios.length === n, !!document.querySelector('.capa-campos')], antes),
  ['Escribe en una línea qué es: así otros lo encuentran y no lo repiten.', true, true]);
await p.fill('#cmn-que', 'Camisetas que se piden al proveedor para el viaje');
await p.selectOption('#cmn-materia', 'Actividades extraescolares');
await p.click('#cmn-crear');
await p.waitForSelector('.capa-campos', { state: 'detached', timeout: 10000 });
await comprobar('D. el campo queda puesto y guardado con su «Qué es», grupo y materia', p.evaluate(async () => {
  const g = await Campos.leer(App.E.gestor); const c = g.propios.find((x) => x.nombre === 'Cantidad de camisetas');
  return [window.__elegido && window.__elegido.nombre, c && [c.que, c.grupo, c.materia]];
}), ['Cantidad de camisetas', ['Camisetas que se piden al proveedor para el viaje', 'Del trámite', 'Actividades extraescolares']]);
await abrir('CERTIFICADO DE NOTAS');
await p.click('.campos-grupo[data-g="Del trámite"]');
await comprobar('D. la vez siguiente sale en su grupo y su materia', p.$$eval('#ce-centro .campos-materia', (h) => h.map((x) => x.textContent)), ['Actividades extraescolares', 'Compras y facturas', 'Convivencia', 'Sin materia']);
await p.fill('#ce-buscar', 'Importe de la tasa');
await p.click('#ce-crear-linea');
await comprobar('D. con campos parecidos sale «¿Es alguno de estos?» con ellos y los dos botones', p.evaluate(() => [document.querySelector('.campos-crear-paso h3').textContent,
  [...document.querySelectorAll('#ccp-parecidos .campos-fila-nombre')].map((x) => x.firstChild.textContent), document.getElementById('ccp-otro').textContent, !!document.getElementById('ccp-volver')]),
  ['¿Es alguno de estos?', ['Importe', 'Importe de la factura'], 'No, es otro: crear «Importe de la tasa»', true]);
await p.click('#ccp-volver');
await comprobar('D. «← Volver» deja la lista con lo escrito', p.evaluate(() => document.getElementById('ce-buscar').value), 'Importe de la tasa');
await p.click('#ce-crear-linea');
await p.click('#ccp-parecidos .campos-fila-campo[data-id="p:p-importe-factura"]');
await comprobar('D. pulsar un parecido lo elige y cierra la ventana', p.evaluate(() => [window.__elegido && window.__elegido.nombre, !document.querySelector('.capa-campos')]), ['Importe de la factura', true]);
await p.evaluate(() => CamposElegir.abrir({ tipo: 'X', soloGuardables: true, alElegir: () => {} }));
await p.waitForSelector('#ce-buscar');
await p.fill('#ce-buscar', 'Cosa nueva rara');
await p.click('#ce-crear-linea');
await comprobar('D. donde se añade un dato el botón dice «Crear y añadir»', p.evaluate(() => document.getElementById('cmn-crear').textContent), 'Crear y añadir');
await p.keyboard.press('Escape');

console.log('--- E. guardar conserva lo que no se conoce ---');
await comprobar('E. una clave de otra versión sobrevive a guardar un campo y las materias', p.evaluate(async () => {
  const g = App.E.gestor;
  await App.enFila('campos.json', async () => { const c = await Campos.leer(g); c.claveDeOtraVersion = { a: [1] }; c.propios[0].otraCosa = 'x'; await Copias.guardar(g, 'campos.json', c); });
  await App.enFila('campos.json', () => Campos.guardarPropios(g, (l) => l));
  await App.enFila('campos.json', () => CamposMaterias.guardar(g, CamposMaterias.de(App.E.campos)));
  const crudo = await Carpetas.leerJson(g, 'campos.json');
  return [crudo.claveDeOtraVersion, crudo.propios[0].otraCosa, Array.isArray(crudo.materias)];
}), [{ a: [1] }, 'x', true]);

console.log('--- F. Ajustes › El centro › Campos ---');
await p.click('.pestana[data-pantalla="ajustes"]');
await p.waitForTimeout(1500);
await p.click('.pestana-ajustes[data-ajustes-pestana="centro"]');
await p.evaluate(() => { document.getElementById('bloque-lista-campos').open = true; });
await p.waitForSelector('#lista-campos-cuerpo tbody tr[data-id]', { timeout: 20000 });
await comprobar('F. sin campo elegido, el panel enseña las materias de «Del trámite»', p.$$eval('.campos-materia-fila[data-i] input', (i) => i.map((x) => x.value)), ['Actividades extraescolares', 'Certificados', 'Compras y facturas', 'Convivencia', 'Matrícula']);
await p.fill('#cl-buscar', 'Fecha de la factura');
await p.waitForFunction(() => { const f = document.querySelectorAll('#lista-campos-cuerpo tbody tr[data-id]'); return f.length > 0 && [...f].every((r) => /fecha de la factura/i.test(r.textContent)); });
await p.click('#lista-campos-cuerpo tbody tr[data-id="p:p-fecha-factura"]');
await p.waitForSelector('#cl-cambiar');
await p.click('#cl-cambiar');
await p.waitForSelector('#ced-que');
await comprobar('F. el detalle dice su «Qué es» y su materia, y se pueden cambiar', p.evaluate(() => [document.getElementById('cl-que').textContent, document.getElementById('ced-grupo').value, document.getElementById('ced-materia').value]),
  ['Fecha que lleva la factura del proveedor', 'Del trámite', 'Compras y facturas']);
await p.fill('#ced-que', '');
await p.click('#ced-guardar');
await comprobar('F. sin «Qué es» no se guarda', p.evaluate(() => document.getElementById('ced-error').textContent), 'Escribe en una línea qué es: así otros lo encuentran y no lo repiten.');
await p.fill('#ced-que', 'Día que pone la factura');
await p.selectOption('#ced-materia', 'Convivencia');
await p.click('#ced-guardar');
await p.waitForFunction(() => /Día que pone la factura/.test(document.getElementById('cl-que').textContent));
await comprobar('F. cambiado: sale en la lista de campos con su nueva materia', p.evaluate(async () => { const c = (await CamposListaDatos.lista()).find((x) => x.nombre === 'Fecha de la factura'); return [c.que, c.materia]; }), ['Día que pone la factura', 'Convivencia']);
await comprobar('F. una materia con campos no se puede quitar', p.evaluate(() => { const f = [...document.querySelectorAll('.campos-materia-fila[data-i]')].find((x) => x.querySelector('input').value === 'Convivencia'); return [!f.querySelector('[data-accion="quitar"]'), /Tiene 4 campos/.test(f.textContent)]; }), [true, true]);   /* 3 de la app (fila 860) y este */
await p.fill('#cm-nueva', 'compras y facturas');
await p.click('#cm-anadir');
await comprobar('F. una materia repetida no se crea', p.evaluate(() => document.getElementById('cm-error').textContent), 'Ya hay una materia con ese nombre.');
await p.fill('#cm-nueva', 'Excursiones');
await p.click('#cm-anadir');
await p.waitForFunction(() => [...document.querySelectorAll('.campos-materia-fila[data-i] input')].some((i) => i.value === 'Excursiones'));
await p.evaluate(() => { const f = [...document.querySelectorAll('.campos-materia-fila[data-i]')].find((x) => x.querySelector('input').value === 'Excursiones'); f.querySelector('input').value = 'Viajes'; f.querySelector('[data-accion="renombrar"]').click(); });
await p.waitForFunction(() => [...document.querySelectorAll('.campos-materia-fila[data-i] input')].some((i) => i.value === 'Viajes'));
await comprobar('F. la materia nueva sale ya en las listas y cambia de nombre', p.evaluate(() => CamposMaterias.de(App.E.campos).slice(-1)), ['Viajes']);
await p.click('#cl-cambiar');
await p.selectOption('#ced-materia', 'Viajes');
await p.click('#ced-guardar');
await p.waitForFunction(() => [...document.querySelectorAll('.campos-materia-fila[data-i]')].some((x) => x.querySelector('input').value === 'Viajes' && /Tiene 1 campo/.test(x.textContent)));
await p.evaluate(() => { const f = [...document.querySelectorAll('.campos-materia-fila[data-i]')].find((x) => x.querySelector('input').value === 'Viajes'); f.querySelector('input').value = 'Excursiones y viajes'; f.querySelector('[data-accion="renombrar"]').click(); });
await p.waitForFunction(() => [...document.querySelectorAll('.campos-materia-fila[data-i] input')].some((i) => i.value === 'Excursiones y viajes'));
await comprobar('F. al cambiar de nombre una materia, sus campos la siguen', p.evaluate(async () => (await CamposListaDatos.lista()).find((x) => x.nombre === 'Fecha de la factura').materia), 'Excursiones y viajes');
await p.click('#cl-cambiar');
await p.selectOption('#ced-materia', '');
await p.click('#ced-guardar');
await p.waitForFunction(() => [...document.querySelectorAll('.campos-materia-fila[data-i]')].some((x) => x.querySelector('input').value === 'Excursiones y viajes' && x.querySelector('[data-accion="quitar"]')));
await p.evaluate(() => { const f = [...document.querySelectorAll('.campos-materia-fila[data-i]')].find((x) => x.querySelector('input').value === 'Excursiones y viajes'); f.querySelector('[data-accion="quitar"]').click(); });
await p.waitForFunction(() => ![...document.querySelectorAll('.campos-materia-fila[data-i] input')].some((i) => i.value === 'Excursiones y viajes'));
await comprobar('F. sin campos, la materia se quita', p.evaluate(() => CamposMaterias.de(App.E.campos)), ['Actividades extraescolares', 'Certificados', 'Compras y facturas', 'Convivencia', 'Matrícula']);
await p.click('#cl-nuevo-manual');
await p.fill('#ccp-nombre', 'Cantidad');
await p.click('#ccp-seguir');
await comprobar('F. «+ Campo manual» pasa por los mismos pasos: la palabra genérica pide de qué es', p.evaluate(() => document.querySelector('.campos-crear-paso h3').textContent), '«Cantidad» de qué');
await p.click('#ccp-volver');
await comprobar('F. «Cancelar» vuelve al panel', p.evaluate(() => !!document.getElementById('cm-nueva') || !!document.querySelector('#cl-detalle h3')), true);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\ntodo bien');
