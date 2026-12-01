/* Fila 787 (docs/787-PASAR-LOS-TIPOS-AL-MOLDE-NUEVO.md): Herramientas → «Pasar los tipos al molde nuevo». Copia de pruebas (demo),
   Chromium real: el disco es falso, nunca se tocan datos reales. A la demostración se le añaden en la propia prueba los tipos, los
   tipos de documento, las plantillas y los datos que la lista nombra y no trae. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);

/* ---------- el centro de la demostración, con lo que la lista nombra ---------- */
await p.evaluate(async () => {
  const tipo = (t, cat, mas) => { if (!App.E.tipos.some((x) => x.tipo === t)) App.E.tipos.push(Object.assign({ tipo: t, categoria: cat, categorias: [cat] }, mas || {})); };
  tipo('ADMISION', 'ALUMNADO'); tipo('BECA', 'ALUMNADO'); tipo('PETICIÓN INFORME', 'ADMINISTRACIONES'); tipo('INFORME ALUMNADO', 'ALUMNADO', { sinHitos: true });
  tipo('INFORME URGENCIAS', 'ALUMNADO'); tipo('INFORME UNGENCIAS', 'PERSONAL'); tipo('PAGO AYUDA TRANSPORTE', 'ALUMNADO');
  await App.guardarTipos();
  for (const d of ['OFICIO', 'PARTE DE CONFORMIDAD', 'REQUERIMIENTO']) if (App.E.tiposDocumento.indexOf(d) === -1) App.E.tiposDocumento.push(d);
  await App.guardarTiposDocumento();
  await Plantillas.guardar(App.E.gestor, (a) => {
    a.lista.push({ id: 'pl-m1', tipo: 'INFORME EDITORIAL', categoria: 'OTROS', nombre: 'Informe Editoriales', texto: 'Le enviamos el informe.', adjuntar: 'INFORME' });
    a.lista.push({ id: 'pl-m2', tipo: 'PAGO AYUDA TRANSPORTE', categoria: 'ALUMNADO', nombre: 'Abono ayuda transporte escolar', texto: 'Abono correspondiente al curso 2024/2025.' });
    a.documentos.push({ id: 'pd-m1', tipo: 'CERTIFICADO PERSONAL', categoria: 'PERSONAL', nombre: 'Informe de la Dirección sobre el desempeño', fichero: 'x.docx', tipoDocumento: 'INFORME', texto: '' });
    return a;
  });
  await Campos.guardarPropios(App.E.gestor, (l) => { for (const nombre of ['Cómo llega la petición', 'Curso Abono AITE']) l.push({ id: 'p-' + nombre.length, nombre, clase: 'texto', valores: [] }); return l; });
  /* INFORME ALUMNADO ya estaba en el molde nuevo, con una lista de dos tareas que la fila sustituye. */
  await GuiasDelCentro.guardarPasos('INFORME ALUMNADO', Guias.normalizar([{ id: 'x1', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [{ id: 'a', texto: 'Emisión' }, { id: 'b', texto: 'Envío' }] }]), { sinLlevar: true });
});
/* Un asunto abierto de un tipo que se une: una persona del personal con INFORME UNGENCIAS. */
const crear = (tipoNombre, categoria, tercero) => p.evaluate(async ([tn, cat, ter]) => {
  const t = App.E.tipos.filter((x) => x.tipo === tn)[0];
  const terc = cat === 'ALUMNADO' ? Nombres.terceroAlumno({ nombre: ter, id: '2100999' }) : Nombres.terceroPersonal({ nombre: ter, documento: '12345678Z' });
  const numero = (await Numeros.reservar('asuntos', '')).numero;
  const nombre = Nombres.montarAsunto({ fecha: '2026-11-20', tipo: Nombres.tipoParaCarpeta(t), categoria: cat, curso: '', grupo: '', campos: [], descripcion: '', tercero: terc, numero }).nombre;
  await Carpetas.crear(App.E.abiertos, nombre);
  await App.anotar(nombre, { estado: 'abierto', tipo: t.tipo, categoria: cat, tercero: terc, descripcion: '', abiertoEl: new Date().toISOString(), abiertoPor: 'Revisor', numero });
  return nombre;
}, [tipoNombre, categoria, tercero]);
const viejoUng = await crear('INFORME UNGENCIAS', 'PERSONAL', 'Vega Soto, Marta');
const hitosDe = (k) => p.evaluate(async (c) => JSON.stringify((await Hitos.hitosDe(c)).map((h) => [h.titulo, Hitos.guionDe(null, h).map((g) => g.texto)])), k);
const matriculaAbierto = await p.evaluate(() => App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'MATRICULA')[0].nombre);
const hitosAntes = await hitosDe(matriculaAbierto);
const credencialAntes = await p.evaluate(() => RecorridoTipo.tiene('CREDENCIAL IPASEN'));
const guiasAntes = await p.evaluate(() => JSON.stringify(GuiasDelCentro.todas()));

console.log('--- 1. el bloque enseña lo que cambia, sin cambiar nada ---');
await p.evaluate(() => App.ir('herramientas'));
await p.waitForSelector('#bloque-molde-nuevo', { state: 'attached' });
await comprobar('1a. «Pasar los tipos al molde nuevo» sale en Herramientas y no hay informe hasta abrirlo', p.evaluate(() => [!!document.getElementById('bloque-molde-nuevo').closest('#pantalla-herramientas'), !!document.getElementById('btn-molde-nuevo')]), [true, false]);
await p.evaluate(() => { document.getElementById('bloque-molde-nuevo').open = true; });
await p.waitForSelector('#btn-molde-nuevo');
const informe = await p.evaluate(() => document.getElementById('molde-nuevo-salida').textContent);
await comprobar('1b. dice que no se ha cambiado nada y trae las partes de la lista',
  ['todavía no se ha cambiado nada', 'Pasan con su guía nueva', 'Pasan con la guía vacía', 'Se unen tipos de asunto', 'Tipos de documento', 'Correos', 'No encontrado', 'Se salta'].map((t) => informe.indexOf(t) !== -1), [true, true, true, true, true, true, true, true]);
await comprobar('1c. enseña MATRICULA con 8 tareas, BECA con la guía vacía, las uniones y «INFORME» que se quita',
  [/«MATRICULA»: 8 tareas/.test(informe), /«BECA»/.test(informe), /«PETICIÓN INFORME» con «INFORME ALUMNADO»/.test(informe), /Se quita «INFORME»/.test(informe)], [true, true, true, true]);
await comprobar('1d. mirar no cambia nada', p.evaluate(async (antes) => [JSON.stringify(GuiasDelCentro.todas()) === antes, MoldeNuevo.aplicado(), App.E.tipos.some((t) => t.tipo === 'PETICIÓN INFORME')], guiasAntes), [true, false, true]);

console.log('--- 2. «Pasarlos» pide confirmación ---');
await p.click('#btn-molde-nuevo');
await p.waitForSelector('#capa:not(.oculto)');
await comprobar('2a. la ventana dice qué hace', p.evaluate(() => document.querySelector('#capa').textContent.indexOf('copia de las guías') !== -1), true);
await p.evaluate(() => document.getElementById('cuadro-cancelar') && document.getElementById('cuadro-cancelar').click());
await p.waitForTimeout(400);
await comprobar('2b. cancelar no cambia nada', p.evaluate(async (antes) => [JSON.stringify(GuiasDelCentro.todas()) === antes, MoldeNuevo.aplicado()], guiasAntes), [true, false]);
await p.click('#btn-molde-nuevo');
await p.waitForSelector('#capa:not(.oculto)');
await p.click('#cuadro-aceptar');
await p.waitForFunction(() => MoldeNuevo.aplicado(), null, { timeout: 60000 });
await p.waitForTimeout(800);

console.log('--- 3. los tipos y sus guías ---');
const tipoGuia = (t) => p.evaluate((n) => { const x = App.E.tipos.filter((y) => y.tipo === n)[0]; const l = GuiasDelCentro.todas()[n] || []; const lista = l.filter((s) => s.listaDeTareas)[0]; return [!!x && x.sinHitos === true, lista ? lista.guion.length : 0]; }, t);
await comprobar('3a. MATRICULA: «Sin hitos» con ocho tareas', tipoGuia('MATRICULA'), [true, 8]);
await comprobar('3b. BECA: «Sin hitos» con la guía vacía', tipoGuia('BECA'), [true, 0]);
await comprobar('3c. INFORME ALUMNADO: la lista nueva sustituye a la de dos tareas (tres tareas)', tipoGuia('INFORME ALUMNADO'), [true, 3]);
await comprobar('3d. la segunda tarea de MATRICULA espera a «Jefatura de Estudios» (creada en «A quién esperamos»)', p.evaluate(async () => {
  const g = GuiasDelCentro.todas().MATRICULA.filter((s) => s.listaDeTareas)[0].guion[1];
  const aj = (await Hitos.leer()).ajustes;
  return [g.texto, (aj.responsables.filter((r) => r.id === g.esperaA)[0] || {}).nombre];
}), ['Pasar la matrícula a Jefatura para asignar unidad y optativas', 'Jefatura de Estudios']);
await comprobar('3e. «Requerir que subsane» de ADMISION lleva «Solo si ¿Hay que subsanar?: Sí» y espera a la familia', p.evaluate(() => { const l = (GuiasDelCentro.todas().ADMISION || []).filter((s) => s.listaDeTareas)[0]; const g = l && l.guion.filter((x) => x.texto === 'Requerir que subsane')[0]; return g ? [g.soloSi, g.esperaA] : null; }), [{ campo: '¿Hay que subsanar?', valores: ['Sí'] }, 'tutor']);
await comprobar('3f. un asunto que ya estaba abierto de MATRICULA sigue con sus hitos', hitosDe(matriculaAbierto), hitosAntes);

console.log('--- 4. uniones y tema 795 ---');
await comprobar('4a. PETICIÓN INFORME e INFORME UNGENCIAS ya no están', p.evaluate(() => ['PETICIÓN INFORME', 'INFORME UNGENCIAS'].map((t) => App.E.tipos.some((x) => x.tipo === t))), [false, false]);
await comprobar('4b. INFORME ALUMNADO admite Alumnado y Administraciones; INFORME URGENCIAS, Alumnado y Personal', p.evaluate(() => ['INFORME ALUMNADO', 'INFORME URGENCIAS'].map((t) => Nombres.categoriasDe(App.E.tipos.filter((x) => x.tipo === t)[0]))), [['ALUMNADO', 'ADMINISTRACIONES'], ['ALUMNADO', 'PERSONAL']]);
await comprobar('4c. el asunto de la persona del personal sigue siendo del personal (no pasa a organismo) y es de INFORME URGENCIAS', p.evaluate(async (k) => {
  const a = App.E.listaAbiertos.filter((x) => /Vega Soto/.test(x.nombre))[0];
  return [App.tipoDeAsunto(a), a.ficha && a.ficha.categoria];
}, viejoUng), ['INFORME URGENCIAS', 'PERSONAL']);

console.log('--- 5. tipos de documento, recorridos, datos y correos ---');
await comprobar('5a. los cuatro tipos de documento nuevos están y «INFORME» ya no', p.evaluate(() => [['INFORME ALUMNADO', 'INFORME EDITORIAL', 'INFORME DESEMPEÑO', 'INFORME URGENCIAS'].every((t) => App.E.tiposDocumento.indexOf(t) !== -1), App.E.tiposDocumento.indexOf('INFORME') !== -1]), [true, false]);
await comprobar('5b. OFICIO lleva su recorrido; CREDENCIAL IPASEN se queda como estaba', p.evaluate((c) => [RecorridoTipo.resumen('OFICIO'), RecorridoTipo.tiene('CREDENCIAL IPASEN') === c], credencialAntes),
  ['Firma: Secretaría, con visto bueno de Dirección · se registra de salida · a Otro centro u organismo por Correo electrónico', true]);
await comprobar('5c. INFORME EDITORIAL: «Sin firma · no se registra · a Quien lo pide por Correo electrónico»', p.evaluate(() => RecorridoTipo.resumen('INFORME EDITORIAL')), 'Sin firma · no se registra · a Quien lo pide por Correo electrónico');
await comprobar('5d. el correo y la plantilla pasan a los tipos de documento nuevos', p.evaluate(async () => { const d = await Plantillas.cargar(App.E.gestor); return [d.lista.filter((x) => x.id === 'pl-m1')[0].adjuntar, d.documentos.filter((x) => x.id === 'pd-m1')[0].tipoDocumento]; }), ['INFORME EDITORIAL', 'INFORME DESEMPEÑO']);
await comprobar('5e. el correo del abono lleva el dato del curso', p.evaluate(async () => (await Plantillas.cargar(App.E.gestor)).lista.filter((x) => x.id === 'pl-m2')[0].texto), 'Abono correspondiente al curso {campo:Curso Abono AITE}.');
await comprobar('5f. «¿Hay que subsanar?» es una lista Sí/No pedida en ADMISION', p.evaluate(async () => { const c = await Campos.leer(App.E.gestor); const pr = c.propios.filter((x) => x.nombre === '¿Hay que subsanar?')[0]; return [pr && pr.clase, pr && pr.valores, (c.porTipo.ADMISION || []).some((e) => pr && e.id === pr.id)]; }), ['lista', ['Sí', 'No'], true]);

console.log('--- 6. los asuntos nuevos ---');
async function abrirFicha(clave) {
  await p.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await p.waitForTimeout(400);
  await p.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await p.waitForSelector('#pantalla-asunto:not(.oculto)');
  await p.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await p.waitForTimeout(700);
}
const tareasVistas = () => p.evaluate(() => Array.from(document.querySelectorAll('#ficha-guia .ash-tarea')).map((t) => (t.querySelector('.ash-texto') || t).textContent.trim().replace(/\s+/g, ' ').slice(0, 50)));
const mat = await crear('MATRICULA', 'ALUMNADO', 'Rubio Vega, Marina');
await abrirFicha(mat);
await comprobar('6a. un asunto nuevo de MATRICULA es una lista de ocho tareas', tareasVistas().then((l) => l.length), 8);
await p.locator('#ficha-guia .ash-tarea').nth(1).locator('.ash-casilla').check();
await p.waitForTimeout(1200);
await comprobar('6b. al hacer la segunda no queda hecha: queda «Esperando a Jefatura de Estudios»', p.evaluate(() => /Esperando a Jefatura de Estudios/.test(document.querySelectorAll('#ficha-guia .ash-tarea')[1].textContent)), true);
const alu = await crear('INFORME URGENCIAS', 'ALUMNADO', 'Lara Pardo, Hugo');
await abrirFicha(alu);
await comprobar('6c. INFORME URGENCIAS de un alumno: tres tareas', tareasVistas().then((l) => l.length), 3);
const per = await crear('INFORME URGENCIAS', 'PERSONAL', 'Ruiz Mena, Pablo');
await abrirFicha(per);
await comprobar('6d. el de una persona del personal: dos (sin «Enviar el informe a Orientación»)', tareasVistas().then((l) => l.length), 2);

console.log('--- 7. el bloque ya no sale ---');
await p.evaluate(() => { const b = document.getElementById('bloque-molde-nuevo'); if (b) b.remove(); App.ir('herramientas'); });
await p.waitForTimeout(800);
await comprobar('7a. después de pasarlos, el bloque no vuelve a salir', p.evaluate(() => !!document.getElementById('bloque-molde-nuevo')), false);

await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
