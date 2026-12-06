/* ============================================================
   solicitantes-curso-pasar.js — lo que ya estaba escrito en «Curso de alta» (fila 868,
   docs/868-ALTA-SOLICITANTE-SEGURA.md).

   «Curso de alta» es el año académico (`26-27`), y sirve para apartar a los solicitantes de años pasados.
   Hasta la fila 868 la ventana lo dejaba escribir a mano, y algunos solicitantes tienen ahí otra cosa
   («1º ESO»): ese texto pasa tal cual a «Curso solicitado» y «Curso de alta» pasa a ser el año de hoy, para
   que no se aparten como si fueran de otro año. Una sola vez, sin preguntar.

   Lo llama `anadirSolicitantes` (js/datos-alumnado.js) con la lista de solicitantes ya leída: se arregla en
   memoria al momento y, si no está en solo consulta (`SoloConsulta.activo()`, fila 260), se escribe el CSV.
   ============================================================ */
(function () {
  if (typeof Datos === 'undefined' || !Datos._interno) return;
  var I = Datos._interno;
  var ES_CURSO = /^\d{2}-\d{2}$/;
  var escribiendo = false;

  function porPasar(campos) {
    var c = String((campos && campos['Curso de alta']) || '').trim();
    return c !== '' && !ES_CURSO.test(c);
  }
  function pasar(campos) {
    var viejo = String(campos['Curso de alta']).trim();
    if (!campos['Curso solicitado']) campos['Curso solicitado'] = viejo;
    campos['Curso de alta'] = U.cursoActual();
  }

  I.pasarCursoSolicitado = async function (dirDatos, manual) {
    if (!manual.lista.some(function (p) { return porPasar(p.campos); })) return;
    manual.lista.forEach(function (p) { if (porPasar(p.campos)) pasar(p.campos); });
    if (escribiendo || (window.SoloConsulta && SoloConsulta.activo())) return;
    escribiendo = true;
    try {
      var def = Datos.LISTAS.ALUMNADO;
      var enFila = function (fn) { return window.ColaGuardado ? ColaGuardado.poner(def.fichero, fn) : fn(); };
      await enFila(async function () {
        var actual = await I.cargarLista(dirDatos, 'ALUMNADO', 'ALUMNADO_MANUAL_RELEIDA');
        delete I.CACHE.ALUMNADO_MANUAL_RELEIDA;
        var cambio = false;
        actual.lista.forEach(function (p) { if (porPasar(p.campos)) { pasar(p.campos); cambio = true; } });
        if (!cambio) return;
        var filas = actual.lista.map(function (p) { return def.cabecera.map(function (c) { return p.campos[c] || ''; }); });
        await Carpetas.escribirTexto(dirDatos, def.fichero, Datos.aCsv(def.cabecera, filas));
        Datos.olvidar('ALUMNADO');
      });
    } catch (e) {
      U.accesorio('No he podido poner al día el curso de los solicitantes', e);
    } finally { escribiendo = false; }
  };
})();
