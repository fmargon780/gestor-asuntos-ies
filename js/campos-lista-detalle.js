/* ============================================================
   campos-lista-detalle.js — el panel de la derecha de Ajustes › El centro ›
   Campos: el detalle de un campo (fila 528, docs/528-LISTA-DE-CAMPOS.md; sacado
   de js/campos-lista-pantalla.js en la fila 838 para que el panel pueda ampliarse).

   Arriba, el detalle de siempre: de dónde sale, el «Qué es», el ejemplo, cómo se
   escribe en una plantilla, dónde se pide y dónde se usa, y «Quitar el campo».
   Debajo, los bloques que otras piezas añaden con `alAnadir`:

     CamposListaDetalle.alAnadir({ id, siempre, pintar(campo, caja, ctx) })

   `pintar` recibe una caja vacía en la que escribir; `campo` es null cuando no hay
   ninguno elegido (solo se llama entonces si el bloque lleva `siempre: true`).
   `ctx`: { lista(), persona(), ficheros(), recargar(), elegir(id) }. Los bloques de la
   fila 838 («Qué es», grupo y materia; «Materias de Del trámite») están en
   js/campos-lista-editar.js y js/campos-materias-panel.js.
   ============================================================ */
var CamposListaDetalle = (function () {

  var bloques = [];
  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function ejemploHtml(v) { return v ? esc(v) : '<span class="suave">sin dato</span>'; }
  function etiqueta(c) {
    var extra = c.origen === 'Manual' ? ' etq-manual' : (c.origen === 'Calculado' ? ' etq-calculado' : '');
    return '<span class="campos-etq' + extra + '">' + esc(c.origen) + '</span>';
  }

  function alAnadir(b) { if (b && b.id && !bloques.some(function (x) { return x.id === b.id; })) bloques.push(b); }

  function pintarBloques(caja, campo, ctx) {
    bloques.forEach(function (b) {
      if (!campo && !b.siempre) return;
      var c = document.createElement('div');
      c.className = 'campos-bloque';
      c.setAttribute('data-bloque', b.id);
      caja.appendChild(c);
      try { b.pintar(campo, c, ctx); } catch (e) { c.textContent = ''; U.accesorio('No he podido pintar una parte del detalle del campo', e); }
    });
  }

  async function quitar(campo, ctx) {
    if (!CamposLista.sePuedeQuitar(campo)) return;
    var ok = await U.preguntar('Quitar el campo', '<p>' + esc('¿Quitar el campo «' + campo.nombre + '»? No se usa en ningún sitio.') + '</p>', 'Quitar');
    if (!ok) return;
    try {
      if (campo.propioId) App.E.campos = await App.enFila('campos.json', function () { return Campos.guardarPropios(App.E.gestor, function (l) { return l.filter(function (x) { return x.id !== campo.propioId; }); }); });
      else App.E.campos = await App.enFila('campos.json', function () { return Campos.guardarCalculados(App.E.gestor, function (l) { return l.filter(function (x) { return x.id !== campo.calculadoId; }); }); });
      ctx.elegir('');
      U.aviso('Campo quitado.', 'bueno');
      await ctx.recargar();
    } catch (e) { U.aviso('No he podido quitarlo: ' + U.mensajeDeError(e), 'malo'); }
  }

  /* `ejemplos`: los ejemplos ya calculados de la lista (para no calcular dos veces). */
  async function pintar(caja, campo, ctx, ejemplos) {
    if (!campo) {
      caja.innerHTML = '<h3>Pulsa un campo de la lista</h3><p class="suave pequeno">Aquí verás de dónde sale, qué es, cuándo llegó el fichero y dónde se usa.</p>';
      pintarBloques(caja, null, ctx);
      return;
    }
    var persona = ctx.persona();
    var ej = (ejemplos && ejemplos[campo.id] !== undefined) ? ejemplos[campo.id] : await CamposListaDatos.ejemplo(campo, persona);
    var fecha = await CamposListaDatos.fechaDelFichero(campo, ctx.ficheros());
    var clases = campo.clases.length ? 'vale para ' + campo.clases.map(function (x) { return CamposLista.CLASES_PERSONA[x] || x; }).join(', ') : 'vale para todos';
    var h = '<h3>' + esc(campo.nombre) + '</h3><div>' + etiqueta(campo) + ' <span class="suave pequeno">Grupo ' + esc(campo.grupo) + (campo.materia ? ' · ' + esc(campo.materia) : '') + ' · ' + esc(clases) + '</span></div>' +
      '<p><strong class="pequeno">Qué es</strong><br>' + (campo.que ? '<span id="cl-que">' + esc(campo.que) + '</span>' : '<span class="suave" id="cl-que">Todavía no lo dice.</span>') + '</p>' +
      '<p class="campos-camino"><strong class="pequeno">De dónde sale</strong><br><span id="cl-camino">' + esc(CamposLista.camino(campo)) + '</span>' +
      (fecha ? '<br><span class="suave pequeno" id="cl-fecha">' + esc(fecha) + '</span>' : '') + '</p>' +
      '<p><strong class="pequeno">Ejemplo con ' + esc(persona ? persona.nombre : 'nadie') + '</strong><br>' + ejemploHtml(ej) + '</p>' +
      '<p><strong class="pequeno">Se escribe así en una plantilla</strong><br><code>' + esc(campo.marca) + '</code></p>';
    if (campo.propioId) {
      h += '<p class="pequeno">Clase de dato: ' + esc(CamposClases.nombreDe(campo.clase)) + (campo.clase === 'lista' ? ' · ' + esc((campo.opciones || []).join(', ')) : '') + '</p>' +
        '<div><strong class="pequeno">Dónde se pide</strong>' +
        (campo.dondeSePide.length ? '<ul class="campos-usos" id="cl-donde-pide">' + (campo.dondeDetalle || []).map(function (d) {
          var paso = d.donde === 'hito' && window.CamposDeHito ? CamposDeHito.pasosDeLaGuia(d.tipo).filter(function (x) { return x.id === d.hito; })[0] : null;
          return '<li>' + esc(CamposLista.textoDonde(d, paso && paso.titulo)) + '</li>';   /* fila 530: lo que hace cada tipo */
        }).join('') + '</ul>'
          : '<p class="suave pequeno" id="cl-donde-pide">Se pide al usarlo, en la tarea que lo necesite.</p>') +
        '<p class="suave pequeno">No se decide aquí: se decide en cada tipo de asunto.</p></div>';
    }
    h += '<div><strong class="pequeno">Se usa en</strong>' + (campo.usos.length ? '<ul class="campos-usos" id="cl-usos">' + campo.usos.map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>'
      : '<p class="suave pequeno" id="cl-usos">Todavía no se usa.</p>') + '</div>';
    if (campo.propioId || campo.calculadoId) {
      h += CamposLista.sePuedeQuitar(campo) ? '<div><button type="button" class="boton boton-peligro" id="cl-quitar">Quitar el campo</button></div>'
        : '<p class="suave pequeno" id="cl-no-quitar">' + (window.ListadoPagoProtege && ListadoPagoProtege.usaListado(campo.propioId) ? ListadoPagoProtege.MOTIVO + '.' : 'No se puede quitar mientras se use.') + '</p>';   /* fila 1033 */
    }
    caja.innerHTML = h;
    var q = caja.querySelector('#cl-quitar');
    if (q) q.onclick = function () { quitar(campo, ctx); };
    pintarBloques(caja, campo, ctx);
  }

  return { pintar: pintar, alAnadir: alAnadir };
})();
window.CamposListaDetalle = CamposListaDetalle;
