/* Fila 1003 (docs/1003-CAMBIOS-DE-LOS-TUTORES.md): los cambios de los tutores legales y el documento del alumno.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&cambios=tutores). Todo inventado.

   1. `CambiosDeDatos.compararTutores` y `comparar` (documento): nombre y sexo del tutor; solo mayúsculas o tildes no es cambio;
      altas y tutores sin documento no cuentan; no tener documento y pasar a tener no es un cambio.
   2. Un listado nuevo (`TraerDatos.copiarUno`): la tutora con carpetas da línea y aviso; el tutor sin carpetas, solo línea;
      el alumno que pasa de NIE a DNI, línea y sin aviso; un cambio de tildes en un tutor, nada; hermanos, una sola línea.
   3. El aviso de Inicio, su ventana y «Adelante» (el asunto abierto y la carpeta del ARCHIVO de la tutora).
   4. Las fichas (tutora, tutor, alumno) con su tarjeta y la búsqueda por el nombre anterior.
   5. «Solo consulta»: la tarjeta se ve y la ventana se abre sin botones. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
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
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(BASE + '?demo=1&auto=1&cambios=tutores');
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.CambiosDeDatosAviso, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

const avisos = () => pagina.evaluate(async () => {
  await CambiosDeDatosAviso.recalcular(true);
  InicioPlegados.poner('avisos', false); AvisosLinea.refrescar();
  return Array.from(document.querySelectorAll('#avisos-linea [data-aviso^="cambio-datos"]')).map((b) => b.textContent).filter((t) => !/Castro Reina/.test(t));
});
const carpetasTutora = () => pagina.evaluate(async () => {
  const abiertos = (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => /Ruiz Benítez/.test(n)).map((n) => n.replace(/^.* (?=Ruiz)/, ''));
  const cat = await App.E.archivo.getDirectoryHandle('TUTORES LEGALES');
  return { abiertos, archivo: (await Carpetas.subcarpetas(cat)).map((c) => c.nombre).filter((n) => /Ruiz Benítez/.test(n)) };
});
const lineas = (clave) => pagina.evaluate(async (k) => (await CambiosDeDatos.leer()).lineas.filter((l) => l.clave === k).map((l) => CambiosDeDatos.textoDeCambios(l.cambios) + ' | ' + l.origen), clave);

console.log('--- 1. comparar ---');
await comprobar('1a. tutores: nombre y sexo; tildes, altas, sin documento y sin nombre antes, no',
  pagina.evaluate(() => {
    const f = (documento, nombreApellidos, sexo) => ({ clave: documento ? 'd:' + documento : 'n:x', nombre: nombreApellidos, nombreApellidos, documento, sexo });
    const antes = [f('11111111A', 'Ruiz Benítez, Mari', 'M'), f('22222222B', 'Cano Mora, Pedro', 'H'), f('33333333C', 'Pérez Gil, Marta', 'M'), f('', 'Sin Doc, Ana', ''), f('44444444D', '', 'H'), f('55555555E', 'Mora Ríos, Pedro', '')];
    const despues = [f('11111111A', 'Ruiz Benítez, María', 'M'), f('22222222B', 'Cano Mora, Pedro', 'M'), f('33333333C', 'Perez Gil, MARTA', 'M'), f('', 'Sin Doc, Anita', ''), f('44444444D', 'Nuevo, Nombre', 'H'),
      f('55555555E', 'Mora Ríos, Pedro', 'H'), f('66666666F', 'Alta Nueva, Eva', 'M')];
    return CambiosDeDatos.compararTutores(antes, despues).map((c) => [c.numero, c.cambios.map((x) => x.dato + ':' + x.antes + '>' + x.despues)]);
  }), [['11111111A', ['nombre:Mari>María']], ['22222222B', ['sexo:H>M']]]);
await comprobar('1b. alumno: documento cambiado (NIE a DNI) sí; de vacío a tener, no; solo espacios, no',
  pagina.evaluate(() => {
    const p = (id, doc, extra) => ({ nombre: 'García López, Lucía', id, categoria: 'ALUMNADO', campos: Object.assign(doc === undefined ? {} : { 'DNI/NIE del alumno': doc }, extra || {}) });
    const c = CambiosDeDatos.comparar([p('1', 'Y1234567X'), p('2'), p('3', '45123456K')], [p('1', '45123456K'), p('2', '45123456K'), p('3', '45 123 456 k')], 'ALUMNADO');
    return c.map((x) => [x.numero, x.cambios.map((y) => y.dato + ':' + y.antes + '>' + y.despues), !!x.sinAviso]);
  }), [['1', ['documento:Y1234567X>45123456K'], true]]);

console.log('--- 2. un listado nuevo de Séneca ---');
await comprobar('2. línea y aviso de la tutora con carpetas; solo línea del tutor sin carpetas, de los hermanos y del alumno; tildes, nada',
  pagina.evaluate(async () => {
    const f = await App.E.datos.getFileHandle('RegAlum.csv');
    const filas = (await (await f.getFile()).text()).replace(/(\r?\n)+$/, '').split(/\r?\n/).map((x) => x.split(';'));
    const col = (n) => filas[0].indexOf(n);
    const fila = (id) => filas.filter((x) => x[1] === id)[0];
    fila('2100003')[col('Nombre Primer tutor')] = 'María';                       /* la tutora con carpetas: Mari → María */
    fila('2100005')[col('Sexo Primer tutor')] = 'M';                             /* el tutor sin carpetas: sexo H → M */
    fila('2100007')[col('DNI/NIE del alumno')] = '45123456K';                    /* el alumno: NIE → DNI */
    fila('2100001')[col('Nombre Primer tutor')] = 'Rocío María';                 /* la tutora de dos hermanos: una sola línea */
    fila('2100002')[col('Nombre Primer tutor')] = 'Rocío María';
    fila('2100012')[col('Nombre Primer tutor')] = 'ÉLENA'; fila('2100012')[col('Primer apellido Primer tutor')] = 'SOTO';   /* solo mayúsculas y tildes: nada */
    const csv = filas.map((x) => x.join(';')).join('\r\n') + '\r\n';
    await TraerDatos.copiarUno({ name: 'RegAlum.csv', getFile: async () => new Blob([csv], { type: 'text/csv' }) }, 'ALUMNADO');
    const d = await CambiosDeDatos.leer();
    return { lineas: d.lineas.filter((l) => l.origen === 'seneca' && l.id !== 'demo-noa').map((l) => l.clave + ' ' + CambiosDeDatos.textoDeCambios(l.cambios)).sort(),
             pendientes: d.pendientes.filter((p) => p.id !== 'demo-noa').map((p) => p.clave) };
  }), { lineas: ['ALUMNADO:2100007 documento: Y1234567X → 45123456K', 'TUTORES LEGALES:30111222B sexo: hombre → mujer', 'TUTORES LEGALES:45123456K nombre: Mari → María',
    'TUTORES LEGALES:99999999R nombre: Rocío → Rocío María'], pendientes: ['TUTORES LEGALES:45123456K'] });

console.log('--- 3. el aviso y su ventana ---');
await comprobar('3a. un solo aviso, el de la tutora con carpetas',
  avisos(), ['Han cambiado los datos de una tutora legal: Ruiz Benítez, María (DNI 45123456K). Antes: Mari.']);
await pagina.click('#avisos-linea [data-aviso^="cambio-datos-"]:not([data-aviso="cambio-datos-demo-noa"])');
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3b. la ventana es la del alumnado: qué cambió, sus dos carpetas, «Adelante» y «Ahora no»',
  pagina.evaluate(() => ({ titulo: document.getElementById('cuadro-titulo').textContent, cuerpo: document.getElementById('cuadro-cuerpo').innerText,
    botones: [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent] })).then((r) => ({
      titulo: r.titulo, botones: r.botones, nombre: /nombre: Mari → María/.test(r.cuerpo), abierto: /Ruiz Benítez, Mari 456K/.test(r.cuerpo),
      archivo: /ARCHIVO › TUTORES LEGALES › Ruiz Benítez, Mari 456K/.test(r.cuerpo), frase: /El cambio ya queda apuntado en su ficha, pulses lo que pulses\./.test(r.cuerpo) })),
  { titulo: 'Cambian los datos de Ruiz Benítez, María', botones: ['Adelante', 'Ahora no'], nombre: true, abierto: true, archivo: true, frase: true });
await pagina.click('#cuadro-cancelar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await comprobar('3c. «Ahora no»: nada cambia y el aviso sigue', Promise.all([carpetasTutora(), avisos().then((t) => t.length)]),
  [{ abiertos: ['Ruiz Benítez, Mari 456K'], archivo: ['Ruiz Benítez, Mari 456K'] }, 1]);
await pagina.click('#avisos-linea [data-aviso^="cambio-datos-"]:not([data-aviso="cambio-datos-demo-noa"])');
await pagina.waitForSelector('#capa:not(.oculto)');
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
for (let i = 0; i < 60; i++) {   /* waitForFunction con async no espera de verdad (docs/LECCIONES.md) */
  if (await pagina.evaluate(async () => (await CambiosDeDatos.leer()).pendientes.every((p) => p.categoria !== 'TUTORES LEGALES'))) break;
  await pagina.waitForTimeout(500);
}
await pagina.waitForTimeout(500);
await comprobar('3d. «Adelante»: el asunto abierto y la carpeta del ARCHIVO llevan el nombre nuevo',
  carpetasTutora(), { abiertos: ['Ruiz Benítez, María 456K'], archivo: ['Ruiz Benítez, María 456K'] });
await comprobar('3e. y el aviso desaparece', avisos(), []);

console.log('--- 4. las fichas y la búsqueda ---');
const tarjeta = (categoria, clave) => pagina.evaluate(async ([cat, k]) => {
  const lista = (await Datos.cargar(App.E.datos, cat)).lista;
  const p = lista.filter((x) => (cat === 'ALUMNADO' ? x.id : String(x.documento || '').replace(/[^0-9A-Z]/gi, '').toUpperCase()) === k)[0];
  const caja = document.getElementById('ficha-persona') || document.body.appendChild(document.createElement('div'));
  App.verFicha(p);
  await new Promise((r) => setTimeout(r, 700));
  const t = document.querySelector('#ficha-persona [data-tarjeta="cambios"]');
  return t ? Array.from(t.querySelectorAll('.cambio-de-datos > span')).map((e) => e.textContent.replace(/^\d+-\w+-\d+ · /, '')) : null;
}, [categoria, clave]);
await pagina.evaluate(() => App.ir('personas'));
await pagina.waitForSelector('#buscar-personas');
await pagina.selectOption('#filtro-personas', 'TUTORES LEGALES');
await pagina.waitForTimeout(800);
await comprobar('4a. la ficha de la tutora (con aviso): su línea «lo trajo Séneca»', tarjeta('TUTORES LEGALES', '45123456K'), ['nombre: Mari → María · lo trajo Séneca']);
await comprobar('4b. la ficha del tutor sin carpetas: su línea, sin aviso', tarjeta('TUTORES LEGALES', '30111222B'), ['sexo: hombre → mujer · lo trajo Séneca']);
await comprobar('4c. la de los hermanos: una sola línea', tarjeta('TUTORES LEGALES', '99999999R'), ['nombre: Rocío → Rocío María · lo trajo Séneca']);
await comprobar('4d. la del alumno: la línea del documento', tarjeta('ALUMNADO', '2100007'), ['documento: Y1234567X → 45123456K · lo trajo Séneca']);
await comprobar('4e. el tutor con solo mayúsculas y tildes: sin tarjeta de cambios', tarjeta('TUTORES LEGALES', '88888888Q'), null);
await comprobar('4f. la lista de Personas lleva el nombre anterior de la tutora para el buscador',
  pagina.evaluate(async () => { await App.pintarPersonas(); const l = (await Datos.cargar(App.E.datos, 'TUTORES LEGALES')).lista; return l.filter((x) => x.nombresAnteriores).map((x) => x.documento + ' ' + x.nombresAnteriores.join('|')).sort(); }),
  ['30111222B ', '45123456K Ruiz Benítez, Mari', '99999999R Ponce Duarte, Rocío'].map((x) => x.replace('30111222B ', '30111222B Cano Mora, Pedro')).sort());

console.log('--- 5. solo consulta ---');
await comprobar('5. la tarjeta se ve y la ventana de un aviso se abre sin botones de aplicar',
  pagina.evaluate(async () => {
    await CambiosDeDatos.cambiar(async (d) => { d.pendientes.push({ id: 'prueba-solo', clave: 'TUTORES LEGALES:30111222B', categoria: 'TUTORES LEGALES', numero: '30111222B', textoAntes: 'Cano Mora, Pedro 222B',
      textoDespues: 'Cano Mora, Pedro 222B', nombreDespues: 'Cano Mora, Pedro', sexo: 'M', cambios: [{ dato: 'sexo', antes: 'H', despues: 'M' }], faltan: 0, aplicando: null }); });
    SoloConsulta.activo = () => true;
    const t = await (async () => { const caja = document.createElement('div'); const p = (await Datos.cargar(App.E.datos, 'TUTORES LEGALES')).lista.filter((x) => /30111222B/.test(x.documento))[0];
      FichaPersona.pintar(caja, p, {}); await CambiosDeDatosFicha.pintar(p, caja); return !!caja.querySelector('[data-tarjeta="cambios"]'); })();
    CambiosDeDatosAviso.abrir('prueba-solo');
    await new Promise((r) => setTimeout(r, 1200));
    return { tarjeta: t, aviso: CambiosDeDatosAviso.textoAviso({ categoria: 'TUTORES LEGALES', sexo: 'H', nombreDespues: 'X', numero: '1', cambios: [] }).slice(0, 38),
      botones: [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent, !!document.querySelector('#cuadro-cuerpo #cd-colgar')] };
  }), { tarjeta: true, aviso: 'Han cambiado los datos de un tutor leg', botones: ['Cerrar', 'Ahora no', false] });

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log(fallos + ' fallos'); process.exit(1); }
console.log('Todo bien.');
