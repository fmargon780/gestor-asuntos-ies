/* Prueba con navegador de la fila 818 de docs/COLA.md (docs/818-WORD-POR-PAGINAS.md): un Word de varias
   páginas se enseña partido en hojas como en Word (js/word-paginar.js), con su encabezado, su pie, sus
   tabuladores y sus tablas, y el PDF que se guarda tiene una página por hoja. Muestras en
   docs/818-muestras/, con su PDF de LibreOffice al lado (el número de hojas es el de LibreOffice, con una
   de margen). */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await (await navegador.newContext({ viewport: { width: 1400, height: 900 } })).newPage();
const errores = [];
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 30000 });

const muestra = (f, carpeta) => readFileSync(new URL('../docs/' + (carpeta || '818-muestras') + '/' + f, import.meta.url)).toString('base64');

/* Pinta una muestra (con un cambio opcional de texto en su document.xml) y cuenta lo que importa de cada hoja. */
async function hojas(b64, cambios) {
  return pagina.evaluate(async ([b64, cambios]) => {
    let bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    if (cambios) {
      await new Promise((r) => { const s = document.createElement('script'); s.src = 'js/lib/jszip.min.js'; s.onload = r; document.head.appendChild(s); });
      const z = await JSZip.loadAsync(bytes);
      let xml = await z.file('word/document.xml').async('string');
      cambios.forEach(([de, a]) => { xml = xml.split(de).join(a); });
      z.file('word/document.xml', xml);
      bytes = await z.generateAsync({ type: 'uint8array' });
    }
    const cont = document.createElement('div');
    document.body.appendChild(cont);
    await WordVisor.pintarEn(cont, new Blob([bytes]));
    const hs = Array.from(cont.querySelectorAll('section.docx'));
    const r = {
      hojas: hs.length,
      medidas: hs.map((h) => Math.round(h.offsetWidth) + 'x' + Math.round(h.offsetHeight)),
      pies: hs.map((h) => (h.querySelector('footer') || { textContent: '' }).textContent.trim()),
      cabezas: hs.map((h) => (h.querySelector('header') || { textContent: '' }).textContent.trim()),
      filasPorHoja: hs.map((h) => Array.from(h.querySelectorAll('tr')).map((tr) => tr.hasAttribute('data-encabezado') ? 'T' : 'f').join('')),
      textoSuelto: hs.map((h) => h.querySelector('article') ? h.querySelector('article').textContent.length : 0)
    };
    /* Ningún trozo del cuerpo se sale de su hoja (la última fila o párrafo acaba antes del pie). */
    r.desbordes = hs.map((h) => {
      const pie = h.querySelector('footer');
      const tope = pie ? pie.getBoundingClientRect().top : h.getBoundingClientRect().bottom;
      return Array.from(h.querySelectorAll('article > *')).filter((b) => b.getBoundingClientRect().bottom > tope + 2).length;
    });
    r.hojasEl = cont;
    window.__cont = cont;
    delete r.hojasEl;
    return r;
  }, [b64, cambios || null]);
}
async function quitar() { await pagina.evaluate(() => { if (window.__cont) window.__cont.remove(); window.__cont = null; }); }

/* 1. Texto largo: 4 hojas A4, ninguna más larga, y no se pierde ni se repite texto. */
let r = await hojas(muestra('texto-largo.docx'));
comprobar('texto largo → 4 hojas', r.hojas, 4);
comprobar('   todas del mismo tamaño (A4)', r.medidas, ['794x1123', '794x1123', '794x1123', '794x1123']);
comprobar('   nada se sale de su hoja', r.desbordes, [0, 0, 0, 0]);
const unido = await pagina.evaluate(() => Array.from(window.__cont.querySelectorAll('section.docx article')).map((a) => a.textContent).join('').replace(/\s+/g, ''));
const sinPartir = await pagina.evaluate(async (b64) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const guardada = WordPaginar.paginar;
  WordPaginar.paginar = async () => {};
  const cont = document.createElement('div'); document.body.appendChild(cont);
  await WordVisor.pintarEn(cont, new Blob([bytes]));
  WordPaginar.paginar = guardada;
  const t = Array.from(cont.querySelectorAll('section.docx article')).map((a) => a.textContent).join('').replace(/\s+/g, '');
  cont.remove();
  return t;
}, muestra('texto-largo.docx'));
comprobar('   el mismo texto, sin perder ni repetir nada', unido === sinPartir && unido.length > 1000, true);
await quitar();

/* 2. Pie «Página X de Y». */
r = await hojas(muestra('pie-pagina-x-de-y.docx'));
comprobar('pie con «Página X de Y» → 4 hojas', r.hojas, 4);
comprobar('   cada hoja con su número y el total', r.pies, ['Página 1 de 4', 'Página 2 de 4', 'Página 3 de 4', 'Página 4 de 4']);
comprobar('   nada se sale de su hoja', r.desbordes, [0, 0, 0, 0]);
await quitar();

/* 3. Primera página distinta. */
r = await hojas(muestra('primera-pagina-distinta.docx'));
comprobar('primera página distinta → 4 hojas', r.hojas, 4);
comprobar('   el encabezado propio solo en la 1', r.cabezas.map((c) => /SOLO DE LA/i.test(c)), [true, false, false, false]);
comprobar('   las demás llevan el suyo', r.cabezas.slice(1).every((c) => /Encabezado de las/i.test(c)), true);
await quitar();

/* 3b. Páginas pares e impares distintas: al pie de las pares, «PAR»; el de las impares es el de siempre. */
const paresImpares = await pagina.evaluate(async (b64) => {
  await new Promise((r) => { const s = document.createElement('script'); s.src = 'js/lib/jszip.min.js'; s.onload = r; document.head.appendChild(s); });
  const z = await JSZip.loadAsync(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  let ajustes = await z.file('word/settings.xml').async('string');
  ajustes = ajustes.replace(/<w:settings([^>]*)>/, '<w:settings$1><w:evenAndOddHeaders/>');
  z.file('word/settings.xml', ajustes);
  const pie = (await z.file('word/footer1.xml').async('string')).replace(/<w:p>[\s\S]*<\/w:p>/, '<w:p><w:r><w:t>PAR</w:t></w:r></w:p>');
  z.file('word/footer2.xml', pie);
  let rels = await z.file('word/_rels/document.xml.rels').async('string');
  rels = rels.replace('</Relationships>', '<Relationship Id="rId99" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/></Relationships>');
  z.file('word/_rels/document.xml.rels', rels);
  let tipos = await z.file('[Content_Types].xml').async('string');
  tipos = tipos.replace('</Types>', '<Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
  z.file('[Content_Types].xml', tipos);
  let doc = await z.file('word/document.xml').async('string');
  doc = doc.replace(/<w:footerReference /, '<w:footerReference w:type="even" r:id="rId99"/><w:footerReference ');
  z.file('word/document.xml', doc);
  const cont = document.createElement('div'); document.body.appendChild(cont);
  await WordVisor.pintarEn(cont, new Blob([await z.generateAsync({ type: 'uint8array' })]));
  const pies = Array.from(cont.querySelectorAll('section.docx')).map((h) => (h.querySelector('footer') || { textContent: '' }).textContent.trim());
  cont.remove();
  return pies;
}, muestra('pie-pagina-x-de-y.docx'));
comprobar('pares e impares distintas: «PAR» en las hojas 2 y 4', paresImpares.map((t) => t === 'PAR'), [false, true, false, true]);
comprobar('   las impares con su «Página X de 4»', [paresImpares[0], paresImpares[2]], ['Página 1 de 4', 'Página 3 de 4']);

/* 4. Tabla larga con fila de títulos. */
r = await hojas(muestra('tabla-larga-y-titulos.docx'));
comprobar('tabla larga → 5 hojas', r.hojas, 5);
const conTabla = r.filasPorHoja.filter((f) => f.length);
comprobar('   cada hoja con tabla empieza por la fila de títulos', conTabla.every((f) => f[0] === 'T'), true);
comprobar('   las 90 filas, ni una de más ni de menos', conTabla.join('').split('').filter((c) => c === 'f').length, 90);
comprobar('   nada se sale de su hoja (ninguna fila partida)', r.desbordes, [0, 0, 0, 0, 0]);
const numeros = await pagina.evaluate(() => Array.from(window.__cont.querySelectorAll('tr:not([data-encabezado]) td:first-child')).map((t) => Number(t.textContent)));
comprobar('   en orden, del 1 al 90', numeros.join(','), Array.from({ length: 90 }, (_, i) => i + 1).join(','));
await quitar();

/* 4b. «Repetir como fila de encabezado» sin el atributo `val` (así lo escribe Word): también se repite. */
r = await hojas(muestra('tabla-larga-y-titulos.docx'), [['<w:tblHeader w:val="true"/>', '<w:tblHeader/>']]);
comprobar('fila de títulos sin `val` → se repite en cada hoja con tabla', r.filasPorHoja.filter((f) => f.length).every((f) => f[0] === 'T'), true);
await quitar();

/* 5. Tabuladores: puntos hasta los 16 cm y «Centrado a 8 cm». */
r = await hojas(muestra('tabuladores.docx'));
comprobar('tabuladores → 1 hoja', r.hojas, 1);
const tabs = await pagina.evaluate(() => {
  const art = window.__cont.querySelector('article'), izq = art.getBoundingClientRect().left;
  const ps = Array.from(art.querySelectorAll('p'));
  const final = ps.slice(0, 3).map((p) => {
    const t = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let n, ult = null;
    while ((n = t.nextNode())) ult = n;
    const rg = document.createRange(); rg.selectNodeContents(ult);
    return Math.round((rg.getBoundingClientRect().right - izq) * 0.75 / 28.3465 * 10) / 10;   /* px → pt → cm */
  });
  const t4 = document.createTreeWalker(ps[3], NodeFilter.SHOW_TEXT); let n4, u4 = null;
  while ((n4 = t4.nextNode())) u4 = n4;
  const rg4 = document.createRange(); rg4.selectNodeContents(u4);
  const b = rg4.getBoundingClientRect();
  return { final, centro: Math.round(((b.left + b.right) / 2 - izq) * 0.75 / 28.3465 * 10) / 10, rellenos: art.querySelectorAll('span[data-lider]').length };
});
comprobar('   «FINAL» acaba a 16 cm (tabulador derecho)', tabs.final, [16, 16, 16]);
comprobar('   «Centrado a 8 cm» centrado a 8 cm', tabs.centro, 8);
comprobar('   con sus puntos de relleno', tabs.rellenos, 3);
await quitar();

/* 6. Un hueco {…} no se parte entre dos hojas, y «Convertir en plantilla» lo sigue resaltando. */
r = await hojas(muestra('texto-largo.docx'), [['Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor', '{lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua}']]);
comprobar('texto con huecos → 4 hojas', r.hojas, 4);
const huecos = await pagina.evaluate(async () => {
  const sueltas = Array.from(window.__cont.querySelectorAll('section.docx p')).filter((p) => {
    const t = p.textContent; return t.split('{').length !== t.split('}').length;
  }).length;
  const marcas = (() => { PlantillaSeleccion.resaltarHuecos(window.__cont, () => {}); return window.__cont.querySelectorAll('mark.cep-hueco').length; })();
  const sinCerrar = Array.from(window.__cont.querySelectorAll('section.docx p')).filter((p) => /[{}]/.test(Array.from(p.childNodes).filter((x) => x.nodeName !== 'MARK').map((x) => x.textContent).join(''))).length;
  return { sueltas, marcas, sinCerrar };
});
comprobar('   ningún párrafo con un hueco a medias', huecos.sueltas, 0);
comprobar('   los huecos se resaltan todos (uno por párrafo del original)', huecos.marcas > 20, true);
await quitar();

/* 7. «Guardar PDF»: una página por hoja, todas A4. */
const pdf = await pagina.evaluate(async (b64) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const blob = await WordVisor.pdfDe(new Blob([bytes]));
  const doc = await PDFLib.PDFDocument.load(await blob.arrayBuffer());
  return doc.getPages().map((p) => [p.getWidth(), p.getHeight()]);
}, muestra('pie-pagina-x-de-y.docx'));
comprobar('PDF del Word de 4 hojas: 4 páginas', pdf.length, 4);
comprobar('   todas A4 (595 x 842 puntos, con un punto de margen)', pdf.every(([w, h]) => Math.abs(w - 595.3) < 1 && Math.abs(h - 841.9) < 1), true);

/* 7b. Fila 820: «Imprimir» saca tantas páginas como hojas, también con la franja de arriba (la de demostración
   deja un hueco en el `body` que, al imprimir, empujaba la hoja 1 y su pie caía solo en otra página). */
const impresas = await pagina.evaluate(async (b64) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  WordVisor.abrir({ blob: new Blob([bytes]), nombre: 'pie-pagina-x-de-y.docx', soloVer: true });
  await new Promise((r) => { const t = setInterval(() => { if (document.querySelectorAll('#word-visor section.docx').length) { clearInterval(t); r(); } }, 50); });
  return document.querySelectorAll('#word-visor section.docx').length;
}, muestra('pie-pagina-x-de-y.docx'));
/* La franja fija de arriba (demostración o «solo consultar») deja un hueco en el `body`: se pone como en la app. */
await pagina.evaluate(() => {
  document.documentElement.style.setProperty('--franja-demo-alto', '40px');
  document.documentElement.style.setProperty('--franja-consulta-alto', '30px');
  document.body.classList.add('demo-activo', 'solo-consulta');
});
await pagina.emulateMedia({ media: 'print' });
const pdfImpreso = await pagina.pdf({ format: 'A4', preferCSSPageSize: true });
await pagina.emulateMedia({ media: 'screen' });
const paginasImpresas = (pdfImpreso.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
comprobar('imprimir un Word de ' + impresas + ' hojas: ' + impresas + ' páginas impresas', paginasImpresas, impresas);
comprobar('   (el visor tiene 4 hojas)', impresas, 4);
await pagina.evaluate(() => {
  WordVisor.cerrar();
  document.body.classList.remove('demo-activo', 'solo-consulta');
  document.documentElement.style.setProperty('--franja-demo-alto', '0px');
  document.documentElement.style.setProperty('--franja-consulta-alto', '0px');
});

/* 8. Lo de la fila 817 sigue igual. */
const base817 = [['seccion-continua.docx', 1], ['dos-columnas.docx', 1], ['saltos-que-si-cambian.docx', 3], ['apaisada.docx', 2]];
for (const [f, n] of base817) {
  r = await hojas(muestra(f, '817-muestras'));
  comprobar('fila 817, ' + f + ' → ' + n + ' hoja(s)', r.hojas, n);
  await quitar();
}

comprobar('sin errores de la página', errores, []);
await navegador.close();
console.log(fallos ? fallos + ' fallo(s)' : 'todo bien');
process.exit(fallos ? 1 : 0);
