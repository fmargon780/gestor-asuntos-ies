/* Prueba en navegador de verdad de la fila 336 (docs/AVISO-RECOGIDA-DE-CORREOS-PARADA.md): el aviso de
   que la recogida de correos está parada.

   1. Señal reciente (la demostración sin parámetro): ningún aviso.
   2. `latido=viejo`: aviso con fecha; pulsarlo abre el cuadro con los pasos y sus enlaces.
   3. `latido=ninguno`: aviso sin fecha.
   4. Un directivo, con `latido=viejo`, no ve el aviso.
   5. Cuando la señal vuelve a ser reciente, el aviso se quita sin recargar.
   6. La regla de la hora (59 minutos bien, 61 viejo) y la carpeta de la bandeja no la cuenta como correo.
   7. El script de Gmail escribe `latido.json` y lleva la versión de la fila 336. */
import { chromium } from 'playwright';
import fs from 'fs';

const BASE = (process.env.DIRECCION || 'http://localhost:8123/index.html');
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

async function abrir(parametros) {
  const contexto = await navegador.newContext({ viewport: { width: 1400, height: 900 } });
  const pagina = await contexto.newPage();
  await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor.inicio.plegados', '{\"avisos\":false,\"tablon\":false}'); } catch (e) {}");
  const errores = [];
  pagina.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errores.push(m.text()); });
  pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
  await pagina.goto(BASE + '?demo=1&auto=1' + parametros);
  await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 30000 });
  /* Espera a que la bandeja haya leído su carpeta, y mira la señal a la fuerza. */
  await pagina.waitForFunction(() => window.Bandeja && Bandeja.carpeta() && window.BandejaLatido, null, { timeout: 20000 });
  await pagina.waitForTimeout(500);
  return { contexto, pagina, errores };
}
const aviso = (p) => p.evaluate(async () => {
  await BandejaLatido.mirar(true);
  const t = document.querySelector('#avisos-linea [data-aviso="recogida-correos"]');
  return t ? t.textContent : null;
});

console.log('--- 1. señal reciente ---');
{
  const { contexto, pagina, errores } = await abrir('&latido=reciente');
  comprobar('1. sin aviso', await aviso(pagina), null);
  comprobar('1. sin errores', errores, []);
  await contexto.close();
}

console.log('--- 2 y 5. señal vieja ---');
{
  const { contexto, pagina, errores } = await abrir('&latido=viejo');
  const t = await aviso(pagina);
  comprobar('2. aviso con fecha', /^La recogida de correos está parada desde \d{2}-[a-z]{3}-\d{4} · \d{2}:\d{2}\. Los correos nuevos no llegan\.$/.test(t || ''), true);
  await pagina.click('#avisos-linea [data-aviso="recogida-correos"]');
  await pagina.waitForSelector('#capa:not(.oculto)');
  const cuadro = await pagina.evaluate(() => ({
    titulo: document.getElementById('cuadro-titulo').textContent,
    enlaces: Array.from(document.querySelectorAll('#cuadro-cuerpo a')).map((a) => a.href)
  }));
  comprobar('2. el cuadro lleva los dos enlaces que se abren (el del código se copia, fila 471)', cuadro.enlaces.filter((h) => h.indexOf('https:') === 0), [
    'https://script.google.com/home', 'https://script.google.com/home/trash']);
  comprobar('2. y el del código, para copiar', await pagina.locator('#cuadro-cuerpo [data-copiar-codigo]').count(), 1);
  /* 8 (fila 618): el primer paso es la carpeta, con su botón, y va antes que los del script. */
  const orden = await pagina.evaluate(() => {
    const li = Array.from(document.querySelectorAll('#cuadro-cuerpo ol > li'));
    return { primero: li[0] ? li[0].textContent : '', boton: !!(li[0] && li[0].querySelector('[data-cambiar-carpeta-correos]')), segundo: li[1] ? li[1].textContent : '' };
  });
  comprobar('8. el primer paso habla de la carpeta y lleva «Cambiar la carpeta»', /carpeta de correos de este ordenador/.test(orden.primero) && /Google Drive ha cambiado de sitio/.test(orden.primero) && /Cambiar la carpeta/.test(orden.primero) && orden.boton, true);
  comprobar('8. detrás van los pasos del script', /script\.google\.com/.test(orden.segundo), true);
  /* 8b: pulsar el botón llama a elegir carpeta; al señalar una con señal reciente el aviso se quita sin esperar. */
  await pagina.evaluate(() => {
    window.__llamadas = 0;
    const antes = Bandeja.carpeta();
    Bandeja.elegirCarpeta = async function () { window.__llamadas++; };
    window.__antes = antes;
  });
  await pagina.click('#cuadro-cuerpo [data-cambiar-carpeta-correos]');
  comprobar('8. el botón abre el elegidor de la carpeta', await pagina.evaluate(() => window.__llamadas), 1);
  await pagina.click('#cuadro-aceptar');
  /* 5. la señal vuelve */
  await pagina.evaluate(async () => {
    await Carpetas.guardarJson(Bandeja.carpeta(), 'latido.json', { hora: new Date().toISOString(), version: 'x', cuenta: 'x' });
  });
  comprobar('5. el aviso desaparece sin recargar', await aviso(pagina), null);
  const correos = await pagina.evaluate(async () => { await Bandeja.mirarDeNuevo(true); return Bandeja.correos().map((c) => c.fichero).sort(); });
  comprobar('6. latido.json no cuenta como correo', correos, ['demo-correo-1.json', 'demo-correo-2.json', 'demo-correo-3.json', 'demo-correo-4.json', 'demo-correo-5.json', 'demo-correo-6.json', 'demo-correo-7.json']);   /* fila 811: la demostración trae dos más; fila 869: otros dos (los de un asunto cerrado) */
  comprobar('2. sin errores', errores, []);
  await contexto.close();
}

console.log('--- 9. la carpeta señalada ya no existe ---');
{
  const { contexto, pagina, errores } = await abrir('&latido=viejo');
  await pagina.evaluate(() => {
    const c = Bandeja.carpeta();
    c.entries = function () { const e = new Error('no existe'); e.name = 'NotFoundError'; throw e; };
  });
  comprobar('9. sin el aviso de «no da señales» ni de «parada»', await aviso(pagina), null);
  await pagina.evaluate(async () => { await Bandeja.mirarDeNuevo(true); });
  const caja = await pagina.evaluate(() => {
    const c = document.getElementById('bandeja-correos');
    return { texto: c ? c.textContent : '', boton: c ? Array.from(c.querySelectorAll('button')).map((b) => b.textContent) : [] };
  });
  comprobar('9. Inicio dice que la carpeta ya no está, con «Cambiar la carpeta»', /La carpeta de correos ya no está donde estaba\. Señálala otra vez\./.test(caja.texto) && !/necesita permiso/.test(caja.texto) && JSON.stringify(caja.boton) === JSON.stringify(['Cambiar la carpeta']), true);
  comprobar('9. sin errores', errores, []);
  await contexto.close();
}

console.log('--- 3. sin fichero ---');
{
  const { contexto, pagina } = await abrir('&latido=ninguno');
  comprobar('3. aviso sin fecha', await aviso(pagina), 'La recogida de correos no da señales: puede estar parada o sin actualizar.');
  await contexto.close();
}

console.log('--- 4. un directivo ---');
{
  const { contexto, pagina } = await abrir('&latido=viejo&usuario=' + encodeURIComponent('Directora de prueba'));
  await pagina.waitForFunction(() => Perfil.esDirectivo(), null, { timeout: 30000 });   /* la demostración entra otra vez con ese nombre */
  comprobar('4. es directivo', await pagina.evaluate(() => Perfil.esDirectivo()), true);
  comprobar('4. sin aviso', await aviso(pagina), null);
  /* Sin forzar la mirada (como en la pantalla): al refrescar, el aviso de antes de entrar con ese nombre ya no está. */
  await pagina.evaluate(() => Gestor.alRefrescar.forEach((f) => { try { f(); } catch (e) {} }));
  await pagina.waitForTimeout(500);
  comprobar('4. y tras refrescar sigue sin aviso', await pagina.evaluate(() => !!document.querySelector('#avisos-linea [data-aviso="recogida-correos"]')), false);
  await contexto.close();
}

console.log('--- 6. la regla de la hora ---');
{
  const { contexto, pagina } = await abrir('&latido=reciente');
  const r = await pagina.evaluate(() => {
    const ahora = Date.now();
    const j = (min) => BandejaLatido._juzgar({ hora: new Date(ahora - min * 60000).toISOString() }, ahora).estado;
    return [j(59), j(61), BandejaLatido._juzgar(null, ahora).estado, BandejaLatido._juzgar({ hora: 'no es una hora' }, ahora).estado];
  });
  comprobar('6. 59 min bien, 61 viejo, sin fichero y roto: ninguno', r, ['reciente', 'viejo', 'ninguno', 'ninguno']);
  await contexto.close();
}

console.log('--- 7. el script de Gmail ---');
{
  const gs = fs.readFileSync(new URL('../apps-script/gestor-correos.gs', import.meta.url), 'utf8');
  comprobar('7. el script lleva su versión («VERSION_SCRIPT», con fecha y fila; no una fila fija: fila 584)', /var VERSION_SCRIPT = '[^']+ · fila \d+';/.test(gs), true);
  comprobar('7. escribe latido.json al final de recogerCorreos', /finally \{\s*escribirLatido\(carpeta\);/.test(gs) && /FICHERO_LATIDO = 'latido\.json'/.test(gs), true);
  comprobar('7. cada 10 minutos', /MINUTOS_ENTRE_LATIDOS = 10/.test(gs), true);
}

await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
