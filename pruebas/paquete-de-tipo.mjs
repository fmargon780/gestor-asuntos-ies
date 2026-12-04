/* Fila 871 (docs/871-PIEZA-APLICAR-UN-PAQUETE.md): la pieza `PaqueteDeTipo`, que aplica un paquete (JSON) a un tipo de asunto.
   Copia de pruebas (demo), Chromium real: el disco es falso, nunca se tocan datos reales. Casos: tarea añadida detrás de otra,
   tarea que no está (no se toca), tipo ya al día (nada), falta lo previo (espera), solo consulta (nada); y datos, valores,
   tipos de documento, marcas, «lo cambió alguien» y una sola vez por centro. */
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
const p = await navegador.newPage({ viewport: { width: 1400, height: 900 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForTimeout(2500);

/* Un tipo «Sin hitos» con una lista de tres tareas. */
await p.evaluate(async () => {
  if (!App.E.tipos.some((x) => x.tipo === 'TIPO PAQUETE')) App.E.tipos.push({ tipo: 'TIPO PAQUETE', categoria: 'ALUMNADO', categorias: ['ALUMNADO'], sinHitos: true, desactivado: true });
  await App.guardarTipos();
  await GuiasDelCentro.guardarPasos('TIPO PAQUETE', Guias.normalizar([{ id: 'x1', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [
    { id: 'a', texto: 'Recibir la solicitud', comoSeHace: 'Texto de antes' }, { id: 'b', texto: 'Registrarla', comoSeHace: 'Cambiado por Secretaría' }, { id: 'c', texto: 'Archivar' }] }]), { sinLlevar: true });
  await Campos.guardarPropios(App.E.gestor, (l) => { l.push({ id: 'p-paq', nombre: 'Motivo del paquete', clase: 'lista', valores: ['Uno'] }); return l; });
});
const textos = () => p.evaluate(() => (GuiasDelCentro.todas()['TIPO PAQUETE'] || []).filter((x) => x.listaDeTareas)[0].guion.map((g) => g.texto));
const aplicar = (paq, op) => p.evaluate(async ([a, o]) => { const r = await PaqueteDeTipo.aplicar(a, o); return { estado: r.estado, hecho: r.hecho, saltado: r.saltado }; }, [paq, op || null]);
const marcaPuesta = (id) => p.evaluate(async (i) => !!(await Carpetas.leerJson(Gestor.carpetaGestor(), 'paquete-' + i + '.json').catch(() => null)), id);

console.log('--- 1. el cálculo puro ---');
const pura = await p.evaluate(() => {
  const pasos = [{ listaDeTareas: true, guion: [{ id: '1', texto: 'Uno', comoSeHace: 'A' }, { id: '2', texto: 'Dos' }] }];
  const hacer = (t) => ({ id: 'n', texto: t.texto });
  const a = PaqueteDeTipoCalculo.guia(pasos, [{ accion: 'anadir', detras: 'uno', tarea: { texto: 'Nueva' } }], hacer);
  const b = PaqueteDeTipoCalculo.guia(pasos, [{ accion: 'anadir', detras: 'No está', tarea: { texto: 'Nueva' } }, { accion: 'quitar', texto: 'Tres' }, { accion: 'cambiar', texto: 'Tres', comoSeHace: 'x' }], hacer);
  const c = PaqueteDeTipoCalculo.guia(pasos, [{ accion: 'cambiar', texto: 'Uno', comoSeHace: 'B', antes: { comoSeHace: 'Z' } }], hacer);
  const d = PaqueteDeTipoCalculo.guia([], [{ accion: 'quitar', texto: 'Uno' }], hacer);
  return { a: a.pasos[0].guion.map((g) => g.texto), aCambia: a.cambia, original: pasos[0].guion.length, bCambia: b.cambia, bSalta: b.saltado.length, cCambia: c.cambia, cSalta: /lo ha cambiado alguien/.test(c.saltado[0]), dSalta: /no tiene lista/.test(d.saltado[0]) };
});
await comprobar('1a. añadir detrás de otra tarea (sin mayúsculas) y sin tocar los pasos de entrada', [pura.a, pura.aCambia, pura.original], [['Uno', 'Nueva', 'Dos'], true, 2]);
await comprobar('1b. tarea que no está: no cambia nada y lo dice tres veces', [pura.bCambia, pura.bSalta], [false, 3]);
await comprobar('1c. «lo cambió alguien»: no se toca y lo dice; sin lista de tareas: se salta', [pura.cCambia, pura.cSalta, pura.dSalta], [false, true, true]);

console.log('--- 2. aplicar un paquete ---');
const paquete = {
  version: 1, id: 'prueba-871', tipo: 'TIPO PAQUETE', marcas: { sinHitos: true, activar: true },
  campos: [{ nombre: 'Dato nuevo del paquete', clase: 'texto', obligatorio: false, sinPedirAlCrear: true }],
  valores: [{ campo: 'Motivo del paquete', anadir: ['Dos', 'uno'] }],
  tiposDocumento: [{ nombre: 'ACTA DEL PAQUETE', recorrido: { entra: false, firma: 'Dirección', registro: true, envia: false } }],
  guia: [
    { accion: 'anadir', detras: 'Recibir la solicitud', tarea: { texto: 'Avisar a Jefatura', papel: 'Secretaría', comoSeHace: 'Por correo' } },
    { accion: 'anadir', detras: 'Tarea que no existe', tarea: { texto: 'No debe entrar' } },
    { accion: 'cambiar', texto: 'Recibir la solicitud', comoSeHace: 'Texto nuevo', antes: { comoSeHace: 'Texto de antes' } },
    { accion: 'cambiar', texto: 'Registrarla', comoSeHace: 'Texto nuevo', antes: { comoSeHace: 'Texto de antes' } },
    { accion: 'quitar', texto: 'Archivar' },
  ],
};
const guiaAntes = await p.evaluate(() => JSON.stringify(GuiasDelCentro.todas()));
await comprobar('2a. con solo consulta no hace nada ni pone marca', p.evaluate(async (paq) => {
  const antes = SoloConsulta.activo; SoloConsulta.activo = () => true;
  try { const r = await PaqueteDeTipo.aplicar(paq); return [r.estado, JSON.stringify(GuiasDelCentro.todas()) === (window.__g = JSON.stringify(GuiasDelCentro.todas()))]; } finally { SoloConsulta.activo = antes; }
}, paquete).then(async (r) => [r[0], r[1], await marcaPuesta('prueba-871'), (await p.evaluate(() => JSON.stringify(GuiasDelCentro.todas()))) === guiaAntes]), ['consulta', true, false, true]);
await comprobar('2b. falta lo previo: espera, sin escribir', p.evaluate(async (paq) => { const r = await PaqueteDeTipo.aplicar(Object.assign({}, paq, { necesita: { marcas: ['no-existe.json'] } })); return [r.estado, r.saltado[0]]; }, paquete).then(async (r) => [r, await marcaPuesta('prueba-871'), (await textos()).length]), [['espera', 'Falta antes: no-existe.json'], false, 3]);
await comprobar('2c. el centro no tiene el tipo: no lo crea', p.evaluate(async (paq) => { const r = await PaqueteDeTipo.aplicar(Object.assign({}, paq, { tipo: 'NO EXISTE' })); return [r.estado, App.E.tipos.some((t) => t.tipo === 'NO EXISTE')]; }, paquete), ['sin-tipo', false]);
const r1 = await aplicar(paquete);
await comprobar('2d. aplica: estado «hecho»', r1.estado, 'hecho');
await comprobar('2e. la tarea va detrás de la que se dijo; la que no tenía dónde ir no entra; «Archivar» se quita', textos(), ['Recibir la solicitud', 'Avisar a Jefatura', 'Registrarla']);
await comprobar('2f. cambia «Cómo se hace» si estaba como se esperaba y no si alguien lo cambió (y lo dice)', p.evaluate(() => (GuiasDelCentro.todas()['TIPO PAQUETE'].filter((x) => x.listaDeTareas)[0].guion.map((g) => g.comoSeHace || ''))), ['Texto nuevo', 'Por correo', 'Cambiado por Secretaría']);
await comprobar('2g. dice lo saltado: la tarea sin sitio y la cambiada por alguien', [r1.saltado.some((s) => /no está la tarea «Tarea que no existe»/.test(s)), r1.saltado.some((s) => /Registrarla.*lo ha cambiado alguien/.test(s))], [true, true]);
await comprobar('2h. la tarea nueva lleva su papel y un id propio', p.evaluate(() => { const g = GuiasDelCentro.todas()['TIPO PAQUETE'].filter((x) => x.listaDeTareas)[0].guion[1]; return [g.papel, !!g.id && g.id !== 'a']; }), ['Secretaría', true]);
await comprobar('2i. marcas: queda «Sin hitos» y activo', p.evaluate(() => { const t = App.E.tipos.filter((x) => x.tipo === 'TIPO PAQUETE')[0]; return [!!t.sinHitos, !!t.desactivado]; }), [true, false]);
await comprobar('2j. datos: el dato nuevo se crea y se cuelga del tipo; los valores nuevos se añaden sin repetir «uno»', p.evaluate(async () => {
  const c = await Campos.leer(App.E.gestor);
  const nuevo = (c.propios || []).filter((x) => x.nombre === 'Dato nuevo del paquete')[0], lista = (c.porTipo || {})['TIPO PAQUETE'] || [];
  return [!!nuevo, lista.some((x) => x.origen === 'propio' && nuevo && x.id === nuevo.id && x.sinPedirAlCrear), (c.propios || []).filter((x) => x.nombre === 'Motivo del paquete')[0].valores];
}), [true, true, ['Uno', 'Dos']]);
await comprobar('2k. tipo de documento y su recorrido', p.evaluate(() => [App.E.tiposDocumento.indexOf('ACTA DEL PAQUETE') !== -1, RecorridoTipo.tiene('ACTA DEL PAQUETE')]), [true, true]);
await comprobar('2l. la marca de hecho está en _GESTOR', marcaPuesta('prueba-871'), true);

console.log('--- 3. una sola vez por centro ---');
const guiaDespues = await p.evaluate(() => JSON.stringify(GuiasDelCentro.todas()));
await comprobar('3a. la segunda vez dice «ya» y no cambia nada', aplicar(paquete).then(async (r) => [r.estado, (await p.evaluate(() => JSON.stringify(GuiasDelCentro.todas()))) === guiaDespues]), ['ya', true]);
await comprobar('3b. con «forzar» (copia de pruebas) vuelve a mirar y ya no hay nada que hacer: todo saltado', aplicar(paquete, { forzar: true }).then(async (r) => [r.estado, r.hecho.length, (await p.evaluate(() => JSON.stringify(GuiasDelCentro.todas()))) === guiaDespues]), ['hecho', 0, true]);

console.log('--- 4. la lista de piezas ---');
await comprobar('4. las dos piezas están cargadas y las dos filas del botón de la 787 siguen ahí', p.evaluate(() => [typeof PaqueteDeTipo.aplicar, typeof PaqueteDeTipoCalculo.guia, typeof MoldeNuevoAplicar.aplicar]), ['function', 'function', 'function']);

await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
