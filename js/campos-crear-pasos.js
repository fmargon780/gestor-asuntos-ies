/* ============================================================
   campos-crear-pasos.js — los pasos de crear un campo nuevo (fila 838,
   docs/838-VENTANA-DE-ELEGIR-CAMPO.md). Los usan la ventana de elegir un campo
   (el nombre llega escrito en el buscador) y «+ Campo manual nuevo» de Ajustes
   › El centro › Campos (el nombre se pide primero): los mismos pasos en los dos.

   1. Si el nombre es una sola palabra genérica (Importe, Fecha, Nombre…), sale
      «“<nombre>” de qué» y no se sigue mientras siga siendo una sola palabra.
   2. Si hay campos parecidos (`CamposParecidos.parecidos`), sale «¿Es alguno de
      estos?» con ellos para pulsarlos y elegirlos, y «No, es otro: crear…».
   3. El formulario del campo nuevo (`CamposManualNuevo`).

   CamposCrearPasos.pintar(caja, { nombre, lista(), materias(), textoCrear,
     alElegir(campo), alCrear(propio), alCancelar() })
   ============================================================ */
var CamposCrearPasos = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function filaParecido(c) {
    return '<button type="button" class="campos-fila-campo" data-id="' + esc(c.id) + '"><span class="campos-fila-nombre">' + esc(c.nombre) +
      (c.que ? '<span class="campos-fila-que suave pequeno">' + esc(c.que) + '</span>' : '') + '</span>' +
      '<span class="campos-fila-ej suave pequeno"></span>' +
      '<span class="campos-etq' + (c.origen === 'Manual' ? ' etq-manual' : c.origen === 'Calculado' ? ' etq-calculado' : '') + '">' + esc(CamposLista.rutaCorta(c) || c.origen) + '</span></button>';
  }

  function pintar(caja, ctx) {
    function lista() { return ctx.lista ? ctx.lista() : []; }
    function $(id) { return caja.querySelector('#' + id); }
    function error(t) { var e = $('ccp-error'); if (e) { e.textContent = t || ''; e.classList.toggle('oculto', !t); } }
    function cancelar() { caja.innerHTML = ''; if (ctx.alCancelar) ctx.alCancelar(); }

    /* Paso 0 (solo sin buscador): pedir el nombre. */
    function pedirNombre() {
      caja.innerHTML = '<div class="campo-manual-nuevo campos-crear-paso"><h3 class="campo-manual-titulo">Campo nuevo</h3>' +
        '<label class="etiqueta" for="ccp-nombre">Nombre del campo</label><input id="ccp-nombre" class="campo" autocomplete="off">' +
        '<p class="suave pequeno">Antes de crearlo te enseño si ya hay uno parecido.</p>' +
        '<div id="ccp-error" class="aviso-ambar oculto" role="alert"></div>' +
        '<div class="fila-botones"><button type="button" class="boton principal" id="ccp-seguir">Seguir</button><button type="button" class="boton" id="ccp-volver">Cancelar</button></div></div>';
      $('ccp-volver').onclick = cancelar;
      $('ccp-seguir').onclick = function () {
        var n = $('ccp-nombre').value.trim();
        var fallo = CamposManualNuevo.validar(n, lista());
        if (fallo) { error(fallo); return; }
        paso1(n);
      };
      $('ccp-nombre').onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('ccp-seguir').click(); } };
      $('ccp-nombre').focus();
    }

    /* Paso 1: una sola palabra genérica pide de qué es. */
    function paso1(nombre) {
      if (!CamposParecidos.esGenerica(nombre)) { paso2(nombre); return; }
      caja.innerHTML = '<div class="campos-crear-paso"><h3>«' + esc(nombre) + '» de qué</h3>' +
        '<p class="suave pequeno">Un nombre de una sola palabra sirve para muchas cosas. Di de qué es: «' + esc(nombre) + ' de …».</p>' +
        '<div class="fila-botones"><input id="ccp-nombre" class="campo" autocomplete="off" value="' + esc(nombre) + ' de "><button type="button" class="boton principal" id="ccp-seguir">Seguir</button></div>' +
        '<div id="ccp-error" class="aviso-ambar oculto" role="alert"></div>' +
        '<div class="fila-botones"><button type="button" class="boton" id="ccp-volver">← Volver</button></div></div>';
      $('ccp-volver').onclick = cancelar;
      $('ccp-seguir').onclick = function () {
        var v = $('ccp-nombre').value.trim().replace(/\s+de$/i, '').trim();
        if (v.split(/\s+/).length < 2 || CamposParecidos.esGenerica(v)) { error('Añade de qué es: una sola palabra no basta.'); return; }
        paso2(v);
      };
      $('ccp-nombre').onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('ccp-seguir').click(); } };
      var i = $('ccp-nombre'); i.focus(); i.setSelectionRange(i.value.length, i.value.length);
    }

    /* Paso 2: campos parecidos. */
    function paso2(nombre) {
      var parecidos = CamposParecidos.existe(nombre, lista()) ? [] : CamposParecidos.parecidos(nombre, lista());
      if (!parecidos.length) { paso3(nombre); return; }
      caja.innerHTML = '<div class="campos-crear-paso"><h3>¿Es alguno de estos?</h3>' +
        '<p class="suave pequeno">Ya existen campos parecidos a «' + esc(nombre) + '». Si es uno de ellos, púlsalo.</p>' +
        '<div class="campos-parecidos" id="ccp-parecidos">' + parecidos.map(filaParecido).join('') + '</div>' +
        '<div class="fila-botones"><button type="button" class="boton" id="ccp-volver">← Volver</button>' +
        '<button type="button" class="boton principal" id="ccp-otro">No, es otro: crear «' + esc(nombre) + '»</button></div></div>';
      $('ccp-volver').onclick = cancelar;
      $('ccp-otro').onclick = function () { paso3(nombre); };
      Array.prototype.forEach.call(caja.querySelectorAll('[data-id]'), function (b) {
        b.onclick = function () {
          var c = parecidos.filter(function (x) { return x.id === b.getAttribute('data-id'); })[0];
          if (c && ctx.alElegir) ctx.alElegir(c);
        };
      });
    }

    /* Paso 3: el formulario. */
    function paso3(nombre) {
      CamposManualNuevo.pintar(caja, { nombre: nombre, textoCrear: ctx.textoCrear, existentes: lista, materias: ctx.materias, alCrear: ctx.alCrear, alCancelar: ctx.alCancelar });
    }

    if (ctx.nombre) paso1(ctx.nombre); else pedirNombre();
  }

  return { pintar: pintar };
})();
window.CamposCrearPasos = CamposCrearPasos;
