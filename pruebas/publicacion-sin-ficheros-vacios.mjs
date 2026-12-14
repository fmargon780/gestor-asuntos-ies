/* Prueba de la fila 962 (docs/962-PUBLICACION-SIN-FICHEROS-VACIOS.md): `scripts/comprobar-ficheros-servidos.sh` da por buena una copia servida entera y falla
   (y dice cuál) si la dirección sirve un fichero vacío, con otra longitud o ausente. Servidor local de la propia prueba; no toca nada real. */
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';

const copia = fs.mkdtempSync(path.join(os.tmpdir(), 'copia-'));
fs.mkdirSync(path.join(copia, 'js'));
fs.writeFileSync(path.join(copia, 'index.html'), '<html>hola</html>');
fs.writeFileSync(path.join(copia, 'js', 'a.js'), 'var a = 1;\n');
fs.writeFileSync(path.join(copia, 'vacio-a-proposito.txt'), '');
let fallos = 0;
function comprobar(t, real, esperado) {
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + t + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); } else console.log('bien   ' + t);
}
let modo = 'bien';
const servidor = http.createServer((req, res) => {
  const f = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '');
  const real = path.join(copia, f);
  if (!fs.existsSync(real)) { res.statusCode = 404; return res.end(); }
  if (modo === 'vacio' && f === 'js/a.js') return res.end('');
  if (modo === 'corto' && f === 'index.html') return res.end('<html>');
  res.end(fs.readFileSync(real));
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + servidor.address().port;
const correr = () => new Promise((resolver) => {
  const h = spawn('bash', ['scripts/comprobar-ficheros-servidos.sh', copia, base]);   /* asíncrono: el servidor de esta misma prueba tiene que poder contestar */
  let stdout = '';
  h.stdout.on('data', (d) => { stdout += d; });
  h.on('close', (status) => resolver({ status, stdout }));
});

let r = await correr();
comprobar('1. copia servida entera: sale 0 y dice cuántos ficheros (los de 0 bytes no cuentan)', [r.status, /Comprobados 2 ficheros/.test(r.stdout)], [0, true]);
modo = 'vacio'; r = await correr();
comprobar('2. un fichero que llega vacío: sale 1 y lo nombra', [r.status, /MAL js\/a\.js: sirve 0 bytes/.test(r.stdout)], [1, true]);
modo = 'corto'; r = await correr();
comprobar('3. un fichero que llega cortado: sale 1 y lo nombra', [r.status, /MAL index\.html/.test(r.stdout)], [1, true]);
modo = 'bien'; fs.unlinkSync(path.join(copia, 'js', 'a.js')); fs.writeFileSync(path.join(copia, 'js', 'b.js'), 'x');
r = await correr();
comprobar('4. otra vez entero: sale 0', r.status, 0);
servidor.close();
console.log(fallos ? '\n' + fallos + ' fallo(s)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
