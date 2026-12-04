/* Prueba de la fila 811 (docs/811-RECONOCER-EL-ASUNTO.md): el mismo orden y el mismo porqué en la bandeja de correos y en «Por clasificar».
   Copia de pruebas (demo), Chromium real: nunca se tocan datos reales. Con el juego de js/demo/datos-propuesta-de-asunto.js:
   Marina Aguilar Ponce (con sus asuntos de siempre en la demostración); un correo de su tutora que habla de la matrícula; otro correo con
   el número del asunto de Pablo solo en el cuerpo; un PDF suelto con el número escolar de Marina. */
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
await p.goto(BASE + '?demo=1&auto=1&latido=hoy');   /* con latido, la demostración deja señalada la carpeta de la bandeja */
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);
const limpio = (t) => (t || '').replace(/\s+/g, ' ').trim();

console.log('--- 1. la pieza, sola (ordenar) ---');
const orden = await p.evaluate(() => {
  const tercero = { categoria: 'ALUMNADO', nombre: 'Delgado Prieto, Iker', persona: { id: '2100005' }, por: 'documento' };
  const a = (nombre, tipo, dias) => ({ nombre: '26' + String(1000 + dias).slice(1) + ' ' + nombre, ficha: { categoria: 'ALUMNADO', tipo, tercero: 'Delgado Prieto, Iker 2100005', abiertoEl: '2026-11-0' + dias } });
  const abiertos = [a('CERTIFICADO', 'CERTIFICADO', 9), a('MATRICULA', 'MATRICULA', 1), a('SEGURO', 'SEGURO ESCOLAR', 5)];
  const de = (r) => ({ esDe: r.esDe && [r.esDe.nombre, r.esDe.por], podria: r.podria.map((x) => [x.ficha.tipo, x.por, x.otroTipo]) });
  return {
    numero: de(PropuestaDeAsunto.ordenar({ porNumero: abiertos[1], respuesta: abiertos[0], tercero }, abiertos, null)),
    respuesta: de(PropuestaDeAsunto.ordenar({ respuesta: abiertos[0], tercero }, abiertos, null)),
    mismoTipoPrimero: de(PropuestaDeAsunto.ordenar({ tercero, tipo: 'MATRICULA' }, abiertos, null)),
    sinTipo: de(PropuestaDeAsunto.ordenar({ tercero, tipo: '' }, abiertos, null)),
    porNombre: de(PropuestaDeAsunto.ordenar({ tercero: Object.assign({}, tercero, { por: 'nombre', persona: {} }), tipo: 'MATRICULA' }, abiertos, null)),
    sinTercero: de(PropuestaDeAsunto.ordenar({ tipo: 'MATRICULA' }, abiertos, null))
  };
});
await comprobar('1a. el número manda sobre la respuesta', orden.numero, { esDe: ['26001 MATRICULA', 'por el número'], podria: [] });
await comprobar('1b. la respuesta a un correo nuestro', orden.respuesta.esDe[1], 'responde a nuestro correo');
await comprobar('1c. mismo tipo primero, los demás con «otro tipo»', orden.mismoTipoPrimero.podria,
  [['MATRICULA', 'mismo tercero y tipo', false], ['CERTIFICADO', 'mismo tercero', true], ['SEGURO ESCOLAR', 'mismo tercero', true]]);   /* dentro de «otro tipo», el más reciente primero */
await comprobar('1d. sin tipo propuesto, por reciente y sin marca', orden.sinTipo.podria.map((x) => [x[1], x[2]]), [['mismo tercero', false], ['mismo tercero', false], ['mismo tercero', false]]);
await comprobar('1e. tercero reconocido solo por su nombre: «su nombre sale en el texto»', orden.porNombre.podria.map((x) => x[1]), ['su nombre sale en el texto', 'su nombre sale en el texto', 'su nombre sale en el texto']);
await comprobar('1f. sin tercero no hay propuesta', orden.sinTercero, { esDe: null, podria: [] });

console.log('--- 2. la bandeja ---');
await p.evaluate(() => App.ir('abiertos'));
await p.click('.panel[data-vista="clasificar"]');
await p.waitForSelector('#lista-sueltos .tarjeta-suelto');
await p.evaluate(async () => { await Bandeja.mirarDeNuevo(true); BandejaPantalla.desplegar(); });
await p.waitForFunction(() => document.querySelectorAll('#bandeja-correos .tarjeta-correo').length >= 4, null, { timeout: 30000 });
const tarjetaCorreo = (texto) => p.locator('#bandeja-correos .tarjeta-correo').filter({ hasText: texto });

const MARINA = tarjetaCorreo('Dudas sobre la matrícula de mi hija');
await p.waitForSelector('#bandeja-correos .podria-correo', { timeout: 20000 });
await comprobar('2a. el correo del tutor de Marina enseña «Podría ir en» (entre una y tres líneas)', MARINA.locator('.podria-correo .tarjeta-pie').count().then((n) => n >= 1 && n <= 3), true);
const lineas = await MARINA.locator('.podria-correo .tarjeta-pie').evaluateAll((l) => l.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
await comprobar('2b. primero el de la matrícula, con su porqué', /^Podría ir en: .*MATRICULA.*· mismo tercero y tipoGuardar aquí$/.test(lineas[0]) && lineas[0].indexOf('otro tipo') === -1, true);
await comprobar('2c. después el de otro tipo, marcado', lineas.slice(1).every((t) => /otro tipo\s+· mismo terceroGuardar aquí$/.test(t)), true);
await comprobar('2d. «Crear el asunto» ya no destaca y «Guardar en un asunto» sigue', [
  await MARINA.getByRole('button', { name: 'Crear el asunto' }).evaluate((b) => b.classList.contains('boton-principal')),
  await MARINA.getByRole('button', { name: 'Guardar en un asunto' }).count()], [false, 1]);

const NUMERO = tarjetaCorreo('Documentación que faltaba');
await comprobar('2e. el número solo en el cuerpo: «Es de» el asunto, «por el número»',
  NUMERO.locator('.propuesta-correo').innerText().then(limpio).then((t) => /^Es de.*MATRICULA Aguilar Ponce, Pablo.*· por el número$/.test(t) ? 'bien' : t), 'bien');
await comprobar('2f. y con el botón de siempre «Guardar en ese asunto»', NUMERO.getByRole('button', { name: 'Guardar en ese asunto' }).count(), 1);
const SIN = tarjetaCorreo('Matrícula de Pablo: documentación');   /* su tutor no está en ninguna lista */
await comprobar('2g. un correo que no encaja en nada se ve como antes (sin «Podría ir en»)', SIN.locator('.podria-correo').count(), 0);

await comprobar('2h. nada se guarda sin pulsar: el correo del tutor sigue en la bandeja', p.evaluate(() => BandejaNucleo.correos().some((x) => x.datos.id === 'demo-correo-4')), true);

console.log('--- 3. «Guardar aquí» de la tarjeta del correo ---');
await MARINA.locator('.podria-correo .tarjeta-pie').first().getByRole('button', { name: 'Guardar aquí' }).click();
await p.waitForTimeout(1500);
const guardado = await p.evaluate(() => {
  const ficha = Object.keys(App.E.registro.asuntos).filter((k) => /MATRICULA Aguilar Ponce, Marina/.test(k)).map((k) => App.E.registro.asuntos[k])[0] || {};
  return { hilo: (ficha.hilos || []).some((h) => h.id === 'demo-correo-4'), enBandeja: BandejaNucleo.correos().some((x) => x.datos.id === 'demo-correo-4') };
});
await comprobar('3a. el correo queda en el asunto de la matrícula de Marina (con su huella) y sale de la bandeja', guardado, { hilo: true, enBandeja: false });

console.log('--- 4. «Por clasificar» ---');
await p.evaluate(() => App.ir('abiertos'));
await p.click('.panel[data-vista="clasificar"]');
await p.waitForSelector('#lista-sueltos .tarjeta-suelto');
const SUELTO = p.locator('#lista-sueltos .tarjeta-suelto').filter({ hasText: 'Escrito de la familia de Marina' });
await p.waitForFunction(() => { const t = [...document.querySelectorAll('#lista-sueltos .tarjeta-suelto')].find((x) => x.textContent.indexOf('Escrito de la familia de Marina') !== -1); return t && t.textContent.indexOf('Leyendo el documento') === -1; }, null, { timeout: 30000 });
const sueltoLineas = await SUELTO.locator('.tarjeta-propuesta .tarjeta-pie').evaluateAll((l) => l.map((x) => x.textContent.replace(/\s+/g, ' ').trim()).filter((t) => /Podría ir en/.test(t)));
await comprobar('4a. el documento ordena igual: la del mismo tipo primero, las demás de otro tipo', [sueltoLineas.length > 0, /MATRICULA.*mismo tercero y tipo/.test(sueltoLineas[0] || '') ? 'bien' : sueltoLineas[0], /otro tipo\s+· mismo tercero/.test(sueltoLineas[1] || '') ? 'bien' : sueltoLineas[1]], [true, 'bien', sueltoLineas.length > 1 ? 'bien' : (sueltoLineas[1])]);
const conNumero = p.locator('#lista-sueltos .tarjeta-suelto').filter({ hasText: 'Correo de Secretaría' });
await comprobar('4b. el documento con el número en el nombre dice «Es de» … «por el número»',
  conNumero.locator('.propuesta-numero').innerText().then(limpio).then((t) => /^Es de.*MATRICULA Aguilar Ponce, Pablo.*· por el número$/.test(t) ? 'bien' : t), 'bien');
await comprobar('4c. un documento sin nada que reconocer se ve como antes', p.locator('#lista-sueltos .tarjeta-suelto').filter({ hasText: 'justificante.pdf' }).locator('.podria-ir, .propuesta-numero').count(), 0);

console.log(errores.length ? 'ERRORES DE CONSOLA: ' + errores.join(' | ') : 'sin errores de consola');
await comprobar('sin errores de consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
