/* Prueba de la fila 966 de docs/COLA.md (docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md): las tareas de un asunto de grupo, persona a persona.
   Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1): el asunto «GRUPO Abono de transporte» (seis personas, Vera sin correo y con
   una matrícula ya abierta) y su lista de tareas: generar, registrar, enviar, avisar, recoger, entregar, abrir otro asunto (cuentan por persona) y llamar (una vez). */
import { chromium } from 'playwright';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const DIRECCION = BASE + '?demo=1&auto=1&aula=1';
let fallos = 0, ultimo = 'el principio';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 280000).unref();
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa, ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); } else console.log('bien   ' + titulo);
}
const errores = [];
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const p = await (await navegador.newContext({ viewport: { width: 1500, height: 1200 } })).newPage();
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await p.goto(DIRECCION);
await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await p.waitForFunction(() => App.E.listaAbiertos.some((a) => AsuntoDeGrupo.esGrupo(a) && /TAREAS DE GRUPO/.test(App.tipoDeAsunto(a))), null, { timeout: 40000 });
const GRUPO = await p.evaluate(async () => {
  const a = App.E.listaAbiertos.filter((x) => AsuntoDeGrupo.esGrupo(x) && /TAREAS DE GRUPO/.test(App.tipoDeAsunto(x)))[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, 'TAREAS DE GRUPO LISTA');
  return a;
});
async function abrirFicha(clave) {
  await p.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await p.waitForTimeout(400);
  await p.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await p.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await p.waitForTimeout(900);
}
const fila = (n) => p.locator('#ficha-guia .ash-tarea').nth(n);
const cuentas = () => p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => ((x.querySelector('.tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim()));
const esperarCuenta = (n, texto) => p.waitForFunction(([i, t]) => (((document.querySelectorAll('#ficha-guia .ash-tarea')[i] || document).querySelector('.tg-cuenta') || {}).textContent || '').replace(/\s+/g, ' ').trim() === t, [n, texto], { timeout: 25000 });
const hechas = () => p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')].map((x) => x.classList.contains('hecha')));
async function desplegar(n) { const b = fila(n).locator('.tg-cuenta'); if ((await b.getAttribute('aria-expanded')) !== 'true') await b.click(); await p.waitForFunction((i) => !!document.querySelectorAll('#ficha-guia .ash-tarea')[i].querySelector('.tg-detalle'), n, { timeout: 10000 }); }
const faltan = (n) => p.evaluate((i) => [...document.querySelectorAll('#ficha-guia .ash-tarea')[i].querySelectorAll('.tg-lista')[0].querySelectorAll('li')].map((l) => l.querySelector('.tg-nombre').textContent.trim()), n);
async function dialogo(aceptar) { await p.waitForSelector('#capa:not(.oculto)'); if (aceptar) await p.click('#cuadro-aceptar'); }

await abrirFicha(GRUPO);
await esperarCuenta(0, '0 de 6 ▾');
console.log('--- la cuenta «N de M ▾» ---');
await comprobar('1. Generar, Enviar, Avisar, Recoger, Entregar y Abrir otro asunto cuentan «0 de 6»; la última, Llamar (una sola vez), no lleva cuenta',
  cuentas(), ['0 de 6 ▾', '0 de 6 ▾', '0 de 6 ▾', '0 de 6 ▾', '0 de 6 ▾', '0 de 6 ▾', '0 de 6 ▾', '0 de 6 ▾', '']);
await comprobar('2. Registrar sin la casilla de la tarjeta: «Falta: marcar que se registran por persona» y sin botón',
  p.evaluate(() => { const f = document.querySelectorAll('#ficha-guia .ash-tarea')[1]; return [(f.querySelector('.ay-falta') || {}).textContent, !!f.querySelector('.ay-boton')]; }), ['Falta: marcar que se registran por persona', false]);

console.log('--- desplegar, «No le toca» y devolver ---');
await desplegar(3);
await comprobar('3. «Faltan» lista a las seis; Vera sale «sin dirección» con «Escribir su correo»',
  p.evaluate(() => { const li = [...document.querySelectorAll('#ficha-guia .ash-tarea')[3].querySelectorAll('.tg-lista')[0].querySelectorAll('li')]; return [li.length, li.filter((l) => l.querySelector('.tg-sin')).map((l) => l.querySelector('.tg-nombre').textContent.trim()), li.filter((l) => l.querySelector('[data-tg-correo]')).length]; }),
  [6, ['Gallardo Reyes, Vera'], 1]);
await desplegar(4);
await comprobar('3. en Recoger nadie sale «sin dirección»', p.evaluate(() => document.querySelectorAll('#ficha-guia .ash-tarea')[4].querySelectorAll('.tg-sin').length), 0);
await fila(4).locator('[data-tg-notoca]').first().click();
await dialogo(false);
await p.fill('#tg-nota', 'avisada por teléfono');
await p.click('#cuadro-aceptar');
await esperarCuenta(4, '0 de 5 ▴');
await comprobar('4. «No le toca» con nota: la cuenta pasa a «0 de 5» y la persona sale en «No le toca» con su nota',
  p.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea')[4].querySelectorAll('.tg-lista')[1].querySelectorAll('li')].map((l) => l.textContent.replace(/\s+/g, ' ').trim())),
  ['Castro Reina, Noa · avisada por teléfono Volver a «Faltan»']);
await fila(4).locator('[data-tg-devolver]').click();
await esperarCuenta(4, '0 de 6 ▴');
await comprobar('4. pulsar a la persona sacada la devuelve a «Faltan»', (await faltan(4)).length, 6);

console.log('--- Recoger: la ventana con casillas, solo las que faltan ---');
await fila(4).locator('.ay-boton').click();
await dialogo(false);
await comprobar('5. la ventana lista a las seis, todas marcadas', p.evaluate(() => [document.querySelectorAll('#cuadro-cuerpo .tg-marca').length, document.querySelectorAll('#cuadro-cuerpo .tg-marca:checked').length]), [6, 6]);
await p.evaluate(() => { const c = document.querySelectorAll('#cuadro-cuerpo .tg-marca'); for (let i = 2; i < c.length; i++) c[i].checked = false; });
await p.click('#cuadro-aceptar');
await esperarCuenta(4, '2 de 6 ▴');
await comprobar('5. se apuntan solo las marcadas: «2 de 6» y la tarea sigue sin hacer', [(await faltan(4)).length, (await hechas())[4]], [4, false]);
await fila(4).locator('.ay-boton').click();
await dialogo(false);
await comprobar('5. la segunda vez la ventana solo lista las 4 que faltan', p.evaluate(() => document.querySelectorAll('#cuadro-cuerpo .tg-marca').length), 4);
await p.click('#cuadro-aceptar');
await esperarCuenta(4, '6 de 6 ▴');
await p.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea')[4].classList.contains('hecha'), null, { timeout: 20000 });
await comprobar('6. con las seis hechas la tarea queda hecha, con su línea «Hecho para 6 personas»', p.evaluate(() => ((document.querySelectorAll('#ficha-guia .ash-tarea')[4].querySelector('.ay-hecha-linea, .guion-hecha-linea') || {}).textContent || '').slice(0, 21)), 'Hecho para 6 personas');

console.log('--- añadir una persona: la tarea vuelve a sin hacer ---');
await p.evaluate(async (c) => { await App.anotarLista(c, 'relacionados', { anadir: [{ categoria: 'ALUMNADO', nombre: 'Prueba Nueva, Ana 2100099' }] }); await TareaGrupo.alAnadirPersona(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]); }, GRUPO);   /* sin repintar a mano: lo hace alAnadirPersona, como al añadir desde la tarjeta */
await esperarCuenta(4, '6 de 7 ▴');
await p.waitForFunction(() => !document.querySelectorAll('#ficha-guia .ash-tarea')[4].classList.contains('hecha'), null, { timeout: 20000 });
await comprobar('7. con una persona más, «6 de 7» y la tarea vuelve a sin hacer', (await hechas())[4], false);
await p.evaluate(async (c) => { await App.anotarLista(c, 'relacionados', { quitar: [{ categoria: 'ALUMNADO', nombre: 'Prueba Nueva, Ana 2100099' }] }); AsuntoSinHitos.repintar(); }, GRUPO);
await esperarCuenta(4, '6 de 6 ▴');
await p.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea')[4].classList.contains('hecha'), null, { timeout: 20000 });
await comprobar('7. al quitarla deja de contar y la tarea vuelve a quedar hecha', (await hechas())[4], true);

console.log('--- dos ordenadores a la vez: no se pierde nada ---');
await comprobar('8. dos apuntes a la vez, de dos personas, quedan los dos',
  p.evaluate(async (c) => {
    const g = { id: 'tg-d6' }, a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0];
    await Promise.all([TareaGrupo.marcar(a, g, ['ALUMNADO|' + a.ficha.relacionados[0].nombre.replace(/^ALUMNADO\|/, '')], 'hecho', 'a'), TareaGrupo.marcar(a, g, [a.ficha.relacionados[1].categoria + '|' + a.ficha.relacionados[1].nombre], 'hecho', 'b')]);
    return App.E.registro.asuntos[c].marcasPorPersona.filter((m) => m.tarea === 'tg-d6').length;
  }, GRUPO), 2);

console.log('--- Avisar: la plantilla de la tarea y lo que cuenta ---');
await p.evaluate(() => { window.__aviso = null; GrupoEnviarPantalla.abrir = async (a, op) => { window.__aviso = op; }; });
await fila(3).locator('.ay-boton').click();
await p.waitForFunction(() => window.__aviso, null, { timeout: 10000 });
await comprobar('9. «Avisar» abre «Enviar un aviso…» con la plantilla de la tarea y sin las que no les toca', p.evaluate(() => [window.__aviso.aviso, window.__aviso.plantilla, window.__aviso.tarea, window.__aviso.excluir]), [true, 'pl-demo-gr-aviso', await fila(3).getAttribute('data-id'), []]);
await p.evaluate(async (c) => {
  const f = App.E.registro.asuntos[c], quien = App.E.usuario || 'Revisor', cuando = new Date().toISOString();
  await App.anotarLista(c, 'avisosEnBloque', { anadir: [{ id: 'avT1', asunto: 'Transferencia', cuando, quien, texto: 'hola', plantilla: 'pl-demo-gr-aviso', tarea: '' }], identidad: (x) => x.id });
  await App.anotarLista(c, 'enviosPorPersona', { anadir: f.relacionados.slice(0, 3).map((r) => ({ persona: r.categoria + '|' + r.nombre, aviso: 'avT1', correo: 'x@correo-demo.es', cuando, quien })), identidad: (x) => x.persona + '|' + x.aviso });
  AsuntoSinHitos.repintar();
}, GRUPO);
await esperarCuenta(3, '3 de 6 ▴');
await comprobar('10. un aviso mandado desde la tarjeta con la plantilla de la tarea cuenta para la tarea: «3 de 6»', cuentas().then((c) => c[3]), '3 de 6 ▴');

console.log('--- Generar y Enviar: lo que ya hay en la carpeta ---');
await p.evaluate(async (c) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0], carpeta = await App.E.abiertos.getDirectoryHandle(c), f = App.E.registro.asuntos[c], fecha = new Date().toISOString().slice(0, 10), hechos = [];
  for (let i = 0; i < 2; i++) {
    const texto = f.relacionados[i].nombre, numeroDoc = (await Numeros.reservar('documentos', '')).numero;
    const nombre = Nombres.montarDocumento({ fecha, tipo: 'CERTIFICADO', curso: texto, extension: 'docx', numeroDoc });
    await Carpetas.escribirBytes(carpeta, nombre, new Uint8Array([80, 75, 3, 4]), 'application/octet-stream');
    await DocumentosDatos.anotar(c, numeroDoc, { tipo: 'CERTIFICADO', fecha, texto, campos: [], valores: {}, registros: [], generadoDe: 'plt|' + f.relacionados[i].categoria + '|' + f.relacionados[i].nombre, hito: '' });
    hechos.push(nombre);
  }
  await App.anotarLista(c, 'enviosPorPersona', { anadir: [{ documento: hechos[0], correo: 'x@correo-demo.es', cuando: new Date().toISOString(), quien: 'Revisor' }], identidad: (x) => x.documento + '|' + x.correo });
  AsuntoSinHitos.repintar();
}, GRUPO);
await esperarCuenta(0, '2 de 6 ▾');
await comprobar('11. Generar cuenta las dos con su documento y Enviar solo la que ya salió', cuentas().then((c) => [c[0], c[2]]), ['2 de 6 ▾', '1 de 6 ▾']);
await comprobar('11. con la tarea sin hacer, Generar ofrece su botón «Generar»', p.evaluate(() => (document.querySelectorAll('#ficha-guia .ash-tarea')[0].querySelector('.ay-boton') || {}).textContent), 'Generar');


console.log('--- los botones trabajan solo con las que faltan ---');
await p.evaluate(() => { window.__gen = null; GenerarParaRelacionados.generar = async (a, pl, h, op) => { window.__gen = { plantilla: pl.nombre, claves: op && op.soloClaves }; }; });
await fila(0).locator('.ay-boton').click();
await p.waitForFunction(() => window.__gen, null, { timeout: 10000 });
await comprobar('12. «Generar» usa «Generar para todos» solo con las 4 que faltan', p.evaluate(() => [window.__gen.plantilla, window.__gen.claves.length]), ['Justificante del abono', 4]);
await desplegar(2);
await fila(2).locator('[data-tg-notoca]').first().click();
await dialogo(false); await p.click('#cuadro-aceptar');
await esperarCuenta(2, '1 de 5 ▴');
await p.evaluate(() => { window.__aviso = null; });
await fila(2).locator('.ay-boton').click();
await p.waitForFunction(() => window.__aviso, null, { timeout: 10000 });
await comprobar('13. «Enviar» abre «Enviar…» de la tarjeta con el trabajo, dejando fuera a quien no le toca', p.evaluate(() => [window.__aviso.trabajo, window.__aviso.excluir.length]), ['plt', 1]);

console.log('--- Abrir otro asunto: uno por persona ---');
await p.evaluate(() => {
  window.__creados = 0; window.__corte = false;
  const orig = App.crearAsuntoDelFormulario;
  App.crearAsuntoDelFormulario = async function () { const r = await orig.apply(this, arguments); window.__creados++; if (window.__creados === 2) window.__corte = true; return r; };
  const op = Numeros.proximo;
  Numeros.proximo = function (k) { if (window.__corte && k === 'asuntos') return Promise.reject(new Error('Google no da más números')); return op.apply(this, arguments); };
});
await fila(6).locator('.ay-boton').click();
await dialogo(false);
await comprobar('14. antes de crear enseña quién ya tiene un asunto abierto (se une) y quién no (se crea)',
  p.evaluate(() => { const t = document.getElementById('cuadro-cuerpo').textContent.replace(/\s+/g, ' '); return [/Ya tienen un asunto abierto \(se unen, sin crear nada\) \(1\)/.test(t), /Gallardo Reyes, Vera/.test(t), /No lo tienen \(se crea uno por persona\) \(5\)/.test(t)]; }), [true, true, true]);
await p.click('#cuadro-aceptar');
await p.waitForFunction(() => window.__corte && document.querySelector('#aviso, .aviso-malo, .aviso') && /Se han abierto/.test(document.body.textContent), null, { timeout: 60000 });
await p.waitForTimeout(1500);
await abrirFicha(GRUPO);
await comprobar('15. con el corte a mitad se quedan los creados y la cuenta dice cuántos faltan: «3 de 6» y el botón pasa a «Seguir creando»',
  p.evaluate(() => [(document.querySelectorAll('#ficha-guia .ash-tarea')[6].querySelector('.tg-cuenta') || {}).textContent.replace(/\s+/g, ' ').trim().replace(/ [▾▴]$/, ''), (document.querySelectorAll('#ficha-guia .ash-tarea')[6].querySelector('.ay-boton') || {}).textContent]), ['3 de 6', 'Seguir creando']);
await p.evaluate(() => { window.__corte = false; });
await fila(6).locator('.ay-boton').click();
await dialogo(true);
await esperarCuenta(6, '6 de 6 ▾');
await abrirFicha(GRUPO);
await p.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea')[6].classList.contains('hecha'), null, { timeout: 30000 });
await comprobar('16. «Seguir creando» termina las que faltaban: «6 de 6» y la tarea hecha', [await cuentas().then((c) => c[6]), (await hechas())[6]], ['6 de 6 ▾', true]);
await comprobar('16. el asunto de grupo lleva «Sigue en» con los seis y cada uno «Viene de» el del grupo',
  p.evaluate((c) => { const f = App.E.registro.asuntos[c], num = f.numero; const nuevos = (f.sigueEn || []); const vienen = Object.keys(App.E.registro.asuntos).filter((k) => App.E.registro.asuntos[k].vieneDe === num).length; return [nuevos.length, vienen]; }, GRUPO), [6, 6]);

console.log('--- «Por liquidar» y las tareas de una sola vez ---');
await comprobar('17. añadir una persona a un grupo en «Por liquidar» lo devuelve a «En Administración»',
  p.evaluate(async (c) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === c)[0]; await PorLiquidar.pasar(a, { auto: true, sinRepintar: true }); const antes = PorLiquidar.estaPorLiquidar(a); await TareaGrupo.alAnadirPersona(a); return [antes, PorLiquidar.estaPorLiquidar(a)]; }, GRUPO), [true, false]);
await comprobar('18. Llamar (una sola vez) y un asunto que no es de grupo no llevan cuenta por persona',
  p.evaluate(() => [TareaGrupo.cuenta(App.E.listaAbiertos.filter((x) => AsuntoDeGrupo.esGrupo(x))[0], { ayuda: { tipo: 'llamar' } }), TareaGrupo.cuenta(App.E.listaAbiertos.filter((x) => !AsuntoDeGrupo.esGrupo(x))[0], { ayuda: { tipo: 'entregar' } })]), [false, false]);

console.log('--- «Después se espera respuesta: Sí»: una sola espera para el grupo ---');
await p.evaluate(async (c) => {
  const f = App.E.registro.asuntos[c], cuando = new Date().toISOString(), id = [...document.querySelectorAll('#ficha-guia .ash-tarea')][7].dataset.id;
  await App.anotarLista(c, 'avisosEnBloque', { anadir: [{ id: 'avT2', asunto: 'Contesten', cuando, quien: 'Revisor', texto: 'hola', plantilla: '', tarea: id }], identidad: (x) => x.id });
  await App.anotarLista(c, 'enviosPorPersona', { anadir: f.relacionados.map((r) => ({ persona: r.categoria + '|' + r.nombre, aviso: 'avT2', correo: 'x@correo-demo.es', cuando, quien: 'Revisor' })), identidad: (x) => x.persona + '|' + x.aviso });
  AsuntoSinHitos.repintar();
}, GRUPO);
await p.waitForFunction(() => /Espera|espera/.test(document.querySelectorAll('#ficha-guia .ash-tarea')[7].textContent), null, { timeout: 25000 });
await comprobar('19. con las seis avisadas, la tarea queda esperando una sola vez (una espera para el grupo)', p.evaluate(async (c) => { const hs = await Hitos.hitosDe(c), h = AsuntoSinHitos.hitoDe(hs); return Hitos.guionDe(App.E.listaAbiertos.filter((x) => x.nombre === c)[0], h).filter((g) => g.espera).length; }, GRUPO), 1);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
