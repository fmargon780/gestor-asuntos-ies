/* Prueba de la fila 867 de docs/COLA.md (docs/867-LO-IMPORTANTE-DEL-ASUNTO.md): «Importante», las notas del diario fijadas arriba.
   Chromium real, copia de pruebas (?demo=1&auto=1, el disco es falso: nunca se tocan datos reales). El asunto «Esteban Roca, Iván» de la
   demostración trae tres notas, dos de ellas fijadas (js/demo/datos-asuntos.js).
   Casos: la franja «Importante» debajo de la cabecera con texto entero, quién y cuándo; sin fijadas, sin franja; «Fijar arriba» y «Quitar de
   arriba» en el diario (la nota sigue en el diario, queda la línea «Fijada arriba por…» / «Quitada de arriba por…»); «+ Añadir»; «Escribir
   algo importante…» del menú «⋯» solo sin franja; asunto de lista de tareas; la franja en la ventana de enviar un correo, sin botones; asunto
   cerrado y directivo, sin botones; dos ordenadores que fijan a la vez no pierden ninguna; lo fijado sigue al volver a abrir. */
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
await pagina.waitForFunction(() => window.Demo && !Demo.montando, null, { timeout: 30000 });

const clave = (trozo) => pagina.evaluate((t) => App.E.listaAbiertos.filter((a) => a.nombre.indexOf(t) !== -1)[0].nombre, trozo);
const ESTEBAN = await clave('Esteban Roca');
const DUARTE = await clave('Duarte Gil');
const LARA = await clave('Lara Quintero');
async function abrir(nombre) {
  await pagina.evaluate(() => App.ir('abiertos'));
  await pagina.waitForTimeout(200);
  await pagina.evaluate((n) => App.abrirFicha(App.E.listaAbiertos.filter((a) => a.nombre === n)[0], 'abierto'), nombre);
  await pagina.waitForSelector('#pantalla-asunto:not(.oculto) #ficha-notas-lista', { state: 'attached', timeout: 10000 });
  await pagina.waitForTimeout(300);
  /* El Registro es un bloque plegado de la ficha: se abre como lo haría la persona. */
  await pagina.evaluate(() => FichaTarjetas.abrir('notas'));
  await pagina.waitForTimeout(200);
}
const franja = () => pagina.evaluate(() => {
  const f = document.querySelector('#ficha-importante .importante-franja');
  if (!f) return null;
  return {
    titulo: f.querySelector('.importante-titulo').textContent,
    notas: Array.prototype.map.call(f.querySelectorAll('.importante-nota'), (n) => ({ t: n.querySelector('.importante-texto').textContent, quien: n.querySelector('.importante-quien').textContent, cuando: n.querySelector('.importante-cuando').textContent.length > 8, quitar: !!n.querySelector('.importante-quitar') })),
    anadir: !!f.querySelector('.importante-anadir')
  };
});
const diario = () => pagina.evaluate(() => Array.prototype.map.call(document.querySelectorAll('#ficha-notas-lista .registro-linea'), (x) => ({
  t: x.querySelector('.nota-texto').textContent, auto: x.classList.contains('registro-auto'), boton: (x.querySelector('.nota-fijar') || {}).textContent || '' })));
const guardado = (n) => pagina.evaluate(async (k) => {   /* lo que hay de verdad en el fichero compartido */
  const r = await Carpetas.leerJson(window.Gestor.carpetaGestor(), 'asuntos.json');
  return r.asuntos[k];
}, n);

console.log('--- 1. la franja ---');
await abrir(ESTEBAN);
await comprobar('1. debajo de la cabecera, con el título «Importante», y sus dos notas enteras con quién y cuándo, y los botones', franja(), {
  titulo: 'Importante',
  notas: [
    { t: 'Pide que se le envíe el documento a otro correo: madre.esteban@correo-demo.es', quien: 'Revisor', cuando: true, quitar: true },
    { t: 'Llamó la madre; pasará a firmar el viernes por la mañana.', quien: 'Compañero', cuando: true, quitar: true }],
  anadir: true });
await comprobar('1. está justo después de la cabecera de la ficha', pagina.evaluate(() => {
  const f = document.querySelector('#ficha-importante');
  /* sin contar los huecos vacíos que hay entre medias (p. ej. #ficha-fin-tramite, que solo tiene algo en un asunto cerrado) */
  let e = f.previousElementSibling; while (e && e.tagName !== 'HEADER' && !e.textContent.trim()) e = e.previousElementSibling;
  return [e.tagName + '.' + e.className, !!f.querySelector('.importante-franja')];
}), ['HEADER.ficha-cabecera', true]);
await comprobar('1. en el diario, la fijada dice «Quitar de arriba» y la otra «Fijar arriba»', diario().then((l) => l.filter((x) => !x.auto).map((x) => x.boton)), ['Fijar arriba', 'Quitar de arriba', 'Quitar de arriba']);
await comprobar('1. el menú «⋯» no ofrece «Escribir algo importante…» mientras hay franja', pagina.evaluate(() => document.querySelector('.ficha-nombre [data-clave="escribir-importante"]').hidden), true);

console.log('--- 2. sin notas fijadas, sin franja ---');
await abrir(DUARTE);
await comprobar('2. un asunto sin fijadas no tiene franja', franja(), null);
await comprobar('2. y el menú «⋯» ofrece «Escribir algo importante…»', pagina.evaluate(() => document.querySelector('.ficha-nombre [data-clave="escribir-importante"]').hidden), false);

console.log('--- 3. fijar y quitar desde el diario ---');
await abrir(ESTEBAN);
await pagina.locator('#ficha-notas-lista .registro-linea', { hasText: 'Falta confirmar el teléfono' }).locator('.nota-fijar').click();
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-importante .importante-nota').length === 3, null, { timeout: 8000 });
await comprobar('3. «Fijar arriba»: sale en la franja sin recargar', franja().then((f) => f.notas.map((n) => n.t)), [
  'Pide que se le envíe el documento a otro correo: madre.esteban@correo-demo.es', 'Llamó la madre; pasará a firmar el viernes por la mañana.', 'Falta confirmar el teléfono de contacto.']);
await comprobar('3. el diario apunta «Fijada arriba por …» y el botón de esa nota cambia', diario().then((l) => [l.filter((x) => x.auto && /^Fijada arriba por Revisor: «Falta confirmar/.test(x.t)).length, l.filter((x) => x.t.indexOf('Falta confirmar') === 0)[0].boton]), [1, 'Quitar de arriba']);
await pagina.locator('#ficha-importante .importante-nota', { hasText: 'Falta confirmar' }).locator('.importante-quitar').click();
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-importante .importante-nota').length === 2, null, { timeout: 8000 });
await comprobar('3. «Quitar de arriba» en la franja: desaparece de la franja', franja().then((f) => f.notas.length), 2);
await comprobar('3. la nota sigue en el diario, con su botón «Fijar arriba», y queda «Quitada de arriba por …»', diario().then((l) => [l.filter((x) => x.t.indexOf('Falta confirmar') === 0)[0].boton, l.filter((x) => x.auto && /^Quitada de arriba por Revisor: «Falta confirmar/.test(x.t)).length]), ['Fijar arriba', 1]);
await comprobar('3. quitar una fijada desde el diario también', (async () => {
  await pagina.locator('#ficha-notas-lista .registro-linea', { hasText: 'Llamó la madre' }).locator('.nota-fijar').click();
  await pagina.waitForFunction(() => document.querySelectorAll('#ficha-importante .importante-nota').length === 1, null, { timeout: 8000 });
  return franja().then((f) => f.notas.map((n) => n.t));
})(), ['Pide que se le envíe el documento a otro correo: madre.esteban@correo-demo.es']);
await comprobar('3. nada se ha borrado: las tres notas siguen en el fichero compartido', guardado(ESTEBAN).then((f) => f.notas.filter((n) => !n.auto).map((n) => n.texto.slice(0, 12))), ['Pide que se ', 'Llamó la mad', 'Falta confir']);
await comprobar('3. lo fijado y quitado quedó como sucesos nuevos (nunca se borra uno)', guardado(ESTEBAN).then((f) => f.fijadas.map((s) => s.fijada)), [true, true, true, false, false]);

console.log('--- 4. «+ Añadir» y «Escribir algo importante…» ---');
await pagina.locator('#ficha-importante .importante-anadir').click();
await pagina.waitForSelector('#capa:not(.oculto) #importante-texto');
await pagina.fill('#importante-texto', 'Ojo: el padre es quien firma, no la madre');
await pagina.click('#cuadro-aceptar');
await pagina.waitForFunction(() => document.querySelectorAll('#ficha-importante .importante-nota').length === 2, null, { timeout: 8000 });
await comprobar('4. «+ Añadir»: la nota sale en la franja, ya fijada', franja().then((f) => f.notas.map((n) => n.t)), ['Pide que se le envíe el documento a otro correo: madre.esteban@correo-demo.es', 'Ojo: el padre es quien firma, no la madre']);
await comprobar('4. y queda también en el diario, como cualquier nota (con «Quitar de arriba»)', diario().then((l) => l.filter((x) => x.t.indexOf('Ojo: el padre') === 0).map((x) => [x.auto, x.boton])), [[false, 'Quitar de arriba']]);
await abrir(DUARTE);
await pagina.click('.ficha-nombre-menu-boton');
await pagina.locator('.ficha-menu-opcion', { hasText: 'Escribir algo importante…' }).click();
await pagina.waitForSelector('#capa:not(.oculto) #importante-texto');
await pagina.fill('#importante-texto', 'Pide el documento en otro correo');
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#ficha-importante .importante-franja', { timeout: 8000 });
await comprobar('4. sin franja, «⋯» › «Escribir algo importante…» saca la franja con la nota', franja().then((f) => f.notas.map((n) => [n.t, n.quien])), [['Pide el documento en otro correo', 'Revisor']]);
await comprobar('4. y la opción del menú se va (ya hay franja)', pagina.evaluate(() => document.querySelector('.ficha-nombre [data-clave="escribir-importante"]').hidden), true);
await comprobar('4. la nota escrita así está en el diario', diario().then((l) => l.filter((x) => !x.auto && x.t.indexOf('Pide el documento') === 0).map((x) => x.t)), ['Pide el documento en otro correo']);

console.log('--- 5. lo fijado sigue al volver a abrir (y lo ve el otro ordenador) ---');
await pagina.evaluate(() => App.ir('abiertos'));
await abrir(DUARTE);
await comprobar('5. al volver a abrir el asunto, sigue fijado', franja().then((f) => f && f.notas.length), 1);
await comprobar('5. otro ordenador (otra lectura del fichero compartido) ve la misma lista de fijadas', guardado(DUARTE).then((f) => f.fijadas.filter((s) => s.fijada).length), 1);

console.log('--- 6. un asunto de lista de tareas ---');
await pagina.evaluate(async (k) => {
  const t = App.E.tipos.filter((x) => x.tipo === App.tipoDeAsunto(App.E.listaAbiertos.filter((a) => a.nombre === k)[0]))[0];
  t.sinHitos = true;
  await App.guardarTipos();
  await Hitos.cambiar((d) => {
    d.porAsunto[k] = { creados: U.hoyIso(), hitos: [Hitos.normalizarHito({ id: 'lt1', titulo: 'Tareas', clase: 'paso', estado: 'encurso', listaDeTareas: true,
      guionPropio: [{ id: 'tt1', texto: 'Pedir el certificado', explicacion: '', accion: '' }] })] };
    return d;
  });
}, LARA);
await abrir(LARA);
await comprobar('6. sin fijadas, sin franja (también en una lista de tareas)', franja(), null);
await pagina.click('.ficha-nombre-menu-boton');
await pagina.locator('.ficha-menu-opcion', { hasText: 'Escribir algo importante…' }).click();
await pagina.waitForSelector('#capa:not(.oculto) #importante-texto');
await pagina.fill('#importante-texto', 'Lo pide por otro correo');
await pagina.click('#cuadro-aceptar');
await pagina.waitForSelector('#ficha-importante .importante-franja', { timeout: 8000 });
await comprobar('6. en una lista de tareas la franja sale debajo de la cabecera', pagina.evaluate(() => [!!document.querySelector('#ficha-guia .ash'), (() => { let e = document.querySelector('#ficha-importante').previousElementSibling; while (e && e.tagName !== 'HEADER' && !e.textContent.trim()) e = e.previousElementSibling; return e.tagName; })(), document.querySelectorAll('#ficha-importante .importante-nota').length]), [true, 'HEADER', 1]);

console.log('--- 7. la ventana de enviar ---');
await abrir(ESTEBAN);
await pagina.evaluate((k) => { const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0]; document.getElementById('cuadro-cuerpo').innerHTML = CorreoCuadro.cuerpoHtml(a, null, '', null); }, ESTEBAN);
await comprobar('7. el cuadro de correo lleva la franja arriba, con la nota y sin botones', pagina.evaluate(() => {
  const f = document.getElementById('correo-formulario').firstElementChild;
  return [f.className, f.querySelector('.importante-titulo').textContent, f.querySelectorAll('.importante-nota').length, f.querySelectorAll('button').length];
}), ['importante-franja', 'Importante', 2, 0]);
await comprobar('7. el de Séneca igual', pagina.evaluate((k) => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre === k)[0];
  const d = document.createElement('div'); d.innerHTML = SenecaCuadro.cuerpoHtml(a, null);
  const f = d.querySelector('#seneca-formulario').firstElementChild;
  return [f.className, f.querySelectorAll('.importante-nota').length, f.querySelectorAll('button').length];
}, ESTEBAN), ['importante-franja', 2, 0]);
await comprobar('7. un asunto sin fijadas no pone franja en la ventana', pagina.evaluate((k) => {
  const a = { nombre: 'x', ficha: { notas: [], fijadas: [] } };
  return /importante-franja/.test(CorreoCuadro.cuerpoHtml(a, null, '', null));
}, ESTEBAN), false);

console.log('--- 8. dos ordenadores a la vez, asunto cerrado y directivo ---');
await comprobar('8. dos fijados a la vez (como desde dos ordenadores) no pierden ninguno', pagina.evaluate(async (k) => {
  const quien = (n) => ({ nota: n, fijada: true, por: 'X', el: U.ahora() });
  const notas = ['2026-01-01T10:00:00.000Z', '2026-01-01T11:00:00.000Z'];
  await Promise.all(notas.map((n) => App.anotarLista(k, 'fijadas', { anadir: [quien(n)] })));
  const f = App.E.registro.asuntos[k].fijadas.map((s) => s.nota);
  return notas.every((n) => f.indexOf(n) !== -1);
}, ESTEBAN), true);
await comprobar('8. y al fundir dos fichas en conflicto se unen los sucesos de las dos', pagina.evaluate(() => {
  const a = { fijadas: [{ nota: 'a', fijada: true, el: '1' }] }, b = { fijadas: [{ nota: 'b', fijada: true, el: '2' }, { nota: 'a', fijada: true, el: '1' }] };
  return App.unirPorIdentidad(a.fijadas, b.fijadas, App.IDENTIDAD_LISTA.fijadas).map((s) => s.nota);
}), ['a', 'b']);
await comprobar('8. en un asunto cerrado la franja se ve sin botones (ni «Fijar arriba» en el diario)', pagina.evaluate(() => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre.indexOf('Esteban Roca') !== -1)[0];
  const antes = FichaNucleo.modoActual;
  FichaNucleo.modoActual = 'archivo';
  const f = NotasFijadasVer.html(a);
  const b = RegistroAsunto.html(RegistroAsunto.lineas(a), { editable: false });
  FichaNucleo.modoActual = antes;
  return [/importante-franja/.test(f), /<button/.test(f), /nota-fijar/.test(b)];
}), [true, false, false]);
await comprobar('8. para un directivo, la franja se ve sin botones', pagina.evaluate(() => {
  const a = App.E.listaAbiertos.filter((x) => x.nombre.indexOf('Esteban Roca') !== -1)[0];
  const era = NotasDirectivos.activa;
  NotasDirectivos.activa = () => true;
  const f = NotasFijadasVer.html(a);
  NotasDirectivos.activa = era;
  return [/importante-franja/.test(f), /<button/.test(f)];
}), [true, false]);

await comprobar('9. sin errores en la consola', Promise.resolve(errores), []);
await navegador.close();
if (fallos) { console.log('\n' + fallos + ' fallos'); process.exit(1); }
console.log('\nTodo bien.');
