/* Fila 896 (docs/896-FALTAN-DATOS-LISTA-AL-DOCUMENTO.md): en la ventana «Faltan datos», el valor elegido en un desplegable (un campo de lista,
   como «Tipo de ayuda») entra en el documento que se genera en ese momento, y se guarda en el asunto. Chromium real, copia de pruebas
   (?demo=1&auto=1): el «Informe de kilómetros» de la fila 859 en una factura sin «Tipo de ayuda» puesto.
   1. «Faltan datos» pide «Tipo de ayuda» con un desplegable; se elige «Beca» y se pulsa «Generar».
   2. El Word generado lleva «Al ser una beca…», sin «[falta: Tipo de ayuda]», y lo escrito a mano (los kilómetros del AITE) entra igual.
   3. El asunto guarda «Beca» (y a la siguiente ya no se pide).
   4. Elegir otro valor (Traslado) quita el párrafo de la beca, sin «[falta: …]». */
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
await p.waitForFunction(() => window.Demo && Demo.montando === false, null, { timeout: 90000 });
await p.waitForTimeout(1500);

/* Lo que sale de cada Docx.rellenar, como texto. */
await p.evaluate(() => {
  window.__salidas = [];
  const original = Docx.rellenar;
  Docx.rellenar = async function (b, v) {
    const r = await original.call(Docx, b, v);
    try { window.__salidas.push((await Docx.leerEntradaDeTexto(new Uint8Array(await r.blob.arrayBuffer()), 'word/document.xml')).replace(/<[^>]+>/g, '')); } catch (e) { /* sin texto */ }
    return r;
  };
});

/* Una factura sin «Tipo de ayuda» y el Word «Informe de kilómetros». */
const sin = await p.evaluate(() => {
  const a = App.E.listaAbiertos.filter((x) => x.ficha && x.ficha.tipo === 'FACTURA' && !(x.ficha.campos && x.ficha.campos['propio:p-tipo-ayuda']))[0];
  return a ? a.nombre : null;
});
console.log('asunto sin «Tipo de ayuda»: ' + sin);
const generar = async () => {
  await p.evaluate(() => { window.__salidas.length = 0; });
  await p.evaluate(async (nombre) => {
    const a = App.E.listaAbiertos.filter((x) => x.nombre === nombre)[0];
    const doc = ((await Plantillas.cargar(App.E.gestor)).documentos || []).filter((d) => d.nombre === 'Informe de kilómetros')[0];
    window.__generando = PlantillasDocumento.generar(a, doc, 'pdf');
  }, sin);
};

await generar();
await p.waitForSelector('#capa:not(.oculto) .word-falta', { timeout: 10000 });
await comprobar('1. «Faltan datos» pide «Tipo de ayuda» con un desplegable (y los kilómetros del AITE en una caja de texto)', p.evaluate(() => [...document.querySelectorAll('#capa .word-falta')].map((c) => [c.dataset.hueco, c.tagName, c.tagName === 'SELECT' ? [...c.options].map((o) => o.textContent) : null]).sort()),
  [['AITE - Kms reconocidos', 'INPUT', null], ['Tipo de ayuda', 'SELECT', ['—', 'Beca', 'Traslado', 'Otros']]]);
await p.selectOption('#capa select.word-falta', 'Beca');
await p.fill('#capa input.word-falta', '77');
await p.click('#cuadro-aceptar');
await p.evaluate(() => window.__generando);
const texto1 = await p.evaluate(() => window.__salidas[window.__salidas.length - 1] || '');
await comprobar('2. el documento lleva «Al ser una beca…», sin «[falta: Tipo de ayuda]» y con los kilómetros escritos', [/Al ser una beca/.test(texto1), /falta: Tipo de ayuda/.test(texto1), /Según el AITE: 77 km/.test(texto1)], [true, false, true]);
await comprobar('3. el asunto guarda «Beca» en «Tipo de ayuda»', p.evaluate((nombre) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === nombre)[0]; const c = a.ficha.campos && a.ficha.campos['propio:p-tipo-ayuda']; return c && c.valor; }, sin), 'Beca');

/* Otro valor de la lista: el párrafo de la beca no sale y tampoco hay «[falta: …]». */
await p.evaluate((nombre) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === nombre)[0]; delete a.ficha.campos['propio:p-tipo-ayuda']; a.ficha.camposPropiosDelAsunto = (a.ficha.camposPropiosDelAsunto || []).filter((x) => x.id !== 'p-tipo-ayuda'); }, sin);
await generar();
await p.waitForSelector('#capa:not(.oculto) .word-falta', { timeout: 10000 });
await p.selectOption('#capa select.word-falta', 'Traslado');
await p.click('#cuadro-aceptar');
await p.evaluate(() => window.__generando);
const texto2 = await p.evaluate(() => window.__salidas[window.__salidas.length - 1] || '');
await comprobar('4. con «Traslado», no sale el párrafo de la beca ni «[falta: Tipo de ayuda]»', [/Al ser una beca/.test(texto2), /falta: Tipo de ayuda/.test(texto2)], [false, false]);

await comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
