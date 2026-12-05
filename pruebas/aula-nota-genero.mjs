/* Prueba de la fila 836 de docs/COLA.md (docs/836-GENERO-EN-LA-NOTA-DEL-AULA.md): la nota del aula de convivencia sale bien en
   masculino y femenino (el alumno/a, derivarlo/la, y la parte para devolver firmada, que sigue al tutor legal 1), y la pasada
   pone al día el Word que puso la versión 1 solo si nadie lo ha cambiado. Con Chromium real y datos inventados (?demo=1&auto=1&aula=1). */

import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVIVENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Lara Pardo/.test(x.nombre)), null, { timeout: 30000 });

/* El texto de la nota rellenada con unos sexos. */
const nota = (sexos) => pagina.evaluate(async (sexos) => {
  const buffer = new Uint8Array(await (await fetch('plantillas/nota-aula-convivencia.docx')).arrayBuffer());
  const res = await Docx.rellenar(buffer, { centro: 'IES de Prueba', sexos, valores: { 'NOMBRE NATURAL': 'María López', 'TUTOR1': 'Juan Pérez' } });
  const xml = await Docx.leerEntradaDeTexto(new Uint8Array(await res.blob.arrayBuffer()), 'word/document.xml');
  return xml.replace(/<[^>]+>/g, '');
}, sexos);

console.log('--- La nota, en masculino y femenino ---');
const a = await nota({ tercero: 'M', tutor1: 'H' });
await comprobar('1. con una alumna: «la alumna», «expulsada», «derivarla», «mi hija»', [/la alumna no realiza/.test(a), /podrá ser expulsada/.test(a), /derivarla al Aula/.test(a), /con mi hija/.test(a)], [true, true, true, true]);
await comprobar('2. la parte para devolver firmada sigue al padre (tutor legal 1)', /D\. .* como padre o tutor legal de .* quedo enterado de los procedimientos que se van a seguir con mi hija/.test(a), true);
await comprobar('3. sin «el alumna», «derivarlo/la» ni barras de género', [/\bel alumna\b|derivarlo\/la|alumno\/a|hijos\/as|tutor\/a/.test(a)], [false]);
const b = await nota({ tercero: 'H', tutor1: 'M' });
await comprobar('4. con un alumno y su madre: «el alumno», «derivarlo», y la parte firmada en femenino', [/el alumno no realiza/.test(b), /derivarlo al Aula/.test(b), /Dña\. .* como madre o tutora legal de .* quedo enterada de los/.test(b)], [true, true, true]);
await comprobar('5. el compromiso habla de «tutores legales» y del tutor o la tutora del grupo', [/\(o tutores legales\)/.test(a), /con el tutor o la tutora de nuestra hija/.test(a), /con su hija\./.test(a), /nuestro hija/.test(a), (a.match(/nuestra hija/g) || []).length], [true, true, true, false, 2]);
const c = await nota({});
await comprobar('6. sin saber el sexo, se queda como está escrito', [/el alumno\/a no realiza/.test(c), /derivarlo\/la/.test(c)], [true, true]);

const otra = (fichero, sexos) => pagina.evaluate(async ([fichero, sexos]) => {
  const buffer = new Uint8Array(await (await fetch('plantillas/' + fichero)).arrayBuffer());
  const res = await Docx.rellenar(buffer, { centro: 'IES de Prueba', sexos });
  const xml = await Docx.leerEntradaDeTexto(new Uint8Array(await res.blob.arrayBuffer()), 'word/document.xml');
  return xml.replace(/<[^>]+>/g, '');
}, [fichero, sexos]);
const baja = await otra('resolucion-baja-traslado-extranjero.docx', { tercero: 'M' });
await comprobar('6b. otras plantillas también: la baja por traslado al extranjero dice «La alumna» y no deja «el alumna»', [/La alumna formalizó/.test(baja), /\bel alumna\b|alumno\/a/.test(baja)], [true, false]);
for (const f of ['anexo-i-declaracion-traslado.docx', 'justificante-asistencia-familia.docx', 'ficha-entrega-libros.docx']) {
  await comprobar('6c. ' + f + ' sin «el alumna» ni forma doble sin resolver', /\bel alumna\b|\bdel alumna\b|\bal alumna\b|alumno\/a/.test(await otra(f, { tercero: 'M' })), false);
}

console.log('--- Poner al día el Word del centro ---');
const poner = (url, extra) => pagina.evaluate(async ([url, extra]) => {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  const dir = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
  const sal = extra ? new Uint8Array(bytes.length + 1) : bytes;
  if (extra) { sal.set(bytes); sal[bytes.length] = 7; }
  await Carpetas.escribirBytes(dir, 'nota-aula-convivencia.docx', sal);
}, [url, extra]);
const huella = () => pagina.evaluate(async () => {
  const dir = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
  const v = new Uint8Array(await (await (await dir.getFileHandle('nota-aula-convivencia.docx')).getFile()).arrayBuffer()); let h = 0x811c9dc5;
  for (let i = 0; i < v.length; i++) { h ^= v[i]; h = Math.imul(h, 16777619) >>> 0; }
  return v.length + ':' + h.toString(16);
});
const pasada = () => pagina.evaluate(async () => { let r = null; for (let i = 0; i < 40 && !r; i++) { r = await AulaConvivencia.pasada({ forzar: true }); if (!r) await new Promise((ok) => setTimeout(ok, 250)); } return r.plantillasAlDia; });
const bueno = await huella();
await comprobar('7. con el Word de la versión 1, la pasada lo pone al día', (async () => { await poner('pruebas/apoyo/nota-aula-v1.docx'); const antes = await huella(); const n = await pasada(); return [antes === '8115:b92fa18f', n, (await huella()) === bueno]; })(), [true, 1, true]);
await comprobar('8. con el Word ya al día, no hace nada', pasada(), 0);
await comprobar('9. con el Word cambiado por alguien, no lo toca y avisa en ámbar', (async () => {
  await poner('pruebas/apoyo/nota-aula-v1.docx', true); const antes = await huella(); const n = await pasada();
  return [n, (await huella()) === antes, await pagina.evaluate(() => /la has cambiado tú: no la he puesto al día/.test(document.body.innerText))];
})(), [0, true, true]);
await comprobar('10. la consola, sin errores', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
