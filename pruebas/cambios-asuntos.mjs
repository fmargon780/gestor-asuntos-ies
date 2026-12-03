/* Prueba de la fila 824 de docs/COLA.md (docs/824-CAMBIOS-DE-LOS-ASUNTOS-A-REPASAR.md): lo que se cambia en un asunto de lista de tareas
   se apunta y se repasa en el editor de la guía («Pasar a la guía» / «Dejarlo en su asunto»). Con Chromium real y la copia de pruebas
   (?demo=1&auto=1&aula=1: el tipo «EXPULSIÓN AULA CONVICENCIA», sin hitos, con cambios de cada clase ya apuntados, y un asunto con hitos). */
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
const TIPO = 'EXPULSIÓN AULA CONVICENCIA';
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVICENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Lara Pardo/.test(x.nombre)), null, { timeout: 30000 });
await pagina.waitForFunction(async () => (await CambiosAsuntos.leer()).cambios.length >= 5, null, { timeout: 30000 });
const LARA = await pagina.evaluate(() => App.E.listaAbiertos.filter((x) => /Lara Pardo/.test(x.nombre))[0].nombre);
const SOTO = await pagina.evaluate(() => App.E.listaAbiertos.filter((x) => /Soto Lara/.test(x.nombre))[0].nombre);

const lineas = () => pagina.evaluate(async (t) => (await CambiosAsuntos.deTipo(t)).map((l) => CambiosAsuntosRepaso.textoDe(l)), TIPO);
const propias = (k) => pagina.evaluate(async ([k, t]) => (await CambiosAsuntos.leer()).cambios.filter((c) => c.asunto === k && !c.repasado).map((c) => c.clase + ':' + (c.despues || c.antes)), [k, TIPO]);
async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash-tarea', { timeout: 10000 });
  await pagina.waitForTimeout(500);
}
async function abrirEditor() {
  pagina.evaluate((t) => GuiasDelCentro.escribir(t, {}), TIPO);
  await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila');
  await pagina.waitForFunction(() => !document.getElementById('gsh-cambios').classList.contains('oculto'), null, { timeout: 8000 });
}
const cerrarEditor = async (id) => { await pagina.click(id); await pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto')); await pagina.waitForTimeout(600); };

console.log('--- lo ya apuntado ---');
const L0 = await lineas();
await comprobar('1. cinco líneas: los cambios iguales van juntos (la tarea añadida en dos asuntos)', Promise.resolve([L0.length, L0[0]]), [5, 'Tarea añadida: Pedir el informe del orientador · en 2 asuntos']);
await comprobar('2. las demás clases', Promise.resolve(L0.slice(1).map((t) => t.split(':')[0])), ['Frase cambiada', 'Tarea borrada', 'Dato añadido', 'Plantilla usada']);
await comprobar('3. la tarjeta del tipo dice «5 cambios por repasar»', pagina.evaluate(async (t) => { const f = App.tarjetaTipoAjustes(App.E.tipos.filter((x) => x.tipo === t)[0]); document.body.appendChild(f); await new Promise((r) => setTimeout(r, 600)); const s = f.querySelector('.tarjeta-tipo-cambios'); f.remove(); return s ? s.textContent : ''; }, TIPO), ' · 5 cambios por repasar');
await comprobar('4. un tipo sin cambios no dice nada', pagina.evaluate(async () => await CambiosAsuntos.rotulo('NO EXISTE')), '');

console.log('--- el editor: cancelar no toca nada ---');
const guiaAntes = await pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((x) => x.listaDeTareas)[0].guion.map((g) => g.texto), TIPO);
await abrirEditor();
await comprobar('5. «Cambios hechos en los asuntos (5)» encima de la lista', pagina.locator('#gsh-cambios button').innerText(), 'Cambios hechos en los asuntos (5)');
await pagina.click('#gsh-cambios button');
await comprobar('6. al pulsarla, la derecha enseña las cinco líneas, con los asuntos debajo y sus dos botones', pagina.evaluate(() => [document.querySelectorAll('#gsh-der .gsh-cambio').length, document.querySelectorAll('#gsh-der .gsh-cambio:first-of-type li').length, document.querySelectorAll('#gsh-der .gsh-cambio-pasar').length, document.querySelectorAll('#gsh-der .gsh-cambio-dejar').length]), [5, 2, 5, 5]);
await pagina.locator('#gsh-der .gsh-cambio').first().locator('.gsh-cambio-pasar').click();
await comprobar('7. «Pasar a la guía» (tarea añadida): entra al final de la guía, queda elegida y la línea sale', pagina.evaluate(() => [Array.from(document.querySelectorAll('#gsh-lista .gsh-texto')).pop().value, document.getElementById('gsh-d-frase').value, document.querySelector('#gsh-cambios button').textContent]), ['Pedir el informe del orientador', 'Pedir el informe del orientador', 'Cambios hechos en los asuntos (4)']);
await cerrarEditor('#gsh-cancelar');
await comprobar('8. al cancelar, la guía y los cambios están como estaban', Promise.all([pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((x) => x.listaDeTareas)[0].guion.map((g) => g.texto), TIPO), lineas().then((l) => l.length)]), [guiaAntes, 5]);

console.log('--- el editor: pasar y dejar ---');
await abrirEditor();
await pagina.click('#gsh-cambios button');
const pasar = async (n) => pagina.locator('#gsh-der .gsh-cambio').nth(n).locator('.gsh-cambio-pasar').click();
await pasar(0);   /* tarea añadida → a la guía */
await pagina.click('#gsh-cambios button');
await pagina.locator('#gsh-der .gsh-cambio').nth(0).locator('.gsh-cambio-dejar').click();   /* frase cambiada → se queda en su asunto */
await comprobar('9. «Dejarlo en su asunto» quita la línea y no cambia la guía', pagina.evaluate((x) => [document.querySelector('#gsh-cambios button').textContent, Array.from(document.querySelectorAll('#gsh-lista .gsh-texto')).map((i) => i.value).slice(0, x.length)], guiaAntes), ['Cambios hechos en los asuntos (3)', guiaAntes]);
await pagina.locator('#gsh-der .gsh-cambio').nth(0).locator('.gsh-cambio-pasar').click();   /* tarea borrada → se quita de la guía */
const BORRADA = L0[2].replace(/^Tarea borrada: /, '').replace(/ · en .*$/, '');
await comprobar('10. «Pasar a la guía» (tarea borrada): desaparece de la guía', pagina.evaluate(() => Array.from(document.querySelectorAll('#gsh-lista .gsh-texto')).map((i) => i.value)), guiaAntes.filter((t) => t !== BORRADA).concat(['Pedir el informe del orientador']));
await pagina.click('#gsh-cambios button');
await pagina.locator('#gsh-der .gsh-cambio').nth(0).locator('.gsh-cambio-pasar').click();   /* dato añadido → al tipo, al guardar */
await pagina.click('#gsh-cambios button');
await pagina.locator('#gsh-der .gsh-cambio').nth(0).locator('.gsh-cambio-pasar').click();   /* plantilla usada → al tipo, al guardar */
await comprobar('11. con todo decidido, la línea de cambios desaparece', pagina.evaluate(() => document.getElementById('gsh-cambios').classList.contains('oculto')), true);
await comprobar('11. y hasta guardar, el disco sigue igual', lineas().then((l) => l.length), 5);
await cerrarEditor('#gsh-guardar');
await comprobar('12. al guardar, todo queda repasado (nada por repasar)', lineas(), []);
await comprobar('12. con quién y qué se eligió (no se borra)', pagina.evaluate(async () => (await CambiosAsuntos.leer()).cambios.map((c) => c.clase.slice(0, 5) + ':' + c.repasado.eleccion)), ['tarea:pasar', 'tarea:pasar', 'frase:dejar', 'tarea:pasar', 'dato-:pasar', 'plant:pasar']);
await comprobar('13. la guía lleva la tarea pasada una sola vez y ya no lleva la borrada', pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((x) => x.listaDeTareas)[0].guion.map((g) => g.texto), TIPO), guiaAntes.filter((t) => t !== BORRADA).concat(['Pedir el informe del orientador']));
await comprobar('14. el tipo pasa a tener el dato', pagina.evaluate(async (t) => (await Campos.leer(App.E.gestor)).porTipo[t].some((c) => c.origen === 'propio' && Campos.nombreDeCampo(c, App.E.campos) === 'Fecha de la ausencia'), TIPO), true);
await comprobar('15. la plantilla cuelga también del tipo', pagina.evaluate(async (t) => { const d = await Plantillas.cargar(App.E.gestor); const cat = Nombres.categoriaDeTipo(App.E.tipos, t); return Plantillas.documentosDeTipo(d, cat, t, true).length > 0; }, TIPO), true);
await comprobar('16. la tarjeta del tipo ya no dice nada', pagina.evaluate(async () => { CambiosAsuntos.rotulo; await new Promise((r) => setTimeout(r, 4500)); return await CambiosAsuntos.rotulo('EXPULSIÓN AULA CONVICENCIA'); }), '');

console.log('--- lo que se apunta al cambiar un asunto de lista de tareas ---');
await abrirFicha(LARA);
const tareasDeLara = () => pagina.locator('#ficha-guia .ash-tarea .ash-texto').allInnerTexts().catch(() => []);
await pagina.fill('.ash-anadir-texto', 'Avisar a Jefatura');
await pagina.click('.ash-anadir-boton');
await pagina.waitForFunction(() => /Avisar a Jefatura/.test(document.querySelector('.ash-lista').textContent));
await comprobar('17. añadir una tarea la apunta', propias(LARA), ['tarea-anadida:Avisar a Jefatura']);
const nTareas = await pagina.locator('#ficha-guia .ash-tarea').count();
const ultima = pagina.locator('#ficha-guia .ash-tarea').nth(nTareas - 1);
await ultima.locator('.ash-menu-boton').click();
await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Cambiar');
await pagina.fill('.ash-editar-texto', 'Avisar a Jefatura de estudios');
await pagina.keyboard.press('Enter');
await pagina.waitForFunction(() => /de estudios/.test(document.querySelector('.ash-lista').textContent));
await comprobar('18. cambiar la frase de esa tarea deja un solo cambio, con la frase nueva', propias(LARA), ['tarea-anadida:Avisar a Jefatura de estudios']);
await pagina.locator('#ficha-guia .ash-tarea .ash-casilla').first().check();
await pagina.waitForTimeout(600);
await comprobar('19. marcar una tarea hecha no apunta nada', propias(LARA), ['tarea-anadida:Avisar a Jefatura de estudios']);
await pagina.locator('#ficha-guia .ash-tarea').nth(nTareas - 1).locator('.ash-menu-boton').click();
await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Borrar');
await pagina.waitForFunction((n) => document.querySelectorAll('#ficha-guia .ash-tarea').length < n, nTareas, { timeout: 8000 });
await comprobar('20. borrar la tarea recién añadida quita el cambio (no es nuevo)', propias(LARA), []);
const primera = await pagina.locator('#ficha-guia .ash-tarea').nth(1).locator('.ash-texto').innerText().catch(() => '');
await pagina.locator('#ficha-guia .ash-tarea').nth(1).locator('.ash-menu-boton').click();
await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Cambiar');
const original = await pagina.inputValue('.ash-editar-texto');
await pagina.fill('.ash-editar-texto', original + ' (por escrito)');
await pagina.keyboard.press('Enter');
await pagina.waitForFunction(() => /por escrito/.test(document.querySelector('.ash-lista').textContent));
await comprobar('21. cambiar la frase de una tarea de la guía apunta la frase de la guía y la nueva', pagina.evaluate(async ([k]) => (await CambiosAsuntos.leer()).cambios.filter((c) => c.asunto === k && !c.repasado).map((c) => [c.clase, c.antes, c.despues]), [LARA]), [['frase-cambiada', original, original + ' (por escrito)']]);
await pagina.locator('#ficha-guia .ash-tarea').nth(1).locator('.ash-menu-boton').click();
await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Cambiar');
await pagina.fill('.ash-editar-texto', original);
await pagina.keyboard.press('Enter');
await pagina.waitForFunction((o) => !/por escrito/.test(document.querySelector('.ash-lista').textContent), original);
await comprobar('22. dejarla como estaba quita el cambio', propias(LARA), []);
await pagina.locator('#ficha-guia .ash-tarea').nth(1).locator('.ash-menu-boton').click();
await pagina.click('.ficha-menu:not(.oculto) .ficha-menu-opcion >> text=Borrar');
await pagina.waitForTimeout(800);
await comprobar('23. borrar una tarea de la guía lo apunta', pagina.evaluate(async ([k, o]) => (await CambiosAsuntos.leer()).cambios.filter((c) => c.asunto === k && !c.repasado).map((c) => [c.clase, c.antes]), [LARA, original]), [['tarea-borrada', original]]);

console.log('--- datos y plantillas ---');
await comprobar('24. en una lista de tareas, «+ Añadir campo» solo ofrece «Solo este asunto»', pagina.evaluate((k) => CampoElegirEnAsunto.opcionesPara(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], null).map((o) => o.valor), LARA), ['aqui']);
await comprobar('25. en un asunto con hitos sigue ofreciendo los demás sitios', pagina.evaluate((k) => CampoElegirEnAsunto.opcionesPara(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], null).length > 1, SOTO), true);
await comprobar('26. un dato añadido a un asunto de lista de tareas se apunta; un asunto con hitos no apunta nada', pagina.evaluate(async ([k, s]) => {
  const campos = await Campos.leer(App.E.gestor);
  const propio = campos.propios.filter((p) => p.nombre === 'Fecha de la ausencia')[0];
  const entrada = { origen: 'propio', id: propio.id };
  await CampoColocar.colocar(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], entrada, 'crear', 'aqui');
  const antes = (await CambiosAsuntos.leer()).cambios.length;
  const r = await CambiosAsuntos.datoAnadido(App.E.listaAbiertos.filter((x) => x.nombre === s)[0], entrada, 'Fecha de la ausencia');
  const c = (await CambiosAsuntos.leer()).cambios;
  return [c.filter((x) => x.asunto === k && x.clase === 'dato-anadido' && !x.repasado).length, r, c.length === antes];
}, [LARA, SOTO]), [1, false, true]);
const opcionesDelMenu = (k) => pagina.evaluate(async (k) => {
  const caja = document.createElement('div');
  caja.innerHTML = '<button type="button" class="campo-aqui-menu" data-clave="x" data-nombre="X">⋮</button>';
  document.body.appendChild(caja);
  CampoDesdeElAsunto.alPintar(caja, App.E.listaAbiertos.filter((x) => x.nombre === k)[0]);
  caja.querySelector('.campo-aqui-menu').click();
  await new Promise((r) => setTimeout(r, 200));
  const o = Array.from(document.querySelectorAll('.ficha-menu:not(.oculto) .ficha-menu-opcion')).map((b) => b.textContent.trim());
  document.body.click(); caja.remove();
  return o;
}, k);
await comprobar('26. el ⋮ de un dato «solo aquí» de una lista de tareas no tiene «Pasar al tipo»', opcionesDelMenu(LARA), ['Quitar']);
await comprobar('26. el de un asunto con hitos sigue teniéndolo', opcionesDelMenu(SOTO), ['Pasar al tipo', 'Quitar']);
await comprobar('27. quitar el dato del asunto quita lo apuntado', pagina.evaluate(async (k) => {
  const campos = await Campos.leer(App.E.gestor);
  const propio = campos.propios.filter((p) => p.nombre === 'Fecha de la ausencia')[0];
  await CambiosAsuntos.datoQuitado(App.E.listaAbiertos.filter((x) => x.nombre === k)[0], Campos.claveDeCampo({ origen: 'propio', id: propio.id }));
  return (await CambiosAsuntos.leer()).cambios.filter((x) => x.asunto === k && x.clase === 'dato-anadido' && !x.repasado).length;
}, LARA), 0);
await comprobar('28. una plantilla de otro tipo se apunta una sola vez por asunto', pagina.evaluate(async (k) => {
  const d = await Plantillas.cargar(App.E.gestor);
  const p = d.documentos[d.documentos.length - 1];
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  await CambiosAsuntos.plantillaUsada(a, p); await CambiosAsuntos.plantillaUsada(a, p);
  return (await CambiosAsuntos.leer()).cambios.filter((x) => x.asunto === k && x.clase === 'plantilla-usada' && !x.repasado).length;
}, LARA), 1);
await comprobar('29. si el asunto ya tenía esa frase «solo aquí», la tarea de la guía no sale dos veces', pagina.evaluate(() => {
  const h = { guionPropio: [{ id: 'p1', texto: 'Pedir el informe del orientador' }, { id: 'p2', texto: 'Otra' }] };
  const n = AsuntoSinHitosGuia.darTareas(h, [{ id: 'g1', texto: 'Pedir el  informe del orientador'.replace('  ', ' ') }, { id: 'g2', texto: 'Nueva' }]);
  return [n, h.guionPropio.map((g) => g.texto), h.guionPropio[0].origenGuia, h.guionPropio[0].deGuia];
}), [1, ['Pedir el informe del orientador', 'Otra', 'Nueva'], 'g1', true]);
await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
