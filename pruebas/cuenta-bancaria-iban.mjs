/* Prueba de la fila 1032 de docs/COLA.md (docs/1032-DATO-CUENTA-BANCARIA.md): el dato «Cuenta bancaria (IBAN)».
   Chromium real con los datos inventados de la copia de pruebas (?demo=1&auto=1; js/demo/datos-cuenta-bancaria.js).

   0. Las funciones puras (js/campos-clases.js): válida con y sin espacios y en minúsculas, extranjera, vacía, y los tres avisos.
   1. «Cambiar» en la ficha: una cuenta bien se guarda sin espacios y se ve en grupos de cuatro; mal copiada, corta y un texto
      cualquiera dan su aviso y no se guardan; el Registro dice «Cuenta bancaria cambiada» sin cifras.
   2. Una cuenta mal guardada de antes sale en ámbar y no se pierde.
   3. La cuenta no entra en el buscador del archivo ni en las tablas de base/.
   4. «AITE - Cuenta bancaria» pasa sola a la clase nueva, una vez; si no existe, se crea.
   5. El importe, el número y la fecha siguen igual. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
const BIEN = 'ES8399990001454100260757', MAL = 'ES8399990001454100260758';
/* Las fechas de los nombres de la copia de pruebas cambian con el día: se buscan al cargar. */
let DOBLA = '', PAPELERIA = '';
const TITULO = 'AITE - Cuenta bancaria';

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 30000 });
await pagina.waitForFunction(() => Object.values(App.E.registro.asuntos).some((a) => a.campos && a.campos['propio:p-aite-cuenta']), null, { timeout: 40000 });
await pagina.waitForTimeout(1500);
[DOBLA, PAPELERIA] = await pagina.evaluate(() => [/^\d{6} FACTURA Suministros Escolares Dobla/, /^\d{6} A\d{2}-\d{4} FACTURA Papelería La Esquina/]
  .map((re) => Object.keys(App.E.registro.asuntos).filter((k) => re.test(k))[0] || ''));

console.log('--- 0. las funciones puras ---');
const C = (f) => pagina.evaluate(f);
await comprobar('0. con espacios y en minúsculas se guarda sin espacios y en mayúsculas',
  C(() => CamposClases.leer('iban', ' es83 9999 0001 4541 0026 0757 ')), { ok: true, valor: BIEN });
await comprobar('0. se ve en grupos de cuatro', C(() => CamposClases.mostrar('iban', 'ES8399990001454100260757')), 'ES83 9999 0001 4541 0026 0757');
await comprobar('0. una cuenta extranjera correcta vale', C(() => CamposClases.leer('iban', 'GB82 WEST 1234 5698 7654 32').ok), true);
await comprobar('0. vacía vale', C(() => [CamposClases.leer('iban', ''), CamposClases.leer('iban', '   '), CamposClases.noEncaja('iban', '')]),
  [{ ok: true, valor: '' }, { ok: true, valor: '' }, false]);
await comprobar('0. un dígito cambiado: dígitos de control', C(() => CamposClases.motivoIban('ES8399990001454100260758')), 'Cuenta mal copiada: no cuadran sus dígitos de control');
await comprobar('0. una cuenta española corta dice cuántos caracteres tiene', C(() => CamposClases.motivoIban('ES83 9999 0001 4541 0026 07')), 'Un IBAN español tiene 24 caracteres; este tiene 22');
await comprobar('0. un texto cualquiera: no es un IBAN completo', C(() => [CamposClases.motivoIban('hola'), CamposClases.motivoIban('12345')]), ['No es un IBAN completo', 'No es un IBAN completo']);
await comprobar('0. el aviso lleva el motivo exacto', C(() => CamposClases.avisoDeAmbar('iban', 'ES8399990001454100260758')), 'Cuenta mal copiada: no cuadran sus dígitos de control');
await comprobar('0. una mal copiada «no encaja»; una buena, sí', C(() => [CamposClases.noEncaja('iban', 'ES8399990001454100260758'), CamposClases.noEncaja('iban', 'ES8399990001454100260757')]), [true, false]);
await comprobar('0. pasar un texto a cuenta: lo que se entiende pasa y lo que no se queda tal cual',
  C(() => [CamposClases.convertir('iban', 'es83 9999 0001 4541 0026 0757'), CamposClases.convertir('iban', 'la de mi madre')]),
  [{ valor: BIEN, entendido: true }, { valor: 'la de mi madre', entendido: false }]);
await comprobar('0. importe, número y fecha, como antes', C(() => [CamposClases.leer('importe', '125,5').valor, CamposClases.leer('numero', '12,50').valor, CamposClases.leer('fecha', '1/10/2026').valor, CamposClases.avisoDeAmbar('importe')]),
  ['125.50', '12.5', '2026-10-01', 'Escribe solo la cifra, por ejemplo 125,50']);

async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForTimeout(800);
  await pagina.evaluate(() => { const t = document.getElementById('ficha-datos-bloque'); const c = t && t.closest('.ficha-plegable'); if (c) c.classList.add('abierto'); });
}
const fila = () => pagina.locator('#ficha-datos-tramite .ficha-dato').filter({ has: pagina.locator('span:first-child', { hasText: new RegExp('^' + TITULO) }) }).first();
const textoDeFila = () => fila().innerText().then((t) => t.replace(/\s+/g, ' ').trim());
const avisos = () => pagina.evaluate(() => Array.from(document.querySelectorAll('#mensajes .mensaje')).map((m) => m.innerText.replace(/\s+/g, ' ').trim()));
const quitarAvisos = () => pagina.evaluate(() => { document.getElementById('mensajes').innerHTML = ''; });
const guardado = (k) => pagina.evaluate((n) => { const c = App.E.registro.asuntos[n].campos; return c && c['propio:p-aite-cuenta'] ? c['propio:p-aite-cuenta'].valor : null; }, k);
const abrirDatos = () => pagina.evaluate(() => { const t = document.getElementById('ficha-datos-bloque'); const c = t && t.closest('.ficha-plegable'); if (c) c.classList.add('abierto'); });
async function cambiarCon(valor) {
  await abrirDatos();
  await fila().locator('.ficha-dato-cambiar-valor').click();
  await pagina.waitForSelector('#cambiar-dato-valor', { state: 'visible' });
  await pagina.fill('#cambiar-dato-valor', valor);
  await pagina.click('#cuadro-aceptar');
  await pagina.waitForTimeout(900);
}
async function cancelarVentana() {
  if (await pagina.locator('#cambiar-dato-valor').count()) { await pagina.click('#cuadro-cancelar').catch(() => {}); await pagina.waitForTimeout(300); }
}

console.log('--- 1. «Cambiar» la cuenta de un asunto ---');
await abrirFicha(DOBLA);
await comprobar('1. «AITE - Cuenta bancaria» se ve en grupos de cuatro y lleva «Cambiar»', [await textoDeFila(), await fila().locator('.ficha-dato-cambiar-valor').count()],
  [TITULO + ' ES83 9999 0001 4541 0026 0757 Cambiar', 1]);
await abrirDatos();
await fila().locator('.ficha-dato-cambiar-valor').click();
await pagina.waitForSelector('#cambiar-dato-valor', { state: 'visible' });
await comprobar('1. la ventana muestra la cuenta en grupos y sin teclado de cifras', pagina.evaluate(() => { const e = document.getElementById('cambiar-dato-valor'); return [e.value, e.getAttribute('inputmode')]; }), ['ES83 9999 0001 4541 0026 0757', null]);
await pagina.fill('#cambiar-dato-valor', 'ES8399990001454100260758');
await pagina.locator('#cambiar-dato-valor').blur();
await comprobar('1. al escribir una cifra cambiada, avisa ahí mismo en ámbar con el motivo', pagina.evaluate(() => {
  const e = document.getElementById('cambiar-dato-valor'), a = e.nextElementSibling; return [e.classList.contains('campo-ambar'), a && a.textContent]; }),
  [true, 'Cuenta mal copiada: no cuadran sus dígitos de control']);
await pagina.fill('#cambiar-dato-valor', 'ES83 9999 0001 4541 0026 07');
await comprobar('1. y al escribir una corta, cambia el aviso', pagina.evaluate(() => document.getElementById('cambiar-dato-valor').nextElementSibling.textContent), 'Un IBAN español tiene 24 caracteres; este tiene 22');
await pagina.click('#cuadro-aceptar');
await pagina.waitForTimeout(700);
await comprobar('1. con una mal copiada «Guardar» no guarda y avisa; lo de antes sigue', [await guardado(DOBLA), (await avisos()).some((t) => /Revisa «AITE - Cuenta bancaria»: Un IBAN español tiene 24 caracteres; este tiene 22/.test(t))], [BIEN, true]);
await cancelarVentana(); await quitarAvisos();
await cambiarCon('hola');
await comprobar('1. un texto cualquiera: no se guarda', [await guardado(DOBLA), (await avisos()).some((t) => /No es un IBAN completo/.test(t))], [BIEN, true]);
await cancelarVentana(); await quitarAvisos();
await cambiarCon('gb82 west 1234 5698 7654 32');
await comprobar('1. una cuenta extranjera correcta se guarda sin espacios y en mayúsculas', await guardado(DOBLA), 'GB82WEST12345698765432');
await comprobar('1. y se ve en grupos de cuatro', (await textoDeFila()).replace(/\s/g, ''), (TITULO + 'GB82 WEST 1234 5698 7654 32Cambiar').replace(/\s/g, ''));
await comprobar('1. el Registro dice «Cuenta bancaria cambiada» y no enseña cifras', pagina.evaluate((k) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; const notas = ((a && a.ficha && a.ficha.notas) || []).map((n) => n.texto);
  return [notas.includes('Cuenta bancaria cambiada'), notas.some((t) => /GB82|ES83|WEST/.test(t))]; }, DOBLA), [true, false]);
await quitarAvisos();
await cambiarCon('es83 9999 0001 4541 0026 0757');
await comprobar('1. se puede volver a la cuenta de antes escrita con espacios y en minúsculas', await guardado(DOBLA), BIEN);

console.log('--- 1b. escribirla la primera vez, en un asunto sin ella ---');
const FERRETERIA = await pagina.evaluate(() => Object.keys(App.E.registro.asuntos).filter((k) => /FACTURA Copistería Central/.test(k))[0] || '');
await abrirFicha(FERRETERIA);
const caja = () => pagina.locator('#ficha-datos-tramite .adf-control[data-nombre="' + TITULO + '"]').first();
await comprobar('1b. sin cuenta, la fila pide escribirla', await caja().count(), 1);
await caja().fill('ES8399990001454100260758');
await caja().blur();
await pagina.waitForTimeout(500);
await comprobar('1b. mal copiada: se ve ámbar con el motivo y no se guarda', [await caja().evaluate((e) => e.classList.contains('campo-ambar')), await guardado(FERRETERIA)], [true, null]);
await caja().fill(' es83 9999 0001 4541 0026 0757 ');
await caja().blur();
await pagina.waitForTimeout(1200);
await comprobar('1b. bien copiada: se guarda sin espacios', await guardado(FERRETERIA), BIEN);
await comprobar('1b. y el Registro no enseña las cifras', pagina.evaluate((k) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; const notas = ((a && a.ficha && a.ficha.notas) || []).map((n) => n.texto);
  return [notas.includes('Cuenta bancaria cambiada'), notas.some((t) => /ES83|9999/.test(t))]; }, FERRETERIA), [true, false]);

console.log('--- 2. una cuenta mal guardada de antes ---');
await abrirFicha(PAPELERIA);
await comprobar('2. sale en ámbar, tal cual está guardada, con «Cambiar»', pagina.evaluate((t) => {
  const f = Array.from(document.querySelectorAll('#ficha-datos-tramite .ficha-dato')).find((e) => e.innerText.indexOf(t) === 0);
  return f ? [f.classList.contains('ficha-dato-ambar'), f.innerText.replace(/\s+/g, ' ').trim(), f.querySelectorAll('.ficha-dato-cambiar-valor').length] : null; }, TITULO),
  [true, TITULO + ' ES8399990001454100260758 Cambiar', 1]);
await comprobar('2. no se ha borrado', await guardado(PAPELERIA), MAL);

console.log('--- 3. la cuenta no se cuela en otros sitios ---');
await comprobar('3. el buscador del archivo no lleva la cuenta (sí otros datos)', pagina.evaluate(async ([k, bien]) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  const e = await IndiceArchivo.entradaDe(a.handle, k, 'EMPRESAS', 'Dobla', '', '', App.E.tipos, { campos: {
    'propio:p-aite-cuenta': { valor: bien }, 'propio:p-kms': { valor: '120' } } });
  return [e.camposTexto.indexOf('ES83') !== -1 || e.camposTexto.indexOf('9999') !== -1, e.camposTexto.indexOf('120') !== -1];
}, [DOBLA, BIEN]), [false, true]);
await comprobar('3. las tablas de base/ no llevan la cuenta (sí otros datos)', pagina.evaluate(async () => {
  const ficha = { campos: { 'propio:p-aite-cuenta': { valor: 'ES8399990001454100260757' }, 'propio:p-kms': { valor: '120' } } };
  const f = BaseFilas.filasDe(ficha, [], { nombre: 'x' });
  const campos = f.asunto.campos || [];
  return [campos.some((c) => /9999|ES83/.test(String(c.valor))), campos.some((c) => String(c.valor) === '120' || c.valor === 120)];
}), [false, true]);

console.log('--- 4. «AITE - Cuenta bancaria» pasa sola a la clase nueva ---');
const pasada = (forzar) => pagina.evaluate((f) => CuentaBancariaClase.pasada({ forzar: f }), forzar);
const claseDelCampo = () => pagina.evaluate((t) => { const p = App.E.campos.propios.filter((x) => x.nombre === t)[0]; return p ? p.clase : null; }, TITULO);
await pagina.evaluate(async (t) => { await Campos.guardarPropios(App.E.gestor, (l) => { l.forEach((p) => { if (p.nombre === t) p.clase = 'texto'; }); return l; }); App.E.campos = await Campos.leer(App.E.gestor); }, TITULO);
await comprobar('4. antes: de texto libre', await claseDelCampo(), 'texto');
await comprobar('4. la pasada lo cambia y no toca sus valores', [await pasada(true), await claseDelCampo(), await guardado(PAPELERIA)], [{ cambiado: true, creado: false }, 'iban', MAL]);
await comprobar('4. una segunda vez, con la marca puesta, no hace nada', await pasada(false), null);
await pagina.evaluate(async (t) => { await Campos.guardarPropios(App.E.gestor, (l) => l.filter((p) => p.nombre !== t)); App.E.campos = await Campos.leer(App.E.gestor); }, TITULO);
await comprobar('4. si el campo no existe, se crea con esta clase', [await pasada(true), await claseDelCampo()], [{ cambiado: false, creado: true }, 'iban']);

console.log('--- 5. el importe, el número y la fecha siguen igual ---');
await comprobar('5. el importe, el número y la fecha se leen y se ven como antes', C(() => [CamposClases.mostrar('importe', '1234.5'), CamposClases.mostrar('numero', '1234.5'), CamposClases.mostrar('fecha', '2026-10-01'), CamposClases.esNueva('texto'), CamposClases.esNueva('lista')]),
  ['1.234,50 €', '1.234,5', '01/10/2026', false, false]);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' prueba(s) fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
