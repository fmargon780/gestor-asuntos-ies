/* Fila 1056 (docs/1056-PERSONAS-RELACIONADAS-AL-DIA.md): la persona que añade un documento sale en la ficha nada más guardarlo,
   con el bloque abierto o plegado. Chromium real, ?demo=1&auto=1&absentismo=1&pesado=1. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&absentismo=1&pesado=1';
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
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 60000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.AbsentismoProtocolos, null, { timeout: 120000 });

async function hasta(fn, arg, ms = 60000) {
  const inicio = Date.now();
  while (Date.now() - inicio < ms) { if (await pagina.evaluate(fn, arg)) return true; await pagina.waitForTimeout(150); }
  throw new Error('no se cumplió a tiempo: ' + String(fn).slice(0, 120));
}
await hasta(async () => {
  const a = App.E.listaAbiertos.find((x) => x.ficha && x.ficha.tipo === 'ALUMNADO ABSENTISTA');
  return !!a && (await Carpetas.ficheros(a.handle)).some((f) => /grande\.pdf$/.test(f.nombre)) && DocCampos.campos('PROTOCOLO ABSENTISMO').length === 1;
}, null, 120000);

const asunto = await pagina.evaluate(() => App.E.listaAbiertos.find((a) => a.ficha && a.ficha.tipo === 'ALUMNADO ABSENTISTA').nombre);
const relacionados = () => pagina.evaluate((n) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).map((r) => r.nombre.replace(/ \d+$/, '')).sort(), asunto);
const filas = () => pagina.evaluate(() => Array.from(document.querySelectorAll('.abs-prot')).map((li) => li.querySelector('.abs-prot-alumno').textContent + ' ' + (li.querySelector('.suave') || { textContent: '' }).textContent).sort());

async function nombrar(fichero) {
  await pagina.evaluate(([n, f]) => { const a = App.E.listaAbiertos.find((x) => x.nombre === n); Documentos.abrir(a, { ponerNombre: f }); }, [asunto, fichero]);
  await pagina.waitForSelector('#doc-guardar', { timeout: 60000 });
  await pagina.selectOption('#doc-tipo', 'PROTOCOLO ABSENTISMO');
  await pagina.waitForSelector('#doc-campos-tipo [data-doc-clase="persona"]', { timeout: 60000 });
}
async function elegir(texto) {
  await pagina.fill('#doc-campos-tipo [data-doc-clase="persona"]', texto);
  await pagina.click('#doc-campos-tipo .csg-lista li >> nth=0');
}
const sigueSinGuardar = () => pagina.evaluate(async (n) => (await Carpetas.ficheros(App.E.listaAbiertos.find((a) => a.nombre === n).handle)).some((f) => f.nombre === 'protocolo escaneado 1.pdf'), asunto);

await pagina.evaluate((n) => App.abrirFicha(App.E.listaAbiertos.find((a) => a.nombre === n), 'abierto'), asunto);
await pagina.waitForSelector('#ficha-relacionados', { state: 'attached', timeout: 30000 });
await pagina.evaluate(() => FichaTarjetas.abrir('relacionados'));
await hasta(() => !/Leyendo/.test(document.getElementById('ficha-relacionados').textContent));
const enPantalla = () => pagina.evaluate(() => Array.from(document.querySelectorAll('#ficha-relacionados .relacionado-fila, #ficha-relacionados .pg-tabla tbody tr')).map((f) => f.textContent.replace(/\s+/g, ' ')));
const tiene = (texto) => enPantalla().then((l) => l.filter((x) => x.indexOf(texto) !== -1).length);
const titulo = () => pagina.evaluate(() => document.querySelector('.ficha-cuenta[data-cuenta-tarjeta="relacionados"]').textContent.trim());
const abierto = () => pagina.evaluate(() => FichaTarjetas.estaAbierto('relacionados'));
async function guardar(fichero, alumno, cuantos) {
  await nombrar(fichero);
  await elegir(alumno);
  await pagina.click('#doc-guardar');
  await hasta(async ([n, k]) => (App.E.listaAbiertos.find((a) => a.nombre === n).ficha.relacionados || []).length === k, [asunto, cuantos]);
  await pagina.waitForSelector('#capa', { state: 'hidden' });
}

await guardar('protocolo escaneado 1.pdf', 'Castillo Pardo', 1);
await hasta(() => /Castillo Pardo/.test(document.getElementById('ficha-relacionados').textContent), null, 8000).catch(() => {});
await comprobar('con el bloque abierto, sale al guardar', Promise.all([tiene('Castillo Pardo'), abierto(), titulo()]), [1, true, '1']);

await pagina.evaluate(() => document.querySelector('.ficha-tarjeta[data-tarjeta="relacionados"] .ficha-titulo').click());
const plegado = await abierto();
await guardar('protocolo escaneado 2.pdf', 'Aguilar Ponce, Marina', 2);
await hasta(() => /Aguilar Ponce/.test(document.getElementById('ficha-relacionados').textContent), null, 8000).catch(() => {});
await comprobar('con el bloque plegado, sigue plegado y queda al día', Promise.all([tiene('Aguilar Ponce'), abierto(), titulo()]), [1, plegado, '2']);

console.log('--- un documento que no añade a nadie ---');
const antes = await pagina.evaluate(() => { window.__nodo = document.querySelector('#ficha-relacionados .relacionado-fila'); return !!window.__nodo; });
await guardar('protocolo escaneado grande.pdf', 'Castillo Pardo', 2);
await pagina.waitForTimeout(1500);
await comprobar('no repite a nadie', Promise.all([Promise.resolve(antes), tiene('Castillo Pardo'), tiene('Aguilar Ponce')]), [true, 1, 1]);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
