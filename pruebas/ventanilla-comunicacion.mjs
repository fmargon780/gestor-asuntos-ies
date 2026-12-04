/* Prueba de la fila 826 (docs/826-COMUNICACION-DE-LA-VENTANILLA.md): la comunicación de la Ventanilla Electrónica.
   Copia de pruebas (demo), Chromium real. Juego de datos: js/demo/datos-ventanilla-comunicacion.js (tres asuntos «RECLAMACIÓN VENTANILLA»). */
import { chromium } from 'playwright';

const BASE = process.env.DIRECCION || 'http://localhost:8123/index.html';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
const p = await navegador.newPage({ viewport: { width: 1700, height: 1100 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);
const limpio = (t) => (t || '').replace(/\s+/g, ' ').trim();
const asunto = (nom) => p.evaluate((n) => Object.keys(App.E.registro.asuntos).find((k) => k.indexOf(n) !== -1), nom);
const ficheros = (nombre) => p.evaluate(async (n) => (await Carpetas.ficheros(await ElegirAsunto.carpetaDelAsunto(n, App.E.registro.asuntos[n]))).map((f) => f.nombre).sort(), nombre);

console.log('--- 1. función pura: emparejar ---');
await comprobar('1a. con dos PDF del mismo sello, el que se parece al documento es el documento', p.evaluate(() => {
  const sello = { tipo: 'S', anio: '26', serie: 'M', numero: '0900', todos: [] };
  const r = VentanillaComunicacion.emparejar(
    [{ nombre: 'a.pdf', sello, texto: 'Comunicación de la Ventanilla', paginas: 1 }, { nombre: 'b.pdf', sello, texto: 'Resolución de la reclamación de Inglés', paginas: 2 }],
    { documentos: {} }, [{ numero: '0007', nombre: 'doc 0007.pdf', texto: 'Resolución de la reclamación de Inglés' }]);
  return r.map((h) => [h.documento && h.documento.nombre, h.comunicacion.nombre, h.numeroDoc]);
}), [['b.pdf', 'a.pdf', '0007']]);
await comprobar('1b. si el documento ya tenía ese registro de salida, el PDF es la comunicación', p.evaluate(() => {
  const sello = { tipo: 'S', anio: '26', serie: 'M', numero: '0900', todos: [] };
  const cod = Nombres.codigoRegistro({ ano: '26', sentido: 'S', modo: 'M', numero: '0900' });
  const r = VentanillaComunicacion.emparejar([{ nombre: 'a.pdf', sello, texto: '', paginas: 1 }],
    { documentos: { '0007': { registros: [{ codigo: cod, sentido: 'S' }] } } }, []);
  return r.map((h) => [h.documento, h.comunicacion.nombre, h.numeroDoc]);
}), [[null, 'a.pdf', '0007']]);
await comprobar('1c. un solo PDF con sello de salida sin documento registrado: no se toca', p.evaluate(() => {
  const sello = { tipo: 'S', anio: '26', serie: 'M', numero: '0901', todos: [] };
  return VentanillaComunicacion.emparejar([{ nombre: 'a.pdf', sello, texto: '', paginas: 1 }], { documentos: {} }, [{ numero: '0007', nombre: 'x.pdf', texto: '' }]).length;
}), 0);

console.log('--- 2. el asunto con la comunicación ya guardada ---');
const a1 = await asunto('Barea Solís');
await p.evaluate((n) => Navegacion.abrirAbierto(n), a1);
await p.waitForSelector('#pantalla-asunto:not(.oculto)', { timeout: 10000 });
await p.waitForSelector('.tp-comunicacion', { timeout: 15000 });
await comprobar('2a. la tarea sale «Enviado» con «Ver la comunicación»', p.locator('.tp-comunicacion').count(), 1);
await comprobar('2b. el texto del botón', p.locator('.tp-comunicacion').first().innerText().then(limpio), 'Ver la comunicación');
await comprobar('2c. la tarea de papel dice «Enviado»', p.locator('.tp-recorrido').first().innerText().then((t) => /Enviado/.test(t)), true);
const nuevaVentana = p.context().waitForEvent('page', { timeout: 8000 }).catch(() => null);
await p.locator('.tp-comunicacion').first().click();
const v = await nuevaVentana;
await comprobar('2d. «Ver la comunicación» abre el PDF', !!v, true);
if (v) await v.close();

console.log('--- 3. el Registro del asunto ---');
await p.evaluate((n) => { try { FichaTarjetas.abrirAlEntrar('notas'); } catch (e) {} Navegacion.abrirAbierto(n); }, a1);
await p.waitForSelector('button.nota-boton >> visible=true', { timeout: 15000 });
await comprobar('3a. el Registro tiene «Abrir la comunicación»', p.locator('button.nota-boton', { hasText: 'Abrir la comunicación' }).count(), 1);
await comprobar('3b. y «Es el documento, no la comunicación»', p.locator('button.nota-boton', { hasText: 'Es el documento, no la comunicación' }).count(), 1);
const abierta = p.context().waitForEvent('page', { timeout: 8000 }).catch(() => null);
await p.locator('button.nota-boton', { hasText: 'Abrir la comunicación' }).click();
const v2 = await abierta;
await comprobar('3c. «Abrir la comunicación» abre el PDF', !!v2, true);
if (v2) await v2.close();

console.log('--- 4. dos PDF con el mismo sello dentro de la carpeta: se colocan solos ---');
const a3 = await asunto('Cano Ibáñez');
await p.evaluate((n) => Navegacion.abrirAbierto(n), a3);
await p.waitForSelector('#pantalla-asunto:not(.oculto)', { timeout: 10000 });
for (let i = 0; i < 40; i++) {
  if ((await ficheros(a3)).some((f) => /COMUNICACION VENTANILLA/.test(f))) break;
  await p.waitForTimeout(500);
}
const f3 = await ficheros(a3);
await comprobar('4a. uno de los dos PDF se llama «… COMUNICACION VENTANILLA <nº>.pdf»', f3.filter((n) => /^\d{6} COMUNICACION VENTANILLA [\w-]+\.pdf$/.test(n)).length, 1);
await comprobar('4b. el otro es el documento: registrado de salida, sin preguntar', p.evaluate((n) => {
  const docs = App.E.registro.asuntos[n].documentos || {};
  return Object.keys(docs).filter((k) => (docs[k].registros || []).some((r) => r.sentido === 'S')).length;
}, a3), 1);
await comprobar('4c. no sale la pregunta «¿De qué documento es el registro?»', p.locator('#ficha-sellos').innerText().then((t) => /De qué documento/.test(t)), false);
await comprobar('4d. quedan en la carpeta el documento y la comunicación', f3.filter((n) => /\.pdf$/.test(n)).length >= 2, true);

console.log('--- 5. «Es el documento, no la comunicación» ---');
const num3 = await p.evaluate((n) => Object.keys(App.E.registro.asuntos[n].documentos).find((k) => App.E.registro.asuntos[n].documentos[k].comunicacion), a3);
const tamano = (n, nombre) => p.evaluate(async ([a, f]) => (await (await (await ElegirAsunto.carpetaDelAsunto(a, App.E.registro.asuntos[a])).getFileHandle(f)).getFile()).size, [n, nombre]);
const comAntes = await p.evaluate(([n, k]) => App.E.registro.asuntos[n].documentos[k].comunicacion, [a3, num3]);
const docAntes = f3.filter((n) => n.indexOf(num3) !== -1 && n !== comAntes && /\.pdf$/.test(n))[0];
const [tc, td] = [await tamano(a3, comAntes), await tamano(a3, docAntes)];
await p.evaluate(([n, k]) => VentanillaComunicacion.cambiar(n, k), [a3, num3]);
const f3b = await ficheros(a3);
await comprobar('5a. siguen los mismos ficheros (no se borra ninguno)', f3b, f3);
await comprobar('5b. el contenido de los dos se ha cambiado de sitio', [await tamano(a3, comAntes), await tamano(a3, docAntes)], [td, tc]);

console.log('--- 6. «Por clasificar» ---');
await p.evaluate(() => App.ir('abiertos'));
await p.click('.panel[data-vista="clasificar"]');
await p.waitForSelector('#lista-sueltos .tarjeta-suelto');
await p.waitForFunction(() => [...document.querySelectorAll('#lista-sueltos .tarjeta-suelto')].every((t) => t.textContent.indexOf('Leyendo el documento') === -1), null, { timeout: 40000 });
const tarj = (n) => p.locator('#lista-sueltos .tarjeta-suelto').filter({ hasText: n });
await comprobar('6a. el PDF de la comunicación dice «Es de» su asunto «por el registro»', tarj('Comunicación enviada 0802').innerText().then((t) => /Es de.*Nieto Calvo.*por el registro/.test(limpio(t))), true);
await comprobar('6b. el otro PDF con el mismo sello también', tarj('Resolución enviada 0802').innerText().then((t) => /Es de.*Nieto Calvo.*por el registro/.test(limpio(t))), true);
await tarj('Comunicación enviada 0802').locator('[data-accion-suelto="numero-guardar"]').click();
await p.waitForFunction(() => !document.body.innerText.includes('Comunicación enviada 0802'), null, { timeout: 15000 }).catch(() => {});
const a2 = await asunto('Nieto Calvo');
const f2 = await ficheros(a2);
await comprobar('6c. guardada en su asunto con el nombre de comunicación', f2.filter((n) => /COMUNICACION VENTANILLA [\w-]+\.pdf$/.test(n)).length, 1);
await comprobar('6d. su ficha apunta la comunicación en el documento registrado', p.evaluate((n) => Object.keys(App.E.registro.asuntos[n].documentos).some((k) => App.E.registro.asuntos[n].documentos[k].comunicacion), a2), true);

console.log(errores.length ? 'ERRORES DE CONSOLA: ' + errores.join(' | ') : 'sin errores de consola');
await comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
