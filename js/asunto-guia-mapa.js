/* ============================================================
   asunto-guia-mapa.js — el mapa de la guía en el asunto de lista de tareas
   (fila 925, docs/925-EL-MAPA-DE-LA-GUIA.md; dibujo: js/guia-mapa-dibujo.js).

   Con «Guía» encendida (js/asunto-guia-encendida.js), a la derecha de la lista, en el sitio de los cinco bloques (que
   vuelven al apagarla), sale «Mapa de la guía de <TIPO>». Se vuelve a dibujar con cada repintado de la lista, o sea,
   con cada cambio de la guía. Pulsar una caja marca su tarea en la lista y la trae a la vista. Las tareas «solo aquí»
   no salen: el mapa es de la guía. Solo se mira: nada se guarda.
   ============================================================ */
var AsuntoGuiaMapa = (function () {

  var elegida = {};   /* clave del asunto -> id de la tarea de la guía marcada desde el mapa (vista, no se guarda) */

  function norm(t) { return U.normalizar(String(t == null ? '' : t)); }

  /* Los valores que puede tomar un dato, para dibujar sus columnas: los de lista del tipo y los tres fijos. */
  function valoresDelDato(tipo, campo) {
    var lista = [];
    try { if (window.TextoCondicional) lista = lista.concat(TextoCondicional.camposDeLista(tipo) || []); } catch (e) { /* sin ellos */ }
    if (window.SoloSi) {
      lista.push({ nombre: SoloSi.CAMPO_TERCERO, valores: SoloSi.clasesDelTipo(tipo) });
      lista.push({ nombre: SoloSi.CAMPO_VIA, valores: SoloSi.viasDeLoPide() });
      lista.push({ nombre: SoloSi.CAMPO_ENSENANZA, valores: SoloSi.ENSENANZAS.slice() });
    }
    try { if (window.ListaNuevoListas) lista = lista.concat(ListaNuevoListas.listaDeCampos(tipo) || []); } catch (e) { /* sin ellos */ }
    var c = lista.filter(function (x) { return norm(x.nombre) === norm(campo) && x.valores && x.valores.length; })[0];
    return c ? c.valores.slice() : [];
  }

  function quitar() {
    var der = document.getElementById('trabajo-der');
    if (!der) return;
    var m = document.getElementById('agi-mapa');
    if (m) m.remove();
    der.classList.remove('con-mapa');
  }

  function marcarEnLista(id) {
    var lista = document.getElementById('ficha-guia');
    if (!lista) return null;
    var destino = null;
    Array.prototype.forEach.call(lista.querySelectorAll('.ash-tarea'), function (el) {
      var f = el.querySelector('.agi-frase');
      var es = !!(f && f.dataset.guia === id);
      el.classList.toggle('agi-elegida', es);
      if (es) destino = el;
    });
    return destino;
  }

  /* `filas`: las filas de la lista tal como se pintan (js/asunto-guia-encendida.js `filas`). */
  function pintar(a, abierto, filas) {
    var GE = window.AsuntoGuiaEncendida;
    var der = document.getElementById('trabajo-der');
    if (!der) return;
    if (!GE || !window.GuiaMapaDibujo || !GE.encendida(a, abierto) || !filas) { quitar(); return; }
    var tipo = GE.tipoDe(a);
    var hechas = {};
    filas.forEach(function (g) { if (g.origenGuia && g.hecho) hechas[g.origenGuia] = true; });
    var tareas = AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipo));
    var existe = tareas.some(function (g) { return g.id === elegida[a.nombre]; });
    if (!existe) delete elegida[a.nombre];
    var m = document.getElementById('agi-mapa');
    if (!m) { m = document.createElement('div'); m.id = 'agi-mapa'; m.className = 'agi-mapa'; der.appendChild(m); }
    der.classList.add('con-mapa');
    m.innerHTML = GuiaMapaDibujo.cajaHTML(tareas, tipo, {
      valores: function (campo) { return valoresDelDato(tipo, campo); },
      asunto: { valores: window.SoloSi ? SoloSi.valoresDe(a) : null, hechas: hechas, elegida: elegida[a.nombre] || '' }
    });
    GuiaMapaDibujo.enganchar(m, function (id) {
      elegida[a.nombre] = id;
      Array.prototype.forEach.call(m.querySelectorAll('.gmd-caja'), function (c) { c.classList.toggle('sel', c.dataset.ir === id); });
      var el = marcarEnLista(id);
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    });
    if (elegida[a.nombre]) marcarEnLista(elegida[a.nombre]);
  }

  return { pintar: pintar, quitar: quitar };
})();
window.AsuntoGuiaMapa = AsuntoGuiaMapa;
