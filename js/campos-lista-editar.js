/* ============================================================
   campos-lista-editar.js — en el detalle de un campo de Ajustes › El centro ›
   Campos: los botones «Cambiar» y «Unir con otro campo…» de un campo creado por el
   centro (fila 859, docs/859-CAMBIAR-Y-UNIR-CAMPOS.md; antes, en la fila 838, aquí
   mismo se cambiaban el «Qué es», el grupo y la materia). Es un bloque de `CamposListaDetalle`.

   - «Cambiar» (js/campos-cambiar-panel.js): nombre, «Qué es», grupo, materia, clase y opciones de la lista, o la
     receta de un campo hecho a partir de otros. Es el único sitio donde se cambia un campo.
   - «Unir con otro campo…» (js/campos-unir-panel.js): dos campos repetidos pasan a ser uno.
   Los campos que vienen en el programa (huecos, Centro de datos, tablas) no tienen ninguno de los dos: su «Qué es»,
   su grupo y su materia los pone en orden la fila 841 (`CamposDelCodigo`).
   ============================================================ */
(function () {

  function pintar(campo, caja, ctx) {
    if (!campo.propioId && !campo.calculadoId) {
      caja.innerHTML = '<p class="suave pequeno" id="ce-solo-lectura">Este campo viene del programa: su «Qué es», su grupo y su materia se ponen en orden aparte.</p>';
      return;
    }
    caja.innerHTML = '<div class="campos-editar"><div class="fila-botones">' +
      '<button type="button" class="boton" id="cl-cambiar">Cambiar</button>' +
      '<button type="button" class="boton" id="cl-unir">Unir con otro campo…</button></div></div>';
    caja.querySelector('#cl-cambiar').onclick = function () { CamposCambiarPanel.abrir(caja, campo, ctx); };
    caja.querySelector('#cl-unir').onclick = function () { CamposUnirPanel.abrir(caja, campo, ctx); };
  }

  CamposListaDetalle.alAnadir({ id: 'editar', pintar: pintar });
})();
