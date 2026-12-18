/* Fila 1015 (docs/1015-CARPETA-VIEJA-VACIA.md): `Carpetas.quitarSiVacia` y `CarpetaVieja`.
   Chromium real, con la copia de pruebas (?demo=1&auto=1) y carpetas de mentira hechas a mano.

   1. Una carpeta vacía se quita.
   2. Con solo ficheros y carpetas de sincronización dentro, se quita con ellos.
   3. Con un fichero de verdad (o una carpeta de verdad), no se toca y dice «tiene cosas»: `removeEntry` ni se llama.
   4. Si el disco la tiene ocupada, reintenta y, si al final puede, la quita; si no puede, dice «ocupada» sin lanzar.
   5. Una carpeta que ya no está cuenta como quitada.
   6. Los avisos: nada si se quitó; dos frases distintas si no. */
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
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 800 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.CarpetaVieja && Carpetas.quitarSiVacia, null, { timeout: 90000 });

/* Una carpeta de mentira dentro de una padre de la copia de pruebas; `ocupada` hace fallar el borrado esas veces. */
async function caso(dentro, ocupada) {
  return pagina.evaluate(async ([dentro, ocupada]) => {
    const raiz = await Carpetas.crear(App.E.archivo, 'PRUEBA-1015-' + Math.random().toString(36).slice(2));
    const vieja = await Carpetas.crear(raiz, 'Vieja');
    for (const d of dentro) {
      if (d.endsWith('/')) { const c = await Carpetas.crear(vieja, d.slice(0, -1)); await Carpetas.escribirTexto(c, 'dentro.txt', 'x'); }
      else await Carpetas.escribirTexto(vieja, d, 'x');
    }
    let llamadas = 0;
    const padre = {
      getDirectoryHandle: (n, o) => raiz.getDirectoryHandle(n, o),
      removeEntry: async (n, o) => {
        llamadas++;
        if (llamadas <= ocupada) { const e = new Error('ocupada'); e.name = 'NoModificationAllowedError'; throw e; }
        return raiz.removeEntry(n, o);
      }
    };
    const r = await Carpetas.quitarSiVacia(padre, 'Vieja', [0, 0, 0, 0]);
    const sigue = await Carpetas.existe(raiz, 'Vieja');
    return { quitada: r.quitada, motivo: r.motivo || null, llamadas, sigue };
  }, [dentro, ocupada]);
}

await comprobar('1. vacía: se quita', caso([], 0), { quitada: true, motivo: null, llamadas: 1, sigue: false });
await comprobar('2. solo sincronización dentro: se quita con ello', caso(['desktop.ini', '.tmp.driveupload', '~$lock'], 0), { quitada: true, motivo: null, llamadas: 1, sigue: false });
await comprobar('3a. un fichero de verdad: no se toca', caso(['nota.txt'], 0), { quitada: false, motivo: 'tiene cosas', llamadas: 0, sigue: true });
await comprobar('3b. una carpeta de verdad: no se toca', caso(['subcarpeta/'], 0), { quitada: false, motivo: 'tiene cosas', llamadas: 0, sigue: true });
await comprobar('3c. sincronización y un fichero de verdad: no se toca', caso(['desktop.ini', 'nota.txt'], 0), { quitada: false, motivo: 'tiene cosas', llamadas: 0, sigue: true });
await comprobar('4a. ocupada dos veces y a la tercera sale', caso([], 2), { quitada: true, motivo: null, llamadas: 3, sigue: false });
await comprobar('4b. ocupada siempre: lo dice, no lanza y lo ha intentado cinco veces', caso([], 99), { quitada: false, motivo: 'ocupada', llamadas: 5, sigue: true });
await comprobar('5. ya no estaba: cuenta como quitada', pagina.evaluate(async () => {
  const raiz = await Carpetas.crear(App.E.archivo, 'PRUEBA-1015-sin-vieja');
  return (await Carpetas.quitarSiVacia(raiz, 'NoExiste', [0])).quitada;
}), true);
await comprobar('6. los avisos', pagina.evaluate(() => [CarpetaVieja.texto({ nombre: 'X', quitada: true }), CarpetaVieja.texto(null),
  CarpetaVieja.texto({ nombre: 'X', quitada: false, motivo: 'tiene cosas' }), CarpetaVieja.texto({ nombre: 'X', quitada: false, motivo: 'ocupada' })]),
  ['', '', 'La carpeta «X» del ARCHIVO no se ha quitado porque aún tiene cosas dentro.', 'La carpeta «X» del ARCHIVO se ha quedado vacía y no he podido quitarla.']);

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
