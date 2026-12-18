/* Fila 1008 (docs/1008-PASAR-A-ADMINISTRACIONES-DESDE-LA-FICHA.md): pasar a Administraciones una ficha del personal hecha a mano.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&pasar=1): «DTMa EDU-SG RRHH» (a mano; en realidad un departamento de la
   «Delegación de Mentira», con un asunto abierto y una carpeta archivada) y «Ayuntamiento Falso P2900700D» (a mano, organismo nuevo,
   con un asunto abierto). Todo inventado.

   1. El botón «Pasar a Administraciones…» sale en la ficha hecha a mano y no en la de Séneca.
   2. «A una que ya existe»: se busca escribiendo la Delegación y su departamento; la ventana dice cuántos asuntos pasan.
   3. Pasar: el asunto abierto lleva el nombre de la Delegación y su departamento; el archivado está en la carpeta de la Delegación;
      la ficha ya no sale en Personal; se abre la de la Delegación; no se crea un organismo repetido.
   4. «A una nueva»: queda dada de alta en Administraciones con su nombre corto y sus asuntos pasan.
   5. Ajustes › Mantenimiento: una fila gana «A una que ya existe…».
   Fila 1017: lo mismo al pasar desde Mantenimiento (5c).
   Fila 1015: la carpeta vieja con solo un fichero oculto de sincronización se quita sin aviso; con un fichero de verdad se queda y avisa en ámbar. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&pasar=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1400, height: 900 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.PersonalAAdministracionesVentana, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

const nombresPersonal = () => pagina.evaluate(async () => { Datos.olvidar(); return (await Datos.cargar(App.E.datos, 'PERSONAL')).lista.map((p) => p.nombre); });
const abiertos = (rx) => pagina.evaluate(async (r) => (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((n) => new RegExp(r).test(n)), rx);
const archivo = (cat, tercero) => pagina.evaluate(async ([c, t]) => {
  try { const d = await (await App.E.archivo.getDirectoryHandle(c)).getDirectoryHandle(t); return (await Carpetas.subcarpetas(d)).map((x) => x.nombre).sort(); }
  catch (e) { return null; }
}, [cat, tercero]);
const organismos = () => pagina.evaluate(async () => { await Administraciones.leer(App.E.datos); return Administraciones.enMemoria().organismos.map((o) => o.corto); });

async function abrirFicha(nombre) {
  await pagina.evaluate(() => { document.getElementById('filtro-personas').value = 'PERSONAL'; App.ir('personas'); App.pintarPersonas(); });
  await pagina.waitForSelector('#pantalla-personas:not(.oculto)');
  await pagina.waitForTimeout(300);
  await pagina.locator('#lista-personas .resultado').filter({ hasText: nombre }).first().click();
  await pagina.waitForFunction((n) => { const e = document.querySelector('.fp-cabecera .vt-nombre'); return e && e.textContent.indexOf(n) !== -1; }, nombre);
}

console.log('--- 1. el botón ---');
await abrirFicha('DTMa EDU-SG RRHH');
await comprobar('1a. la ficha hecha a mano tiene «Pasar a Administraciones…»', pagina.locator('#pasar-a-administraciones').count(), 1);
await comprobar('1b. parte con un asunto abierto y una carpeta archivada', [(await abiertos('DTMa')).length, (await archivo('PERSONAL', 'DTMa EDU-SG RRHH') || []).length], [1, 1]);
const deSeneca = await pagina.evaluate(async () => (await Datos.cargar(App.E.datos, 'PERSONAL')).lista.filter((p) => p.deSeneca !== false && p.enElCentro)[0].nombre);
await abrirFicha(deSeneca);
await comprobar('1c. una de Séneca no lo tiene', pagina.locator('#pasar-a-administraciones').count(), 0);

console.log('--- 2. a una que ya existe ---');
await abrirFicha('DTMa EDU-SG RRHH');
await pagina.click('#pasar-a-administraciones');
await pagina.waitForSelector('#ad-buscar');
await comprobar('2a. el título lleva el nombre', pagina.locator('#cuadro-titulo').textContent(), '¿A qué Administración pasa «DTMa EDU-SG RRHH»?');
await comprobar('2b. «Pasar» está apagado hasta elegir', pagina.evaluate(() => document.getElementById('cuadro-aceptar').disabled), true);
await pagina.fill('#ad-buscar', 'delegacion');
await pagina.locator('#ad-res button').filter({ hasText: 'Delegación de Mentira' }).first().click();
await pagina.waitForSelector('#ad-dep-buscar');
await pagina.fill('#ad-dep-buscar', 'recursos');
await pagina.locator('#ad-dep-res button').filter({ hasText: 'Recursos Humanos' }).first().click();
await pagina.waitForFunction(() => /Pasan a/.test(document.getElementById('pa-resumen').textContent));
const r = await pagina.locator('#pa-resumen').innerText();
await comprobar('2c. dice cuántos asuntos pasan, a quién y con qué departamento', [r.indexOf('Delegación de Mentira') !== -1, r.indexOf('1 asunto abierto y 1 cerrado') !== -1, r.indexOf('Recursos Humanos') !== -1], [true, true, true]);
await comprobar('2d. «Pasar» y «Cancelar» a la vista', pagina.evaluate(() => [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-aceptar').disabled, !document.getElementById('cuadro-cancelar').classList.contains('oculto')]), ['Pasar', false, true]);

console.log('--- 3. pasar ---');
const orgsAntes = (await organismos()).length;
/* Fila 1016: el traslado se alarga un poco y se cuentan las veces que se reconstruye el índice entero (no debe pasar nunca). */
await pagina.evaluate(() => {
  window.__construir = 0;
  const c = IndiceArchivo.construir; IndiceArchivo.construir = function () { window.__construir++; return c.apply(this, arguments); };
  const p = PersonalAAdministraciones.pasar; PersonalAAdministraciones.pasar = async function () { await new Promise((r) => setTimeout(r, 1500)); return p.apply(this, arguments); };
});
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => { const a = document.getElementById('cuadro-aceptar'); return a && a.textContent === 'Pasando…' && a.disabled; }, null, { timeout: 5000 });
await comprobar('3-. mientras pasa se ve «Pasando…», con el botón apagado y sin «Cancelar»', pagina.evaluate(() => [document.getElementById('cuadro-titulo').textContent, document.getElementById('cuadro-cancelar').classList.contains('oculto')]), ['Pasando…', true]);
await pagina.waitForFunction(() => { const e = document.querySelector('.fp-cabecera .vt-nombre'); return e && e.textContent.indexOf('Delegación de Mentira') !== -1; }, null, { timeout: 30000 });
await comprobar('3a. se abre la ficha de la Delegación', pagina.locator('.fp-cabecera .vt-nombre').textContent(), 'Delegación de Mentira');
await comprobar('3b. ya no sale en Personal', (await nombresPersonal()).filter((n) => /DTMa/.test(n)), []);
await comprobar('3c. el asunto abierto lleva el nombre de la Delegación', (await abiertos('Delegaci')).length >= 1 && (await abiertos('DTMa')).length === 0, true);
await comprobar('3d. su ficha lleva la categoría y el departamento', pagina.evaluate(async () => {
  const n = (await Carpetas.subcarpetas(App.E.abiertos)).map((c) => c.nombre).filter((x) => /Delegaci/.test(x))[0];
  const f = App.E.registro.asuntos[n] || {};
  return [f.categoria, f.tercero, f.departamento && f.departamento.nombre];
}), ['ADMINISTRACIONES', 'Delegación de Mentira', 'Recursos Humanos']);
for (let i = 0; i < 40 && (await archivo('PERSONAL', 'DTMa EDU-SG RRHH')) !== null; i++) await pagina.waitForTimeout(250);
await comprobar('3d2. salió el aviso verde y no se reconstruyó el índice entero', pagina.evaluate(() => [window.__construir, [...document.querySelectorAll('#mensajes .mensaje.bueno')].some((m) => /pasa a Administraciones/.test(m.textContent))]), [0, true]);
await comprobar('3e. la vieja carpeta del archivo desaparece', await archivo('PERSONAL', 'DTMa EDU-SG RRHH'), null);
await comprobar('3e2. el fichero oculto de sincronización no impidió quitarla y no sale aviso ámbar', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje.ambar')].map((m) => m.textContent).filter((t) => /ARCHIVO/.test(t))), []);
await comprobar('3f. la carpeta archivada de la Delegación no está vacía', (await archivo('ADMINISTRACIONES', 'Delegación de Mentira') || []).length >= 1, true);
await comprobar('3g. no se ha creado otro organismo', (await organismos()).length, orgsAntes);

console.log('--- 4. a una nueva ---');
await abrirFicha('Ayuntamiento Falso');
await pagina.click('#pasar-a-administraciones');
await pagina.waitForSelector('#pa-corto', { state: 'attached' });
await pagina.check('input[name="pa-modo"][value="nueva"]');
await pagina.waitForFunction(() => /Pasan a/.test(document.getElementById('pa-resumen').textContent));
await comprobar('4a. propone el nombre corto sin el código', pagina.inputValue('#pa-corto'), 'Ayuntamiento Falso');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => !document.getElementById('pasar-a-administraciones') && Administraciones.enMemoria().organismos.some((o) => o.corto === 'Ayuntamiento Falso'), null, { timeout: 30000 });
await comprobar('4a2. se abre la ficha de la nueva, con su botón de pasar ya fuera', pagina.evaluate(() => [document.querySelector('.fp-cabecera .vt-nombre').textContent, !document.getElementById('pasar-a-administraciones')]), ['Ayuntamiento Falso', true]);
await pagina.waitForTimeout(1500);
await comprobar('4b. queda dada de alta en Administraciones', (await organismos()).indexOf('Ayuntamiento Falso') !== -1, true);
await comprobar('4c. su asunto abierto pasa a su nombre', [(await abiertos('Ayuntamiento Falso')).length, (await abiertos('P2900700D')).length], [1, 0]);
await comprobar('4e. con un fichero de verdad dentro, la carpeta vieja se queda', (await archivo('PERSONAL', 'Ayuntamiento Falso P2900700D')) !== null, true);
await comprobar('4f. y sale el aviso ámbar con su nombre', pagina.evaluate(() => [...document.querySelectorAll('#mensajes .mensaje.ambar')].map((m) => m.textContent)), ['La carpeta «Ayuntamiento Falso P2900700D» del ARCHIVO no se ha quitado porque aún tiene cosas dentro.']);
await comprobar('4d. ya no sale en Personal', (await nombresPersonal()).filter((n) => /Ayuntamiento Falso/.test(n)), []);

console.log('--- 5. Ajustes › Mantenimiento ---');
await pagina.evaluate(() => { App.ir('ajustes'); });
await pagina.waitForTimeout(500);
await comprobar('5a. la herramienta ofrece «A una que ya existe…»', pagina.evaluate(async () => {
  await AdministracionesTraer.pintar();
  return document.querySelectorAll('.adm-traer-existe').length > 0;
}), true);

await comprobar('5b. pasar uno de Empresas/Otros a una que ya existe: no se da de alta otra y sus asuntos van a ella', pagina.evaluate(async () => {
  const cs = (await AdministracionesTraer.candidatos()).filter((c) => c.abiertos);
  if (!cs.length) return 'sin candidatos con asuntos';
  const c = cs[0], o = Administraciones.enMemoria().organismos.filter((x) => x.id === 'org-demo2')[0];
  const antes = Administraciones.enMemoria().organismos.length;
  const r = await AdministracionesTraer.pasarUno(c, { existente: { org: o, dep: null } });
  await Administraciones.leer(App.E.datos);
  const nombres = (await Carpetas.subcarpetas(App.E.abiertos)).map((x) => x.nombre);
  return [Administraciones.enMemoria().organismos.length === antes, r.abiertos === c.abiertos, nombres.filter((n) => n.slice(-14) === 'Servicio de Prueba'.slice(-14) || /Servicio de Prueba/.test(n)).length >= c.abiertos];
}), [true, true, true]);
/* Fila 1017: lo mismo desde Mantenimiento: la carpeta vieja del ARCHIVO se quita (aunque lleve un fichero oculto de sincronización),
   se avisa si no se puede, y el índice entero no se reconstruye. */
await comprobar('5c. pasar desde Mantenimiento quita la carpeta vieja del ARCHIVO, sin reconstruir el índice entero', pagina.evaluate(async () => {
  await App.verAbiertos();
  const cs = (await AdministracionesTraer.candidatos()).filter((c) => c.abiertos);
  if (!cs.length) return 'sin candidatos con asuntos';
  const c = cs[0], o = Administraciones.enMemoria().organismos.filter((x) => x.id === 'org-demo1')[0];
  const cat = await Carpetas.crear(App.E.archivo, c.categoria);
  const ter = await Carpetas.crear(cat, c.tercero);
  await Carpetas.crear(ter, '250101 A25-0900 CERT. NOTAS');
  await Carpetas.escribirTexto(ter, 'desktop.ini', '[.ShellClassInfo]');
  let construir = 0;
  const original = IndiceArchivo.construir; IndiceArchivo.construir = function () { construir++; return original.apply(this, arguments); };
  const r = await AdministracionesTraer.pasar([{ candidato: c, elegido: { existente: { org: o, dep: null } } }]);
  const quedaAntes = await Carpetas.existe(cat, c.tercero);
  const d = await r.despues();
  IndiceArchivo.construir = original;
  if (!r.hechos.length) return JSON.stringify(r.fallidos);
  return [r.hechos.length, r.hechos[0].archivados, quedaAntes, await Carpetas.existe(cat, c.tercero), d.carpetasViejas.map((v) => v.quitada), d.fallos, construir];
}), [1, 1, true, false, [true], [], 0]);
await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
