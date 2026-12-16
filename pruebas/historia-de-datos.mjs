/* Fila 998 (docs/998-HISTORIA-DE-CAMBIOS-DE-DATOS.md): la historia de cambios de cada persona y el aviso de Séneca.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&cambios=1, y cambios=muchos en la segunda página). Todo inventado.

   1. `CambiosDeDatos.comparar`: nombre, apellidos y sexo; solo mayúsculas o tildes no es cambio; las altas no cuentan.
   2. Un listado nuevo (`TraerDatos.copiarUno`) con otro nombre apunta la línea y la pendiente; mayúsculas y tildes, nada.
   3. El aviso de Inicio, su ventana («Ahora no» deja el aviso; «Adelante» renombra el asunto abierto y la carpeta del ARCHIVO).
   4. La tarjeta «Cambios de sus datos» de la ficha y la búsqueda por el nombre anterior.
   5. A mano: la razón social de una empresa y el cambio de la casilla Hombre/Mujer dejan su línea.
   6. Con más de diez: un solo aviso y su lista; nada se renombra sin pulsar. */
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
async function abrir(modo) {
  const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
  pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
  pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
  await pagina.goto(BASE + '?demo=1&auto=1&cambios=' + modo);
  await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
  await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.CambiosDeDatosAviso, null, { timeout: 90000 });
  await pagina.waitForTimeout(1500);
  return pagina;
}
const pagina = await abrir('1');
const avisos = () => pagina.evaluate(async () => {
  await CambiosDeDatosAviso.recalcular(true);
  InicioPlegados.poner('avisos', false); AvisosLinea.refrescar();
  return Array.from(document.querySelectorAll('#avisos-linea [data-aviso^="cambio-datos"]')).map((b) => b.textContent);
});
const abiertos = () => pagina.evaluate(async () => (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => /Castro Reina, No/.test(n)).map((n) => n.replace(/^.* (?=Castro)/, '')).sort());
const archivoNoa = () => pagina.evaluate(async () => {
  const cat = await App.E.archivo.getDirectoryHandle('ALUMNADO');
  return (await Carpetas.subcarpetas(cat)).map((c) => c.nombre).filter((n) => /Castro Reina/.test(n));
});

console.log('--- 1. comparar ---');
await comprobar('1. nombre, apellidos y sexo; mayúsculas y tildes no; altas no',
  pagina.evaluate(() => {
    const a = [{ nombre: 'García López, Lucía', id: '1', categoria: 'ALUMNADO', campos: { Sexo: 'M' } }, { nombre: 'Ruiz Sanz, Ana', id: '2', categoria: 'ALUMNADO', campos: {} },
      { nombre: 'Pérez Gil, Marta', id: '3', categoria: 'ALUMNADO', campos: {} }, { nombre: 'Mora Ríos, Pedro', id: '4', categoria: 'ALUMNADO', campos: {} }];
    const d = [{ nombre: 'García López, Leo', id: '1', categoria: 'ALUMNADO', campos: { Sexo: 'H' } }, { nombre: 'RUIZ SANZ, ANA', id: '2', categoria: 'ALUMNADO', campos: {} },
      { nombre: 'Perez Gil, Marta', id: '3', categoria: 'ALUMNADO', campos: {} }, { nombre: 'Mora Rios, Pedro', id: '4', categoria: 'ALUMNADO', campos: {} },
      { nombre: 'Nueva Alta, Eva', id: '9', categoria: 'ALUMNADO', campos: {} }];
    return CambiosDeDatos.comparar(a, d, 'ALUMNADO').map((c) => [c.numero, c.cambios.map((x) => x.dato + ':' + x.antes + '>' + x.despues)]);
  }), [['1', ['nombre:Lucía>Leo', 'sexo:M>H']]]);

console.log('--- 2. un listado nuevo de Séneca ---');
await comprobar('2. otro nombre apunta línea y pendiente; solo mayúsculas, nada',
  pagina.evaluate(async () => {
    const f = await App.E.datos.getFileHandle('RegAlum.csv');
    let csv = await (await f.getFile()).text();
    csv = csv.split('Espejo Montes, Carla').join('Espejo Montes, Carlota').split('Ibarra Nieto, Sara').join('IBARRA NIETO, SARA');
    const h = window.__disco ? window.__disco.fich('RegAlum.csv', csv) : null;
    const fichero = { name: 'RegAlum.csv', getFile: async () => new Blob([csv], { type: 'text/csv' }) };
    await TraerDatos.copiarUno(h || fichero, 'ALUMNADO');
    const d = await CambiosDeDatos.leer();
    return { lineas: d.lineas.filter((l) => l.origen === 'seneca' && l.id !== 'demo-noa').map((l) => l.clave + ' ' + l.nombreAntes + ' > ' + l.nombreDespues),
             pendientes: d.pendientes.filter((p) => p.id !== 'demo-noa').map((p) => p.numero) };
  }), { lineas: ['ALUMNADO:2100006 Espejo Montes, Carla > Espejo Montes, Carlota'], pendientes: ['2100006'] });

console.log('--- 3. el aviso y su ventana ---');
await comprobar('3a. el aviso de Noa sale en Inicio',
  avisos().then((t) => t.filter((x) => /Castro Reina/.test(x))),
  ['Han cambiado los datos de un alumno: Castro Reina, Noa (Nº 2100004). Antes: Nora, mujer.']);
await pagina.click('#avisos-linea [data-aviso="cambio-datos-demo-noa"]');
await pagina.waitForSelector('#capa:not(.oculto)');
await comprobar('3b. la ventana enseña qué cambió, las carpetas y la frase de la ficha',
  pagina.evaluate(() => ({ titulo: document.getElementById('cuadro-titulo').textContent, cuerpo: document.getElementById('cuadro-cuerpo').innerText,
    botones: [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent] })).then((r) => ({
      titulo: r.titulo, botones: r.botones, nombre: /nombre: Nora → Noa/.test(r.cuerpo), sexo: /sexo: mujer → hombre/.test(r.cuerpo),
      abierto: /Castro Reina, Nora 2100004/.test(r.cuerpo), archivo: /ARCHIVO › ALUMNADO › Castro Reina, Nora 2100004/.test(r.cuerpo),
      frase: /El cambio ya queda apuntado en su ficha, pulses lo que pulses\./.test(r.cuerpo), colgar: /Colgar el documento…/.test(r.cuerpo) })),
  { titulo: 'Cambian los datos de Castro Reina, Noa', botones: ['Adelante', 'Ahora no'], nombre: true, sexo: true, abierto: true, archivo: true, frase: true, colgar: true });
await pagina.click('#cuadro-cancelar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
await comprobar('3c. «Ahora no»: nada cambia y el aviso sigue',
  Promise.all([abiertos(), archivoNoa(), avisos().then((t) => t.filter((x) => /Castro Reina/.test(x)).length)]),
  [['Castro Reina, Noa 2100004', 'Castro Reina, Nora 2100004'], ['Castro Reina, Nora 2100004'], 1]);

await pagina.click('#avisos-linea [data-aviso="cambio-datos-demo-noa"]');
await pagina.waitForSelector('#capa:not(.oculto)');
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#capa', { state: 'hidden' });
for (let i = 0; i < 60; i++) {   /* waitForFunction con async no espera de verdad (docs/LECCIONES.md) */
  if (await pagina.evaluate(async () => (await CambiosDeDatos.leer()).pendientes.every((p) => p.id !== 'demo-noa'))) break;
  await pagina.waitForTimeout(500);
}
await pagina.waitForTimeout(500);
await comprobar('3d. «Adelante»: el asunto abierto y la carpeta del ARCHIVO llevan el nombre nuevo',
  Promise.all([abiertos(), archivoNoa()]), [['Castro Reina, Noa 2100004', 'Castro Reina, Noa 2100004'], ['Castro Reina, Noa 2100004']]);
await comprobar('3e. y el aviso de Noa desaparece', avisos().then((t) => t.filter((x) => /Castro Reina/.test(x)).length), 0);

console.log('--- 4. la ficha y la búsqueda ---');
await comprobar('4a. la tarjeta «Cambios de sus datos» de Noa (y no la de otra persona)',
  pagina.evaluate(async () => {
    const lista = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista;
    const noa = lista.filter((p) => p.id === '2100004')[0], otra = lista.filter((p) => p.id === '2100002')[0];
    const caja = document.createElement('div'), caja2 = document.createElement('div');
    FichaPersona.pintar(caja, noa, {}); await CambiosDeDatosFicha.pintar(noa, caja);
    FichaPersona.pintar(caja2, otra, {}); await CambiosDeDatosFicha.pintar(otra, caja2);
    const t = caja.querySelector('[data-tarjeta="cambios"]');
    return { texto: t ? (t.querySelector('summary').innerText + Array.from(t.querySelectorAll('.cambio-de-datos > span')).map((e) => e.textContent).join('')).replace(/\s+/g, ' ').trim() : null, otra: !!caja2.querySelector('[data-tarjeta="cambios"]') };
  }), { texto: 'Cambios de sus datos1 cambio' + await pagina.evaluate(() => CambiosDeDatosFicha._textoDeLinea({ fecha: U.hoyIso(), cambios: [{ dato: 'nombre', antes: 'Nora', despues: 'Noa' }, { dato: 'sexo', antes: 'M', despues: 'H' }], origen: 'seneca' })), otra: false });
await pagina.evaluate(() => App.ir('personas'));
await pagina.waitForSelector('#buscar-personas');
await pagina.selectOption('#filtro-personas', 'ALUMNADO');
await pagina.fill('#buscar-personas', 'Castro Reina, Nora');
await pagina.waitForTimeout(600);
await comprobar('4b. buscar el nombre anterior encuentra a Noa con «antes: …»',
  pagina.evaluate(() => Array.from(document.querySelectorAll('#lista-personas .resultado-pie')).map((e) => e.textContent).filter((t) => /^antes:/.test(t))),
  ['antes: Castro Reina, Nora']);

console.log('--- 5. a mano ---');
await comprobar('5. razón social de la empresa (apuntada por la demostración) y la casilla Hombre/Mujer',
  pagina.evaluate(async () => {
    const d0 = await CambiosDeDatos.leer();
    const empresa = d0.lineas.filter((l) => l.clave === 'EMPRESAS:A87654321').map((l) => CambiosDeDatos.textoDeCambios(l.cambios) + ' | ' + l.origen + ' | ' + l.quien);
    const p = { nombre: 'Prueba Inventada, Ana', categoria: 'PERSONAL', documento: '00000099Z', campos: {} };
    await Genero.guardar(p, 'PERSONAL', 'M');
    const tras1 = (await CambiosDeDatos.leer()).lineas.filter((l) => l.clave === 'PERSONAL:00000099Z').length;
    await Genero.guardar(p, 'PERSONAL', 'H');
    const l2 = (await CambiosDeDatos.leer()).lineas.filter((l) => l.clave === 'PERSONAL:00000099Z').map((l) => CambiosDeDatos.textoDeCambios(l.cambios) + ' | ' + l.origen);
    return { empresa, tras1, l2 };
  }), { empresa: ['razón social: Mantenimientos Sur, S.A. → Mantenimientos del Sur, S.A. | a-mano | Francisco'], tras1: 0, l2: ['sexo: mujer → hombre | a-mano'] });

await pagina.close();

console.log('--- 6. más de diez ---');
const muchas = await abrir('muchos');
await muchas.evaluate(async () => { await CambiosDeDatosAviso.recalcular(true); InicioPlegados.poner('avisos', false); AvisosLinea.refrescar(); });
await comprobar('6a. un solo aviso',
  muchas.evaluate(() => Array.from(document.querySelectorAll('#avisos-linea [data-aviso^="cambio-datos"]')).map((b) => b.textContent)),
  ['Séneca parece haber cambiado su forma de escribir los nombres (13 personas)']);
await muchas.click('#avisos-linea [data-aviso="cambio-datos"]');
await muchas.waitForSelector('#capa:not(.oculto)');
await comprobar('6b. la lista con un «Adelante» por persona y «Aplicarlos todos»; nada renombrado',
  muchas.evaluate(async () => ({ filas: document.querySelectorAll('#cuadro-cuerpo [data-adelante]').length, todos: document.getElementById('cuadro-aceptar').textContent,
    abiertos: (await Carpetas.subcarpetas(App.E.abiertos)).filter((c) => /Castro Reina, Nora/.test(c.nombre)).length })),
  { filas: 13, todos: 'Aplicarlos todos', abiertos: 1 });
await muchas.click('#cuadro-cancelar');
await muchas.close();

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log(fallos + ' fallos'); process.exit(1); }
console.log('Todo bien.');
