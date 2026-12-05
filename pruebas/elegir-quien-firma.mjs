/* Prueba de la fila 803 de docs/COLA.md (docs/803-ELEGIR-QUIEN-FIRMA.md): elegir quién firma un papel al ponerlo a la firma.
   Al pulsar «Poner a la firma» sale «¿Quién lo firma?» con la lista del recorrido y lo de la plantilla o el tipo ya marcado;
   lo elegido decide a quién se espera («A la firma de…»), a quién se reclama y cuántas firmas dan el paso por firmado;
   queda en el Registro; cerrar sin elegir no pone nada a la firma. Con Chromium real y los datos inventados (?demo=1&auto=1). */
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

const TIPO = 'PRUEBA ELEGIR QUIEN FIRMA';
const A = await pagina.evaluate(() => App.E.listaAbiertos[0].nombre);
await pagina.evaluate(async ([tipo, a]) => {
  App.E.tipos.push({ tipo: tipo, categoria: 'ALUMNADO', sinHitos: true });
  await App.guardarTipos();
  for (const t of ['OFICIO', 'CARTA']) if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t);
  /* OFICIO: firma Secretaría con visto bueno de Dirección (dos firmas). CARTA: firma Secretaría (una). */
  await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Secretaría, con visto bueno de Dirección', registro: true, envia: true, aquien: 'Familia', via: 'iPasen' });
  await RecorridoTipo.poner('CARTA', { entra: false, firma: 'Secretaría', registro: false, envia: false });
  await Hitos.cambiar((d) => { delete d.porAsunto[a]; return d; });
  await Hitos.crearDesdeGuia(a, tipo);
}, [TIPO, A]);

async function abrirFicha(clave) {
  await pagina.evaluate(async () => { App.ir('abiertos'); InicioTabla.cambiar('todos'); await InicioTabla.pintar(); });
  await pagina.waitForTimeout(400);
  await pagina.locator('#inicio-tabla-cuerpo tr[data-asunto="' + clave + '"] .nombre-pulsable').first().click();
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto)');
  await pagina.waitForSelector('#ficha-guia .ash', { timeout: 10000 });
  await pagina.waitForTimeout(500);
}
const tareas = () => pagina.locator('#ficha-guia .ash-tarea');
const panel = () => pagina.locator('#ficha-guia .ash-panel').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
const linea = (n) => tareas().nth(n).locator('.tp-recorrido').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
const espera = () => pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0]; return Hitos.guionDe(null, h).map((g) => g.espera ? [g.texto, g.espera.paso, g.espera.nombre] : null); }, A);
const elegida = () => pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0]; return Hitos.guionDe(null, h).map((g) => (g.papelDoc || {}).firmaElegida || ''); }, A);
const opciones = () => pagina.evaluate(() => Array.from(document.querySelectorAll('#cuadro-cuerpo .tpf-opcion')).map((l) => [l.textContent.trim(), l.querySelector('input').checked]));
const registro = () => pagina.evaluate(async (k) => { const r = App.E.registro && App.E.registro.asuntos && App.E.registro.asuntos[k]; return JSON.stringify(r || {}); }, A);
async function anotarDoc(numero, tipo, datos) {
  await pagina.evaluate(async ([k, n, t, d]) => { await DocumentosDatos.anotar(k, n, Object.assign({ tipo: t, fecha: U.hoyIso(), registros: [], campos: [], texto: '' }, d || {})); }, [A, numero, tipo, datos]);
}
async function ponerPapel(i, numero, tipo, extra) {
  await pagina.evaluate(async ([k, i, n, t, x]) => {
    const h = (await Hitos.hitosDe(k))[0], l = Hitos.guionDe(null, h);
    await TareaPapel.asignar({ nombre: k }, h, l[i], Object.assign({ numero: n, nombre: n + '.docx' }, x || {}));
    await DocumentosDatos.anotar(k, n, { tipo: t, fecha: U.hoyIso(), registros: [], campos: [], texto: '' });
  }, [A, i, numero, tipo, extra]);
}
async function pulsar(n) {
  await tareas().nth(n).locator('.tp-boton').click();
  await pagina.waitForSelector('#cuadro-titulo:has-text("¿Quién lo firma?")', { timeout: 8000 });
}
const cerrarCuadro = async () => { await pagina.waitForSelector('#capa.oculto', { state: 'attached', timeout: 8000 }); };

console.log('--- la ventana ---');
await abrirFicha(A);
for (const [t, p] of [['Oficio uno', 'OFICIO'], ['Oficio dos', 'OFICIO'], ['Carta tres', 'CARTA'], ['Oficio cuatro', 'OFICIO']]) {
  await pagina.fill('.ash-anadir-texto', t); await pagina.selectOption('.ash-anadir-papel', p); await pagina.click('.ash-anadir-boton');
  await pagina.waitForFunction((n) => document.querySelectorAll('#ficha-guia .ash-tarea').length >= n, ['Oficio uno', 'Oficio dos', 'Carta tres', 'Oficio cuatro'].indexOf(t) + 1, { timeout: 10000 });
}
await ponerPapel(0, 'D26-93001', 'OFICIO');
await ponerPapel(1, 'D26-93002', 'OFICIO');
await ponerPapel(2, 'D26-93003', 'CARTA');
await ponerPapel(3, 'D26-93004', 'OFICIO', { quienFirma: 'Jefatura de Estudios', firmas: 1 });
await abrirFicha(A);
await pagina.waitForSelector('#ficha-guia .tp-boton', { timeout: 15000 });
await pulsar(0);
await comprobar('1. «Poner a la firma» abre «¿Quién lo firma?» con las cinco opciones del recorrido y lo del tipo marcado', opciones(), [
  ['Administración', false], ['Secretaría', false], ['Secretaría, con visto bueno de Dirección', true], ['Dirección', false], ['Jefatura de Estudios', false]]);
await comprobar('2. el botón de la ventana es «Poner a la firma» y tiene «Cancelar»', pagina.evaluate(() => [document.getElementById('cuadro-aceptar').textContent, document.getElementById('cuadro-cancelar').classList.contains('oculto')]), ['Poner a la firma', false]);
await pagina.click('#cuadro-cancelar');
await cerrarCuadro();
await pagina.waitForTimeout(400);
await comprobar('3. cerrando sin elegir, el papel no queda a la firma ni se guarda nada', Promise.all([espera().then((l) => l[0]), elegida().then((l) => l[0])]), [null, '']);

console.log('--- elegir a otra persona ---');
await pulsar(0);
await pagina.locator('#cuadro-cuerpo .tpf-opcion', { hasText: /^\s*Dirección\s*$/ }).click();
await pagina.click('#cuadro-aceptar');
await cerrarCuadro();
await pagina.waitForSelector('#ficha-guia .ash-espera', { timeout: 8000 });
await comprobar('4. la espera dice a quién se espera: Dirección', espera().then((l) => l[0]), ['Oficio uno', 'firmado', 'Dirección']);
await comprobar('5. bajo la tarea: «A la firma de Dirección desde…»', tareas().nth(0).locator('.ash-espera-texto').innerText().then((t) => /^A la firma de Dirección desde el /.test(t.replace(/\s+/g, ' ').trim())), true);
await comprobar('6. el Registro del asunto apunta «Documento puesto a la firma de Dirección»', registro().then((t) => t.indexOf('Documento puesto a la firma de Dirección: Oficio uno') !== -1), true);
await comprobar('7. con Dirección elegida, una sola firma da el paso por firmado (el tipo pedía dos)', (async () => {
  await anotarDoc('D26-93001', 'OFICIO', { firmas: 1 });
  await abrirFicha(A);
  return linea(0);
})(), 'OFICIO ✓ Generado › ✓ Firmado › Registrado › Enviado');

console.log('--- dejarlo como estaba ---');
await pulsar(1);
await pagina.click('#cuadro-aceptar');
await cerrarCuadro();
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-guia .ash-espera').length >= 1, null, { timeout: 8000 });
await pagina.waitForTimeout(500);
await comprobar('8. sin tocar nada, se espera a «Secretaría y Dirección», como hasta ahora', espera().then((l) => l[1]), ['Oficio dos', 'firmado', 'Secretaría y Dirección']);
await comprobar('9. y sigue pidiendo dos firmas: con una no se da por firmado', (async () => {
  await anotarDoc('D26-93002', 'OFICIO', { firmas: 1 });
  await abrirFicha(A);
  return linea(1);
})(), 'OFICIO ✓ Generado › A la firma › Registrado › Enviado');
await comprobar('10. con dos firmas, sí', (async () => {
  await anotarDoc('D26-93002', 'OFICIO', { firmas: 2 });
  await abrirFicha(A);
  return linea(1);
})(), 'OFICIO ✓ Generado › ✓ Firmado › Registrado › Enviado');

console.log('--- el tipo pide una firma y se elige visto bueno ---');
await pulsar(2);
await comprobar('11. con el tipo CARTA (Secretaría), viene marcado «Secretaría»', opciones().then((o) => o.filter((x) => x[1]).map((x) => x[0])), ['Secretaría']);
await pagina.locator('#cuadro-cuerpo .tpf-opcion', { hasText: /visto bueno/ }).click();
await pagina.click('#cuadro-aceptar');
await cerrarCuadro();
await pagina.waitForTimeout(800);
await comprobar('12. se espera a «Secretaría y Dirección» y hacen falta dos firmas: con una no se da por firmado', Promise.all([espera().then((l) => l[2]), (async () => { await anotarDoc('D26-93003', 'CARTA', { firmas: 1 }); await abrirFicha(A); return linea(2); })()]),
  [['Carta tres', 'firmado', 'Secretaría y Dirección'], 'CARTA ✓ Generado › A la firma']);

console.log('--- lo que dice la plantilla ---');
await pagina.waitForSelector('#ficha-guia .tp-boton', { timeout: 15000 });
const iPlantilla = await pagina.evaluate(() => Array.from(document.querySelectorAll('#ficha-guia .ash-tarea')).findIndex((t) => /Oficio cuatro/.test(t.textContent)));
await pulsar(iPlantilla);
await comprobar('13. si la plantilla dice «Jefatura de Estudios», es lo marcado', opciones().then((o) => o.filter((x) => x[1]).map((x) => x[0])), ['Jefatura de Estudios']);
await pagina.click('#cuadro-aceptar');
await cerrarCuadro();
await pagina.waitForTimeout(800);
await comprobar('14. y se espera a Jefatura de Estudios', espera().then((l) => l[3]), ['Oficio cuatro', 'firmado', 'Jefatura de Estudios']);
await comprobar('15. si la plantilla dice alguien que no está en la lista, sale el primero tal como lo dice', pagina.evaluate(() => {
  const o = TareaPapel.opcionesDeFirma({ papel: 'OFICIO', papelDoc: { quienFirma: 'Vicedirección' } });
  return [o.lista[0], o.marcada, o.lista.length];
}), ['Vicedirección', 'Vicedirección', 6]);

console.log('--- reclamar ---');
await pagina.evaluate(async ([k]) => {
  const h = (await Hitos.hitosDe(k))[0], g = Hitos.guionDe(null, h)[3];
  await Hitos.cambiar((d) => { const x = Hitos.buscar(d.porAsunto[k].hitos, h.id); x.guionHecho[g.id].espera.desde = '2026-01-01'; x.guionHecho[g.id].espera.volver = '2026-01-02'; return d; });
}, [A]);
await abrirFicha(A);
await comprobar('16. llegado el día, el texto de la espera vencida dice «Reclamar a Jefatura de Estudios»', Promise.all([
  pagina.evaluate(async (k) => { const h = (await Hitos.hitosDe(k))[0], g = Hitos.guionDe(null, h)[3]; return TareaEspera.textoEstado(TareaEspera.estadoDe(g.espera, g.espera.nombre, U.hoyIso())).indexOf('Reclamar a Jefatura de Estudios'); }, A)]), [0]);

console.log('--- lo de siempre ---');
await comprobar('17. sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
