/* Prueba de la fila 1023 de docs/COLA.md (docs/1023-DESHACER-EN-LA-GUIA.md): «Deshacer» el último cambio de la guía, durante un minuto,
   dentro de un asunto con «Guía» encendida y en la pantalla grande de la guía de Ajustes (con «Guardar» incluido). Con Chromium real y los datos
   inventados (?demo=1&auto=1&aula=1). El minuto se adelanta con el reloj de la prueba; no se espera. */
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
await pagina.clock.install();
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
await pagina.waitForFunction((t) => App.E.listaAbiertos.filter((a) => App.tipoDeAsunto(a) === t).length >= 3 && GuiasDelCentro.pasosDe(t).some((p) => p.listaDeTareas), TIPO, { timeout: 30000 });
const { A, B } = await pagina.evaluate(async (t) => {
  const lista = [];
  for (const a of App.E.listaAbiertos.filter((x) => App.tipoDeAsunto(x) === t)) if (AsuntoSinHitos.es(await Hitos.hitosDe(a.nombre))) lista.push(a.nombre);
  return { A: lista[0], B: lista[1] };
}, TIPO);
console.log('   (asuntos ' + A + ' y ' + B + ')');

const GUIA = [
  { id: 'gr-1', texto: 'Al recibirla', rotulo: true },
  { id: 'gx-1', texto: 'Recibir la petición', comoSeHace: 'Mirar el registro de entrada.' },
  { id: 'gx-2', texto: 'Anotar la petición' },
  { id: 'gx-3', texto: 'Archivar' },
  { id: 'gx-4', texto: 'Llamar a la familia' }
];
const ponerGuia = (g) => pagina.evaluate(async ([t, guion]) => {
  await GuiasDelCentro.cambiarPasos(t, (pasos) => { pasos.filter((x) => x.listaDeTareas)[0].guion = guion; }, { sinLlevar: true });
}, [TIPO, g]);
await ponerGuia(GUIA);
await pagina.evaluate(async ([ks, t]) => { for (const c of ks) { await Hitos.cambiar((d) => { delete d.porAsunto[c]; return d; }); await Hitos.crearDesdeGuia(c, t); } }, [[A, B], TIPO]);

const guion = () => pagina.evaluate((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.map((g) => (g.rotulo ? '[' + g.texto + ']' : g.texto)), TIPO);
const esperar = (js, arg) => pagina.waitForFunction(js, arg, { timeout: 15000 });
const textosAsunto = (k) => pagina.evaluate(async (c) => (AsuntoSinHitos.hitoDe(await Hitos.hitosDe(c)).guionPropio || []).map((x) => x.texto), k);
const interruptor = () => pagina.locator('#ficha-guia .agi-sw');
const tarea = (id) => pagina.locator('#ficha-guia .ash-tarea').filter({ has: pagina.locator('.agi-frase[data-guia="' + id + '"]') });
const botonAsunto = () => pagina.locator('#ficha-guia .agi-nota .gd-boton');
const textoBoton = () => pagina.evaluate(() => { const b = document.querySelector('#ficha-guia .agi-nota .gd-boton'); return b ? b.textContent : null; });
const ambar = () => pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje.ambar')].map((m) => m.textContent));
async function abrirFicha(clave) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(300);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(400);
}
const ORIGINAL = ['[Al recibirla]', 'Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia'];

console.log('--- lo que dice cada cambio (la frase del botón) ---');
await comprobar('0. frases del botón', pagina.evaluate(() => {
  const d = GuiaDeshacer.describir, c = GuiaDeshacer.copia;
  const base = [{ id: 'a', texto: 'Pedir a la familia el número de cuenta' }, { id: 'b', texto: 'Guardar el recibí firmado' }, { id: 'r', texto: 'Pago', rotulo: true }];
  const con = (i, f) => { const x = c(base); f(x[i]); return x; };
  return [d(base, base.slice(1)), d(base, base.concat([{ id: 'n', texto: 'Pago', rotulo: true }])), d(base, base.concat([{ id: 'n', texto: '' }])),
    d(base, con(1, (g) => { g.ayuda = { tipo: 'registrar' }; })), d(con(1, (g) => { g.ayuda = { tipo: 'registrar' }; }), con(1, (g) => { g.ayuda = { tipo: 'registrar', doc: 'X' }; })),
    d(con(1, (g) => { g.ayuda = { tipo: 'registrar' }; }), base), d(base, [base[1], base[0], base[2]], 'b'), d(base, con(0, (g) => { g.soloSi = { campo: 'Vía', valores: ['A'] }; })),
    d(base, con(0, (g) => { g.comoSeHace = 'x'; })), d(base, con(0, (g) => { g.esperaA = 'tutor'; })), d(base, con(0, (g) => { g.texto = 'Pedir a la familia otra cosa'; })),
    d(base, base), d([{ id: 'a', texto: 'x'.repeat(60) }], [])];
}), ['quitar «Pedir a la familia el número de cuenta»', 'añadir el rótulo «Pago»', 'añadir una tarea nueva', 'poner la acción de «Guardar el recibí firmado»',
  'cambiar la acción de «Guardar el recibí firmado»', 'quitar la acción de «Guardar el recibí firmado»', 'mover «Guardar el recibí firmado»',
  'cambiar cuándo se hace «Pedir a la familia el número de cuenta»', 'cambiar cómo se hace «Pedir a la familia el número de cuenta»',
  'cambiar a quién se espera después de «Pedir a la familia el número de cuenta»', 'cambiar la frase de «Pedir a la familia el número de cuenta»', null, 'quitar «' + 'x'.repeat(40) + '…»']);
await comprobar('0. el que otra persona haya tocado no se pisa (y lo demás vuelve)', pagina.evaluate(() => {
  const c = GuiaDeshacer.copia, antes = [{ id: 'a', texto: 'Uno' }, { id: 'b', texto: 'Dos' }, { id: 'c', texto: 'Tres' }];
  const despues = c(antes).filter((g) => g.id !== 'b');
  const cambio = { antes, despues };
  const sinTocar = GuiaDeshacer.aplicar(c(despues), cambio).map((g) => g.id);
  const conOtra = GuiaDeshacer.aplicar(c(despues).concat([{ id: 'd', texto: 'Cuatro' }]), cambio).map((g) => g.id);
  const yaVolvio = GuiaDeshacer.aplicar(c(antes), cambio);
  const editada = c(despues); editada[1].texto = 'Tres, cambiada';
  const tocada = GuiaDeshacer.aplicar(editada, { antes, despues: c(antes).map((g) => (g.id === 'c' ? { id: 'c', texto: 'Tres, cambiada' } : g)) });
  const otra = c(despues); otra[1].texto = 'Otro texto';
  return [sinTocar, conOtra, yaVolvio, tocada && tocada.map((g) => g.texto), GuiaDeshacer.aplicar(otra, { antes: c(antes), despues: c(antes).map((g) => (g.id === 'c' ? { id: 'c', texto: 'Tres, cambiada' } : g)) })];
}), [['a', 'b', 'c'], ['a', 'b', 'c', 'd'], null, ['Uno', 'Tres'], null]);

console.log('--- en un asunto, con «Guía» encendida ---');
await abrirFicha(B);
await abrirFicha(A);
await comprobar('1. con «Guía» apagada no hay botón', pagina.locator('.gd-boton').count(), 0);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));
await comprobar('1. encendida y sin tocar nada, tampoco', pagina.locator('.gd-boton').count(), 0);

await tarea('gx-2').locator('.agi-quitar').click();
await esperar(() => document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('2. quitar una tarea: «Deshacer: quitar «…»» en la línea de la nota', Promise.all([textoBoton(), guion()]), ['Deshacer: quitar «Anotar la petición»', ['[Al recibirla]', 'Recibir la petición', 'Archivar', 'Llamar a la familia']]);
await comprobar('2. el asunto ya no la tiene', textosAsunto(A).then((l) => l.indexOf('Anotar la petición')), -1);
await botonAsunto().click();
await esperar(() => !document.querySelector('#ficha-guia .agi-nota .gd-boton') && document.querySelector('#ficha-guia .agi-frase[data-guia="gx-2"]'));
await comprobar('2. al pulsarlo la tarea vuelve a su sitio, en la guía y en el asunto, y el botón desaparece', Promise.all([guion(), textosAsunto(A), pagina.locator('.gd-boton').count(),
  pagina.locator('#ficha-guia .agi-frase').evaluateAll((l) => l.map((x) => x.value))]),
  [ORIGINAL, ['Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia'], 0, ['Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia']]);

await pagina.fill('#ficha-guia .agi-frase[data-guia="gx-1"]', 'Recibir la solicitud');
await pagina.press('#ficha-guia .agi-frase[data-guia="gx-1"]', 'Tab');
await esperar(() => document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('3. cambiar una frase', textoBoton(), 'Deshacer: cambiar la frase de «Recibir la petición»');
await botonAsunto().click();
await esperar(() => !document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('3. al pulsarlo la frase vuelve (y «Cómo se hace» sigue donde estaba)', Promise.all([guion(), textosAsunto(A)]), [ORIGINAL, ['Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia']]);

await tarea('gx-3').locator('.agi-subir').click();
await esperar(() => document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('4. subir una tarea: «mover «…»»', Promise.all([textoBoton(), guion()]), ['Deshacer: mover «Archivar»', ['[Al recibirla]', 'Recibir la petición', 'Archivar', 'Anotar la petición', 'Llamar a la familia']]);
await botonAsunto().click();
await esperar(() => !document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('4. deshacer vuelve el orden, en la guía y en el asunto', Promise.all([guion(), textosAsunto(A)]), [ORIGINAL, ['Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia']]);

console.log('--- solo el último cambio ---');
await tarea('gx-4').locator('.agi-quitar').click();
await esperar(() => document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await pagina.fill('#ficha-guia .agi-frase[data-guia="gx-2"]', 'Anotar la solicitud');
await pagina.press('#ficha-guia .agi-frase[data-guia="gx-2"]', 'Tab');
await esperar(() => /cambiar la frase/.test((document.querySelector('#ficha-guia .agi-nota .gd-boton') || {}).textContent || ''));
await comprobar('5. con dos cambios seguidos el botón nombra solo el último', textoBoton(), 'Deshacer: cambiar la frase de «Anotar la petición»');
await botonAsunto().click();
await esperar(() => !document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('5. se deshace solo ese; lo anterior sigue hecho y ya no hay otro botón', Promise.all([guion(), pagina.locator('.gd-boton').count()]), [['[Al recibirla]', 'Recibir la petición', 'Anotar la petición', 'Archivar'], 0]);
await ponerGuia(GUIA);
await abrirFicha(B); await abrirFicha(A);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));

console.log('--- el minuto ---');
await tarea('gx-3').locator('.agi-subir').click();
await esperar(() => document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await pagina.clock.fastForward(30000);
await comprobar('6. a los 30 segundos sigue', pagina.locator('.gd-boton').count(), 1);
await pagina.clock.fastForward(31000);
await comprobar('6. pasado el minuto desaparece solo', pagina.locator('.gd-boton').count(), 0);
await ponerGuia(GUIA);
await abrirFicha(B); await abrirFicha(A);
await interruptor().click();
await esperar(() => document.querySelector('#ficha-guia .agi-sw.on'));

console.log('--- otra persona cambia lo mismo ---');
await pagina.fill('#ficha-guia .agi-frase[data-guia="gx-3"]', 'Archivar el expediente');
await pagina.press('#ficha-guia .agi-frase[data-guia="gx-3"]', 'Tab');
await esperar(() => document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await pagina.evaluate(async (t) => { await GuiasDelCentro.cambiarPasos(t, (pasos) => { pasos.filter((x) => x.listaDeTareas)[0].guion.filter((g) => g.id === 'gx-3')[0].texto = 'Lo que puso Diego'; }, { sinLlevar: true }); }, TIPO);
await botonAsunto().click();
await esperar(() => !document.querySelector('#ficha-guia .agi-nota .gd-boton'));
await comprobar('7. aviso ámbar y no se pisa lo suyo', Promise.all([ambar(), guion()]), [['No lo he deshecho: otra persona ha cambiado esa tarea después.'], ['[Al recibirla]', 'Recibir la petición', 'Anotar la petición', 'Lo que puso Diego', 'Llamar a la familia']]);
await ponerGuia(GUIA);

console.log('--- en Ajustes ---');
const abrirAjustes = async () => { pagina.evaluate((t) => GuiasDelCentro.escribir(t, {}), TIPO); await pagina.waitForSelector('#capa:not(.oculto) #gsh-lista .gsh-fila'); };
const filasAjustes = () => pagina.locator('#gsh-lista .gsh-texto').evaluateAll((l) => l.map((x) => x.value));
const botonAjustes = () => pagina.locator('#gsh-deshacer .gd-boton');
const textoAjustes = () => pagina.evaluate(() => { const b = document.querySelector('#gsh-deshacer .gd-boton'); return b ? b.textContent : null; });
const cerrada = () => pagina.waitForFunction(() => document.getElementById('capa').classList.contains('oculto'));
await abrirAjustes();
await comprobar('8. sin tocar nada no hay botón', botonAjustes().count(), 0);
await pagina.locator('#gsh-lista .gsh-fila').nth(3).click();
await pagina.click('#gsh-quitar');
await comprobar('8. quitar: «Deshacer: quitar «…»» junto a «Cancelar»', Promise.all([textoAjustes(), filasAjustes(), pagina.evaluate(() => document.querySelector('#gsh-deshacer').nextElementSibling.id)]), ['Deshacer: quitar «Archivar»', ['Al recibirla', 'Recibir la petición', 'Anotar la petición', 'Llamar a la familia'], 'gsh-cancelar']);
await botonAjustes().click();
await comprobar('8. al pulsarlo la tarea vuelve en su sitio y el botón desaparece', Promise.all([filasAjustes(), botonAjustes().count()]), [['Al recibirla', 'Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia'], 0]);
await pagina.click('#gsh-anadir-rotulo');
await pagina.fill('#gsh-lista .gsh-fila.elegida .gsh-texto', 'Pago');
await pagina.press('#gsh-lista .gsh-fila.elegida .gsh-texto', 'Tab');
await comprobar('9. añadir un rótulo y escribirlo es un solo cambio', textoAjustes(), 'Deshacer: añadir el rótulo «Pago»');
await botonAjustes().click();
await comprobar('9. deshacer lo quita entero', filasAjustes(), ['Al recibirla', 'Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia']);
await pagina.locator('#gsh-lista .gsh-fila').nth(2).click();
await pagina.click('#gsh-subir');
await comprobar('10. subir una tarea', textoAjustes(), 'Deshacer: mover «Anotar la petición»');
await pagina.locator('#gsh-lista .gsh-fila').nth(4).click();
await pagina.click('#gsh-quitar');
await comprobar('10. con dos cambios seguidos solo el último', textoAjustes(), 'Deshacer: quitar «Llamar a la familia»');
await pagina.clock.fastForward(61000);
await comprobar('10. pasado el minuto desaparece', botonAjustes().count(), 0);
await pagina.click('#gsh-cancelar'); await cerrada();
await comprobar('10. «Cancelar» no guarda nada', guion(), ORIGINAL);

console.log('--- «Guardar» en Ajustes ---');
await abrirAjustes();
await pagina.locator('#gsh-lista .gsh-fila').nth(3).click();
await pagina.click('#gsh-quitar');
await pagina.click('#gsh-guardar'); await cerrada();
await esperar(() => [...document.querySelectorAll('#mensajes .mensaje')].some((m) => m.textContent.indexOf('Guía guardada.') === 0 && m.querySelector('.mensaje-boton')));
await comprobar('11. sale «Guía guardada.» con «Deshacer»', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje')].filter((m) => m.querySelector('.mensaje-boton')).map((m) => m.textContent)), ['Guía guardada.Deshacer']);
await comprobar('11. la guía ya está sin la tarea', guion(), ['[Al recibirla]', 'Recibir la petición', 'Anotar la petición', 'Llamar a la familia']);
await pagina.clock.fastForward(20000);
await pagina.locator('#mensajes .mensaje-boton').click();
await esperar((t) => GuiasDelCentro.pasosDe(t).filter((p) => p.listaDeTareas)[0].guion.length === 5 && [...document.querySelectorAll('#mensajes .mensaje.bueno')].some((m) => /como estaba/.test(m.textContent)), TIPO);
await comprobar('11. al pulsarlo (a los 20 s, más de lo que dura un aviso normal) la guía vuelve a como estaba y sale el aviso verde', Promise.all([guion(), pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje.bueno')].map((m) => m.textContent).filter((t) => /como estaba/.test(t)))]), [ORIGINAL, ['He dejado la guía como estaba.']]);
await comprobar('11. ningún asunto abierto ha cambiado', textosAsunto(B), ['Recibir la petición', 'Anotar la petición', 'Archivar', 'Llamar a la familia']);

await abrirAjustes();
await pagina.locator('#gsh-lista .gsh-fila').nth(4).click();
await pagina.click('#gsh-quitar');
await pagina.click('#gsh-guardar'); await cerrada();
await esperar(() => document.querySelector('#mensajes .mensaje-boton'));
await pagina.evaluate(async (t) => { await GuiasDelCentro.cambiarPasos(t, (pasos) => { pasos.filter((x) => x.listaDeTareas)[0].guion.push({ id: 'otra', texto: 'La de Diego' }); }, { sinLlevar: true }); }, TIPO);
await pagina.locator('#mensajes .mensaje-boton').click();
await esperar(() => [...document.querySelectorAll('#mensajes .mensaje.ambar')].length > 0);
await comprobar('12. si otra persona ha cambiado la guía después, no se pisa', Promise.all([ambar(), guion()]), [['No lo he deshecho: otra persona ha cambiado la guía después.'], ['[Al recibirla]', 'Recibir la petición', 'Anotar la petición', 'Archivar', 'La de Diego']]);
await ponerGuia(GUIA);

await comprobar('13. sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallo(s)'); process.exit(1); }
console.log('\nBien: todo en orden.');
