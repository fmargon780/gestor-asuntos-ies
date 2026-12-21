/* Prueba de la fila 1036 de docs/COLA.md (docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md): «Crear varios desde una lista» lee el
   texto de Jefatura se redacte como se redacte. Con Chromium real y los datos inventados (?demo=1&auto=1&aula=1&aviso=1).
   Todos los nombres son inventados. */

import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1&aviso=1';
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
await pagina.waitForFunction(() => App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVIVENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Vera Montes/.test(x.nombre)), null, { timeout: 60000 });
/* la demostración acaba de apuntar lo cerrado en base/: se espera a verlo, no a una pausa. Un bucle y no `waitForFunction(async …)`, que no espera (docs/LECCIONES.md). */
{
  let visto = 0;
  for (let i = 0; i < 120 && visto < 2; i++) {
    visto = await pagina.evaluate(async () => (await Base.leer()).asuntos.filter((a) => /CONVIVENCIA/.test(a.tipo) && !a.abierto && (a.campos || []).some((c) => c.nombre === 'Primer día' && c.valor)).length);
    if (visto < 2) await pagina.waitForTimeout(500);
  }
}

const TIPO = 'EXPULSIÓN AULA CONVIVENCIA';
const PERSONAS = ['Pérez Gil, Hugo', 'Sanz Rey, Noa', 'Vera Montes, Lucas'];
/* Lo que lee la pieza pura, sin pantalla ni asuntos: [{ quien, grupo, desde, dias, avisos }] */
async function lectura(texto, fecha) {
  return pagina.evaluate(async ([t, f]) => {
    const lista = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || [];
    const r = AulaAviso.leer(t, { lista, ajustes: {}, referencia: f || '2026-12-18' });
    return { esperados: r.esperados, filas: r.filas.map((x) => ({ quien: x.persona ? x.persona.nombre : null, texto: x.texto, grupo: x.grupo, desde: x.desde, dias: String(x.dias), avisos: x.avisos.map((a) => a.tipo),
      candidatas: x.candidatas.map((p) => p.nombre) })) };
  }, [texto, fecha]);
}
const resumen = (r) => r.filas.map((x) => [x.quien, x.desde, x.dias, x.avisos.length]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
const ESPERADO = PERSONAS.map((p) => [p, '2026-12-21', '2', 0]);

console.log('--- 1. el mismo texto escrito de ocho maneras ---');
const REDACCIONES = {
  'el correo de Jefatura': 'Buenas tardes,\nSoy Ana Ruiz, sustituta de Rosa Luna.\n\nPara la semana que viene, tendremos tres alumnos para el aula de convivencia:\nLucas Vera Montes de 1º ESO F estará 2 días lectivos; el 21 y 22 de diciembre.\nNoa Sanz Rey de 1º ESO G estará 2 días lectivos; el 21 y 22 de diciembre.\nHugo Pérez Gil de 2º ESO D estará 2 días lectivos; el 21 y el 22 diciembre.\n\nAgradecería que se avisara a las familias y se pidiera tarea a los profesores.',
  'apellidos delante, con coma': 'ALUMNADO PARA EL AULA DE CONVIVENCIA\nVera Montes, Lucas (1º ESO F) 2 días, del 21 al 22 de diciembre.\nSanz Rey, Noa (1º ESO G) 2 días, del 21 al 22 de diciembre.\nPérez Gil, Hugo (2º ESO D) 2 días, del 21 al 22 de diciembre.',
  'fechas con barras': 'Alumnos: Lucas Vera Montes 1º F, 2 días: 21/12 y 22/12\nNoa Sanz Rey 1º G, 2 días: 21/12 y 22/12\nHugo Pérez Gil 2º D, 2 días: 21/12 y 22/12',
  'una fecha común, dicha una sola vez': 'El lunes 21 y el martes 22 de diciembre estarán en el aula de convivencia:\n- Vera Montes, Lucas (1º F)\n- Sanz Rey, Noa (1º G)\n- Pérez Gil, Hugo (2º D)\nSon 2 días lectivos.',
  'todo en una frase': 'Lucas Vera Montes (1º F), Noa Sanz Rey (1º G) y Hugo Pérez Gil (2º D) estarán dos días lectivos en el aula de convivencia, el 21 y 22 de diciembre.',
  'grupos pegados y «los días»': 'Pasarán al aula Pérez Gil, Hugo 2ºESO D; Vera Montes, Lucas 1ºESO F y Sanz Rey, Noa 1ºESO G los días 21 y 22 de diciembre (2 días).',
  'mayúsculas, sin tildes y guiones': 'VERA MONTES, LUCAS - 1º F - del 21-12-2026 al 22-12-2026\nSANZ REY, NOA - 1º G - del 21-12-2026 al 22-12-2026\nPEREZ GIL, HUGO - 2º D - del 21-12-2026 al 22-12-2026',
  'meses abreviados y día de la semana': 'Lucas Vera Montes 1º F: lunes 21 dic y martes 22 dic (2 días lectivos)\nNoa Sanz Rey 1º G: lunes 21 dic y martes 22 dic (2 días lectivos)\nHugo Pérez Gil 2º D: lunes 21 dic y martes 22 dic (2 días lectivos)'
};
for (const [nombre, texto] of Object.entries(REDACCIONES)) {
  await comprobar('1. ' + nombre + ': tres alumnos, 21 de diciembre, 2 días, sin avisos', lectura(texto).then(resumen), ESPERADO);
}
await comprobar('1. el correo: sin las dos personas que no son alumnado, y «tres alumnos» cuadra', lectura(REDACCIONES['el correo de Jefatura']).then((r) => [r.filas.length, r.esperados]), [3, 3]);
await comprobar('1. el año sale de la fecha del texto: un texto de enero con fechas de diciembre es del año anterior', lectura('Lucas Vera Montes 1º F, 2 días, el 21 y 22 de diciembre', '2027-01-10').then((r) => r.filas[0].desde), '2026-12-21');

console.log('--- 2. nombres difíciles y lo que no se entiende ---');
await comprobar('2. partícula, nombre sin la segunda parte y apellido compuesto con guion', lectura('Álvaro de la Cruz Ruiz 3º D, Yusuf Ben Ali 2º D y Julia García-Lomas Prieto 1º Bach B: 2 días, el 21 y 22 de diciembre.').then((r) => r.filas.map((x) => [x.quien, x.avisos.length])),
  [['De la Cruz Ruiz, Álvaro', 0], ['Ben Ali, Yusuf Amin', 0], ['García-Lomas Prieto, Julia', 0]]);
await comprobar('2. dos alumnos con el mismo nombre: el grupo escrito decide', lectura('Adrián Soler Vega de 3º A, 2 días, el 21 y 22 de diciembre.').then((r) => [r.filas[0].quien, r.filas[0].avisos.length]), ['Soler Vega, Adrián', 0]);
await comprobar('2. sin grupo, se elige: dos candidatos y aviso', lectura('Adrián Soler Vega, 2 días, el 21 y 22 de diciembre.').then((r) => [r.filas[0].quien, r.filas[0].candidatas.length, r.filas[0].avisos]), [null, 2, ['alumno']]);
await comprobar('2. un apellido con una errata: «puede faltar un alumno» y propone al correcto', lectura('Hugo Peres Gil de 2º D, 2 días, el 21 y 22 de diciembre.').then((r) => [r.filas[0].quien, r.filas[0].candidatas[0], r.filas[0].avisos]), [null, 'Pérez Gil, Hugo', ['alumno']]);
await comprobar('2. un nombre que no existe, con su grupo: «puede faltar un alumno» y sin propuesta', lectura('Pepe Nadie Nadie de 1º F, 2 días, el 21 y 22 de diciembre.').then((r) => [r.filas[0].quien, r.filas[0].candidatas.length, r.filas[0].avisos]), [null, 0, ['alumno']]);
await comprobar('2. el nombre a medias (sin segundo apellido) y sin grupo: no se da por seguro', lectura('Hugo Pérez, 2 días, el 21 y 22 de diciembre.').then((r) => [r.filas[0].quien, r.filas[0].candidatas[0], r.filas[0].avisos]), [null, 'Pérez Gil, Hugo', ['alumno']]);
await comprobar('2. el nombre a medias pero con su grupo y único: seguro', lectura('Hugo Pérez de 2º D, 2 días, el 21 y 22 de diciembre.').then((r) => [r.filas[0].quien, r.filas[0].avisos.length]), ['Pérez Gil, Hugo', 0]);
await comprobar('2. «tres alumnos» y solo dos reconocidos', lectura('Tendremos tres alumnos: Lucas Vera Montes 1º F y Noa Sanz Rey 1º G, 2 días, el 21 y 22 de diciembre.').then((r) => [r.esperados, r.filas.filter((x) => x.quien).length]), [3, 2]);
await comprobar('2. «el 21 y el 23»: días no seguidos, con su aviso', lectura('Lucas Vera Montes 1º F, 2 días, el 21 y el 23 de diciembre.').then((r) => r.filas[0].avisos), ['sueltos']);
await comprobar('2. el día de la semana que no es el de la fecha', lectura('Lucas Vera Montes 1º F, 2 días, el martes 21 y el martes 22 de diciembre.').then((r) => r.filas[0].avisos), ['semana']);
await comprobar('2. los días no cuadran con las fechas', lectura('Lucas Vera Montes 1º F, 3 días, del 21 al 22 de diciembre.').then((r) => r.filas[0].avisos), ['dias']);
await comprobar('2. sin fechas: nada inventado', lectura('Lucas Vera Montes 1º F, 2 días.').then((r) => [r.filas[0].desde, r.filas[0].dias]), ['', '2']);

console.log('--- 3. la pantalla ---');
const CORREO = REDACCIONES['el correo de Jefatura'];
await pagina.evaluate((t) => AulaAvisoPantalla.abrir({ texto: t, fecha: '2026-12-18', origen: 'El correo' }), CORREO);
await pagina.waitForSelector('.aa-fila', { timeout: 15000 });
const medidas = await pagina.evaluate(() => {
  const c = document.querySelector('.aa-caja').getBoundingClientRect(), i = document.querySelector('.aa-izq').getBoundingClientRect(), d = document.querySelector('.aa-der').getBoundingClientRect();
  return { ancho: Math.round(c.width / innerWidth * 100), izqAncha: i.width > 400, dosColumnas: Math.abs(i.top - d.top) < 40 && i.right <= d.left + 2 };
});
await comprobar('3. a todo el ancho, con el texto a la izquierda y las filas a la derecha', [medidas.ancho >= 95, medidas.izqAncha, medidas.dosColumnas], [true, true, true]);
await comprobar('3. el texto entero se ve, con los tres nombres señalados', pagina.evaluate(() => [document.querySelectorAll('.aa-texto-leido mark').length, /Soy Ana Ruiz/.test(document.querySelector('.aa-texto-leido').textContent), document.getElementById('aa-resultado').textContent.indexOf('Alumnos encontrados: 3') !== -1]), [3, true, true]);
const filas = () => pagina.evaluate(() => Array.from(document.querySelectorAll('.aa-fila')).map((f) => ({
  quien: f.querySelector('.aa-quien strong').textContent, desde: f.querySelector('.aa-desde').value, dias: f.querySelector('.aa-dias').value,
  amarilla: f.classList.contains('aa-amarilla'), gris: f.classList.contains('aa-gris'), hecha: f.classList.contains('aa-hecha'),
  marcada: f.querySelector('.aa-marca').checked, estado: (f.querySelector('.aa-estado') || {}).textContent || '', frase: f.querySelector('.aa-frase').textContent,
  aviso: Array.from(f.querySelectorAll('.aa-aviso')).map((s) => s.textContent).join(' | ') })));
let f = await filas();
await comprobar('3. cada fila enseña la frase de la que sale', f.map((x) => /estará 2 días lectivos/.test(x.frase) && x.frase.indexOf(x.quien.split(',')[1].trim()) !== -1), [true, true, true]);
const por = (n) => f.filter((x) => x.quien === n)[0];
await comprobar('3. Pérez Gil, Hugo: lista, marcada, sin amarillo', [por('Pérez Gil, Hugo').marcada, por('Pérez Gil, Hugo').amarilla], [true, false]);
await comprobar('3. Vera Montes, Lucas (abierto con primer día el 14): amarillo, sin marcar, «Ya tiene un asunto…» con «Cambiar sus fechas» y «Crear otro»', [por('Vera Montes, Lucas').amarilla, por('Vera Montes, Lucas').marcada, /Ya tiene un asunto con primer día lunes 14 de diciembre/.test(por('Vera Montes, Lucas').aviso), /Cambiar sus fechas/.test(por('Vera Montes, Lucas').aviso), /Crear otro/.test(por('Vera Montes, Lucas').aviso)], [true, false, true, true, true]);
await comprobar('3. Sanz Rey, Noa (cerrado con el mismo primer día): gris, «Ya existe», sin marcar', [por('Sanz Rey, Noa').gris, por('Sanz Rey, Noa').estado, por('Sanz Rey, Noa').marcada], [true, 'Ya existe', false]);
await comprobar('3. el botón dice «Crear 1 asunto»', pagina.textContent('#aa-crear'), 'Crear 1 asunto');

console.log('--- 4. «Cambiar sus fechas» ---');
const antes = await pagina.evaluate(async () => {
  const campos = await Campos.leer(App.E.gestor);
  const k = (n) => Campos.claveDeCampo({ origen: 'propio', id: campos.propios.filter((p) => p.nombre === n)[0].id });
  const a = App.E.listaAbiertos.filter((x) => /Vera Montes/.test(x.nombre))[0];
  const c = (App.E.registro.asuntos[a.nombre] || {}).campos || {};
  return { n: App.E.listaAbiertos.length, primer: c[k('Primer día')].valor };
});
await comprobar('4. antes: el asunto de Lucas tiene el primer día el 14', antes.primer, '2026-12-14');
await pagina.click('.aa-fila:has-text("Vera Montes") .aa-opcion:has-text("Cambiar sus fechas")');
await pagina.waitForSelector('.aa-fila.aa-hecha', { timeout: 15000 });
const despues = await pagina.evaluate(async () => {
  const campos = await Campos.leer(App.E.gestor);
  const k = (n) => Campos.claveDeCampo({ origen: 'propio', id: campos.propios.filter((p) => p.nombre === n)[0].id });
  const a = App.E.listaAbiertos.filter((x) => /Vera Montes/.test(x.nombre))[0];
  const c = (App.E.registro.asuntos[a.nombre] || {}).campos || {};
  return { n: App.E.listaAbiertos.length, primer: c[k('Primer día')].valor, dias: c[k('Días lectivos')].valor };
});
await comprobar('4. después: el primer día del asunto de Lucas es el 21, con 2 días, y no se ha creado ningún asunto', [despues.primer, despues.dias, despues.n], ['2026-12-21', '2', antes.n]);
f = await filas();
await comprobar('4. la fila queda «Fechas cambiadas», sin marcar', [por('Vera Montes, Lucas') && f.filter((x) => /Vera Montes/.test(x.quien))[0].estado, f.filter((x) => /Vera Montes/.test(x.quien))[0].marcada], ['Fechas cambiadas', false]);

console.log('--- 5. crear con un documento suelto esperando asunto ---');
await pagina.evaluate(() => { window.__suelto = { nombre: 'documento-suelto.pdf' }; App.E.pendiente = window.__suelto; });
await pagina.click('#aa-crear');
await pagina.waitForFunction(() => App.E.listaAbiertos.some((a) => /Pérez Gil/.test(a.nombre)), null, { timeout: 40000 });
await comprobar('5. se crea el asunto de Hugo, y el documento suelto sigue esperando (no entra en su carpeta)', pagina.evaluate(() => [App.E.pendiente === window.__suelto, App.E.listaAbiertos.filter((a) => /Pérez Gil/.test(a.nombre)).length]), [true, 1]);
await pagina.evaluate(() => { App.E.pendiente = null; try { App.pintarPendiente(); } catch (e) { /* sin aviso */ } });
await pagina.waitForFunction(() => !document.querySelector('.aa-pantalla'), null, { timeout: 15000 });

console.log('--- 6. un fallo en el segundo de tres: la pantalla no se cierra y repetir crea solo ese ---');
const TRES = 'Álvaro de la Cruz Ruiz 3º D, 2 días, el 22 y 23 de diciembre.\nYusuf Ben Ali 2º D, 2 días, el 22 y 23 de diciembre.\nInés Ruiz de la Torre Vidal 4º B, 2 días, el 22 y 23 de diciembre.';
await pagina.evaluate((t) => {
  window.__llamadas = 0; window.__fallar = true;
  const original = App.crearAsuntoDelFormulario;
  window.__original = original;
  App.crearAsuntoDelFormulario = async function () {
    window.__llamadas++;
    if (window.__fallar && window.__llamadas === 2) { window.__fallar = false; throw new Error('fallo provocado'); }
    return original.apply(this, arguments);
  };
  AulaAvisoPantalla.abrir({ texto: t, fecha: '2026-12-18' });
}, TRES);
await pagina.waitForSelector('.aa-fila', { timeout: 15000 });
await comprobar('6. tres filas marcadas', filas().then((x) => x.map((y) => y.marcada)), [true, true, true]);
await pagina.click('#aa-crear');
await pagina.waitForFunction(() => document.querySelectorAll('.aa-fila.aa-hecha').length === 2 && document.querySelector('.aa-error'), null, { timeout: 60000 });
f = await filas();
await comprobar('6. la pantalla sigue abierta: primero y tercero «Creado», el segundo con su motivo', [f.map((x) => x.estado), /fallo provocado/.test(f[1].aviso), f[1].marcada], [['Creado', '', 'Creado'], true, true]);
await pagina.click('#aa-crear');
await pagina.waitForFunction(() => !document.querySelector('.aa-pantalla'), null, { timeout: 60000 });
await comprobar('6. repetir crea solo el que faltaba: tres asuntos, uno de cada', pagina.evaluate(() => ['De la Cruz', 'Ben Ali', 'Ruiz de la Torre'].map((n) => App.E.listaAbiertos.filter((a) => a.nombre.indexOf(n) !== -1).length)), [1, 1, 1]);
await pagina.evaluate(() => { App.crearAsuntoDelFormulario = window.__original; });

console.log('--- 7. el texto pegado va siempre escapado ---');
await pagina.evaluate(() => AulaAvisoPantalla.abrir({ texto: 'Nota <b>importante</b> <img src=x onerror="window.__roto=1">\nLucas Vera Montes 1º F, 2 días, el 28 y 29 de diciembre.', fecha: '2026-12-18' }));
await pagina.waitForSelector('.aa-fila', { timeout: 15000 });
await comprobar('7. se ve el texto tal cual, sin elementos de más', pagina.evaluate(() => [document.querySelectorAll('.aa-texto-leido b, .aa-texto-leido img').length, document.querySelector('.aa-texto-leido').textContent.indexOf('<b>importante</b>') !== -1, !window.__roto]), [0, true, true]);
await pagina.click('#aa-cancelar');

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\nFALLAN ' + fallos : '\nTodo bien.');
process.exit(fallos ? 1 : 0);
