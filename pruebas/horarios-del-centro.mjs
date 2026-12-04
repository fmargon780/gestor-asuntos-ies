/* Prueba de lógica (jsdom) de los horarios del centro (fila 805, docs/805-HORARIOS-DEL-CENTRO.md):
   las marcas «horario de atención» y «horario lectivo», y que {campo:Horario …} de las plantillas ya cargadas
   tome el dato del centro cuando el asunto no lo trae. */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../js/', import.meta.url));

let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}
function comprobarQue(titulo, condicion, detalle) {
  if (!condicion) { fallos++; console.log('FALLA  ' + titulo + (detalle ? '\n   ' + detalle : '')); }
  else console.log('bien   ' + titulo);
}

/* ============================================================
   1. Montar la página: jsdom con document, y los globales de Node 22
   (DecompressionStream, CompressionStream...) puestos en su window,
   "tal cual, sin importar nada" (son las mismas clases del proceso).
   ============================================================ */
const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
const win = dom.window;
win.DecompressionStream = DecompressionStream;
win.CompressionStream = CompressionStream;
win.TextEncoder = TextEncoder;
win.TextDecoder = TextDecoder;
win.Blob = Blob;
win.Response = Response;

/* Un disco de mentira mínimo, solo para Plantillas.cargar (escenario 8):
   aquí no hace falta nada más de js/carpetas.js. */
win.Carpetas = {
  leerJson: async (gestor) => (gestor && gestor.contenido) || null,
  crear: async () => ({}),
  ficheros: async () => []
};
/* App mínimo: para que js/plantillas-documento.js pueda cargar sin
   petar (envuelve App.abrirFicha, que aquí no existe, y se queda sin
   hacer nada) y para poder llamar a PlantillasDocumento.nombreDelDocumentoGenerado. */
win.App = { E: {}, LARGO_MAXIMO_NOMBRE: 180 };

for (const f of ['util.js', 'util-parecidos.js', 'util-pantalla.js', 'nombres-tipos.js', 'nombres-montar.js', 'nombres-terceros.js', 'nombres.js', 'plantillas.js', 'plantillas-valores.js', 'docx.js', 'docx-imagen.js', 'docx-pie.js', 'docx-tabla.js']) {
  win.eval(fs.readFileSync(RAIZ + f, 'utf8'));
}
const { Plantillas, Docx } = win;

const CONFIG = (c) => ({ configuracion: c });
const datos = { horarioAtencion: 'de lunes a viernes, de 9:00 a 14:00', horarioLectivo: '8:30 a 15:00' };
const enMemoria = Plantillas.enMemoria;
Plantillas.enMemoria = () => Object.assign({}, enMemoria && enMemoria() || {}, datos);
win.CentroDeDatos = { leerApuntes: async () => CONFIG(null) };

const v = await Plantillas.valoresDeAsunto({}, {});
comprobar('1. valores: horario de atención', v['horario de atencion'], datos.horarioAtencion);
comprobar('1. valores: horario lectivo', v['horario lectivo'], datos.horarioLectivo);
comprobarQue('1. aparecen en el catálogo de huecos',
  ['horario de atencion', 'horario lectivo'].every((k) => Plantillas.HUECOS.some((h) => h.clave === k)));

const a = Plantillas.rellenar('En horario de {horario de atención}; lectivo {HORARIO LECTIVO}.', v);
comprobar('2. las marcas nuevas salen rellenas, sin preguntar', [a.texto, a.faltan], ['En horario de de lunes a viernes, de 9:00 a 14:00; lectivo 8:30 a 15:00.', []]);

const b = Plantillas.rellenar('Horario {campo:Horario de atención al público} y {campo:Horario lectivo}.', v);
comprobar('3. una plantilla vieja con {campo:…} y el asunto sin ese dato toma el del centro', [b.texto, b.faltan], ['Horario de lunes a viernes, de 9:00 a 14:00 y 8:30 a 15:00.', []]);

const vCampo = Object.assign({}, v, { campos: { 'Horario de atención al público': 'solo mañanas' } });
const c = Plantillas.rellenar('{campo:Horario de atención al público}', vCampo);
comprobar('4. si el asunto trae el campo con valor, manda el del asunto', [c.texto, c.faltan], ['solo mañanas', []]);

Plantillas.enMemoria = () => Object.assign({}, enMemoria && enMemoria() || {}, { horarioAtencion: '', horarioLectivo: '' });
const v2 = await Plantillas.valoresDeAsunto({}, {});
const d = Plantillas.rellenar('{campo:Horario lectivo} / {horario de atención}', v2);
comprobar('5. con los dos vacíos en el centro, se pregunta como antes', d.faltan.slice().sort(), ['Horario de atención', 'Horario lectivo']);

console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
