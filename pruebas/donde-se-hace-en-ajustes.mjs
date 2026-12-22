/* Fila 1052 (docs/1052-DONDE-SE-HACE-DESDE-AJUSTES.md): «Dónde se hace» en la guía a toda la pantalla. Chromium real y copia de pruebas. */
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
const p = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1&aula=1');
await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 30000 });
const TIPO = 'DONDE SE HACE LISTA';
await p.waitForFunction((t) => App.E.listaAbiertos.some((a) => App.tipoDeAsunto(a) === t) && GuiasDelCentro.pasosDe(t).some((x) => x.listaDeTareas), TIPO, { timeout: 40000 });
const ASUNTO = await p.evaluate(async (t) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)[0].nombre;
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, t);
  return a;
}, TIPO);
const abrir = async () => { await p.evaluate((t) => { GuiasDelCentro.escribir(t, {}); }, TIPO); await p.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila'); };
const cerrada = () => p.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'), null, { timeout: 15000 });
const marcas = () => p.evaluate(() => [...document.querySelectorAll('#gsh-lista .gsh-fila')].map((f) => (f.querySelector('.gsh-marca-donde') || {}).textContent || ''));
const marcado = () => p.evaluate(() => (document.querySelector('#gsh-der [data-ap-tipo]:checked') || {}).dataset.apTipo);
const elegir = (n) => p.locator('#gsh-lista .gsh-fila').nth(n).click();
const abrirDe = () => p.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((x) => x.listaDeTareas)[0].guion.map((g) => g.abrir || null), TIPO);
await p.evaluate(async (t) => { await GuiasDelCentro.cambiarPasos(t, (l) => { l.filter((x) => x.listaDeTareas)[0].guion.push({ id: 'dh-n', texto: 'Tarea sin sitio' }, { id: 'dh-r', texto: 'Un rótulo', rotulo: true }); }, { sinLlevar: true }); }, TIPO);

await abrir();
const total = await p.locator('#gsh-lista .gsh-fila').count();
const N = total - 2;   /* la «Tarea sin sitio» */
await comprobar('la lista marca las que dicen dónde', marcas().then((m) => m.slice(0, 3)), ['Séneca', 'Página de internet', 'Séneca']);
await elegir(N);
await comprobar('«Dónde se hace» a la vista, en «Ninguno»', Promise.all([marcado(), p.locator('#gsh-der .gsh-donde .etiqueta').textContent()]), ['', 'Dónde se hace']);
await p.check('#gsh-der [data-ap-tipo="seneca"]');
await p.fill('#gsh-der .ap-ruta', 'Alumnado › Matrícula');
await p.press('#gsh-der .ap-ruta', 'Tab');
await comprobar('marca «Séneca» y «Deshacer: cambiar dónde se hace»', Promise.all([marcas().then((m) => m[N]), p.locator('#gsh-deshacer .gd-boton').textContent()]), ['Séneca', 'Deshacer: cambiar dónde se hace «Tarea sin sitio»']);
await p.check('#gsh-der [data-ap-tipo="web"]');
await comprobar('cambia a página', Promise.all([marcas().then((m) => m[N]), p.locator('#gsh-der .ap-url').count()]), ['Página de internet', 1]);
await p.fill('#gsh-der .ap-url', 'ejemplo sin http');
await p.press('#gsh-der .ap-url', 'Tab');
await comprobar('la dirección mala avisa', p.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje.ambar')].some((m) => m.textContent.indexOf('La dirección tiene que empezar por http') !== -1)), true);
await p.click('#gsh-deshacer .gd-boton');
await elegir(N);
await comprobar('«Deshacer» vuelve a la ruta de Séneca', Promise.all([marcado(), p.inputValue('#gsh-der .ap-ruta')]), ['seneca', 'Alumnado › Matrícula']);
await p.click('#gsh-cancelar'); await cerrada();
await comprobar('«Cancelar» lo descarta', abrirDe().then((l) => l[N]), null);
await abrir();
await elegir(total - 1);
await comprobar('un rótulo no lleva «Dónde se hace»', p.locator('#gsh-der .gsh-donde').count(), 0);
await elegir(N);
await p.check('#gsh-der [data-ap-tipo="seneca"]');
await p.fill('#gsh-der .ap-ruta', 'Alumnado › Matrícula');
await p.click('#gsh-guardar'); await cerrada();   /* con el cursor aún en la casilla */
await p.waitForFunction(([t, n]) => GuiasDelCentro.pasosDe(t).filter((x) => x.listaDeTareas)[0].guion[n].abrir, [TIPO, N], { timeout: 15000 });
await comprobar('«Guardar» no pierde lo escrito', abrirDe().then((l) => l[N]), { tipo: 'seneca', ruta: ['Alumnado', 'Matrícula'] });
await p.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
await p.locator('#inicio-tabla-cuerpo tr[data-asunto="' + ASUNTO + '"] .nombre-pulsable').first().click();
await p.waitForSelector('#ficha-guia .ash', { timeout: 15000 });
await comprobar('el asunto ya abierto tiene 3 «Abrir en Séneca»', p.waitForTimeout(800).then(() => p.locator('#ficha-guia .ap-boton', { hasText: 'Abrir en Séneca' }).count()), 3);
await p.setViewportSize({ width: 1100, height: 900 });
await abrir(); await elegir(N);
await comprobar('a 1100 px la casilla cabe en su columna', p.evaluate(() => {
  const d = document.getElementById('gsh-der').getBoundingClientRect(), r = document.querySelector('#gsh-der .ap-ruta').getBoundingClientRect();
  return r.right <= d.right + 1 && r.width > 100;
}), true);
await p.click('#gsh-cancelar'); await cerrada();
await comprobar('sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
process.exit(fallos ? 1 : 0);
