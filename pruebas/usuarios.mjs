/* Prueba de js/usuarios.js (19-sep-2026, fila 72,
   docs/DETALLES-DE-MANTENIMIENTO.md, punto 2), sin navegador, con un
   disco de mentira en memoria: mismo estilo que pruebas/logica.mjs.

   Lo que hace falta el navegador de verdad (el desplegable de la
   pantalla de entrada, con "Otro…") se comprueba a mano, como pide el
   propio encargo (punto 6: "los puntos 2 y 5, a mano"). */
import fs from 'node:fs';
import vm from 'node:vm';

const raiz = new URL('../js/', import.meta.url).pathname;
const contexto = { console, TextDecoder, Blob, window: {}, indexedDB: null };
vm.createContext(contexto);
for (const f of ['util.js', 'util-parecidos.js', 'util-pantalla.js', 'reintentar-escritura.js', 'carpetas-disco.js', 'carpetas-copiar.js', 'carpetas-ficheros.js', 'carpetas.js', 'copias.js', 'usuarios.js']) {
  vm.runInContext(fs.readFileSync(raiz + f, 'utf8'), contexto, { filename: f });
}
const { Usuarios, Carpetas } = contexto;

/* ---------- disco de mentira, igual que en pruebas/logica.mjs ---------- */
function dirFalso(nombre) {
  const hijos = new Map();
  const h = {
    kind: 'directory', name: nombre, _hijos: hijos,
    async getDirectoryHandle(n, o) {
      if (!hijos.has(n)) {
        if (!o || !o.create) { const e = new Error('no está'); e.name = 'NotFoundError'; throw e; }
        hijos.set(n, dirFalso(n));
      }
      const x = hijos.get(n);
      if (x.kind !== 'directory') throw new Error('no es carpeta');
      return x;
    },
    async getFileHandle(n, o) {
      if (!hijos.has(n)) {
        if (!o || !o.create) { const e = new Error('no está'); e.name = 'NotFoundError'; throw e; }
        hijos.set(n, ficheroFalso(n, ''));
      }
      return hijos.get(n);
    },
    async removeEntry(n) { hijos.delete(n); },
    async *entries() { for (const [k, v] of hijos) yield [k, v]; }
  };
  return h;
}
function ficheroFalso(nombre, texto) {
  return {
    kind: 'file', name: nombre, _texto: texto,
    async getFile() {
      const self = this;
      return { async arrayBuffer() { return new TextEncoder().encode(self._texto).buffer; },
               size: new TextEncoder().encode(self._texto).length,
               _texto: self._texto };
    },
    async createWritable() {
      const self = this;
      return {
        async write(cosa) {
          if (typeof cosa === 'string') self._texto = cosa;
          else if (cosa && typeof cosa.text === 'function') self._texto = await cosa.text();
          else if (cosa && cosa._texto !== undefined) self._texto = cosa._texto;
        },
        async close() {}
      };
    }
  };
}

let fallos = 0;
function comprobar(titulo, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const raizFalsa = dirFalso('Dropbox');
const abiertos = await raizFalsa.getDirectoryHandle('ASUNTOS ABIERTOS', { create: true });
const gestor = await abiertos.getDirectoryHandle('_GESTOR', { create: true });

comprobar('la primera vez (fichero que no existe) la lista está vacía',
  await Usuarios.cargar(gestor), []);

await Usuarios.anadirSiHaceFalta(gestor, 'Francisco');
comprobar('el primer nombre entra en la lista', await Usuarios.cargar(gestor), ['Francisco']);

await Usuarios.anadirSiHaceFalta(gestor, 'Ana');
comprobar('un segundo nombre se añade al final', await Usuarios.cargar(gestor), ['Francisco', 'Ana']);

await Usuarios.anadirSiHaceFalta(gestor, 'Francisco');
comprobar('el mismo nombre otra vez no se repite', await Usuarios.cargar(gestor), ['Francisco', 'Ana']);

await Usuarios.anadirSiHaceFalta(gestor, 'francisco');
comprobar('"francisco" en minúscula es un nombre distinto a propósito (no se unifican solos)',
  await Usuarios.cargar(gestor), ['Francisco', 'Ana', 'francisco']);

await Usuarios.anadirSiHaceFalta(gestor, '   ');
comprobar('un nombre en blanco no se añade', await Usuarios.cargar(gestor), ['Francisco', 'Ana', 'francisco']);

await Usuarios.anadirSiHaceFalta(gestor, '');
comprobar('una cadena vacía no se añade', await Usuarios.cargar(gestor), ['Francisco', 'Ana', 'francisco']);

/* ---------- Fila 814: nombres unidos ---------- */
await Carpetas.escribirTexto(gestor, 'usuarios.json', JSON.stringify({ nombres: ['Francisco', 'francisco m.', 'Ana', 'Fran'] }));
comprobar('814: un fichero de antes, sin «uniones», vale igual',
  [await Usuarios.cargar(gestor), Usuarios.nombresParaEntrar(), Usuarios.principalDe('francisco m.')],
  [['Francisco', 'francisco m.', 'Ana', 'Fran'], ['Francisco', 'francisco m.', 'Ana', 'Fran'], 'francisco m.']);
comprobar('814: sin uniones, ni siquiera «Francisco» y «francisco m.» son la misma persona',
  [Usuarios.esLaMisma('Francisco', 'francisco m.'), Usuarios.esLaMisma('Ana', 'Ana'), Usuarios.esLaMisma('', '')], [false, true, false]);

comprobar('814: unir devuelve el bueno', await Usuarios.unir(gestor, 'francisco m.', 'Francisco'), 'Francisco');
comprobar('814: el repetido deja de salir al entrar y sigue en el fichero',
  [Usuarios.nombresParaEntrar(), await Usuarios.cargar(gestor)], [['Francisco', 'Ana', 'Fran'], ['Francisco', 'francisco m.', 'Ana', 'Fran']]);
comprobar('814: son la misma persona, en los dos sentidos', [Usuarios.esLaMisma('Francisco', 'francisco m.'), Usuarios.esLaMisma('francisco m.', 'Francisco'), Usuarios.esLaMisma('Francisco', 'Ana')], [true, true, false]);
comprobar('814: los nombres unidos a uno', [Usuarios.repetidosDe('Francisco'), Usuarios.repetidosDe('francisco m.'), Usuarios.repetidosDe('Ana')], [['francisco m.'], ['francisco m.'], []]);
comprobar('814: el fichero lleva la unión', JSON.parse(await Carpetas.leerTexto(gestor, 'usuarios.json')).uniones, { 'francisco m.': 'Francisco' });

await Usuarios.anadirSiHaceFalta(gestor, 'Luis');
comprobar('814: añadir un nombre no pierde las uniones', JSON.parse(await Carpetas.leerTexto(gestor, 'usuarios.json')).uniones, { 'francisco m.': 'Francisco' });

comprobar('814: unir a un nombre que ya está unido lleva al bueno de verdad', await Usuarios.unir(gestor, 'Fran', 'francisco m.'), 'Francisco');
comprobar('814: ... y no hay cadenas', JSON.parse(await Carpetas.leerTexto(gestor, 'usuarios.json')).uniones, { 'francisco m.': 'Francisco', 'Fran': 'Francisco' });
comprobar('814: unir un bueno que ya tiene repetidos pasa los repetidos al nuevo bueno', await Usuarios.unir(gestor, 'Francisco', 'Ana'), 'Ana');
comprobar('814: ... todos llevan a Ana', JSON.parse(await Carpetas.leerTexto(gestor, 'usuarios.json')).uniones, { 'francisco m.': 'Ana', 'Fran': 'Ana', 'Francisco': 'Ana' });
comprobar('814: ... y solo sale Ana (y Luis)', Usuarios.nombresParaEntrar(), ['Ana', 'Luis']);
comprobar('814: unir un nombre consigo mismo, o con uno que no está, no hace nada',
  [await Usuarios.unir(gestor, 'Ana', 'Ana'), await Usuarios.unir(gestor, 'Ana', 'Nadie'), await Usuarios.unir(gestor, 'Nadie', 'Ana')], ['', '', '']);
comprobar('814: separar vuelve a sacarlo', [await Usuarios.separar(gestor, 'Fran'), Usuarios.nombresParaEntrar(), Usuarios.principalDe('Fran')], [true, ['Ana', 'Fran', 'Luis'], 'Fran']);
comprobar('814: separar uno que no está unido no hace nada', await Usuarios.separar(gestor, 'Luis'), false);

/* Un fichero con una vuelta (dos nombres unidos entre sí) no cuelga la app. */
await Carpetas.escribirTexto(gestor, 'usuarios.json', JSON.stringify({ nombres: ['A', 'B'], uniones: { A: 'B', B: 'A' } }));
await Usuarios.cargar(gestor);
comprobar('814: una vuelta en las uniones no cuelga y las dos siguen siendo la misma persona', [typeof Usuarios.principalDe('A'), Usuarios.esLaMisma('A', 'B')], ['string', true]);

/* Un conflicto de Dropbox: los nombres se juntan, las uniones se funden por clave y gana el fichero real. */
await Carpetas.escribirTexto(gestor, 'usuarios.json', JSON.stringify({ nombres: ['A', 'B', 'C'], uniones: { B: 'A' } }));
await Carpetas.escribirTexto(gestor, 'usuarios (copia en conflicto).json', JSON.stringify({ nombres: ['A', 'B', 'D'], uniones: { B: 'D', C: 'A' } }));
comprobar('814: un conflicto se funde', await Usuarios.fusionarConflicto(gestor, 'usuarios (copia en conflicto).json'), true);
const fundido = JSON.parse(await Carpetas.leerTexto(gestor, 'usuarios.json'));
comprobar('814: ... nombres juntos, uniones por clave, gana el real', [fundido.nombres, fundido.uniones], [['A', 'B', 'C', 'D'], { B: 'A', C: 'A' }]);

/* Un fichero roto no impide entrar: cargar() lo trata como lista vacía. */
await Carpetas.escribirTexto(gestor, 'usuarios.json', '{esto no es json');
comprobar('un usuarios.json roto se trata como lista vacía, sin reventar',
  await Usuarios.cargar(gestor), []);

console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
