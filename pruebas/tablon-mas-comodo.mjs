/* Prueba en navegador de verdad del «Tablón más cómodo» (fila 815,
   docs/815-TABLON-MAS-COMODO.md): escribir en una línea (Intro pega,
   Mayús+Intro salta de línea, Esc no pega), el cuadro flotante «Más»,
   hasta tres renglones con quién y cuándo, la casilla «Hecha», la nota
   abierta entera con sus botones, «Cambiar» en ese cuadro y el aviso de
   Windows (la API `Notification` se sustituye por una que apunta lo que
   se le pide: el navegador de las pruebas no enseña avisos). */
import { chromium } from 'playwright';
import fs from 'fs';

const fuente = fs.readFileSync(new URL('./navegador.mjs', import.meta.url), 'utf8');
const preparacion = fuente.slice(fuente.indexOf('const preparacion = `') + 'const preparacion = `'.length,
                                 fuente.indexOf('`;\n\nconst DIRECCION'));

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await navegador.newPage({ viewport: { width: 1600, height: 950 } });
/* El navegador sin cabeza no enseña avisos de Windows: se sustituye `Notification` por uno que apunta lo que se le pide. */
await pagina.addInitScript(() => {
  window.__notif = { pedido: 0, creadas: [], permiso: 'default' };
  function N(titulo, op) { window.__notif.creadas.push({ titulo: titulo, cuerpo: op.body, tag: op.tag, cerrada: false }); const e = window.__notif.creadas[window.__notif.creadas.length - 1]; this.close = () => { e.cerrada = true; }; }
  Object.defineProperty(N, 'permission', { get: () => window.__notif.permiso });
  N.requestPermission = () => { window.__notif.pedido++; return Promise.resolve(window.__notif.permiso); };
  window.Notification = N;
});
const errores = [];
pagina.on('console', m => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript(preparacion);
await pagina.goto(process.env.DIRECCION || 'http://localhost:8123/index.html');

let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const tablon = () => pagina.evaluate(async () => {
  const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR');
  const h = await g.getFileHandle('tablon.json');
  return JSON.parse(await (await h.getFile()).text()).notas;
});

await pagina.click('#btn-abiertos');
await pagina.click('#btn-archivo');
await pagina.fill('#campo-usuario', 'Ana');
await pagina.waitForSelector('#btn-entrar:not([disabled])');
await pagina.evaluate(async () => {
  await window.__disco.abiertos.getDirectoryHandle('260901 MATRICULA 26-27 Alguien 1140233', { create: true });
  const g = await window.__disco.abiertos.getDirectoryHandle('_GESTOR', { create: true });
  const f = await g.getFileHandle('estado-migrado.json', { create: true });
  const w = await f.createWritable(); await w.write('{}'); await w.close();
  const ayer = new Date(Date.now() - 86400000).toISOString(), antigua = new Date(Date.now() - 20 * 86400000).toISOString();
  const nota = (id, texto, autor, creado, extra) => Object.assign({ id, texto, color: 'amarillo', autor, creado, para: '', hora: '', antes: 0, atendido: [], privada: false, hecha: false, hechaPor: '', hechaEl: '' }, extra || {});
  const t = await g.getFileHandle('tablon.json', { create: true });
  const w2 = await t.createWritable();
  await w2.write(JSON.stringify({ notas: [
    nota('l1', 'Una nota muy larga para ver los renglones. '.repeat(14), 'Diego', new Date().toISOString()),
    nota('a1', 'Nota de ayer', 'Francisco', ayer),
    nota('v1', 'Nota antigua', 'Diego', antigua)
  ] }));
  await w2.close();
});
await pagina.click('#btn-entrar');
await pagina.waitForSelector('#aplicacion:not(.oculto)');
await pagina.waitForTimeout(700);
if (await pagina.locator('#tablon-plegado').count()) await pagina.click('#tablon-plegado');
await pagina.waitForSelector('#tablon-texto');

console.log('--- 1) escribir no mueve la lista ni despliega nada ---');
const alto = () => pagina.evaluate(() => Math.round(document.getElementById('tablon').getBoundingClientRect().height));
const antes = await alto();
const yLista = () => pagina.evaluate(() => { const e = document.querySelector('#pantalla-abiertos table, #pantalla-abiertos .lista, #pantalla-abiertos .tabla-asuntos'); return e ? Math.round(e.getBoundingClientRect().top) : -1; });
const y0 = await yLista();
await pagina.click('#tablon-texto');
await pagina.keyboard.type('Llamar al director sobre el comedor', { delay: 5 });
await comprobar('el tablón no crece al escribir', alto(), antes);
await comprobar('la lista de asuntos no se mueve', yLista(), y0);
await comprobar('no hay colores, día ni «Pegar la nota» debajo', pagina.evaluate(() => document.querySelectorAll('#tablon .tablon-color, #tablon #tablon-para, #tablon .tablon-pegar').length), 0);
await comprobar('al final de la línea hay un botón «Más»', pagina.locator('#tablon #tablon-mas').textContent(), 'Más');

console.log('--- 2) Intro pega, Mayús+Intro salta de línea, Esc no pega ---');
await pagina.keyboard.press('Shift+Enter');
await pagina.keyboard.type('y el transporte');
await comprobar('Mayús+Intro hace un salto de línea', pagina.inputValue('#tablon-texto'), 'Llamar al director sobre el comedor\ny el transporte');
await comprobar('y el campo pasa a dos renglones', pagina.evaluate(() => document.getElementById('tablon-texto').rows), 2);
await pagina.keyboard.press('Escape');
await pagina.waitForTimeout(300);
await comprobar('Esc no la pega: sigue a medias', tablon().then(l => l.length), 3);
await comprobar('y el texto sigue en el campo', pagina.inputValue('#tablon-texto'), 'Llamar al director sobre el comedor\ny el transporte');
await pagina.click('#tablon-texto');
await pagina.keyboard.press('Enter');
await pagina.waitForTimeout(500);
await comprobar('Intro la pega, con salto de línea y con su autora', tablon().then(l => l.filter(n => /comedor/.test(n.texto)).map(n => [n.texto, n.autor, n.para, n.hora])), [['Llamar al director sobre el comedor\ny el transporte', 'Ana', '', '']]);
await comprobar('el campo queda vacío y de un renglón', pagina.evaluate(() => [document.getElementById('tablon-texto').value, document.getElementById('tablon-texto').rows]), ['', 1]);

console.log('--- 3) el cuadro «Más» ---');
await pagina.click('#tablon-texto');
await pagina.keyboard.type('Reunión con la inspectora');
const y1 = await yLista();
await pagina.click('#tablon-mas');
await comprobar('«Más» abre un cuadro', pagina.locator('#tablon-mas-panel').isVisible(), true);
await comprobar('flota por encima: no empuja la lista', yLista(), y1);
await comprobar('cuelga de <body>, no del tablón', pagina.evaluate(() => document.getElementById('tablon-mas-panel').parentNode === document.body), true);
await comprobar('cada casilla con su nombre', pagina.evaluate(() => ['tablon-para', 'tablon-hora', 'tablon-solo-mia'].map(id => { const l = document.getElementById(id).closest('label'); return l ? l.textContent.trim() : ''; })), ['Día', 'Hora', 'Solo para mí']);
await comprobar('tiene Día, Hora, Avisar, Solo para mí, Color y «Pegar la nota»',
  pagina.evaluate(() => { const t = document.getElementById('tablon-mas-panel').textContent; return ['Día', 'Hora', 'Avisar', 'Solo para mí', 'Color', 'Pegar la nota'].map(x => t.indexOf(x) !== -1); }), [true, true, true, true, true, true]);
await comprobar('sin día, la hora no se puede poner y «Avisar» no se ve', pagina.evaluate(() => [document.getElementById('tablon-hora').disabled, document.getElementById('tablon-antes').offsetParent === null]), [true, true]);
const dia = await pagina.evaluate(() => { const d = new Date(Date.now() + 86400000), z = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); });
await pagina.fill('#tablon-para', dia);
await pagina.fill('#tablon-hora', '10:30');
await comprobar('con día y hora, «Avisar» sale con 15 minutos antes', pagina.evaluate(() => [document.getElementById('tablon-antes').offsetParent !== null, document.getElementById('tablon-antes').value]), [true, '15']);
await pagina.locator('#tablon-mas-panel .tablon-color.color-azul').click();
await pagina.locator('#tablon-solo-mia').check();
await pagina.keyboard.press('Escape');
await comprobar('Esc cierra el cuadro', pagina.locator('#tablon-mas-panel').count(), 0);
await comprobar('y la nota sigue sin pegar', tablon().then(l => l.length), 4);
await pagina.click('#tablon-mas');
await comprobar('lo elegido se conserva al volver a abrir', pagina.evaluate(() => [document.getElementById('tablon-para').value, document.getElementById('tablon-hora').value, document.getElementById('tablon-solo-mia').checked]), [dia, '10:30', true]);
await pagina.mouse.click(5, 400);
await comprobar('pulsar fuera lo cierra', pagina.locator('#tablon-mas-panel').count(), 0);
await comprobar('el texto sigue en el campo tras repintar', pagina.evaluate(() => { App.pintarAbiertos(); return document.getElementById('tablon-texto').value; }), 'Reunión con la inspectora');
await comprobar('(permiso de avisos de Windows: todavía no se ha pedido)', pagina.evaluate(() => window.__notif.pedido), 0);
await pagina.click('#tablon-mas');
await pagina.click('#tablon-pegar');
await pagina.waitForTimeout(500);
await comprobar('«Pegar la nota» guarda día, hora, aviso, color y «Solo para mí»',
  tablon().then(l => l.filter(n => /inspectora/.test(n.texto)).map(n => [n.para, n.hora, n.antes, n.color, n.privada])), [[dia, '10:30', 15, 'azul', true]]);
await comprobar('el cuadro se cierra al pegar', pagina.locator('#tablon-mas-panel').count(), 0);
await comprobar('al pegar una nota con hora se pide el permiso de los avisos, una vez', pagina.evaluate(() => window.__notif.pedido), 1);

console.log('--- 4) leer las notas ---');
await comprobar('hay una casilla delante de cada nota', pagina.evaluate(() => [...document.querySelectorAll('#tablon .tablon-fila-compacta')].every(f => !!f.querySelector('input[type=checkbox]'))), true);
await comprobar('la nota larga enseña tres renglones y se corta',
  pagina.evaluate(() => { const t = document.querySelector('.tablon-fila-compacta[data-nota="l1"] .tablon-fila-compacta-texto'); const r = t.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(t).lineHeight); return [Math.round(r.height / lh), t.scrollHeight > t.clientHeight + 1]; }), [3, true]);
await comprobar('debajo, quién la escribió y cuándo («Diego · hoy …»)', pagina.locator('.tablon-fila-compacta[data-nota="l1"] .tablon-fila-compacta-quien').textContent().then(t => /^Diego · hoy \d{1,2}:\d\d$/.test(t)), true);
await comprobar('«Francisco · ayer»', pagina.locator('.tablon-fila-compacta[data-nota="a1"] .tablon-fila-compacta-quien').textContent(), 'Francisco · ayer');
await pagina.click('.tablon-ver-mas');
await pagina.waitForSelector('.tablon-overlay');
await comprobar('«Diego · DD/MM» para una antigua (en la lista entera)', pagina.locator('.tablon-overlay .tablon-fila-compacta[data-nota="v1"] .tablon-fila-compacta-quien').textContent().then(t => /^Diego · \d\d\/\d\d(\/\d{4})?$/.test(t)), true);
await pagina.click('.tablon-overlay-cerrar');
await comprobar('ya no hay menú ⋮ en las notas', pagina.locator('#tablon .tablon-fila-compacta .fila-menu-btn').count(), 0);

console.log('--- 5) la casilla «Hecha» ---');
await pagina.locator('.tablon-fila-compacta[data-nota="a1"] input[type=checkbox]').check();
await pagina.waitForTimeout(500);
await comprobar('la nota queda hecha', tablon().then(l => l.filter(n => n.id === 'a1').map(n => [n.hecha, n.hechaPor])), [[true, 'Ana']]);
await comprobar('y sale de la lista', pagina.locator('#tablon .tablon-fila-compacta[data-nota="a1"]').count(), 0);
await pagina.click('.tablon-ver-mas');
await pagina.waitForSelector('.tablon-overlay');
await pagina.click('.tablon-ver-hechas');
await comprobar('«Ver las hechas» la enseña, con su casilla marcada', pagina.locator('.tablon-overlay .tablon-fila-compacta[data-nota="a1"] input').isChecked(), true);
await pagina.locator('.tablon-overlay .tablon-fila-compacta[data-nota="a1"] input').uncheck();
await pagina.waitForTimeout(500);
await comprobar('desmarcarla la devuelve al tablón', tablon().then(l => l.filter(n => n.id === 'a1').map(n => n.hecha)), [false]);

console.log('--- 6) pulsar una nota la abre entera ---');
await pagina.keyboard.press('Escape');
await pagina.waitForTimeout(200);
await pagina.evaluate(() => { const o = document.querySelector('.tablon-overlay'); if (o) TablonCompactoNucleo.alternarTodas(); });
await pagina.click('.tablon-fila-compacta[data-nota="l1"] .tablon-fila-compacta-texto');
await comprobar('se abre un cuadro con el texto entero', pagina.evaluate(() => { const c = document.querySelector('.tablon-nota-caja .papel-texto'); return !!c && c.textContent.length > 500 && c.scrollHeight <= c.clientHeight + 1; }), true);
await comprobar('con quién y cuándo', pagina.locator('.tablon-nota-caja .papel-pie').textContent().then(t => /^Diego · hoy/.test(t)), true);
await comprobar('y sus botones a la vista', pagina.evaluate(() => [...document.querySelectorAll('.tablon-nota-caja .papel-botones button')].map(b => b.textContent)), ['Hecha', 'Cambiar', 'A asunto', 'Borrar']);
await comprobar('el cuadro cuelga de <body>', pagina.evaluate(() => document.getElementById('tablon-nota-fondo').parentNode === document.body), true);
await comprobar('aguanta un repintado de Inicio', pagina.evaluate(() => { App.pintarAbiertos(); return !!document.querySelector('.tablon-nota-caja'); }), true);
await pagina.keyboard.press('Escape');
await comprobar('Esc lo cierra', pagina.locator('.tablon-nota-caja').count(), 0);
await pagina.click('.tablon-fila-compacta[data-nota="l1"] .tablon-fila-compacta-texto');
await pagina.click('#tablon-nota-cerrar');
await comprobar('✕ lo cierra', pagina.locator('.tablon-nota-caja').count(), 0);
await pagina.click('.tablon-fila-compacta[data-nota="l1"] .tablon-fila-compacta-texto');
await pagina.mouse.click(5, 600);
await comprobar('pulsar fuera lo cierra', pagina.locator('.tablon-nota-caja').count(), 0);

console.log('--- 7) «Cambiar» en el mismo cuadro ---');
await pagina.click('.tablon-ver-mas');
await pagina.click('.tablon-overlay .tablon-fila-compacta[data-nota="v1"] .tablon-fila-compacta-texto');
await comprobar('desde la lista entera también se abre la nota, sin cerrar la lista', pagina.evaluate(() => [!!document.querySelector('.tablon-nota-caja'), !!document.querySelector('.tablon-overlay')]), [true, true]);
await pagina.getByRole('button', { name: 'Cambiar', exact: true }).click();
await comprobar('salen texto, día, hora, aviso, «Solo para mí» y color',
  pagina.evaluate(() => ['textarea.campo', '#papel-para', '#papel-hora', '#papel-antes', '#papel-solo-mia', '.tablon-color'].map(s => !!document.querySelector('.tablon-nota-caja ' + s))), [true, true, true, true, true, true]);
await pagina.fill('.tablon-nota-caja textarea.campo', 'Nota antigua, cambiada');
await pagina.fill('#papel-para', dia);
await pagina.fill('#papel-hora', '09:00');
await pagina.locator('.tablon-nota-caja .tablon-color.color-verde').click();
await comprobar('esperando más de 12 s (con Inicio repintándose) no se pierde lo escrito', pagina.evaluate(() => new Promise(r => setTimeout(() => { App.pintarAbiertos(); r(document.querySelector('.tablon-nota-caja textarea.campo').value); }, 12000))), 'Nota antigua, cambiada');
await pagina.getByRole('button', { name: 'Guardar', exact: true }).click();
await pagina.waitForTimeout(600);
await comprobar('Guardar deja texto, día, hora y color nuevos', tablon().then(l => l.filter(n => n.id === 'v1').map(n => [n.texto, n.para, n.hora, n.color])), [['Nota antigua, cambiada', dia, '09:00', 'verde']]);
await comprobar('y el cuadro sigue abierto, ya sin escribir', pagina.evaluate(() => [!!document.querySelector('.tablon-nota-caja .papel-botones'), !document.querySelector('.tablon-nota-caja textarea.campo')]), [true, true]);
await pagina.getByRole('button', { name: 'Hecha', exact: true }).click();
await pagina.waitForTimeout(500);
await comprobar('«Hecha» en el cuadro la marca y lo cierra', pagina.evaluate(() => !document.querySelector('.tablon-nota-caja')).then(async c => [c, (await tablon()).filter(n => n.id === 'v1').map(n => n.hecha)[0]]), [true, true]);

console.log('--- 8) el aviso de Windows ---');
await pagina.evaluate(() => { window.__notif.permiso = 'granted'; });
const ya = await pagina.evaluate(() => { const d = new Date(Date.now() - 60000), z = (x) => String(x).padStart(2, '0'); return { dia: d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()), hora: z(d.getHours()) + ':' + z(d.getMinutes()) }; });
await pagina.evaluate(async (ya) => {
  await Tablon.cambiar(function (lista) { lista.push({ id: 'av1', texto: 'Subir las notas a Séneca', color: 'amarillo', autor: 'Luis', creado: new Date().toISOString(), para: ya.dia, hora: ya.hora, antes: 0, atendido: [], privada: false, hecha: false, hechaPor: '', hechaEl: '' }); return lista; });
}, ya);
await pagina.evaluate(() => TablonAvisos.revisar());
await pagina.waitForTimeout(500);
await comprobar('sale la ventana de dentro de la app', pagina.evaluate(() => !!document.getElementById('tablon-aviso')), true);
await comprobar('y a la vez un aviso de Windows con «Aviso del tablón» y el texto', pagina.evaluate(() => window.__notif.creadas.map(c => [c.titulo, c.cuerpo])), [['Aviso del tablón', 'Subir las notas a Séneca']]);
await pagina.click('#tablon-aviso-entendido');
await comprobar('«Entendido» cierra el aviso de Windows', pagina.evaluate(() => window.__notif.creadas.map(c => c.cerrada)), [true]);
await pagina.evaluate(() => { window.__notif.permiso = 'denied'; });
await pagina.click('#tablon-mas');
await pagina.fill('#tablon-para', dia);
await pagina.fill('#tablon-hora', '11:00');
await comprobar('sin permiso, el cuadro dice que los avisos de Windows están desactivados', pagina.locator('.tablon-mas-windows').evaluate(e => [!e.hidden, e.textContent]), [true, 'Los avisos de Windows están desactivados en este ordenador']);
await pagina.keyboard.press('Escape');

console.log('--- 9) todo lo demás sigue ---');
await comprobar('el tablón se sigue plegando a una línea', pagina.evaluate(() => { TablonCompactoNucleo.S.borradorFecha = ''; TablonCompactoNucleo.S.borradorHora = ''; document.getElementById('tablon-pliega').click(); return !!document.getElementById('tablon-plegado'); }), true);
await comprobar('y al plegarlo no queda ningún cuadro suelto', pagina.evaluate(() => !document.getElementById('tablon-mas-panel') && !document.getElementById('tablon-nota-fondo')), true);

if (errores.length) { fallos++; console.log('ERRORES EN LA CONSOLA:\n' + errores.join('\n')); }
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
await navegador.close();
process.exit(fallos ? 1 : 0);
