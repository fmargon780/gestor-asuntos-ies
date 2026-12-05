/* Prueba de la fila 869 (docs/869-CORREOS-DE-ASUNTOS-CERRADOS.md): un correo o un documento de «Por clasificar» que nombra un asunto ya
   CERRADO (archivado: su ficha ya no está en asuntos.json, solo en el índice del ARCHIVO) se reconoce igual que uno abierto: «Es de»,
   «asunto cerrado», «Reabrir y guardar aquí» y «Guardar sin reabrir». Por el número en el asunto del correo, por el hilo (aunque cambien
   el asunto) y por el número en el nombre de un PDF suelto. Si encajan un abierto y un cerrado, manda el abierto; sin nada, como siempre.
   Copia de pruebas (demo), Chromium real: nunca se tocan datos reales. Juego: js/demo/datos-propuesta-de-asunto.js (certificado archivado
   de Sara Ibarra, dos correos y un PDF suelto que lo nombran). */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1700, height: 1100 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1&latido=hoy');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);

const CERRADO = await p.evaluate(async () => {
  const r = await IndiceArchivo.leerDisco({ todos: true });
  const e = r.datos.asuntos.filter((x) => /Ibarra Nieto, Sara/.test(x.tercero || ''))[0];
  return e && { nombre: e.nombre, numero: e.numero, hilos: e.hilos };
});
console.log('--- 0. el índice del ARCHIVO guarda el número y el hilo del cerrado ---');
comprobar('0a. el cerrado tiene número y su hilo (solo id y matrículas)', [!!(CERRADO && CERRADO.numero), CERRADO && CERRADO.hilos],
  [true, [{ id: 'demo-hilo-cerrado', matriculas: ['<demo-cerrado-1@correo-demo.es>'] }]]);
comprobar('0b. su ficha ya no está en asuntos.json', await p.evaluate((n) => !!App.E.registro.asuntos[n], CERRADO.nombre), false);

console.log('--- 1. la pieza, sola ---');
const sola = await p.evaluate(async (c) => {
  await CerradosReconocer.cargado();
  const abierto = Object.keys(App.E.registro.asuntos).filter((k) => /MATRICULA Aguilar Ponce, Pablo/.test(k))[0];
  const numAbierto = App.E.registro.asuntos[abierto].numero;
  const de = (r) => r && [r.nombre === c.nombre ? 'CERRADO' : r.nombre === abierto ? 'ABIERTO' : r.nombre, r.ficha.estado || 'abierto'];
  return {
    numero: de(Bandeja.asuntoPorNumeroEnElTexto('Asunto ' + c.numero + ' gracias')),
    pegado: de(Bandeja.asuntoPorNumeroEnElTexto('X' + c.numero + 'Y')),
    cortado: de(Bandeja.asuntoPorNumeroEnElTexto('Asunto ' + c.numero.slice(0, -1))),
    losDos: de(Bandeja.asuntoPorNumeroEnElTexto(c.numero + ' y ' + numAbierto)),
    losDosAlReves: de(Bandeja.asuntoPorNumeroEnElTexto(numAbierto + ' y ' + c.numero)),
    hilo: de(Bandeja.asuntoDelHilo('demo-hilo-cerrado')),
    matricula: de(Bandeja.asuntoDeLaMatricula(['<demo-cerrado-1@correo-demo.es>'])),
    nada: de(Bandeja.asuntoDeEsteCorreo({ id: 'x', asunto: 'Una consulta cualquiera', texto: 'Sin número ni nada.', matriculas: [] })),
    ficha: Bandeja.asuntoPorNumeroEnElTexto(c.numero).ficha
  };
}, CERRADO);
comprobar('1a. el número de un cerrado lo encuentra, con estado cerrado', sola.numero, ['CERRADO', 'cerrado']);
comprobar('1b. el número tiene que ir suelto y entero (pegado a letras o cortado, no)', [sola.pegado, sola.cortado], [null, null]);
comprobar('1c. si encajan un abierto y un cerrado, manda el abierto (en cualquier orden)', [sola.losDos, sola.losDosAlReves], [['ABIERTO', 'abierto'], ['ABIERTO', 'abierto']]);
comprobar('1d. el hilo y la matrícula del cerrado', [sola.hilo, sola.matricula], [['CERRADO', 'cerrado'], ['CERRADO', 'cerrado']]);
comprobar('1e. sin nada que lo nombre, no reconoce nada', sola.nada, null);
comprobar('1f. la ficha lleva lo que necesita reabrir (categoría y carpeta del tercero)', [sola.ficha.categoria, /Ibarra Nieto, Sara/.test(sola.ficha.tercero)], ['ALUMNADO', true]);

console.log('--- 2. la bandeja de correos ---');
await p.evaluate(() => App.ir('abiertos'));
await p.click('.panel[data-vista="clasificar"]');
await p.waitForSelector('#lista-sueltos .tarjeta-suelto');
await p.evaluate(async () => { await Bandeja.mirarDeNuevo(true); BandejaPantalla.desplegar(); });
await p.waitForFunction(() => document.querySelectorAll('#bandeja-correos .tarjeta-correo').length >= 5, null, { timeout: 30000 });
const tarjetaCorreo = (texto) => p.locator('#bandeja-correos .tarjeta-correo').filter({ hasText: texto });
const limpio = (t) => (t || '').replace(/\s+/g, ' ').trim();
async function delCorreo(texto) {
  const t = tarjetaCorreo(texto);
  return {
    es: limpio(await t.locator('.propuesta-correo').first().textContent()),
    botones: await t.locator('.acciones > button').evaluateAll((b) => b.map((x) => x.textContent + (x.classList.contains('boton-principal') ? '*' : '')))
  };
}
await p.waitForFunction(() => /Es de/.test((document.querySelector('#bandeja-correos .tarjeta-correo .propuesta-correo') || {}).textContent || '') ||
  Array.from(document.querySelectorAll('#bandeja-correos .propuesta-correo')).some((x) => /asunto cerrado/.test(x.textContent)), null, { timeout: 20000 });
const porNumero = await delCorreo('Certificado de Sara: ');
comprobar('2a. el correo con el número del cerrado dice «Es de», «asunto cerrado» y el porqué', porNumero.es,
  'Es de' + CERRADO.nombre + ' · asunto cerrado · por el número');
comprobar('2b. ofrece «Reabrir y guardar aquí» (principal) y «Guardar sin reabrir»', porNumero.botones.slice(0, 2), ['Reabrir y guardar aquí*', 'Guardar sin reabrir']);
const porHilo = await delCorreo('Otra cosa que se me olvidó');
comprobar('2c. la respuesta con el asunto cambiado se reconoce por el hilo', porHilo.es, 'Es de' + CERRADO.nombre + ' · asunto cerrado · responde a nuestro correo');
comprobar('2d. y ofrece lo mismo', porHilo.botones.slice(0, 2), ['Reabrir y guardar aquí*', 'Guardar sin reabrir']);
const sinNada = await delCorreo('Solicitud de certificado de escolaridad');
comprobar('2e. un correo que no nombra ningún cerrado sigue como siempre (sin «asunto cerrado»)', /asunto cerrado/.test(sinNada.es), false);

console.log('--- 3. «Por clasificar» ---');
const SUELTO = 'Petición de otra copia ' + CERRADO.numero + '.pdf';
await p.waitForFunction((n) => document.querySelector('.tarjeta-suelto[data-suelto="' + n + '"] .propuesta-numero'), SUELTO, { timeout: 20000 });
const suelto = await p.evaluate((n) => {
  const t = document.querySelector('.tarjeta-suelto[data-suelto="' + n + '"]');
  return { es: t.querySelector('.propuesta-numero').textContent.replace(/\s+/g, ' ').trim(),
    botones: Array.from(t.querySelectorAll('.acciones > button')).map((b) => b.textContent + (b.classList.contains('boton-principal') ? '*' : '')) };
}, SUELTO);
comprobar('3a. el documento con el número del cerrado dice «Es de» y «asunto cerrado»', suelto.es, 'Es de' + CERRADO.nombre + ' · asunto cerrado · por el número');
comprobar('3b. ofrece reabrir y guardar sin reabrir, y «Crear asunto con él» sigue ahí sin destacar', suelto.botones,
  ['Reabrir y guardar aquí*', 'Guardar sin reabrir', 'Crear asunto con él', 'Guardar en un asunto']);

console.log('--- 4. nunca se guarda sin pulsar ---');
comprobar('4. el documento sigue en «Por clasificar» y el correo en la bandeja', await p.evaluate(async (n) => [
  await App.E.abiertos.getFileHandle(n).then(() => true, () => false), Bandeja.correos().length >= 5], SUELTO), [true, true]);

console.log('--- 5. «Reabrir y guardar aquí» pide reabrir ese asunto ---');
await p.evaluate(() => { window.__reabiertos = []; App.reabrirAsunto = async (pedido) => { window.__reabiertos.push([pedido.nombre, pedido.ficha.categoria]); }; });
await p.click('.tarjeta-suelto[data-suelto="' + SUELTO + '"] [data-accion-suelto="numero-reabrir"]');
await p.waitForTimeout(1500);
comprobar('5. se pide reabrir el cerrado, con su categoría', await p.evaluate(() => window.__reabiertos), [[CERRADO.nombre, 'ALUMNADO']]);

console.log('--- 6. una sola lectura del índice por pintada ---');
const lecturas = await p.evaluate(async () => {
  CerradosReconocer.olvidar();
  let n = 0; const comoEra = IndiceArchivo.leerDisco; IndiceArchivo.leerDisco = function () { n++; return comoEra.apply(this, arguments); };
  for (let i = 0; i < 6; i++) CerradosReconocer.asegurar(); BandejaPantalla.desplegar(); await App.pintarSueltos();
  await CerradosReconocer.cargado();
  Bandeja.asuntoPorNumeroEnElTexto('A26-0001'); Bandeja.asuntoDelHilo('z'); BandejaPantalla.desplegar();
  await new Promise((r) => setTimeout(r, 800));
  IndiceArchivo.leerDisco = comoEra;
  return n;
});
comprobar('6. seis peticiones y dos pintadas, una sola lectura', lecturas, 1);

console.log('--- 7. «Guardar sin reabrir»: la nota y el hilo van a la ficha de su carpeta, no a asuntos.json ---');
await p.evaluate(() => { Navegacion.avisoAnadido = function () {}; });
await tarjetaCorreo('Certificado de Sara: ').locator('.acciones > button', { hasText: 'Guardar sin reabrir' }).click();
await p.waitForFunction(() => !Bandeja.correos().some((x) => x.datos.id === 'demo-correo-6'), null, { timeout: 20000 });
await p.waitForTimeout(1500);
const despues = await p.evaluate(async (c) => {
  await App.cargarRegistro();
  const r = await IndiceArchivo.leerDisco({ todos: true });
  const entrada = r.datos.asuntos.filter((x) => x.nombre === c.nombre)[0];
  const carpeta = (await Carpetas.bajar(App.E.archivo, [entrada.categoria, entrada.tercero], false));
  const dentro = await carpeta.getDirectoryHandle(c.nombre);
  const ficha = await FichaArchivo.leer(dentro);
  return {
    enRegistro: !!App.E.registro.asuntos[c.nombre],
    notaDelCorreo: (ficha.notas || []).some((n) => n.auto && n.correo === 'demo-correo-6'),
    hiloEnFicha: (ficha.hilos || []).map((h) => h.id).sort(),
    hiloEnIndice: (entrada.hilos || []).map((h) => h.id).sort(),
    ficheros: (await Carpetas.ficheros(dentro)).length
  };
}, CERRADO);
comprobar('7a. no se crea una ficha suelta en asuntos.json', despues.enRegistro, false);
comprobar('7b. el hilo queda en la ficha de la carpeta y en el índice (y el antiguo sigue en el índice)', [despues.hiloEnFicha, despues.hiloEnIndice],
  [['demo-correo-6'], ['demo-correo-6', 'demo-hilo-cerrado']]);
comprobar('7c. la nota del correo queda en la ficha de la carpeta', despues.notaDelCorreo, true);
comprobar('7d. el correo ya no está en la bandeja y su PDF entró en la carpeta', [await p.evaluate(() => Bandeja.correos().some((x) => x.datos.id === 'demo-correo-6')), despues.ficheros > 0], [false, true]);

comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallo(s)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
