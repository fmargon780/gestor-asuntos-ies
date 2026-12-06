/* ============================================================
   llamadas-sin-asunto.js — las llamadas apuntadas desde Inicio, sin asunto (6-dic-2026, fila 843,
   docs/843-LLAMADA-SIN-ASUNTO.md; tema 644). El dato y su guardado; la ventana, js/llamadas-sin-asunto-ventana.js;
   la lista de «Por clasificar», js/llamadas-sin-asunto-pantalla.js; el botón de Inicio, js/llamadas-inicio.js.

   `_GESTOR/llamadas.json`: { llamadas: [ { id, estado: 'clasificar' | 'suelta', cuando (ISO de la LLAMADA), quien (quien la
   apuntó), tercero: { nombre, categoria } | null (la persona, si la app la conoce), llamada: { …como en js/llamadas.js… },
   correcciones: [ { cuando, quien, antes } ] } ] }.
   Una llamada no se borra nunca: solo sale de aquí cuando se lleva a un asunto (y antes se ha escrito allí). Escrito siempre por
   `ColaGuardado` (`App.enFila`), releyendo dentro de la cola, con copia del día; dos ordenadores se funden por `id`.
   ============================================================ */
var LlamadasSinAsunto = (function () {

  var FICHERO = 'llamadas.json';
  var datos = { llamadas: [] };
  var huella = '';
  var alCambiar = [];
  var ultimaLectura = 0;

  function gestor() { return window.Gestor && Gestor.carpetaGestor(); }
  function directivo() { return !!(window.Perfil && Perfil.esDirectivo()); }

  /* ---------- lo que hay en el fichero ---------- */

  function limpiaLlamada(l) {
    l = l || {};
    var salida = { id: String(l.id || ''), sentido: l.sentido === 'emitida' ? 'emitida' : 'recibida', con: String(l.con || ''),
      persona: String(l.persona || ''), telefono: String(l.telefono || ''), resultado: l.resultado === 'no' ? 'no' : 'si', comentario: String(l.comentario || '') };
    if (l.corregida && l.corregida.cuando) salida.corregida = { cuando: String(l.corregida.cuando), quien: String(l.corregida.quien || '') };
    return salida;
  }

  function limpia(x) {
    x = x || {};
    var t = x.tercero && x.tercero.nombre ? { nombre: String(x.tercero.nombre), categoria: String(x.tercero.categoria || '') } : null;
    return { id: String(x.id || ''), estado: x.estado === 'suelta' ? 'suelta' : 'clasificar', cuando: String(x.cuando || ''), quien: String(x.quien || ''),
      tercero: t, llamada: limpiaLlamada(x.llamada),
      correcciones: (Array.isArray(x.correcciones) ? x.correcciones : []).map(function (c) {
        return { cuando: String((c && c.cuando) || ''), quien: String((c && c.quien) || ''), antes: String((c && c.antes) || '') };
      }) };
  }

  /* PURA. */
  function normalizar(leido) {
    var salida = { llamadas: [] }, vistos = {};
    ((leido && Array.isArray(leido.llamadas)) ? leido.llamadas : []).forEach(function (x) {
      var l = limpia(x);
      if (!l.id || vistos[l.id]) return;
      vistos[l.id] = true;
      salida.llamadas.push(l);
    });
    if (leido && Number(leido._esquema) > 0) salida._esquema = Number(leido._esquema);
    return salida;
  }

  /* PURA: dos listas fundidas por `id`. Gana la que lleva más correcciones; a igualdad, la que está en un estado «suelta». */
  function fundir(a, b) {
    var porId = {}, orden = [];
    (a.llamadas || []).concat(b.llamadas || []).forEach(function (l) {
      var antes = porId[l.id];
      if (!antes) { porId[l.id] = l; orden.push(l.id); return; }
      if (l.correcciones.length > antes.correcciones.length || (l.correcciones.length === antes.correcciones.length && l.estado === 'suelta' && antes.estado !== 'suelta')) porId[l.id] = l;
    });
    return { llamadas: orden.map(function (id) { return porId[id]; }) };
  }

  /* ---------- leer ---------- */

  function enMemoria(nuevo) {
    var h = JSON.stringify(nuevo.llamadas);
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
  function lista() { return datos.llamadas.slice(); }
  function porId(id) { return datos.llamadas.filter(function (l) { return l.id === id; })[0] || null; }
  function deEstado(e) { return datos.llamadas.filter(function (l) { return l.estado === e; }).sort(porMasReciente); }
  function porClasificar() { return deEstado('clasificar'); }
  function sueltas() { return deEstado('suelta'); }

  function avisarCambio() { alCambiar.forEach(function (f) { try { f(); } catch (e) { /* una pantalla rota no tumba lo demás */ } }); }

  /* ---------- escribir ---------- */

  /* Leer, cambiar y guardar, en la fila de este fichero. `hacer(actual)` muta `actual.llamadas`. */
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

  /* La llamada nueva, sin asunto: queda «por clasificar». `r`: lo que devuelve la ventana ({ sentido, con, persona, telefono,
     resultado, comentario, cuando }); `tercero`: { nombre, categoria } o null. */
  async function apuntar(r, tercero) {
    var entrada = limpia({ id: U.nuevoId('lls'), estado: 'clasificar', cuando: r.cuando, quien: Llamadas.quien(), tercero: tercero || null,
      llamada: { id: U.nuevoId('ll'), sentido: r.sentido, con: r.con, persona: r.persona, telefono: r.telefono,
        resultado: r.sentido === 'recibida' ? 'si' : r.resultado, comentario: r.comentario }, correcciones: [] });
    await cambiar(function (d) { d.llamadas.push(entrada); });
    return entrada;
  }

  async function dejarSuelta(id) {
    var hecho = false;
    await cambiar(function (d) { d.llamadas.forEach(function (l) { if (l.id === id && l.estado === 'clasificar') { l.estado = 'suelta'; hecho = true; } }); });
    return hecho;
  }

  /* Corregir una por clasificar o suelta: cambia la propia llamada, la marca «corregida» y guarda lo de antes. `r`: como `apuntar`.
     Devuelve true si algo ha cambiado. */
  async function corregir(id, r, tercero) {
    var cambio = false;
    await cambiar(function (d) {
      var l = d.llamadas.filter(function (x) { return x.id === id; })[0];
      if (!l) return;
      var antes = l.llamada;
      var nueva = Object.assign({}, antes, { sentido: r.sentido, con: r.con, persona: r.persona || '', telefono: r.telefono || '',
        resultado: r.sentido === 'recibida' ? 'si' : r.resultado, comentario: r.comentario || '' });
      if (Llamadas.textoDe(nueva) === Llamadas.textoDe(antes) && r.cuando === l.cuando) return;
      var cuando = U.ahora(), quien = Llamadas.quien();
      l.correcciones.push({ cuando: cuando, quien: quien, antes: Llamadas.textoDe(antes) });
      nueva.corregida = { cuando: cuando, quien: quien };
      l.llamada = nueva; l.cuando = r.cuando; l.tercero = tercero || l.tercero;
      cambio = true;
    });
    return cambio;
  }

  /* ---------- llevarla a un asunto ---------- */

  /* Primero se escribe en el asunto (por el mismo camino que una llamada desde su cabecera, con su día, su hora y su autor de
     entonces, y las líneas de corrección); solo cuando eso ha salido bien se quita de la lista. Si falla lo segundo, la llamada
     sigue aquí y, al volver a llevarla, no se duplica en el asunto (se mira su `id`). `a`: { nombre, ficha }; `tarea`: { h, g } o null.
     Devuelve { marcada }. */
  async function llevar(a, id, tarea) {
    var e = porId(id);
    if (!e) throw new Error('Esa llamada ya no está en la lista.');
    var ya = await Llamadas.buscar(a, e.llamada.id);
    if (!ya) {
      var llamada = Object.assign({}, e.llamada);
      if (tarea) { llamada.hito = tarea.h.id; llamada.hitoTitulo = tarea.h.titulo || ''; llamada.tarea = tarea.g.id; llamada.tareaTexto = tarea.g.texto; }
      await Llamadas.anadirLinea(a, { texto: Llamadas.textoDe(llamada), quien: e.quien, cuando: e.cuando, auto: true, llamada: llamada }, tarea ? tarea.h.id : '');
      for (var i = 0; i < e.correcciones.length; i++) {
        var c = e.correcciones[i];
        await Llamadas.anadirLinea(a, { texto: 'Llamada del ' + Llamadas.legible(e.cuando) + ' corregida. Antes: ' + c.antes, quien: c.quien, cuando: c.cuando, auto: true }, tarea ? tarea.h.id : '');
      }
    }
    var marcada = false;
    try { marcada = await Llamadas.marcarSiHablado(a, tarea, e.llamada.resultado); }
    catch (e1) { U.accesorio('Llamada llevada, pero no he podido marcar la tarea', e1); }
    try { await cambiar(function (d) { d.llamadas = d.llamadas.filter(function (x) { return x.id !== id; }); }); }
    catch (e2) { U.accesorio('La llamada está en el asunto, pero no he podido quitarla de «Por clasificar»', e2); }
    return { marcada: marcada };
  }

  /* ---------- un conflicto de Dropbox en llamadas.json: se funde por id ---------- */

  async function fusionarConflicto(g, nombreConflicto) {
    var real, conflicto;
    try {
      real = await Carpetas.leerJson(g, FICHERO);
      conflicto = JSON.parse(await Carpetas.leerTexto(g, nombreConflicto));
    } catch (e) { return false; }
    if (!conflicto || !Array.isArray(conflicto.llamadas)) return false;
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
    FICHERO: FICHERO, releer: releer, lista: lista, porId: porId, porClasificar: porClasificar, sueltas: sueltas,
    apuntar: apuntar, dejarSuelta: dejarSuelta, corregir: corregir, llevar: llevar, cambiar: cambiar,
    fusionarConflicto: fusionarConflicto, alCambiar: alCambiar, avisarCambio: avisarCambio, directivo: directivo,
    _normalizar: normalizar, _fundir: fundir
  };
})();
window.LlamadasSinAsunto = LlamadasSinAsunto;
