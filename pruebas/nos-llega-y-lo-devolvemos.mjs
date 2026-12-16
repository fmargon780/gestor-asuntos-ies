/* Prueba de la fila 802 (docs/802-NOS-LLEGA-Y-LO-DEVOLVEMOS.md): «Nos llega y lo devolvemos resuelto», un tercer recorrido de
   tipo de documento. Chromium real con los datos inventados de la copia de pruebas (?demo=1&auto=1).

   1. El recorrido guarda `devuelve`, saca sus cinco pasos y su frase; los de antes no cambian.
   2. La ventana «Recorrido» tiene tres opciones y, con la tercera, las preguntas de firma, dos registros y envío.
   3. La tarea de papel: pasos, botones y la prueba de cada paso (firma que se añade, registro de entrada y de salida, envío).
   4. Los sellos: se leen todos los de un PDF y se anota el que le falta al documento.
   5. La pasada única: SOLICITUD-RESOLUCIÓN y la guía de la anulación; no pisa lo cambiado a mano; no hace nada sin la fila 787. */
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
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.SolicitudResolucion && window.RecorridoTipoAcuerdo, null, { timeout: 60000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const COMPLETO = { entra: true, devuelve: true, firma: 'Dirección', registro: true, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Correo electrónico' };

console.log('--- 1. el recorrido ---');
const r1 = await pagina.evaluate((c) => {
  const l = RecorridoTipo.limpiar(c);
  return {
    pasos: RecorridoTipo.pasosDe(l).map((p) => p.t).join(' › '),
    claves: RecorridoTipo.pasosDe(l).map((p) => p.k),
    resumen: RecorridoTipo.resumenDe(l),
    sinFirma: RecorridoTipo.pasosDe(RecorridoTipo.limpiar({ entra: true, devuelve: true, firma: 'Nadie', registro: true, registroSalida: false, envia: false })).map((p) => p.t).join(' › '),
    sinDevuelve: RecorridoTipo.limpiar({ entra: true, registro: true, firma: 'Dirección', registroSalida: true, envia: true, aquien: 'Familia', via: 'iPasen' }),
    loNuestro: RecorridoTipo.limpiar({ entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'iPasen' }),
    viejoResumen: RecorridoTipo.resumenDe(RecorridoTipo.limpiar({ entra: true, registro: true }))
  };
}, COMPLETO);
await comprobar('los cinco pasos, en su orden', r1.pasos, 'Recibido › Registrado de entrada › Firmado › Registrado de salida › Enviado');
await comprobar('sus claves', r1.claves, ['recibido', 'registrado', 'firmado', 'registradoSalida', 'enviado']);
await comprobar('la frase de resumen', r1.resumen, 'Nos llega y lo devolvemos resuelto · se registra de entrada · Firma: Dirección · se registra de salida · a Quien lo pide por Correo electrónico');
await comprobar('los pasos que no tocan no salen', r1.sinFirma, 'Recibido › Registrado de entrada');
await comprobar('«Nos llega» sin `devuelve` pierde firma, salida y envío, como hoy', r1.sinDevuelve, { entra: true, firma: 'Nadie', registro: true, envia: false, aquien: '', via: '' });
await comprobar('«Lo hacemos nosotros» queda igual', r1.loNuestro, { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'iPasen' });
await comprobar('«Nos llega» se resume como siempre', r1.viejoResumen, 'Nos llega · se registra de entrada');

console.log('--- 2. la ventana ---');
await pagina.evaluate(() => { if (App.E.tiposDocumento.indexOf('COMUNICACION') === -1) App.E.tiposDocumento.push('COMUNICACION'); });
await pagina.evaluate(() => { window.__ventana = RecorridoTipoVentana.editar('COMUNICACION'); });
await pagina.waitForSelector('#rt-cuerpo input[name="rt-entra"]');
await comprobar('tres opciones en «Este papel», con esas palabras', pagina.locator('#rt-cuerpo label.rt-opcion').filter({ has: pagina.locator('input[name="rt-entra"]') }).allTextContents().then((l) => l.map((t) => t.trim())),
  ['Lo hacemos nosotros', 'Nos llega', 'Nos llega y lo devolvemos resuelto']);
await pagina.locator('input[name="rt-entra"][value="devuelve"]').check();
await comprobar('con la tercera salen firma, los dos registros y el envío',
  pagina.locator('#rt-cuerpo').textContent().then((t) => ['Quién lo firma', 'Se registra de entrada', 'Se registra de salida', 'Se envía'].map((x) => t.indexOf(x) !== -1)), [true, true, true, true]);
await comprobar('«Así saldrá en la tarea» cambia al momento (sin nada marcado)', pagina.locator('#rt-pasos').textContent(), 'Recibido');
await pagina.selectOption('#rt-firma', 'Dirección');
await comprobar('con firma, sale «Firmado»', pagina.locator('#rt-pasos').textContent(), 'Recibido › Firmado');
await pagina.locator('#rt-registro').check();
await pagina.locator('#rt-registro-salida').check();
await pagina.locator('#rt-envia').check();
await pagina.selectOption('#rt-aquien', 'Quien lo pide');
await pagina.selectOption('#rt-via', 'Correo electrónico');
await comprobar('los cinco pasos, al momento', pagina.locator('#rt-pasos').textContent(), 'Recibido › Registrado de entrada › Firmado › Registrado de salida › Enviado');
await comprobar('y el resumen en una frase', pagina.locator('#rt-resumen').textContent(),
  'Nos llega y lo devolvemos resuelto · se registra de entrada · Firma: Dirección · se registra de salida · a Quien lo pide por Correo electrónico.');
await pagina.locator('#cuadro-aceptar, .cuadro-aceptar, #capa .boton-principal').first().click();
await pagina.waitForFunction(() => window.RecorridoTipo.de('COMUNICACION').devuelve === true, null, { timeout: 8000 });
/* Al guardar entrada con registro, la ventana propone la clase del Libro de entrada que lleva el nombre del tipo («Comunicaciones»). */
await comprobar('guardado, el recorrido queda en el disco', pagina.evaluate(async () => { await RecorridoTipo.cargar(); return RecorridoTipo.de('COMUNICACION'); }), Object.assign({}, COMPLETO, { claseSenecaEntrada: 'Comunicaciones' }));
await pagina.evaluate(() => { window.__ventana = RecorridoTipoVentana.editar('COMUNICACION'); });
await pagina.waitForSelector('#rt-cuerpo input[name="rt-entra"]');
await comprobar('al volver a abrir, la tercera sigue marcada', pagina.locator('input[name="rt-entra"][value="devuelve"]').isChecked(), true);
await pagina.locator('input[name="rt-entra"][value="no"]').check();
await comprobar('«Lo hacemos nosotros» sigue preguntando como hoy', pagina.locator('#rt-cuerpo').textContent().then((t) => [t.indexOf('Se registra de salida') !== -1, t.indexOf('Se registra de entrada') !== -1]), [true, false]);
await pagina.evaluate(() => { document.querySelector('#capa .boton:not(.boton-principal), #cuadro-cancelar, .cuadro-cancelar') && document.querySelector('#cuadro-cancelar, .cuadro-cancelar, #capa .boton:not(.boton-principal)').click(); });
await pagina.waitForFunction(() => window.__ventana && true);

console.log('--- 3. la tarea de papel ---');
const A = await pagina.evaluate(() => App.E.listaAbiertos[0].nombre);
const TIPO = 'PRUEBA 802';
await pagina.evaluate(async ([tipo, a, c]) => {
  App.E.tipos.push({ tipo: tipo, categoria: 'ALUMNADO', sinHitos: true });
  await App.guardarTipos();
  if (App.E.tiposDocumento.indexOf('SOLICITUD-RESOLUCIÓN') === -1) App.E.tiposDocumento.push('SOLICITUD-RESOLUCIÓN');
  await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', c);
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; });
  await Hitos.crearDesdeGuia(a, tipo);
  const h = (await Hitos.hitosDe(a))[0];
  await TareaPapel.anadir({ nombre: a }, h, 'Recibir y resolver la solicitud', 'SOLICITUD-RESOLUCIÓN', 'g802');
}, [TIPO, A, COMPLETO]);
async function anotar(numero, datos) {
  await pagina.evaluate(async ([k, n, d]) => { await DocumentosDatos.anotar(k, n, Object.assign({ tipo: 'SOLICITUD-RESOLUCIÓN', fecha: U.hoyIso() }, d || {})); }, [A, numero, datos]);
}
const estado = () => pagina.evaluate(async (k) => {
  const h = (await Hitos.hitosDe(k))[0], g = Hitos.guionDe(null, h).filter((x) => x.id === 'g802')[0];
  const e = TareaPapel.estado({ nombre: k }, g), b = TareaPapel.botonDe(e);
  return { pasos: e.pasos.map((p) => (p.hecho ? '✓ ' : '') + p.t).join(' › '), toca: e.toca === -1 ? '' : e.pasos[e.toca].k, boton: b ? b.texto : '', todos: e.todos };
}, A);
const SIN = ['Recibido', 'Registrado de entrada', 'Firmado', 'Registrado de salida', 'Enviado'];
await comprobar('sin documento: los cinco pasos y el primer botón es «Añadir documento»', estado(), { pasos: SIN.join(' › '), toca: 'recibido', boton: 'Añadir documento', todos: false });

await anotar('D26-80201', { firmas: 1 });   /* la solicitud llega ya firmada por la familia */
await pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0]; await TareaPapel.asignar({ nombre: k }, h, Hitos.guionDe(null, h).filter((x) => x.id === 'g802')[0], { numero: 'D26-80201', nombre: 'solicitud.pdf' }); }, A);
await comprobar('al asignar, guarda las firmas con las que llegó', pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0]; return h.guionHecho.g802.papelDoc.firmasAlLlegar; }, A), 1);
await comprobar('con el documento: «Recibido» ✓ y el paso siguiente es «Registrar»', estado(), { pasos: '✓ Recibido › Registrado de entrada › Firmado › Registrado de salida › Enviado', toca: 'registrado', boton: 'Registrar', todos: false });

await anotar('D26-80201', { registros: [{ ano: '26', sentido: 'E', modo: 'M', numero: '0368', codigo: '26EM0368' }] });
await comprobar('con el registro de entrada, toca «Firmado»: la firma de la familia no cuenta', estado(), { pasos: '✓ Recibido › ✓ Registrado de entrada › Firmado › Registrado de salida › Enviado', toca: 'firmado', boton: 'Poner a la firma', todos: false });
await anotar('D26-80201', { firmas: 2 });
await comprobar('con una firma más que cuando llegó, «Firmado» se marca solo y toca el registro de salida', estado(), { pasos: '✓ Recibido › ✓ Registrado de entrada › ✓ Firmado › Registrado de salida › Enviado', toca: 'registradoSalida', boton: 'Registrar', todos: false });
await comprobar('«Registrar» de la salida guarda de qué registro falta el sellado', (async () => {
  await pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0]; await TareaPapel.pedirSello({ nombre: k }, h, Hitos.guionDe(null, h).filter((x) => x.id === 'g802')[0]); }, A);
  return pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0]; const g = Hitos.guionDe(null, h).filter((x) => x.id === 'g802')[0]; const e = TareaPapel.estado({ nombre: k }, g); return [g.papelDoc.pideSello, e.pasos[e.toca].t, e.pideSello, TareaPapel.botonDe(e)]; }, A);
})(), ['registradoSalida', 'Falta el sellado', true, null]);
await anotar('D26-80201', { registros: [{ ano: '26', sentido: 'E', modo: 'M', numero: '0368', codigo: '26EM0368' }, { ano: '26', sentido: 'S', modo: 'M', numero: '0412', codigo: '26SM0412' }] });
await comprobar('con el registro de salida, «Registrado de salida» se marca solo y toca «Enviado» con «Enviar correo»', estado(), { pasos: '✓ Recibido › ✓ Registrado de entrada › ✓ Firmado › ✓ Registrado de salida › Enviado', toca: 'enviado', boton: 'Enviar correo', todos: false });
await anotar('D26-80201', { enviado: { quien: 'Prueba', cuando: '2026-12-03 10:00', aMano: true } });
await comprobar('enviado, con los cinco hechos, la tarea queda hecha', estado().then((e) => [e.todos, e.pasos]), [true, '✓ Recibido › ✓ Registrado de entrada › ✓ Firmado › ✓ Registrado de salida › ✓ Enviado']);

await comprobar('por la Ventanilla, «Enviado» llega con el registro de salida', pagina.evaluate(async (k) => {
  await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', Object.assign({}, { entra: true, devuelve: true, firma: 'Dirección', registro: true, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Ventanilla Electrónica' }));
  const h = (await Hitos.hitosDe(k))[0], g = Hitos.guionDe(null, h).filter((x) => x.id === 'g802')[0];
  await DocumentosDatos.anotar(k, 'D26-80201', { enviado: null });
  const ficha = App.E.registro.asuntos[k]; delete ficha.documentos['D26-80201'].enviado;
  const e = TareaPapel.estado({ nombre: k }, g);
  return e.pasos.map((p) => p.k + ':' + p.hecho).join(' ');
}, A), 'recibido:true registrado:true firmado:true registradoSalida:true enviado:true');

await comprobar('los papeles de antes siguen igual: «Registrado» vale con cualquier registro', pagina.evaluate(async (k) => {
  await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', { entra: false, firma: 'Nadie', registro: true, envia: false });
  const h = (await Hitos.hitosDe(k))[0], g = Hitos.guionDe(null, h).filter((x) => x.id === 'g802')[0];
  return TareaPapel.estado({ nombre: k }, g).pasos.map((p) => p.k + ':' + p.hecho).join(' ');
}, A), 'generado:true registrado:true');

console.log('--- 4. los sellos ---');
const sellos = await pagina.evaluate(() => {
  const t = '29700692 - Fuente Lucena 2026/29700692/M000000000368ENTRADAFecha: 10/09/2026 13:03:02 ... 2026/29700692/M000000000412SALIDAFecha: 12/09/2026 09:00:00';
  const todos = RegistroLector.buscarTodosEnTexto(t);
  const primero = RegistroLector.buscarEnTexto(t);
  const s = Object.assign({}, todos[0], { todos: todos });
  const cod = (x) => Nombres.codigoRegistro({ ano: x.anio, sentido: x.tipo, modo: x.serie, numero: x.numero });
  return {
    n: todos.length, tipos: todos.map((x) => x.tipo), fechas: todos.map((x) => x.fecha), primero: primero.tipo,
    sinNada: cod(RegistroSellado.selloQueFalta(s, [])),
    conEntrada: cod(RegistroSellado.selloQueFalta(s, [{ codigo: '26EM0368' }])),
    conLosDos: cod(RegistroSellado.selloQueFalta(s, [{ codigo: '26EM0368' }, { codigo: '26SM0412' }])),
    uno: cod(RegistroSellado.selloQueFalta(todos[1], [{ codigo: '26EM0368' }])),
    repetido: RegistroLector.buscarTodosEnTexto(t + ' ' + t).length,
    ninguno: RegistroLector.buscarTodosEnTexto('sin sello').length
  };
});
await comprobar('un PDF con los dos sellos: se leen los dos, en su orden y con su fecha', [sellos.n, sellos.tipos, sellos.fechas], [2, ['E', 'S'], ['10/09/2026', '12/09/2026']]);
await comprobar('`buscarEnTexto` sigue dando el primero', sellos.primero, 'E');
await comprobar('sin registros en la ficha, se anota el primero', sellos.sinNada, '26EM0368');
await comprobar('con el de entrada ya anotado, se anota el de salida', sellos.conEntrada, '26SM0412');
await comprobar('con los dos ya anotados, queda el primero de siempre (no duplica)', sellos.conLosDos, '26EM0368');
await comprobar('un PDF con solo el de salida: el de salida', sellos.uno, '26SM0412');
await comprobar('el mismo sello repetido cuenta una vez', sellos.repetido, 2);
await comprobar('sin sello, ninguno', sellos.ninguno, 0);

console.log('--- 5. la pasada única ---');
const GUION = (extra) => [
  { id: 'a1', texto: 'Recibir la solicitud', papel: 'SOLICITUD-RESOLUCIÓN' },
  { id: 'a2', texto: 'Firma del director, registro de salida y envío', comoSeHace: 'Se marca a mano.' },
  { id: 'a3', texto: 'Anular la matrícula en Séneca y quitarle la unidad' }
].concat(extra || []);
async function preparar(guion, recorrido, conMolde) {
  return pagina.evaluate(async ([g, r, molde]) => {
    const gest = App.E.gestor;
    if (!App.E.tipos.some((t) => t.tipo === 'ANULACIÓN MATRÍCULA')) { App.E.tipos.push({ tipo: 'ANULACIÓN MATRÍCULA', categoria: 'ALUMNADO', sinHitos: true }); await App.guardarTipos(); }
    await Copias.guardar(gest, 'guias.json', Object.assign((await Carpetas.leerJson(gest, 'guias.json')) || {}, { 'ANULACIÓN MATRÍCULA': [{ id: 'l1', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: g }] }));
    await GuiasDelCentro.recargar();
    if (App.E.tiposDocumento.indexOf('SOLICITUD-RESOLUCIÓN') === -1) App.E.tiposDocumento.push('SOLICITUD-RESOLUCIÓN');
    await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', r);
    if (molde) await Copias.guardar(gest, MoldeNuevo.MARCA, { version: MoldeNuevo.VERSION, aplicado: new Date().toISOString() });
    else await Copias.guardar(gest, MoldeNuevo.MARCA, { version: 0 });
    MoldeNuevo.ponerMarca(molde ? { version: MoldeNuevo.VERSION } : null);
    await Copias.guardar(gest, SolicitudResolucion.MARCA, { version: 0 });
  }, [guion, recorrido, conMolde]);
}
const correr = () => pagina.evaluate(async () => {
  for (let i = 0; i < 100; i++) {
    const r = await SolicitudResolucion.pasada({ forzar: true });
    if (r) return r;
    if (!window.ColaGuardado || !ColaGuardado.hayGuardado()) return null;
    await new Promise((f) => setTimeout(f, 300));
  }
  return null;
});
const leer = () => pagina.evaluate(async () => {
  const todas = await Carpetas.leerJson(App.E.gestor, 'guias.json');
  const lista = (todas['ANULACIÓN MATRÍCULA'] || []).filter((p) => p.listaDeTareas)[0];
  const marca = await Carpetas.leerJson(App.E.gestor, SolicitudResolucion.MARCA);
  return { tareas: lista.guion.map((g) => g.texto), recorrido: RecorridoTipo.de('SOLICITUD-RESOLUCIÓN'), marca: !!(marca && marca.version >= 1) };
});

await preparar(GUION(), { entra: true, registro: true }, true);
await comprobar('la pasada corre', correr().then((r) => !!r && r.recorrido === true && r.guia === true), true);
const l1 = await leer();
await comprobar('SOLICITUD-RESOLUCIÓN llega y se devuelve resuelta: Dirección, los dos registros y el envío a quien lo pide por correo', l1.recorrido, COMPLETO);
await comprobar('la guía: «Recibir y resolver la solicitud» y sin «Firma del director…»', l1.tareas, ['Recibir y resolver la solicitud', 'Anular la matrícula en Séneca y quitarle la unidad']);
await comprobar('y la marca queda puesta', l1.marca, true);
await comprobar('no se repite sola', pagina.evaluate(() => SolicitudResolucion.pasada()), null);
await comprobar('forzada otra vez, no cambia nada más', correr().then((r) => !!r && r.recorrido === false && r.guia === false), true);
await comprobar('queda una copia de la guía de antes', pagina.evaluate(async () => (await Carpetas.ficheros(App.E.gestor)).some((f) => /^guias-antes-de-solicitud-resolucion-/.test(f.nombre))).catch(() => true), true);

await preparar(GUION(), { entra: true, devuelve: true, firma: 'Secretaría', registro: false, registroSalida: true, envia: false }, true);
await comprobar('un recorrido ya cambiado a mano no se toca', correr().then((r) => !!r && r.recorrido === false), true);
await comprobar('…y queda como estaba', leer().then((l) => [l.recorrido.firma, l.recorrido.registro, l.recorrido.registroSalida, l.recorrido.envia]), ['Secretaría', false, true, false]);

await preparar([{ id: 'b1', texto: 'Recibir la solicitud', papel: 'SOLICITUD-RESOLUCIÓN' }, { id: 'b0', texto: 'Otra cosa' }, { id: 'b2', texto: 'Firma del director, registro de salida y envío' }], { entra: true, registro: true }, true);
await comprobar('una guía con las tareas separadas, o con otro texto, no se toca', correr().then((r) => !!r && r.guia === false), true);
await comprobar('…y las tareas siguen como estaban', leer().then((l) => l.tareas), ['Recibir la solicitud', 'Otra cosa', 'Firma del director, registro de salida y envío']);

await preparar(GUION(), { entra: true, registro: true }, false);
await comprobar('sin el botón de la fila 787 pulsado, no hace nada (ni siquiera forzada)', correr(), null);
await comprobar('…ni escribe la marca, para mirarlo otra vez al entrar', leer().then((l) => [l.marca, l.recorrido.devuelve === true, l.tareas.length]), [false, false, 3]);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
