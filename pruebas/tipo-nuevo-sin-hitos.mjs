/* Prueba de la fila 960 (docs/960-TIPOS-NUEVOS-COMO-LISTA-DE-TAREAS.md): todo tipo que se crea nace con la casilla «Sin hitos: el asunto es una lista
   de tareas» marcada (por `App.crearTipo`, el camino de Ajustes, «+ Crear tipo nuevo», el tipo en una línea y la ficha); `sinHitos: false` a propósito
   lo deja con hitos; los tipos que ya existen no cambian. Copia de pruebas (demo), Chromium real. */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1&latido=hoy');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);

const antes = await p.evaluate(() => App.E.tipos.map((t) => [t.tipo, !!t.sinHitos]));
const r = await p.evaluate(async () => {
  const nuevo = await App.crearTipo({ nombre: 'TIPO DE PRUEBA 960', categoria: 'ALUMNADO' });
  const conHitos = await App.crearTipo({ nombre: 'TIPO DE PRUEBA 960 CON HITOS', categoria: 'ALUMNADO', sinHitos: false });
  const guardado = App.E.tipos.filter((t) => t.tipo === 'TIPO DE PRUEBA 960')[0];
  const casilla = (t) => App.construirInterruptorDeTipo(t, 'sinHitos', false, 'x', 'y').querySelector('input').checked;
  return { nuevo: !!nuevo.sinHitos, guardado: !!guardado.sinHitos, casillaNuevo: casilla(guardado), conHitos: !!conHitos.sinHitos,
    casillaConHitos: casilla(conHitos), sinHitosEnAsunto: AsuntoSinHitos.tipoSinHitos('TIPO DE PRUEBA 960'), sinHitosEnOtro: AsuntoSinHitos.tipoSinHitos('TIPO DE PRUEBA 960 CON HITOS') };
});
comprobar('1. un tipo nuevo nace con «Sin hitos», guardado y con la casilla marcada', [r.nuevo, r.guardado, r.casillaNuevo], [true, true, true]);
comprobar('2. el asunto que se cree con él saldrá como lista de tareas', r.sinHitosEnAsunto, true);
comprobar('3. con «sinHitos: false» a propósito, el tipo sigue con hitos', [r.conHitos, r.casillaConHitos, r.sinHitosEnOtro], [false, false, false]);
const despues = await p.evaluate(() => App.E.tipos.filter((t) => !/PRUEBA 960/.test(t.tipo)).map((t) => [t.tipo, !!t.sinHitos]));
comprobar('4. los tipos que ya existían no cambian', despues, antes);

comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallo(s)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
