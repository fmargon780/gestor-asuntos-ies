/* ============================================================
   precios-guardado.js — leer y guardar la lista de precios en `_GESTOR/precios.json` (fila 943,
   docs/943-COBRAR-CON-LISTA-DE-PRECIOS.md). La parte pura está en js/precios.js. Como js/sitios-guardado.js: `cargar()` lee el fichero y lo
   deja en memoria (`Precios.datos()`); `cambiar(fn)` relee, deja que `fn` devuelva la lista nueva (o { error }) y la guarda
   (ColaGuardado + Copias). Una versión anterior de la aplicación no toca este fichero.
   ============================================================ */
var PreciosGuardado = (function () {

  var FICHERO = 'precios.json';

  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }

  async function leer() {
    var g = gestor();
    var leido = g ? await Carpetas.leerJson(g, FICHERO) : null;
    return Precios.poner(leido);
  }

  var cargando = null;
  function cargar(otraVez) {
    if (!cargando || otraVez) cargando = leer().catch(function () { return Precios.datos(); });
    return cargando;
  }

  /* `hacer(datos)` devuelve la lista nueva o { error }. Devuelve { datos } o { error } (sin guardar nada si hay error). */
  function cambiar(hacer) {
    return ColaGuardado.poner(FICHERO, async function () {
      var g = gestor();
      if (!g) throw new Error('No hay carpeta de ajustes señalada.');
      var leido = await Carpetas.leerJson(g, FICHERO);
      var actual = Precios.normalizar(leido);
      var nuevo = hacer(actual);
      if (!nuevo) return { datos: actual };
      if (nuevo.error) return { error: nuevo.error, datos: actual };
      var n = Precios.normalizar(nuevo);
      if (nuevo._nuevo) n._nuevo = nuevo._nuevo;
      await Copias.guardar(g, FICHERO, Precios.normalizar(nuevo));
      Precios.poner(nuevo);
      return { datos: n, nuevo: nuevo._nuevo || '' };
    });
  }

  /* El cobro usó una línea de precio: se apunta (no falla el cobro si no se puede). */
  async function marcarUsado(idConcepto, idPrecio) {
    if (!idConcepto || !idPrecio) return;
    try { await cambiar(function (d) { return Precios.marcarUsado(d, idConcepto, idPrecio); }); }
    catch (e) { if (window.U && U.accesorio) U.accesorio('No he podido apuntar que el precio ya se ha usado', e); }
  }

  return { cargar: cargar, cambiar: cambiar, marcarUsado: marcarUsado, FICHERO: FICHERO };
})();
window.PreciosGuardado = PreciosGuardado;
