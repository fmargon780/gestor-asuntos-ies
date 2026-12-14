/* Prueba de la fila 813 (docs/813-ACTAS-DE-LA-MESA-ELECTORAL.md): las actas de la mesa electoral.
   Chromium real con los datos de la copia de pruebas (?demo=1&auto=1).

   1. «Actas» junto a «Papeletas»; la ventana lleva la norma y un bloque por sector; sin norma, «Hacer las actas» apagado con su texto.
   2. Día, hora y miembros (de la lista de personas o escritos); el aviso ámbar de lo que falta; «Cancelar» conserva lo escrito.
   3. Salen cuatro Word, tipo ACTA, con las plantillas del centro; cada uno con solo las admitidas de su sector, la tabla de votos,
      los elegidos que dice la regla (también con la AMPA designada) y la norma.
   4. Un sector sin nada sale con todo en blanco. */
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
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false, null, { timeout: 60000 });
await pagina.waitForTimeout(3000);

const avisos = () => pagina.$$eval('#mensajes .mensaje', (e) => e.map((x) => x.textContent));
const limpiarAvisos = () => pagina.evaluate(() => document.querySelectorAll('#mensajes .mensaje').forEach((e) => e.remove()));

/* El asunto de las elecciones con candidaturas inventadas (la demo no tiene las nuestras). */
await pagina.evaluate(async () => {
  const T = 'ELECCIONES CONSEJO ESCOLAR';
  const tipo = await App.crearTipo({ nombre: T, categoria: 'OTROS', sinHitos: false });
  const t = App.E.tipos.filter((x) => x.tipo === T)[0];
  t.candidaturas = true;
  const numero = (await Numeros.reservar('asuntos', '')).numero;
  const montado = Nombres.montarAsunto({ fecha: U.hoyIso(), tipo: Nombres.tipoParaCarpeta(t), categoria: 'OTROS', curso: '', grupo: '', campos: [], descripcion: '', tercero: 'ELECCIONES 2026', numero });
  await Carpetas.crear(App.E.abiertos, montado.nombre);
  await App.anotar(montado.nombre, { estado: 'abierto', tipo: t.tipo, categoria: 'OTROS', tercero: 'ELECCIONES 2026', descripcion: '', abiertoEl: U.ahora(), abiertoPor: 'Revisor', numero });
  await App.verAbiertos();
  window.__nombre = montado.nombre;
  const a = Gestor.asuntos().filter((x) => x.nombre === montado.nombre)[0];
  const gente = [
    ['ALUMNADO', 'Alcaide Rueda, Paula'], ['ALUMNADO', 'Benítez Gil, Hugo'], ['ALUMNADO', 'Cabello Ortiz, Lucía'],
    ['TUTORES LEGALES', 'Herrero Campos, Rocío'], ['TUTORES LEGALES', 'Iglesias Soto, Andrés'],
    ['PERSONAL', 'Marín Sáez, Ana'], ['PERSONAL', 'Navarro Díaz, Juan'], ['PERSONAL', 'Ocaña Ríos, Bea'], ['PERSONAL', 'Pardo León, Javi'],
    ['PERSONAL', 'Quesada Toro, Inés'], ['PERSONAL', 'Ramos Vela, Pedro'], ['PERSONAL', 'Salas Mena, Carmen'], ['PERSONAL', 'Téllez Bravo, Óscar'],
    ['PERSONAL', 'Urbano Cid, Laura']
  ];
  const sector = { ALUMNADO: 'Alumnado', 'TUTORES LEGALES': 'Madres y padres', PERSONAL: 'Profesorado' };
  for (let i = 0; i < gente.length; i++) {
    const p = { categoria: gente[i][0], nombre: gente[i][1] + ' 12345678Z', visible: gente[i][1], clave: 'prueba' + i };
    await Candidaturas.apuntar(a, p, sector[gente[i][0]], {});
  }
  window.__a = a;
});
const estado = (frag, e) => pagina.evaluate(async ([frag, e]) => {
  const a = window.__a;
  const c = Candidaturas.lista(a).filter((x) => x.persona.visible.indexOf(frag) !== -1)[0];
  await Candidaturas.cambiar(a, c.id, (x) => { x.estado = e; });
}, [frag, e]);
for (const f of ['Alcaide', 'Benítez', 'Herrero', 'Iglesias', 'Marín', 'Navarro', 'Ocaña', 'Pardo', 'Quesada', 'Ramos', 'Salas', 'Téllez', 'Urbano']) await estado(f, 'Admitida');
/* Cabello queda «Presentada»: no sale. */


const estadoDe = (frag, e) => pagina.evaluate(async ([frag, e]) => {
  const a = window.__a;
  const c = Candidaturas.lista(a).filter((x) => x.persona.visible.indexOf(frag) !== -1)[0];
  await Candidaturas.cambiar(a, c.id, (x) => { x.estado = e; if (frag === 'Herrero') x.ampa = 'AMPA Sierra'; });
}, [frag, e]);
for (const f of ['Alcaide', 'Benítez', 'Herrero', 'Iglesias', 'Marín', 'Navarro', 'Ocaña', 'Pardo', 'Quesada', 'Ramos', 'Salas', 'Téllez', 'Urbano']) await estadoDe(f, 'Admitida');
await pagina.evaluate(() => App.abrirFicha(window.__a, 'abierto'));
await pagina.waitForSelector('#ficha-candidaturas', { state: 'attached', timeout: 15000 });
await pagina.evaluate(() => FichaTarjetas.abrir('candidaturas'));
await pagina.waitForSelector('#ficha-candidaturas .cand-bloque', { timeout: 15000 });
const unidades = await pagina.evaluate(async () => Datos.unidadesDistintas((await Datos.cargar(App.E.datos, 'ALUMNADO')).lista).length);
const grande = unidades === 0 || unidades >= 12;
const puestos = grande ? [5, 5, 8, 1] : [3, 4, 6, 1];

console.log('--- 1. el botón y la ventana ---');
await comprobar('1. «Actas» junto a «Papeletas»', pagina.evaluate(() => [!!document.getElementById('cand-papeletas'), document.getElementById('cand-actas').textContent]), [true, 'Actas']);
await pagina.click('#cand-actas');
await pagina.waitForSelector('#act-norma');
await comprobar('1. título y un bloque por sector', pagina.evaluate(() => [document.getElementById('cuadro-titulo').textContent, Array.from(document.querySelectorAll('.act-bloque h4')).map((h) => h.textContent)]), ['Actas de la mesa electoral', ['Alumnado', 'Madres y padres', 'Profesorado', 'PAS']]);
await comprobar('1. la norma vacía, con su ayuda', pagina.evaluate(() => [document.getElementById('act-norma').value, document.getElementById('act-norma-ayuda').textContent]), ['', 'Copia aquí lo que dice la resolución de esta convocatoria sobre la custodia de las actas. Cambia cada dos años.']);
await comprobar('1. sin norma, «Hacer las actas» apagado con su texto', pagina.evaluate(() => { const b = document.getElementById('cuadro-aceptar'); return [b.textContent, b.disabled, b.title]; }), ['Hacer las actas', true, 'Falta la norma de esta convocatoria.']);
await comprobar('1. la casilla busca entre las personas que conoce la app', pagina.evaluate(() => document.querySelectorAll('#act-nombres option').length > 10), true);
await comprobar('1. cada sector sin nada avisa de lo que falta', pagina.evaluate(() => ['Alumnado', 'Madres y padres', 'Profesorado', 'PAS'].map((s, i) => document.getElementById('act-aviso-' + i).textContent)),
  ['Alumnado', 'Madres y padres', 'Profesorado', 'PAS'].map((s) => 'Al acta de ' + s + ' le falta: el día, la hora, los miembros de la mesa. Saldrá en blanco.'));

console.log('--- 2. escribir y conservar ---');
const NORMA = 'De acuerdo con el apartado quinto de la Resolución de prueba, los originales de las actas quedan bajo custodia de la dirección del centro.';
await pagina.fill('#act-norma', NORMA);
await comprobar('2. con la norma escrita, «Hacer las actas» se enciende', pagina.evaluate(() => [document.getElementById('cuadro-aceptar').disabled, document.getElementById('cuadro-aceptar').title]), [false, '']);
await pagina.fill('#act-dia-0', '2026-11-26');
await pagina.fill('#act-hora-0', '10:30');
await pagina.fill('#act-nuevo-0', 'Pablo Aguilar Ponce');
await pagina.click('.act-mas[data-i="0"]');
await pagina.fill('#act-nuevo-0', 'Alumna escrita a mano');
await pagina.press('#act-nuevo-0', 'Enter');
await pagina.fill('#act-dia-1', '2026-11-26');
await pagina.fill('#act-hora-1', '17:00');
await pagina.fill('#act-nuevo-1', 'Madre que escribo sin buscar');
await pagina.click('.act-mas[data-i="1"]');
await comprobar('2. dos miembros en Alumnado, y el aviso se va; el de PAS sigue', pagina.evaluate(() => [Array.from(document.querySelectorAll('#act-miembros-0 li')).map((l) => l.firstChild.textContent.trim()), document.getElementById('act-aviso-0').textContent, document.getElementById('act-aviso-2').textContent.length > 0]), [['Pablo Aguilar Ponce', 'Alumna escrita a mano'], '', true]);
await pagina.click('#act-miembros-0 .act-quitar[data-k="1"]');
await pagina.fill('#act-nuevo-0', 'Hugo Segundo');
await pagina.click('.act-mas[data-i="0"]');
await comprobar('2. un miembro se quita con su ✕', pagina.evaluate(() => Array.from(document.querySelectorAll('#act-miembros-0 li')).map((l) => l.firstChild.textContent.trim())), ['Pablo Aguilar Ponce', 'Hugo Segundo']);
await pagina.click('#cuadro-cancelar');
await pagina.waitForTimeout(1200);
await pagina.click('#cand-actas');
await pagina.waitForSelector('#act-norma');
await comprobar('2. al volver a abrirla sale como se dejó', pagina.evaluate(() => [document.getElementById('act-norma').value, document.getElementById('act-dia-0').value, document.getElementById('act-hora-0').value,
  Array.from(document.querySelectorAll('#act-miembros-0 li')).map((l) => l.firstChild.textContent.trim()), Array.from(document.querySelectorAll('#act-miembros-1 li')).length]), [NORMA, '2026-11-26', '10:30', ['Pablo Aguilar Ponce', 'Hugo Segundo'], 1]);
await pagina.click('#cuadro-cancelar');
await pagina.waitForTimeout(800);

console.log('--- 3. las cuatro actas ---');
/* La AMPA ha designado representante: marcado en la ventana de las papeletas, madres y padres eligen uno menos. */
await pagina.click('#cand-papeletas');
await pagina.waitForSelector('#pap-designada');
await pagina.check('#pap-designada');
await pagina.click('#cuadro-cancelar');
await pagina.waitForTimeout(500);
await pagina.click('#cand-actas');
await pagina.waitForSelector('#act-norma');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => Array.from(document.querySelectorAll('#mensajes .mensaje')).filter((m) => /Documento generado/.test(m.textContent)).length >= 4, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);
const actas = await pagina.evaluate(async () => {
  const salida = {};
  const nombres = (await Carpetas.ficheros(window.__a.handle)).filter((x) => /\.docx$/i.test(x.nombre) && /ACTA/.test(x.nombre));
  for (const f of nombres) {
    const bytes = new Uint8Array(await (await f.handle.getFile()).arrayBuffer());
    const xml = await Docx.leerEntradaDeTexto(bytes, 'word/document.xml');
    const texto = await Docx.textoDelDocumento(bytes);
    const tablas = xml.split('<w:tbl>').slice(1).map((t) => (t.split('</w:tbl>')[0].match(/<w:tr[ >]/g) || []).length);
    const sector = ['PERSONAL DE ADMINISTRACIÓN', 'DE LAS MADRES Y PADRES', 'DEL PROFESORADO', 'DEL ALUMNADO'].filter((s) => texto.indexOf(s) !== -1)[0];
    salida[sector] = { nombre: f.nombre, tablas, texto };
  }
  return salida;
});
const claves = Object.keys(actas).sort();
await comprobar('3. cuatro Word, uno por sector, con nombre de acta', [claves.length, Object.values(actas).every((x) => /^\d{6} .*ACTA.* D\d{2}-\d+\.docx$/.test(x.nombre))], [4, true]);
const al = actas['DEL ALUMNADO'], mp = actas['DE LAS MADRES Y PADRES'], pr = actas['DEL PROFESORADO'], pas = actas['PERSONAL DE ADMINISTRACIÓN'];
await comprobar('3. Alumnado: miembros, solo las 2 admitidas, votos con «en blanco» y los elegidos que toca', [al.tablas.slice(0, 4), al.texto.indexOf('Pablo Aguilar Ponce') !== -1 && al.texto.indexOf('Hugo Segundo') !== -1,
  al.texto.indexOf('Alcaide Rueda, Paula') !== -1 && al.texto.indexOf('Benítez Gil, Hugo') !== -1 && al.texto.indexOf('Cabello') === -1, al.texto.indexOf('Votos en blanco') !== -1], [[3, 3, 4, 1 + puestos[0]], true, true, true]);
await comprobar('3. Alumnado: curso, hora y día en letra', [/10:30 horas del día 26 de noviembre de 2026/.test(al.texto), /Curso \d{4}/.test(al.texto) || /Curso 2\d-2\d/.test(al.texto)], [true, true]);
await comprobar('3. Madres y padres con la AMPA designada: un puesto menos, con su asociación y la columna de siglas', [mp.tablas.slice(0, 4), mp.texto.indexOf('AMPA Sierra') !== -1, mp.texto.indexOf('Siglas de la asociación') !== -1, mp.texto.indexOf('Madre que escribo sin buscar') !== -1], [[2, 3, 4, 1 + puestos[1] - 1], true, true, true]);
await comprobar('3. Profesorado sin día ni miembros: 9 admitidas, los puestos que toca y todo lo demás en blanco', [pr.tablas.slice(0, 4), pr.texto.indexOf('Marín Sáez, Ana') !== -1, /día _{5,}/.test(pr.texto)], [[4, 10, 11, 1 + puestos[2]], true, true]);
await comprobar('3. PAS sin candidaturas: un puesto y la norma escrita', [pas.tablas.slice(0, 4), pas.texto.indexOf('custodia de la dirección del centro') !== -1], [[4, 1, 2, 2], true]);
await comprobar('3. el director de los cargos y las firmas', [/Fdo\.: [A-ZÁÉÍÓÚÑa-záéíóúñ]/.test(al.texto), al.texto.indexOf('LA PRESIDENCIA') !== -1, al.texto.indexOf('DEMÁS COMPONENTES DE LA MESA') !== -1], [true, true, true]);
await comprobar('3. quedan guardadas como plantillas del centro, del tipo ELECCIONES CONSEJO ESCOLAR y tipo de documento ACTA', pagina.evaluate(async () => (await Plantillas.cargar(App.E.gestor)).documentos.filter((p) => /^Acta de la mesa electoral/.test(p.nombre)).map((p) => [p.tipo, p.tipoDocumento]).sort()),
  [['ELECCIONES CONSEJO ESCOLAR', 'ACTA'], ['ELECCIONES CONSEJO ESCOLAR', 'ACTA'], ['ELECCIONES CONSEJO ESCOLAR', 'ACTA'], ['ELECCIONES CONSEJO ESCOLAR', 'ACTA']]);

console.log(errores.length ? 'ERRORES DE CONSOLA:\n' + errores.join('\n') : 'bien   sin errores en la consola');
await navegador.close();
console.log(fallos || errores.length ? '\n' + (fallos + errores.length) + ' fallos' : '\ntodo bien');
process.exit(fallos || errores.length ? 1 : 0);
