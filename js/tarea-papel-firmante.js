/* ============================================================
   tarea-papel-firmante.js — «¿Quién lo firma?» al poner un papel a la firma (fila 803, docs/803-ELEGIR-QUIEN-FIRMA.md).

   Al pulsar «Poner a la firma» en la tarea de un papel sale una ventana corta con la lista de «Quién firma» del recorrido
   y, ya marcado, lo que vale hoy (TareaPapel.opcionesDeFirma: la plantilla con la que se generó el papel o, si no dice nada,
   el tipo de documento). Lo elegido lo guarda TareaPapel.ponerAFirma: decide a quién se espera, a quién se reclama y
   cuántas firmas hacen falta. Cerrar la ventana sin elegir no pone nada a la firma.
   ============================================================ */
var TareaPapelFirmante = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  /* El cuerpo de la ventana. Función pura. */
  function cuerpoHTML(opciones) {
    return '<p class="tpf-ayuda">Lo que viene marcado es lo que dice la plantilla o el tipo de documento.</p><div class="tpf-lista" role="radiogroup" aria-label="Quién lo firma">' +
      opciones.lista.map(function (o, i) {
        return '<label class="tpf-opcion"><input type="radio" name="tpf-quien" value="' + i + '"' + (o === opciones.marcada ? ' checked' : '') + '> <span>' + esc(o) + '</span></label>';
      }).join('') + '</div>';
  }

  /* Abre la ventana. Devuelve lo elegido (una opción de la lista) o null si se cierra sin elegir. */
  async function preguntar(g) {
    var opciones = TareaPapel.opcionesDeFirma(g);
    var sigue = await U.preguntar('¿Quién lo firma?', cuerpoHTML(opciones), 'Poner a la firma');
    if (!sigue) return null;
    var marcado = document.querySelector('#cuadro-cuerpo input[name="tpf-quien"]:checked');
    return marcado ? opciones.lista[Number(marcado.value)] : opciones.marcada;
  }

  return { preguntar: preguntar, cuerpoHTML: cuerpoHTML };
})();
