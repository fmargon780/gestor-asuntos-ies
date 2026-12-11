/* Prueba de la fila 922 de docs/COLA.md (docs/922-INTERRUPTOR-GUIA-EN-EL-ASUNTO.md): el interruptor «Guía» en el asunto de una
   lista de tareas. Apagado, el asunto es el de siempre; encendido, enseña la guía entera (las tareas de otros casos en gris) y lo
   que se escribe (frase, ↑, ↓, ✕, añadir) va a la guía del tipo y a este asunto, sin tocar los demás asuntos abiertos. Con
   Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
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
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) { /* sin almacenamiento */ }");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 3 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const { A, B, C } = await pagina.evaluate(async (t) => {
  const lista = [], otros = [];
  for (const a of App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)) (AsuntoSinHitos.es(await Hitos.hitosDe(a.nombre)) ? lista : otros).push(a.nombre);
  /* el tercero es el asunto con hitos de antes: pasa a ser una lista de tareas, como si hubiera nacido con la guía */
  const c = lista[2] || otros[0];
  if (!lista[2]) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); }
  return { A: lista[0], B: lista[1], C: c };
}, TIPO);
console.log('   (asuntos ' + A + ', ' + B + ' y ' + C + ')');

/* Una tarea de otro caso: solo si el tercero es de «Personal» (los asuntos de la prueba son de alumnado). */
await pagina.evaluate(async (t) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => { pasos.filter((p) => p.listaDeTareas)[0].guion.push({ id: 'gx-otro', texto: 'Avisar al personal', soloSi: { campo: 'Clase del tercero', valores: ['Personal'] } }); }, { sinLlevar: true });
}, TIPO);

const guiaTextos = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => g.texto), TIPO);
const propios = (k) => pagina.evaluate(async (c) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)); return (h.guionPropio || []).map((x) => x.texto); }, k);
const filas = () => pagina.locator('#ficha-guia .ash-tarea').evaluateAll((l) => l.map((x) => { const f = x.querySelector('.agi-frase'); return f ? f.value : x.querySelector('.ash-texto-tarea').textContent; }));
const interruptor = () => pagina.locator('#ficha-guia .agi-sw');
async function abrirFicha(clave) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(400);
}
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });

/* El otro asunto, abierto una vez antes (que reciba lo que tenga que recibir) y apuntado como está. */
await abrirFicha(B);
const antesDeB = await propios(B);
await abrirFicha(A);
const antesDeA = await propios(A);

console.log('--- apagado ---');
await comprobar('1. sale el interruptor «Guía», apagado', [await interruptor().count(), await interruptor().getAttribute('aria-checked')], [1, 'false']);
await comprobar('1. sale la línea de la guía apagada', pagina.locator('#ficha-guia .agi-nota').innerText(),
  'Guía apagada: ves solo las tareas de este asunto. Lo que añadas se queda en este asunto («solo aquí»).');
await comprobar('1. y el pie de «+ Añadir tarea»', pagina.locator('#ficha-guia .agi-pie').innerText(), 'Con la guía apagada, la tarea nueva es solo de este asunto.');
await comprobar('1. se ven las tareas que le tocan al asunto, sin la de otro caso', filas(), antesDeA.filter((t) => t !== 'Avisar al personal'));
await comprobar('1. apagado no hay flechas ni «✕» y la lista no es editable', pagina.evaluate(() => [document.querySelectorAll('#ficha-guia .agi-mandos').length, document.querySelectorAll('#ficha-guia .agi-frase').length]), [0, 0]);

console.log('--- encendido ---');
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
const guia = await guiaTextos();
await comprobar('2. sale la línea de la guía encendida con el nombre del tipo', pagina.locator('#ficha-guia .agi-nota').innerText(),
  'Guía encendida: ves la guía entera de ' + TIPO + ' y lo que escribas vale para este asunto y para los que nazcan después. Las tareas de otros casos salen en gris.');
await comprobar('2. el pie dice que la tarea nueva va a la guía y nace en «Siempre»', pagina.locator('#ficha-guia .agi-pie').innerText(), 'Con la guía encendida, la tarea nueva va a la guía y nace en «Siempre».');
await comprobar('2. la lista es la guía entera, en su orden', filas(), guia);
await comprobar('2. la tarea de otro caso sale en gris, sin casilla que se pueda marcar y con su motivo', pagina.evaluate(() => {
  const g = document.querySelectorAll('#ficha-guia .ash-tarea.agi-gris');
  return [g.length, g[0] && g[0].querySelector('.ash-casilla').disabled, g[0] && /Otro caso: Solo si el tercero es Personal/.test(g[0].innerText)];
}), [1, true, true]);
await comprobar('2. las demás tienen su casilla libre', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea:not(.agi-gris) .ash-casilla')].every((c) => !c.disabled)), true);
await comprobar('2. cada tarea lleva ↑, ↓ y ✕, y la primera no sube ni la última baja', pagina.evaluate(() => {
  const m = [...document.querySelectorAll('#ficha-guia .ash-tarea .agi-mandos')];
  return [m.length, m[0].querySelector('.agi-subir').disabled, m[m.length - 1].querySelector('.agi-bajar').disabled, m[1].querySelector('.agi-subir').disabled];
}), [guia.length, true, true, false]);
await comprobar('2. encender no cambia nada: ni la guía ni el asunto ni el otro asunto', [await guiaTextos(), await propios(A), await propios(B)], [guia, antesDeA, antesDeB]);

console.log('--- escribir con la guía encendida ---');
const nueva = guia[0] + ' (y se anota)';
await pagina.locator('#ficha-guia .agi-frase').first().fill(nueva);
await pagina.keyboard.press('Enter');
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[0].texto.indexOf('(y se anota)') !== -1, TIPO);
await comprobar('3. cambiar una frase la cambia en la guía', (await guiaTextos())[0], nueva);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return h.guionPropio.some((x) => x.texto.indexOf('(y se anota)') !== -1); }, A);
await comprobar('3. y en este asunto', (await propios(A))[0], nueva);
await comprobar('3. el otro asunto del tipo no ha cambiado', propios(B), antesDeB);

await pagina.locator('#ficha-guia .ash-tarea').nth(0).locator('.agi-bajar').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[1].texto.indexOf('(y se anota)') !== -1, TIPO);
await comprobar('4. ↓ baja la tarea en la guía', (await guiaTextos()).slice(0, 2), [guia[1], nueva]);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return h.guionPropio[1].texto.indexOf('(y se anota)') !== -1; }, A);
await comprobar('4. y en este asunto', (await propios(A)).slice(0, 2), [guia[1], nueva]);
await esperar(() => document.querySelector('#ficha-guia .agi-frase').value.indexOf('(y se anota)') === -1);
await comprobar('4. y en pantalla', (await filas()).slice(0, 2), [guia[1], nueva]);
await comprobar('4. el otro asunto sigue igual', propios(B), antesDeB);
await pagina.locator('#ficha-guia .ash-tarea').nth(1).locator('.agi-subir').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion[0].texto.indexOf('(y se anota)') !== -1, TIPO);
await comprobar('4. ↑ la sube otra vez', (await guiaTextos()).slice(0, 2), [nueva, guia[1]]);

await pagina.fill('#ficha-guia .ash-anadir-texto', 'Archivar el expediente');
await pagina.keyboard.press('Enter');
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.some((g) => g.texto === 'Archivar el expediente'), TIPO);
await comprobar('5. «+ Añadir tarea» la añade a la guía, al final y sin «Solo si»', pagina.evaluate((t) => { const g = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion; const u = g[g.length - 1]; return [u.texto, !u.soloSi]; }, TIPO), ['Archivar el expediente', true]);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return h.guionPropio.some((x) => x.texto === 'Archivar el expediente'); }, A);
await comprobar('5. llega a este asunto', (await propios(A)).indexOf('Archivar el expediente') !== -1, true);
await abrirFicha(B);
await comprobar('5. no llega al otro asunto abierto, ni al abrirlo de nuevo', propios(B), antesDeB);
await comprobar('5. y en el otro asunto no sale el interruptor encendido', interruptor().getAttribute('aria-checked'), 'false');
await abrirFicha(A);

console.log('--- las que nacen después ---');
const k3 = await pagina.evaluate(async ([c, t]) => {
  await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; });
  await Hitos.crearDesdeGuia(c, t);
  return (AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)).guionPropio || []).map((x) => x.texto);
}, [C, TIPO]);
await comprobar('6. un asunto que nace después trae la guía nueva', k3, await guiaTextos());

console.log('--- quitar y lo hecho ---');
await abrirFicha(A);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await pagina.locator('#ficha-guia .ash-tarea').filter({ has: pagina.locator('.agi-frase[value="Archivar el expediente"]') }).locator('.agi-quitar').click();
await esperar((t) => !GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.some((g) => g.texto === 'Archivar el expediente'), TIPO);
await comprobar('7. ✕ la quita de la guía', (await guiaTextos()).indexOf('Archivar el expediente'), -1);
await esperar(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); return !h.guionPropio.some((x) => x.texto === 'Archivar el expediente'); }, A);
await comprobar('7. y de este asunto', (await propios(A)).indexOf('Archivar el expediente'), -1);
await comprobar('7. el otro asunto sigue igual', propios(B), antesDeB);

const filaHecha = pagina.locator('#ficha-guia .ash-tarea:not(.agi-gris)').filter({ has: pagina.locator('.ash-casilla') }).first();   /* las de papel no llevan casilla */
const hecha = await filaHecha.locator('.agi-frase').inputValue();
await filaHecha.locator('.ash-casilla').check();
await esperar(() => document.querySelector('#ficha-guia .ash-tarea.hecha'));
await pagina.locator('#ficha-guia .ash-tarea.hecha .agi-frase').fill(hecha + ' otra vez');
await pagina.keyboard.press('Enter');
await esperar(([t, x]) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.some((g) => g.texto === x), [TIPO, hecha + ' otra vez']);
await comprobar('8. una tarea ya hecha cambia en la guía', (await guiaTextos()).indexOf(hecha + ' otra vez') !== -1, true);
await comprobar('8. y en el asunto conserva la frase con la que se hizo', [(await propios(A)).indexOf(hecha) !== -1, (await propios(A)).indexOf(hecha + ' otra vez')], [true, -1]);

console.log('--- apagado otra vez: «solo aquí» ---');
await interruptor().click();
await esperar(() => !document.querySelector('#ficha-guia .agi-sw.on'));
await pagina.fill('#ficha-guia .ash-anadir-texto', 'Algo solo de este asunto');
await pagina.keyboard.press('Enter');
await esperar(() => [...document.querySelectorAll('#ficha-guia .ash-tarea .ash-etq')].some((e) => e.textContent === 'solo aquí'));
await comprobar('9. apagado, «+ Añadir tarea» añade una tarea «solo aquí» que no está en la guía', [(await propios(A)).indexOf('Algo solo de este asunto') !== -1, (await guiaTextos()).indexOf('Algo solo de este asunto')], [true, -1]);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('9. encendido, sigue saliendo, con su marca y sin poder moverse', pagina.evaluate(() => {
  const t = [...document.querySelectorAll('#ficha-guia .ash-tarea')].filter((x) => x.innerText.indexOf('Algo solo de este asunto') !== -1)[0];
  return [!!t, !!t.querySelector('.ash-etq'), !!t.querySelector('.agi-mandos')];
}), [true, true, false]);

console.log('--- el interruptor se apaga al salir; sin permiso no sale ---');
await abrirFicha(B);
await abrirFicha(A);
await comprobar('10. al volver al asunto, la guía está apagada', interruptor().getAttribute('aria-checked'), 'false');
await comprobar('10. en «solo consultar» no sale el interruptor', pagina.evaluate((k) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0], antes = SoloConsulta.activo;
  SoloConsulta.activo = () => true;
  const sale = AsuntoGuiaEncendida.disponible(a, true);
  SoloConsulta.activo = antes;
  return [sale, AsuntoGuiaEncendida.disponible(a, true), AsuntoGuiaEncendida.disponible(a, false)];
}, A), [false, true, false]);

console.log('--- un tipo sin guía se abre con la guía encendida ---');
await pagina.evaluate(async (t) => { await GuiasDelCentro.cambiarPasos(t, (pasos) => { pasos.length = 0; }, { sinLlevar: true }); }, TIPO);
await comprobar('11. la guía del tipo está vacía', (await pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas).length ? AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(t)).length : 0, TIPO)), 0);
await abrirFicha(C);
await comprobar('11. se abre con «Guía» encendida', interruptor().getAttribute('aria-checked'), 'true');
for (const t of ['Pedir el informe', 'Hablar con la familia', 'Cerrar el parte']) {
  await pagina.fill('#ficha-guia .ash-anadir-texto', t);
  await pagina.keyboard.press('Enter');
  await esperar((n) => [...document.querySelectorAll('#ficha-guia .agi-frase')].some((f) => f.value === n), t);
}
await comprobar('11. las tres tareas escritas son la guía del tipo', guiaTextos(), ['Pedir el informe', 'Hablar con la familia', 'Cerrar el parte']);
await comprobar('11. y las del asunto', propios(C), ['Pedir el informe', 'Hablar con la familia', 'Cerrar el parte']);
const k4 = await pagina.evaluate(async ([c, t]) => {
  await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; });
  await Hitos.crearDesdeGuia(c, t);
  return (AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)).guionPropio || []).map((x) => x.texto);
}, [B, TIPO]);
await comprobar('11. otro asunto del tipo que nace después trae las tres', k4, ['Pedir el informe', 'Hablar con la familia', 'Cerrar el parte']);

await comprobar('sin errores de consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' comprobación(es) fallan.'); process.exit(1); }
console.log('\nTodas las comprobaciones de la guía encendida en el asunto pasan.');
