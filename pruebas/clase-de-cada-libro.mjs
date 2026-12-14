/* Prueba de la fila 954 de docs/COLA.md (docs/954-CLASE-DE-CADA-LIBRO.md): la clase de documento de cada libro de Séneca,
   en el recorrido de cada tipo. Chromium real y los datos inventados de la copia de pruebas (?demo=1&auto=1). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const pagina = await (await navegador.newContext({ viewport: { width: 1500, height: 1000 } })).newPage();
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
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 20000 });
await pagina.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 20000 });

/* Abre el recorrido del tipo y devuelve lo que enseña: las casillas de clase, el tipo de campo y cuántas clases ofrece. */
async function abrir(tipo) {
  await pagina.evaluate((t) => { RecorridoTipoVentana.editar(t); }, tipo);
  await pagina.waitForSelector('#rt-cuerpo', { timeout: 8000 });
  return pagina.evaluate(() => ['rt-clase-entrada', 'rt-clase-salida'].filter((i) => document.getElementById(i)).map((i) => {
    const x = document.getElementById(i);
    return [i, x.tagName, document.querySelectorAll('#' + i + '-lista option').length, x.value];
  }));
}
async function cerrar(guardar) {
  await pagina.click(guardar ? '#cuadro-aceptar' : '#cuadro-cancelar');
  await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 });
}
async function escribir(id, texto) { await pagina.fill('#' + id, texto); await pagina.dispatchEvent('#' + id, 'change'); }

await pagina.evaluate(async () => {
  for (const t of ['FACTURA', 'NOTIFICACIÓN', 'SOLICITUD-RESOLUCIÓN', 'EXTRAÑO', 'DNI']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  await RecorridoTipo.poner('FACTURA', { entra: true, registro: true });
  await RecorridoTipo.poner('NOTIFICACIÓN', { entra: false, firma: 'Dirección', registro: true, envia: false, claseSeneca: 'Notificaciones' });   /* como se guardaba antes de la fila 954 */
  await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', { entra: true, devuelve: true, registro: true, registroSalida: true, firma: 'Dirección', envia: false });
  await RecorridoTipo.poner('EXTRAÑO', { entra: true, registro: true });
});

console.log('--- las listas y la propuesta ---');
await comprobar('1. las listas fijas: 18 de entrada y 15 de salida', pagina.evaluate(() => [RecorridoTipo.CLASES_ENTRADA.length, RecorridoTipo.CLASES_SALIDA.length]), [18, 15]);
await comprobar('2. la propuesta: igual o con una «s» o «es» de diferencia, sin mirar tildes ni mayúsculas; si no, nada', pagina.evaluate(() => ['FACTURA', 'solicitud', 'Recibí', 'RECIBI', 'Comunicación', 'Certificados', 'EXTRAÑO', ''].map(RecorridoTipo.propuestaEntrada)),
  ['Facturas', 'Solicitud', 'Recibí', 'Recibí', 'Comunicaciones', 'Certificado', '', '']);

console.log('--- el recorrido de cada tipo ---');
await comprobar('3. FACTURA (nos llega): solo la de entrada, que se busca escribiendo y viene con «Facturas» propuesta', abrir('FACTURA'), [['rt-clase-entrada', 'INPUT', 18, 'Facturas']]);
await cerrar(true);
await comprobar('4. al guardar, la propuesta se queda guardada', pagina.evaluate(() => RecorridoTipo.de('FACTURA').claseSenecaEntrada), 'Facturas');
await comprobar('5. NOTIFICACIÓN (la hacemos nosotros), con la clase de antes: solo la de salida y la conserva', abrir('NOTIFICACIÓN'), [['rt-clase-salida', 'INPUT', 15, 'Notificaciones']]);
await cerrar(false);
await comprobar('6. SOLICITUD-RESOLUCIÓN (nos llega y lo devolvemos): las dos', abrir('SOLICITUD-RESOLUCIÓN'), [['rt-clase-entrada', 'INPUT', 18, ''], ['rt-clase-salida', 'INPUT', 15, '']]);
await escribir('rt-clase-salida', 'resoluciones');
await escribir('rt-clase-entrada', 'cosa que no existe');
await comprobar('7. lo escrito vale si es de la lista (sin mirar mayúsculas); lo que no, no cambia nada', pagina.evaluate(() => [document.getElementById('rt-clase-salida').value, document.getElementById('rt-clase-entrada').value]), ['Resoluciones', '']);
await cerrar(true);
await comprobar('8. guardar y reabrir conserva lo elegido', abrir('SOLICITUD-RESOLUCIÓN'), [['rt-clase-entrada', 'INPUT', 18, ''], ['rt-clase-salida', 'INPUT', 15, 'Resoluciones']]);
await cerrar(false);
await comprobar('9. un tipo sin parecido: casilla vacía, y la clase que se usa al registrar es ninguna', Promise.all([abrir('EXTRAÑO').then((x) => x[0][3]), pagina.evaluate(() => RecorridoTipo.claseDe('EXTRAÑO', 'E'))]), ['', '']);
await cerrar(false);
await comprobar('10. la clase que usa el robot: la del libro que toca, y sin recorrido guardado la propuesta en entrada y nada en salida', pagina.evaluate(() => [RecorridoTipo.claseDe('NOTIFICACIÓN', 'S'), RecorridoTipo.claseDe('NOTIFICACIÓN', 'E'), RecorridoTipo.claseDe('FACTURA', 'E'), RecorridoTipo.claseDe('SOLICITUD', 'E'), RecorridoTipo.claseDe('SOLICITUD', 'S')]),
  ['Notificaciones', '', 'Facturas', 'Solicitud', '']);
await comprobar('11. sin errores en la consola', Promise.resolve(errores), []);

await navegador.close().catch(() => {});
if (fallos) { console.log('\nHAY ' + fallos + ' FALLO(S).'); process.exit(1); }
console.log('\nTodo bien.');
