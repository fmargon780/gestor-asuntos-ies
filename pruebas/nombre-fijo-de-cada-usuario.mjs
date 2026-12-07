/* Fila 814 (docs/814-NOMBRE-FIJO-DE-CADA-USUARIO.md): el nombre de quien entra se elige de la lista; los repetidos se unen.
   Con Chromium real y la copia de pruebas (?demo=1&auto=1), que trae «Marta Ruiz» (con «marta ruiz» unido y «Marta R.» sin unir) y
   «Secretario de prueba» (con «Secretario prueba» unido y un encargo hecho con ese nombre).

   1. Entrada: con nombres, un desplegable sin «Otro…», sin la casilla de escribir y sin los nombres unidos; sin elegir no se entra.
   2. Entrada con la lista vacía: sale la casilla, como siempre. Entrar ya no apunta nombres nuevos.
   3. Un ordenador que recordaba el nombre repetido sale con el bueno elegido.
   4. Ajustes › «Quién usa la aplicación»: «También: …», «Es la misma persona que…» y «Separar …».
   5. La app reconoce al repetido: la nota privada del tablón, el «Entendido», el encargo de un directivo y las columnas de Inicio.
   6. Al unir, el perfil y el correo pasan al bueno si no tiene. */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const p = await navegador.newPage({ viewport: { width: 1500, height: 1000 } });
p.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
p.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await p.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); localStorage.setItem('gestor-inicio-pestana', 'adm'); } catch (e) {}");
await p.goto(DIRECCION);
await p.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await p.waitForSelector('#inicio-tabla-cuerpo tr[data-asunto]', { timeout: 40000 });
await p.waitForTimeout(4000);

/* ===== 1. La pantalla de entrada ===== */
console.log('--- 1. la entrada con nombres ---');
/* La pantalla de entrada está oculta dentro de la app: se pinta igualmente y se mira su contenido. */
await p.evaluate(async () => { await App.pintarListaUsuarios(); });
const entrada = () => p.evaluate(() => {
  const l = document.getElementById('campo-usuario-lista'), c = document.getElementById('campo-usuario');
  return { lista: !l.classList.contains('oculto'), casilla: !c.classList.contains('oculto'), opciones: [...l.options].map((o) => o.textContent), valor: l.value, campo: c.value };
});
let e = await entrada();
await comprobar('1. el desplegable está y la casilla de escribir no', [e.lista, e.casilla], [true, false]);
await comprobar('1. sin «Otro…», con «Elige tu nombre» y sin los nombres unidos',
  e.opciones, ['Elige tu nombre', 'Revisor', 'Directora de prueba', 'Secretario de prueba', 'Jefa de estudios de prueba', 'Marta Ruiz', 'Marta R.']);
await comprobar('1. sin elegir no se entra (aviso y nada más)', p.evaluate(async () => {
  document.getElementById('campo-usuario-lista').value = ''; document.getElementById('campo-usuario').value = '';
  const antes = App.E.usuario;
  await document.getElementById('btn-entrar').onclick();
  return [App.E.usuario === antes, !!document.querySelector('.aviso, #avisos .aviso, .toast')];
}), [true, true]);
await comprobar('1. elegir un nombre se lo pasa a la casilla que lee «Entrar»', p.evaluate(() => {
  const l = document.getElementById('campo-usuario-lista'); l.value = 'Marta Ruiz'; l.onchange();
  return document.getElementById('campo-usuario').value;
}), 'Marta Ruiz');

/* ===== 3. Un ordenador que recordaba el nombre repetido ===== */
console.log('--- 3. el nombre recordado ---');
await comprobar('3. si recordaba «marta ruiz» (unido), sale «Marta Ruiz» elegido', p.evaluate(async () => {
  document.getElementById('campo-usuario').value = 'marta ruiz'; await App.pintarListaUsuarios();
  return [document.getElementById('campo-usuario-lista').value, document.getElementById('campo-usuario').value];
}), ['Marta Ruiz', 'Marta Ruiz']);
await comprobar('3. si recordaba un nombre que ya no está, no sale ninguno elegido', p.evaluate(async () => {
  document.getElementById('campo-usuario').value = 'Nadie'; await App.pintarListaUsuarios();
  return [document.getElementById('campo-usuario-lista').value, document.getElementById('campo-usuario').value];
}), ['', '']);

/* ===== 2. Entrar ya no apunta nombres ===== */
console.log('--- 2. entrar no apunta nombres ---');
const lista = () => p.evaluate(async () => (await Carpetas.leerJson(Gestor.carpetaGestor(), 'usuarios.json')).nombres);
const antes = await lista();
await comprobar('2. entrar con un nombre que no está en la lista no lo apunta y no deja entrar', p.evaluate(async () => {
  document.getElementById('campo-usuario').value = 'Persona que no está';
  await document.getElementById('btn-entrar').onclick();
  return [App.E.usuario, document.getElementById('campo-usuario').value];
}), ['', '']);
await comprobar('2. la lista queda igual', lista(), antes);
await comprobar('2. entrar con uno de la lista, sí, sin apuntar nada', p.evaluate(async () => {
  document.getElementById('campo-usuario').value = 'Marta Ruiz';
  await document.getElementById('btn-entrar').onclick();
  return App.E.usuario;
}), 'Marta Ruiz');
await comprobar('2. la lista sigue igual', lista(), antes);
await comprobar('2. con la lista vacía (primera vez de todas) sale la casilla y se entra, apuntando el nombre', p.evaluate(async () => {
  Usuarios._reiniciar();
  await Carpetas.guardarJson(Gestor.carpetaGestor(), 'usuarios.json', { nombres: [] });
  await App.pintarListaUsuarios();
  const l = document.getElementById('campo-usuario-lista'), c = document.getElementById('campo-usuario');
  const sale = [!l.classList.contains('oculto'), !c.classList.contains('oculto')];
  c.value = 'Primera Persona';
  await document.getElementById('btn-entrar').onclick();
  return [sale, App.E.usuario, (await Carpetas.leerJson(Gestor.carpetaGestor(), 'usuarios.json')).nombres];
}), [[false, true], 'Primera Persona', ['Primera Persona']]);

/* Se vuelve a los datos de la copia de pruebas para lo demás (la lista de antes, ya con las uniones). */
await p.evaluate(async (n) => {
  await Carpetas.guardarJson(Gestor.carpetaGestor(), 'usuarios.json', n);
  await Usuarios.cargar(Gestor.carpetaGestor());
}, { nombres: antes, uniones: { 'marta ruiz': 'Marta Ruiz', 'Secretario prueba': 'Secretario de prueba' } });
await p.evaluate(async () => { await Demo.entrarComo('Revisor'); });

/* ===== 4. Ajustes ===== */
console.log('--- 4. Ajustes › Quién usa la aplicación ---');
await p.click('.pestana[data-pantalla="ajustes"]');
await p.waitForTimeout(800);
await p.evaluate(() => { if (App.cambiarPestanaAjustes) App.cambiarPestanaAjustes('centro'); });
await p.waitForSelector('#bloque-perfiles', { timeout: 10000 });
await p.evaluate(() => { document.getElementById('bloque-perfiles').open = true; });
await p.evaluate(() => PerfilAjustes.pintar());
await p.waitForTimeout(800);
const filas = () => p.$$eval('.perfil-fila', (f) => f.map((x) => x.dataset.nombre));
await comprobar('4. los repetidos unidos no salen en la lista', filas(), ['Revisor', 'Directora de prueba', 'Secretario de prueba', 'Jefa de estudios de prueba', 'Marta Ruiz', 'Marta R.']);
await comprobar('4. «Marta Ruiz» lleva debajo, en gris, «También: marta ruiz»', p.locator('.perfil-fila[data-nombre="Marta Ruiz"] .perfil-tambien').textContent(), 'También: marta ruiz');
await comprobar('4. «Marta R.» no lleva nada debajo', p.locator('.perfil-fila[data-nombre="Marta R."] .perfil-tambien').count(), 0);
await comprobar('4. el resumen cuenta solo los buenos', p.locator('#perfiles-pie').textContent(), '3 de Administración · 3 directivos');
await p.click('.perfil-fila[data-nombre="Marta R."] .perfil-mas');
await comprobar('4. el «⋮» de «Marta R.» tiene «Es la misma persona que…» y nada de separar',
  p.$$eval('.perfil-fila[data-nombre="Marta R."] .ficha-menu-opcion', (o) => o.map((x) => x.textContent)), ['Es la misma persona que…']);
await p.keyboard.press('Escape');
await p.click('.perfil-fila[data-nombre="Marta Ruiz"] .perfil-mas');
await comprobar('4. el «⋮» de «Marta Ruiz» tiene también «Separar marta ruiz»',
  p.$$eval('.perfil-fila[data-nombre="Marta Ruiz"] .ficha-menu-opcion', (o) => o.map((x) => x.textContent)), ['Es la misma persona que…', 'Separar marta ruiz']);
await p.keyboard.press('Escape');

/* Perfil y correo pasan al bueno si no tiene (6). */
await p.evaluate(async () => {
  await Perfil.guardar('Marta R.', { perfil: 'JEFATURA', correo: 'marta.r@correo-demo.es' });
  await Perfil.guardar('Marta Ruiz', { correo: 'marta@correo-demo.es' });
});
/* «Marta R.» → «Marta Ruiz» desde el menú. */
await p.evaluate(() => PerfilAjustes.pintar());
await p.waitForTimeout(500);
await p.click('.perfil-fila[data-nombre="Marta R."] .perfil-mas');
await p.click('.perfil-fila[data-nombre="Marta R."] .ficha-menu-opcion');
await p.waitForSelector('#unir-persona-bueno');
await p.fill('#unir-persona-bueno', 'marta ruiz');   /* escrito con minúsculas: busca sin fijarse */
await comprobar('4. la casilla ofrece los demás nombres buenos, sin el propio ni los unidos',
  p.$$eval('#unir-persona-lista option', (o) => o.map((x) => x.value)), ['Revisor', 'Directora de prueba', 'Secretario de prueba', 'Jefa de estudios de prueba', 'Marta Ruiz']);
await p.fill('#unir-persona-bueno', 'Marta Ruiz');
await p.click('#cuadro-aceptar');
await p.waitForTimeout(1500);
await comprobar('4. unida: «Marta R.» ya no sale', filas(), ['Revisor', 'Directora de prueba', 'Secretario de prueba', 'Jefa de estudios de prueba', 'Marta Ruiz']);
await comprobar('4. «Marta Ruiz» lleva «También: marta ruiz, Marta R.»', p.locator('.perfil-fila[data-nombre="Marta Ruiz"] .perfil-tambien').textContent(), 'También: marta ruiz, Marta R.');
await comprobar('6. perfil y correo de «Marta R.»: el perfil pasó (Marta Ruiz no tenía), el correo se quedó el del bueno',
  p.evaluate(async () => { await Perfil.cargar(); return [Perfil.perfilDe('Marta Ruiz'), Perfil.correoDe('Marta Ruiz'), Perfil.perfilDe('Marta R.'), Perfil.correoDe('Marta R.')]; }),
  ['JEFATURA', 'marta@correo-demo.es', 'ADMIN', '']);
await comprobar('4. y la entrada ya no ofrece «Marta R.»', p.evaluate(async () => { await App.pintarListaUsuarios(); return [...document.getElementById('campo-usuario-lista').options].map((o) => o.textContent).includes('Marta R.'); }), false);

/* Separar. */
await p.click('.perfil-fila[data-nombre="Marta Ruiz"] .perfil-mas');
await p.click('.perfil-fila[data-nombre="Marta Ruiz"] .ficha-menu-opcion:has-text("Separar Marta R.")');
await p.waitForTimeout(1500);
await comprobar('4. separada: «Marta R.» vuelve a la lista y «También» solo lleva «marta ruiz»', Promise.all([filas().then((f) => f.includes('Marta R.')), p.locator('.perfil-fila[data-nombre="Marta Ruiz"] .perfil-tambien').textContent()]), [true, 'También: marta ruiz']);
await comprobar('4. y la entrada vuelve a ofrecerla', p.evaluate(async () => { await App.pintarListaUsuarios(); return [...document.getElementById('campo-usuario-lista').options].map((o) => o.textContent).includes('Marta R.'); }), true);

/* ===== 5. La app reconoce al repetido ===== */
console.log('--- 5. lo hecho con el nombre repetido ---');
await comprobar('5. «marta ruiz» y «Marta Ruiz» son la misma persona; «Marta R.» (ya separada), no',
  p.evaluate(() => [Usuarios.esLaMisma('marta ruiz', 'Marta Ruiz'), Usuarios.esLaMisma('Marta R.', 'Marta Ruiz')]), [true, false]);
await p.evaluate(async () => { await Demo.entrarComo('Marta Ruiz'); });
await p.waitForTimeout(1500);
await comprobar('5. «Marta Ruiz» ve y puede tocar su nota privada escrita con «marta ruiz»', p.evaluate(async () => {
  const notas = await Tablon.leerFresco();
  return notas.filter((n) => n.privada && /Nota privada de Marta/.test(n.texto)).map((n) => Tablon.laVeo(n));
}), [true]);
await comprobar('5. otra persona no la ve', p.evaluate(async () => {
  const notas = await Tablon.leerFresco();
  const n = notas.filter((x) => /Nota privada de Marta/.test(x.texto))[0];
  const antes = App.E.usuario; App.E.usuario = 'Revisor';
  const ve = Tablon.laVeo(n); App.E.usuario = antes; return ve;
}), false);
await comprobar('5. un «Entendido» dado con «marta ruiz» cuenta para «Marta Ruiz»', p.evaluate(() => {
  const n = { id: 'x', hora: '09:00', para: '2026-12-07', antes: 0, atendido: [{ q: 'marta ruiz', m: '2026-12-07 09:00 0' }] };
  return Tablon.atendidaPorMi(n);
}), true);
await p.evaluate(async () => { await Demo.entrarComo('Secretario de prueba'); });
await p.waitForTimeout(2000);
await comprobar('5. el Secretario ve el asunto de Matrícula de su encargo hecho con «Secretario prueba»',
  p.evaluate(() => (App.E.listaAbiertos || []).filter((a) => /MATRICULA/.test(a.nombre || '') && a.ficha && (a.ficha.encargos || []).some((x) => x.de === 'Secretario prueba')).length), 1);
await comprobar('5. «Mis encargos» del Secretario cuenta el hecho con el nombre unido', p.evaluate(() => Encargos.deDirectivo('Secretario de prueba').length), 1);

/* Columnas de Inicio guardadas con el repetido: salen al entrar con el bueno. */
await p.evaluate(async () => { await Demo.entrarComo('Revisor'); });
await comprobar('5. las columnas guardadas con «marta ruiz» salen al entrar como «Marta Ruiz»', p.evaluate(async () => {
  const carpeta = await Carpetas.crear(Gestor.carpetaGestor(), 'preferencias');
  await Carpetas.guardarJson(carpeta, U.hueso('marta ruiz') + '.json', { usuario: 'marta ruiz', columnasInicio: ['inicio', 'plazo', 'tercero', 'tipo', 'hito', 'quien'] });
  App.E.usuario = 'Marta Ruiz';
  await InicioColumnas.cargar();
  return InicioColumnas.orden();
}), ['inicio', 'plazo', 'tercero', 'tipo', 'hito', 'quien']);
await comprobar('5. y las del bueno, si las tiene, mandan', p.evaluate(async () => {
  const carpeta = await Carpetas.crear(Gestor.carpetaGestor(), 'preferencias');
  await Carpetas.guardarJson(carpeta, U.hueso('Marta Ruiz') + '.json', { usuario: 'Marta Ruiz', columnasInicio: ['tipo', 'plazo', 'tercero', 'inicio', 'hito', 'quien'] });
  await InicioColumnas.cargar();
  return InicioColumnas.orden();
}), ['tipo', 'plazo', 'tercero', 'inicio', 'hito', 'quien']);

console.log('--- consola ---');
await comprobar('sin errores en la consola', errores, []);
await navegador.close();
console.log(fallos ? '\n' + fallos + ' FALLOS' : '\nTodo bien');
process.exit(fallos ? 1 : 0);
