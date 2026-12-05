/* ============================================================
   campos-orden-aplicar.js — lo que escribe «Poner en orden los campos»
   (fila 860, docs/860-PONER-EN-ORDEN-LOS-CAMPOS.md). El cálculo de solo lectura está en js/campos-orden.js; la pantalla,
   en js/campos-orden-pantalla.js.

   Orden: (1) las uniones, una a una, con `CamposCambiarAplicar.unir` (fila 859; si una falla, aviso y se sigue con las demás);
   (2) el grupo, la materia y el «Qué es» de los campos propios y calculados, y las materias nuevas, en UNA escritura de
   `campos.json` por su cola (`App.enFila`), releyéndolo y volviendo a calcular dentro (lo que cambió mientras tanto se salta);
   (3) la marca `orden-campos.json` en `_GESTOR`, con lo que el botón ya no sale.
   ============================================================ */
var CamposOrdenAplicar = (function () {

  var O = CamposOrden;
  var corriendo = false;

  function aviso(r, texto, e) { r.avisos.push(texto + (e ? ': ' + U.mensajeDeError(e) : '')); }

  async function unirTodas(calculo, r) {
    for (var i = 0; i < calculo.uniones.length; i++) {
      var u = calculo.uniones[i];
      try {
        var res = await CamposCambiarAplicar.unir(u.queda, u.va);
        r.unidos++;
        r.valoresPasados += res.pasan;
        (res.pendientes || []).forEach(function (p) { aviso(r, 'Unión «' + u.va.nombre + '» → «' + u.queda.nombre + '»: el Word «' + (p.fichero || '?') + '» no se ha podido escribir'); });
      } catch (e) { aviso(r, 'No he podido unir «' + u.va.nombre + '» con «' + u.queda.nombre + '»', e); }
    }
  }

  /* Una sola escritura de `campos.json`; el cálculo se repite con lo que haya ahora. */
  async function ponerEnOrden(datos, r, huecos) {
    var final = null;
    App.E.campos = await App.enFila(Campos.FICHERO, async function () {
      var actual = await Campos.leer(App.E.gestor);
      var c = O.calcular({ propios: datos.propios, calculados: datos.calculados, materias: datos.materias, uniones: [] }, actual, huecos);
      final = c;
      var poner = function (campo, cambio) {
        ['que', 'grupo', 'materia'].forEach(function (k) {
          var v = String(cambio[k] || '').trim();
          if (v) campo[k] = v; else delete campo[k];
        });
        if (campo.grupo !== 'Del trámite') delete campo.materia;
      };
      c.cambios.forEach(function (x) { poner(porId(actual.propios, x.id), x.cambio); });
      c.calculados.forEach(function (x) { poner(porId(actual.calculados, x.id), x.cambio); });
      if (c.materiasNuevas.length) {
        var base = Array.isArray(actual.materias) ? actual.materias : CamposNucleo.MATERIAS_DE_PARTIDA;
        actual.materias = CamposNucleo.normalizarMaterias(base.concat(c.materiasNuevas));
      }
      var nuevo = Campos.normalizar(actual);
      if (c.cambios.length || c.calculados.length || c.materiasNuevas.length) await Copias.guardar(App.E.gestor, Campos.FICHERO, nuevo);
      return nuevo;
    });
    r.campos = final.cambios.length + final.calculados.length;
    r.grupoCambia = final.grupoCambia;
    r.queNuevo = final.queNuevo;
    r.materiasNuevas = final.materiasNuevas.slice();
    final.noTocados.forEach(function (t) { r.noTocados.push(t); });
  }
  function porId(lista, id) { return (lista || []).filter(function (c) { return c.id === id; })[0] || {}; }

  /* El botón «Ponerlos en orden». Devuelve el resumen de lo hecho. */
  async function aplicar() {
    var g = O.gestor();
    if (!g || !App.E || !App.E.campos) throw new Error('No hay carpeta de ajustes señalada.');
    if (window.SoloConsulta && SoloConsulta.activo()) throw new Error(SoloConsulta.textoError ? SoloConsulta.textoError() : 'Solo consulta: no se ha guardado nada.');
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) throw new Error('Hay un guardado en marcha: espera un momento y vuelve a intentarlo.');
    if (corriendo) throw new Error('Ya se están poniendo en orden.');
    corriendo = true;
    try {
      var datos = await O.leerDatos();
      var huecos = (window.Plantillas && Plantillas.HUECOS) || [];
      var antes = O.calcular(datos, await Campos.leer(App.E.gestor), huecos);
      var r = { unidos: 0, valoresPasados: 0, campos: 0, grupoCambia: 0, queNuevo: 0, materiasNuevas: [], noTocados: antes.noTocados.filter(function (t) { return /no se une|no encuentro/.test(t); }), avisos: [] };
      await unirTodas(antes, r);
      await ponerEnOrden(datos, r, huecos);
      var marca = { version: O.VERSION, aplicado: new Date().toISOString(), campos: r.campos, unidos: r.unidos };
      await Copias.guardar(g, O.MARCA, marca);
      O.ponerMarca(marca);
      if (window.Gestor && Gestor.recargar) { try { await Gestor.recargar(); } catch (e) { /* solo pintar */ } }
      return r;
    } finally {
      corriendo = false;
    }
  }

  return { aplicar: aplicar };
})();
window.CamposOrdenAplicar = CamposOrdenAplicar;
