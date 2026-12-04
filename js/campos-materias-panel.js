/* ============================================================
   campos-materias-panel.js — «Materias de «Del trámite»» en el panel de la
   derecha de Ajustes › El centro › Campos (fila 838,
   docs/838-VENTANA-DE-ELEGIR-CAMPO.md). Es el único sitio donde se crean
   materias: se crean, cambian de nombre y se quitan aquí mismo; una materia con
   campos no se quita. Es un bloque de `CamposListaDetalle` que se ve siempre.
   ============================================================ */
(function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function pintar(campo, caja, ctx) {
    var materias = CamposMaterias.de(App.E.campos);
    var lista = ctx.lista();
    caja.innerHTML = '<div class="campos-materias-panel"><h4>Materias de «Del trámite»</h4>' +
      '<p class="suave pequeno">Los campos de «Del trámite» se reparten por materias en la ventana de elegir un campo.</p>' +
      materias.map(function (m, i) {
        var n = CamposMaterias.usos(lista, m).length;
        return '<div class="campos-materia-fila" data-i="' + i + '"><input class="campo" aria-label="Nombre de la materia" value="' + esc(m) + '" autocomplete="off">' +
          '<button type="button" class="boton" data-accion="renombrar">Cambiar nombre</button>' +
          (n ? '<span class="suave pequeno">Tiene ' + n + (n === 1 ? ' campo' : ' campos') + ': no se puede quitar.</span>' : '<button type="button" class="boton boton-peligro" data-accion="quitar">Quitar</button>') + '</div>';
      }).join('') +
      '<div class="campos-materia-fila"><input class="campo" id="cm-nueva" aria-label="Materia nueva" placeholder="Materia nueva" autocomplete="off">' +
      '<button type="button" class="boton" id="cm-anadir">+ Añadir materia</button></div>' +
      '<div id="cm-error" class="aviso-ambar oculto" role="alert"></div></div>';

    function error(t) { var e = caja.querySelector('#cm-error'); e.textContent = t || ''; e.classList.toggle('oculto', !t); }
    async function guardar(nueva, renombre) {
      try {
        App.E.campos = await App.enFila('campos.json', function () { return CamposMaterias.guardar(App.E.gestor, nueva, renombre); });
      } catch (e) { error('No he podido guardarlo: ' + U.mensajeDeError(e)); return; }
      await ctx.recargar();
    }
    caja.querySelector('#cm-anadir').onclick = function () {
      var n = caja.querySelector('#cm-nueva').value.trim();
      var fallo = CamposMaterias.validar(n, materias);
      if (fallo) { error(fallo); return; }
      guardar(materias.concat([n]));
    };
    Array.prototype.forEach.call(caja.querySelectorAll('.campos-materia-fila[data-i]'), function (fila) {
      var i = +fila.getAttribute('data-i');
      var ren = fila.querySelector('[data-accion="renombrar"]');
      ren.onclick = function () {
        var n = fila.querySelector('input').value.trim();
        if (n === materias[i]) return;
        var fallo = CamposMaterias.validar(n, materias, materias[i]);
        if (fallo) { error(fallo); return; }
        var nueva = materias.slice(); nueva[i] = n;
        guardar(nueva, { de: materias[i], a: n });
      };
      var q = fila.querySelector('[data-accion="quitar"]');
      if (q) q.onclick = function () {
        if (CamposMaterias.usos(lista, materias[i]).length) return;
        guardar(materias.filter(function (m, k) { return k !== i; }));
      };
    });
  }

  CamposListaDetalle.alAnadir({ id: 'materias', siempre: true, pintar: pintar });
})();
