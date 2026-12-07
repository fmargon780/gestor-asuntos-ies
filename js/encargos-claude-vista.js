/* ============================================================
   encargos-claude-vista.js — la ventana de un encargo de Claude y el bloque «Preparado por Claude» de Ajustes
   (fila 901, docs/901-ENCARGOS-DE-CLAUDE.md; los datos y lo que hace cada clase, en js/encargos-claude.js).

   La ventana es la de la guía propuesta (fila 899): arriba qué es y por qué (lo escribe Claude), en medio «Todo lo que cambia» (la misma pieza,
   `GuiaPropuestaCambios.pintar`) y abajo «Hacerlo» y «Descartarlo», cada uno con su confirmación dentro de la misma ventana (solo hay un cuadro a la vez).
   Una línea en rojo («Falta», «Ha cambiado») quiere decir que ya no casa con lo que hay: «Hacerlo» no deja.
   `EncargosDeClaudeVista.abrir(encargo)` devuelve 'hecho', 'descartado' o null (se cerró sin decidir). Estilos: css/guia-sin-hitos.css.

   El bloque de Ajustes (`#preparado-por-claude`, sobre la lista de tipos) sale solo si hay algo por decidir: una línea por cada guía propuesta
   (se abre su ventana de siempre, js/guia-propuesta.js) y por cada encargo. No sale nada en Inicio.
   ============================================================ */
var EncargosDeClaudeVista = (function () {

  var E = EncargosDeClaude;

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function $(id) { return document.getElementById(id); }

  function abrir(e) {
    return E.plan(e).then(function (p) { return abrirCon(e, p); });
  }

  function abrirCon(e, p) {
    var decision = null, cuadro = document.querySelector('#capa .cuadro');
    var esperar = U.preguntar('Encargo de Claude: ' + e.titulo,
      '<div class="gsh-cab"><h3 class="gsh-cab-titulo">' + esc(e.titulo) + '</h3>' +
        '<p class="nota gsh-cab-nota">' + (e.porque ? esc(e.porque) + ' ' : '') + 'Solo se hace lo que sale en la lista de abajo.</p>' +
        '<div class="gsh-cab-herr"><button type="button" class="boton" id="ec-cerrar">Cerrar</button></div></div>' +
      '<div class="gp-cambios"><h4 class="gp-cambios-titulo">Todo lo que cambia</h4><ul class="gp-extras" id="ec-extras"></ul></div>' +
      '<div class="gp-pie" id="ec-pie"></div>',
      'Cerrar', true);
    if (cuadro) cuadro.classList.add('cuadro-gsh');

    function cerrarCon(valor) { decision = valor; $('cuadro-aceptar').click(); }
    function pintarPie(confirmar, error) {
      var pie = $('ec-pie');
      if (!pie) return;
      if (!confirmar) {
        pie.innerHTML = (error ? '<p class="gp-error">' + esc(error) + '</p>' : '') +
          (p.faltas.length ? '<p class="gp-error">' + esc(E.NO_CASA) + '</p>' : '') +
          '<div class="gp-botones"><button type="button" class="boton boton-principal" id="ec-hacer"' + (p.faltas.length ? ' disabled' : '') + '>Hacerlo</button>' +
          '<button type="button" class="boton" id="ec-descartar">Descartarlo</button></div>';
        $('ec-hacer').onclick = function () { if (!p.faltas.length) pintarPie('hacer'); };
        $('ec-descartar').onclick = function () { pintarPie('descartar'); };
        return;
      }
      var hacer = confirmar === 'hacer';
      pie.innerHTML = '<p class="gp-pregunta">' + (hacer
        ? '¿Hacer esto ahora? Se hace lo que sale en «Todo lo que cambia», y nada más.'
        : '¿Descartar este encargo? No cambia nada y deja de salir.') + '</p>' +
        '<div class="gp-botones"><button type="button" class="boton boton-principal" id="ec-si">' + (hacer ? 'Sí, hacerlo' : 'Sí, descartarlo') + '</button>' +
        '<button type="button" class="boton" id="ec-no">No</button></div>';
      $('ec-no').onclick = function () { pintarPie(null); };
      $('ec-si').onclick = async function () {
        $('ec-si').disabled = true; $('ec-no').disabled = true;
        var r = hacer ? await E.hacer(e) : await E.descartar(e);
        if (!r.ok) { pintarPie(null, r.texto); return; }
        U.aviso(hacer ? 'Hecho: ' + e.titulo + '.' : 'Encargo descartado.', 'bueno');
        cerrarCon(hacer ? 'hecho' : 'descartado');
      };
    }

    $('ec-cerrar').onclick = function () { $('cuadro-cancelar').click(); };
    GuiaPropuestaCambios.pintar(p.lineas, $('ec-extras'), function () { /* las líneas de un encargo no marcan tareas */ });
    pintarPie(null);

    return esperar.then(function () {
      if (cuadro) cuadro.classList.remove('cuadro-gsh');
      return decision;
    });
  }

  /* ---------- el bloque de Ajustes ---------- */

  async function pintarAjustes() {
    var caja = $('preparado-por-claude');
    if (!caja) return;
    var guias = [], encargos = [];
    try {
      if (window.GuiaPropuesta) guias = await GuiaPropuesta.pendientes();
      encargos = await E.pendientes();
    } catch (x) { guias = []; encargos = []; }   /* sin esto, Ajustes sale como siempre */
    if (!guias.length && !encargos.length) { caja.classList.add('oculto'); caja.innerHTML = ''; return; }
    caja.classList.remove('oculto');
    caja.innerHTML = '<h4 class="preparado-titulo">Preparado por Claude</h4>' +
      '<p class="explica">Cambios que Claude ha dejado preparados. Ábrelos, mira todo lo que cambia y decide: no se hace nada sin que lo pulses.</p>' +
      '<ul class="preparado-lista"></ul>';
    var ul = caja.querySelector('ul');
    function linea(texto, boton, alPulsar) {
      var li = document.createElement('li');
      li.className = 'preparado-linea';
      li.innerHTML = '<span class="preparado-texto">' + esc(texto) + '</span> ';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'boton'; b.textContent = boton;
      b.onclick = alPulsar;
      li.appendChild(b);
      ul.appendChild(li);
    }
    function repintar() { if (App.pintarTiposAjustes) App.pintarTiposAjustes(); pintarAjustes(); }
    guias.forEach(function (p) {
      linea('Guía propuesta para ' + p.tipo, 'Verla', function () { GuiaPropuesta.abrir(p, repintar); });
    });
    encargos.forEach(function (e) {
      linea(e.titulo, 'Verlo', async function () {
        var r = await abrir(e);
        if (r) { repintar(); if (App.pintarAjustes && r === 'hecho') App.pintarAjustes(); }
      });
    });
  }

  return { abrir: abrir, pintarAjustes: pintarAjustes };
})();
window.EncargosDeClaudeVista = EncargosDeClaudeVista;
