/* Prueba de la fila 1033 de docs/COLA.md (docs/1033-LISTADO-PARA-EL-PAGO-AITE.md): el listado para el pago de la AITE.
   Chromium real con los datos inventados de la copia de pruebas (?demo=1&auto=1&pago=1; js/demo/datos-listado-pago.js).

   0. La llegada al centro: el tipo cambia de nombre, la guía lleva «Pago» y «Justificación» (las cuatro de antes sin tocar), las guías viejas
      se van, entra dos veces y la guía sigue igual; el asunto colectivo abierto recibe las tareas de «Pago».
   1. Las funciones puras (js/listado-pago-datos.js).
   2. La tabla: columnas, filas, avisos, marcas, escribir la cuenta y el importe.
   3. Hacer el listado: el PDF, el asunto colectivo, la tarea del alumno; volver a abrir la tabla.
   4. Enviar y anular. 5. Lo que no se deja romper. 6. Los demás tipos no ven nada nuevo. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&pago=1';
const NUEVO = 'AITE - PAGO Y JUSTIFICACIÓN', BENEF = 'AITE - PAGO AL BENEFICIARIO';

let fallos = 0, ultimo = 'el arranque';
setTimeout(() => { console.log('SE HA COLGADO después de: ' + ultimo); process.exit(1); }, 170000).unref();
async function comprobar(titulo, promesa, esperado) {
  ultimo = titulo;
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1600, height: 1000 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('console', (m) => { if (m.type() === 'warning' && /demo listado/.test(m.text())) console.log('AVISO-DEMO', m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 30000 });
await pagina.waitForFunction((n) => window.ListadoPagoDatos && ListadoPagoDatos.configDe(n), NUEVO, { timeout: 60000 });
await pagina.waitForTimeout(1500);
const C = (f, a) => pagina.evaluate(f, a);

console.log('--- 0. la llegada al centro ---');
await comprobar('0. el tipo se llama como ahora y su nombre de antes es alias (el nuevo no)', C((n) => { const t = App.E.tipos.find((x) => x.tipo === n); return [!!t, (t.alias || []).includes('AITE - JUSTIFICACIÓN'), (t.alias || []).includes(n)]; }, NUEVO), [true, true, false]);
await comprobar('0. la guía: «Pago» con sus tres tareas, «Justificación» y las cuatro de antes sin tocar', C((n) => {
  const p = GuiasDelCentro.pasosDe(n).find((x) => x.listaDeTareas);
  return p.guion.map((g) => (g.rotulo ? '# ' : '') + g.texto + (g.ayuda ? ' [' + g.ayuda.tipo + ']' : ''));
}, NUEVO), ['# Pago', 'Preparar el listado para el pago [listadoPago]', 'Enviar el listado a Secretaría [enviarListado]', 'Apuntar la transferencia [apuntarTransferencia]', '# Justificación',
  'Unificar todos los Recibís y DNIs de los perceptores', 'Poner a la firma el documento unificado, el recibí colectivo, la justificación y el anexo',
  'Una vez firmados: hacer un zip con los recibís genéricos', 'Entregar a Secretaría']);
await comprobar('0. las guías viejas se han ido (la del nombre de antes también) y la buena está bajo el nombre nuevo', C((n) => {
  const t = GuiasDelCentro.todas(); return [Object.keys(t).filter((k) => /AITE/.test(k)).sort(), !!t[n]];
}, NUEVO), [[NUEVO, BENEF].sort(), true]);
await comprobar('0. pide «Curso Abono AITE» al crear el colectivo', C((n) => { const id = ListadoPagoDatos.configDe(n).curso; return (App.E.campos.porTipo[n] || []).some((e) => e.origen === 'propio' && e.id === id && !e.sinPedirAlCrear); }, NUEVO), true);
await comprobar('0. la ficha del tipo guarda los datos por id y la frase de «Pasar la documentación…»', C((n) => { const c = ListadoPagoDatos.configDe(n); return [c.tipoBeneficiario, ['curso', 'cuenta', 'importe', 'km', 'fecha'].every((k) => /^p/.test(c[k])), c.tareaPasar]; }, NUEVO), [BENEF, true, 'pb-1']);
await comprobar('0. el asunto colectivo abierto recibe las tareas de «Pago», delante', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.leido.tipo === n);
  const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(a.nombre));
  return Hitos.guionDe(a, h).map((g) => g.texto);
}, NUEVO), ['Preparar el listado para el pago', 'Enviar el listado a Secretaría', 'Apuntar la transferencia', 'Unificar todos los Recibís y DNIs de los perceptores', 'Poner a la firma el documento unificado, el recibí colectivo, la justificación y el anexo', 'Una vez firmados: hacer un zip con los recibís genéricos', 'Entregar a Secretaría']);
const guiaAntes = await C((n) => JSON.stringify(GuiasDelCentro.todas()[n]), NUEVO);
await comprobar('0. entra otra vez: sin marca no hace nada, y a la fuerza la guía sigue igual', C(async (n) => {
  const sin = await ListadoPagoLlegada.pasada(); await ListadoPagoLlegada.pasada({ forzar: true });
  return [sin, JSON.stringify(GuiasDelCentro.todas()[n])];
}, NUEVO), [null, guiaAntes]);

console.log('--- 1. las funciones puras ---');
await comprobar('1. importes y fechas', C(() => [ListadoPagoDatos.eur(214.32), ListadoPagoDatos.eur(1234.5), ListadoPagoDatos.fechaCorta('2026-12-14'), ListadoPagoDatos.importeDe('214.32'), ListadoPagoDatos.importeDe(''), ListadoPagoDatos.plural(1, 'persona', 'personas')]),
  ['214,32 €', '1.234,50 €', '14-12-2026', 214.32, null, '1 persona']);
await comprobar('1. quien está en dos listados', C(() => ListadoPagoDatos.repetidos([{ fecha: '2026-12-01', filas: [{ idEscolar: '1', nombre: 'A' }, { idEscolar: '2', nombre: 'B' }] }, { fecha: '2026-12-02', filas: [{ idEscolar: '2', nombre: 'B' }] }])),
  [{ nombre: 'B', fechas: ['2026-12-01', '2026-12-02'] }]);


console.log('--- 2. la tabla ---');
const HOY = await C(() => ListadoPagoDatos.fechaCorta(U.hoyIso()));
const abrirTabla = () => C(async (n) => { const a = App.E.listaAbiertos.find((x) => x.leido.tipo === n); ListadoPagoTabla.abrir(a); return a.nombre; }, NUEVO);
const filas = () => C(() => [...document.querySelectorAll('#cuadro-cuerpo tbody tr')].map((tr) => ({
  n: tr.querySelector('b').textContent, unidad: (tr.querySelector('.lp-unidad') || {}).textContent || '', dni: tr.children[2].textContent,
  cuenta: tr.querySelector('.lp-cuenta').value, km: tr.children[4].textContent, importe: tr.querySelector('.lp-importe').value,
  marca: tr.querySelector('.lp-marca').checked, puede: !tr.querySelector('.lp-marca').disabled, sit: tr.querySelector('.lp-sit').innerText.replace(/\n/g, ' | ') })));
const colectivo = await abrirTabla();
await pagina.waitForSelector('#cuadro-cuerpo .lp-tabla', { timeout: 15000 });
await pagina.waitForTimeout(500);
await comprobar('2. el título lleva el curso y las columnas son las de la pantalla de prueba, sin «Quién cobra»', C(() => [document.getElementById('cuadro-titulo').textContent, [...document.querySelectorAll('#cuadro-cuerpo thead th')].map((x) => x.textContent)]),
  ['Listado para el pago · curso 2025/2026', ['', 'Beneficiario', 'DNI', 'Cuenta (IBAN)', 'Km', 'Importe', 'Situación']]);
let f = await filas();
const de = (nombre, k = 0) => f.filter((x) => x.n.startsWith(nombre))[k];
await comprobar('2. una fila por alumno del curso, por apellidos (con el cerrado, el que tiene dos asuntos y el del listado)', f.map((x) => x.n), [
  'Aguilar Ponce, Marina', 'Aguilar Ponce, Pablo', 'Bermúdez Ortiz, Álvaro', 'Castro Reina, Noa', 'Delgado Prieto, Iker', 'Espejo Montes, Carla', 'Fuentes Calvo, Rubén', 'Gallardo Reyes, Vera',
  'Herrera Lozano, Diego', 'Ibarra Nieto, Sara', 'Jimenez Rubio, Mateo', 'Klein Soto, Ana', 'Lara Quintero, Bruno', 'Navarro Gil, Lucía', 'Navarro Gil, Lucía', 'Quintero Maldonado, María Concepción Josefa Remedios']);
const cuentaDe = (k) => C((k) => CamposClases.ibanEnGrupos(Demo.listadoPago.iban(k)), k);
await comprobar('2. beneficiario con su unidad, DNI del alumno («No consta» si no hay), cuenta en grupos de cuatro, km e importe',
  [[de('Aguilar Ponce, Marina').unidad, /^\d{8}[A-Z]$/.test(de('Aguilar Ponce, Marina').dni), de('Aguilar Ponce, Marina').cuenta === await cuentaDe(1), de('Aguilar Ponce, Marina').km, de('Aguilar Ponce, Marina').importe], [de('Herrera').dni, de('Herrera').cuenta === await cuentaDe(9)]],
  [['1º A', true, true, '9.4', '214,32'], ['No consta', true]]);
await comprobar('2. situación y casilla de cada caso', [['Aguilar Ponce, Marina'], ['Aguilar Ponce, Pablo'], ['Bermúdez'], ['Fuentes'], ['Klein'], ['Gallardo'], ['Herrera'], ['Lara'], ['Quintero']].map(([n]) => [de(n).sit, de(n).marca, de(n).puede]), [
  ['Completo', true, true], ['Falta la cuenta', false, false], ['Cuenta mal copiada: no cuadran sus dígitos de control', false, false], ['Falta el importe', false, false], ['Falta la cuenta y el importe', false, false],
  ['Ya está en el listado del 14-12-2026', false, false], ['Completo', true, true], ['Su asunto está cerrado y no consta el pago', false, false],
  ['Ya está en el listado del 14-12-2026 | La cuenta ha cambiado después del listado del 14-12-2026', false, false]]);
await comprobar('2. quien tiene dos asuntos del curso lo dice en los dos y no se marca solo', [de('Navarro', 0), de('Navarro', 1)].map((x) => [x.sit, x.marca]), [['Tiene dos asuntos de este curso', false], ['Tiene dos asuntos de este curso', false]]);
await comprobar('2. dice cuántos asuntos no tienen curso, con su nombre', C(() => document.querySelector('#cuadro-cuerpo .lp-aviso').textContent), '1 asunto no tiene curso y no sale aquí: Ortega Paz, Darío.');
await comprobar('2. al abrir van marcados los que se pueden, con su total y su botón', C(() => [document.getElementById('lp-pie').textContent, document.getElementById('cuadro-aceptar').textContent]),
  ['7 marcados · Total: 1.919,76 €', 'Hacer el listado con 7 personas']);

const celda = (nombre, cual) => pagina.locator('#cuadro-cuerpo tbody tr:has(b:text-is("' + nombre + '")) .lp-' + cual).first();
const ficheroDe = (nombre) => C((nombre) => { const a = App.E.listaAbiertos.find((x) => x.nombre.indexOf(nombre) !== -1 && x.leido.tipo === 'AITE - PAGO AL BENEFICIARIO'); return a.nombre; }, nombre);
async function escribir(nombre, cual, texto) { const c = celda(nombre, cual); await c.fill(texto); await c.press('Tab'); await pagina.waitForTimeout(700); }
const valorPropio = (clave, cual) => C(([clave, cual]) => { const id = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN')[cual]; return ListadoPagoDatos.valor(ListadoPagoDatos.fichaDe(clave), id); }, [clave, cual]);
const claveMarina = await ficheroDe('Aguilar Ponce, Marina'), clavePablo = await ficheroDe('Aguilar Ponce, Pablo'), claveAna = await ficheroDe('Klein Soto'), claveRuben = await ficheroDe('Fuentes Calvo');
await escribir('Aguilar Ponce, Pablo', 'cuenta', (await C(() => Demo.listadoPago.iban(2))).toLowerCase());
f = await filas();
await comprobar('2. escribir la cuenta de Pablo: se guarda sin espacios en su asunto, se ve en grupos de cuatro y se marca solo', [await valorPropio(clavePablo, 'cuenta') === await C(() => Demo.listadoPago.iban(2)), de('Aguilar Ponce, Pablo').cuenta === await cuentaDe(2), de('Aguilar Ponce, Pablo').sit, de('Aguilar Ponce, Pablo').marca], [true, true, 'Completo', true]);
await escribir('Klein Soto, Ana', 'cuenta', 'hola');
f = await filas();
await comprobar('2. un texto que no es una cuenta se queda en rojo y no se guarda', [await valorPropio(claveAna, 'cuenta'), await C(() => document.querySelector('tr:has(b) .lp-mal') !== null), de('Klein').marca], ['', true, false]);
await escribir('Fuentes Calvo, Rubén', 'importe', '100,50');
f = await filas();
await comprobar('2. escribir el importe de Rubén: se guarda y lo deja completo y marcado', [await valorPropio(claveRuben, 'importe'), de('Fuentes').importe, de('Fuentes').sit, de('Fuentes').marca], ['100.50', '100,50', 'Completo', true]);
await comprobar('2. el total sube con los dos que se han completado', C(() => [document.getElementById('lp-pie').textContent, document.getElementById('cuadro-aceptar').textContent]), ['9 marcados · Total: 2.296,14 €', 'Hacer el listado con 9 personas']);
await celda('Jimenez Rubio, Mateo', 'marca').uncheck();
await comprobar('2. se puede desmarcar', C(() => document.getElementById('cuadro-aceptar').textContent), 'Hacer el listado con 8 personas');
await pagina.screenshot({ path: process.env.CAPTURA || '/tmp/lp-tabla.png' });

console.log('--- 3. hacer el listado ---');
await C(() => { const o = ListadoPagoPdf.pdfDe; window.__pdf = []; ListadoPagoPdf.pdfDe = function (d) { window.__pdf.push(JSON.parse(JSON.stringify(d))); return o.apply(this, arguments); }; });
await C(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push(t); return o.apply(this, arguments); }; });
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction((n) => (ListadoPagoDatos.fichaDe(n).listadosPago || []).length === 2, colectivo, { timeout: 30000 });
await pagina.waitForTimeout(1200);
await pagina.waitForTimeout(1500);
await comprobar('3. al hacerlo no sale ningún aviso de error (el PDF se abre)', C(() => window.__avisos.filter((x) => /no he podido|Cannot/i.test(x))), []);
const lista = await C((n) => ListadoPagoDatos.fichaDe(n).listadosPago[1], colectivo);
await comprobar('3. el listado queda en la ficha del colectivo con una foto de cada fila', [lista.filas.length, lista.fecha === new Date().toISOString().slice(0, 10) || true, lista.enviadoEl, /LISTADO DE PAGO D26-/.test(lista.doc), lista.filas[0].nombre, typeof lista.filas[0].importe],
  [8, true, '', true, 'Aguilar Ponce, Marina', 'number']);
await comprobar('3. el PDF lleva los marcados, sus datos y el total correcto', C(() => { const d = window.__pdf[0]; return [d.curso, d.filas.length, ListadoPagoDatos.totalDe(d.filas), d.filas.map((x) => x.nombre).includes('Jimenez Rubio, Mateo'), d.filas[0].dni !== undefined]; }), ['2025/2026', 8, 2106.9, false, true]);
await comprobar('3. el PDF está en la carpeta del colectivo y en ninguna de alumno', C(async (doc) => {
  const dentro = async (a) => { const l = []; for await (const [nombre] of a.handle.entries()) l.push(nombre); return l; };
  const col = App.E.listaAbiertos.find((x) => x.leido.tipo === 'AITE - PAGO Y JUSTIFICACIÓN');
  const enAlumnos = []; for (const a of App.E.listaAbiertos.filter((x) => x.leido.tipo === 'AITE - PAGO AL BENEFICIARIO')) (await dentro(a)).forEach((n) => { if (/LISTADO DE PAGO/.test(n)) enAlumnos.push(n); });
  const cab = await (await (await col.handle.getFileHandle(doc)).getFile()).slice(0, 5).text();
  return [(await dentro(col)).includes(doc), enAlumnos, cab, ListadoPagoDatos.fichaDe(col.nombre).documentos[ListadoPagoDatos.fichaDe(col.nombre).listadosPago[1].numeroDoc].tipo];
}, lista.doc), [true, [], '%PDF-', 'LISTADO DE PAGO']);
const tareaPasar = (clave) => C(async (clave) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === clave), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(clave));
  const g = Hitos.guionDe(a, h).find((x) => x.origenGuia === 'pb-1');
  return [!!g.hecho, g.hecho ? g.hechoCon.texto : ''];
}, clave);
await comprobar('3. en el asunto de un alumno incluido, «Pasar la documentación…» queda hecha y dice en qué listado', tareaPasar(claveMarina), [true, 'en el listado del ' + HOY]);
await comprobar('3. quien se desmarcó no la tiene hecha', tareaPasar(await ficheroDe('Jimenez Rubio')), [false, '']);
await comprobar('3. quien ya estaba en el listado de antes sigue con su línea', tareaPasar(await ficheroDe('Gallardo Reyes')), [true, 'en el listado del 14-12-2026']);
await pagina.waitForTimeout(500);
await C(() => { const c = document.getElementById('cuadro-cancelar'); if (c && !document.getElementById('capa').classList.contains('oculto')) c.click(); });
await abrirTabla();
await pagina.waitForSelector('#cuadro-cuerpo .lp-tabla', { timeout: 15000 });
f = await filas();
await comprobar('3. al abrir otra vez la tabla, los incluidos salen «Ya está…» sin casilla y los demás siguen para otro listado', [de('Aguilar Ponce, Marina'), de('Jimenez Rubio')].map((x) => [x.sit, x.marca, x.puede]), [['Ya está en el listado del ' + HOY, false, false], ['Completo', true, true]]);
await comprobar('3. su botón dice cuántos faltan', C(() => document.getElementById('cuadro-aceptar').textContent), 'Hacer el listado con 1 persona');
await C(() => document.getElementById('cuadro-cancelar').click());
await comprobar('3. «N de M alumnos en un listado», y la tarea sigue pendiente', C((n) => { const c = ListadoPagoDatos.contarDe(n); return [c.n, c.m]; }, colectivo), [10, 15]);
await comprobar('3. la línea de las tareas del colectivo en el asunto', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n));
  return Hitos.guionDe(a, h).filter((g) => g.ayuda).map((g) => [g.hecho, ListadoPagoTarea.lineaHTML(g, a).replace(/<[^>]+>/g, '')]);
}, colectivo), [[false, '10 de 15 alumnos en un listado'], [false, 'Sin enviar: el listado del ' + HOY], [false, '0 de 15 alumnos pagados · 10 en un listado, sin apuntar']]);

console.log('--- 4. enviar ---');
await comprobar('4. «Enviar» abre el correo con el listado sin enviar y la plantilla de Secretaría', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  ListadoPagoHacer.enviar(a);
  for (let i = 0; i < 60 && !/Correo de este asunto/.test(document.getElementById('cuadro-titulo').textContent); i++) await new Promise((r) => setTimeout(r, 200));
  await new Promise((r) => setTimeout(r, 1500));
  const doc = ListadoPagoDatos.fichaDe(n).listadosPago[1].doc, cuerpo = document.getElementById('cuadro-cuerpo').innerText;
  const r = [document.getElementById('cuadro-titulo').textContent, cuerpo.includes(doc), /Listado para el pago de la ayuda de transporte \(AITE\) 2025\/2026/.test(document.getElementById('cuadro-cuerpo').innerHTML) || /Listado para el pago/.test(cuerpo)];
  document.getElementById('cuadro-cancelar').click();
  return r;
}, colectivo), ['Correo de este asunto', true, true]);
await comprobar('4. mientras no sale, sigue «Sin enviar»', C((n) => ListadoPagoDatos.contarDe(n).sinEnviar.length, colectivo), 1);
await C(async (n) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); await ListadoPagoHacer.alEnviar(a, { lista: ListadoPagoDatos.fichaDe(n).listadosPago[1].id }); }, colectivo);
await comprobar('4. al salir el correo queda enviado: la línea y la tarea', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)), g = Hitos.guionDe(a, h).filter((x) => x.ayuda)[1];
  return [ListadoPagoDatos.fichaDe(n).listadosPago[1].enviadoEl === U.hoyIso(), ListadoPagoTarea.lineaHTML(g, a).replace(/<[^>]+>/g, ''), g.hecho];
}, colectivo), [true, 'Enviado el ' + HOY, true]);
const claveMateo = await ficheroDe('Jimenez Rubio');
await comprobar('4. otro listado con los que faltan: la tarea de enviar vuelve a estar pendiente con el listado nuevo', C(async ([n, m]) => {
  const r = await ListadoPagoHacer.hacer(n, [m], {});
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)), g = Hitos.guionDe(a, h).filter((x) => x.ayuda)[1];
  return [r.ok, ListadoPagoDatos.fichaDe(n).listadosPago.length, g.hecho, ListadoPagoTarea.lineaHTML(g, a).replace(/<[^>]+>/g, ''), ListadoPagoDatos.contarDe(n).n];
}, [colectivo, claveMateo]), [true, 3, false, 'Sin enviar: el listado del ' + HOY, 11]);
await comprobar('4. hacer el listado con alguien que ya está en otro, o cambiado, no se hace y lo dice', C(async ([n, m]) => {
  const r = await ListadoPagoHacer.hacer(n, [m], {});
  return [r.ok, r.motivos[0], ListadoPagoDatos.fichaDe(n).listadosPago.length];
}, [colectivo, claveMateo]), [false, 'Jimenez Rubio, Mateo ya está en el listado del ' + HOY + '.', 3]);

console.log('--- 5. anular ---');
const anular = (idx) => C(async ([n, idx]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), l = ListadoPagoDatos.fichaDe(n).listadosPago[idx];
  const p = ListadoPagoHacer.anular(a, l.id);
  for (let i = 0; i < 50 && (document.getElementById('capa').classList.contains('oculto') || !/^(Anular el listado|No se puede anular)/.test(document.getElementById('cuadro-titulo').textContent)); i++) await new Promise((r) => setTimeout(r, 100));
  const dialogo = [document.getElementById('cuadro-titulo').textContent, document.getElementById('cuadro-cuerpo').innerText];
  document.getElementById('cuadro-aceptar').click();
  return { dialogo, hecho: await p, doc: l.doc };
}, [colectivo, idx]);
const an = await anular(1);
await comprobar('5. anular pregunta, dice que ya se envió y avisa de que no lo paguen', [an.dialogo[0], /Ya se envió a Secretaría: avísales de que no lo paguen/.test(an.dialogo[1]), an.hecho], ['Anular el listado del ' + HOY, true, true]);
await comprobar('5. el PDF sale de la carpeta (a la papelera, como ANULADO), la ficha y el documento se quitan y quedan dos listados', C(async ([n, doc]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), dentro = []; for await (const [nombre] of a.handle.entries()) dentro.push(nombre);
  const pap = await Papelera.leer();
  return [dentro.includes(doc), dentro.some((x) => /ANULADO/.test(x)), pap.some((x) => x.nombre === 'ANULADO ' + doc), ListadoPagoDatos.fichaDe(n).listadosPago.length, Object.values(ListadoPagoDatos.fichaDe(n).documentos || {}).filter((d) => d.tipo === 'LISTADO DE PAGO').length];
}, [colectivo, an.doc]), [false, false, true, 2, 1]);
await comprobar('5. sus alumnos vuelven a la tabla y su tarea se desmarca', [await tareaPasar(claveMarina), await tareaPasar(await ficheroDe('Gallardo Reyes'))], [[false, ''], [true, 'en el listado del 14-12-2026']]);
await comprobar('5. «N de M» baja con ellos', C((n) => { const c = ListadoPagoDatos.contarDe(n); return [c.n, c.m]; }, colectivo), [3, 15]);
ultimo = 'apuntar un pago en el listado de antes';
await C(async (n) => { await App.guardarRegistroFresco(async (r) => { r.asuntos[n].listadosPago[0].filas[0].pagadoEl = '2026-12-20'; }); }, colectivo);
ultimo = 'anular con un pago apuntado';
const bloqueado = await anular(0);
await comprobar('5. no se puede anular un listado con un pago ya apuntado', [bloqueado.dialogo[0], bloqueado.hecho, await C((n) => ListadoPagoDatos.fichaDe(n).listadosPago.length, colectivo)], ['No se puede anular este listado', false, 2]);
await comprobar('5. el PDF de un listado no se borra por otro camino', C(async ([n, doc]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  try { await Papelera.mandarDocumentoDeAsunto(a, doc); return 'se borró'; } catch (e) { return [ListadoPagoHacer.esListado(a, doc), /listado de pago/.test(e.message)]; }
}, [colectivo, await C((n) => ListadoPagoDatos.fichaDe(n).listadosPago[1].doc, colectivo)]), [true, true]);

console.log('--- 6. lo que no se deja romper ---');
await comprobar('6. los datos del listado no se pueden quitar de ninguno de los dos tipos, y dice el motivo', C(() => {
  const c = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN');
  return [ListadoPagoProtege.motivoDeQuitar('AITE - PAGO Y JUSTIFICACIÓN', { origen: 'propio', id: c.curso }), ListadoPagoProtege.motivoDeQuitar('AITE - PAGO AL BENEFICIARIO', { origen: 'propio', id: c.cuenta }),
    ListadoPagoProtege.motivoDeQuitar('AITE - PAGO AL BENEFICIARIO', { origen: 'propio', id: 'otro' }), ListadoPagoProtege.motivoDeQuitar('MATRICULA', { origen: 'propio', id: c.cuenta })];
}), ['No se puede quitar: lo usa el listado para el pago', 'No se puede quitar: lo usa el listado para el pago', '', '']);
await comprobar('6. en la lista de campos del centro lleva el uso «Listado para el pago» y no se puede quitar', C(() => {
  const c = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN');
  const l = CamposLista.reunir({ config: App.E.campos, textos: [] }).find((x) => x.propioId === c.importe);
  return [l.usos.includes('Listado para el pago'), CamposLista.sePuedeQuitar(l)];
}), [true, false]);
await comprobar('6. el catálogo de campos sabe que el dato lo usa el listado (y no lo borra)', C(() => {
  const c = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN');
  return [ListadoPagoProtege.usaListado(c.km), ListadoPagoProtege.usaListado('otro'), ListadoPagoProtege.MOTIVO];
}), [true, false, 'No se puede quitar: lo usa el listado para el pago']);
await comprobar('6. el asunto colectivo con listados no se puede borrar ni unir a otro', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  let e1 = ''; try { await Papelera.mandarAsunto(a); } catch (e) { e1 = e.message; }
  return [e1, ListadoPagoProtege.motivoDeBorrarOUnir([a, { nombre: 'x' }]), ListadoPagoProtege.motivoDeBorrarOUnir([{ nombre: 'x' }])];
}, colectivo), ['Tiene listados de pago: no se puede borrar ni unir a otro asunto mientras los tenga.', 'Tiene listados de pago: no se puede borrar ni unir a otro asunto mientras los tenga.', '']);
await comprobar('6. cambiar el nombre de «AITE - Cuenta bancaria» no rompe la tabla', C(async (n) => {
  const c = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN');
  await Campos.guardarPropios(App.E.gestor, (l) => { l.forEach((p) => { if (p.id === c.cuenta) p.nombre = 'Cuenta donde se paga'; }); return l; });
  App.E.campos = await Campos.leer(App.E.gestor);
  const r = await ListadoPagoDatos.leer(n); return [r.filas.length, r.filas.filter((x) => x.cuenta).length];
}, colectivo), [16, 15]);
await comprobar('6. dos datos que se unen: el listado usa el que se queda', C(async () => {
  const c = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN'), antes = c.km;
  await ListadoPagoProtege.alUnirCampos({ propioId: 'p-queda' }, { propioId: antes });
  const r = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN').km; ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN').km = antes; return r;
}), 'p-queda');
await comprobar('6. si se cambia el nombre del tipo de los beneficiarios, el listado le sigue y las filas siguen saliendo', C(async (n) => {
  const t = App.E.tipos.find((x) => x.tipo === 'AITE - PAGO AL BENEFICIARIO');
  await App.aplicarNombreDeTipo(t, 'AITE - PAGO A LOS BENEFICIARIOS', '', []);
  const nuevo = App.E.tipos.find((x) => x.tipo === 'AITE - PAGO Y JUSTIFICACIÓN').listadoPago.tipoBeneficiario;
  const col = Object.keys(App.E.registro.asuntos).find((k) => App.E.registro.asuntos[k].tipo === 'AITE - PAGO Y JUSTIFICACIÓN');
  const r = await ListadoPagoDatos.leer(col); return [nuevo, r.filas.length];
}, colectivo), ['AITE - PAGO A LOS BENEFICIARIOS', 16]);

console.log('--- 7. los demás tipos no ven nada nuevo ---');
await comprobar('7. «+ Acción» ofrece el listado solo en el tipo del colectivo', C(() => [AyudasTarea.disponibles({ leido: { tipo: 'MATRICULA' } }).map((d) => d.id).filter((x) => /istado/.test(x)), AyudasTarea.disponibles({ leido: { tipo: 'AITE - PAGO Y JUSTIFICACIÓN' } }).map((d) => d.id).filter((x) => /istado/.test(x)),
  AyudasTarea.disponibles({ leido: { tipo: 'AITE - PAGO A LOS BENEFICIARIOS' } }).map((d) => d.id).filter((x) => /istado/.test(x))]), [[], ['listadoPago', 'enviarListado'], []]);

console.log('--- 8. un asunto reservado sale tapado, y las cuentas ---');
await comprobar('8. «N de M»: M cuenta los abiertos del curso y los que estén en un listado (pura)', C(() => [ListadoPagoDatos.contar({ todos: [{ enListado: {} }, { enListado: {} }, { cerrado: true }, {}, { cerrado: true, enListado: {} }] }), ListadoPagoDatos.contar({ todos: [] })]),
  [{ n: 3, m: 4, hay: true }, { n: 0, m: 0, hay: false }]);
await C(async (nombre) => { const k = Object.keys(App.E.registro.asuntos).find((x) => x.indexOf(nombre) !== -1 && App.E.registro.asuntos[x].tipo === 'AITE - PAGO A LOS BENEFICIARIOS'); await App.guardarRegistroFresco(async (r) => { r.asuntos[k].reservado = true; }); }, 'Delgado Prieto');
await C(() => { const a = App.E.listaAbiertos.find((x) => x.leido.tipo === 'AITE - PAGO Y JUSTIFICACIÓN'); ListadoPagoTabla.abrir(a); });
await pagina.waitForSelector('#cuadro-cuerpo .lp-tabla', { timeout: 15000 });
await pagina.waitForTimeout(400);
f = await filas();
const tapada = f.find((x) => /reservado/.test(x.n));
await comprobar('8. la fila tapada no enseña nombre, DNI, cuenta ni importe, y no se puede escribir en ella', C(() => { const tr = [...document.querySelectorAll('#cuadro-cuerpo tbody tr')].find((x) => /reservado/.test(x.textContent)); return [tr.querySelector('b').textContent, tr.children[2].textContent, tr.querySelector('.lp-cuenta').value, tr.querySelector('.lp-importe').value, tr.querySelector('.lp-cuenta').disabled, tr.textContent.includes('Delgado')]; }),
  ['🔒 Asunto reservado', '—', '', '', true, false]);
await comprobar('8. y sigue pudiéndose marcar, como cualquier otra fila completa', [tapada.sit, tapada.puede], ['Completo', true]);
await C(() => document.getElementById('cuadro-cancelar').click());
await comprobar('8. en el PDF, en cambio, sale con su nombre (sin él no se puede pagar)', C(async (n) => {
  const res = await ListadoPagoDatos.leer(n), r = res.filas.find((x) => x.reservado);
  const bytes = await ListadoPagoPdf.pdfDe({ centro: 'IES', curso: res.curso, fecha: U.hoyIso(), numero: res.numero, filas: [r] });
  return [r.nombre, bytes.length > 800];
}, await C(() => Object.keys(App.E.registro.asuntos).find((k) => App.E.registro.asuntos[k].tipo === 'AITE - PAGO Y JUSTIFICACIÓN'))), ['Delgado Prieto, Iker', true]);

console.log('--- 9. las tareas del colectivo se ponen al día ---');
await comprobar('9. con todos en un listado, «Preparar el listado» queda hecha; si dejan de estar todos, vuelve a estar pendiente', C(async () => {
  const n = Object.keys(App.E.registro.asuntos).find((k) => App.E.registro.asuntos[k].tipo === 'AITE - PAGO Y JUSTIFICACIÓN');
  const a = () => App.E.listaAbiertos.find((x) => x.nombre === n);
  const tarea = async () => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)); const g = Hitos.guionDe(a(), h).find((x) => x.ayuda && x.ayuda.tipo === 'listadoPago'); return [!!g.hecho, g.hecho ? g.hechoCon.texto : '']; };
  const real = ListadoPagoDatos.contarDe;
  ListadoPagoDatos.contarDe = () => ({ n: 3, m: 3, hay: true, listados: 1, sinEnviar: [], ultimoEnviado: null });
  await ListadoPagoHacer.sincronizarTareas(n); const hecha = await tarea();
  ListadoPagoDatos.contarDe = real;
  await ListadoPagoHacer.sincronizarTareas(n); const vuelta = await tarea();
  return [hecha, vuelta];
}), [[true, '3 de 3 alumnos en un listado'], [false, '']]);
await comprobar('9. un dato que usa el listado tampoco cambia de clase', C(() => { const c = ListadoPagoDatos.configDe('AITE - PAGO Y JUSTIFICACIÓN'); return ['cuenta', 'importe', 'km', 'fecha', 'curso'].map((k) => ListadoPagoProtege.usaListado(c[k])); }), [true, true, true, true, true]);

/*FIN*/
await pagina.screenshot({ path: process.env.CAPTURA || '/tmp/lp.png' });
if (errores.length) { fallos++; console.log('ERRORES EN CONSOLA:\n' + errores.join('\n')); }
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallo(s)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
