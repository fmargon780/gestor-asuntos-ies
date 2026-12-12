/* Prueba de la fila 925 de docs/COLA.md (docs/925-EL-MAPA-DE-LA-GUIA.md): el mapa de la guía. Con «Guía» encendida, a la derecha de la
   lista y en el sitio de los cinco bloques (que vuelven al apagarla), sale «Mapa de la guía de <TIPO>»: una columna de «Siempre», un
   recuadro con una columna por valor donde hay «Solo si», cajas con frase y resumen (borde continuo con acción, de rayas sin ella),
   resaltadas/en gris/en amarillo/en verde según el asunto, que se redibuja con cada cambio y que al pulsar una caja marca su tarea en
   la lista. Con Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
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
const { A, B, CON_HITOS } = await pagina.evaluate(async (t) => {
  const lista = [], otros = [];
  for (const a of App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)) (AsuntoSinHitos.es(await Hitos.hitosDe(a.nombre)) ? lista : otros).push(a.nombre);
  return { A: lista[0], B: lista[1], CON_HITOS: otros[0] };
}, TIPO);
console.log('   (asuntos ' + A + ' y ' + B + ')');

const CLASE = await pagina.evaluate((k) => SoloSi.valoresDe(App.E.listaAbiertos.filter((x) => x.nombre === k)[0]).campos['Clase del tercero'], A);
/* La guía de la prueba: siete tareas; tres de «Por qué vía» seguidas (una columna, dos columnas contiguas, dos columnas contiguas), una con dos datos. */
await pagina.evaluate(async ([t, clase]) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => {
    const p = pasos.filter((x) => x.listaDeTareas)[0];
    p.guion = [
      { id: 'gx-1', texto: 'Recibir la petición', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' } },
      { id: 'gx-2', texto: 'Anotar la clase del tercero', soloSi: { campo: 'Clase del tercero', valores: [clase] } },
      { id: 'gx-3', texto: 'Llamar a la familia', soloSi: { campo: 'Por qué vía', valores: ['Teléfono'] } },
      { id: 'gx-4', texto: 'Avisar si no contesta', soloSi: { campo: 'Por qué vía', valores: ['Teléfono', 'Correo electrónico'] } },
      { id: 'gx-5', texto: 'Responder por escrito', soloSi: { campo: 'Por qué vía', valores: ['Correo electrónico', 'iPasen / Séneca'] } },
      { id: 'gx-6', texto: 'Atender en persona', soloSi: { campo: 'Por qué vía', valores: ['En persona'], ademas: [{ campo: 'Clase del tercero', valores: [clase] }] } },
      { id: 'gx-7', texto: 'Archivar' }
    ];
  }, { sinLlevar: true });
}, [TIPO, CLASE]);
await pagina.evaluate(async ([ks, t]) => { for (const c of ks) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); } }, [[A, B], TIPO]);
async function ponerVia(clave, via) { await pagina.evaluate(async ([k, v]) => { await App.anotar(k, { via: v, viaDato: '' }); HitosPanel.programarRepintado(); }, [clave, via]); }
await ponerVia(A, 'PRESENCIAL');

const interruptor = () => pagina.locator('#ficha-guia .agi-sw');
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
async function abrirFicha(clave, conLista = true) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  if (conLista) await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(conLista ? 400 : 1200);
}
const frases = () => pagina.locator('#agi-mapa .gmd-caja').evaluateAll((l) => l.map((c) => c.firstChild.textContent.replace('✓ ', '')));
const estados = () => pagina.locator('#agi-mapa .gmd-caja').evaluateAll((l) => l.map((c) => ['si', 'no', 'duda', 'he'].filter((e) => c.classList.contains(e)).join('+')));
const FRASES = ['Recibir la petición', 'Anotar la clase del tercero', 'Llamar a la familia', 'Avisar si no contesta', 'Responder por escrito', 'Atender en persona', 'Archivar'];

await abrirFicha(A);
console.log('--- apagada ---');
await comprobar('1. con «Guía» apagada no hay mapa y los cinco bloques están', pagina.evaluate(() => [!!document.getElementById('agi-mapa'), getComputedStyle(document.getElementById('ficha-plegables')).display !== 'none']), [false, true]);

console.log('--- encendida ---');
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on') && document.getElementById('agi-mapa'));
await comprobar('2. sale el mapa, con su título y su línea, y los bloques se esconden', pagina.evaluate(() => [document.querySelector('#agi-mapa .gmd-titulo').textContent, document.querySelector('#agi-mapa .gmd-nota').textContent, getComputedStyle(document.getElementById('ficha-plegables')).display]),
  ['Mapa de la guía de ' + TIPO, 'Se dibuja solo con lo que hay a la izquierda. Pulsa una caja para ir a su tarea.', 'none']);
await comprobar('2. está a la derecha de la lista', pagina.evaluate(() => document.getElementById('agi-mapa').getBoundingClientRect().left > document.getElementById('ficha-guia').getBoundingClientRect().right - 5), true);
await comprobar('3. una caja por tarea de la guía, en su orden', frases(), FRASES);
const CLASES = await pagina.evaluate((t) => SoloSi.clasesDelTipo(t), TIPO);
await comprobar('3. cada dato abre un recuadro con el nombre del dato y una columna por valor', pagina.evaluate(() => { const r = [...document.querySelectorAll('#agi-mapa .gmd-rama')]; return [r.map((q) => q.querySelector('.gmd-dato').textContent), r.map((q) => [...q.querySelectorAll('.gmd-valor')].map((v) => v.textContent))]; }),
  [['Clase del tercero', 'Por qué vía'], [CLASES, ['Teléfono', 'Correo electrónico', 'iPasen / Séneca', 'En persona']]]);
await comprobar('3. «Por qué vía»: una columna, dos contiguas, otras dos contiguas debajo; la de dos datos, en la columna del primero', pagina.evaluate(() => [...document.querySelectorAll('#agi-mapa .gmd-rama')[1].querySelectorAll('.gmd-caja')].map((c) => c.style.gridColumn.replace(/ /g, '') + '@' + c.style.gridRow)),
  ['1/2@3', '1/3@4', '2/4@5', '4/5@3']);
await comprobar('3. la de dos datos escribe la segunda condición dentro de su caja', pagina.locator('#agi-mapa .gmd-caja', { hasText: 'Atender en persona' }).locator('.gmd-ademas').innerText(), 'y además Clase del tercero: ' + CLASE);
await comprobar('3. cada caja lleva su resumen: la acción o «solo texto»', pagina.locator('#agi-mapa .gmd-caja').evaluateAll((l) => l.slice(0, 2).map((c) => c.querySelector('small').textContent)), ['Llamar · Quien lo pide', 'solo texto']);
await comprobar('3. borde continuo con acción y de rayas sin ella', pagina.locator('#agi-mapa .gmd-caja').evaluateAll((l) => l.map((c) => c.classList.contains('con-ayuda'))), [true, false, false, false, false, false, false]);
await comprobar('3. la leyenda está debajo', pagina.locator('#agi-mapa .gmd-ley').innerText(), 'Borde continuo: tarea con acción. Borde de rayas: solo texto, se marca a mano. Resaltada: le toca a este asunto. En gris: no le toca. En amarillo: depende de un dato sin rellenar. En verde: hecha.');
await comprobar('4. en este asunto (vía «En persona»): le tocan las suyas y las de otros casos, en gris', estados(), ['si', 'si', 'no', 'no', 'no', 'si', 'si']);

console.log('--- pulsar una caja ---');
await pagina.locator('#agi-mapa .gmd-caja', { hasText: 'Archivar' }).click();
await comprobar('5. pulsar una caja marca su tarea en la lista y la caja', pagina.evaluate(() => [[...document.querySelectorAll('#ficha-guia .ash-tarea.agi-elegida .agi-frase')].map((f) => f.value), [...document.querySelectorAll('#agi-mapa .gmd-caja.sel')].map((c) => c.firstChild.textContent)]), [['Archivar'], ['Archivar']]);
await pagina.locator('#agi-mapa .gmd-caja', { hasText: 'Llamar a la familia' }).click();
await comprobar('5. una tarea gris también se marca', pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea.agi-elegida .agi-frase')].map((f) => f.value)), ['Llamar a la familia']);

console.log('--- el mapa sigue a la guía ---');
await pagina.locator('#ficha-guia .agi-frase[value="Archivar"]').fill('Archivar la petición');
await pagina.locator('#ficha-guia .agi-frase[value="Archivar"]').press('Tab').catch(() => {});
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.some((g) => g.texto === 'Archivar la petición'), TIPO);
await esperar(() => [...document.querySelectorAll('#agi-mapa .gmd-caja')].some((c) => c.firstChild.textContent === 'Archivar la petición'));
await comprobar('6. cambiar una frase cambia el mapa', frases().then((l) => l[6]), 'Archivar la petición');
await pagina.locator('.ash-tarea', { has: pagina.locator('.agi-frase[value="Archivar la petición"]') }).locator('.agi-subir').click();
await esperar(() => [...document.querySelectorAll('#agi-mapa .gmd-caja')].map((c) => c.firstChild.textContent).indexOf('Archivar la petición') === 5);
await comprobar('6. cambiar el orden cambia el mapa', frases().then((l) => l.slice(4)), ['Responder por escrito', 'Archivar la petición', 'Atender en persona']);
await pagina.locator('.ash-tarea', { has: pagina.locator('.agi-frase[value="Archivar la petición"]') }).locator('.agi-bajar').click();
await esperar(() => [...document.querySelectorAll('#agi-mapa .gmd-caja')].map((c) => c.firstChild.textContent).indexOf('Archivar la petición') === 6);
await pagina.locator('#ficha-guia .agi-frase[value="Archivar la petición"]').fill('Archivar');
await pagina.locator('#ficha-guia .agi-frase[value="Archivar la petición"]').press('Tab').catch(() => {});
await esperar(() => [...document.querySelectorAll('#agi-mapa .gmd-caja')].some((c) => c.firstChild.textContent === 'Archivar'));
await comprobar('6. (queda como estaba)', frases(), FRASES);

console.log('--- hecha ---');
await pagina.locator('.ash-tarea', { has: pagina.locator('.agi-frase[value="Anotar la clase del tercero"]') }).locator('.ash-casilla').check();
await esperar(() => document.querySelector('#agi-mapa .gmd-caja.he'));
await comprobar('7. una tarea hecha sale en verde y con «✓»', pagina.evaluate(() => [...document.querySelectorAll('#agi-mapa .gmd-caja.he')].map((c) => c.firstChild.textContent)), ['✓ Anotar la clase del tercero']);

console.log('--- «solo aquí» y dato sin rellenar ---');
await interruptor().click();
await esperar(() => !document.getElementById('agi-mapa'));
await comprobar('8. al apagar «Guía», el mapa se va y vuelven los cinco bloques', pagina.evaluate(() => [!!document.getElementById('agi-mapa'), getComputedStyle(document.getElementById('ficha-plegables')).display !== 'none']), [false, true]);
await pagina.locator('#ficha-guia .ash-anadir-texto').fill('Solo para este asunto');
await pagina.locator('#ficha-guia .ash-anadir-boton').click();
await esperar(() => [...document.querySelectorAll('#ficha-guia .ash-texto-tarea')].some((x) => x.textContent === 'Solo para este asunto'));
await interruptor().click();
await esperar(() => document.getElementById('agi-mapa'));
await comprobar('8. una tarea «solo aquí» no sale en el mapa', frases(), FRASES);
await abrirFicha(B);
await interruptor().click();
await esperar(() => document.getElementById('agi-mapa'));
await comprobar('9. sin la vía rellenada, las tareas que dependen de ella salen en amarillo', estados(), ['si', 'si', 'duda', 'duda', 'duda', 'duda', 'si']);

console.log('--- pantalla estrecha ---');
await pagina.setViewportSize({ width: 900, height: 1100 });
await pagina.waitForTimeout(400);
await comprobar('10. en una ventana estrecha el mapa baja debajo de la lista', pagina.evaluate(() => document.getElementById('agi-mapa').getBoundingClientRect().top >= document.getElementById('ficha-guia').getBoundingClientRect().bottom - 5), true);
await pagina.setViewportSize({ width: 1500, height: 1100 });

console.log('--- lo demás sigue como antes ---');
await abrirFicha(CON_HITOS, false);
await comprobar('11. un asunto con hitos no lleva mapa ni interruptor', pagina.evaluate(() => [!!document.getElementById('agi-mapa'), document.querySelectorAll('.agi-sw').length, getComputedStyle(document.getElementById('ficha-plegables')).display !== 'none']), [false, 0, true]);

console.log('--- los dos casos del certificado (demostración) ---');
const CERT = await pagina.evaluate(() => (App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === 'CERT. MATRICULA CASOS')[0] || {}).nombre || '');
await comprobar('12. la demostración trae «CERT. MATRICULA CASOS»', !!CERT, true);
if (CERT) {
  await abrirFicha(CERT);
  await interruptor().click();
  await esperar(() => document.getElementById('agi-mapa'));
  await comprobar('12. siete cajas; «Clase de certificado» con sus dos columnas', pagina.evaluate(() => [document.querySelectorAll('#agi-mapa .gmd-caja').length, [...document.querySelectorAll('#agi-mapa .gmd-valor')].map((v) => v.textContent), document.querySelector('#agi-mapa .gmd-dato').textContent]), [7, ['Normal', 'Con horario'], 'Clase de certificado']);
  await comprobar('12. con «Normal» le tocan cinco y dos van en gris', estados(), ['si', 'si', 'si', 'no', 'no', 'si', 'si']);
}

await comprobar('sin errores de consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' comprobación(es) fallan.'); process.exit(1); }
console.log('\nTodas las comprobaciones del mapa de la guía pasan.');
