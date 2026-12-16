/* ============================================================
   alta-solicitante-cuadro.js — lo que lleva de más la ventana de un solicitante (fila 868,
   docs/868-ALTA-SOLICITANTE-SEGURA.md): «Plaza para el curso», «Curso solicitado» (una lista), la fecha con
   calendario y el curso que toca por edad, el DNI o NIE con su letra, y el aviso de Nº de identificación escolar
   o documento que ya tiene otra persona.

   Se engancha a `App.cuadroDeTercero` (js/tercero-cuadro.js) por `App.GANCHOS_TERCERO.ALUMNADO`: lo usan tanto
   «Dar de alta un solicitante» como «Cambiar los datos». «Curso de alta» ya no se pinta: lo pone la app.
   ============================================================ */
(function () {
  var R = window.AltaSolicitante;
  var CAMPO = { doc: 'Documento de identidad', id: 'Nº Id. Escolar', nac: 'Fecha de nacimiento',
                plaza: 'Plaza para el curso', curso: 'Curso solicitado', alta: 'Curso de alta' };

  function esp(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function entrada(c, valores, tipo) {
    return '<label class="etiqueta">' + U.escapar(c) + '</label><input class="campo alta-campo" ' + (tipo ? 'type="' + tipo + '" ' : '') +
      'data-campo="' + U.escapar(c) + '" value="' + U.escapar(tipo === 'date' ? R.aIso(valores[c]) : (valores[c] || '')) + '">';
  }

  App.GANCHOS_TERCERO = App.GANCHOS_TERCERO || {};
  App.GANCHOS_TERCERO.ALUMNADO = {
    /* Antes de pintar: el alumnado (para los repetidos y la lista de cursos). Si no se puede leer, las listas de fábrica. */
    preparar: async function () {
      var lista = [];
      try { lista = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || []; } catch (e) { lista = []; }
      return { lista: lista, cursos: R.listaDeCursos(lista), plazas: R.plazas() };
    },

    /* El código de una casilla, o null para que se pinte la de siempre. */
    html: function (c, valores, opciones, prep) {
      if (c === CAMPO.alta) return '';
      if (c === CAMPO.doc) return entrada(c, valores) + '<div id="alta-aviso-doc"></div><div id="alta-repe-doc"></div>';
      if (c === CAMPO.id) return entrada(c, valores) + '<div id="alta-repe-id"></div>';
      if (c === CAMPO.nac) return entrada(c, valores, 'date') + '<div id="alta-aviso-edad"></div>';
      if (c === CAMPO.plaza) {
        var marcada = valores[c] || prep.plazas.marcada;
        var propios = prep.plazas.opciones.map(function (o) { return o.valor; });
        var ant = prep.plazas.anteriores.slice(), elegido = '';
        if (/^\d{2}-\d{2}$/.test(marcada) && propios.indexOf(marcada) === -1) {
          elegido = marcada;
          if (!ant.some(function (o) { return o.valor === elegido; })) ant.push({ valor: elegido, texto: R.textoDeCurso(elegido) });
        }
        return '<label class="etiqueta">Plaza para el curso</label><div id="alta-plaza">' + prep.plazas.opciones.map(function (o, i) {
          return '<label style="margin-right:16px"><input type="radio" name="alta-plaza" id="alta-plaza-' + i + '" value="' + U.escapar(o.valor) + '"' +
            (o.valor === marcada ? ' checked' : '') + '> ' + U.escapar(o.texto) + '</label>';
        }).join('') + '<span style="white-space:nowrap"><label><input type="radio" name="alta-plaza" id="alta-plaza-anterior" value="anterior"' + (elegido ? ' checked' : '') + '> Un curso anterior</label> ' +
          '<select class="campo" id="alta-plaza-anterior-curso" style="width:auto" aria-label="Curso anterior"><option value="">(elegir curso)</option>' +
          ant.map(function (o) { return '<option value="' + U.escapar(o.valor) + '"' + (o.valor === elegido ? ' selected' : '') + '>' + U.escapar(o.texto) + '</option>'; }).join('') +
          '</select></span></div>';
      }
      if (c === CAMPO.curso) {
        var actual = String(valores[c] || '').trim();
        var cursos = prep.cursos.slice();
        var raro = actual && cursos.indexOf(actual) === -1;
        return '<label class="etiqueta" for="alta-curso-solicitado">Curso solicitado</label><select class="campo" id="alta-curso-solicitado">' +
          '<option value="">(sin elegir)</option>' +
          cursos.map(function (x) { return '<option value="' + U.escapar(x) + '"' + (x === actual ? ' selected' : '') + '>' + U.escapar(x) + '</option>'; }).join('') +
          (raro ? '<option value="' + U.escapar(actual) + '" selected>' + U.escapar(actual) + ' (escrito a mano)</option>' : '') + '</select>';
      }
      return null;
    },

    /* Con la ventana ya abierta: los avisos y el freno de «Guardar». Devuelve { cerrar, leer, elegida }. */
    abrir: function (valores, opciones, prep) {
      var g = { elegida: null };
      var aceptar = document.getElementById('cuadro-aceptar');
      var campo = function (c) { return document.querySelector('.alta-campo[data-campo="' + c + '"]'); };
      var docE = campo(CAMPO.doc), idE = campo(CAMPO.id), nacE = campo(CAMPO.nac), cursoE = document.getElementById('alta-curso-solicitado');
      var plazaE = document.getElementById('alta-plaza');
      var bloqueos = [];

      var anteriorE = document.getElementById('alta-plaza-anterior-curso');
      /* Con «Un curso anterior» marcado vale el curso de su lista ('' si no ha elegido ninguno). */
      function plazaElegida() { var r = plazaE.querySelector('input:checked'); return r ? (r.value === 'anterior' ? anteriorE.value : r.value) : ''; }
      function anteriorSinCurso() { var r = plazaE.querySelector('input:checked'); return !!r && r.value === 'anterior' && !anteriorE.value; }

      function aviso(id, clase, texto) {
        var e = document.getElementById(id);
        if (!e) return;
        e.className = texto ? (clase === 'gris' ? 'suave' : 'aviso aviso-' + clase) : '';
        e.style.cssText = clase === 'gris' ? 'margin:-4px 0 8px' : '';
        e.textContent = texto || '';
      }

      function repetido(sitio, hallado) {
        var e = document.getElementById(sitio);
        var clave = hallado ? hallado.por + '|' + hallado.persona.nombre : '';
        if (e.dataset.clave === clave) { if (clave) bloqueos.push(e.firstChild.textContent.trim().replace(/\.$/, '')); return; }   /* sin cambios, no se repinta */
        e.dataset.clave = clave;
        e.innerHTML = '';
        e.className = '';
        if (!hallado) return;
        var p = hallado.persona;
        e.className = 'aviso aviso-rojo';
        e.appendChild(document.createTextNode((hallado.por === 'id' ? 'Ese Nº de identificación escolar' : 'Ese documento') + ' ya es de ' +
          p.nombre + ' (' + R.dePersona(p) + '). '));
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'boton boton-esa-persona'; b.textContent = 'Es esa persona: elegirla';
        b.onclick = function () { g.elegida = p; document.getElementById('cuadro-cancelar').click(); };
        e.appendChild(b);
        bloqueos.push(e.firstChild.textContent.trim().replace(/\.$/, ''));
      }

      function revisar() {
        bloqueos = [];
        var d = R.comprobarDocumento(docE.value);
        aviso('alta-aviso-doc', d === 'letra' ? 'rojo' : 'ambar',
          d === 'letra' ? 'La letra no corresponde a este número.' :
          d === 'forma' ? 'No parece un DNI ni un NIE; si es un pasaporte u otro documento, puedes guardarlo.' : '');
        if (d === 'letra') bloqueos.push('La letra del documento no corresponde a este número');
        var propio = (opciones && opciones.propio) || '';   /* quien se está cambiando no cuenta como repetido */
        var repId = R.buscarRepetido(prep.lista, idE.value, '', propio);
        var repDoc = R.buscarRepetido(prep.lista, '', docE.value, propio);
        repetido('alta-repe-id', repId);
        repetido('alta-repe-doc', repDoc);

        var plaza = plazaElegida(), iso = nacE.value;
        var porEdad = iso && plaza ? R.cursoPorEdad(iso, plaza) : null;
        if (!porEdad) aviso('alta-aviso-edad', 'gris', '');
        else if (cursoE.value && !R.coincideConLaEdad(cursoE.value, porEdad)) {
          aviso('alta-aviso-edad', 'ambar', porEdad.texto + ' No es el que le toca por edad: puede ser que repita o que adelante.');
        } else aviso('alta-aviso-edad', 'gris', porEdad.texto);

        if (anteriorSinCurso()) bloqueos.push('Elige el curso anterior en la lista');
        else if (!plaza) bloqueos.push('Elige para qué curso pide plaza');
      }

      function frenar(ev) {
        revisar();
        if (!bloqueos.length) return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        U.aviso(bloqueos[0].replace(/\.$/, ''), 'malo');
      }

      /* Solo «input»: un «change» al salir de la casilla (al pulsar el botón del aviso) repintaría el aviso y se llevaría el botón antes del clic. */
      [docE, idE, nacE].forEach(function (e) { e.addEventListener('input', revisar); });
      cursoE.addEventListener('change', revisar);
      anteriorE.addEventListener('change', function () { document.getElementById('alta-plaza-anterior').checked = true; });
      plazaE.addEventListener('change', revisar);
      aceptar.addEventListener('click', frenar, true);
      revisar();

      g.cerrar = function () { aceptar.removeEventListener('click', frenar, true); };
      /* Lo que se guarda de más: la plaza, el curso solicitado, la fecha (como la escribe Séneca, dd/mm/aaaa) y el «Curso de alta» que ya tenía. */
      g.leer = function (puestos) {
        puestos[CAMPO.plaza] = plazaElegida();
        puestos[CAMPO.curso] = cursoE.value;
        puestos[CAMPO.alta] = String(valores[CAMPO.alta] || '').trim();
        var original = String(valores[CAMPO.nac] || '').trim();
        puestos[CAMPO.nac] = nacE.value && nacE.value !== R.aIso(original) ? esp(nacE.value) : (nacE.value ? original : '');
      };
      return g;
    }
  };
})();
