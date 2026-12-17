/* ============================================================
   personal-fecha-cese.js — la casilla «Fecha de cese» de «Cambiar los datos» del personal dado de alta a mano
   (fila 1006, docs/1006-FICHA-A-MANO-CON-CESE.md).

   Se engancha a `App.cuadroDeTercero` (js/tercero-cuadro.js) por `App.GANCHOS_TERCERO.PERSONAL`. Solo sale al
   cambiar los datos de alguien ya guardado (`opciones.propio`); el alta nueva no la pide. La fecha se guarda como la
   escribe Séneca, dd/mm/aaaa; vacía, o por llegar, la persona sigue en el centro.
   ============================================================ */
(function () {
  var CESE = 'Fecha de cese';

  function aIso(texto) {
    var f = U.aFecha(texto);
    if (!f) return '';
    return f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
  }
  function aEsp(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  App.GANCHOS_TERCERO = App.GANCHOS_TERCERO || {};
  App.GANCHOS_TERCERO.PERSONAL = {
    html: function (c, valores, opciones) {
      if (c === 'Unida a') return '';   /* fila 1007: la marca de unión no se escribe a mano */
      if (c !== CESE) return null;
      if (!opciones || !opciones.propio) return '';   /* el alta no la pide */
      return '<label class="etiqueta" for="alta-fecha-cese">Fecha de cese</label>' +
        '<input class="campo alta-campo" type="date" id="alta-fecha-cese" data-campo="' + CESE + '" value="' + U.escapar(aIso(valores[c])) + '">' +
        '<div class="suave">Si la dejas vacía o por llegar, sigue en el centro. Con una fecha ya pasada, deja de salir como personal actual.</div>';
    },
    abrir: function (valores) {
      return {
        cerrar: function () {},
        /* Lo que ya estaba se guarda tal cual; solo lo cambiado se escribe como dd/mm/aaaa. */
        leer: function (puestos) {
          if (!(CESE in puestos)) return;
          var original = String(valores[CESE] || '').trim();
          var nuevo = puestos[CESE];
          puestos[CESE] = nuevo ? (nuevo === aIso(original) ? original : aEsp(nuevo)) : '';
        }
      };
    }
  };
})();
