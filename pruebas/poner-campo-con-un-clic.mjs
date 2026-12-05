/* Fila 839 de docs/COLA.md (docs/839-PONER-UN-CAMPO-CON-UN-CLIC.md): poner un campo en el Word con un clic. Con Chromium real y la copia de pruebas.
   1. «Retocar»: un clic entre dos palabras, al final de una línea y en una línea vacía saca «Poner un campo aquí…»; el campo entra justo ahí, en
      amarillo, y «Lo que has cambiado» dice «Campo «…» puesto».
   2. Señalar un trozo: el menú empieza por «Poner un campo en su lugar…» y la línea dice «“texto” → campo «…»».
   3. Pulsar sobre un campo ya puesto no abre el menú.
   4. Guardar: el Word guardado lleva el campo donde se vio (la vista y el .docx coinciden), volver a Retocar los enseña, y generar con la
      plantilla rellena el campo en su sitio.
   5. «Convertir en plantilla»: un clic ofrece «Poner un campo aquí…» y el campo entra.
   6. Ajustes › Tipo › «Plantilla de documento de Word» ya no tiene «Campos variables que se pueden usar en el Word». */
import { chromium } from 'playwright';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

async function abrir() {
  const pagina = await navegador.newPage({ viewport: { width: 1600, height: 1000 } });
  pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
  pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'todos'); } catch (e) {}");
  await pagina.goto(BASE + '?demo=1&auto=1');
  await pagina.waitForSelector('#franja-demo', { timeout: 30000 });
  await pagina.waitForFunction(() => window.App && App.E && App.E.gestor && (App.E.listaAbiertos || []).length > 0, null, { timeout: 30000 });
  return pagina;
}
const DOC = '#retocar-plantilla .cep-doc .cep-hoja-interior';
const textoDoc = (p) => p.evaluate((d) => document.querySelector(d).innerText.replace(/\s+/g, ' '), DOC);
const lineas = (p) => p.evaluate(() => [...document.querySelectorAll('#retocar-plantilla .cep-linea')].map((l) => l.innerText.replace(/\s+/g, ' ').replace(/ ?✕$/, '').trim()));
const parrafos = (p, raiz) => p.evaluate((d) => [...document.querySelector(d).querySelectorAll('p')].filter((x) => !x.closest('header, footer')).map((x) => x.textContent.replace(/\s+/g, ' ').trim()), raiz);
const botones = (p) => p.locator('.cep-menu-sel button').allTextContents();

/* Un clic de verdad en el punto que queda justo detrás de `desp` letras de `frase` (el texto, sin cambiar nada más). Con `frase` vacía, en el
   párrafo vacío número `n` (de los que no tienen texto). */
async function pulsarDetras(p, raiz, frase, desp, n, dx) {
  const xy = await p.evaluate(({ raiz, frase, desp, n, dx }) => {
    const caja = document.querySelector(raiz);
    if (!frase) {
      const v = [...caja.querySelectorAll('p')].filter((x) => !x.closest('header, footer') && !x.textContent.trim());
      const r = v[n || 0].getBoundingClientRect();
      return { x: r.left + 20, y: r.top + Math.max(2, Math.min(r.height / 2, 8)), alto: r.height };
    }
    const w = document.createTreeWalker(caja, NodeFilter.SHOW_TEXT);
    let nodo;
    while ((nodo = w.nextNode())) {
      const i = nodo.nodeValue.indexOf(frase);
      if (i !== -1) {
        nodo.parentElement.scrollIntoView({ block: 'center' });
        const r = document.createRange(); r.setStart(nodo, i + desp); r.setEnd(nodo, i + desp);
        const c = r.getClientRects()[0] || r.getBoundingClientRect();
        return { x: c.left + (dx || 0), y: c.top + c.height / 2, alto: c.height };
      }
    }
    return null;
  }, { raiz, frase, desp, n, dx });
  await p.mouse.click(xy.x, xy.y);
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));   /* el menú (si sale) sale en el mismo clic */
  return xy;
}
/* Elige en la ventana de campos el primero que sale al buscar `q` y espera a que el documento de `raiz` lo enseñe (más veces que antes). */
async function elegirCampo(p, q, raiz, marca) {
  const cuenta = (r, m) => p.evaluate(({ r, m }) => document.querySelectorAll(r + ' mark.cep-hueco[data-hueco="' + m + '"]').length, { r, m });
  const antes = await cuenta(raiz, marca);
  await p.waitForSelector('#ce-buscar');
  await p.fill('#ce-buscar', q);
  await p.keyboard.press('Enter');
  await p.waitForFunction(({ r, m, n }) => document.querySelectorAll(r + ' mark.cep-hueco[data-hueco="' + m + '"]').length > n, { r: raiz, m: marca, n: antes }, { timeout: 15000 });
}
async function seleccionarTexto(p, frase) {
  await p.evaluate((f) => {
    const w = document.createTreeWalker(document.querySelector('#retocar-plantilla .cep-doc .cep-hoja-interior'), NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const i = n.nodeValue.indexOf(f);
      if (i !== -1) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + f.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); break; }
    }
    document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  }, frase);
  await p.waitForTimeout(400);
}

let p = await abrir();
await p.evaluate(() => { App.ir('herramientas'); document.getElementById('bloque-plantillas').open = true; });
await p.waitForFunction(() => /\d+ de Word · \d+ de correo/.test(document.getElementById('plantillas-resumen').textContent), null, { timeout: 15000 });
await p.click('#plantillas-abrir');
await p.waitForSelector('.pt-tabla');
await p.locator('.pt-tabla tbody tr').filter({ has: p.locator('.pt-nombre', { hasText: 'Aviso de revisión' }) }).locator('[data-accion="retocar"]').click();
await p.waitForSelector(DOC + ' p', { timeout: 20000 });
await p.waitForSelector(DOC + ' mark.cep-hueco[data-hueco="{{HOY}}"]');


/* ---------- 1: un clic sin señalar nada ---------- */
console.log('--- 1. un clic entre dos palabras, al final de una línea y en una línea vacía ---');
await comprobar('1. al abrir no hay nada cambiado y la nota lo explica', p.evaluate(() => [document.querySelector('#retocar-plantilla .cep-lateral .nota').textContent, document.querySelector('#retocar-plantilla .cep-lineas').textContent]), ['Pulsa en un sitio para poner un campo ahí. Señala un trozo para cambiarlo.', 'Todavía no has cambiado nada.']);
await pulsarDetras(p, DOC, 'Este aviso vale para el curso', 'Este aviso vale '.length);
await comprobar('1. entre dos palabras: el menú tiene una sola opción, «Poner un campo aquí…»', botones(p), ['Poner un campo aquí…']);
await p.locator('.cep-menu-sel button').click();
await p.waitForSelector('#ce-buscar');
await comprobar('1. se abre la ventana de elegir un campo (fila 838)', p.locator('#ce-buscar').count(), 1);
await elegirCampo(p, 'hoy', DOC, '{hoy}');
await comprobar('1. el campo entra justo entre «vale» y «para», en amarillo', p.evaluate((d) => {
  const m = [...document.querySelectorAll(d + ' mark.cep-hueco')].filter((x) => x.dataset.hueco === '{hoy}')[0];
  return m ? [m.previousSibling.textContent.slice(-8), m.nextSibling.textContent.slice(0, 8), getComputedStyle(m).backgroundColor] : null;
}, DOC), ['so vale ', 'para el ', 'rgb(255, 227, 77)']);
await comprobar('1. «Lo que has cambiado» apunta «Campo «Fecha de hoy» puesto», sin flecha ni veces', lineas(p), ['Campo «Fecha de hoy» puesto']);
await comprobar('1. se enciende «Guardar los cambios»', p.locator('#cer-guardar').isDisabled(), false);

await pulsarDetras(p, DOC, 'no sustituye a ningún otro.', 'no sustituye a ningún otro.'.length, 0, 40);
await comprobar('1. al final de una línea (más allá del último carácter): lo mismo', botones(p), ['Poner un campo aquí…']);
await p.locator('.cep-menu-sel button').click();
await elegirCampo(p, 'nombre', DOC, '{nombre}');
await comprobar('1. el campo entra al final del párrafo, detrás de todo, y el anterior sigue donde estaba', p.evaluate((d) => [...document.querySelectorAll(d + ' p')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).filter((t) => /Este aviso/.test(t))[0], DOC),
  'Este aviso vale {hoy}para el curso 2025 y no sustituye a ningún otro.{nombre}');

await pulsarDetras(p, DOC, '', 0, 0);
await comprobar('1. en una línea vacía: el mismo menú', botones(p), ['Poner un campo aquí…']);
await p.locator('.cep-menu-sel button').click();
await elegirCampo(p, 'nombre', DOC, '{nombre}');
const tras3 = await parrafos(p, DOC);
await comprobar('1. la línea vacía lleva ahora el campo, sola, entre los dos párrafos de siempre', [tras3.indexOf('{nombre}'), /^Este aviso/.test(tras3[tras3.indexOf('{nombre}') - 1]), /^En caso de no presentar/.test(tras3[tras3.indexOf('{nombre}') + 1])], [3, true, true]);
await comprobar('1. y las tres líneas de «Lo que has cambiado» van en el orden en que se pusieron', lineas(p), ['Campo «Fecha de hoy» puesto', 'Campo «Nombre del tercero» puesto', 'Campo «Nombre del tercero» puesto']);

console.log('--- 2. señalar un trozo ---');
await seleccionarTexto(p, 'En caso de no presentar los documentos');
await comprobar('2. el menú empieza por «Poner un campo en su lugar…» y no tiene «Esto se pregunta cada vez» ni «Cambiar por un campo variable…»', botones(p).then((b) => [b[0], b.some((x) => /se pregunta cada vez|Cambiar por un campo variable/.test(x)), b.length]), ['Poner un campo en su lugar…', false, 5]);
await p.locator('.cep-menu-sel button', { hasText: 'Poner un campo en su lugar…' }).click();
await elegirCampo(p, 'hoy', DOC, '{hoy}');
await comprobar('2. el campo sustituye al texto y la línea dice «“texto” → campo «nombre»»', [(await lineas(p))[3], /En caso de no presentar los documentos/.test(await textoDoc(p))], ['“En caso de no presentar los documentos” → campo «Fecha de hoy» · 1 vez', false]);

console.log('--- 3. sobre un campo ya puesto no sale el menú ---');
await p.locator(DOC + ' mark.cep-hueco[data-hueco="{{HOY}}"]').click();
await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
await comprobar('3. un campo de siempre', p.locator('.cep-menu-sel').count(), 0);
await p.locator(DOC + ' mark.cep-hueco[data-hueco="{nombre}"]').first().click();
await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
await comprobar('3. un campo recién puesto', p.locator('.cep-menu-sel').count(), 0);
await comprobar('3. y no se ha añadido nada a la lista', (await lineas(p)).length, 4);

console.log('--- 4. guardar: el Word guardado es lo que se ve ---');
const vista = await parrafos(p, DOC);
await p.click('#cer-guardar');
await p.waitForSelector('#retocar-plantilla', { state: 'detached', timeout: 20000 });
await p.waitForFunction(() => [...document.querySelectorAll('#mensajes .mensaje.bueno')].some((m) => /Plantilla retocada\./.test(m.textContent)), null, { timeout: 10000 });
const guardado = await p.evaluate(async () => {
  const f = Plantillas.enMemoria().documentos.filter((d) => d.nombre === 'Aviso de revisión')[0].fichero;
  const d = await PlantillasDocumento._interno.carpetaDePlantillas();
  const h = (await Carpetas.ficheros(d)).filter((x) => x.nombre === f)[0];
  const bytes = new Uint8Array(await (await h.handle.getFile()).arrayBuffer());
  return (await DocxSustituir.leerParrafos(bytes)).cuerpo.map((t) => t.replace(/\s+/g, ' ').trim());
});
await comprobar('4. los párrafos del .docx guardado son los de la vista, uno a uno', guardado, vista);
await comprobar('4. y llevan los campos donde se vieron', [guardado[2], guardado[3], guardado[4]], ['Este aviso vale {hoy}para el curso 2025 y no sustituye a ningún otro.{nombre}', '{nombre}', '{hoy}, se archivará el expediente sin más trámite.']);
const ficheroNuevo = await p.evaluate(() => Plantillas.enMemoria().documentos.filter((d) => d.nombre === 'Aviso de revisión')[0].fichero);
await p.locator('.pt-tabla tbody tr').filter({ has: p.locator('.pt-nombre', { hasText: 'Aviso de revisión' }) }).locator('[data-accion="retocar"]').click();
await p.waitForSelector(DOC + ' p', { timeout: 20000 });
await p.waitForSelector(DOC + ' mark.cep-hueco[data-hueco="{{HOY}}"]');
await comprobar('4. al volver a Retocar, los campos siguen en su sitio, en amarillo', [await p.locator(DOC + ' mark.cep-hueco[data-hueco="{hoy}"]').count(), await p.locator(DOC + ' mark.cep-hueco[data-hueco="{nombre}"]').count(), (await parrafos(p, DOC)).join('|') === vista.join('|')], [2, 2, true]);
await p.keyboard.press('Escape');
await p.waitForSelector('#retocar-plantilla', { state: 'detached' });

console.log('--- 5. generar con la plantilla ---');
const generado = await p.evaluate(async () => {
  const a = App.E.listaAbiertos.filter((x) => /Herrera/.test(x.nombre))[0];
  const pl = (await Plantillas.cargar(App.E.gestor)).documentos.filter((x) => x.nombre === 'Aviso de revisión')[0];
  const hitos = Hitos.visibles(await Hitos.hitosDe(a.nombre));
  window.__generando = PlantillasDocumento.generar(a, pl, 'abierto', { hito: hitos[0] || null }).catch(() => {});
  return a.nombre;
});
await p.waitForSelector('#word-visor:not(.oculto) .docx, #word-faltan, #word-falta-0', { timeout: 20000 }).catch(() => {});
if (await p.locator('#word-falta-0').count()) { await p.fill('#word-falta-0', 'Ana Gil'); await p.click('#cuadro-aceptar'); await p.waitForSelector('#word-visor:not(.oculto) .docx', { timeout: 20000 }); }
await p.waitForFunction(() => !!document.querySelector('#word-visor:not(.oculto) .docx'), null, { timeout: 20000 });
const textoGenerado = await p.evaluate(async (nombre) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === nombre)[0];
  const f = (await Carpetas.ficheros(a.handle)).filter((x) => /\.docx$/i.test(x.nombre) && /AVISO/.test(x.nombre)).pop();
  if (!f) return null;
  const bytes = new Uint8Array(await (await f.handle.getFile()).arrayBuffer());
  return DocxSustituir.textosDeParrafos(await Docx.leerEntradaDeTexto(bytes, 'word/document.xml'));
}, generado);
await comprobar('5. el documento generado lleva la fecha y el nombre en el sitio de los campos, y ya no las llaves', textoGenerado && [
  /^Este aviso vale \d[^{}]*para el curso 2025 y no sustituye a ningún otro\.\S+/.test(textoGenerado[2]), /\{hoy\}|\{nombre\}/.test(textoGenerado.join('\n')), textoGenerado[3].length > 0, textoGenerado[3].indexOf('{') === -1], [true, false, true, true]);
await p.evaluate(() => WordVisor.cerrar());
await p.waitForSelector('#word-visor.oculto', { state: 'attached' });

console.log('--- 6. Ajustes › Tipo › «Plantilla de documento de Word» ---');
await p.evaluate(async () => {
  const d = document.createElement('div'); d.id = 'prueba-tarjetas'; document.body.appendChild(d);
  await PlantillasDocumento.pintarDeTipo(d, App.E.tipos.filter((t) => t.tipo === 'BAJA MEDICA')[0]);
});
await comprobar('6. ya no está «Campos variables que se pueden usar en el Word» ni su lista', p.evaluate(() => {
  const t = document.getElementById('prueba-tarjetas');
  return [/Campos variables que se pueden usar/.test(t.textContent), !!t.querySelector('#tipo-pd-huecos'), t.querySelectorAll('.pd-hueco-fila').length, t.querySelectorAll('.tarjeta-tipo').length > 0];
}), [false, false, 0, true]);
await p.evaluate(() => document.getElementById('prueba-tarjetas').remove());
await p.close();

/* ---------- 7: «Convertir en plantilla» ---------- */
console.log('--- 7. «Convertir en plantilla» ---');
p = await abrir();
await p.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 30000 });
await p.click('.pestana[data-pantalla="abiertos"]');
await p.locator('#inicio-tabla-cuerpo .nombre-pulsable', { hasText: 'Espejo' }).first().click();
await p.waitForSelector('#ficha-documentos', { state: 'attached' });
await p.evaluate(() => FichaTarjetas.abrir('documentos'));
await p.waitForSelector('#ficha-documentos .ficha-documento-fila');
await p.waitForSelector('#ficha-documentos .ficha-documento-fila');
const fila = p.locator('#ficha-documentos .ficha-documento-fila', { hasText: 'CERTIFICADO D26' }).first();
await fila.locator('.fila-menu-btn').click();
await fila.locator('.fila-menu button', { hasText: 'Convertir en plantilla' }).click();
await p.waitForSelector('#convertir-plantilla .cep-linea', { timeout: 20000 });
await p.waitForFunction(() => /Y para que conste/.test((document.querySelector('#convertir-plantilla .cep-doc .cep-hoja-interior') || {}).textContent || ''));
const DOC2 = '#convertir-plantilla .cep-doc .cep-hoja-interior';
const antes2 = await parrafos(p, DOC2);
await pulsarDetras(p, DOC2, 'Y para que conste', 'Y para que conste'.length);
await comprobar('7. un clic: una sola opción, «Poner un campo aquí…»', botones(p), ['Poner un campo aquí…']);
await p.locator('.cep-menu-sel button').click();
await elegirCampo(p, 'hoy', DOC2, '{hoy}');
const despues2 = await parrafos(p, DOC2);
const i2 = antes2.findIndex((t) => /^Y para que conste/.test(t));
await comprobar('7. el campo entra justo ahí (aunque la copia de trabajo lleve el membrete delante), sin tocar los demás párrafos', [despues2[i2].indexOf('Y para que conste{hoy}') === 0, despues2.filter((_, i) => i !== i2).join('|') === antes2.filter((_, i) => i !== i2).join('|')], [true, true]);
await comprobar('7. entra en «Lo que has marcado tú» como «Campo «Fecha de hoy» puesto»', [await p.locator('.cep-rotulo', { hasText: 'Lo que has marcado tú' }).count(), (await p.locator('.cep-linea').allTextContents()).some((l) => /^Campo «Fecha de hoy» puesto$/.test(l.trim()))], [1, true]);
await p.click('text=Ver cómo queda');
await p.waitForSelector('.cep-paso2 .cep-col');
await p.waitForFunction(() => /Y para que conste/.test(((document.querySelectorAll('.cep-col')[1] || {}).innerText) || ''), null, { timeout: 20000 });
await comprobar('7. al comparar, la plantilla rellena lleva la fecha en ese sitio', p.locator('.cep-col').nth(1).innerText().then((t) => /Y para que conste\d|Y para que conste \d|Y para que conste\S*\d/.test(t.replace(/\s+/g, ' ')) && !/\{hoy\}/.test(t)), true);
await p.keyboard.press('Escape');
await p.waitForSelector('#capa:not(.oculto)');
await p.click('#cuadro-aceptar');
await p.waitForSelector('#convertir-plantilla', { state: 'detached' });
await p.close();

await comprobar('sin errores de consola', errores.filter((e) => !/Failed to load resource|ERR_/.test(e)), []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallos.'); process.exit(1); }
console.log('\nTodas las pruebas de «poner un campo con un clic» pasan.');
