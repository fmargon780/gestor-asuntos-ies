/* Prueba con navegador de la fila 817 de docs/COLA.md (docs/817-SALTOS-DE-SECCION-EN-LOS-WORD.md): un
   Word con saltos de sección continuos se pinta en una sola hoja; los saltos que sí cambian de hoja
   (salto manual, sección de página siguiente, hoja apaisada) siguen abriendo hoja nueva. */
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

async function hojas(fichero) {
  const base64 = readFileSync(new URL('../docs/817-muestras/' + fichero, import.meta.url)).toString('base64');
  return pagina.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const cont = document.createElement('div');
    document.body.appendChild(cont);
    await WordVisor.pintarEn(cont, new Blob([bytes]));
    const hs = Array.from(cont.querySelectorAll('section.docx'));
    const r = {
      hojas: hs.length,
      apaisada: hs.map((h) => parseFloat(h.style.width) > parseFloat(h.style.minHeight)),
      columnas: Array.from(cont.querySelectorAll('section.docx > article')).map((a) => a.style.columnCount || '1')
    };
    cont.remove();
    return r;
  }, base64);
}

let r = await hojas('seccion-continua.docx');
comprobar('tres secciones continuas → 1 hoja', r.hojas, 1);
r = await hojas('dos-columnas.docx');
comprobar('una y dos columnas, continuas → 1 hoja', r.hojas, 1);
/* el fichero de muestra lleva 1, 2 y 2 columnas (la última sección también es de dos) */
comprobar('   cada sección con sus columnas', r.columnas, ['1', '2', '2']);
r = await hojas('saltos-que-si-cambian.docx');
comprobar('salto manual y sección de página siguiente → 3 hojas', r.hojas, 3);
r = await hojas('apaisada.docx');
comprobar('hoja apaisada → 2 hojas', r.hojas, 2);
comprobar('   la segunda apaisada', r.apaisada, [false, true]);
comprobar('sin errores de la página', errores, []);
await navegador.close();
console.log(fallos ? fallos + ' fallo(s)' : 'todo bien');
process.exit(fallos ? 1 : 0);
