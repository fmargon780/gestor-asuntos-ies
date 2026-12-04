/* Prueba de la fila 785 de docs/COLA.md (docs/785-DESPUES-SE-ESPERA-A.md): «Después se espera a» en la guía de un tipo «sin hitos».
   El editor de la guía (el desplegable y la marca ⏳), una tarea sin papel que queda esperando al marcar la casilla y se hace con
   «Ya ha llegado», un papel que enviamos que queda esperando al estar enviado, y el papel que tiene que llegar que espera cuando
   se hace la tarea de encima. Con Chromium real y los datos inventados (?demo=1&auto=1&aula=1). */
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
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVIVENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Rubio Vega/.test(x.nombre)), null, { timeout: 30000 });

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
const A = await pagina.evaluate(() => App.E.listaAbiertos.filter((x) => /Rubio Vega/.test(x.nombre))[0].nombre);

console.log('--- El editor de la guía ---');
await pagina.evaluate((t) => { window.__editor = GuiaSinHitos.editar(t, GuiasDelCentro.pasosDe(t), {}); }, TIPO);
await pagina.waitForSelector('#gsh-d-espera', { timeout: 8000 });
await comprobar('1. debajo de «Cuándo se hace» sale «Después se espera a», con «Nadie» primero y «+ Nuevo…» al final', pagina.evaluate(() => {
  const o = Array.from(document.querySelectorAll('#gsh-d-espera option')).map((x) => x.textContent);
  return [o[0], o.indexOf('Familia') > 0, o[o.length - 1], document.querySelector('label[for="gsh-d-espera"]').textContent];
}), ['Nadie', true, '+ Nuevo…', 'Después se espera a']);
await comprobar('2. la tarea de papel «Nota» no espera a nadie y la lista no lleva marca', pagina.evaluate(() => [document.getElementById('gsh-d-espera').value, document.querySelectorAll('#gsh-lista .gsh-marca-espera').length]), ['', 1]);
await pagina.selectOption('#gsh-d-espera', 'tercero');
await comprobar('3. al elegir a alguien, la tarea lleva su marca en la lista', pagina.evaluate(() => Array.from(document.querySelectorAll('#gsh-lista .gsh-marca-espera')).map((x) => x.textContent)), ['⏳ Tercero', '⏳ Familia']);
await pagina.click('#gsh-guardar');
await comprobar('4. al guardar, la tarea lleva «esperaA» y la vieja «esperaAlEnviar» ya no', pagina.evaluate(async () => { const p = (await window.__editor).filter((x) => x.listaDeTareas)[0]; return p.guion.map((g) => (g.esperaA || '-') + (g.esperaAlEnviar ? '!' : '')); }), ['tercero', 'tutor', '-']);

console.log('--- Los asuntos ---');
async function guia(cambios) {
  await pagina.evaluate(async ([t, c]) => {
    const pasos = GuiasDelCentro.pasosDe(t).map((p) => !p.listaDeTareas ? p : Object.assign({}, p, { guion: p.guion.map((g) => { const x = Object.assign({}, g); delete x.esperaAlEnviar; delete x.esperaA; if (c[g.id]) x.esperaA = c[g.id]; return x; }) }));
    await GuiasDelCentro.guardarPasos(t, Guias.normalizar(pasos), { sinLlevar: true });
  }, [TIPO, cambios]);
}
const tareas = () => pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0]; return Hitos.guionDe(null, h).map((g) => (g.hecho ? 'hecha' : g.espera ? 'espera:' + g.espera.quien + (g.espera.volver > U.hoyIso() ? '+' : '') : '-')); }, A);
async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash-tarea', { timeout: 10000 });
  await pagina.waitForTimeout(500);
}
await guia({ 'ac-seneca': 'tutor' });
await abrirFicha(A);
await comprobar('5. al principio, nada espera', tareas(), ['-', '-', '-']);
await pagina.locator('#ficha-guia .ash-tarea').nth(2).locator('.ash-casilla').check();
await pagina.waitForSelector('#ficha-guia .ash-tarea .ash-espera', { timeout: 8000 });
await comprobar('6. una tarea sin papel marcada no queda hecha: queda esperando a Familia, con su día por delante', tareas(), ['-', '-', 'espera:tutor+']);
await comprobar('7. la tarea dice «Esperando a Familia» y trae sus tres botones', pagina.evaluate(() => { const e = document.querySelector('#ficha-guia .ash-tarea:nth-child(3) .ash-espera'); return [e.textContent.replace(/\s+/g, ' ').trim().slice(0, 18), !!e.querySelector('.ash-espera-llegado'), !!e.querySelector('.ash-espera-dia'), !!e.querySelector('.ash-espera-dejar'), document.querySelector('#ficha-guia .ash-tarea:nth-child(3) .ash-casilla').checked]; }), ['Esperando a Famili', true, true, true, false]);
await pagina.locator('#ficha-guia .ash-tarea:nth-child(3) .ash-espera-llegado').click();
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea.hecha').length >= 1, null, { timeout: 8000 });
await comprobar('8. «Ya ha llegado» la deja hecha', tareas(), ['-', '-', 'hecha']);
await pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0]; await Hitos.deshacerGuion(k, h.id, Hitos.guionDe(null, h)[2].id); }, A);
await abrirFicha(A);
await pagina.locator('#ficha-guia .ash-tarea').nth(2).locator('.ash-casilla').check();
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-tarea.hecha').length >= 1, null, { timeout: 8000 });
await comprobar('9. si se vuelve a marcar una que ya esperó, queda hecha (no vuelve a esperar)', tareas(), ['-', '-', 'hecha']);

console.log('--- Un papel que enviamos y otro que tiene que llegar ---');
await guia({ 'ac-nota': 'tutor', 'ac-recibir': 'tercero' });
const unPaso = () => pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0], h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0], g = Hitos.guionDe(a, h)[0]; await TareaPapel.marcarAMano(a, h, g); await TareaPapel.sincronizar(a, h); }, A);
for (let i = 0; i < 3; i++) await unPaso();
await comprobar('10. con la nota a falta de «Enviado», nada espera todavía', tareas(), ['-', '-', 'hecha']);
await unPaso();
await comprobar('11. al quedar la nota enviada no queda hecha: espera a Familia; «Recibir…» sigue sin esperar (la de encima no está hecha)', tareas(), ['espera:tutor+', '-', 'hecha']);
await pagina.evaluate(async (k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0], h = (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0], id = Hitos.guionDe(a, h)[0].id; await Hitos._guionInterno.editarHito(k, h.id, (hito) => { delete hito.guionHecho[id].espera; }); await TareaPapel.sincronizar(a, (await Hitos.hitosDe(k)).filter((x) => x.listaDeTareas)[0]); }, A);
await comprobar('12. «Dejar de esperar» no la vuelve a poner: queda hecha, y entonces «Recibir…» espera a Tercero', tareas(), ['hecha', 'espera:tercero+', 'hecha']);
await comprobar('13. la consola, sin errores', errores, []);

await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
