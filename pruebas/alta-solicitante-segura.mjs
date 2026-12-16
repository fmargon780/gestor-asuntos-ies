/* Fila 868 (4-dic-2026, docs/868-ALTA-SOLICITANTE-SEGURA.md), con Chromium real y los datos de la copia de pruebas (?demo=1&auto=1):
   1. «Dar de alta un solicitante»: sin «Curso de alta»; con «Plaza para el curso» (dos botones) y «Curso solicitado» (una lista).
   2. La fecha lleva calendario y dice el curso que toca por edad; ámbar si el curso solicitado es otro; nunca impide guardar.
   3. DNI/NIE con la letra mal: rojo y no guarda; sin forma de DNI: ámbar y guarda.
   4. Nº de identificación o documento ya de otra persona: rojo con su nombre y no guarda; «Es esa persona: elegirla» cierra y la elige.
   5. «Cambiar los datos»: él mismo no cuenta como repetido; lo que había en «Curso de alta» pasó a «Curso solicitado».
   6. Las cuentas: la letra, la edad y qué plaza sale marcada según el mes. */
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
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 950 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.AltaSolicitante, null, { timeout: 60000 });
await pagina.waitForTimeout(1500);

const texto = (sel) => pagina.locator(sel).first().textContent().then((t) => t.trim()).catch(() => '');
const hay = (sel) => pagina.locator(sel).count().then((n) => n > 0);

async function abrirAlta() {
  await pagina.evaluate(() => { window.__r = 'esperando'; App.altaTercero('ALUMNADO', '', (p) => { window.__r = p ? 'persona:' + p.nombre : 'nadie'; }); });
  await pagina.waitForSelector('#capa:not(.oculto) #alta-apellidos');
}
async function cerrar() {
  await pagina.click('#cuadro-cancelar');
  await pagina.waitForSelector('#capa', { state: 'hidden' });
}
async function quedaAbierto() { await pagina.waitForTimeout(250); return pagina.locator('#capa').isVisible(); }

console.log('--- 1. las casillas ---');
await abrirAlta();
await comprobar('1. no sale «Curso de alta»', hay('.alta-campo[data-campo="Curso de alta"]'), false);
await comprobar('1. sale «Plaza para el curso» con dos botones y el tercero «Un curso anterior»', pagina.locator('#alta-plaza input[type=radio]').count(), 3);
const plazas = await pagina.locator('#alta-plaza label').allTextContents();
await comprobar('1. el primero es el curso de hoy (este curso) y el segundo el siguiente (curso siguiente)',
  [/^\s*\d{4}-\d{4} \(este curso\)$/.test(plazas[0]), /^\s*\d{4}-\d{4} \(curso siguiente\)$/.test(plazas[1])], [true, true]);
const y0 = parseInt(plazas[0].trim(), 10);
const mes = new Date().getMonth() + 1;
await comprobar('1. de septiembre a febrero sale marcado el de hoy; de marzo a agosto, ninguno',
  pagina.evaluate(() => [...document.querySelectorAll('#alta-plaza input')].map((i) => i.checked)), (mes >= 9 || mes <= 2) ? [true, false, false] : [false, false, false]);
await comprobar('1. «Curso solicitado» es una lista (no un texto) con los cursos de la demo',
  pagina.evaluate(() => { const s = document.getElementById('alta-curso-solicitado'); return [s.tagName, [...s.options].map((o) => o.textContent)]; }),
  ['SELECT', ['(sin elegir)', '1º de E.S.O.', '2º de E.S.O.', '3º de E.S.O.', '4º de E.S.O.', '1º de Bachillerato', '2º de Bachillerato']]);
await comprobar('1. la fecha de nacimiento es de calendario', pagina.getAttribute('.alta-campo[data-campo="Fecha de nacimiento"]', 'type'), 'date');

console.log('--- 2. el curso que toca por edad ---');
await pagina.fill('#alta-apellidos', 'Prueba Nueva, Ana');
await pagina.check('#alta-plaza-0');
await pagina.fill('.alta-campo[data-campo="Fecha de nacimiento"]', (y0 - 12) + '-05-05');
await comprobar('2. gris: le toca 1º de E.S.O.', texto('#alta-aviso-edad'), 'Nacido en ' + (y0 - 12) + ': en ' + y0 + '-' + (y0 + 1) + ' le toca 1º de E.S.O.');
await comprobar('2. el aviso es gris', pagina.locator('#alta-aviso-edad').getAttribute('class'), 'suave');
await pagina.check('#alta-plaza-1');
await comprobar('2. con el curso siguiente, 2º de E.S.O.', texto('#alta-aviso-edad').then((t) => t.slice(-20)), 'le toca 2º de E.S.O.');
await pagina.selectOption('#alta-curso-solicitado', '4º de E.S.O.');
await comprobar('2. un curso solicitado distinto: ámbar con el aviso', Promise.all([pagina.locator('#alta-aviso-edad').getAttribute('class'), texto('#alta-aviso-edad').then((t) => t.indexOf('No es el que le toca por edad') !== -1)]), ['aviso aviso-ambar', true]);
await pagina.selectOption('#alta-curso-solicitado', '2º de E.S.O.');
await comprobar('2. el que le toca: vuelve a gris', pagina.locator('#alta-aviso-edad').getAttribute('class'), 'suave');
await pagina.selectOption('#alta-curso-solicitado', '4º de E.S.O.');

console.log('--- 3. el documento ---');
const doc = '.alta-campo[data-campo="Documento de identidad"]';
await pagina.fill(doc, '12345678A');
await comprobar('3. letra mal: aviso rojo', Promise.all([pagina.locator('#alta-aviso-doc').getAttribute('class'), texto('#alta-aviso-doc')]), ['aviso aviso-rojo', 'La letra no corresponde a este número.']);
await pagina.click('#cuadro-aceptar');
await comprobar('3. letra mal: no deja guardar', quedaAbierto(), true);
await pagina.fill(doc, 'AB123456');
await comprobar('3. sin forma de DNI: aviso ámbar', Promise.all([pagina.locator('#alta-aviso-doc').getAttribute('class'), texto('#alta-aviso-doc').then((t) => t.indexOf('No parece un DNI ni un NIE') !== -1)]), ['aviso aviso-ambar', true]);
await pagina.fill(doc, '');
await comprobar('3. vacío: sin aviso', texto('#alta-aviso-doc'), '');
await pagina.fill(doc, 'x1234567l');
await comprobar('3. un NIE bueno (en minúsculas): sin aviso', texto('#alta-aviso-doc'), '');
await pagina.fill(doc, '12345678z');
await comprobar('3. el DNI de un solicitante de la demo se avisa como repetido (más abajo); la letra ya está bien', hay('#alta-aviso-doc.aviso-rojo'), false);

console.log('--- 4. repetidos ---');
await pagina.fill(doc, '');
await pagina.fill('.alta-campo[data-campo="Nº Id. Escolar"]', '2100001');
await comprobar('4. Nº de un alumno: rojo con su nombre y su curso', texto('#alta-repe-id').then((t) => t.replace(/\s+/g, ' ')),
  'Ese Nº de identificación escolar ya es de Aguilar Ponce, Marina (1º de E.S.O.). Es esa persona: elegirla');
await pagina.click('#cuadro-aceptar');
await comprobar('4. y no deja guardar', quedaAbierto(), true);
await pagina.fill('.alta-campo[data-campo="Nº Id. Escolar"]', '');
await pagina.fill(doc, '12345678Z');
await comprobar('4. DNI de un solicitante: el mismo aviso, con «solicitante»', texto('#alta-repe-doc').then((t) => t.replace(/\s+/g, ' ')),
  'Ese documento ya es de Aspirante Escrito, Paula (solicitante). Es esa persona: elegirla');
await pagina.click('#alta-repe-doc button');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await comprobar('4. «Es esa persona: elegirla» cierra y la deja elegida', pagina.evaluate(() => window.__r), 'persona:Aspirante Escrito, Paula');
await comprobar('4. y no se ha guardado a nadie nuevo', pagina.evaluate(async () => (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((p) => p.nombre === 'Prueba Nueva, Ana').length), 0);

console.log('--- 5. un alta buena, y cambiar los datos ---');
await abrirAlta();
await pagina.fill('#alta-apellidos', 'Prueba Nueva, Ana');
await pagina.press('#alta-apellidos', 'Tab');   /* al salir de la casilla el cuadro baja unos píxeles: se espera antes de pulsar el botón */
await pagina.waitForTimeout(300);
await pagina.check('#alta-plaza-1');
await pagina.fill('.alta-campo[data-campo="Fecha de nacimiento"]', '2013-02-02');
await pagina.selectOption('#alta-curso-solicitado', '2º de E.S.O.');
await pagina.fill(doc, 'AB123456');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => window.__r !== 'esperando', null, { timeout: 15000 });
await comprobar('5. se guarda con sus datos nuevos y con el «Curso de alta» puesto por la app', pagina.evaluate(async () => {
  const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.nombre === 'Prueba Nueva, Ana')[0];
  const c = p.campos;
  return [c['Plaza para el curso'], c['Curso solicitado'], c['Fecha de nacimiento'], c['Curso de alta'] === U.cursoActual(), c['Documento de identidad']];
}), [await pagina.evaluate(() => AltaSolicitante.plazas().opciones[1].valor), '2º de E.S.O.', '02/02/2013', true, 'AB123456']);

console.log('--- 5. el solicitante con el curso escrito a mano ---');
await comprobar('5. «Curso de alta» ya es el año de hoy y lo escrito pasó a «Curso solicitado»', pagina.evaluate(async () => {
  const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.nombre === 'Aspirante Escrito, Paula')[0];
  return [p.campos['Curso de alta'] === U.cursoActual(), p.campos['Curso solicitado']];
}), [true, '1º ESO']);
await comprobar('5. no se aparta como de otro año', pagina.evaluate(() => Datos.contarSolicitantesAnteriores(App.E.datos)), 0);
await comprobar('5. y el fichero ya lo lleva así', pagina.evaluate(async () => {
  const t = await Carpetas.leerTexto(App.E.datos, 'solicitantes.csv');
  return [t.indexOf('1º ESO;') === -1 || t.split('1º ESO').length === 2, t.indexOf(U.cursoActual()) !== -1];
}), [true, true]);
await pagina.evaluate(async () => {
  window.__r = 'esperando';
  const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.nombre === 'Aspirante Escrito, Paula')[0];
  App.cambiarDatosDelTercero(p, null).then((v) => { window.__r = v ? 'guardado' : 'null'; });
});
await pagina.waitForSelector('#capa:not(.oculto) #alta-apellidos');
await comprobar('5. «Cambiar los datos»: salen las mismas casillas y el curso a mano con su nota', pagina.evaluate(() => [
  !!document.getElementById('alta-plaza'), document.getElementById('alta-curso-solicitado').selectedOptions[0].textContent]), [true, '1º ESO (escrito a mano)']);
await comprobar('5. ella misma no cuenta como repetida', Promise.all([texto('#alta-repe-id'), texto('#alta-repe-doc')]), ['', '']);
await pagina.check('#alta-plaza-0');
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await pagina.waitForFunction(() => window.__r !== 'esperando');
await comprobar('5. guardar sin tocar lo demás funciona y conserva el «Curso de alta»', pagina.evaluate(async () => {
  const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.nombre === 'Aspirante Escrito, Paula')[0];
  return [window.__r, p.campos['Curso de alta'] === U.cursoActual(), p.campos['Curso solicitado'], p.campos['Fecha de nacimiento']];
}), ['guardado', true, '1º ESO', '04/05/2013']);

console.log('--- 6. las cuentas ---');
await comprobar('6. letra del DNI y del NIE', pagina.evaluate(() => ['12345678Z', '12345678A', '1234567L', 'X1234567L', 'Y1234567X', 'AB123456', ''].map(AltaSolicitante.comprobarDocumento)),
  ['ok', 'letra', 'ok', 'ok', 'ok', 'forma', 'vacio']);
await comprobar('6. plaza marcada: septiembre a febrero la de hoy; marzo a agosto ninguna', pagina.evaluate(() =>
  ['2026-12-06', '2027-02-28', '2027-03-01', '2027-08-31', '2026-09-01'].map((d) => AltaSolicitante.plazas(d).marcada)), ['26-27', '26-27', '', '', '26-27']);
await comprobar('6. las dos plazas de marzo de 2027', pagina.evaluate(() => AltaSolicitante.plazas('2027-03-10').opciones), [
  { valor: '26-27', texto: '2026-2027 (este curso)' }, { valor: '27-28', texto: '2027-2028 (curso siguiente)' }]);
await comprobar('6. curso por edad: 2014 en 26-27 = 1º ESO, en 27-28 = 2º ESO; 2009 en 26-27 = 1º Bach; 2020 = Primaria; 2005 = terminado', pagina.evaluate(() =>
  [['2014-01-01', '26-27'], ['2014-01-01', '27-28'], ['2010-01-01', '26-27'], ['2020-01-01', '26-27'], ['2005-01-01', '26-27']].map((a) => AltaSolicitante.cursoPorEdad(a[0], a[1]).texto.replace(/^.*?: en \S+ /, ''))),
  ['le toca 1º de E.S.O.', 'le toca 2º de E.S.O.', 'le toca 1º de Bachillerato.', 'aún le toca Primaria.', 'por edad ya habría terminado 2º de Bachillerato.']);
await comprobar('6. la modalidad no cuenta al comparar con el curso solicitado', pagina.evaluate(() =>
  AltaSolicitante.coincideConLaEdad('1º de Bachillerato de Ciencias', AltaSolicitante.cursoPorEdad('2010-01-01', '26-27'))), true);

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
