/* ============================================================
   campos-lista-editar.js — en el detalle de un campo de Ajustes › El centro ›
   Campos: cambiar su «Qué es», su grupo («De qué trata») y su materia (fila 838,
   docs/838-VENTANA-DE-ELEGIR-CAMPO.md). Es un bloque de `CamposListaDetalle`.

   Solo los campos propios y los calculados se pueden cambiar: se guardan en
   `campos.json`. Los que vienen en el código (huecos, Centro de datos, tablas)
   llevan su «Qué es» en `CamposDelCodigo`, que rellena la fila 841.
   ============================================================ */
(function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function pintar(campo, caja, ctx) {
    if (!campo.propioId && !campo.calculadoId) {
      caja.innerHTML = '<p class="suave pequeno" id="ce-solo-lectura">Este campo viene del programa: su «Qué es», su grupo y su materia se ponen en orden aparte.</p>';
      return;
    }
    var materias = CamposMaterias.de(App.E.campos);
    if (campo.materia && materias.indexOf(campo.materia) === -1) materias = materias.concat([campo.materia]);
    var grupos = CamposLista.GRUPOS_GUARDABLES;
    caja.innerHTML = '<div class="campos-editar"><h4>Cambiar cómo se ve en la lista</h4>' +
      '<label class="etiqueta" for="ced-que">Qué es</label>' +
      '<input id="ced-que" class="campo" autocomplete="off" value="' + esc(campo.que) + '" placeholder="Una línea que diga qué es">' +
      '<label class="etiqueta" for="ced-grupo">De qué trata</label>' +
      '<select id="ced-grupo" class="campo">' + grupos.map(function (g) { return '<option' + (g === campo.grupo ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' +
      '<div id="ced-materia-caja"' + (campo.grupo === 'Del trámite' ? '' : ' class="oculto"') + '><label class="etiqueta" for="ced-materia">Materia</label>' +
      '<select id="ced-materia" class="campo"><option value="">Sin materia</option>' +
      materias.map(function (m) { return '<option' + (m === campo.materia ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div>' +
      '<div id="ced-error" class="aviso-ambar oculto" role="alert"></div>' +
      '<div><button type="button" class="boton principal" id="ced-guardar">Guardar</button></div></div>';
    function $(id) { return caja.querySelector('#' + id); }
    $('ced-grupo').onchange = function () { $('ced-materia-caja').classList.toggle('oculto', $('ced-grupo').value !== 'Del trámite'); };
    $('ced-guardar').onclick = async function () {
      var que = $('ced-que').value.trim();
      if (!que) { var e = $('ced-error'); e.textContent = CamposManualNuevo.QUE_FALTA; e.classList.remove('oculto'); return; }
      var grupo = $('ced-grupo').value;
      try {
        App.E.campos = await App.enFila('campos.json', function () {
          return CamposMaterias.cambiarCampo(App.E.gestor, campo, { que: que, grupo: grupo, materia: grupo === 'Del trámite' ? $('ced-materia').value : '' });
        });
      } catch (err) { U.aviso('No he podido guardarlo: ' + U.mensajeDeError(err), 'malo'); return; }
      U.aviso('Campo «' + campo.nombre + '» cambiado.', 'bueno');
      await ctx.recargar();
    };
  }

  CamposListaDetalle.alAnadir({ id: 'editar', pintar: pintar });
})();
