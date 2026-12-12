/* Prueba de la fila 943 de docs/COLA.md (docs/943-COBRAR-CON-LISTA-DE-PRECIOS.md): la lista «Precios de lo que se cobra» de Ajustes (conceptos,
   historia de precios, «Nuevo precio», líneas usadas que no se tocan, «Ya no se cobra») y la acción «Cobrar» de una tarea de la guía
   (pregunta «¿Qué se cobra?», botón «Cobrado» con el precio vigente en la fecha, unidades × precio e importe a mano). Con Chromium real y los
   datos inventados de la copia de pruebas (?demo=1&auto=1&aula=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1500, height: 1200 } });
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
const TIPO = 'TRAMITE SIN PAPEL LISTA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 1 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas) && Precios.datos().conceptos.length >= 4, TIPO, { timeout: 30000 });
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const texto = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ').trim();

console.log('--- Ajustes: «Precios de lo que se cobra» ---');
await pagina.evaluate(() => { App.ir('ajustes'); });
await pagina.waitForSelector('#bloque-precios', { state: 'attached' });
await pagina.evaluate(() => App.irASeccionDeAjustes('#bloque-precios'));
await pagina.waitForTimeout(400);
await comprobar('1. el bloque «Precios de lo que se cobra» sale en «El centro»', pagina.evaluate(() => [!!document.getElementById('bloque-precios').closest('#ajustes-tab-centro'), document.querySelector('#bloque-precios .bloque-titulo').textContent]), [true, 'Precios de lo que se cobra']);
await pagina.locator('#precios-abrir').click();
await esperar(() => document.querySelector('.precios-cuadro'));
const lista = () => pagina.evaluate(() => [...document.querySelectorAll('.precios-concepto')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()));
await comprobar('1. la lista enseña cada concepto con su precio de hoy', lista(), ['Seguro escolar 1,20 €', 'Fotocopia 0,10 €', 'Carnet escolar 3,00 €', 'Cuota del año que viene sin precio']);
await pagina.locator('.precios-concepto', { hasText: 'Seguro escolar' }).click();
await comprobar('2. al pulsar un concepto se ve su historia, la más nueva primero', pagina.evaluate(() => [...document.querySelectorAll('.precios-linea > span')].map((x) => x.innerText.replace(/\s+/g, ' ').trim())), ['desde el 01-09-2026 · 1,20 €', 'desde el 01-09-2024 · 1,12 €']);
await pagina.locator('#pv-n-precio').fill('1,35');
await pagina.locator('#pv-n-desde').fill('2027-09-01');
await pagina.locator('#pv-n-ok').click();
await esperar(() => document.querySelectorAll('.precios-linea').length === 3);
await comprobar('2. «Nuevo precio» añade una línea sin borrar las anteriores', pagina.evaluate(() => [...document.querySelectorAll('.precios-linea > span')].map((x) => x.innerText.replace(/\s+/g, ' ').trim())), ['desde el 01-09-2027 · 1,35 €', 'desde el 01-09-2026 · 1,20 €', 'desde el 01-09-2024 · 1,12 €']);
await comprobar('2. el precio de hoy sigue siendo el vigente (no el futuro)', lista().then((l) => l[0]), 'Seguro escolar 1,20 €');

console.log('--- líneas usadas y no usadas ---');
await pagina.locator('.precios-concepto', { hasText: 'Carnet escolar' }).click();
await comprobar('3. una línea que ya usó un cobro no se puede cambiar ni borrar, y lo dice', pagina.evaluate(() => [document.querySelectorAll('.precios-linea .pv-cambiar').length, document.querySelectorAll('.precios-linea .pv-borrar').length, document.querySelector('.precios-usado').textContent]), [0, 0, 'Ya se ha cobrado con este precio; añade un precio nuevo con su fecha.']);
await pagina.locator('#pv-borrar-concepto').click();
await comprobar('3. un concepto ya cobrado no se borra', pagina.evaluate(() => Precios.datos().conceptos.some((c) => c.id === 'cn-demo-carnet')), true);
await pagina.locator('.precios-concepto', { hasText: 'Seguro escolar' }).click();
await pagina.locator('.precios-linea', { hasText: '1,35' }).locator('.pv-cambiar').click();
await pagina.locator('#pv-e-precio').fill('1,40');
await pagina.locator('.pv-e-ok').click();
await esperar(() => document.querySelector('.precios-linea') && /1,40 €/.test(document.querySelector('.precios-linea').innerText));
await comprobar('4. una línea sin usar se cambia', pagina.evaluate(() => Precios.datos().conceptos[0].precios.map((p) => p.precio)), [1.12, 1.2, 1.4]);
await pagina.locator('.precios-linea', { hasText: '1,40' }).locator('.pv-borrar').click();
await esperar(() => document.querySelectorAll('.precios-linea').length === 2);
await comprobar('4. y se borra', pagina.evaluate(() => Precios.datos().conceptos[0].precios.map((p) => p.precio)), [1.12, 1.2]);

console.log('--- «+ Nuevo concepto» y «Ya no se cobra» ---');
await pagina.locator('#pv-nuevo').click();
await esperar(() => document.querySelector('.precios-capa-nuevo'));
await pagina.locator('#pn-nombre').fill('Fotocopia en color');
await esperar(() => document.querySelector('#pn-aviso .ln-aviso'));
await comprobar('5. un nombre parecido avisa', texto(pagina.locator('#pn-aviso')), 'Ya hay algo parecido en esta lista: «Fotocopia»');
await pagina.locator('#pn-nombre').fill('Duplicado de carnet');
await pagina.locator('#pn-precio').fill('2,50');
await pagina.locator('#pn-ok').click();
await esperar(() => !document.querySelector('.precios-capa-nuevo'));
await comprobar('5. el concepto nuevo queda con su precio de hoy', lista().then((l) => l[l.length - 1]), 'Duplicado de carnet 2,50 €');
await pagina.locator('#pv-activar').click();
await esperar(() => /ya no se cobra/.test(document.querySelector('.precios-concepto.activo').innerText));
await comprobar('6. «Ya no se cobra» lo deja en la lista con su historia, pero ya no se ofrece al buscar', pagina.evaluate(() => [Precios.activos(Precios.datos()).some((c) => c.nombre === 'Duplicado de carnet'), !!Precios.dePalabras(Precios.datos(), 'Duplicado de carnet'), document.querySelectorAll('.precios-linea').length]), [false, false, 1]);
await pagina.locator('#pv-activar').click();
await esperar(() => !/ya no se cobra/.test(document.querySelector('.precios-concepto.activo').innerText));
await comprobar('6. «Volver a cobrar» lo vuelve a ofrecer', pagina.evaluate(() => !!Precios.dePalabras(Precios.datos(), 'Duplicado de carnet')), true);
await pagina.locator('#pv-cerrar').click();

console.log('--- la acción «Cobrar» en la guía ---');
const A = await pagina.evaluate(async (tipo) => {
  const a = App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === tipo)[0].nombre;
  await GuiasDelCentro.cambiarPasos(tipo, (pasos) => { const p = pasos.filter((x) => x.listaDeTareas)[0]; p.guion.push({ id: 'sd-y', texto: 'Una tarea nueva para cobrar', explicacion: '' }); }, { sinLlevar: true });
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; }); await Hitos.crearDesdeGuia(a, tipo);
  return a;
}, TIPO);
async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(700);
}
const fila = (n) => pagina.locator('#ficha-guia .ash-tarea').nth(n);
const ultima = async () => (await pagina.locator('#ficha-guia .ash-tarea').count()) - 1;
await abrirFicha(A);
await pagina.locator('#ficha-guia .agi-sw').click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
let n = await ultima();
await fila(n).locator('.ay-mas').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-pon]'));
await comprobar('7. en «Sin documento» sale Cobrar con su línea', pagina.evaluate(() => { const b = document.querySelector('#ficha-guia [data-ay-pon="cobrar"]'); return [b.querySelector('b').textContent, b.querySelector('small').textContent]; }), ['Cobrar', 'Propone el precio del concepto y apunta el cobro; se marca al pulsar «Cobrado».']);
await pagina.locator('#ficha-guia [data-ay-pon="cobrar"]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-panel [data-ay-concepto]'));
await comprobar('7. pregunta «¿Qué se cobra?» y la tarea dice «Falta: qué se cobra»', [await texto(pagina.locator('#ficha-guia .ay-pregunta-titulo')), await texto(fila(n).locator('.ay-falta'))], ['¿Qué se cobra?', 'Falta: qué se cobra']);
await comprobar('7. el buscador ofrece los conceptos que se cobran, escribiendo, y «Se elige en cada asunto»', pagina.evaluate(() => [[...document.querySelectorAll('#ficha-guia .ay-panel datalist option')].map((o) => o.value), document.querySelector('#ficha-guia .ay-panel [data-ay-q="concepto"]').value]), [['Seguro escolar', 'Fotocopia', 'Carnet escolar', 'Cuota del año que viene', 'Duplicado de carnet'], 'Se elige en cada asunto']);
await pagina.locator('#ficha-guia .ay-panel [data-ay-concepto]').fill('Seguro escolar');
await pagina.locator('#ficha-guia .ay-panel [data-ay-concepto]').press('Tab');
await esperar(() => { const r = document.querySelectorAll('#ficha-guia .ash-tarea'); const x = r[r.length - 1].querySelector('.ay-resumen'); return !!x && /Seguro escolar/.test(x.textContent); });
await comprobar('8. elegido el concepto, el resumen lo dice y la tarea ofrece «Cobrado»', [await texto(fila(n).locator('.ay-resumen')), await texto(fila(n).locator('.ay-boton'))], ['Cobrar · Seguro escolar', 'Cobrado']);
await comprobar('8. en la guía se guarda el concepto', pagina.evaluate((t) => { const a = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.slice(-1)[0].ayuda; return [a.tipo, a.concepto]; }, TIPO), ['cobrar', 'cn-demo-seguro']);
await pagina.locator('#ficha-guia .ay-panel [data-ay-concepto]').fill('Matrícula de oyente');
await pagina.locator('#ficha-guia .ay-panel [data-ay-concepto]').press('Tab');
await esperar(() => document.querySelector('.precios-capa-nuevo'));
await comprobar('8. un concepto que no existe se crea ahí mismo, con su nombre ya escrito', pagina.locator('#pn-nombre').inputValue(), 'Matrícula de oyente');
await pagina.locator('#pn-precio').fill('12');
await pagina.locator('#pn-ok').click();
await esperar(() => { const r = document.querySelectorAll('#ficha-guia .ash-tarea'); const x = r[r.length - 1].querySelector('.ay-resumen'); return !!x && /Matrícula de oyente/.test(x.textContent); });
await comprobar('8. y queda elegido, con su precio en la lista', pagina.evaluate(() => { const c = Precios.dePalabras(Precios.datos(), 'Matrícula de oyente'); return [c.precios.length, c.precios[0].precio]; }), [1, 12]);
await pagina.locator('#ficha-guia [data-ay-quitar]').click();
await esperar(() => document.querySelector('#ficha-guia .ay-mas'));

console.log('--- el asunto: «Cobrado» ---');
await abrirFicha(A);
const iFoto = await pagina.evaluate(() => [...document.querySelectorAll('#ficha-guia .ash-tarea .ash-texto-tarea')].findIndex((x) => x.textContent === 'Cobrar las fotocopias'));
const iCada = iFoto + 1;
await fila(iFoto).locator('.ay-boton').click();
await esperar(() => document.querySelector('.th-capa #cv-concepto'));
const val = (id) => pagina.locator('#' + id).inputValue();
await comprobar('9. «Cobrado» propone el concepto de la guía, el precio vigente, 1 unidad y el importe', [await val('cv-concepto'), await val('cv-precio'), await val('cv-unidades'), await val('th-importe')], ['Fotocopia', '0,10', '1', '0,10']);
await pagina.locator('#cv-unidades').fill('3');
await comprobar('9. unidades × precio da el importe', val('th-importe'), '0,30');
await pagina.locator('#th-importe').fill('0,25');
await pagina.locator('#cv-unidades').fill('4');
await comprobar('9. el importe se puede cambiar a mano y no se vuelve a pisar', val('th-importe'), '0,25');
await pagina.locator('#th-importe').fill('');
await pagina.locator('#th-fecha').fill('2025-01-10');
await esperar(() => document.querySelector('#cv-sin-precio') && !document.querySelector('#cv-sin-precio').hidden);
await comprobar('10. un concepto sin precio en esa fecha lo dice y deja el precio vacío', [await texto(pagina.locator('#cv-sin-precio')), await val('cv-precio')], ['Sin precio en esa fecha', '']);
await pagina.locator('#cv-concepto').fill('Seguro escolar');
await pagina.locator('#th-fecha').fill('2025-03-01');
await comprobar('10. con una fecha antigua propone el precio de entonces (1,12)', val('cv-precio'), '1,12');
await pagina.locator('#th-fecha').fill('2026-12-12');
await comprobar('10. y con otra posterior vuelve a proponer el nuevo (1,20)', val('cv-precio'), '1,20');
await pagina.locator('#cv-concepto').fill('Fotocopia');
await pagina.locator('#cv-unidades').fill('3');
await pagina.locator('#th-importe').fill('');
await pagina.locator('#cv-unidades').fill('3');
await pagina.locator('#th-forma').selectOption('Efectivo');
await pagina.locator('#th-nota').fill('Clase 1ºA');
await pagina.locator('#th-ok').click();
await esperar(() => !document.querySelector('.th-capa'));
await pagina.waitForTimeout(600);
const verde = (i) => fila(i).locator('.guion-hecha-linea').allInnerTexts().then((l) => l.map((t) => t.replace(/\s+/g, ' ').trim()));
await comprobar('11. la línea verde dice importe, forma, concepto y unidades × precio', (await verde(iFoto)).map((t) => /^✔ Cobrados 0,30 € en efectivo · Fotocopia, 3 × 0,10 € · \d+-[a-z]{3}-\d{4} · .+ · Clase 1ºA$/.test(t)), [true]);
await comprobar('11. el Registro lo apunta', pagina.evaluate(([c]) => RegistroAsunto.lineas(App.E.listaAbiertos.filter((x) => x.nombre === c)[0]).filter((l) => l.texto.indexOf('Cobrar las fotocopias') !== -1 && /Cobrados 0,30/.test(l.texto)).length, [A]), 1);
await comprobar('11. lo cobrado guarda concepto, unidades, precio e importe', pagina.evaluate(async (k) => { const h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(k)); const g = Hitos.guionDe(null, h).filter((x) => x.origenGuia === 'sd-d8')[0]; const c = g.hechoCon; return [c.concepto, c.unidades, c.precio, c.importe, c.forma, c.precioId]; }, A), ['Fotocopia', 3, 0.1, 0.3, 'Efectivo', 'pr-demo-fotocopia-1']);
await comprobar('11. esa línea de precio queda como usada', pagina.evaluate(() => Precios.concepto(Precios.datos(), 'cn-demo-fotocopia').precios[0].usado), true);
await pagina.evaluate(async () => { await PreciosGuardado.cambiar((d) => Precios.anadirPrecio(d, 'cn-demo-fotocopia', '0,50', '2026-12-01')); });
await abrirFicha(A);
await comprobar('12. cambiar el precio en la lista después no cambia lo ya cobrado', (await verde(iFoto)).map((t) => /Fotocopia, 3 × 0,10 €/.test(t)), [true]);

console.log('--- «Se elige en cada asunto» y guardar en blanco ---');
await fila(iCada).locator('.ay-boton').click();
await esperar(() => document.querySelector('.th-capa #cv-concepto'));
await comprobar('13. con «Se elige en cada asunto» el concepto sale vacío y se busca escribiendo', [await val('cv-concepto'), await pagina.evaluate(() => document.querySelectorAll('#cv-conceptos option').length > 3)], ['', true]);
await pagina.locator('#cv-concepto').fill('Carnet escolar');
await comprobar('13. elegido, propone su precio', val('cv-precio'), '3,00');
await pagina.locator('#cv-concepto').fill('');
await pagina.locator('#cv-precio').fill('');
await pagina.locator('#th-importe').fill('');
await pagina.locator('#th-ok').click();
await esperar(() => !document.querySelector('.th-capa'));
await pagina.waitForTimeout(500);
await comprobar('13. en blanco, la tarea queda hecha igualmente', (await verde(iCada)).map((t) => /^✔ Cobrado · \d+-[a-z]{3}-\d{4} · .+$/.test(t)), [true]);

console.log('--- lo de siempre ---');
await comprobar('14. sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' comprobaciones fallan.' : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
