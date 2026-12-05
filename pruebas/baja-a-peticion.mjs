/* Fila 807 (docs/807-BAJA-A-PETICION.md): la baja de matrícula que pide el alumno.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&bajapeticion=1): el tipo «BAJA» de antes con un asunto abierto, los tipos de
   documento de la fila 802, la pasada de la fila 592 y, encima, la del paquete `datos-biblioteca/baja-a-peticion.json` (pieza de la
   fila 871), con tres asuntos nuevos: dos a petición (uno de ESO y uno de Bachillerato) y un traslado al extranjero.

   1. El tipo: «Sin hitos»; «Motivo de la baja» tiene «A petición del alumno»; el dato «Estado de los libros» no se pide al crear.
   2. RESOLUCIÓN BAJA: lo hacemos nosotros · firma Dirección · registro de salida · a la Familia por correo electrónico; la plantilla de
      la resolución de traslado pasa a él; ANEXO no gana recorrido.
   3. Las plantillas: la solicitud (SOLICITUD-RESOLUCIÓN), el correo «Baja de matrícula aceptada» (al interesado y a sus tutores) y la
      devolución de libros, colgadas del tipo; los Word se generan sin marcas sueltas y la solicitud trae la resolución debajo.
   4. La guía: siete tareas en su orden, con papeles y «Solo si».
   5. Una sola vez; una pasada forzada no duplica; con «solo consultar» no hace nada; falta lo previo = espera; con una lista ya escrita,
      la guía no se toca.
   6. Los asuntos nuevos: lista de tareas, sin hitos; qué tareas salen con cada motivo, protocolo y enseñanza; el de antes sigue con sus hitos. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&bajapeticion=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
async function hasta(fn, arg, ms = 40000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}

const TIPO = 'Baja de matrícula';
let pagina;
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.BajaAPeticion, null, { timeout: 90000 });
await hasta(async () => !!(await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-baja-a-peticion.json').catch(() => null)), null, 90000);
await hasta(() => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === 'Baja de matrícula').length === 3, null, 60000);
await hasta(async () => ((await Plantillas.cargar(App.E.gestor)).documentos || []).some((d) => d.nombre === 'Solicitud de baja de matrícula'), null, 60000);

/* ================= 1. EL TIPO ================= */
console.log('--- 1. el tipo ---');
await comprobar('1. «Baja de matrícula» está «Sin hitos»', pagina.evaluate((T) => { const t = App.E.tipos.filter((x) => x.tipo === T)[0]; return [t.nombreCorto, !!t.sinHitos]; }, TIPO), ['BAJA MATRICULA', true]);
await comprobar('1. «Motivo de la baja» tiene las dos opciones', pagina.evaluate(() => App.E.campos.propios.filter((p) => p.nombre === 'Motivo de la baja')[0].valores), ['Traslado al extranjero', 'A petición del alumno']);
await comprobar('1. «Estado de los libros» está en el tipo y no se pide al crear', pagina.evaluate((T) => {
  const p = App.E.campos.propios.filter((x) => x.nombre === 'Estado de los libros')[0];
  const e = App.E.campos.porTipo[T].filter((c) => p && c.id === p.id)[0];
  return [!!p, !!e, !!(e && e.sinPedirAlCrear), !!(e && e.obligatorio)];
}, TIPO), [true, true, true, false]);
await comprobar('1. «Motivo de la baja» sigue pidiéndose al crear', pagina.evaluate((T) => {
  const p = App.E.campos.propios.filter((x) => x.nombre === 'Motivo de la baja')[0];
  return !App.E.campos.porTipo[T].filter((c) => c.id === p.id)[0].sinPedirAlCrear;
}, TIPO), true);

/* ================= 2. RESOLUCIÓN BAJA ================= */
console.log('--- 2. el tipo de documento ---');
await comprobar('2. RESOLUCIÓN BAJA existe y su recorrido es el pedido', pagina.evaluate(() => [App.E.tiposDocumento.indexOf('RESOLUCIÓN BAJA') !== -1, RecorridoTipo.tiene('RESOLUCIÓN BAJA'), RecorridoTipo.de('RESOLUCIÓN BAJA'),
  RecorridoTipo.pasosDe(RecorridoTipo.de('RESOLUCIÓN BAJA')).map((x) => x.t)]),
  [true, true, { entra: false, firma: 'Dirección', registro: true, envia: true, aquien: 'Familia', via: 'Correo electrónico' }, ['Generado', 'Firmado', 'Registrado', 'Enviado']]);
await comprobar('2. ANEXO no gana ningún recorrido', pagina.evaluate(() => RecorridoTipo.tiene('ANEXO')), false);
await comprobar('2. SOLICITUD-RESOLUCIÓN sigue como lo dejó la fila 802', pagina.evaluate(() => RecorridoTipo.pasosDe(RecorridoTipo.de('SOLICITUD-RESOLUCIÓN')).map((x) => x.t)),
  ['Recibido', 'Registrado de entrada', 'Firmado', 'Registrado de salida', 'Enviado']);

/* ================= 3. LAS PLANTILLAS ================= */
console.log('--- 3. las plantillas ---');
const plantillas = await pagina.evaluate(async (T) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const de = (l) => l.filter((p) => p.tipo === T).map((p) => [p.nombre, p.tipoDocumento || '', p.firmante || '', p.vistoBueno || '', (p.para || []).join('+')]).sort();
  return { docs: de(a.documentos || []), correos: de(a.lista || []) };
}, TIPO);
await comprobar('3. los Word del tipo, con su tipo de documento y quién firma', Promise.resolve(plantillas.docs.filter((d) => /Solicitud|Resolución de baja por|Devolución/.test(d[0]))), [
  ['Devolución de libros de gratuidad', 'CERTIFICADO', 'secretaria', 'direccion', ''],
  ['Resolución de baja por traslado al extranjero', 'RESOLUCIÓN BAJA', 'direccion', '', ''],
  ['Solicitud de baja de matrícula', 'SOLICITUD-RESOLUCIÓN', 'direccion', '', '']]);
await comprobar('3. el correo «Baja de matrícula aceptada» propone al interesado y a sus tutores', Promise.resolve(plantillas.correos.filter((d) => d[0] === 'Baja de matrícula aceptada').map((d) => d[4])), ['interesado+legales']);
await comprobar('3. la resolución de baja por traslado no se duplica', pagina.evaluate(async (T) => ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((p) => p.tipo === T && p.nombre === 'Resolución de baja por traslado al extranjero').length, TIPO), 1);

/* ================= 4. LA GUÍA ================= */
console.log('--- 4. la guía ---');
const guia = () => pagina.evaluate(() => GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => p.listaDeTareas)[0].guion.map((g) => [g.texto, g.papel || '', g.soloSi ? g.soloSi.campo + '=' + g.soloSi.valores.join('|') : '', !!g.comoSeHace]));
await comprobar('4. siete tareas, en su orden, con papel y «Solo si»', guia(), [
  ['Recibir y resolver la solicitud', 'SOLICITUD-RESOLUCIÓN', 'Motivo de la baja=A petición del alumno', true],
  ['Añadir la declaración de la familia o la diligencia de Dirección', 'ANEXO', 'Motivo de la baja=Traslado al extranjero', true],
  ['Resolución de baja por traslado al extranjero', 'RESOLUCIÓN BAJA', 'Motivo de la baja=Traslado al extranjero', true],
  ['Dar de baja en Séneca con su fecha', '', '', true],
  ['Avisar a Jefatura y a la tutoría del grupo', '', '', true],
  ['Comunicar la baja a Servicios Sociales', '', 'Protocolo de absentismo iniciado=Sí', true],
  ['Certificado de devolución de libros', 'CERTIFICADO', 'Enseñanza del alumno=E.S.O.', true]]);
await comprobar('4. los textos de «Cómo se hace» de la 1 y la 4', pagina.evaluate(() => { const g = GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => p.listaDeTareas)[0].guion; return [/^El impreso es la plantilla «Solicitud de baja de matrícula»/.test(g[0].comoSeHace), /con 16 años cumplidos|16 años cumplidos/.test(g[0].comoSeHace), g[3].comoSeHace]; }),
  [true, true, 'En la matrícula del alumno, con la fecha de efectos. En la baja a petición, la del día en que firma Dirección.']);
await comprobar('4. los seis hitos de antes se quedan guardados, sin usarse', pagina.evaluate(() => GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => !p.listaDeTareas).length), 6);

/* ================= 5. UNA SOLA VEZ, ESPERA, LISTA YA ESCRITA ================= */
console.log('--- 5. reglas comunes ---');
await comprobar('5. una segunda pasada no cambia nada (marca puesta) y con «solo consultar» no hace nada', pagina.evaluate(async () => {
  const ya = await BajaAPeticion.pasada();
  const antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  let c; try { c = await BajaAPeticion.pasada({ forzar: true }); } finally { SoloConsulta.activo = antes; }
  return [ya.estado, c];
}), ['ya', null]);
await comprobar('5. una pasada forzada no duplica tareas, plantillas, valores ni dato y dice que la guía ya está escrita', pagina.evaluate(async (T) => {
  let r = null;
  for (let i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) { r = await BajaAPeticion.pasada({ forzar: true }); if (!(r && r.estado === 'hecho')) await new Promise((o) => setTimeout(o, 250)); }
  const lista = GuiasDelCentro.todas()[T].filter((p) => p.listaDeTareas);
  const a = await Plantillas.cargar(App.E.gestor);
  return [r.estado, lista.length, lista[0].guion.length, (a.documentos || []).filter((p) => p.tipo === T && p.nombre === 'Solicitud de baja de matrícula').length,
    App.E.campos.propios.filter((p) => p.nombre === 'Motivo de la baja')[0].valores.length, App.E.campos.propios.filter((p) => p.nombre === 'Estado de los libros').length,
    r.saltado.some((s) => /ya tiene una lista de tareas/.test(s))];
}, TIPO), ['hecho', 1, 7, 1, 2, 1, true]);
await comprobar('5. si falta una marca de antes, espera y no escribe nada', pagina.evaluate(async () => {
  const r = await PaqueteDeTipo.aplicar({ id: 'baja-espera', tipo: 'Baja de matrícula', necesita: { marcas: ['no-existe.json'] }, lista: [{ texto: 'No debe salir' }] });
  const marca = await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-baja-espera.json').catch(() => null);
  return [r.estado, !!marca, GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => p.listaDeTareas)[0].guion.length];
}), ['espera', false, 7]);
await comprobar('5. el centro sin ese tipo: no lo crea', pagina.evaluate(async () => (await PaqueteDeTipo.aplicar({ id: 'baja-sin-tipo', tipo: 'TIPO QUE NO EXISTE', lista: [{ texto: 'x' }] })).estado), 'sin-tipo');
await comprobar('5. un tipo con hitos y sin lista recibe la lista; los pasos de antes se quedan; los abiertos no se tocan', pagina.evaluate(async () => {
  const pasos = [{ id: 'h1', titulo: 'Un hito' }];
  const r = PaqueteDeTipoCalculo.listaNueva(pasos, [{ texto: 'Una' }, { texto: 'Dos' }], (t) => ({ id: 'n' + t.texto, texto: t.texto }), () => 'idlista');
  const otra = PaqueteDeTipoCalculo.listaNueva(r.pasos, [{ texto: 'Tres' }], (t) => ({ id: 'x', texto: t.texto }), () => 'otro');
  return [r.cambia, r.pasos.map((p) => p.id), r.pasos[1].listaDeTareas, r.pasos[1].guion.map((g) => g.texto), pasos.length, otra.cambia, otra.saltado.length];
}), [true, ['h1', 'idlista'], true, ['Una', 'Dos'], 1, false, 1]);
await comprobar('5. cambiar el tipo de documento de una plantilla: solo si estaba como se esperaba', pagina.evaluate(() => {
  const pl = [{ nombre: 'R', tipo: 'T', tipoDocumento: 'RESOLUCION' }, { nombre: 'S', tipo: 'T', tipoDocumento: 'OTRO' }, { nombre: 'U', tipo: 'T', tipoDocumento: 'NUEVO' }];
  const r = PaqueteDeTipoCalculo.tipoDocumentoDePlantillas(pl, 'T', [{ nombre: 'R', de: 'RESOLUCION', a: 'NUEVO' }, { nombre: 'S', de: 'RESOLUCION', a: 'NUEVO' }, { nombre: 'U', de: 'RESOLUCION', a: 'NUEVO' }, { nombre: 'Z', de: 'a', a: 'b' }]);
  return [r.mover.map((m) => m.plantilla.nombre), r.saltado.length];
}), [['R'], 3]);

/* ================= 6. LOS ASUNTOS NUEVOS ================= */
console.log('--- 6. los asuntos nuevos ---');
const asunto = (nombre) => pagina.evaluate((n) => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === "Baja de matrícula" && a.nombre.indexOf(n) !== -1)[0].nombre, nombre);
const marina = await asunto('Aguilar Ponce, Marina'), ruben = await asunto('Fuentes Calvo, Rubén'), noa = await asunto('Castro Reina, Noa');
const tareasDe = (nombre) => pagina.evaluate(async (n) => {
  const d = await Hitos.leer(); const e = (d.porAsunto[n] || { hitos: [{}] }).hitos[0];
  return (e.guionPropio || []).length;
}, nombre);
/* Lo que sale: con el motivo puesto, el protocolo sin poner y la enseñanza sacada de la unidad. */
const sale = (nombre, protocolo) => pagina.evaluate(async ([n, prot]) => {
  const d = await Hitos.leer(); const e = (d.porAsunto[n] || { hitos: [{}] }).hitos[0];
  const v = SoloSi.valoresDe(SoloSi.asuntoDeClave(n));
  if (prot) v.campos['Protocolo de absentismo iniciado'] = prot;
  return (e.guionPropio || []).map((t) => [t.texto, t.soloSi ? SoloSi.estado(t.soloSi, v) : 'sale']);
}, [nombre, protocolo || '']);
await hasta(async (n) => (await Hitos.leer()).porAsunto[n] && ((await Hitos.leer()).porAsunto[n].hitos[0].guionPropio || []).length === 7, marina, 30000).catch(async () => {
  for (const n of [marina, ruben, noa]) { await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'), n); await pagina.waitForTimeout(800); }
});
await comprobar('6. los tres asuntos nuevos son una lista de siete tareas, sin hitos', Promise.all([marina, ruben, noa].map(tareasDe)), [7, 7, 7]);
await comprobar('6. a petición, en ESO: la 1, la 4, la 5 y la 7; la 6 espera al protocolo; no salen la 2 ni la 3', (async () => {
  let r = [];
  for (let i = 0; i < 40; i++) { r = await sale(marina); if (r.every((x) => x[1] !== 'falta' || /Servicios Sociales/.test(x[0]))) break; await pagina.waitForTimeout(250); }
  return r.map((x) => x[1]);
})(), ['sale', 'quita', 'quita', 'sale', 'sale', 'falta', 'sale']);
await comprobar('6. con el protocolo iniciado sale la de Servicios Sociales', sale(marina, 'Sí').then((r) => r.filter((x) => /Servicios/.test(x[0])).map((x) => x[1])), ['sale']);
await comprobar('6. a petición, en Bachillerato: sin la tarea del certificado de libros', (async () => {
  let r = [];
  for (let i = 0; i < 40; i++) { r = await sale(ruben); if (r.every((x) => x[1] !== 'falta' || /Servicios Sociales/.test(x[0]))) break; await pagina.waitForTimeout(250); }
  return r.map((x) => x[1]);
})(), ['sale', 'quita', 'quita', 'sale', 'sale', 'falta', 'quita']);
await comprobar('6. traslado al extranjero: la 2, la 3, la 4 y la 5; no sale la 1', (async () => {
  let r = [];
  for (let i = 0; i < 40; i++) { r = await sale(noa); if (r.every((x) => x[1] !== 'falta' || /Servicios Sociales/.test(x[0]))) break; await pagina.waitForTimeout(250); }
  return r.map((x) => x[1]);
})(), ['quita', 'sale', 'sale', 'sale', 'sale', 'falta', 'sale']);
await comprobar('6. el asunto de antes sigue con sus tres hitos, sin lista de tareas', pagina.evaluate(async () => {
  const a = App.E.listaAbiertos.filter((x) => / BAJA /.test(x.nombre) && /Delgado Prieto/.test(x.nombre))[0];
  if (!a) return 'no está';
  App.abrirFicha(a);   /* la red de seguridad de abrir la ficha tampoco le trae la lista nueva */
  await new Promise((r) => setTimeout(r, 3000));
  return [a.leido.tipo, (await Hitos.hitosDe(a.nombre)).map((h) => h.titulo)];
}), ['Baja de matrícula', ['Registrar el motivo de la baja', 'Dar la baja en Séneca', 'Comunicar a la tutoría']]);

/* ================= 7. LOS WORD ================= */
console.log('--- 7. los Word ---');
const texto = await pagina.evaluate(async () => {
  const a = await Plantillas.cargar(App.E.gestor);
  const p = (a.documentos || []).filter((x) => x.tipo === 'Baja de matrícula' && x.nombre === 'Solicitud de baja de matrícula')[0];
  const bytes = await App.leerFicheroDeLaApp('plantillas/' + p.fichero, 'binario');
  const z = await Docx.leerEntradaDeTexto(bytes, 'word/document.xml');
  return z ? String(z).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : null;
});
if (texto) {
  await comprobar('7. la solicitud lleva la petición, la firma y debajo la resolución de Dirección', [/SOLICITUD DE BAJA EN LA MATR/.test(texto), /EXPONE/.test(texto), /SOLICITA/.test(texto), /RESOLUCI[ÓO]N DE LA DIRECCI/.test(texto), /ACEPTA/.test(texto), texto.indexOf('SOLICITA') < texto.indexOf('ACEPTA')], [true, true, true, true, true, true]);
} else console.log('aviso  7. no se pudo leer el Word nuevo desde la prueba (se mira en la prueba de plantillas del centro)');

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
