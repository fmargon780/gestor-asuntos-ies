/* Fila 844 (docs/844-BAJA-POR-FALLECIMIENTO.md): la baja de matrícula cuando fallece un alumno.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&bajafallecimiento=1): lo de la fila 807 (pasada de la 592, paquete de la
   807 y tres asuntos) y, encima, el paquete `datos-biblioteca/baja-fallecimiento.json` (pieza de la fila 871), con dos asuntos por
   fallecimiento: uno con el protocolo de absentismo «Sí» y otro con «No».

   1. «Motivo de la baja» gana «Fallecimiento».
   2. La guía: nueve tareas en su orden, con los «Solo si» nuevos y la frase de Séneca.
   3. El correo «Fallecimiento · Servicios Sociales», colgado del tipo, para los relacionados.
   4. Una sola vez; una pasada forzada no duplica nada; con «solo consultar» no hace nada; falta lo previo = espera; si alguien cambió
      una tarea, esa parte no se toca.
   5. Los asuntos: qué tareas salen con cada motivo y protocolo; los de antes no cambian. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&bajafallecimiento=1';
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
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.BajaFallecimiento, null, { timeout: 90000 });
await hasta(async () => !!(await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-baja-fallecimiento.json').catch(() => null)), null, 90000);
await hasta(() => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === 'Baja de matrícula').length === 5, null, 60000);
await hasta(async () => ((await Plantillas.cargar(App.E.gestor)).lista || []).some((d) => d.nombre === 'Fallecimiento · Servicios Sociales'), null, 60000);

const TEXTOS = ['Recibir y resolver la solicitud', 'Añadir la declaración de la familia o la diligencia de Dirección', 'Resolución de baja por traslado al extranjero',
  'Dar de baja en Séneca con su fecha', 'Cerrar los demás asuntos abiertos del alumno', 'Avisar a Jefatura y a la tutoría del grupo',
  'Comunicar la baja a Servicios Sociales', 'Certificado de devolución de libros', 'Comunicar el fallecimiento a Servicios Sociales'];
const OTROS = 'Motivo de la baja=Traslado al extranjero|A petición del alumno';

/* ================= 1. EL DATO ================= */
console.log('--- 1. el motivo ---');
await comprobar('1. «Motivo de la baja» tiene tres opciones, «Fallecimiento» la última', pagina.evaluate(() => App.E.campos.propios.filter((p) => p.nombre === 'Motivo de la baja')[0].valores), ['Traslado al extranjero', 'A petición del alumno', 'Fallecimiento']);
await comprobar('1. no se crea ningún dato nuevo: la fecha del fallecimiento va en «Fecha de efectos de la baja»', pagina.evaluate((T) => [App.E.campos.propios.filter((p) => /fallec/i.test(p.nombre)).length,
  App.E.campos.porTipo[T].length], TIPO).then((r) => r[0]), 0);

/* ================= 2. LA GUÍA ================= */
console.log('--- 2. la guía ---');
const guia = () => pagina.evaluate((c) => GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => p.listaDeTareas)[0].guion.map((g) => [g.texto, g.papel || '',
  g.soloSi ? [g.soloSi].concat(g.soloSi.ademas || []).map((x) => x.campo + '=' + x.valores.join('|')).join(' + ') : '', !!g.comoSeHace]), 0);
await comprobar('2. nueve tareas, en su orden, con papel y «Solo si»', guia(), [
  [TEXTOS[0], 'SOLICITUD-RESOLUCIÓN', 'Motivo de la baja=A petición del alumno', true],
  [TEXTOS[1], 'ANEXO', 'Motivo de la baja=Traslado al extranjero', true],
  [TEXTOS[2], 'RESOLUCIÓN BAJA', 'Motivo de la baja=Traslado al extranjero', true],
  [TEXTOS[3], '', '', true],
  [TEXTOS[4], '', 'Motivo de la baja=Fallecimiento', true],
  [TEXTOS[5], '', OTROS, true],
  [TEXTOS[6], '', 'Protocolo de absentismo iniciado=Sí + ' + OTROS, true],
  [TEXTOS[7], 'CERTIFICADO', 'Enseñanza del alumno=E.S.O. + ' + OTROS, true],
  [TEXTOS[8], '', 'Protocolo de absentismo iniciado=Sí + Motivo de la baja=Fallecimiento', true]]);
await comprobar('2. el «Cómo se hace» de Séneca lleva la frase nueva al final; la 8 y la 9 llevan el suyo', pagina.evaluate(() => {
  const g = GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => p.listaDeTareas)[0].guion;
  return [g[3].comoSeHace, g[4].comoSeHace, g[8].comoSeHace];
}), ['En la matrícula del alumno, con la fecha de efectos. En la baja a petición, la del día en que firma Dirección. En la baja por fallecimiento, la fecha es la del fallecimiento.',
  'Busca al alumno en Asuntos abiertos. Cierra sus demás asuntos sin enviar nada a la familia. Se marca a mano.',
  'Antes, relacionar a Servicios Sociales con el asunto. Con Enviar ▾, el correo «Fallecimiento · Servicios Sociales»; se marca a mano.']);
await comprobar('2. los seis hitos de antes siguen guardados, sin usarse', pagina.evaluate(() => GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => !p.listaDeTareas).length), 6);

/* ================= 3. EL CORREO ================= */
console.log('--- 3. el correo ---');
const correo = await pagina.evaluate(async (T) => {
  const a = await Plantillas.cargar(App.E.gestor);
  const todos = (a.lista || []).filter((p) => p.tipo === T);
  const p = todos.filter((x) => x.nombre === 'Fallecimiento · Servicios Sociales');
  return { cuantos: p.length, para: (p[0].para || []).join('+'), saludo: p[0].saludo || '', cuerpo: p[0].texto || '', hay: todos.length };
}, TIPO);
await comprobar('3. el correo «Fallecimiento · Servicios Sociales» está una vez, para los relacionados, con su saludo', Promise.resolve([correo.cuantos, correo.para, correo.saludo]), [1, 'relac', 'Estimados señores:']);
await comprobar('3. el texto lleva el nombre, la fecha del fallecimiento y el cierre del protocolo', Promise.resolve([/\{\{NOMBRE NATURAL\}\}/.test(correo.cuerpo), /falleció el \{campo:Fecha de efectos de la baja\}/.test(correo.cuerpo), /el protocolo queda cerrado/.test(correo.cuerpo), /Quedamos a su disposición/.test(correo.cuerpo)]), [true, true, true, true]);
await comprobar('3. el correo se rellena con el asunto de un alumno: nombre y fecha puestos, sin «{{» ni «{campo:» sueltos', pagina.evaluate(async () => {
  await App.verAbiertos();
  const a = App.E.listaAbiertos.filter((x) => /Herrera Lozano, Diego/.test(x.nombre) && x.leido.tipo === 'Baja de matrícula')[0];
  const r = await DatosDelAsunto.guardar(a, 'Fecha de efectos de la baja', '2026-12-12'); if (!r.ok) throw new Error('fecha');
  const pl = await Plantillas.cargar(App.E.gestor);
  const correo = pl.lista.filter((p) => p.nombre === 'Fallecimiento · Servicios Sociales')[0];
  const valores = await Plantillas.valoresDeAsunto(a, { fecha: U.hoyIso(), plantilla: correo });
  const c = await Plantillas.rellenar(correo.texto, valores); const t = typeof c === 'string' ? c : c.texto;
  return [t.indexOf('{{') === -1, t.indexOf('{campo:') === -1, /Herrera Lozano|Diego/.test(t), /12\/12\/2026|12 de diciembre de 2026/.test(t)];
}), [true, true, true, true]);
await comprobar('3. los demás correos del tipo siguen (la 807 y la 592) y suma el nuevo', Promise.resolve(correo.hay), 4);

/* ================= 4. REGLAS COMUNES ================= */
console.log('--- 4. reglas comunes ---');
await comprobar('4. una segunda pasada no cambia nada (marca puesta) y con «solo consultar» no hace nada', pagina.evaluate(async () => {
  const ya = await BajaFallecimiento.pasada();
  const antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  let c; try { c = await BajaFallecimiento.pasada({ forzar: true }); } finally { SoloConsulta.activo = antes; }
  return [ya.estado, c];
}), ['ya', null]);
await comprobar('4. una pasada forzada no duplica tareas, valores ni correo', pagina.evaluate(async (T) => {
  let r = null;
  for (let i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) { r = await BajaFallecimiento.pasada({ forzar: true }); if (!(r && r.estado === 'hecho')) await new Promise((o) => setTimeout(o, 250)); }
  const lista = GuiasDelCentro.todas()[T].filter((p) => p.listaDeTareas);
  const a = await Plantillas.cargar(App.E.gestor);
  return [r.estado, lista.length, lista[0].guion.length, (a.lista || []).filter((p) => p.tipo === T && p.nombre === 'Fallecimiento · Servicios Sociales').length,
    App.E.campos.propios.filter((p) => p.nombre === 'Motivo de la baja')[0].valores.length, r.hecho.length, r.saltado.some((s) => /ya está/.test(s))];
}, TIPO), ['hecho', 1, 9, 1, 3, 0, true]);
await comprobar('4. si falta la pasada de la fila 807, espera y no escribe nada', pagina.evaluate(async () => {
  const r = await PaqueteDeTipo.aplicar({ id: 'baja-fall-espera', tipo: 'Baja de matrícula', necesita: { marcas: ['paquete-no-existe.json'] }, valores: [{ campo: 'Motivo de la baja', anadir: ['Otro'] }] });
  return [r.estado, App.E.campos.propios.filter((p) => p.nombre === 'Motivo de la baja')[0].valores.length];
}), ['espera', 3]);
await comprobar('4. si alguien cambió «Solo si» de una tarea, ese cambio no se toca y se dice', pagina.evaluate(async () => {
  await GuiasDelCentro.cambiarPasos('Baja de matrícula', (pasos) => { const l = pasos.filter((p) => p.listaDeTareas)[0]; l.guion.filter((g) => g.texto === 'Avisar a Jefatura y a la tutoría del grupo')[0].soloSi = { campo: 'Motivo de la baja', valores: ['Fallecimiento'] }; }, { sinLlevar: true });
  let r = null;
  for (let i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) { r = await PaqueteDeTipo.aplicarDe('baja-fallecimiento', { forzar: true }); if (!(r && r.estado === 'hecho')) await new Promise((o) => setTimeout(o, 250)); }
  const g = GuiasDelCentro.todas()['Baja de matrícula'].filter((p) => p.listaDeTareas)[0].guion.filter((x) => x.texto === 'Avisar a Jefatura y a la tutoría del grupo')[0];
  return [g.soloSi.valores.join('|'), r.saltado.some((s) => /Avisar a Jefatura.*lo ha cambiado alguien/.test(s))];
}), ['Fallecimiento', true]);
await pagina.evaluate(async (otros) => {   /* se deja como estaba, para lo que sigue */
  await GuiasDelCentro.cambiarPasos('Baja de matrícula', (pasos) => { const l = pasos.filter((p) => p.listaDeTareas)[0]; l.guion.filter((g) => g.texto === 'Avisar a Jefatura y a la tutoría del grupo')[0].soloSi = { campo: 'Motivo de la baja', valores: otros }; }, { sinLlevar: true });
}, ['Traslado al extranjero', 'A petición del alumno']);

/* ================= 5. LOS ASUNTOS ================= */
console.log('--- 5. los asuntos ---');
const asunto = (nombre) => pagina.evaluate((n) => App.E.listaAbiertos.filter((a) => a.ficha && a.ficha.tipo === 'Baja de matrícula' && a.nombre.indexOf(n) !== -1)[0].nombre, nombre);
const diego = await asunto('Herrera Lozano, Diego'), sara = await asunto('Ibarra Nieto, Sara'), marina = await asunto('Aguilar Ponce, Marina'), noa = await asunto('Castro Reina, Noa');
const sale = (nombre, protocolo) => pagina.evaluate(async ([n, prot]) => {
  const d = await Hitos.leer(); const e = (d.porAsunto[n] || { hitos: [{}] }).hitos[0];
  const v = SoloSi.valoresDe(SoloSi.asuntoDeClave(n));
  if (prot !== null) v.campos['Protocolo de absentismo iniciado'] = prot;
  return (e.guionPropio || []).map((t) => [t.texto, t.soloSi ? SoloSi.estado(t.soloSi, v) : 'sale']);
}, [nombre, protocolo === undefined ? null : protocolo]);
const estados = async (nombre, protocolo, n = 9) => {
  let r = [];
  for (let i = 0; i < 40; i++) { r = await sale(nombre, protocolo); if (r.length === n) break; await pagina.waitForTimeout(250); }
  return r.map((x) => x[1]);
};
await hasta(async (n) => (await Hitos.leer()).porAsunto[n] && ((await Hitos.leer()).porAsunto[n].hitos[0].guionPropio || []).length === 9, diego, 30000).catch(async () => {
  for (const n of [diego, sara]) { await pagina.evaluate((x) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === x)[0], 'abierto'), n); await pagina.waitForTimeout(800); }
});
/* orden: 1 Recibir · 2 Anexo · 3 Resolución · 4 Séneca · 5 Cerrar demás · 6 Jefatura · 7 Sociales (baja) · 8 Libros · 9 Sociales (fallecimiento) */
await comprobar('5. fallecimiento con protocolo «Sí»: solo la 4, la 5 y la 9', estados(diego, 'Sí'), ['quita', 'quita', 'quita', 'sale', 'sale', 'quita', 'quita', 'quita', 'sale']);
await comprobar('5. fallecimiento con el protocolo sin contestar: la 9 en amarillo («Falta»)', estados(diego, ''), ['quita', 'quita', 'quita', 'sale', 'sale', 'quita', 'quita', 'quita', 'falta']);
await comprobar('5. fallecimiento con protocolo «No»: solo la 4 y la 5', estados(sara, 'No'), ['quita', 'quita', 'quita', 'sale', 'sale', 'quita', 'quita', 'quita', 'quita']);
await comprobar('5. los asuntos abiertos antes de la pasada (a petición y traslado) siguen con sus siete tareas y sus «Solo si» de la fila 807', Promise.all([estados(marina, 'Sí', 7), estados(noa, 'Sí', 7)]), [['sale', 'quita', 'quita', 'sale', 'sale', 'sale', 'sale'], ['quita', 'sale', 'sale', 'sale', 'sale', 'sale', 'sale']]);
await comprobar('5. los asuntos nuevos de la lista llevan nueve tareas, sin hitos', pagina.evaluate(async (ns) => { const d = await Hitos.leer(); return ns.map((n) => ((d.porAsunto[n] || { hitos: [{}] }).hitos[0].guionPropio || []).length); }, [diego, sara]), [9, 9]);
await comprobar('5. el asunto de antes (Delgado Prieto, Iker) sigue con sus tres hitos', pagina.evaluate(async () => {
  const a = App.E.listaAbiertos.filter((x) => / BAJA /.test(x.nombre) && /Delgado Prieto/.test(x.nombre))[0];
  if (!a) return 'no está';
  App.abrirFicha(a);
  await new Promise((r) => setTimeout(r, 3000));
  return [a.leido.tipo, (await Hitos.hitosDe(a.nombre)).map((h) => h.titulo)];
}), ['Baja de matrícula', ['Registrar el motivo de la baja', 'Dar la baja en Séneca', 'Comunicar a la tutoría']]);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
