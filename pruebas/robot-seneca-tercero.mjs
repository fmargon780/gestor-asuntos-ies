/* Prueba de la fila 955 de docs/COLA.md (docs/955-REMITENTE-MODO-Y-EXTRACTO.md): quién envía o recibe, el modo y el extracto del asiento de Séneca.
   Las reglas puras (RobotSenecaTercero) y el robot de verdad (puente.js, seneca-base.js, seneca.js) sobre un `chrome.storage` de mentira y la copia local
   de Séneca (pruebas/apoyo/seneca-falso/), que imita la lupa: encuentra a unas personas y a otras no (`lupaciega=1`: a nadie). El robot NUNCA pulsa guardar. */
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1';
const SENECA = BASE.replace(/index\.html$/, '') + 'pruebas/apoyo/seneca-falso/index.html';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const SHIM = leer('pruebas/apoyo/chrome-falso.js'), PUENTE = leer('extension-seneca/puente.js');
const ROBOT = ['seneca-base.js', 'seneca.js'].map((f) => leer('extension-seneca/' + f)).join('\n'), CAPTURA = leer('extension-seneca/captura.js');
const TIEMPOS = 'window.__robotSenecaTiempos = { menu: 5000, casilla: 2500, numero: 4000, adjuntar: 8000, lista: 5000, sellado: 8000, fuera: 1500, pulso: 1500 };';

let fallos = 0, ultimo = 'el principio';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 150000).unref();   /* por si algo espera para siempre */
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const errores = [];
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const ctx = await navegador.newContext({ viewport: { width: 1500, height: 1000 } });
const app = await ctx.newPage();
app.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
app.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await app.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await app.addInitScript(SHIM + '\n' + PUENTE);
await app.goto(DIRECCION);
await app.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await app.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await app.evaluate(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); }; });
const avisos = () => app.evaluate(() => window.__avisos.map((x) => x[0]));
const ambar = () => app.evaluate(() => window.__avisos.filter((x) => x[1] === 'ambar').map((x) => x[0]));
const limpiarTodo = () => app.evaluate(() => { window.__avisos.length = 0; window.__estados = []; localStorage.removeItem('chrome-falso'); localStorage.removeItem('seneca-falso.estado'); localStorage.removeItem('seneca-falso.adjuntado'); localStorage.removeItem('seneca-falso.visorCerrado'); });

/* La pestaña de Séneca (copia local) con el robot puesto. `extra`: banderas de la copia (sinnuevo=1, sinlista=1, soloblob=1, sinmodo=1). */
let seneca = null;
async function abrirSeneca(extra) {
  if (seneca) await seneca.close().catch(() => {});
  seneca = await ctx.newPage();
  seneca.on('pageerror', (e) => errores.push('EXCEPCIÓN en Séneca: ' + e.message));
  await seneca.addInitScript(TIEMPOS + '\n' + SHIM + '\n' + ROBOT + '\n' + CAPTURA);
  await seneca.goto(SENECA + '?vista=portada' + (extra ? '&' + extra : ''));
  for (let i = 0; i < 60; i++) {   /* no vale waitForFunction(async…): se espera con un bucle (docs/LECCIONES.md, fila 912) */
    if (await app.evaluate(async () => (await RobotSeneca.consultar()).seneca === true)) return;
    await app.waitForTimeout(250);
  }
  throw new Error('Séneca no ha dado señales de vida');
}
const estadoSeneca = () => seneca.evaluate(() => JSON.parse(localStorage.getItem('seneca-falso.estado') || '{"aceptar":[]}'));
const titulo = () => seneca.evaluate(() => document.getElementById('titulo').textContent);
const IDS = ['X_PROASILIBCEN', 'D_TIP_REM', 'C_NUMIDE', 'CODIGO_CENTRO', 'T_EMPRESA', 'T_APELLIDO1', 'T_NOMBRE', 'DENOMINACION', 'T_DESCRIPCION', 'T_RESUMEN', 'C_RECEPCION'];
const casillas = () => seneca.evaluate((ids) => ids.map((i) => { const x = document.getElementById(i); return x ? x.value : null; }), IDS);
const trabajo = () => app.evaluate(async () => (await RobotSeneca.consultar()).trabajo);

/* Lo que mandaría la app: un «registrar» con las casillas que pasen. */
const mandar = (sentido, casillasApp, nombrePdf) => app.evaluate(([s, c, n]) => {
  window.postMessage({ robotSeneca: 1, de: 'app', tipo: 'registrar', id: 'p' + Date.now().toString(36), sentido: s, libro: s === 'entrada' ? 'Libro de entrada' : 'Libro de salida', nombrePdf: n, pdf: 'JVBERi0xLjQK', casillas: c }, window.location.origin);
}, [sentido, casillasApp, nombrePdf || 'prueba.pdf']);
const casillasDe = (sentido, o) => app.evaluate(([s, o2]) => RobotSeneca.casillasDe(s, o2), [sentido, o]);
const contra = (categoria, v) => app.evaluate(([c, v2]) => { const r = RobotSenecaTercero.contraparteDe(c, v2); return [r.lista, r.tipo, r.documento, r.centro, r.descripcion]; }, [categoria, v]);
async function pasar(sentido, o, extra) {
  await limpiar();
  await abrirSeneca(extra || '');
  await mandar(sentido, await casillasDe(sentido === 'entrada' ? 'E' : 'S', o));
  await seneca.waitForFunction(() => document.getElementById('T_RESUMEN') && document.getElementById('T_RESUMEN').value !== '', null, { timeout: 40000 });
  await seneca.waitForTimeout(1500);   /* la lupa y lo que va detrás */
}
const limpiar = () => app.evaluate(() => { window.__avisos.length = 0; localStorage.removeItem('chrome-falso'); localStorage.removeItem('seneca-falso.estado'); localStorage.removeItem('seneca-falso.adjuntado'); localStorage.removeItem('seneca-falso.visorCerrado'); });

console.log('--- las reglas, caso por caso (función pura) ---');
await comprobar('1. alumnado: «Alumnado», tipo «Alumnado», con su DNI', contra('ALUMNADO', { dni: '12345678Z', nombre: 'Ana' }), ['Alumnado', 'Alumnado', '12345678Z', '', '']);
await comprobar('2. tutor legal: «Tutores Legales», «Familia de alumnado», DNI', contra('TUTORES LEGALES', { dni: '87654321X' }), ['Tutores Legales', 'Familia de alumnado', '87654321X', '', '']);
await comprobar('3. docente: «Profesorado», «Persona física», DNI', contra('PERSONAL', { dni: '12345678Z', docente: true }), ['Profesorado', 'Persona física', '12345678Z', '', '']);
await comprobar('4. personal de administración: «Personal de Administración y Servicios»; si no se sabe, procedencia vacía', Promise.all([contra('PERSONAL', { dni: '1', docente: false }).then((r) => r[0]), contra('PERSONAL', { dni: '1', docente: null }).then((r) => r[0])]), ['Personal de Administración y Servicios', '']);
await comprobar('5. empresa: «Proveedores», «Persona jurídica» con su NIF; autónomo (número con forma de DNI o NIE): «Persona física»', Promise.all(['B12345678', '12345678Z', 'X1234567L'].map((n) => contra('EMPRESAS', { referencia: n }).then((r) => [r[1], r[2]]))), [['Persona jurídica', 'B12345678'], ['Persona física', '12345678Z'], ['Persona física', 'X1234567L']]);
await comprobar('6. Ayuntamiento y Fiscalía: «Otros» y su nombre en Descripción; Delegación: «Unidad administrativa», sin servicio; un organismo que no está en la lista: «Otros», sin procedencia', Promise.all(['Ayuntamiento de Málaga', 'Fiscalía de Menores de Málaga', 'Delegación Territorial de Educación', 'Colegio Oficial de Algo'].map((n) => contra('ADMINISTRACIONES', { clase: 'organismo', nombre: n }))),
  [['Ayuntamiento', 'Otros', '', '', 'Ayuntamiento de Málaga'], ['Fiscalía de Menores', 'Otros', '', '', 'Fiscalía de Menores de Málaga'], ['Delegación Territorial Educación', 'Unidad administrativa', '', '', ''], ['', 'Otros', '', '', 'Colegio Oficial de Algo']]);
await comprobar('7. otro centro docente: «Centro Docente», tipo «Centro» y su código de centro', contra('ADMINISTRACIONES', { clase: 'centro', nombre: 'IES Ejemplo', codigoCentro: '29000001' }), ['Centro Docente', 'Centro', '', '29000001', '']);
await comprobar('8. un grupo, o sin tercero: todo vacío', contra('', {}), ['', '', '', '', '']);
await comprobar('9. extracto: 500 caracteres se recortan a 370 y lo marcan; 100, no', app.evaluate(() => [RobotSenecaTercero.extractoDe('x'.repeat(500)), RobotSenecaTercero.extractoDe('y'.repeat(100))].map((r) => [r.texto.length, r.recortado])), [[370, true], [100, false]]);
await comprobar('10. modo de recepción: «Correo electrónico» si entró por un correo; si no, «Entrega en mano»', app.evaluate(() => [RobotSenecaTercero.modoDeRecepcion(true), RobotSenecaTercero.modoDeRecepcion(false)]), ['Correo electrónico', 'Entrega en mano']);

console.log('--- con el robot y la copia de Séneca: la lupa ---');
await app.evaluate(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([String(t), c]); return o.apply(this, arguments); }; });
await app.evaluate(() => { window.__estados = []; window.addEventListener('message', (ev) => { const m = ev.data; if (m && m.robotSeneca === 1 && m.de === 'extension' && m.tipo === 'estado' && m.fase === 'rellenado') window.__estados.push(m); }); });
const noEncuentra = () => app.evaluate(() => window.__estados.slice(-1).map((m) => !!m.noEncuentra));
const clase = 'Facturas', extracto = 'Factura de prueba';
await pasar('entrada', { clase: clase, contraparte: await app.evaluate(() => RobotSenecaTercero.contraparteDe('EMPRESAS', { referencia: 'B12345678', nombre: 'Suministros Dobla' })), extracto: extracto, deCorreo: true });
await comprobar('11. empresa que Séneca conoce: el robot escribe el tipo, el número y pulsa la lupa; trae la empresa; modo «Correo electrónico»; sin aviso ámbar', Promise.all([casillas(), noEncuentra()]),
  [[ 'Proveedores', 'Persona jurídica', 'B12345678', '', 'SUMINISTROS DOBLA S.L.', '', '', '', '', extracto, 'Correo electrónico'], [false]]);
await pasar('entrada', { clase: clase, contraparte: await app.evaluate(() => RobotSenecaTercero.contraparteDe('ALUMNADO', { dni: '99999999R', nombre: 'Persona Desconocida' })), extracto: extracto, deCorreo: false });
await comprobar('12. persona que Séneca no conoce: tipo puesto, nombre en «Descripción», el robot lo cuenta (la app lo avisa en ámbar); modo «Entrega en mano»', Promise.all([casillas(), noEncuentra()]),
  [['Alumnado', 'Alumnado', '99999999R', '', '', '', '', '', 'Persona Desconocida', extracto, 'Entrega en mano'], [true]]);
await pasar('salida', { clase: 'Oficios', contraparte: await app.evaluate(() => RobotSenecaTercero.contraparteDe('ADMINISTRACIONES', { clase: 'centro', nombre: 'IES Ejemplo', codigoCentro: '29000001' })), extracto: extracto, via: 'En mano' });
await comprobar('13. otro centro docente: el código de centro y la lupa traen su denominación; sin aviso', Promise.all([casillas(), ambar()]),
  [['Centro Docente', 'Centro', '', '29000001', '', '', '', 'IES EJEMPLO', '', extracto, 'Entrega en mano'], []]);
await pasar('salida', { clase: 'Oficios', contraparte: await app.evaluate(() => RobotSenecaTercero.contraparteDe('ADMINISTRACIONES', { clase: 'organismo', nombre: 'Ayuntamiento de Málaga' })), extracto: extracto, via: 'Correo electrónico' });
await comprobar('14. oficio al Ayuntamiento: «Otros» y el nombre en Descripción, sin lupa ni aviso', Promise.all([casillas(), ambar()]),
  [['Ayuntamiento', 'Otros', '', '', '', '', '', '', 'Ayuntamiento de Málaga', extracto, 'Correo electrónico'], []]);
await pasar('entrada', { clase: clase, contraparte: await app.evaluate(() => RobotSenecaTercero.contraparteDe('', {})), extracto: extracto });
await comprobar('15. asunto de un grupo (sin tercero): procedencia, tipo y número vacíos, sin aviso de fallo', Promise.all([casillas().then((c) => c.slice(0, 3)), ambar()]), [['', '', ''], []]);
await comprobar('16. el robot no ha pulsado ningún botón de guardar', estadoSeneca().then((e) => e.aceptar), []);
await comprobar('17. sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
