/* Prueba de la fila 1037 de docs/COLA.md (docs/1037-ASUNTOS-DEL-AULA-DESDE-EL-CORREO.md): crear los asuntos del aula de convivencia desde
   el propio correo de Jefatura, en «Ha llegado». Con Chromium real y los datos inventados (?demo=1&auto=1&aula=1&aviso=1&latido=hoy). */

import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&aula=1&aviso=1&latido=hoy';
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
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && !Demo.montando && window.Bandeja && BandejaNucleo.correos() && BandejaNucleo.correos().length >= 7 &&
  App.E.tipos.some((t) => t.tipo === 'EXPULSIÓN AULA CONVIVENCIA' && t.sinHitos) && App.E.listaAbiertos.some((x) => /Vera Montes/.test(x.nombre)), null, { timeout: 90000 });
await pagina.evaluate(() => {
  window.__gm = [];
  ['metidoEnUnAsunto', 'descartado', 'asuntoArchivado', 'asuntoReabierto'].forEach((q) => { const o = CorreoGmail[q]; CorreoGmail[q] = function (x) { window.__gm.push(q + ':' + JSON.stringify([].concat(x).map((h) => h.id))); return o.apply(this, arguments); }; });
  BandejaPantalla.desplegar();
});

/* Las tarjetas se leen del texto en pantalla; se espera a lo que se busca, nunca a una pausa fija. */
const tarjetas = () => pagina.evaluate(() => Array.from(document.querySelectorAll('#bandeja-correos .tarjeta')).map((t) => ({
  titulo: t.querySelector('.tarjeta-nombre').textContent,
  texto: t.innerText.replace(/\n+/g, ' | '),
  botones: Array.from(t.querySelectorAll('.acciones > .boton')).map((b) => b.textContent),
  principal: Array.from(t.querySelectorAll('.acciones > .boton-principal')).map((b) => b.textContent) })));
async function esperar(condicion, arg) {
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    if (await pagina.evaluate(condicion, arg)) return true;
    await pagina.waitForTimeout(150);
  }
  return false;
}
const de = async (t) => (await tarjetas()).filter((x) => x.titulo.indexOf(t) === 0)[0];
const grises = () => pagina.evaluate(() => Array.from(document.querySelectorAll('#bandeja-correos .linea-ya-guardado')).map((l) => l.innerText.replace(/\n+/g, ' | ')));
async function volverAMirar() { await pagina.evaluate(() => Bandeja.mirarDeNuevo(true)); await pagina.waitForTimeout(100); }
async function esperarBoton(titulo, texto) {
  return esperar(([t, b]) => Array.from(document.querySelectorAll('#bandeja-correos .tarjeta')).some((x) => x.querySelector('.tarjeta-nombre').textContent.indexOf(t) === 0 && Array.from(x.querySelectorAll('.acciones > .boton')).some((y) => y.textContent === b)), [titulo, texto]);
}

console.log('--- 1. la tarjeta ---');
await esperarBoton('ALUMNADO PARA EL AULA', 'Crear los asuntos del aula (3)');
let c1 = await de('ALUMNADO PARA EL AULA');
await comprobar('1. el correo de Jefatura lleva «Crear los asuntos del aula (3)», destacado, y no «Crear el asunto»', [c1.botones.indexOf('Crear los asuntos del aula (3)') !== -1, c1.botones.indexOf('Crear el asunto'), c1.principal], [true, -1, ['Crear los asuntos del aula (3)']]);
await comprobar('1. y no dice «Sin reconocer»', /Sin reconocer/.test(c1.texto), false);
await comprobar('1. un correo que no habla del aula sigue con «Crear el asunto»', (await de('Solicitud de certificado')).botones.indexOf('Crear el asunto') !== -1, true);
await comprobar('1. el mismo correo repartido por un compañero sale en gris: «Ya creados 3 asuntos por Elena Rubio», con «Quitar de mi bandeja»', grises().then((g) => g.filter((x) => /alumnado del martes/.test(x)).map((x) => [/Ya creados 3 asuntos por Elena Rubio/.test(x), /Quitar de mi bandeja/.test(x)])), [[true, true]]);
await comprobar('1. y no sale como tarjeta', (await tarjetas()).some((x) => /alumnado del martes/.test(x.titulo)), false);
const c3 = await de('Re: Alumnado');
await comprobar('1. la respuesta de un hilo repartido no propone un asunto: «Ya creados 2 asuntos por Elena Rubio», sin «Crear el asunto», con «Guardar en un asunto» y el botón del aula (1)',
  [/Ya creados 2 asuntos por Elena Rubio/.test(c3.texto), c3.botones.indexOf('Crear el asunto'), c3.botones.indexOf('Guardar en un asunto') !== -1, c3.botones.indexOf('Crear los asuntos del aula (1)') !== -1], [true, -1, true, true]);
const c4 = await de('Aula de convivencia del miércoles');
await comprobar('1. el correo con adjunto lleva el botón del aula (2)', c4.botones.indexOf('Crear los asuntos del aula (2)') !== -1, true);

console.log('--- 2. crear dos de tres ---');
const abrirAula = async (titulo) => pagina.evaluate((t) => { const x = Array.from(document.querySelectorAll('#bandeja-correos .tarjeta')).filter((y) => y.querySelector('.tarjeta-nombre').textContent.indexOf(t) === 0)[0]; Array.from(x.querySelectorAll('.acciones > .boton')).filter((b) => /^Crear los asuntos del aula/.test(b.textContent))[0].click(); }, titulo);
const filasAula = () => pagina.evaluate(() => Array.from(document.querySelectorAll('.aa-fila')).map((f) => ({ quien: f.querySelector('.aa-quien strong').textContent, marcada: f.querySelector('.aa-marca').checked,
  gris: f.classList.contains('aa-gris'), hecha: f.classList.contains('aa-hecha'), estado: (f.querySelector('.aa-estado') || {}).textContent || '', amarilla: f.classList.contains('aa-amarilla') })));
await abrirAula('ALUMNADO PARA EL AULA');
await pagina.waitForSelector('.aa-fila', { timeout: 20000 });
await comprobar('2. la pantalla trae el correo a la izquierda («El correo»)', pagina.textContent('.aa-izq h3'), 'El correo');
const nombres = (await filasAula()).map((f) => f.quien);
await comprobar('2. las tres personas del correo, marcadas', [nombres.slice().sort(), (await filasAula()).every((f) => f.marcada)], [['Ben Ali, Yusuf Amin', 'De la Cruz Ruiz, Álvaro', 'Pérez Gil, Hugo'], true]);
await pagina.evaluate(() => { const f = Array.from(document.querySelectorAll('.aa-fila')).filter((x) => /Ben Ali/.test(x.textContent))[0]; f.querySelector('.aa-marca').click(); });
await comprobar('2. se quita a Ben Ali y el botón dice «Crear 2 asuntos»', pagina.textContent('#aa-crear'), 'Crear 2 asuntos');
await pagina.click('#aa-crear');
await esperar(() => !document.querySelector('.aa-pantalla'));   /* sin nada más marcado, la pantalla se cierra sola al acabar */
await comprobar('2. se han creado los dos asuntos', pagina.evaluate(() => App.E.listaAbiertos.filter((x) => /Pérez Gil|De la Cruz/.test(x.nombre)).length), 2);
await esperarBoton('ALUMNADO PARA EL AULA', 'Crear los asuntos del aula (1)');
c1 = await de('ALUMNADO PARA EL AULA');
const usuario = await pagina.evaluate(() => App.E.usuario);
await comprobar('2. la tarjeta sigue: «Ya creados 2 asuntos por <yo>» y el botón del aula (1)', [c1.texto.indexOf('Ya creados 2 asuntos por ' + usuario) !== -1, c1.botones.indexOf('Crear los asuntos del aula (1)') !== -1], [true, true]);
await comprobar('2. Gmail: el correo NO se ha marcado como leído todavía', pagina.evaluate(() => window.__gm), []);
await comprobar('2. el registro de la aplicación lleva el hilo con sus dos asuntos', pagina.evaluate(async () => { BandejaAulaRegistro.olvidar(); await BandejaAulaRegistro.cargar(); const h = BandejaAulaRegistro.hilos().filter((x) => x.id === 'demo-aula-1')[0]; return h ? [h.asuntos.length, h.visto, h.matriculas] : null; }), [2, 1, ['<aula-1@jefatura-demo.es>']]);

console.log('--- 3. lo que queda en cada asunto ---');
const asuntoDe = (n) => pagina.evaluate((n) => (App.E.listaAbiertos.filter((x) => new RegExp(n).test(x.nombre))[0] || {}).nombre, n);
const HUGO = await asuntoDe('Pérez Gil'), ALVARO = await asuntoDe('De la Cruz Ruiz');
const registro = (nombre) => pagina.evaluate(async (n) => (await Notas.frescas({ nombre: n, ficha: {} })).map((x) => ({ texto: x.texto, enlace: x.enlace || '', enlaceTexto: x.enlaceTexto || '' })), nombre);
const rh = await registro(HUGO);
await comprobar('3. en el Registro de Hugo: «Lo comunicó <remitente> el <fecha>», solo su frase y «Abrir en Gmail»',
  rh.filter((x) => /Lo comunicó/.test(x.texto)).map((x) => [/Lo comunicó Ana Ruiz \(Jefatura de Estudios\) el 18\/12\/2026/.test(x.texto), /Hugo Pérez Gil de 2º ESO D estará 2 días lectivos/.test(x.texto), /Álvaro|Yusuf/.test(x.texto), x.enlaceTexto, /mail\.google\.com/.test(x.enlace)]),
  [[true, true, false, 'Abrir en Gmail', true]]);
const ra = await registro(ALVARO);
await comprobar('3. en el de Álvaro, solo la suya', ra.filter((x) => /Lo comunicó/.test(x.texto)).map((x) => [/Álvaro de la Cruz Ruiz/.test(x.texto), /Hugo|Yusuf/.test(x.texto)]), [[true, false]]);
const ficheros = (n) => pagina.evaluate(async (n) => (await Carpetas.ficheros(await App.E.abiertos.getDirectoryHandle(n))).map((f) => f.nombre), n);
await comprobar('3. en las carpetas no hay ningún PDF del correo', [(await ficheros(HUGO)).filter((f) => /\.pdf$/i.test(f) && /CORREO|HILO|demo-aula/i.test(f)), (await ficheros(ALVARO)).filter((f) => /\.pdf$/i.test(f) && /CORREO|HILO|demo-aula/i.test(f))], [[], []]);
await comprobar('3. y el asunto no lleva huella de hilo', pagina.evaluate((n) => ((App.E.registro.asuntos[n] || {}).hilos || []).length, HUGO), 0);
await comprobar('3. ningún texto del asunto de Hugo nombra a los otros alumnos', pagina.evaluate(async (n) => { const t = JSON.stringify(await Notas.frescas({ nombre: n, ficha: {} })); return /Álvaro|Yusuf|De la Cruz|Ben Ali/.test(t); }, HUGO), false);

console.log('--- 4. crear el que falta ---');
await abrirAula('ALUMNADO PARA EL AULA');
await pagina.waitForSelector('.aa-fila', { timeout: 20000 });
await comprobar('4. al volver a entrar, los dos creados salen en gris («Ya existe») y Ben Ali, lista', (await filasAula()).map((f) => [f.quien, f.gris, f.marcada]).sort((a, b) => a[0].localeCompare(b[0])),
  [['Ben Ali, Yusuf Amin', false, true], ['De la Cruz Ruiz, Álvaro', true, false], ['Pérez Gil, Hugo', true, false]]);
await pagina.click('#aa-crear');
await esperar(() => !document.querySelector('.aa-pantalla'));
await esperar(() => !Array.from(document.querySelectorAll('#bandeja-correos .tarjeta .tarjeta-nombre')).some((x) => /ALUMNADO PARA EL AULA/.test(x.textContent)));
await comprobar('4. creados los tres, la tarjeta sale de «Ha llegado»', (await tarjetas()).some((x) => /ALUMNADO PARA EL AULA/.test(x.titulo)), false);
await comprobar('4. Gmail: «leído» para su hilo, nunca «archivar»', pagina.evaluate(() => window.__gm), ['metidoEnUnAsunto:["demo-aula-1"]']);
await comprobar('4. el fichero del correo ya no está en la bandeja', pagina.evaluate(async () => { try { await BandejaNucleo.carpeta().getFileHandle('demo-aula-1.json'); return true; } catch (e) { return false; } }), false);
await comprobar('4. el registro recuerda los tres asuntos', pagina.evaluate(async () => { BandejaAulaRegistro.olvidar(); await BandejaAulaRegistro.cargar(); return BandejaAulaRegistro.hilos().filter((x) => x.id === 'demo-aula-1')[0].asuntos.length; }), 3);
await comprobar('4. el fichero de seguidos del recolector lleva el hilo', pagina.evaluate(async () => { await Bandeja.escribirSeguidos(); const j = await Carpetas.leerJson(BandejaNucleo.carpeta(), 'seguidos.json'); return (j && j.hilos || []).some((h) => h.id === 'demo-aula-1' && h.matriculas.indexOf('<aula-1@jefatura-demo.es>') !== -1); }), true);

console.log('--- 5. cerrar los asuntos del correo ---');
const cerrado = (n) => pagina.evaluate(async (n) => { await App.anotar(n, { estado: 'cerrado' }); await BandejaAula.alArchivar(n); return window.__gm.slice(1); }, n);
await comprobar('5. al cerrar uno de los tres, el correo no se archiva en Gmail', cerrado(HUGO), []);
const YUSUF = await asuntoDe('Ben Ali');
await comprobar('5. al cerrar el segundo, tampoco', cerrado(ALVARO), []);
await comprobar('5. al cerrar el último, sí: «archivar» el hilo', cerrado(YUSUF), ['asuntoArchivado:["demo-aula-1"]']);
await comprobar('5. al reabrir uno, vuelve a recibidos', pagina.evaluate(async (n) => { await App.anotar(n, { estado: 'abierto' }); await BandejaAula.alReabrir(n); return window.__gm.slice(2); }, HUGO), ['asuntoReabierto:["demo-aula-1"]']);

console.log('--- 6. las respuestas ---');
const guardarCorreo = (fichero, cambios) => pagina.evaluate(async ([f, c]) => {
  const j = await Carpetas.leerJson(BandejaNucleo.carpeta(), f); Object.assign(j, c);
  await Carpetas.guardarJson(BandejaNucleo.carpeta(), f, j); await Bandeja.mirarDeNuevo(true);
}, [fichero, cambios]);
await guardarCorreo('demo-aula-3.json', { texto: 'Gracias.\n\nEl 19 dic 2026, Ana Ruiz escribió:\n> Corrección: Lucas Vera Montes de 1º ESO F estará 2 días lectivos; el 21 y 22 de diciembre.\n> Hugo Pérez Gil de 2º ESO D', mensajes: 3 });
await esperar(() => Array.from(document.querySelectorAll('#bandeja-correos .tarjeta')).some((x) => /Re: Alumnado/.test(x.innerText) && /3 mensajes/.test(x.innerText)));
await pagina.waitForTimeout(600);
const g = await de('Re: Alumnado');
await comprobar('6. una respuesta que solo dice «Gracias» (con la cita debajo) no ofrece crear asuntos ni propone ninguno', [g.botones.some((b) => /^Crear/.test(b)), g.botones.indexOf('Guardar en un asunto') !== -1], [false, true]);
await guardarCorreo('demo-aula-3.json', { texto: 'Buenas,\nCorrección: Lucas Vera Montes de 1º ESO F estará 2 días lectivos; el 21 y 22 de diciembre.\n\nEl 18 dic 2026, Ana Ruiz escribió:\n> Hugo Pérez Gil de 2º ESO D estará 2 días lectivos; el 21 y 22 de diciembre.', mensajes: 2 });
await esperarBoton('Re: Alumnado', 'Crear los asuntos del aula (1)');
await abrirAula('Re: Alumnado');
await pagina.waitForSelector('.aa-fila', { timeout: 20000 });
await comprobar('6. con el botón, solo sale Lucas (la cita no cuenta), en amarillo con «Cambiar sus fechas»', pagina.evaluate(() => Array.from(document.querySelectorAll('.aa-fila')).map((f) => [f.querySelector('.aa-quien strong').textContent, f.classList.contains('aa-amarilla'), /Cambiar sus fechas/.test(f.textContent)])), [['Vera Montes, Lucas', true, true]]);
await pagina.click('#aa-cancelar');
await esperar(() => !document.querySelector('.aa-pantalla'));

/* «Guardar en un asunto»: solo el mensaje nuevo, nunca el hilo entero, y sin huella. */
await pagina.evaluate(async () => {
  const dir = BandejaNucleo.carpeta(); const pdf = await (await dir.getFileHandle('factura-septiembre.pdf')).getFile();
  for (const f of ['demo-aula-3 - hilo.pdf', 'demo-aula-3 - mensaje.pdf']) await Carpetas.escribirBytes(dir, f, new Uint8Array(await pdf.arrayBuffer()), 'application/pdf');
});
await guardarCorreo('demo-aula-3.json', { pdf: 'demo-aula-3 - hilo.pdf', pdfMensaje: 'demo-aula-3 - mensaje.pdf' });
const LUCAS = await asuntoDe('Vera Montes');
await pagina.evaluate(async (n) => {
  const item = BandejaNucleo.correos().filter((x) => x.datos.id === 'demo-aula-3')[0];
  await App.guardarCorreoEnElAsuntoElegido(item, { nombre: n, ficha: App.E.registro.asuntos[n] });
}, LUCAS);
await esperar(() => !Array.from(document.querySelectorAll('#bandeja-correos .tarjeta .tarjeta-nombre')).some((x) => /Re: Alumnado/.test(x.textContent)));
await comprobar('6. la respuesta guardada en el asunto de Lucas: entra su mensaje y NO el hilo entero', ficheros(LUCAS).then((l) => [l.filter((f) => / CORREO/.test(f)).length, l.filter((f) => / HILO/.test(f)).length]), [1, 0]);
await comprobar('6. sin huella de hilo en ese asunto, y el hilo sigue siendo del registro de aula (con 2 mensajes vistos)',
  pagina.evaluate(async (n) => { BandejaAulaRegistro.olvidar(); await BandejaAulaRegistro.cargar(); const h = BandejaAulaRegistro.hilos().filter((x) => x.id === 'demo-aula-3')[0]; return [((App.E.registro.asuntos[n] || {}).hilos || []).length, h.visto, h.asuntos.length]; }, LUCAS), [0, 2, 2]);

console.log('--- 7. el correo con un documento adjunto ---');
await abrirAula('Aula de convivencia del miércoles');
await pagina.waitForSelector('.aa-fila', { timeout: 20000 });
await comprobar('7. dos filas, listas', (await filasAula()).map((f) => f.marcada), [true, true]);
await pagina.click('#aa-crear');
await esperar(() => !document.querySelector('.aa-pantalla'));
await esperar(() => Array.from(document.querySelectorAll('#bandeja-correos .tarjeta')).some((x) => /Queda 1 documento por guardar/.test(x.innerText)));
const c4b = await de('Aula de convivencia del miércoles');
await comprobar('7. la tarjeta sigue, con el adjunto: «Queda 1 documento por guardar»', [!!c4b, c4b && /Queda 1 documento por guardar/.test(c4b.texto), c4b && c4b.botones.some((b) => /^Crear/.test(b))], [true, true, false]);
await esperar(() => window.__gm.some((x) => /demo-aula-4/.test(x)));
await comprobar('7. el adjunto sigue en la bandeja y Gmail marca el hilo como leído', pagina.evaluate(async () => { let hay = true; try { await BandejaNucleo.carpeta().getFileHandle('tareas del aula.pdf'); } catch (e) { hay = false; } return [hay, window.__gm.filter((x) => /demo-aula-4/.test(x))]; }), [true, ['metidoEnUnAsunto:["demo-aula-4"]']]);

console.log('--- 8. correo largo y solo consulta ---');
await guardarCorreo('demo-aula-4.json', { texto: 'Aula de convivencia: Julia García-Lomas Prieto 1º Bach B, 1 día, el 23 de diciembre.\n' + 'x'.repeat(6000), mensajes: 1 });
await esperar(() => !!document.querySelector('.aula-aviso-largo'));
await comprobar('8. un texto que llega al tope avisa en ámbar de que puede faltar texto', pagina.evaluate(() => (document.querySelector('.aula-aviso-largo') || {}).textContent), 'El correo es muy largo y puede faltar texto: míralo en Gmail.');

await comprobar('9. sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLO(S)' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
