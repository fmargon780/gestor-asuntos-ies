/* Prueba de la fila 1034 de docs/COLA.md (docs/1034-APUNTAR-LA-TRANSFERENCIA-AITE.md): apuntar la transferencia de la AITE una sola vez para todos.
   Chromium real con los datos inventados de la copia de pruebas (?demo=1&auto=1&pago=2; js/demo/datos-listado-pago.js): tres listados
   (14-12 con Vera y María, 10-12 con Olivia y Jaime ya apuntados y Alma sin apuntar, 17-12 con Leo y Emma).

   0. La tarea nueva llega sola a un centro que ya tenía las dos primeras (sin tocar lo hecho) y la línea de la tarea.
   1. La ventana: listados, fecha, alumnos sin apuntar, el botón que dice lo que hará, la fecha futura.
   2. Apuntar: «Pagado» escribe la fecha en el asunto; «No se pudo pagar» vuelve a la tabla; «Todavía no» no se toca.
   3. Un pago devuelto: se borra la fecha y vuelve a la tabla. 4. Lo que no se deja hacer (un asunto cerrado, lo ya apuntado, la fecha futura).
   5. Anular un listado cuyos alumnos volvieron a la tabla; las tareas del colectivo; un asunto reservado; lo que quedó a medias. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&pago=2';
const NUEVO = 'AITE - PAGO Y JUSTIFICACIÓN';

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
await pagina.waitForFunction((n) => { const k = Object.keys(App.E.registro.asuntos).find((x) => App.E.registro.asuntos[x].tipo === n); return k && (App.E.registro.asuntos[k].listadosPago || []).length === 3; }, NUEVO, { timeout: 60000 });
await pagina.waitForTimeout(2500);
const C = (f, a) => pagina.evaluate(f, a);
const HOY = await C(() => U.hoyIso());
const colectivo = await C((n) => Object.keys(App.E.registro.asuntos).find((x) => App.E.registro.asuntos[x].tipo === n), NUEVO);
const claveDe = (nombre) => C((nombre) => { const a = App.E.listaAbiertos.find((x) => x.nombre.indexOf(nombre) !== -1 && x.leido.tipo === 'AITE - PAGO AL BENEFICIARIO'); return a && a.nombre; }, nombre);
const [vera, maria, olivia, jaime, alma, leo, emma] = [await claveDe('Gallardo Reyes'), await claveDe('Quintero Maldonado'), await claveDe('Rivas Mena'), await claveDe('Soto Pardo'), await claveDe('Tapia Gil'), await claveDe('Uribe Cano'), await claveDe('Vidal Ruiz')];
const lista = (id) => C(([n, id]) => { const l = ListadoPagoDatos.fichaDe(n).listadosPago.find((x) => x.id === id); return JSON.parse(JSON.stringify(l)); }, [colectivo, id]);
const fila = async (id, clave) => (await lista(id)).filas.find((f) => f.clave === clave);
const fechaDe = (clave) => C(([n, clave]) => ListadoPagoDatos.valor(ListadoPagoDatos.fichaDe(clave), ListadoPagoDatos.configDe(n).fecha), [NUEVO, clave]);
const tareaPasar = (clave) => C(async (clave) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === clave), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(clave));
  const g = Hitos.guionDe(a, h).find((x) => x.origenGuia === 'pb-1');
  return [!!g.hecho, g.hecho ? g.hechoCon.texto : ''];
}, clave);
const tareasColectivo = () => C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n));
  return Hitos.guionDe(a, h).filter((g) => g.ayuda).map((g) => [g.ayuda.tipo, !!g.hecho, ListadoPagoTarea.lineaHTML(g, a).replace(/<[^>]+>/g, '')]);
}, colectivo);
const contar = () => C((n) => { const c = ListadoPagoDatos.contarDe(n); return [c.n, c.m, c.pagados, c.esperan, c.apuntados]; }, colectivo);

console.log('--- 0. la tarea nueva y su línea ---');
await comprobar('0. la guía y el asunto colectivo tienen «Apuntar la transferencia» detrás de «Enviar el listado a Secretaría»', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n));
  return [GuiasDelCentro.pasosDe('AITE - PAGO Y JUSTIFICACIÓN').find((x) => x.listaDeTareas).guion.map((g) => g.texto).slice(0, 4), Hitos.guionDe(a, h).map((g) => g.texto).slice(0, 4)];
}, colectivo), [['Pago', 'Preparar el listado para el pago', 'Enviar el listado a Secretaría', 'Apuntar la transferencia'], ['Preparar el listado para el pago', 'Enviar el listado a Secretaría', 'Apuntar la transferencia', 'Unificar todos los Recibís y DNIs de los perceptores']]);
await comprobar('0. «N de M alumnos pagados» y cuántos hay en un listado sin apuntar; el botón sale', C(async (n) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)), g = Hitos.guionDe(a, h).find((x) => x.ayuda && x.ayuda.tipo === 'apuntarTransferencia');
  return [ListadoPagoTarea.lineaHTML(g, a).replace(/<[^>]+>/g, ''), ListadoPagoTarea.oferta(g.ayuda, a, { boton: 'Apuntar la fecha' })];
}, colectivo), ['2 de 20 alumnos pagados · 5 en un listado, sin apuntar', { k: 'apuntarTransferencia', texto: 'Apuntar la fecha' }]);
await comprobar('0. la acción solo se ofrece en «+ Acción» en el tipo del listado', C(() => [AyudasTarea.disponibles({ leido: { tipo: 'MATRICULA' } }).map((d) => d.id).includes('apuntarTransferencia'), AyudasTarea.disponibles({ leido: { tipo: 'AITE - PAGO Y JUSTIFICACIÓN' } }).map((d) => d.id).includes('apuntarTransferencia')]), [false, true]);
await comprobar('0. un centro que ya tenía las dos primeras tareas recibe la tercera, en su sitio y sin tocar lo hecho', C(async (n) => {
  const a = () => App.E.listaAbiertos.find((x) => x.nombre === n);
  const quitar = async () => { await Hitos.cambiar((d) => { const h = AsuntoSinHitos.hitoDe(d.porAsunto[n].hitos); h.guionPropio = h.guionPropio.filter((x) => !(x.ayuda && x.ayuda.tipo === 'apuntarTransferencia')); return d; }); };
  const h0 = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)), uno = Hitos.guionDe(a(), h0).find((g) => /Unificar/.test(g.texto));
  await Hitos.marcarConDatos(n, h0.id, uno.id, { fecha: U.hoyIso(), texto: '' });
  await quitar();
  const sin = Hitos.guionDe(a(), AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n))).map((g) => g.texto).length;
  /* la guía como la dejó la fila 1033: sin la tercera */
  const pasos = JSON.parse(JSON.stringify(GuiasDelCentro.pasosDe('AITE - PAGO Y JUSTIFICACIÓN'))), p = pasos.find((x) => x.listaDeTareas);
  p.guion = p.guion.filter((g) => !(g.ayuda && g.ayuda.tipo === 'apuntarTransferencia'));
  await GuiasDelCentro.guardarPasos('AITE - PAGO Y JUSTIFICACIÓN', Guias.normalizar(pasos), { sinLlevar: true });
  let r = null;
  for (let i = 0; i < 60 && !r; i++) { r = await ListadoPagoLlegada.pasada({ forzar: true }); if (!r) await new Promise((ok) => setTimeout(ok, 250)); }   /* con un guardado en marcha no corre: se reintenta */
  await new Promise((ok) => setTimeout(ok, 800));
  const h1 = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)), g1 = Hitos.guionDe(a(), h1);
  return [sin, g1.length, g1.slice(0, 4).map((g) => g.texto), !!g1.find((g) => /Unificar/.test(g.texto)).hecho, !!r.tareas, g1.filter((g) => g.ayuda && g.ayuda.tipo === 'apuntarTransferencia').length];
}, colectivo), [6, 7, ['Preparar el listado para el pago', 'Enviar el listado a Secretaría', 'Apuntar la transferencia', 'Unificar todos los Recibís y DNIs de los perceptores'], true, true, 1]);

console.log('--- 1. la ventana ---');
const abrirVentana = async () => {
  await C((n) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); ListadoPagoTransferenciaVentana.abrir(a); }, colectivo);
  await pagina.waitForSelector('#lpt-fecha', { timeout: 15000 });
  await pagina.waitForTimeout(300);
};
const cerrarVentana = async () => { await C(() => { const c = document.getElementById('cuadro-cancelar'); if (c && !document.getElementById('capa').classList.contains('oculto')) c.click(); }); await pagina.waitForTimeout(300); };
const ver = () => C(() => ({
  titulo: document.getElementById('cuadro-titulo').textContent,
  opciones: [...document.querySelectorAll('#lpt-cual option')].map((o) => o.textContent),
  elegido: (document.getElementById('lpt-cual') || {}).selectedOptions ? document.getElementById('lpt-cual').selectedOptions[0].textContent : '',
  fecha: [document.getElementById('lpt-fecha').value, document.getElementById('lpt-fecha').max],
  sin: [...document.querySelectorAll('#cuadro-cuerpo .lpt-lin:not(.lpt-dev)')].map((l) => [l.children[0].textContent, l.children[1].textContent, l.querySelector('select').value]),
  pagados: (document.querySelector('#cuadro-cuerpo .lp-verde') || {}).textContent || '',
  devolver: [...document.querySelectorAll('#lpt-dev option')].map((o) => o.textContent),
  boton: document.getElementById('cuadro-aceptar').textContent, desactivado: document.getElementById('cuadro-aceptar').disabled,
  devolverActivo: document.getElementById('lpt-devolver') ? !document.getElementById('lpt-devolver').disabled : null }));
await abrirVentana();
let v = await ver();
await comprobar('1. el título, los tres listados (se elige cuál) y el que sale es el primero con alguien sin apuntar', [v.titulo, v.opciones, v.elegido], ['Apuntar la transferencia',
  ['Del 10-12-2026 · 3 personas · 710,00 €', 'Del 14-12-2026 · 2 personas · 370,80 €', 'Del 17-12-2026 · 2 personas · 375,50 €'], 'Del 10-12-2026 · 3 personas · 710,00 €']);
await comprobar('1. la fecha es hoy y no puede ser posterior', v.fecha, [HOY, HOY]);
await comprobar('1. sus alumnos sin apuntar, con su importe y «Pagado» de entrada', v.sin, [['Tapia Gil, Alma', '285,00 €', 'si']]);
await comprobar('1. cuántos hay ya apuntados, el desplegable de los pagados devueltos y el botón del pie', [v.pagados, v.devolver, v.boton, v.desactivado, v.devolverActivo], ['2 alumnos ya apuntados como pagados.',
  ['No', 'Rivas Mena, Olivia · 195,00 € · pagado el 12-12-2026', 'Soto Pardo, Jaime · 230,00 € · pagado el 12-12-2026'], 'Apuntar la fecha a 1 alumno', false, false]);
await pagina.screenshot({ path: process.env.CAPTURA || '/tmp/lpt-ventana.png' });
await pagina.selectOption('.lpt-q', 'aun');
await comprobar('1. con todos en «Todavía no» dice «Nada que apuntar» y no se puede pulsar', C(() => [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-aceptar').disabled]), ['Nada que apuntar', true]);
await pagina.selectOption('.lpt-q', 'no');
await comprobar('1. con alguien en «No se pudo pagar» y nadie pagado, dice «Devolver N a la tabla»', C(() => [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-aceptar').disabled]), ['Devolver 1 a la tabla', false]);
await pagina.selectOption('.lpt-q', 'si');
await pagina.fill('#lpt-fecha', '2999-01-01');
await comprobar('1. con una fecha futura el botón no se puede pulsar; sin fecha, tampoco', [await C(() => document.getElementById('cuadro-aceptar').disabled), await (async () => { await pagina.fill('#lpt-fecha', ''); return C(() => document.getElementById('cuadro-aceptar').disabled); })()], [true, true]);
await pagina.fill('#lpt-fecha', HOY);
await comprobar('1. con una fecha buena se puede', C(() => document.getElementById('cuadro-aceptar').disabled), false);
await pagina.selectOption('#lpt-cual', 'l-demo-1');
await pagina.waitForTimeout(500);
v = await ver();
await comprobar('1. al elegir otro listado, enseña solo a los suyos (y nadie ya apuntado)', [v.elegido, v.sin, v.pagados, v.devolver], ['Del 14-12-2026 · 2 personas · 370,80 €',
  [['Gallardo Reyes, Vera', '250,80 €', 'si'], ['Quintero Maldonado, María Concepción Josefa Remedios', '120,00 €', 'si']], '', []]);

console.log('--- 2. apuntar ---');
await C(() => { window.__avisos = []; const o = U.aviso; U.aviso = function (t, c) { window.__avisos.push([t, c]); return o.apply(this, arguments); }; });
await pagina.selectOption('.lpt-q[data-clave="' + vera + '"]', 'si');
await pagina.selectOption('.lpt-q[data-clave="' + maria + '"]', 'no');
await pagina.fill('#lpt-fecha', '2026-12-18');
await comprobar('2. el botón dice a cuántos apunta la fecha', C(() => document.getElementById('cuadro-aceptar').textContent), 'Apuntar la fecha a 1 alumno');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(([n, m]) => (ListadoPagoDatos.fichaDe(n).listadosPago.find((l) => l.id === 'l-demo-1').filas.find((f) => f.clave === m) || {}).noPagado === 'no-se-pudo', [colectivo, maria], { timeout: 20000 });
await pagina.waitForTimeout(1500);
await comprobar('2. la ventana se cierra y avisa: la fecha escrita y quién vuelve a la tabla', C(() => [document.getElementById('capa').classList.contains('oculto'), window.__avisos.map((x) => x[0]).filter((t) => /Fecha escrita/.test(t))]), [true, ['Fecha escrita en 1 asunto. 1 vuelve a la tabla para otro listado.']]);
const fv = await fila('l-demo-1', vera), fm = await fila('l-demo-1', maria);
await comprobar('2. en el listado, Vera queda con su fecha y María como «no se pudo pagar»', [fv.pagadoEl, fv.escrito, fv.noPagado, fm.pagadoEl, fm.noPagado, fm.noPagadoEl === HOY, fm.desmarcado], ['2026-12-18', true, false, '', 'no-se-pudo', true, true]);
await comprobar('2. la fecha está en «Datos» del asunto de Vera y en el de nadie más de ese listado', [await fechaDe(vera), await fechaDe(maria)], ['2026-12-18', '']);
await comprobar('2. el recibí generado lleva esa fecha (la usa Plantillas)', C(async ([n, v]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === v), val = await Plantillas.valoresDeAsunto(a, { fecha: U.hoyIso(), conLoQueFalta: false });
  const t = JSON.stringify(val); return /2026-12-18|18\/12\/2026|18-12-2026/.test(t);
}, [NUEVO, vera]), true);
await comprobar('2. la tarea del alumno de Vera sigue hecha y la de María vuelve a quedar sin hacer', [await tareaPasar(vera), await tareaPasar(maria)], [[true, 'en el listado del 14-12-2026'], [false, '']]);
await comprobar('2. «N de M», pagados y los que esperan se ponen al día (María ya no está en un listado)', contar(), [6, 20, 3, 3, 3]);
await comprobar('2. las líneas de las tareas del colectivo', tareasColectivo(), [['listadoPago', false, '6 de 20 alumnos en un listado'], ['enviarListado', false, 'Sin enviar: el listado del 17-12-2026'], ['apuntarTransferencia', false, '3 de 20 alumnos pagados · 3 en un listado, sin apuntar']]);
await C((n) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); ListadoPagoTabla.abrir(a); }, colectivo);
await pagina.waitForSelector('#cuadro-cuerpo .lp-tabla', { timeout: 15000 });
await pagina.waitForTimeout(500);
await comprobar('2. en la tabla, María vuelve sin marcar y con su aviso; Vera ya no sale; los pagados se cuentan', C(() => {
  const tr = [...document.querySelectorAll('#cuadro-cuerpo tbody tr')];
  const de = (x) => tr.find((t) => t.querySelector('b').textContent.startsWith(x));
  return [de('Quintero').querySelector('.lp-sit').innerText.replace(/\n/g, ' | '), de('Quintero').querySelector('.lp-marca').checked, !de('Quintero').querySelector('.lp-marca').disabled,
    !!de('Gallardo'), [...document.querySelectorAll('#cuadro-cuerpo .lp-aviso')].map((x) => x.textContent).filter((t) => /pagado/.test(t))];
}), ['No se pudo pagar en el listado del 14-12-2026. Revisa la cuenta', false, true, false, ['No salen 3 ya pagados.']]);
await C(() => document.getElementById('cuadro-cancelar').click());
await comprobar('2. quien sigue en «Todavía no» no puede entrar en otro listado', C(async ([n, a]) => { const r = await ListadoPagoHacer.hacer(n, [a], {}); return [r.ok, r.motivos && r.motivos[0]]; }, [colectivo, alma]), [false, 'Tapia Gil, Alma ya está en el listado del 10-12-2026.']);

console.log('--- 3. un pago devuelto ---');
await abrirVentana();
await pagina.selectOption('#lpt-cual', 'l-demo-0');
await pagina.waitForTimeout(400);
await comprobar('3. el botón de devolver no se puede pulsar hasta elegir a alguien', C(() => document.getElementById('lpt-devolver').disabled), true);
await pagina.selectOption('#lpt-dev', olivia);
await comprobar('3. al elegirlo, se puede', C(() => document.getElementById('lpt-devolver').disabled), false);
await pagina.click('#lpt-devolver');
await pagina.waitForFunction(([n, o]) => (ListadoPagoDatos.fichaDe(n).listadosPago.find((l) => l.id === 'l-demo-0').filas.find((f) => f.clave === o) || {}).noPagado === 'devuelto', [colectivo, olivia], { timeout: 20000 });
await pagina.waitForTimeout(1500);
const fo = await fila('l-demo-0', olivia);
await comprobar('3. en el listado, su fila queda «devuelto» con la fecha de antes guardada', [fo.pagadoEl, fo.noPagado, fo.pagadoAntes, fo.escrito, fo.desmarcado], ['', 'devuelto', '2026-12-12', true, true]);
await comprobar('3. su fecha se borra del asunto y su tarea vuelve a quedar sin hacer; la de Jaime sigue', [await fechaDe(olivia), await fechaDe(jaime), await tareaPasar(olivia), (await tareaPasar(jaime))[0]], ['', '2026-12-12', [false, ''], true]);
await comprobar('3. la ventana sigue abierta y al día: Olivia ya no está entre los pagados, y avisa', C(() => [!document.getElementById('capa').classList.contains('oculto'), [...document.querySelectorAll('#lpt-dev option')].map((o) => o.textContent), window.__avisos.map((x) => x[0]).filter((t) => /vuelve a la tabla/.test(t) && /Rivas/.test(t))]),
  [true, ['No', 'Soto Pardo, Jaime · 230,00 € · pagado el 12-12-2026'], ['Rivas Mena, Olivia vuelve a la tabla para otro listado.']]);
await cerrarVentana();
await C((n) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); ListadoPagoTabla.abrir(a); }, colectivo);
await pagina.waitForSelector('#cuadro-cuerpo .lp-tabla', { timeout: 15000 });
await pagina.waitForTimeout(500);
await comprobar('3. en la tabla, Olivia vuelve sin marcar y con «El banco devolvió el pago…»', C(() => {
  const tr = [...document.querySelectorAll('#cuadro-cuerpo tbody tr')].find((t) => t.querySelector('b').textContent.startsWith('Rivas'));
  return [tr.querySelector('.lp-sit').innerText, tr.querySelector('.lp-marca').checked, !tr.querySelector('.lp-marca').disabled, document.querySelector('#lp-fallo') && document.getElementById('cuadro-aceptar').textContent];
}), ['El banco devolvió el pago del listado del 10-12-2026. Revisa la cuenta', false, true, 'Hacer el listado con 7 personas']);
await C(() => document.getElementById('cuadro-cancelar').click());
await comprobar('3. puede entrar en otro listado y entonces queda en él (el aviso de antes ya no sale)', C(async ([n, o]) => {
  const r = await ListadoPagoHacer.hacer(n, [o], {});
  const x = (await ListadoPagoDatos.leer(n, { sinPersonas: true })).todos.find((y) => y.clave === o);
  return [r.ok, x.enListado && x.enListado.fecha === U.hoyIso(), !!x.fallo, x.situacion[0].texto];
}, [colectivo, olivia]), [true, true, false, 'Ya está en el listado del ' + await C(() => ListadoPagoDatos.fechaCorta(U.hoyIso()))]);

console.log('--- 4. lo que no se deja hacer ---');
await comprobar('4. una fecha futura no se apunta', C(async ([n, j]) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); const r = await ListadoPagoTransferencia.apuntar(a, 'l-demo-2', '2999-01-01', { [j]: 'si' }); return [r.ok, r.motivos[0]]; }, [colectivo, leo]),
  [false, 'La fecha de la transferencia no puede ser de un día que aún no ha llegado.']);
await comprobar('4. lo que ya está apuntado no se vuelve a apuntar (dos personas a la vez): lo dice y no cambia nada', C(async ([n, j]) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); const r = await ListadoPagoTransferencia.apuntar(a, 'l-demo-1', '2026-12-19', { [j]: 'si' }); return [r.ok, r.motivos[0]]; }, [colectivo, vera]),
  [false, 'Gallardo Reyes, Vera ya tiene apuntado qué ha pasado con su pago.']);
await comprobar('4. y la fecha de Vera sigue siendo la primera', fechaDe(vera), '2026-12-18');
await comprobar('4. un asunto cerrado no se toca: se dice, y el listado sí queda apuntado', C(async ([n, tipo]) => {
  const k = Object.keys(App.E.registro.asuntos).find((x) => x.indexOf('Lara Quintero') !== -1 && App.E.registro.asuntos[x].tipo === 'AITE - PAGO AL BENEFICIARIO');
  await App.guardarRegistroFresco(async (r) => { r.asuntos[n].listadosPago.find((l) => l.id === 'l-demo-2').filas.push({ clave: k, asunto: '', nombre: 'Lara Quintero, Bruno', idEscolar: '2100013', dni: '', unidad: '', cuenta: '', km: '8', importe: 190, pagadoEl: '', noPagado: false, marcado: true }); });
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const r = await ListadoPagoTransferencia.apuntar(a, 'l-demo-2', '2026-12-19', { [k]: 'si' });
  const f = App.E.registro.asuntos[n].listadosPago.find((l) => l.id === 'l-demo-2').filas.find((x) => x.clave === k);
  return [r.ok, r.cerrados, r.fallos, f.pagadoEl, ListadoPagoDatos.valor(App.E.registro.asuntos[k], ListadoPagoDatos.configDe(tipo).fecha)];
}, [colectivo, NUEVO]), [true, ['Lara Quintero, Bruno'], [], '2026-12-19', '']);

console.log('--- 5. anular, las tareas y lo que queda a medias ---');
await comprobar('5. un listado con alguien ya apuntado no se puede anular (el del 10-12 lleva a Jaime)', C(async ([n]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n);
  const p = ListadoPagoHacer.anular(a, 'l-demo-0');
  for (let i = 0; i < 50 && (document.getElementById('capa').classList.contains('oculto') || !/^(Anular el listado|No se puede anular)/.test(document.getElementById('cuadro-titulo').textContent)); i++) await new Promise((r) => setTimeout(r, 100));
  const t = document.getElementById('cuadro-titulo').textContent; document.getElementById('cuadro-aceptar').click();
  return [t, await p];
}, [colectivo]), ['No se puede anular este listado', false]);
await comprobar('5. un listado cuyos alumnos volvieron a la tabla sí se puede anular, y a esos no se les toca', C(async ([n, v, m]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === n), ids = [v, m];
  const r = await ListadoPagoHacer.hacer(n, ids, {});
  const l = ListadoPagoDatos.fichaDe(n).listadosPago.find((x) => x.id === r.lista.id);
  const ap = await ListadoPagoTransferencia.apuntar(a, l.id, U.hoyIso(), { [m]: 'no' });
  const esperaba = [r.ok, ap.ok, ListadoPagoDatos.fichaDe(n).listadosPago.find((x) => x.id === l.id).filas.find((f) => f.clave === m).noPagado];
  const p = ListadoPagoHacer.anular(a, l.id);
  for (let i = 0; i < 50 && (document.getElementById('capa').classList.contains('oculto') || !/^(Anular el listado|No se puede anular)/.test(document.getElementById('cuadro-titulo').textContent)); i++) await new Promise((r2) => setTimeout(r2, 100));
  const t = document.getElementById('cuadro-titulo').textContent; document.getElementById('cuadro-aceptar').click();
  return esperaba.concat([t.replace(/ del .*/, ''), await p, ListadoPagoDatos.fichaDe(n).listadosPago.some((x) => x.id === l.id)]);
}, [colectivo, await claveDe('Aguilar Ponce, Marina'), await claveDe('Castro Reina')]), [true, true, 'no-se-pudo', 'Anular el listado', true, false]);
await comprobar('5. con todos pagados, «Apuntar la transferencia» queda hecha; si dejan de estarlo, vuelve a estar pendiente', C(async (n) => {
  const a = () => App.E.listaAbiertos.find((x) => x.nombre === n);
  const tarea = async () => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(n)); const g = Hitos.guionDe(a(), h).find((x) => x.ayuda && x.ayuda.tipo === 'apuntarTransferencia'); return [!!g.hecho, g.hecho ? g.hechoCon.texto : '']; };
  const real = ListadoPagoDatos.contarDe;
  ListadoPagoDatos.contarDe = () => ({ n: 3, m: 3, pagados: 3, esperan: 0, apuntados: 3, hay: true, listados: 1, sinEnviar: [], ultimoEnviado: null });
  await ListadoPagoHacer.sincronizarTareas(n); const hecha = await tarea();
  ListadoPagoDatos.contarDe = real;
  await ListadoPagoHacer.sincronizarTareas(n); const vuelta = await tarea();
  return [hecha, vuelta];
}, colectivo), [[true, '3 de 3 alumnos pagados'], [false, '']]);
await comprobar('5. sin nadie en un listado ni pagado, la tarea no ofrece el botón', C((n) => {
  const real = ListadoPagoDatos.contarDe;
  ListadoPagoDatos.contarDe = () => ({ n: 0, m: 3, pagados: 0, esperan: 0, apuntados: 0, hay: true, listados: 0, sinEnviar: [], ultimoEnviado: null });
  const o = ListadoPagoTarea.oferta({ tipo: 'apuntarTransferencia' }, { nombre: n }, { boton: 'Apuntar la fecha' });
  ListadoPagoDatos.contarDe = real; return o;
}, colectivo), null);
await comprobar('5. lo que quedó a medias se reintenta al abrir la ventana: la fecha que faltaba en el asunto de Jaime vuelve', C(async ([n, j, tipo]) => {
  const a = App.E.listaAbiertos.find((x) => x.nombre === j), campo = Campos.propioDe(ListadoPagoDatos.configDe(tipo).fecha, App.E.campos).nombre;
  await DatosDelAsunto.guardar(a, campo, '');
  await App.guardarRegistroFresco(async (r) => { r.asuntos[n].listadosPago.find((l) => l.id === 'l-demo-0').filas.find((f) => f.clave === j).escrito = false; });
  const antes = ListadoPagoDatos.valor(ListadoPagoDatos.fichaDe(j), ListadoPagoDatos.configDe(tipo).fecha);
  const res = await ListadoPagoDatos.leer(n, { sinPersonas: true });
  const fallos = await ListadoPagoTransferencia.reintentar(App.E.listaAbiertos.find((x) => x.nombre === n), res);
  return [antes, fallos, ListadoPagoDatos.valor(ListadoPagoDatos.fichaDe(j), ListadoPagoDatos.configDe(tipo).fecha), ListadoPagoDatos.fichaDe(n).listadosPago.find((l) => l.id === 'l-demo-0').filas.find((f) => f.clave === j).escrito];
}, [colectivo, jaime, NUEVO]), ['', [], '2026-12-12', true]);
await C(async (k) => { await App.guardarRegistroFresco(async (r) => { r.asuntos[k].reservado = true; }); }, leo);
await abrirVentana();
await pagina.selectOption('#lpt-cual', 'l-demo-2');
await pagina.waitForTimeout(400);
await comprobar('5. un asunto reservado sale tapado en la ventana', C(() => [document.getElementById('cuadro-cuerpo').innerText.includes('Uribe'), document.getElementById('cuadro-cuerpo').innerText.includes('🔒 Asunto reservado')]), [false, true]);
await cerrarVentana();

/*FIN*/
await pagina.screenshot({ path: process.env.CAPTURA || '/tmp/lpt.png' });
if (errores.length) { fallos++; console.log('ERRORES EN CONSOLA:\n' + errores.join('\n')); }
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallo(s)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
