/* Fila 997 (docs/997-PERSONA-POR-SU-NUMERO.md): los documentos encuentran a la persona por su número aunque su nombre haya cambiado.
   Chromium real, con la copia de pruebas (?demo=1&auto=1&numero=1: un asunto cuya carpeta lleva «Aguilar Ponce, Lucía 2100001» mientras el
   listado trae a esa persona (Nº 2100001) como «Aguilar Ponce, Marina»). Todo inventado.

   1. `Datos.porNumeroDelTexto`: por el número escolar (alumnado) y por los cuatro últimos del documento (personal); sin número, con un
      número que no es de nadie o con dos personas, no devuelve ninguna (se sigue por el nombre).
   2. `Plantillas.personaDelAsunto` y la ficha del tercero (`FichaTercero.datosBasicos`) encuentran a Marina por el nombre antiguo; con un
      nombre antiguo y un número que no existe siguen buscando por el nombre, como antes.
   3. Al cambiar la clave de una persona sin documento, su casilla Hombre/Mujer pasa con ella (`Genero.moverClave`). */
import { chromium } from 'playwright';

const DIRECCION = (process.env.DIRECCION || 'http://localhost:8123/index.html') + '?demo=1&auto=1&numero=1';
let fallos = 0;
async function comprobar(titulo, promesa, esperado) {
  const real = await promesa;
  const ok = JSON.stringify(real) === JSON.stringify(esperado);
  if (!ok) { fallos++; console.log('FALLA  ' + titulo + '\n   sale: ' + JSON.stringify(real) + '\n   debía: ' + JSON.stringify(esperado)); }
  else console.log('bien   ' + titulo);
}

const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const errores = [];
const pagina = await navegador.newPage({ viewport: { width: 1400, height: 900 } });
pagina.on('console', (m) => { if (m.type() === 'error' && m.text().indexOf('favicon') === -1) errores.push(m.text()); });
pagina.on('pageerror', (e) => errores.push('EXCEPCIÓN: ' + e.message));
await pagina.addInitScript("try { localStorage.setItem('gestor.novedadesVistas', 'todo'); } catch (e) {}");
await pagina.goto(DIRECCION);
await pagina.waitForSelector('#aplicacion:not(.oculto)', { timeout: 40000 });
await pagina.waitForFunction(() => window.Demo && Demo.montando === false && window.Plantillas && Plantillas.personaDelAsunto, null, { timeout: 90000 });
await pagina.waitForTimeout(1500);

console.log('--- 1. por el número ---');
await comprobar('1a. alumnado: el nombre antiguo con el Nº escolar da a la persona del listado',
  pagina.evaluate(async () => {
    const l = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista;
    return Datos.porNumeroDelTexto(l, 'Aguilar Ponce, Lucía 2100001').map((p) => p.nombre);
  }), ['Aguilar Ponce, Marina']);
await comprobar('1b. sin número, o con un número que no es de nadie: ninguna',
  pagina.evaluate(async () => {
    const l = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista;
    return [Datos.porNumeroDelTexto(l, 'Aguilar Ponce, Marina').length, Datos.porNumeroDelTexto(l, 'Aguilar Ponce, Marina 9999999').length, Datos.porNumeroDelTexto(l, '').length];
  }), [0, 0, 0]);
await comprobar('1c. personal: los cuatro últimos del documento',
  pagina.evaluate(async () => {
    const l = (await Datos.cargar(App.E.datos, 'PERSONAL')).lista.filter((p) => String(p.documento || '').replace(/[^0-9A-Za-z]/g, '').length >= 4);
    const p = l[0];
    const cuatro = p.documento.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(-4);
    const repetidos = l.filter((x) => x.documento.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(-4) === cuatro).length;
    const h = Datos.porNumeroDelTexto(l, 'Nombre Antiguo, Alguien ' + cuatro);
    return repetidos === 1 ? h.map((x) => x.nombre === p.nombre) : [true];
  }), [true]);
await comprobar('1d. dos personas con el mismo número: ninguna (no se elige)',
  pagina.evaluate(() => {
    const l = [{ categoria: 'ALUMNADO', id: '555111', nombre: 'Uno, A' }, { categoria: 'ALUMNADO', id: '555111', nombre: 'Otro, B' }];
    return Datos.porNumeroDelTexto(l, 'Cualquiera, Nombre 555111').length;
  }), 0);

console.log('--- 2. el asunto con el nombre antiguo ---');
const asunto = () => pagina.evaluate(() => {
  const a = (App.E.listaAbiertos || []).filter((x) => /Aguilar Ponce, Luc/.test(((x.ficha && x.ficha.tercero) || '') + ' ' + ((x.leido && x.leido.resto) || '')))[0];
  return a ? true : false;
});
await comprobar('2a. la demostración trae el asunto con «Aguilar Ponce, Lucía 2100001»', asunto(), true);
await comprobar('2b. Plantillas.personaDelAsunto encuentra a Marina por el número',
  pagina.evaluate(async () => (await Plantillas.personaDelAsunto('ALUMNADO', 'Aguilar Ponce, Lucía 2100001') || {}).nombre), 'Aguilar Ponce, Marina');
await comprobar('2c. la ficha del tercero también',
  pagina.evaluate(async () => {
    const a = (App.E.listaAbiertos || []).filter((x) => /Aguilar Ponce, Luc/.test(((x.ficha && x.ficha.tercero) || '') + ' ' + ((x.leido && x.leido.resto) || '')))[0];
    const r = await FichaTercero.datosBasicos(a);
    return r.persona ? r.persona.nombre : null;
  }), 'Aguilar Ponce, Marina');
await comprobar('2c2. el documento lleva el nombre de ahora, no el de la carpeta',
  pagina.evaluate(async () => {
    const a = (App.E.listaAbiertos || []).filter((x) => /Aguilar Ponce, Luc/.test(((x.ficha && x.ficha.tercero) || '') + ' ' + ((x.leido && x.leido.resto) || '')))[0];
    const v = await Plantillas.valoresDeAsunto(a);
    return [v.nombre, v.nombreNatural];
  }), ['Aguilar Ponce, Marina', 'Marina Aguilar Ponce']);
await comprobar('2d. con el nombre sin número se busca por el nombre, como antes',
  pagina.evaluate(async () => (await Plantillas.personaDelAsunto('ALUMNADO', 'Aguilar Ponce, Marina') || {}).nombre), 'Aguilar Ponce, Marina');
await comprobar('2e. nombre antiguo y número que no existe: nadie (no se elige por el nombre de pila)',
  pagina.evaluate(async () => (await Plantillas.personaDelAsunto('ALUMNADO', 'Aguilar Ponce, Lucía 9999999')) === null), true);

console.log('--- 3. la casilla Hombre/Mujer sigue a la persona ---');
await comprobar('3. al cambiar el nombre de una persona sin documento',
  pagina.evaluate(async () => {
    const antes = { nombre: 'Prueba Inventada, Ana', categoria: 'OTROS', campos: {} };
    const despues = { nombre: 'Prueba Cambiada, Ana', categoria: 'OTROS', campos: {} };
    await Genero.guardar(antes, 'OTROS', 'M');
    const movida = await Genero.moverClave(antes, despues, 'OTROS');
    const igual = await Genero.moverClave(despues, despues, 'OTROS');
    return { movida, igual, nuevo: await Genero.sexoDe(despues, 'OTROS'), viejo: await Genero.sexoDe(antes, 'OTROS') };
  }), { movida: true, igual: false, nuevo: 'M', viejo: '' });

await comprobar('sin errores en la consola', errores, []);
await navegador.close();
if (fallos) { console.log(fallos + ' fallos'); process.exit(1); }
console.log('Todo bien.');
