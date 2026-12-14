/* Prueba de la fila 949 de docs/COLA.md (docs/949-UN-SOLO-REPARTIDOR-DE-NUMEROS.md):
   los números de asunto y de documento los reparte UN SOLO contador, el programa de Google
   de la cuenta común (apps-script/gestor-correos.gs, `accion: 'numero'`).

   Parte 1 (sin navegador, con `vm`): el programa.
     1. correlativos, de uno en uno, por clase y por año;
     2. `minimo` (lo más alto que conoce el ordenador) lo sube, nunca lo baja;
     3. dos peticiones seguidas (dos ordenadores) nunca reciben el mismo número;
     4. clase o año no válidos, clave mala o sin clave: no da número;
     5. no envía ningún correo y contesta con su versión.
   Parte 2 (navegador de verdad, con el programa de mentira de pruebas/navegador.mjs):
     6. el número que se da es el del programa y se apunta en numeros.json;
     7. dos peticiones a la vez, números distintos;
     8. el programa no contesta: aviso rojo con la frase y no se crea nada;
     9. un programa antiguo: se da como antes, sin volver a preguntar, y «Problemas» lo dice;
    10. sin dirección en este navegador: el aviso lo dice, lleva a Ajustes y no se crea nada. */
import { chromium } from 'playwright';
import fs from 'node:fs';
import vm from 'node:vm';

let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

/* ---------------- parte 1: el programa ---------------- */
const fuenteScript = fs.readFileSync(new URL('../apps-script/gestor-correos.gs', import.meta.url), 'utf8');
function programa() {
  const propiedades = { 'clave-envio': 'CLAVE' };
  const enviados = [];
  const ctx = {
    console,
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => (Object.prototype.hasOwnProperty.call(propiedades, k) ? propiedades[k] : null),
      setProperty: (k, v) => { propiedades[k] = v; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
    ContentService: { MimeType: { JSON: 'JSON' }, createTextOutput: (t) => ({ _t: t, setMimeType() { return this; }, getContent() { return this._t; } }) },
    Session: { getActiveUser: () => ({ getEmail: () => 'admin@centro.es' }), getEffectiveUser: () => ({ getEmail: () => 'admin@centro.es' }), getScriptTimeZone: () => 'Europe/Madrid' },
    Utilities: { formatDate: () => '261214' },
    GmailApp: { createDraft: () => { enviados.push('correo'); return { send() { return { getThread: () => ({ getId: () => 'h' }), getHeader: () => 'm' }; } }; }, getThreadById: () => null, search: () => [] }
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fuenteScript, ctx, { filename: 'gestor-correos.gs' });
  return { ctx, propiedades, enviados };
}
function pedir(p, cuerpo, k) {
  p.ctx.__e = { postData: { contents: JSON.stringify(cuerpo) } };
  if (k) p.ctx.__e.parameter = { k };
  return JSON.parse(vm.runInContext('doPost(__e).getContent()', p.ctx));
}
const orden = (clase, ano, minimo) => ({ clave: 'CLAVE', accion: 'numero', clase, ano, minimo });

console.log('--- 1-3. el programa reparte de uno en uno ---');
{
  const p = programa();
  const a = pedir(p, orden('asuntos', '26', 0));
  const b = pedir(p, orden('asuntos', '26', 0));
  const c = pedir(p, orden('asuntos', '26', 0));
  comprobar('1. correlativos desde el 1', [a.ok, a.numero, b.numero, c.numero], [true, 1, 2, 3]);
  comprobar('1. los documentos llevan su propio contador', pedir(p, orden('documentos', '26', 0)).numero, 1);
  comprobar('1. y otro año empieza otra vez en 1', pedir(p, orden('asuntos', '27', 0)).numero, 1);
  comprobar('2. «minimo» lo sube (el ordenador ya conoce hasta el 810)', pedir(p, orden('asuntos', '26', 810)).numero, 811);
  comprobar('2. «minimo» más bajo no lo baja', pedir(p, orden('asuntos', '26', 5)).numero, 812);
  comprobar('3. dos ordenadores a la vez con el mismo «minimo»: números distintos',
    [pedir(p, orden('documentos', '26', 762)).numero, pedir(p, orden('documentos', '26', 762)).numero], [763, 764]);
  comprobar('5. dice su versión y su cuenta', [a.version, a.cuenta], [fuenteScript.match(/var VERSION_SCRIPT = '([^']*)'/)[1], 'admin@centro.es']);
  comprobar('5. no envía ningún correo', p.enviados, []);
  comprobar('el contador queda guardado en el programa', p.propiedades['numero:asuntos:26'], '812');
}
console.log('--- 4. lo que no vale no da número ---');
{
  const p = programa();
  comprobar('clase desconocida', pedir(p, orden('cosas', '26', 0)).ok, false);
  comprobar('año mal escrito', pedir(p, orden('asuntos', '2026', 0)).ok, false);
  comprobar('clave equivocada', pedir(p, { clave: 'MAL', accion: 'numero', clase: 'asuntos', ano: '26', minimo: 0 }).ok, false);
  comprobar('sin clave', pedir(p, { accion: 'numero', clase: 'asuntos', ano: '26', minimo: 0 }).ok, false);
  comprobar('la clave también vale por ?k=', pedir(p, { accion: 'numero', clase: 'asuntos', ano: '26', minimo: 0 }, 'CLAVE').numero, 1);
  comprobar('un «minimo» absurdo se ignora', pedir(p, orden('asuntos', '26', 'mucho')).numero, 2);
  comprobar('nada de eso ha gastado números en el contador de documentos', p.propiedades['numero:documentos:26'], undefined);
}

/* ---------------- parte 2: la app ---------------- */
const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));
const AA = String(new Date().getFullYear()).slice(2);
const A = (n) => 'A' + AA + '-' + String(n).padStart(4, '0');
const D = (n) => 'D' + AA + '-' + String(n).padStart(5, '0');

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 950 } });
const errores = [];
pagina.on('console', m => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1 && m.text().indexOf('Failed to fetch') === -1) errores.push(m.text()); });
pagina.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript(preparacion);
await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');
await pagina.click('#btn-abiertos');
await pagina.click('#btn-archivo');
await pagina.fill('#campo-usuario', 'Francisco');
await pagina.waitForSelector('#btn-entrar:not([disabled])');
await pagina.evaluate(async () => {
  const csv = [
    'Alumno/a;Nº Id. Escolar;Curso;Unidad;Año de la matrícula;Estado Matrícula;Fecha de nacimiento;Teléfono del tutor;Correo del tutor',
    'Aguilar Ponce, Marina;1140233;2º de E.S.O.;2º B;2026;Matriculada;14/03/2013;600111222;tutor.marina@correo.es'
  ].join('\r\n') + '\r\n';
  const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR', { create: true });
  const d = await g.getDirectoryHandle('datos', { create: true });
  d._hijos.set('RegAlum.csv', window.__disco.fich('RegAlum.csv', csv));
});
await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');
await pagina.evaluate(() => {
  window.__avisos = [];
  const o = U.aviso;
  U.aviso = function (m, t, a) { window.__avisos.push(String(m)); return o.apply(this, arguments); };
});

const reservar = (clase, esperado) => pagina.evaluate(async ([c, e]) => {
  try { const r = await Numeros.reservar(c, e || ''); return { numero: r.numero, cambio: r.cambio }; }
  catch (err) { return { error: err.message, boton: err.accion ? err.accion.boton : '' }; }
}, [clase, esperado]);
const contador = (clase) => pagina.evaluate(async (c) => {
  const j = (await Carpetas.leerJson(App.E.gestor, 'numeros.json')) || {};
  return (j[c] || {})[Numeros.anoDe()];
}, clase);
const llamadas = () => pagina.evaluate(() => window.__programaNumeros.llamadas.length);
const modo = (m) => pagina.evaluate((x) => { window.__programaNumeros.modo = x; }, m);

console.log('--- 6. el número es el del programa ---');
comprobar('un asunto: el 1 del programa', await reservar('asuntos'), { numero: A(1), cambio: false });
comprobar('un documento: el 1 del programa', await reservar('documentos'), { numero: D(1), cambio: false });
comprobar('lo apunta en numeros.json (historia y respaldo)', [await contador('asuntos'), await contador('documentos')], [1, 1]);
comprobar('el programa recibió los dos pedidos', await llamadas(), 2);
comprobar('el siguiente asunto es el 2', (await reservar('asuntos')).numero, A(2));
await pagina.evaluate(async () => {   /* otro ordenador ha subido el contador de documentos por fuera */
  const j = (await Carpetas.leerJson(App.E.gestor, 'numeros.json')) || { asuntos: {}, documentos: {} };
  j.documentos[Numeros.anoDe()] = 40;
  await Carpetas.guardarJson(App.E.gestor, 'numeros.json', j);
});
comprobar('con lo que conoce este ordenador por delante, el programa sigue desde ahí', (await reservar('documentos')).numero, D(41));
comprobar('si el esperado ya no es el que sale, lo dice (cambio)', await reservar('asuntos', A(2)), { numero: A(3), cambio: true });

console.log('--- 7. dos peticiones a la vez ---');
const dos = await pagina.evaluate(async () => {
  const r = await Promise.all([Numeros.reservar('documentos', ''), Numeros.reservar('documentos', ''), Numeros.reservar('documentos', '')]);
  return r.map(x => x.numero);
});
comprobar('tres números distintos y seguidos', dos, [D(42), D(43), D(44)]);

console.log('--- 8. el programa no contesta ---');
await modo('sin-respuesta');
const antes = await contador('asuntos');
const fallo = await reservar('asuntos');
comprobar('lanza el aviso entero, con su frase', /^No he podido pedir el número al programa de Google: .+\. No se ha guardado nada; vuelve a intentarlo\.$/.test(fallo.error || ''), true);
comprobar('no se ha gastado ningún número', await contador('asuntos'), antes);
async function nuevoAsunto() {
  await pagina.click('.pestana[data-pantalla="nuevo"]');
  await pagina.click('#categorias-lista .categoria-boton:nth-child(1)');
  const boton = pagina.getByRole('button', { name: 'MATRICULA', exact: true });
  if (!(await boton.isVisible())) {
    const ver = pagina.locator('#btn-ver-tipos');
    if (await ver.isVisible() && /^Ver todos/.test((await ver.textContent()).trim())) await ver.click();
  }
  await boton.click();
  await pagina.fill('#buscar-tercero', 'marina');
  await pagina.waitForSelector('#resultados-tercero .resultado');
  await pagina.click('#resultados-tercero .resultado');
  await pagina.fill('#campo-fecha', '2026-09-07');
  await pagina.waitForFunction(() => /^\d{6} A\d{2}-\d{4} /.test(document.getElementById('vista-nombre').textContent));
}
const carpetas = () => pagina.evaluate(async () => {
  const n = []; for await (const p of window.__disco.abiertos.entries()) n.push(p[0]);
  return n.filter(x => x[0] !== '_' && /MATRICULA/.test(x)).sort();
});
await nuevoAsunto();
await pagina.evaluate(() => { window.__avisos.length = 0; });
await pagina.click('#btn-crear');
await pagina.waitForTimeout(800);
if (await pagina.locator('#capa:not(.oculto)').count()) {
  const crear = pagina.locator('#capa button').filter({ hasText: /Crear/ }).first();
  if (await crear.count()) await crear.click();
  await pagina.waitForTimeout(800);
}
comprobar('«Crear» enseña el aviso rojo', await pagina.evaluate(() => window.__avisos.filter(a => /programa de Google/.test(a)).length), 1);
comprobar('y no crea ninguna carpeta', await carpetas(), []);
comprobar('ni se queda en la ficha', await pagina.locator('#pantalla-asunto:not(.oculto)').count(), 0);

console.log('--- 9. un programa antiguo (sin la orden) ---');
await modo('antiguo');
const nAntes = await llamadas();
comprobar('se da como hasta ahora (el siguiente libre)', await reservar('asuntos'), { numero: A(4), cambio: false });
comprobar('y el contador local avanza', await contador('asuntos'), 4);
comprobar('la app sabe que el programa está sin poner al día', await pagina.evaluate(() => CorreoEnviar.scriptDesactualizado()), true);
const nDespues = await llamadas();
comprobar('preguntó una vez', nDespues - nAntes, 1);
comprobar('la siguiente vez ya no pregunta', [(await reservar('asuntos')).numero, (await llamadas()) - nDespues], [A(5), 0]);
const que = await pagina.evaluate(() => ProblemasTextos.script().que);
comprobar('«Problemas» lo dice', que.indexOf('El programa de Google está sin poner al día: los números se siguen dando como antes y pueden repetirse si trabajáis los dos a la vez.') !== -1, true);

console.log('--- 10. sin dirección del programa en este navegador ---');
await modo('normal');
await pagina.evaluate(() => { window.localStorage.removeItem('gestor-envio-correo'); window.localStorage.removeItem('gestor-envio-script-version'); });
const sinDir = await reservar('documentos');
comprobar('el aviso dice que falta la dirección y dónde se pone',
  /dirección del programa.*Ajustes → Enviar correo\. No se ha guardado nada; vuelve a intentarlo\.$/.test(sinDir.error || ''), true);
comprobar('lleva un botón a Ajustes', sinDir.boton, 'Ir a «Enviar correo»');
await pagina.evaluate(() => { window.__avisos.length = 0; U.fallo('No he podido dar número', Object.assign(new Error('No he podido pedir el número al programa de Google: falta. No se ha guardado nada; vuelve a intentarlo.'), { sinNumero: true, accion: { boton: 'Ir a «Enviar correo»', alPulsar: () => CorreoEnviar.irAAjustes() } })); });
comprobar('U.fallo enseña solo la frase, sin repetir el comienzo', await pagina.evaluate(() => window.__avisos[0]),
  'No he podido pedir el número al programa de Google: falta. No se ha guardado nada; vuelve a intentarlo.');
await pagina.click('#mensajes .mensaje-boton');
await pagina.waitForSelector('#pantalla-ajustes:not(.oculto)');
comprobar('el botón lleva a Ajustes', await pagina.locator('#pantalla-ajustes:not(.oculto)').count(), 1);

comprobar('sin errores de consola', errores, []);
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
