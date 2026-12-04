/* ============================================================
   juntar-piezas.mjs — fila 856 (docs/856-ABRIR-RAPIDO.md).

   La app son unos 680 ficheros de código y 82 hojas de estilo que el navegador pide uno
   detrás de otro. Al PUBLICAR, este programa los junta, solo en la copia (`_sitio`), nunca en
   el repositorio (lo que queda en git no cambia; las pruebas, la copia sin internet y el
   servidor local siguen con sus piezas sueltas):
     · todas las piezas de código de js/cargar-piezas-1/2/3.js, en el mismo orden en que ellas
       las escriben, en `js/app-<marca>.js`;
     · todas las hojas de estilo de index.html, en su orden, en `css/app-<marca>.css`.
   Quedan sueltas las tres js/pagina-*.js (escriben el HTML de las ventanas en su sitio de la
   página, con document.write) y js/abriendo.js (la línea «Abriendo el Gestor…»).
   El nombre lleva la marca de la versión: un index.html viejo nunca carga un fichero nuevo.

   Se llama ANTES de versionar-copia.mjs. Uso: node scripts/juntar-piezas.mjs <carpeta de la copia>
   ============================================================ */
import { readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { marcaDeVersion, versionDeJs } from './versionar-copia.mjs';

const LISTAS = ['js/cargar-piezas-1.js', 'js/cargar-piezas-2.js', 'js/cargar-piezas-3.js'];

/* Las rutas que escriben las tres listas, en su orden: se ejecuta cada lista con un `document.write` de mentira. */
export function piezasDeCodigo(carpeta) {
  const rutas = [];
  for (const lista of LISTAS) {
    let escrito = '';
    runInNewContext(readFileSync(join(carpeta, lista), 'utf8'), { document: { write: (t) => { escrito += t; } } });
    for (const m of escrito.matchAll(/<script src="([^"]+)">/g)) rutas.push(m[1]);
  }
  return rutas;
}

/* Las hojas de estilo locales de index.html, en su orden. */
export function hojasDeEstilo(html) {
  return [...html.matchAll(/<link rel="stylesheet" href="(css\/[^"?]+)">/g)].map((m) => m[1]);
}

export function juntarCodigo(carpeta, rutas) {
  const trozos = [];
  for (const r of rutas) {
    const t = readFileSync(join(carpeta, r), 'utf8');
    if (/document\.currentScript/.test(t)) throw new Error(r + ': usa document.currentScript, no se puede juntar');
    trozos.push('/* ---- ' + r + ' ---- */\n' + t + '\n;\n');
  }
  return trozos.join('');
}

export function juntarEstilos(carpeta, rutas) {
  const trozos = [];
  for (const r of rutas) {
    const t = readFileSync(join(carpeta, r), 'utf8');
    if (/@import|url\(/i.test(t)) throw new Error(r + ': usa url() o @import, ajustar su ruta antes de juntar');
    trozos.push('/* ---- ' + r + ' ---- */\n' + t + '\n');
  }
  return trozos.join('');
}

/* index.html de la copia: una sola hoja y un solo fichero de código; la versión, en #arranque. */
export function reescribirIndex(html, marca, version) {
  let primera = true;
  let fuera = html.replace(/<link rel="stylesheet" href="css\/[^"?]+">[ \t]*(<!--[^>]*-->)?[ \t]*\n/g, () => {
    if (!primera) return '';
    primera = false;
    return '<link rel="stylesheet" href="css/app-' + marca + '.css">\n';
  });
  if (primera) throw new Error('index.html: no encuentro hojas de estilo que juntar');
  let hay = false;
  fuera = fuera.replace(/<script src="js\/cargar-piezas-\d+\.js"><\/script>\n?/g, () => {
    if (hay) return '';
    hay = true;
    return '<script src="js/app-' + marca + '.js"></script>\n';
  });
  if (!hay) throw new Error('index.html: no encuentro las listas de piezas');
  if (fuera.indexOf('<section id="arranque" class="arranque">') === -1) throw new Error('index.html: no encuentro #arranque');
  return fuera.replace('<section id="arranque" class="arranque">',
    '<section id="arranque" class="arranque" data-version="' + String(version).replace(/"/g, '') + '">');
}

export function juntar(carpeta) {
  const version = versionDeJs(readFileSync(join(carpeta, 'js/version.js'), 'utf8'));
  if (!version) throw new Error('no encuentro App.VERSION en js/version.js');
  const marca = marcaDeVersion(version);
  const rutaIndex = join(carpeta, 'index.html');
  const html = readFileSync(rutaIndex, 'utf8');
  const piezas = piezasDeCodigo(carpeta);
  const hojas = hojasDeEstilo(html);
  for (const r of [...piezas, ...hojas]) if (!existsSync(join(carpeta, r))) throw new Error('falta ' + r);
  writeFileSync(join(carpeta, 'js/app-' + marca + '.js'), juntarCodigo(carpeta, piezas));
  writeFileSync(join(carpeta, 'css/app-' + marca + '.css'), juntarEstilos(carpeta, hojas));
  writeFileSync(rutaIndex, reescribirIndex(html, marca, version));
  /* Las listas ya no se cargan: se quitan de la copia (versionar-copia.mjs no las encontrará y no las toca). */
  for (const l of LISTAS) rmSync(join(carpeta, l));
  console.log('juntar-piezas: ' + piezas.length + ' piezas de código y ' + hojas.length + ' hojas -> app-' + marca + '.js y app-' + marca + '.css');
  return { piezas: piezas.length, hojas: hojas.length, marca };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) juntar(process.argv[2] || '_sitio');
