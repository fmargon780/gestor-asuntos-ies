/* Prueba de la fila 858 de docs/COLA.md (docs/858-GUIA-PROPUESTA-POR-CLAUDE.md): «Guía propuesta por Claude». Chromium real, copia de pruebas
   (?demo=1&auto=1, el disco es falso: nunca se tocan datos reales). Los dos tipos de la demostración, «CERTIFICADO DE CONVIVENCIA» (sin guía)
   y «AUSENCIA JUSTIFICADA» (con hitos), traen su propuesta de `datos-biblioteca/guias-propuestas-demo.json` (js/demo/datos-guia-propuesta.js).
   Casos: la tarjeta y el editor lo dicen, la vista se parece a una guía y no se puede cambiar, «Ver la guía para», las líneas de lo que añade,
   «Ponerla» (con confirmación, copia de antes, datos y tipos de documento, asuntos abiertos sin cambio, no vuelve a salir), «Descartarla»,
   una propuesta nueva sale otra vez, un «Solo si» sobre un dato que no existe, un tipo que el centro no tiene, y solo consulta. */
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
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.GuiasDelCentro && GuiasDelCentro.pasosDe('AUSENCIA JUSTIFICADA').length, null, { timeout: 30000 });

const A = 'CERTIFICADO DE CONVIVENCIA', B = 'AUSENCIA JUSTIFICADA';
const capaCerrada = () => pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
const tarjeta = (t) => pagina.locator('#tabla-tipos .tarjeta-tipo[data-tipo="' + t + '"]');
const irAAjustes = async () => { await pagina.click('.pestana[data-pantalla="ajustes"]'); await pagina.evaluate(() => App.pintarTiposAjustes()); await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo'); };
const lista = () => pagina.locator('#gp-lista .gsh-fila').evaluateAll((l) => l.map((f) => (f.classList.contains('gsh-rotulo') ? '# ' : '') + f.querySelector('.gp-texto').textContent));
const guiaDe = (t) => pagina.evaluate((x) => { const l = GuiasDelCentro.pasosDe(x).filter((p) => p.listaDeTareas)[0]; return l ? l.guion.map((g) => (g.rotulo ? '# ' : '') + g.texto) : []; }, t);

console.log('--- la tarjeta y la vista ---');
await irAAjustes();
await comprobar('1. la tarjeta del tipo con propuesta lo dice; la de un tipo sin propuesta, no', (async () => {
  await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo[data-tipo="' + A + '"] .tarjeta-tipo-propuesta');
  return [await tarjeta(A).locator('.tarjeta-tipo-propuesta').innerText(), await tarjeta('IPASEN ALUMNADO').locator('.tarjeta-tipo-propuesta').count(), await tarjeta(B).locator('.tarjeta-tipo-propuesta').count()];
})(), ['Guía propuesta por Claude', 0, 1]);
await comprobar('1. no hay ninguna marca nueva en Inicio', pagina.evaluate(() => !!document.querySelector('#pantalla-inicio .tarjeta-tipo-propuesta, #pantalla-inicio .gp-franja')), false);
await tarjeta(A).locator('.tarjeta-tipo-propuesta').click();
await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
await comprobar('2. al pulsarla se abre la propuesta (no la pantalla del tipo)', pagina.locator('.gsh-cab-titulo').innerText(), 'Guía propuesta por Claude para ' + A);
await comprobar('2. la lista, con sus rótulos', lista(), ['# Al recibir la petición', 'Comprobar quién lo pide', 'Guardar la solicitud firmada', '# Al entregarlo', 'Entregar el certificado en mano', 'Enviar el certificado por correo']);
await comprobar('2. se numeran solo las tareas', pagina.locator('#gp-lista .gsh-num').evaluateAll((l) => l.map((x) => x.textContent)), ['', '1', '2', '', '3', '4']);
await comprobar('2. no se puede escribir ni arrastrar nada', pagina.evaluate(() => [document.querySelectorAll('#capa .cuadro input:not([type=hidden]), #capa .cuadro textarea').length, document.querySelectorAll('#gp-lista [draggable=true]').length]), [0, 0]);
await comprobar('2. la tarea elegida, en grande: frase, papel y recorrido, «Cuándo se hace», «Cómo se hace» y «Después se espera a»', (async () => {
  await pagina.locator('#gp-lista .gsh-fila').nth(2).click();
  const t = await pagina.locator('#gp-der').innerText();
  return ['Tarea 2', 'Guardar la solicitud firmada', 'SOLICITUD DEL CERTIFICADO', 'Lo que hará la app con este papel', 'Cuándo se hace', 'Siempre', 'Después se espera a', 'Cómo se hace'].map((x) => t.indexOf(x) !== -1);
})(), [true, true, true, true, true, true, true, true]);
await comprobar('2. una tarea con «Solo si» y espera lo enseña', (async () => {
  await pagina.locator('#gp-lista .gsh-fila').nth(5).click();
  const t = await pagina.locator('#gp-der').innerText();
  return [t.indexOf('Solo si Cómo se entrega: Por correo') !== -1, t.indexOf('Familia') !== -1];
})(), [true, true]);
await comprobar('3. debajo de la lista: dato nuevo, tipo de documento nuevo y recorrido nuevo; no «sustituye» (no tenía guía)', pagina.locator('#gp-extras li').evaluateAll((l) => l.map((x) => x.textContent)), [
  'Dato nuevo: Cómo se entrega (En mano, Por correo)', 'Tipo de documento nuevo: SOLICITUD DEL CERTIFICADO', 'Recorrido nuevo de SOLICITUD DEL CERTIFICADO: Nos llega · se registra de entrada',
  'Recorrido nuevo de JUSTIFICANTE DE ENTREGA: Sin firma · no se registra · no se envía', 'La guía nueva: 4 tareas', 'Los asuntos nuevos de este tipo serán una lista de tareas']);
await comprobar('3. «Ver la guía para»: elegir «En mano» tacha la de correo y no la de mano', (async () => {
  await pagina.selectOption('#gp-ver select', 'En mano');
  return pagina.locator('#gp-lista .gsh-fila').evaluateAll((l) => l.map((f) => f.classList.contains('no-sale')));
})(), [false, false, false, false, false, true]);
await comprobar('4. abajo, dos botones', pagina.locator('#gp-pie button').evaluateAll((l) => l.map((b) => b.textContent)), ['Ponerla', 'Descartarla']);
await comprobar('4. nada ha cambiado en el centro por mirarla', pagina.evaluate((t) => [GuiasDelCentro.pasosDe(t).length, !!App.E.tipos.filter((x) => x.tipo === t)[0].sinHitos, App.E.tiposDocumento.indexOf('SOLICITUD DEL CERTIFICADO')], A), [0, false, -1]);

console.log('--- el editor lo dice ---');
await pagina.click('#gp-cerrar'); await capaCerrada();
await comprobar('5. el editor de la guía de un tipo con hitos enseña la franja con «Verla»', (async () => {
  pagina.evaluate((t) => GuiasDelCentro.escribir(t, {}), B);
  await pagina.waitForSelector('#capa:not(.oculto) .gp-franja');
  return [await pagina.locator('.gp-franja').innerText(), await pagina.locator('.gp-franja button').innerText()];
})().then((r) => [r[0].indexOf('Guía propuesta por Claude · 05/12/2026') === 0, r[1]]), [true, 'Verla']);
await comprobar('5. «Verla» abre la propuesta y dice que sustituye a la guía de ahora', (async () => {
  await pagina.click('.gp-franja-ver');
  await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
  return pagina.locator('#gp-extras li').evaluateAll((l) => l.map((x) => x.textContent));
})(), ['La guía nueva: 3 tareas', 'Sustituye a la guía que tiene ahora (2 hitos)', 'Los asuntos nuevos de este tipo serán una lista de tareas']);
await pagina.click('#gp-cerrar'); await capaCerrada();
await comprobar('5. un tipo sin propuesta no enseña la franja', (async () => {
  pagina.evaluate(() => GuiasDelCentro.escribir('IPASEN ALUMNADO', {}));
  await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila');
  await pagina.waitForTimeout(300);
  const hay = await pagina.locator('.gp-franja').count();
  await pagina.click('#gsh-cancelar'); await capaCerrada();
  return hay;
})(), 0);

console.log('--- ponerla ---');
const antes = await pagina.evaluate(() => JSON.stringify(Hitos.ultimosLeidos ? Hitos.ultimosLeidos() : null));
await tarjeta(B).locator('.tarjeta-tipo-propuesta').click();
await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
await pagina.click('#gp-poner');
await comprobar('6. «Ponerla» pide confirmación y no ha cambiado nada todavía', pagina.evaluate((t) => [document.getElementById('gp-pie').innerText.indexOf('Los asuntos abiertos no cambian') !== -1, GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas).length, !!App.E.tipos.filter((x) => x.tipo === t)[0].sinHitos], B), [true, 0, false]);
await pagina.click('#gp-no');
await comprobar('6. «No» vuelve a los dos botones', pagina.locator('#gp-pie button').evaluateAll((l) => l.map((b) => b.textContent)), ['Ponerla', 'Descartarla']);
await pagina.click('#gp-poner');
await pagina.click('#gp-si');
await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila', { timeout: 15000 });
await comprobar('7. queda abierto el editor con la guía nueva (para retocarla)', pagina.locator('#gsh-lista .gsh-texto').evaluateAll((l) => l.map((x) => x.value)), ['Recibir el justificante', 'Comprobar que el motivo es de los que justifican', 'Avisar al tutor']);
await comprobar('7. y no enseña ya la franja', pagina.locator('.gp-franja').count(), 0);
await comprobar('7. el tipo queda «Sin hitos» y la guía guardada es la propuesta', pagina.evaluate((t) => [AsuntoSinHitos.tipoSinHitos(t)], B).then(async (r) => r.concat([await guiaDe(B)])), [true, ['Recibir el justificante', 'Comprobar que el motivo es de los que justifican', 'Avisar al tutor']]);
await pagina.click('#gsh-cancelar'); await capaCerrada();
await comprobar('7. la decisión queda apuntada y la propuesta no vuelve a salir', pagina.evaluate(async (t) => {
  const d = await Carpetas.leerJson(Gestor.carpetaGestor(), 'guias-propuestas-decididas.json');
  return [d.decididas.map((x) => x.que + ':' + x.tipo), await GuiaPropuesta.pendiente(t)];
}, B), [['puesta:' + B], null]);
await comprobar('7. la copia de la guía de antes está en _GESTOR', pagina.evaluate(async () => {
  const g = Gestor.carpetaGestor(); const nombres = [];
  for await (const [n] of g.entries()) nombres.push(n);
  const f = nombres.filter((n) => n.indexOf('guias-antes-de-la-propuesta-') === 0)[0];
  const d = f ? await Carpetas.leerJson(g, f) : null;
  return [!!f, d && d.tipo, d && d.pasos.length];
}), [true, B, 2]);
await irAAjustes();
await comprobar('7. la tarjeta ya no dice «Guía propuesta por Claude»', tarjeta(B).locator('.tarjeta-tipo-propuesta').count(), 0);

console.log('--- ponerla con datos y tipos de documento nuevos ---');
await tarjeta(A).locator('.tarjeta-tipo-propuesta').click();
await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
await pagina.click('#gp-poner'); await pagina.click('#gp-si');
await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila', { timeout: 15000 });
await comprobar('8. la guía puesta trae los rótulos, las tareas y sus «Solo si»', pagina.evaluate((t) => {
  const l = GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion;
  return [l.map((g) => (g.rotulo ? '# ' : '') + g.texto), l.filter((g) => g.soloSi).map((g) => g.soloSi.campo + ':' + g.soloSi.valores.join('/')), l[2].papel];
}, A), [['# Al recibir la petición', 'Comprobar quién lo pide', 'Guardar la solicitud firmada', '# Al entregarlo', 'Entregar el certificado en mano', 'Enviar el certificado por correo'], ['Cómo se entrega:En mano', 'Cómo se entrega:Por correo'], 'SOLICITUD DEL CERTIFICADO']);
await comprobar('8. el dato nuevo existe y está en el tipo; el tipo de documento y su recorrido, también', pagina.evaluate(async (t) => {
  const c = await Campos.leer(App.E.gestor);
  const p = (c.propios || []).filter((x) => x.nombre === 'Cómo se entrega')[0];
  return [!!p, p && p.valores, ((c.porTipo || {})[t] || []).some((x) => x.origen === 'propio' && p && x.id === p.id), App.E.tiposDocumento.indexOf('SOLICITUD DEL CERTIFICADO') !== -1, RecorridoTipo.tiene('SOLICITUD DEL CERTIFICADO'), RecorridoTipo.tiene('JUSTIFICANTE DE ENTREGA')];
}, A), [true, ['En mano', 'Por correo'], true, true, true, true]);
await pagina.click('#gsh-cancelar'); await capaCerrada();
console.log('--- un fallo, descartarla, una nueva, un tipo que no existe y solo consulta ---');
const nueva = (id, fecha, guia, tipo) => ({ id: id, tipo: tipo || B, fecha: fecha, guia: guia });
const ofrecer = (propuestas) => pagina.evaluate((l) => {
  if (!window.__leerOriginal) window.__leerOriginal = App.leerFicheroDeLaApp;
  App.leerFicheroDeLaApp = async function (ruta, tipo) { return ruta.indexOf('guias-propuestas') !== -1 ? { version: 1, propuestas: l } : window.__leerOriginal.call(App, ruta, tipo); };
  GuiaPropuesta.olvidar();
}, propuestas);
const conFallo = nueva('b-2026-12-06-0900', '2026-12-06T09:00:00.000Z', [{ texto: 'Primera nueva' }, { texto: 'Segunda nueva', soloSi: { campo: 'Dato que no existe', valores: ['Sí'] } }]);
await ofrecer([conFallo]);
await irAAjustes();
await comprobar('9. una propuesta nueva del mismo tipo (fecha posterior) sale otra vez, aunque la anterior se pusiera', (async () => { await pagina.waitForSelector('#tabla-tipos .tarjeta-tipo[data-tipo="' + B + '"] .tarjeta-tipo-propuesta'); return true; })(), true);
await tarjeta(B).locator('.tarjeta-tipo-propuesta').click();
await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
await comprobar('9. un «Solo si» sobre un dato que no existe sale marcado «Falta el dato …»', pagina.locator('#gp-lista .gsh-marca-aviso').evaluateAll((l) => l.map((x) => x.textContent)), ['Falta el dato Dato que no existe']);
await pagina.click('#gp-poner');
await comprobar('9. «Ponerla» no deja seguir: aviso rojo y la guía sigue como estaba', (async () => {
  await pagina.waitForSelector('#mensajes .mensaje.malo', { timeout: 5000 });
  const aviso = await pagina.locator('#mensajes .mensaje.malo').allInnerTexts().then((l) => l.join(' | '));
  return [aviso.indexOf('Esta propuesta tiene un fallo: díselo a Claude.') !== -1, await pagina.locator('#gp-si').count(), await guiaDe(B)];
})(), [true, 0, ['Recibir el justificante', 'Comprobar que el motivo es de los que justifican', 'Avisar al tutor']]);
await pagina.click('#gp-cerrar'); await capaCerrada();

const buena = nueva('b-2026-12-07-0900', '2026-12-07T09:00:00.000Z', [{ texto: 'Otra primera' }, { texto: 'Otra segunda' }]);
await ofrecer([conFallo, buena]);
await irAAjustes();
await tarjeta(B).locator('.tarjeta-tipo-propuesta').click();
await pagina.waitForSelector('#capa:not(.oculto) #gp-lista .gsh-fila');
await comprobar('10. con dos propuestas del mismo tipo vale la de fecha más reciente', lista(), ['Otra primera', 'Otra segunda']);
await pagina.click('#gp-descartar');
await comprobar('10. «Descartarla» pide confirmación', pagina.locator('#gp-pie').innerText().then((t) => t.indexOf('La guía de ' + B + ' no cambia') !== -1), true);
await pagina.click('#gp-si'); await capaCerrada();
await comprobar('10. descartada: la guía no cambia y la propuesta deja de salir', pagina.evaluate(async (t) => {
  const d = await Carpetas.leerJson(Gestor.carpetaGestor(), 'guias-propuestas-decididas.json');
  return [d.decididas.map((x) => x.que).join(','), await GuiaPropuesta.pendiente(t)];
}, B).then(async (r) => r.concat([await guiaDe(B)])), ['puesta,puesta,descartada', null, ['Recibir el justificante', 'Comprobar que el motivo es de los que justifican', 'Avisar al tutor']]);
await irAAjustes();
await comprobar('10. la tarjeta ya no lo dice (y recargar la lista tampoco la trae de vuelta)', tarjeta(B).locator('.tarjeta-tipo-propuesta').count(), 0);

await ofrecer([nueva('x-2026-12-07-0900', '2026-12-07T09:00:00.000Z', [{ texto: 'Una' }], 'TIPO QUE EL CENTRO NO TIENE')]);
await comprobar('11. una propuesta de un tipo que el centro no tiene no sale en ninguna parte', pagina.evaluate(() => GuiaPropuesta.pendiente('TIPO QUE EL CENTRO NO TIENE')), null);

await ofrecer([nueva('c-2026-12-08-0900', '2026-12-08T09:00:00.000Z', [{ texto: 'Una' }, { texto: 'Dos' }])]);
await comprobar('12. con solo consulta no se pone ni se descarta nada', pagina.evaluate(async (t) => {
  const p = await GuiaPropuesta.pendiente(t), antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  try { const a = await GuiaPropuesta.poner(p), b = await GuiaPropuesta.descartar(p); return [a.ok, b.ok, !!(await GuiaPropuesta.pendiente(t))]; } finally { SoloConsulta.activo = antes; }
}, B).then(async (r) => r.concat([await guiaDe(B)])), [false, false, true, ['Recibir el justificante', 'Comprobar que el motivo es de los que justifican', 'Avisar al tutor']]);
await comprobar('13. un fichero con cosas raras no rompe nada', pagina.evaluate(() => GuiaPropuesta._normalizar({ propuestas: [null, 3, { id: 'a' }, { id: 'b', tipo: 'X', guia: [] }, { id: 'c', tipo: 'X', guia: [{ texto: 'Sí' }] }] }).map((p) => p.id)), ['c']);

await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
