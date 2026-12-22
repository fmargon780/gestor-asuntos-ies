/* ============================================================
   cuadro-no-perder.js — el cuadro que no se cierra hasta que se ha
   guardado (fila 1051, docs/1051-LA-VENTANA-DE-PLANTILLA-NO-PIERDE-LO-ESCRITO.md).
   Lo usan las ventanas de plantilla de documento y de plantilla de correo.
   ============================================================ */
window.CuadroNoPerder = (function () {
  /* Si falta algo de `datos` ([valor, 'el nombre', id del campo]) avisa solo de lo que falta, deja el cursor en el primero y devuelve true. */
  function faltan(datos) {
    var no = datos.filter(function (d) { return !d[0]; });
    if (!no.length) return false;
    var nombres = no.map(function (d) { return d[1]; });
    var ultimo = nombres.pop();
    U.aviso((nombres.length ? 'Faltan ' + nombres.join(', ') + ' y ' : 'Falta ') + ultimo + '.', 'malo');
    var campo = document.getElementById(no[0][2]);
    if (campo) campo.focus();
    return true;
  }

  /* Justo después de U.preguntar: «Crear» / «Guardar» llama a `guardar` con el cuadro abierto, y solo si devuelve true se cierra
     (y entonces se llama a `despues`). Mientras guarda, los dos botones quedan apagados: no hay doble guardado. */
  function alAceptar(guardar, despues) {
    var aceptar = document.getElementById('cuadro-aceptar');
    var cancelar = document.getElementById('cuadro-cancelar');
    var cerrar = aceptar.onclick;
    async function pulsar() {
      aceptar.disabled = cancelar.disabled = true;
      var ok = false;
      try { ok = await guardar(); }
      catch (e) { U.fallo('No he podido guardarlo', e); }
      finally { aceptar.disabled = cancelar.disabled = false; }
      if (!ok || aceptar.onclick !== pulsar) return;   /* otro cuadro ha ocupado el sitio */
      cerrar();
      try { if (typeof despues === 'function') despues(); }
      catch (e) { U.accesorio('Guardado, pero no he podido ponerlo al día en la pantalla', e); }
    }
    aceptar.onclick = pulsar;
  }

  return { faltan: faltan, alAceptar: alAceptar };
})();
