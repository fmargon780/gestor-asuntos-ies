/* Fila 999 (docs/999-CAMBIOS-ANTERIORES-Y-DOCUMENTO.md): cambios de nombre anteriores y el documento que los justifica.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&cambios=anteriores). Todo inventado.

   1. Herramientas › «Buscar cambios de nombre anteriores»: encuentra las carpetas del ARCHIVO con otro nombre y el mismo
      número; «Apuntar el cambio y juntar las carpetas» apunta la línea («encontrado en sus carpetas») y las junta.
   2. «Apuntar un cambio anterior»: la ventana valida (fecha, algo marcado con su «antes»), apunta la línea, y se busca por el nombre anterior.
   3. Corregir (queda «corregido por …») y Borrar (pregunta antes).
   4. El documento: colgar (nombre `AAMMDD CAMBIO DE DATOS <id>.<ext>`), ver, quitar (pregunta antes).
   5. Solo consulta: se ve todo y no hay ningún botón de escribir.
   6. Una línea de Séneca no se corrige ni se borra, pero sí admite documento. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  esperado = await esperado;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(BASE + '?demo=1&auto=1&cambios=anteriores');
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.CambiosAnteriores, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

const alumno = () => pagina.evaluate(async () => { const l = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((p) => p.id && p.id !== '2100001' && p.id !== '2100004' && p.nombre.indexOf(',') !== -1); return { id: l[0].id, nombre: l[0].nombre }; });
const a = await alumno();
const otro = await pagina.evaluate(async (id) => (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((p) => p.id && p.id !== id && p.id !== '2100001' && p.id !== '2100004' && p.nombre.indexOf(',') !== -1).map((p) => p.id), a.id);
const B = otro[0], C = otro[1];
await pagina.evaluate((b) => { window.__B = b; }, B);
const archivoDe = () => pagina.evaluate(async (id) => { const c = await App.E.archivo.getDirectoryHandle('ALUMNADO'); return (await Carpetas.subcarpetas(c)).map((x) => x.nombre).filter((n) => n.endsWith(' ' + id)).sort(); }, a.id);
const lineasDe = (id) => pagina.evaluate(async (id) => (await CambiosDeDatos.leer()).lineas.filter((l) => l.clave === 'ALUMNADO:' + id).map((l) => l.origen + '|' + CambiosDeDatos.textoDeCambios(l.cambios)), id);
const esperar = async (fn, ...args) => { for (let i = 0; i < 40; i++) { if (await pagina.evaluate(fn, ...args)) return; await pagina.waitForTimeout(250); } };

console.log('--- 1. buscar en las carpetas (fila 1024: tres botones) ---');
const E = await pagina.evaluate(async () => { const l = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((p) => p.id && p.id !== '2100001' && p.id !== '2100004' && p.nombre.indexOf(',') !== -1); return { errata: l[3], apartada: l[4], antiguo: l[5] }; });
const sal = (js) => pagina.evaluate(js);
const lisBoton = (texto) => pagina.evaluate((v) => { const li = Array.from(document.querySelectorAll('#cambios-anteriores-salida li[data-fila]')).filter((x) => x.textContent.indexOf(v) !== -1)[0]; return li ? Array.from(li.querySelectorAll('button')).map((b) => b.textContent) : null; }, texto);
const pulsar = async (v, atributo) => {
  const antes = await pagina.evaluate(() => document.querySelectorAll('#cambios-anteriores-salida li[data-fila]').length);
  await pagina.evaluate(([v, at]) => { Array.from(document.querySelectorAll('#cambios-anteriores-salida li[data-fila]')).filter((li) => li.textContent.indexOf(v) !== -1)[0].querySelector('[' + at + ']').click(); }, [v, atributo]);
  await esperar((n) => document.querySelectorAll('#cambios-anteriores-salida li[data-fila]').length < n || /No he encontrado/.test(document.getElementById('cambios-anteriores-salida').textContent), antes);
  await pagina.waitForTimeout(500);
};
const TRES = ['Está mal escrito: poner el nombre de hoy', 'Es un cambio de nombre: apuntarlo y poner el nombre de hoy', 'Dejarla como está'];
await comprobar('1a. el bloque de Herramientas existe', pagina.evaluate(async () => { App.ir('herramientas'); await new Promise((r) => setTimeout(r, 800)); return !!document.getElementById('bloque-cambios-anteriores'); }), true);
await comprobar('1b. dos filas: Quirino y Quirina → el nombre de hoy',
  pagina.evaluate(async (id) => (await CambiosAnteriores.buscar()).filter((f) => f.persona.id === id).map((f) => f.nombreAntes.split(', ')[1]).sort(), a.id), ['Quirina', 'Quirino']);
await comprobar('1b2. el asunto abierto con «ESO E» delante del nombre de hoy no sale',
  pagina.evaluate(async (id) => (await CambiosAnteriores.buscar()).filter((f) => f.persona.id === id).length, E.antiguo.id), 0);
await comprobar('1b3. la carpeta ya apartada de la demostración no sale',
  pagina.evaluate(async (id) => (await CambiosAnteriores.buscar()).filter((f) => f.persona.id === id).length, E.apartada.id), 0);
/* Fila 1039: el nombre acortado de hoy no es un cambio de nombre (persona inventada, de nombre larguísimo). */
const LARGO = await pagina.evaluate(() => {
  const p = { categoria: 'ALUMNADO', id: '7654321', nombre: 'Nombrelargo Dosapellidos, María Concepción Josefa Remedios Dolores Trinidad Soledad' };
  const entero = App.textoTercero(Object.assign({ categoria: 'ALUMNADO' }, p));
  const corto = Nombres.acortarNombrePila(entero);
  const h = (t, d) => !!CambiosAnteriores._huella(t, 'ALUMNADO', [p], d);
  return { corto, entero, archivoAcortado: h(corto, 'archivo'), archivoEntero: h(entero, 'archivo'), asuntoAcortado: h('261201 A26-9999 PRUEBA Caso ' + corto, 'asunto'),
    asuntoViejoAcortado: h('ESO E Caso ' + corto, 'asunto'), otroApellido: h(corto.replace('Dosapellidos', 'Otroapellido'), 'archivo'), faltaInicial: h(corto.replace(' J.', ''), 'archivo'),
    algoDelante: h('ESO E ' + corto, 'archivo') };
});
await comprobar('1b4. (fila 1039) la forma acortada de hoy es distinta de la entera', LARGO.corto !== LARGO.entero, true);
await comprobar('1b4. la carpeta del ARCHIVO con el nombre acortado de hoy no sale', LARGO.archivoAcortado, false);
await comprobar('1b4. la del nombre entero tampoco', LARGO.archivoEntero, false);
await comprobar('1b4. un asunto abierto con el nombre acortado, tampoco, también con el grupo delante', [LARGO.asuntoAcortado, LARGO.asuntoViejoAcortado], [false, false]);
await comprobar('1b4. acortado con otro apellido, o al que le falta una inicial, o con algo delante en el ARCHIVO: sí salen', [LARGO.otroApellido, LARGO.faltaInicial, LARGO.algoDelante], [true, true, true]);
await pagina.evaluate(() => { document.getElementById('bloque-cambios-anteriores').open = true; });
await pagina.waitForSelector('#cambios-anteriores-salida [data-juntar]', { state: 'attached' });
await comprobar('1c. cada fila (Quirino, Quirina, Pilar y la errata) tiene los tres botones en orden; el botón antiguo ya no está',
  pagina.evaluate((TRES) => { const filas = Array.from(document.querySelectorAll('#cambios-anteriores-salida li[data-fila]')); return [filas.length, filas.every((li) => JSON.stringify(Array.from(li.querySelectorAll('button')).map((b) => b.textContent)) === JSON.stringify(TRES)), document.getElementById('cambios-anteriores-salida').textContent.indexOf('Apuntar el cambio y juntar') === -1]; }, TRES), [4, true, true]);
await comprobar('1c2. el texto de arriba', sal(() => document.querySelector('#cambios-anteriores-salida .explica').textContent),
  'Estas carpetas llevan el número de una persona, pero con otro nombre. Di de cada una qué es; nada cambia hasta que pulses.');
await comprobar('1c3. abajo, el enlace con la apartada de la demostración', sal(() => document.querySelector('#cambios-anteriores-salida summary').textContent), 'Ver las que dejé como están (1)');
await comprobar('1d. antes de pulsar, nada ha cambiado', Promise.all([archivoDe(), lineasDe(a.id)]).then(([c, l]) => [c.length, l.length]), [2, 0]);

console.log('--- 1bis. «Está mal escrito» ---');
const carpetasDe = (id) => pagina.evaluate(async (id) => { const c = await App.E.archivo.getDirectoryHandle('ALUMNADO'); return (await Carpetas.subcarpetas(c)).map((x) => x.nombre).filter((n) => n.endsWith(' ' + id)).sort(); }, id);
const apellido = E.errata.nombre.split(',')[0];
await comprobar('1e0. antes: la persona tiene dos carpetas (la buena y la de la errata)', carpetasDe(E.errata.id).then((c) => c.length), 2);
await pulsar(E.errata.nombre.slice(0, 3), 'data-mal');
const hayAviso = (t) => sal(`Array.from(document.querySelectorAll('#mensajes .mensaje.bueno')).some((m) => m.textContent.indexOf(${JSON.stringify(t)}) !== -1)`);
await comprobar('1e1. aviso verde', hayAviso('Las carpetas de ' + E.errata.nombre + ' tienen ya el nombre de hoy.'), true);
await comprobar('1e2. la carpeta tiene el nombre de hoy y la fila se fue', Promise.all([carpetasDe(E.errata.id), lisBoton(E.errata.nombre.slice(0, 3))]).then(([c, b]) => [c.length === 1 && c[0].indexOf(apellido) === 0, b]), [true, null]);
await comprobar('1e3. sin ninguna línea nueva en su historia', lineasDe(E.errata.id), []);

console.log('--- 1ter. «Dejarla como está» y «Volver a enseñarla» ---');
await pulsar('Pilar', 'data-dejar');
await comprobar('1f1. aviso verde', hayAviso('No volverá a salir en esta lista.'), true);
await comprobar('1f2. Pilar ya no está en la lista y el enlace cuenta dos', Promise.all([lisBoton('Pilar'), sal(() => document.querySelector('#cambios-anteriores-salida summary').textContent)]), [null, 'Ver las que dejé como están (2)']);
await comprobar('1f3. cerrar y volver a abrir el bloque: lo apartado sigue sin salir',
  pagina.evaluate(async () => { const d = document.getElementById('bloque-cambios-anteriores'); d.open = false; await new Promise((r) => setTimeout(r, 300)); d.open = true; await new Promise((r) => setTimeout(r, 1500)); return Array.from(document.querySelectorAll('#cambios-anteriores-salida li[data-fila]')).filter((li) => li.textContent.indexOf('Pilar') !== -1).length; }), 0);
await comprobar('1f4. la lista de apartadas: la de la demostración y Pilar, con «Volver a enseñarla»',
  sal(() => { const d = document.querySelector('#cambios-anteriores-salida details'); d.open = true; return Array.from(d.querySelectorAll('li[data-apartada]')).map((li) => li.querySelector('button').textContent); }), ['Volver a enseñarla', 'Volver a enseñarla']);
await sal(() => { const li = Array.from(document.querySelectorAll('#cambios-anteriores-salida li[data-apartada]')).filter((x) => x.textContent.indexOf('Pilar') !== -1)[0]; li.querySelector('[data-volver]').click(); });
await esperar(() => Array.from(document.querySelectorAll('#cambios-anteriores-salida li[data-fila]')).some((li) => li.textContent.indexOf('Pilar') !== -1));
await comprobar('1f5. «Volver a enseñarla»: Pilar vuelve a la lista con sus tres botones', lisBoton('Pilar'), TRES);

console.log('--- 1cuarto. «Es un cambio de nombre» (como hasta ahora) ---');
for (const viejo of ['Quirino', 'Quirina', 'Pilar']) await pulsar(viejo, 'data-juntar');
await esperar(() => /No he encontrado/.test(document.getElementById('cambios-anteriores-salida').textContent));
await comprobar('1e. las dos carpetas quedaron en una sola, con el nombre de hoy', archivoDe().then((c) => c.map((n) => n.indexOf('Quirin') === -1 && n.indexOf(a.nombre.split(',')[1].trim()) !== -1)), [true]);
await comprobar('1f. dos líneas «huella» apuntadas',
  lineasDe(a.id).then((l) => l.map((x) => x.split('|')[0])), ['huella', 'huella']);
await comprobar('1g. y ahora no encuentra nada, y debajo queda el enlace de la apartada de la demostración', pagina.evaluate(() => [document.querySelector('#cambios-anteriores-salida p').textContent.trim(), document.querySelector('#cambios-anteriores-salida summary').textContent]),
  ['No he encontrado ninguna carpeta con un nombre distinto del de hoy.', 'Ver las que dejé como están (1)']);
await comprobar('1h. el texto de la línea', pagina.evaluate(async (id) => {
  const d = await CambiosDeDatos.leer(); const l = d.lineas.filter((x) => x.clave === 'ALUMNADO:' + id)[0];
  return CambiosDatosFichaTexto(l);
  function CambiosDatosFichaTexto(l) { return CambiosDeDatosFicha._textoDeLinea(l).replace(/^antes del \d\d-\w+-\d{4}/, 'antes del HOY').replace(/Quirin[oa]/, 'Q'); }
}, a.id), pagina.evaluate((n) => 'antes del HOY · nombre: Q → ' + n + ' · encontrado en sus carpetas', a.nombre.split(',')[1].trim()));
await comprobar('1i. lo apartado sigue guardado en el fichero, con sus datos',
  pagina.evaluate(async () => (await CambiosDeDatos.leer()).noEsCambio.map((x) => Object.keys(x).sort().join(',')).filter((k, i, v) => v.indexOf(k) === i).every((k) => /clave/.test(k) && /texto/.test(k) && /quien/.test(k) && /cuando/.test(k))), true);

console.log('--- 2. apuntar un cambio anterior ---');
const persona = () => pagina.evaluate(async (id) => (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((p) => p.id === id)[0] && { id }, a.id);
await pagina.evaluate(async (B) => {
  const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.id === B)[0];
  window.__p = p; window.__abrir = CambiosAnterioresVentana.abrir(p);
}, B);
await pagina.waitForSelector('#capa:not(.oculto)');
const estado = () => pagina.evaluate(() => ({ titulo: document.getElementById('cuadro-titulo').textContent, aceptar: document.getElementById('cuadro-aceptar').disabled }));
await comprobar('2a. la ventana abre con «Guardar» apagado', estado(), { titulo: 'Apuntar un cambio anterior', aceptar: true });
await pagina.fill('#ca-fecha', '2024-03-12');
await pagina.check('[data-dato="nombre"]');
await comprobar('2b. algo marcado sin su «antes»: sigue apagado', estado().then((e) => e.aceptar), true);
await pagina.fill('[data-antes="nombre"]', 'Lucía');
await comprobar('2c. con el «antes»: se enciende', estado().then((e) => e.aceptar), false);
await pagina.evaluate(() => { document.getElementById('ca-fecha').value = '2999-01-01'; document.getElementById('ca-fecha').dispatchEvent(new Event('input', { bubbles: true })); });
await comprobar('2d. una fecha futura no vale', estado().then((e) => e.aceptar), true);
await pagina.fill('#ca-fecha', '2024-03-12');
await pagina.fill('#ca-como', 'resolución del Registro Civil');
await pagina.click('#cuadro-aceptar');
await pagina.evaluate(() => window.__abrir);
const lineaDe2 = () => pagina.evaluate(async () => { const d = await CambiosDeDatos.leer(); return CambiosDeDatosFicha._textoDeLinea(d.lineas.filter((l) => l.clave === 'ALUMNADO:' + window.__B)[0]); });
await comprobar('2e. la línea apuntada', lineaDe2().then((t) => t.replace(/ por .* el \d\d-\w+-\d{4}$/, ' por X el F')),
  pagina.evaluate(async () => { const p = window.__p; return '12-mar-2024 · nombre: Lucía → ' + p.nombre.split(',')[1].trim() + ' · resolución del Registro Civil · apuntado a mano por X el F'; }));
await comprobar('2f. el nombre anterior sirve para buscar', pagina.evaluate(async () => {
  const lista = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista; await CambiosDeDatosFicha.anotarEn(lista);
  const p = lista.filter((x) => x.id === window.__B)[0]; return CambiosDeDatosFicha.lineaAntes(p, 'Lucía');
}), pagina.evaluate(async () => { const p = window.__p; return 'antes: ' + p.nombre.split(',')[0] + ', Lucía'; }));

console.log('--- 3. corregir y borrar ---');
await pagina.evaluate(async () => { const d = await CambiosDeDatos.leer(); const l = d.lineas.filter((x) => x.clave === 'ALUMNADO:' + window.__B)[0]; window.__abrir = CambiosAnterioresVentana.abrir(window.__p, l); });
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3a. corregir abre con lo apuntado', pagina.evaluate(() => ({ t: document.getElementById('cuadro-titulo').textContent, f: document.getElementById('ca-fecha').value, n: document.querySelector('[data-antes="nombre"]').value })),
  { t: 'Corregir este cambio', f: '2024-03-12', n: 'Lucía' });
await pagina.fill('[data-antes="nombre"]', 'Lucila');
await pagina.click('#cuadro-aceptar');
await pagina.evaluate(() => window.__abrir);
await comprobar('3b. queda «corregido por …»', lineaDe2().then((t) => /nombre: Lucila → .* · corregido por .* el \d\d-\w+-\d{4}$/.test(t)), true);
await pagina.evaluate(() => { window.__abrir = CambiosAnterioresVentana.borrar((window.__linea = null) || null); }).catch(() => {});
await pagina.evaluate(async () => { const d = await CambiosDeDatos.leer(); window.__l = d.lineas.filter((x) => x.clave === 'ALUMNADO:' + window.__B)[0]; window.__abrir = CambiosAnterioresVentana.borrar(window.__l); });
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3c. borrar pregunta antes', pagina.evaluate(() => document.getElementById('cuadro-cuerpo').textContent.trim()), '¿Borrar este cambio de su historia?');
await pagina.click('#cuadro-cancelar');
await pagina.evaluate(() => window.__abrir);
await comprobar('3d. «Cancelar»: la línea sigue', lineasDe(B).then((l) => l.length), 1);
await pagina.evaluate(() => { window.__abrir = CambiosAnterioresVentana.borrar(window.__l); });
await pagina.waitForSelector('#capa:not(.oculto)');
await pagina.click('#cuadro-aceptar');
await pagina.evaluate(() => window.__abrir);
await comprobar('3e. «Borrar»: la línea se va', lineasDe(B).then((l) => l.length), 0);

console.log('--- 4. el documento ---');
await pagina.evaluate(async () => { window.__l = await CambiosDeDatos.apuntarLinea({ clave: 'ALUMNADO:' + window.__B, categoria: 'ALUMNADO', fecha: '2024-03-12', cambios: [{ dato: 'nombre', antes: 'Lucía', despues: 'X' }], nombreAntes: 'A, Lucía', nombreDespues: 'A, X', como: '' }, 'anterior'); });
await comprobar('4a. colgar el documento: nombre y fichero',
  pagina.evaluate(async () => { await CambiosDocumento.colgar(window.__l); const d = await CambiosDocumento.carpetaDe(false); const n = []; for await (const [k] of d.entries()) n.push(k); return { doc: window.__l.documento, ficheros: n.filter((x) => x.indexOf(window.__l.id) !== -1) }; })
    .then((r) => ({ doc: r.doc === '240312 CAMBIO DE DATOS ' + (r.ficheros[0] || '').slice(23, -4) + '.pdf', n: r.ficheros.length })), { doc: true, n: 1 });
await comprobar('4b. «Ver el documento» abre una pestaña nueva',
  pagina.evaluate(async () => { let abierto = ''; const w = window.open; window.open = (u) => { abierto = u; return null; }; await CambiosDocumento.ver(window.__l); window.open = w; return abierto.slice(0, 5); }), 'blob:');
await pagina.evaluate(() => { window.__abrir = CambiosDocumento.quitar(window.__l); });
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('4c. quitar pregunta antes', pagina.evaluate(() => document.getElementById('cuadro-titulo').textContent), 'Quitar el documento');
await pagina.click('#cuadro-aceptar');
await pagina.evaluate(() => window.__abrir);
await comprobar('4d. quitado: el campo vacío y el fichero fuera',
  pagina.evaluate(async () => { const d = await CambiosDocumento.carpetaDe(false); const n = []; for await (const [k] of d.entries()) n.push(k); return { doc: window.__l.documento, ficheros: n.filter((x) => x.indexOf(window.__l.id) !== -1).length }; }), { doc: '', ficheros: 0 });

console.log('--- 5. la ficha: el menú y solo consulta ---');
const tarjeta = (consulta) => pagina.evaluate(async (consulta) => {
  const empresa = (await Datos.cargar(App.E.datos, 'EMPRESAS')).lista.filter((p) => /Mantenimientos del Sur/.test(p.nombre))[0];
  const antes = SoloConsulta.activo;
  if (consulta) SoloConsulta.activo = () => true;
  const caja = document.createElement('div'); document.body.appendChild(caja);
  FichaPersona.pintar(caja, empresa, {}); await CambiosDeDatosFicha.pintar(empresa, caja);
  SoloConsulta.activo = antes;
  const t = caja.querySelector('[data-tarjeta="cambios"]');
  const r = { lineas: Array.from(t.querySelectorAll('.cambio-de-datos > span')).map((e) => e.textContent),
    botones: Array.from(t.querySelectorAll('button')).map((b) => b.textContent).filter((x) => x !== '⋯'), tres: t.querySelectorAll('.fila-menu-btn').length };
  caja.remove(); return r;
}, consulta);
const normal = await tarjeta(false);
await comprobar('5a. la línea anterior de la empresa con razón social y documento',
  normal.lineas.filter((l) => /^12-mar-2025/.test(l)), ['12-mar-2025 · razón social: Mantenimientos Sur, S.A. → Mantenimientos del Sur, S.A. · escritura notarial · apuntado a mano por Francisco el 01-dic-2026 · con documento']);
await comprobar('5b. con permiso: Corregir, Borrar, documento y «Apuntar un cambio anterior»',
  [normal.botones.includes('Corregir'), normal.botones.includes('Borrar'), normal.botones.includes('Ver el documento'), normal.botones.includes('Quitar el documento'), normal.botones.includes('Apuntar un cambio anterior')], [true, true, true, true, true]);
const consulta = await tarjeta(true);
await comprobar('5c. en solo consulta: todo visible, solo «Ver el documento»', consulta.botones, ['Ver el documento']);

console.log('--- 6. Séneca ---');
await comprobar('6. una línea de Séneca: documento sí, corregir y borrar no',
  pagina.evaluate(async (C) => {
    await CambiosDeDatos.apuntarLinea({ clave: 'ALUMNADO:' + C, categoria: 'ALUMNADO', fecha: U.hoyIso(), cambios: [{ dato: 'nombre', antes: 'Z', despues: 'Y' }], nombreAntes: 'A, Z', nombreDespues: 'A, Y' }, 'seneca');
    const p = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista.filter((x) => x.id === C)[0];
    const caja = document.createElement('div'); FichaPersona.pintar(caja, p, {}); await CambiosDeDatosFicha.pintar(p, caja);
    return Array.from(caja.querySelectorAll('[data-tarjeta="cambios"] .fila-menu button')).map((b) => b.textContent);
  }, C), ['Colgar el documento…']);

console.log('--- 7. Herramientas en solo consulta ---');
await pagina.evaluate(async () => {
  const d = await CambiosDeDatos.leer(); const x = d.noEsCambio[0]; await CambiosAnteriores.volverAEnsenar(x.clave, x.texto);   /* la apartada de la demostración vuelve a la lista */
  window.__consultaAntes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  const s = document.getElementById('cambios-anteriores-salida'); delete s.dataset.mirando; await CambiosAnteriores.mirar();
});
await comprobar('7a. en solo consulta se ve la fila y ningún botón', pagina.evaluate(() => { const s = document.getElementById('cambios-anteriores-salida'); return [s.querySelectorAll('li[data-fila]').length, s.querySelectorAll('button').length]; }), [1, 0]);
await pagina.evaluate(async () => { SoloConsulta.activo = window.__consultaAntes; const x = (await CambiosDeDatos.leer()); await CambiosAnteriores.apartar({ clave: 'ALUMNADO:' + 'x', items: [{ texto: 'Prueba 1º Z, A 9999999', donde: 'ARCHIVO › ALUMNADO' }] }); SoloConsulta.activo = () => true; const s = document.getElementById('cambios-anteriores-salida'); delete s.dataset.mirando; await CambiosAnteriores.mirar(); });
await comprobar('7b. en solo consulta: el enlace de las apartadas se ve, desplegado no tiene «Volver a enseñarla»', pagina.evaluate(() => { const s = document.getElementById('cambios-anteriores-salida'); const d = s.querySelector('details'); d.open = true; return [!!d, d.querySelectorAll('li[data-apartada]').length, d.querySelectorAll('button').length]; }), [true, 1, 0]);
await pagina.evaluate(() => { SoloConsulta.activo = window.__consultaAntes; });

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log(fallos + ' fallos'); process.exit(1); }
console.log('Todo bien.');
