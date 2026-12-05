/* Fila 860 (docs/860-PONER-EN-ORDEN-LOS-CAMPOS.md): Herramientas → «Poner en orden los campos». Copia de pruebas (demo), Chromium real:
   el disco es falso, nunca se tocan datos reales. La lista de prueba es datos-biblioteca/orden-campos-demo.json (mismo formato que la de verdad).

   1. El bloque sale en Herramientas; al abrirlo enseña lo que cambia (campos, grupo, «Qué es», materias, uniones, «No tocaré») y no cambia nada.
   2. «Cancelar» cierra sin tocar; «Ponerlos en orden» pide confirmación.
   3. Después: grupo, materia y «Qué es» de los campos; la materia nueva; el campo cambiado a mano y el que ya no existe se saltan y salen.
   4. Las uniones: el que desaparece ya no está, su plantilla usa el que se queda, también con el campo de la app.
   5. El botón ya no sale. 6. Los campos de la app traen su «Qué es» (tabla del código) y la lista del código es la de la lista aprobada. */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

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
const p = await navegador.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await p.goto(BASE + '?demo=1&auto=1');
await p.waitForSelector('#franja-demo', { timeout: 30000 });
await p.waitForFunction(() => window.App && App.E && App.E.campos && window.CamposOrden, null, { timeout: 30000 });
await p.waitForTimeout(2500);

const campo = (id) => p.evaluate((i) => { const c = App.E.campos.propios.find((x) => x.id === i); return c ? { grupo: c.grupo || '', materia: c.materia || '', que: c.que || '' } : null; }, id);
const correo = () => p.evaluate(async () => { const a = await Plantillas.cargar(App.E.gestor); const x = a.lista.find((l) => l.id === 'pl-demo-kms'); return [x.asunto, x.texto]; });
const materias = () => p.evaluate(() => (App.E.campos.materias || CamposNucleo.MATERIAS_DE_PARTIDA).slice());
const antes = await p.evaluate(() => JSON.stringify(App.E.campos));
const asuntosConKms = await p.evaluate(() => Object.keys(App.E.registro.asuntos).filter((n) => { const c = App.E.registro.asuntos[n].campos; return c && !Array.isArray(c) && (c['propio:p-kms'] || c['propio:p-aite-kms']); }).length);

console.log('--- 1. el bloque y su informe ---');
await p.evaluate(() => App.ir('herramientas'));
await p.waitForSelector('#bloque-orden-campos', { state: 'attached' });
await comprobar('1a. «Poner en orden los campos» sale en Herramientas y no hay informe hasta abrirlo', p.evaluate(() => [!!document.getElementById('bloque-orden-campos').closest('#pantalla-herramientas'), !!document.getElementById('btn-orden-campos')]), [true, false]);
await p.evaluate(() => { document.getElementById('bloque-orden-campos').open = true; });
await p.waitForSelector('#btn-orden-campos');
const informe = await p.evaluate(() => document.getElementById('orden-campos-salida').textContent);
await comprobar('1b. dice que no se ha cambiado nada y trae las partes', ['todavía no se ha cambiado nada', 'Materias que se crean', 'Se unen campos repetidos', 'No tocaré'].map((t) => informe.indexOf(t) !== -1), [true, true, true, true]);
await comprobar('1c. cuántos cambian de grupo y reciben su «Qué es»: 3 campos y «curso»; el cambiado a mano y el que no existe no se tocan', [/Cambian 4 campos del centro/.test(informe), /«Ayudas y becas»/.test(informe), /«Protocolo en marcha»: ya estaba cambiado a mano/.test(informe), /«Un campo que ya no existe»: ya no está/.test(informe)], [true, true, true, true]);
await comprobar('1d. las uniones dicen cuál se queda, también con el de la app', [/«Kilómetros reconocidos» se une con «AITE - Kms reconocidos»: se queda «AITE - Kms reconocidos»/.test(informe), /«Horario de atención al público» se une con «Horario de atención» \(el que trae la app\)/.test(informe)], [true, true]);
await comprobar('1e. mirar no cambia nada', p.evaluate(() => [JSON.stringify(App.E.campos), CamposOrden.aplicado()]).then(([c, a]) => [c === antes, a]), [true, false]);

console.log('--- 2. cancelar y confirmar ---');
await p.click('#btn-orden-campos-cancelar');
await comprobar('2a. «Cancelar» cierra el bloque sin cambiar nada', p.evaluate(() => [document.getElementById('bloque-orden-campos').open, JSON.stringify(App.E.campos) === 'x']), [false, false]);
await comprobar('2a2. y sigue sin estar hecho', p.evaluate(() => CamposOrden.aplicado()), false);
await p.evaluate(() => { document.getElementById('bloque-orden-campos').open = true; });
await p.waitForSelector('#btn-orden-campos');
await p.click('#btn-orden-campos');
await p.waitForSelector('#capa:not(.oculto)');
await comprobar('2b. la ventana dice qué hace', p.evaluate(() => document.querySelector('#capa').textContent.indexOf('Esto no se puede repetir') !== -1), true);
await p.evaluate(() => document.getElementById('cuadro-cancelar') && document.getElementById('cuadro-cancelar').click());
await p.waitForTimeout(400);
await comprobar('2c. cancelar la ventana no cambia nada', p.evaluate(() => [JSON.stringify(App.E.campos), CamposOrden.aplicado()]).then(([c, a]) => [c === antes, a]), [true, false]);
await p.click('#btn-orden-campos');
await p.waitForSelector('#capa:not(.oculto)');
await p.click('#cuadro-aceptar');
await p.waitForFunction(() => CamposOrden.aplicado(), null, { timeout: 60000 });
await p.waitForTimeout(1000);

console.log('--- 3. grupo, materia y «Qué es» ---');
await comprobar('3a. «Beca solicitada»: Del trámite · Ayudas y becas · su «Qué es»', campo('po-convocatoria'), { grupo: 'Del trámite', materia: 'Ayudas y becas', que: 'Nombre de la convocatoria de la beca, ayuda o subvención.' });
await comprobar('3b. «Compromiso con la familia» e «Suministro contratado»', Promise.all([campo('po-compromiso'), campo('po-importe')]), [
  { grupo: 'Del trámite', materia: 'Convivencia', que: 'Si el compromiso con la familia es educativo o de convivencia.' },
  { grupo: 'Del trámite', materia: 'Compras y facturas', que: 'Importe de la compra o del contrato, sin IVA.' }]);
await comprobar('3c. la materia nueva «Ayudas y becas» está entre las materias, con las de antes', materias(), ['Actividades extraescolares', 'Certificados', 'Compras y facturas', 'Convivencia', 'Matrícula', 'Ayudas y becas']);
await comprobar('3d. «Protocolo en marcha», cambiado a mano, queda como estaba', campo('po-protocolo'), { grupo: 'Asunto', materia: '', que: 'El protocolo que yo he escrito a mano' });
await comprobar('3e. el campo calculado «Curso» recibe su grupo y su «Qué es»', p.evaluate(() => { const c = App.E.campos.calculados.find((x) => x.id === 'curso'); return [c.grupo, c.que]; }), ['Persona', 'Curso de la persona (3.º ESO, 1.º Bachillerato…), sacado de su grupo.']);
await comprobar('3f. en Ajustes › El centro › Campos salen bajo su grupo y materia', p.evaluate(async () => { const l = await CamposListaDatos.lista(); const c = l.find((x) => x.propioId === 'po-convocatoria'); return [c.grupo, c.materia, c.que]; }),
  ['Del trámite', 'Ayudas y becas', 'Nombre de la convocatoria de la beca, ayuda o subvención.']);

console.log('--- 4. las uniones ---');
await comprobar('4a. «Kilómetros reconocidos» ya no está y «AITE - Kms reconocidos» sí', p.evaluate(() => ['p-kms', 'p-aite-kms', 'po-horario'].map((i) => App.E.campos.propios.some((x) => x.id === i))), [false, true, false]);
await comprobar('4b. la plantilla del correo usa el que se queda', correo(), ['Kilómetros reconocidos: {campo:AITE - Kms reconocidos}', 'Se le reconocen {campo:AITE - Kms reconocidos} kilómetros ({campo:AITE - Kms reconocidos} según el AITE).\n\n{si:Tipo de ayuda=Beca} Al ser una beca, hace falta el justificante.']);
await comprobar('4c. los valores de los asuntos: ninguno se queda con el campo que desaparece', p.evaluate(() => Object.keys(App.E.registro.asuntos).filter((n) => { const c = App.E.registro.asuntos[n].campos; return c && !Array.isArray(c) && c['propio:p-kms']; }).length), 0);
await comprobar('4d. y los asuntos con kilómetros siguen siendo los mismos', p.evaluate(() => Object.keys(App.E.registro.asuntos).filter((n) => { const c = App.E.registro.asuntos[n].campos; return c && !Array.isArray(c) && c['propio:p-aite-kms']; }).length), asuntosConKms);

console.log('--- 5. el resumen y el bloque ---');
const hecho = await p.evaluate(() => (document.getElementById('orden-campos-salida') || {}).textContent || '');
await comprobar('5a. «Hecho: …» y «No he tocado»', [/Hecho: 4 campos puestos en su grupo y 2 parejas unidas/.test(hecho), /No he tocado/.test(hecho), /«Protocolo en marcha»: ya estaba cambiado a mano/.test(hecho), /«Un campo que ya no existe»: ya no está/.test(hecho)], [true, true, true, true]);
await p.evaluate(() => { App.ir('herramientas'); });
await p.waitForTimeout(800);
await comprobar('5b. al volver a Herramientas el botón ya no sale', p.evaluate(() => !!document.getElementById('bloque-orden-campos')), false);

console.log('--- 6. los campos de la app ---');
await comprobar('6a. «firmante» y «Horario de atención» traen su «Qué es» y su grupo', p.evaluate(() => [CamposDelCodigo.de('h:firmante'), CamposDelCodigo.de('h:horario de atencion')].map((c) => [c.grupo, !!c.que])), [['Firmantes', true], ['Centro', true]]);
await comprobar('6b. una actividad extraescolar sale «Del trámite» con su materia', p.evaluate(() => { const c = CamposDelCodigo.de('h:actividad lugar'); return [c.grupo, c.materia]; }), ['Del trámite', 'Actividades extraescolares']);
const lista = JSON.parse(readFileSync('docs/860-DATOS.json', 'utf8'));
await comprobar('6c. todos los campos de la app de la lista aprobada están en la tabla del código', p.evaluate((claves) => claves.filter((c) => !CamposDelCodigo.de('h:' + c) && !CamposDelCodigo.de('d:' + c)), lista.app.map((a) => a.clave)), []);
await comprobar('6d. el fichero de datos de la app es el de la lista aprobada', Promise.resolve(readFileSync('datos-biblioteca/orden-campos.json', 'utf8') === readFileSync('docs/860-DATOS.json', 'utf8')), true);

await comprobar('sin errores de consola', Promise.resolve(errores), []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' fallos.' : '\ntodo bien');
process.exit(fallos ? 1 : 0);
