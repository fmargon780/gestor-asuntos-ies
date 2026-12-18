/* Prueba de la fila 1018 de docs/COLA.md (docs/1018-LLEVAR-LA-GUIA-A-LOS-ASUNTOS-ABIERTOS.md): el botón «Llevar la guía a los demás
   asuntos abiertos». Con tres asuntos del mismo tipo (lista de tareas) y uno de otro tipo: la guía cambia sin llevarse; el botón
   pone al día solo lo sin hacer de los otros; lo hecho, lo «solo aquí», lo borrado a mano, el de otro tipo y el que no está
   abierto no cambian; una segunda pulsación no cambia nada. Con Chromium real y los datos inventados (?demo=1&auto=1&aula=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1100 } });
const errores = [];
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  if (JSON.stringify(real) !== JSON.stringify(esperado)) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 3 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const { A, B, C, OTRO } = await pagina.evaluate(async (t) => {
  const lista = [], otros = [];
  for (const a of App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)) (AsuntoSinHitos.es(await Hitos.hitosDe(a.nombre)) ? lista : otros).push(a.nombre);
  const c = lista[2] || otros[0];
  if (!lista[2]) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); }
  const otro = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) !== t)[0];
  return { A: lista[0], B: lista[1], C: c, OTRO: otro && otro.nombre };
}, TIPO);
console.log('   (asuntos ' + A + ', ' + B + ', ' + C + ' y, de otro tipo, ' + OTRO + ')');

const hito = (k) => pagina.evaluate(async (c) => JSON.parse(JSON.stringify(AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)) || null)), k);
const textos = async (k) => ((await hito(k)).guionPropio || []).map((x) => x.texto);
const guia = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => g.texto), TIPO);
async function abrirFicha(clave) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(400);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });

/* Preparación: B y C abiertos una vez (reciben lo que les toque) y apuntados. B: una tarea hecha, una «solo aquí» y una de la guía
   borrada a mano. C se deja como está. Un asunto de otro tipo se apunta tal cual. */
await abrirFicha(B); await abrirFicha(C); await abrirFicha(A);
const ids = await pagina.evaluate(async ([b, t]) => {
  const g = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion;
  await Hitos.cambiar((d) => {
    const h = AsuntoSinHitos.hitoDe(d.porAsunto[b].hitos);
    const x0 = h.guionPropio.filter((x) => x.origenGuia === g[0].id)[0];
    h.guionHecho = h.guionHecho || {}; h.guionHecho[x0.id] = { hecho: true };
    h.guionPropio.push({ id: 'solo-aqui-b', texto: 'Algo solo de B', propio: true });
    return d;
  });
  return { hecha: g[0].id, borrada: g[g.length - 1].id };
}, [B, TIPO]);
await pagina.evaluate(async ([b, idGuia]) => {
  const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(b));
  const x = h.guionPropio.filter((y) => y.origenGuia === idGuia)[0];
  await Hitos.borrarGuionPropio(b, h.id, x.id);
}, [B, ids.borrada]);
const antesB = await hito(B), antesC = await hito(C), antesA = await hito(A);
const antesOtro = OTRO ? await pagina.evaluate(async (k) => JSON.stringify(await Hitos.hitosDe(k)), OTRO) : null;

console.log('--- la guía cambia sin llevarse ---');
const nuevaFrase = 'Frase cambiada en la guía';
await pagina.evaluate(async (t) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => {
    const p = pasos.filter((x) => x.listaDeTareas)[0];
    p.guion[0].texto = 'Frase cambiada en la guía';
    p.guion[1].texto = 'Segunda frase cambiada';
    p.guion.push({ id: 'g-nueva-1018', texto: 'Tarea nueva de la guía' });
  }, { sinLlevar: true });
}, TIPO);
await comprobar('1. los demás asuntos siguen como estaban', [await textos(B), await textos(C)], [antesB.guionPropio.map((x) => x.texto), antesC.guionPropio.map((x) => x.texto)]);

console.log('--- el botón ---');
await abrirFicha(A);
await comprobar('2. con «Guía» apagada no sale el botón', pagina.locator('#ficha-guia .agi-llevar-btn').count(), 0);
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('2. con «Guía» encendida sale, con su texto, y activo', pagina.evaluate(() => { const b = document.querySelector('#ficha-guia .agi-llevar-btn'); return [b && b.textContent, b && b.disabled]; }), ['Llevar la guía a los demás asuntos abiertos', false]);

await pagina.locator('#ficha-guia .agi-llevar-btn').click();
await esperar(() => !document.getElementById('capa').classList.contains('oculto') && document.getElementById('cuadro-titulo').textContent === 'Llevar la guía');
await comprobar('3. la ventana dice cuántos asuntos se tocan y ofrece dos botones', pagina.evaluate(() => [document.getElementById('cuadro-cuerpo').innerText.indexOf('Hay 2 asuntos abiertos de ') === 0, document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').textContent]), [true, 'Llevar la guía', 'Ahora no']);
await pagina.click('#cuadro-cancelar');
await esperar(() => document.getElementById('capa').classList.contains('oculto'));
await comprobar('3. «Ahora no» no cambia nada', [await textos(B), await textos(C)], [antesB.guionPropio.map((x) => x.texto), antesC.guionPropio.map((x) => x.texto)]);

await pagina.locator('#ficha-guia .agi-llevar-btn').click();
await esperar(() => document.getElementById('cuadro-titulo').textContent === 'Llevar la guía' && !document.getElementById('capa').classList.contains('oculto'));
await pagina.click('#cuadro-aceptar');
await esperar(() => [...document.querySelectorAll('#mensajes .mensaje')].some((m) => /La guía ha llegado a 2 asuntos abiertos/.test(m.textContent)));
await comprobar('4. aviso verde con cuántos asuntos', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje')].filter((m) => /La guía ha llegado/.test(m.textContent))[0].textContent.trim()), 'La guía ha llegado a 2 asuntos abiertos.');

const guiaAhora = await guia();
const tB = await textos(B), tC = await textos(C);
await comprobar('5. C (sin nada hecho) tiene la guía entera, en su orden', tC.slice(0, guiaAhora.length), guiaAhora);
await comprobar('5. C tiene la tarea nueva de la guía', tC.indexOf('Tarea nueva de la guía') !== -1, true);
await comprobar('5. en B la tarea hecha no cambia de frase', tB.indexOf(antesB.guionPropio.filter((x) => x.origenGuia === ids.hecha)[0].texto) !== -1 && tB.indexOf(nuevaFrase) === -1, true);
await comprobar('5. en B la segunda tarea (sin hacer) sí cambia', tB.indexOf('Segunda frase cambiada') !== -1, true);
await comprobar('5. en B la «solo aquí» sigue', tB.indexOf('Algo solo de B') !== -1, true);
const quitadaTexto = antesC.guionPropio.filter((x) => x.origenGuia === ids.borrada)[0].texto;
await comprobar('5. en B la tarea borrada a mano no vuelve', tB.indexOf(quitadaTexto), -1);
await comprobar('5. el asunto desde el que se pulsa no cambia por el botón', (await textos(A)).slice(0, 1), [antesA.guionPropio[0].texto]);
if (OTRO) await comprobar('5. el asunto de otro tipo no cambia', pagina.evaluate(async (k) => JSON.stringify(await Hitos.hitosDe(k)), OTRO), antesOtro);

console.log('--- una segunda pulsación no cambia nada ---');
const antes2 = JSON.stringify([await hito(B), await hito(C)]);
await pagina.locator('#ficha-guia .agi-llevar-btn').click();
await esperar(() => document.getElementById('cuadro-titulo').textContent === 'Llevar la guía' && !document.getElementById('capa').classList.contains('oculto'));
await pagina.click('#cuadro-aceptar');
await esperar(() => [...document.querySelectorAll('#mensajes .mensaje')].some((m) => /No ha cambiado nada: en 2 ya estaba al día/.test(m.textContent)));
await comprobar('6. «ya estaba al día» y nada cambia', JSON.stringify([await hito(B), await hito(C)]) === antes2, true);

console.log('--- un asunto que ya no está abierto no cambia ---');
await pagina.evaluate(async (c) => { await Hitos.cambiar((d) => { const h = AsuntoSinHitos.hitoDe(d.porAsunto[c].hitos); h.guionPropio[0].texto = 'Texto de C antes'; return d; }); }, C);
await pagina.evaluate((c) => { App.E.listaAbiertos = App.E.listaAbiertos.filter((x) => x.nombre !== c); }, C);
await pagina.evaluate((a) => { const x = App.E.listaAbiertos.filter((y) => y.nombre === a)[0]; window.__llevado = AsuntoGuiaEncendida.llevarALosAbiertos(x).then(() => true); }, A);
await esperar(() => document.getElementById('cuadro-titulo').textContent === 'Llevar la guía' && !document.getElementById('capa').classList.contains('oculto'));
await comprobar('7. la ventana cuenta solo los abiertos (1)', pagina.evaluate(() => document.getElementById('cuadro-cuerpo').innerText.indexOf('Hay 1 asunto abierto de ') === 0), true);
await pagina.click('#cuadro-aceptar');
await pagina.evaluate(() => window.__llevado);
await comprobar('7. el asunto fuera de los abiertos queda como estaba', (await textos(C))[0], 'Texto de C antes');

await comprobar('sin errores de consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' comprobación(es) fallan.'); process.exit(1); }
console.log('\nTodas las comprobaciones de llevar la guía a los asuntos abiertos pasan.');
