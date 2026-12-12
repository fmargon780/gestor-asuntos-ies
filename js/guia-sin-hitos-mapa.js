/* ============================================================
   guia-sin-hitos-mapa.js — el recorrido del papel de la tarea que el editor de la guía de un tipo «sin hitos» enseña
   bajo su papel (fila 737, docs/737-GUIA-A-TODA-LA-PANTALLA.md): «Así saldrá en la tarea: Generado › Firmado…» y su resumen.
   Fila 925: «Ver la guía para:» se quitó; el mapa de la guía es js/guia-mapa-dibujo.js.
   ============================================================ */
var GuiaSinHitosMapa = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  /* Debajo de «Papel»: los pasos y el resumen del recorrido del tipo de documento, o el aviso de que no lo tiene. '' sin papel. */
  function recorridoHTML(papel) {
    if (!papel || !window.RecorridoTipo) return '';
    if (!RecorridoTipo.tiene(papel)) {
      return '<div class="gsh-recorrido"><div class="gsh-rec-pasos">Este tipo de documento todavía no tiene recorrido.</div>' +
        '<div class="gsh-rec-resumen">Se pone en Ajustes › El centro › Tipos de documento › «Recorrido».</div></div>';
    }
    return '<div class="gsh-recorrido"><div>Así saldrá en la tarea: <span class="gsh-rec-pasos">' +
      RecorridoTipo.pasos(papel).map(function (p) { return esc(p.t); }).join(' › ') + '</span></div>' +
      '<div class="gsh-rec-resumen">' + esc(RecorridoTipo.resumen(papel)) + '</div></div>';
  }

  return { recorridoHTML: recorridoHTML };
})();
window.GuiaSinHitosMapa = GuiaSinHitosMapa;
