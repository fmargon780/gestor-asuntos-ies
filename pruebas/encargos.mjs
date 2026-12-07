/* Prueba de la fila 901 de docs/COLA.md (docs/901-ENCARGOS-DE-CLAUDE.md): los encargos de Claude con un clic.
   Chromium real, copia de pruebas (?demo=1&auto=1, disco falso: nunca se tocan datos reales). Casos: Ajustes enseña «Preparado por Claude» con las guías
   propuestas y los encargos (Inicio no); la ventana de un encargo con «Todo lo que cambia»; «Hacerlo» con su confirmación en la misma ventana para cada
   clase (unir dos tipos, adjuntar otro tipo de documento, desactivar un tipo, poner un dato en un asunto); el que ya no casa, en rojo y sin dejar hacerlo;
   «Descartarlo» sin cambiar nada; y lo hecho no vuelve a salir. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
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
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.EncargosDeClaude && window.GuiasDelCentro && GuiasDelCentro.pasosDe('AUSENCIA JUSTIFICADA').length, null, { timeout: 30000 });

const capaCerrada = () => pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
const lineas = () => pagina.locator('#preparado-por-claude .preparado-linea .preparado-texto').allInnerTexts();
const irAAjustes = async () => { await pagina.click('.pestana[data-pantalla="ajustes"]'); await pagina.evaluate(() => App.pintarAjustes()); await pagina.waitForSelector('#preparado-por-claude:not(.oculto) .preparado-linea'); };
const abrir = async (titulo) => {
  await pagina.locator('#preparado-por-claude .preparado-linea', { hasText: titulo }).locator('button').click();
  await pagina.waitForSelector('#capa:not(.oculto) #ec-extras .gp-cambio');
};
const cambios = () => pagina.locator('#ec-extras .gp-cambio').allInnerTexts();
const hacerlo = async () => { await pagina.click('#ec-hacer'); await pagina.click('#ec-si'); await capaCerrada(); };

console.log('--- «Preparado por Claude» ---');
await comprobar('1. Inicio no enseña nada de esto', pagina.locator('#preparado-por-claude:not(.oculto)').count(), 0);
await irAAjustes();
const todas = await lineas();
await comprobar('1. Ajustes enseña los cinco encargos', todas.filter((t) => /Unir PEDIDO|Envío de la citación|Desactivar AVISO|proveedor de la compra|el de antes era otro/.test(t)).length, 5);
await comprobar('1. y las guías propuestas pendientes (reales e inventadas)', todas.filter((t) => t.indexOf('Guía propuesta para') === 0).length >= 4, true);

console.log('--- unir dos tipos ---');
await abrir('Unir PEDIDO DE MATERIAL');
await comprobar('2. la ventana dice qué es y por qué', pagina.locator('#capa .gsh-cab').innerText().then((t) => t.indexOf('mismo trabajo') !== -1 && t.indexOf('Unir PEDIDO DE MATERIAL') !== -1), true);
const cu = await cambios();
await comprobar('2. «Todo lo que cambia» nombra los dos tipos y los asuntos', [cu.length >= 3, cu[0].indexOf('«PEDIDO DE MATERIAL» desaparece y todo pasa a «COMPRA DE MATERIAL»') !== -1, cu[1].indexOf('1 asunto abierto') !== -1], [true, true, true]);
await pagina.click('#ec-hacer');
await comprobar('2. «Hacerlo» pide confirmar en la misma ventana', pagina.locator('#ec-si').count(), 1);
await pagina.click('#ec-no');
await comprobar('2. «No» vuelve a los dos botones sin hacer nada', [await pagina.locator('#ec-hacer').count(), await pagina.evaluate(() => App.E.tipos.some((t) => t.tipo === 'PEDIDO DE MATERIAL'))], [1, true]);
await hacerlo();
await comprobar('2. los tipos quedan unidos', await pagina.evaluate(() => [App.E.tipos.some((t) => t.tipo === 'PEDIDO DE MATERIAL'), App.E.tipos.some((t) => t.tipo === 'COMPRA DE MATERIAL')]), [false, true]);
await comprobar('2. el asunto de PEDIDO pasa a COMPRA', await pagina.evaluate(() => (App.E.listaAbiertos || []).filter((a) => App.tipoDeAsunto(a) === 'COMPRA DE MATERIAL').length), 2);
await irAAjustes();
await comprobar('2. el encargo ya no sale', (await lineas()).some((t) => t.indexOf('Unir PEDIDO') !== -1), false);

console.log('--- cambiar lo que adjunta un correo ---');
await abrir('Que el correo');
await comprobar('3. «Todo lo que cambia» dice de qué a qué', (await cambios())[0], 'La plantilla de correo «Envío de la citación» de «CITACION POR FALTAS» pasa a adjuntar «COMUNICACION» (antes, «CITACION»)');
await hacerlo();
await comprobar('3. el correo adjunta el tipo de documento nuevo', await pagina.evaluate(async () => (await Plantillas.cargar(App.E.gestor)).lista.filter((p) => p.nombre === 'Envío de la citación').map((p) => p.adjuntar)), ['COMUNICACION']);

console.log('--- desactivar un tipo ---');
await irAAjustes();
await abrir('Desactivar AVISO ANTIGUO');
await hacerlo();
await comprobar('4. el tipo queda desactivado y sigue existiendo', await pagina.evaluate(() => { const t = App.E.tipos.find((x) => x.tipo === 'AVISO ANTIGUO'); return t ? !!t.desactivado : 'no está'; }), true);

console.log('--- poner un dato en un asunto ---');
await irAAjustes();
await abrir('Cambiar el proveedor de la compra de Alba Prieto');
await comprobar('5. dice el dato, el valor de antes y el de después', (await cambios())[0].indexOf('el dato «Proveedor» pasa de «Papelería Sur» a «Papelería Norte»') !== -1, true);
await hacerlo();
await comprobar('5. el dato queda en la ficha del asunto', await pagina.evaluate(() => { const a = App.E.listaAbiertos.find((x) => x.nombre.indexOf('Prieto Lara') !== -1); return a.ficha.campos['propio:p-enc-proveedor'].valor; }), 'Papelería Norte');

console.log('--- el que ya no casa ---');
await irAAjustes();
await comprobar('6. sigue saliendo el que no casa', (await lineas()).length >= 1, true);
await abrir('el de antes era otro');
await comprobar('6. sale en rojo «Ha cambiado» con lo que hay', await pagina.locator('#ec-extras .gp-cambio-falta').allInnerTexts().then((t) => t.length === 1 && t[0].indexOf('Ha cambiado') === 0 && t[0].indexOf('vale «Papelería Norte»') !== -1), true);
await comprobar('6. «Hacerlo» no deja y dice por qué', [await pagina.locator('#ec-hacer').isDisabled(), (await pagina.locator('#ec-pie').innerText()).indexOf('Este encargo ya no casa con lo que hay: díselo a Claude.') !== -1], [true, true]);

console.log('--- descartar ---');
await pagina.click('#ec-descartar'); await pagina.click('#ec-si'); await capaCerrada();
await comprobar('7. descartado: el dato no cambia y el encargo deja de salir', [await pagina.evaluate(() => App.E.listaAbiertos.find((x) => x.nombre.indexOf('Prieto Lara') !== -1).ficha.campos['propio:p-enc-proveedor'].valor), (await lineas()).some((t) => t.indexOf('el de antes era otro') !== -1)], ['Papelería Norte', false]);
await comprobar('7. lo decidido queda apuntado con quién y cuándo', await pagina.evaluate(async () => { const d = await Carpetas.leerJson(Gestor.carpetaGestor(), 'encargos-decididos.json'); return [d.decididos.length, d.decididos.map((x) => x.que).sort().join(','), !!d.decididos[0].cuando && 'quien' in d.decididos[0]]; }), [5, 'descartado,hecho,hecho,hecho,hecho', true]);
await comprobar('8. «Descartar» no deja un encargo sin casar... y si ya no casa tampoco se hace', await pagina.evaluate(async () => (await EncargosDeClaude.hacer({ id: 'x', titulo: 'x', que: 'desactivarTipo', tipo: 'NO EXISTE' })).texto), 'Este encargo ya no casa con lo que hay: díselo a Claude.');
await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
