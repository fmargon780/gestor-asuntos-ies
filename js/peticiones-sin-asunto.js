/* ============================================================
   peticiones-sin-asunto.js — las peticiones de palabra apuntadas desde Inicio, sin asunto (fila 991, docs/991-PETICION-SIN-ASUNTO.md;
   tema 989). El dato y su guardado; la ventana, js/peticiones-sin-asunto-ventana.js; las personas, js/peticiones-sin-asunto-personas.js;
   la lista de «Por clasificar», js/peticiones-sin-asunto-pantalla.js; el botón de Inicio, js/peticiones-inicio.js.

   `_GESTOR/peticiones.json`: { peticiones: [ { id, estado: 'clasificar' | 'suelta', cuando (ISO del DÍA Y HORA escritos), quien (quien la
   apuntó), peticion: { persona (texto: «Ruiz Pérez, Ana (madre de Gómez Ruiz, Lucía)»), categoria, lista (su nombre en la lista de la app),
   fecha, hora, nota }, correcciones: [ { cuando, quien, antes } ] } ] }.
   Una petición no se borra nunca: solo sale de aquí cuando se lleva a un asunto (y antes se ha escrito allí). Escrito siempre por
   `ColaGuardado` (`App.enFila`), releyendo dentro de la cola, con copia del día; dos ordenadores se funden por `id`. Fichero propio: las
   llamadas (`llamadas.json`) no se tocan.
   ============================================================ */
var PeticionesSinAsunto = (function () {

  var FICHERO = 'peticiones.json';
  var datos = { peticiones: [] };
  var huella = '';
  var alCambiar = [];
  var ultimaLectura = 0;

  function gestor() { return window.Gestor && Gestor.carpetaGestor(); }
  function directivo() { return !!(window.Perfil && Perfil.esDirectivo()); }
  function t(x) { return String(x == null ? '' : x); }

  /* ---------- lo que hay en el fichero ---------- */

  function limpiaPeticion(p) {
    p = p || {};
    return { persona: t(p.persona), categoria: t(p.categoria), lista: t(p.lista), fecha: t(p.fecha), hora: t(p.hora), nota: t(p.nota) };
  }

  function limpia(x) {
    x = x || {};
    return { id: t(x.id), estado: x.estado === 'suelta' ? 'suelta' : 'clasificar', cuando: t(x.cuando), quien: t(x.quien), peticion: limpiaPeticion(x.peticion),
      correcciones: (Array.isArray(x.correcciones) ? x.correcciones : []).map(function (c) { return { cuando: t(c && c.cuando), quien: t(c && c.quien), antes: t(c && c.antes) }; }) };
  }

  /* PURA. */
  function normalizar(leido) {
    var salida = { peticiones: [] }, vistos = {};
    ((leido && Array.isArray(leido.peticiones)) ? leido.peticiones : []).forEach(function (x) {
      var p = limpia(x);
      if (!p.id || vistos[p.id]) return;
      vistos[p.id] = true;
      salida.peticiones.push(p);
    });
    if (leido && Number(leido._esquema) > 0) salida._esquema = Number(leido._esquema);
    return salida;
  }

  /* PURA: dos listas fundidas por `id`. Gana la que lleva más correcciones; a igualdad, la que está en un estado «suelta». Dos peticiones
     apuntadas a la vez en dos ordenadores tienen `id` distinto: quedan las dos. */
  function fundir(a, b) {
    var porId = {}, orden = [];
    (a.peticiones || []).concat(b.peticiones || []).forEach(function (p) {
      var antes = porId[p.id];
      if (!antes) { porId[p.id] = p; orden.push(p.id); return; }
      if (p.correcciones.length > antes.correcciones.length || (p.correcciones.length === antes.correcciones.length && p.estado === 'suelta' && antes.estado !== 'suelta')) porId[p.id] = p;
    });
    return { peticiones: orden.map(function (id) { return porId[id]; }) };
  }

  /* ---------- leer ---------- */

  function enMemoria(nuevo) {
    var h = JSON.stringify(nuevo.peticiones);
    var cambio = h !== huella;
    huella = h;
    datos = nuevo;
    return cambio;
  }

  async function releer() {
    var g = gestor();
    if (!g || directivo()) return false;
    var leido = null;
    try { leido = await Carpetas.leerJson(g, FICHERO); } catch (e) { return false; }
    ultimaLectura = Date.now();
    return enMemoria(normalizar(leido));
  }

  function porMasReciente(x, y) { return String(y.cuando).localeCompare(String(x.cuando)); }
  function lista() { return datos.peticiones.slice(); }
  function porId(id) { return datos.peticiones.filter(function (p) { return p.id === id; })[0] || null; }
  function deEstado(e) { return datos.peticiones.filter(function (p) { return p.estado === e; }).sort(porMasReciente); }
  function porClasificar() { return deEstado('clasificar'); }
  function sueltas() { return deEstado('suelta'); }
  function avisarCambio() { alCambiar.forEach(function (f) { try { f(); } catch (e) { /* una pantalla rota no tumba lo demás */ } }); }

  /* «Petición de Ana · 14-dic-2026 09:15 · cambiar la dirección»: cómo estaba, para la línea «Antes: …». */
  function textoDe(p) {
    var cuando = p.fecha && window.TareaHecha ? TareaHecha.fechaLarga(p.fecha) + (p.hora ? ' ' + p.hora : '') : '';
    return [p.persona ? 'Petición de ' + p.persona : 'Petición de palabra', cuando, p.nota].filter(Boolean).join(' · ');
  }

  /* ---------- escribir ---------- */

  /* Leer, cambiar y guardar, en la fila de este fichero. `hacer(actual)` muta `actual.peticiones`. */
  function cambiar(hacer) {
    var g = gestor();
    return App.enFila(FICHERO, async function () {
      var leido = null;
      try { leido = await Carpetas.leerJson(g, FICHERO); } catch (e) { leido = null; }
      var actual = normalizar(leido);
      var r = await hacer(actual);
      await Copias.guardar(g, FICHERO, actual);
      enMemoria(actual);
      return r;
    }).then(function (r) { avisarCambio(); return r; });
  }

  /* El momento de la petición: el día y la hora escritos, o ahora. */
  function cuandoDe(p) { return (window.Llamadas && Llamadas.isoDe(p.fecha, p.hora)) || new Date().toISOString(); }

  /* La petición nueva, sin asunto: queda «por clasificar». `p`: { persona, categoria, lista, fecha, hora, nota }. */
  async function apuntar(p) {
    var entrada = limpia({ id: U.nuevoId('pet'), estado: 'clasificar', cuando: cuandoDe(p), quien: Llamadas.quien(), peticion: p, correcciones: [] });
    await cambiar(function (d) { d.peticiones.push(entrada); });
    return entrada;
  }

  async function dejarSuelta(id) {
    var hecho = false;
    await cambiar(function (d) { d.peticiones.forEach(function (p) { if (p.id === id && p.estado === 'clasificar') { p.estado = 'suelta'; hecho = true; } }); });
    return hecho;
  }

  /* Corregir una por clasificar o suelta: cambia la propia petición, la marca «corregida» y guarda lo de antes. Devuelve true si cambió algo. */
  async function corregir(id, nueva) {
    var cambio = false;
    await cambiar(function (d) {
      var e = d.peticiones.filter(function (x) { return x.id === id; })[0];
      if (!e) return;
      var p = limpiaPeticion(nueva), cuando = cuandoDe(p);
      if (textoDe(p) === textoDe(e.peticion) && cuando === e.cuando) return;
      e.correcciones.push({ cuando: U.ahora(), quien: Llamadas.quien(), antes: textoDe(e.peticion) });
      e.peticion = p; e.cuando = cuando;
      cambio = true;
    });
    return cambio;
  }

  /* ---------- llevarla a un asunto ---------- */

  /* ¿Ya está en el asunto? (una vez llevada, si falló quitarla de aquí, no se duplica): se mira su `id` en las notas del asunto. */
  async function yaEnElAsunto(a, id, tarea) {
    var hitos = [], notas = [];
    try { hitos = await Hitos.hitosDe(a.nombre); } catch (e) { hitos = []; }
    (window.RegistroAsunto ? RegistroAsunto.aplanar(hitos) : hitos).forEach(function (h) { notas = notas.concat(h.notas || []); });
    try { notas = notas.concat(window.Notas && Notas.frescas ? await Notas.frescas(a) : ((a.ficha && a.ficha.notas) || [])); } catch (e1) { /* sin las notas del asunto */ }
    return notas.some(function (n) { return n && n.peticion && n.peticion.id === id; });
  }

  /* Primero se escribe en el asunto (como desde su cabecera, fila 990, con su día, su hora y su autor de entonces, y las líneas de
     corrección); solo cuando eso ha salido bien se quita de la lista. `a`: { nombre, ficha }; `tarea`: { h, g } o null. Devuelve { marcada }. */
  async function llevar(a, id, tarea) {
    var e = porId(id);
    if (!e) throw new Error('Esa petición de palabra ya no está en la lista.');
    var marcada = false;
    if (!(await yaEnElAsunto(a, id, tarea))) {
      var p = e.peticion;
      var r = await PeticionCabecera.apuntar(a, { fecha: p.fecha, hora: p.hora, aQuien: p.persona, nota: p.nota, tarea: tarea }, { cuando: e.cuando, quien: e.quien, id: id });
      marcada = r.marcada;
      for (var i = 0; i < e.correcciones.length; i++) {
        var c = e.correcciones[i];
        await Gestor.anotarLista(a.nombre, 'notas', { anadir: [{ texto: 'Petición de palabra del ' + Llamadas.legible(e.cuando) + ' corregida. Antes: ' + c.antes, quien: c.quien, cuando: c.cuando, auto: true }],
          extra: { notaEl: U.ahora(), notaPor: c.quien } });
      }
    }
    try { await cambiar(function (d) { d.peticiones = d.peticiones.filter(function (x) { return x.id !== id; }); }); }
    catch (e2) { U.accesorio('La petición de palabra está en el asunto, pero no he podido quitarla de «Por clasificar»', e2); }
    return { marcada: marcada };
  }

  /* ---------- un conflicto de Dropbox en peticiones.json: se funde por id ---------- */

  async function fusionarConflicto(g, nombreConflicto) {
    var real, conflicto;
    try {
      real = await Carpetas.leerJson(g, FICHERO);
      conflicto = JSON.parse(await Carpetas.leerTexto(g, nombreConflicto));
    } catch (e) { return false; }
    if (!conflicto || !Array.isArray(conflicto.peticiones)) return false;
    var fusion = fundir(normalizar(real), normalizar(conflicto));
    var I = window.Conflictos && Conflictos._interno;
    if (I && I.conservarEsquemaMayor) I.conservarEsquemaMayor(fusion, real, conflicto);
    await App.enFila(FICHERO, function () { return Copias.guardar(g, FICHERO, fusion); });
    if (I && I.archivarConflicto) await I.archivarConflicto(g, nombreConflicto);
    await releer();
    return true;
  }

  /* El vistazo de siempre: se relee como mucho cada 15 s y, si ha cambiado, se repintan las pantallas. */
  function alRefrescar() {
    if (!gestor() || directivo() || Date.now() - ultimaLectura < 15000) return;
    ultimaLectura = Date.now();
    releer().then(function (cambio) { if (cambio) avisarCambio(); });
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alRefrescar);

  return {
    FICHERO: FICHERO, releer: releer, lista: lista, porId: porId, porClasificar: porClasificar, sueltas: sueltas, textoDe: textoDe,
    apuntar: apuntar, dejarSuelta: dejarSuelta, corregir: corregir, llevar: llevar, cambiar: cambiar,
    fusionarConflicto: fusionarConflicto, alCambiar: alCambiar, avisarCambio: avisarCambio, directivo: directivo,
    _normalizar: normalizar, _fundir: fundir
  };
})();
window.PeticionesSinAsunto = PeticionesSinAsunto;
