/* Fila 1051 (docs/1051-LA-VENTANA-DE-PLANTILLA-NO-PIERDE-LO-ESCRITO.md): las ventanas de plantilla de documento y de correo
   no se cierran si falta un dato o falla el guardado. Chromium real y copia de pruebas. */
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
const p = await navegador.newPage({ viewport: { width: 1400, height: 900 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1&pdf=1');
await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 30000 });
await p.waitForFunction(() => window.Demo && !Demo.montando && window.Plantillas && Plantillas.enMemoria() && (Plantillas.enMemoria().documentos || []).length > 0, null, { timeout: 40000 });
await p.evaluate(() => {
  window.__avisos = [];
  const viejo = U.aviso;
  U.aviso = (t, c, a) => { window.__avisos.push(t); return viejo(t, c, a); };
});
const abierta = () => p.evaluate(() => !document.getElementById('capa').classList.contains('oculto'));
const ultimo = () => p.evaluate(() => window.__avisos[window.__avisos.length - 1]);
const foco = () => p.evaluate(() => document.activeElement && document.activeElement.id);
const cuantas = (lista, nombre) => p.evaluate(([l, n]) => Plantillas.enMemoria()[l].filter((x) => x.nombre === n).length, [lista, nombre]);
const pulsar = async () => { await p.click('#cuadro-aceptar'); await p.waitForTimeout(400); };
const cerrada = () => p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 15000 });
const romper = () => p.evaluate(() => { window.__guardar = Plantillas.guardar; Plantillas.guardar = async () => { throw new Error('disco lleno'); }; });
const arreglar = () => p.evaluate(() => { Plantillas.guardar = window.__guardar; });

console.log('--- plantilla de documento ---');
await p.evaluate(() => { PlantillasDocumento.abrirCuadroDePlantillaDoc(null, null, () => { window.__despues = (window.__despues || 0) + 1; }); });
await p.waitForSelector('#capa:not(.oculto) #pd-nombre');
await p.fill('#pd-nombre', 'Plantilla 1051');
await p.evaluate(() => { document.getElementById('pd-tipo').value = ''; });
await p.fill('#pd-tipo-doc', '');
await pulsar();
await comprobar('sigue abierta, con lo escrito, y el cursor en el primero que falta', Promise.all([abierta(), p.inputValue('#pd-nombre'), foco(), ultimo().then((t) => /^Faltan el tipo(, el fichero)? y el tipo de documento\.$/.test(t) || t)]), [true, 'Plantilla 1051', 'pd-tipo', true]);
const tipo = await p.evaluate(() => [...document.querySelectorAll('#pd-tipo option')].map((o) => o.value).filter(Boolean)[0]);
await p.selectOption('#pd-tipo', tipo);
const fichero = await p.evaluate(() => [...document.querySelectorAll('#pd-fichero option')].map((o) => o.value).filter(Boolean)[0]);
await p.selectOption('#pd-fichero', fichero);
await p.fill('#pd-tipo-doc', '');
await pulsar();
await comprobar('solo dice lo que falta', ultimo(), 'Falta el tipo de documento.');
await p.fill('#pd-tipo-doc', 'Certificado');
await romper();
await pulsar();
await comprobar('si falla el guardado sigue abierta, con el motivo', Promise.all([abierta(), p.inputValue('#pd-nombre'), ultimo().then((t) => /^No he podido guardarlo: /.test(t) || t)]), [true, 'Plantilla 1051', true]);
await arreglar();
await p.dblclick('#cuadro-aceptar');
await cerrada();
await comprobar('se guarda una sola vez y avisa a quien la abrió una vez', Promise.all([cuantas('documentos', 'Plantilla 1051'), p.evaluate(() => window.__despues)]), [1, 1]);
await comprobar('los botones quedan encendidos para el siguiente cuadro', p.evaluate(() => [document.getElementById('cuadro-aceptar').disabled, document.getElementById('cuadro-cancelar').disabled]), [false, false]);
await p.evaluate(() => { PlantillasDocumento.abrirCuadroDePlantillaDoc(Plantillas.enMemoria().documentos.find((x) => x.nombre === 'Plantilla 1051'), null); });
await p.waitForSelector('#capa:not(.oculto) #pd-nombre');
await p.fill('#pd-nombre', '');
await pulsar();
await comprobar('al cambiar, igual', Promise.all([abierta(), ultimo(), foco()]), [true, 'Falta el nombre.', 'pd-nombre']);
await p.click('#cuadro-cancelar');
await cerrada();
await comprobar('«Cancelar» no cambia nada', cuantas('documentos', 'Plantilla 1051'), 1);

console.log('--- plantilla de correo ---');
await p.evaluate(() => { PlantillasAjustes.abrirCuadroDePlantilla(null, { tipo: 'MATRICULA', categoria: 'ALUMNADO' }, () => { window.__correo = (window.__correo || 0) + 1; }); });
await p.waitForSelector('#capa:not(.oculto) #pl-nombre');
await p.fill('#pl-nombre', 'Correo 1051');
await pulsar();
await comprobar('sin texto sigue abierta y lo dice', Promise.all([abierta(), ultimo(), foco(), p.inputValue('#pl-nombre')]), [true, 'Falta el texto.', 'pl-texto', 'Correo 1051']);
await p.fill('#pl-texto', 'Hola');
await romper();
await pulsar();
await comprobar('si falla el guardado sigue abierta con lo escrito', Promise.all([abierta(), p.evaluate(() => document.getElementById('pl-texto').value.trim())]), [true, 'Hola']);
await arreglar();
await p.click('#cuadro-aceptar');
await cerrada();
await comprobar('se guarda una sola vez, avisa y la ventana vuelve a su tamaño', Promise.all([cuantas('lista', 'Correo 1051'), p.evaluate(() => window.__correo),
  p.evaluate(() => document.querySelector('#capa .cuadro').classList.contains('cuadro-pcp'))]), [1, 1, false]);
await p.evaluate(() => { PlantillasAjustes.abrirCuadroDePlantilla(null, null); });
await p.waitForSelector('#capa:not(.oculto) #pl-nombre');
await pulsar();
await p.click('#cuadro-cancelar');
await cerrada();
await comprobar('con «Cancelar» tras un aviso se cierra del todo', p.evaluate(() => document.querySelector('#capa .cuadro').classList.contains('cuadro-pcp')), false);

await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
process.exit(fallos ? 1 : 0);
