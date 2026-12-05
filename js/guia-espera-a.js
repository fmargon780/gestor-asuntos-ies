/* ============================================================
   guia-espera-a.js — «Después se espera a» en la guía de un tipo «sin hitos»
   (fila 785, docs/785-DESPUES-SE-ESPERA-A.md; tema 694).

   Una tarea de la guía puede decir a quién se espera cuando se hace: `esperaA` guarda el id de la lista de «A quién
   esperamos» (`EstadoHito.aQuienSePuedeEsperar`: «Familia», «Tercero», los responsables de Ajustes…). Vacío es «Nadie».
   Aquí solo está el desplegable del editor (js/guia-sin-hitos.js) y la marca de la lista; lo que hace el asunto con ello
   está en js/espera-despues.js. Lo viejo `esperaAlEnviar` (fila 723) se entiende como «Familia» en el editor.
   ============================================================ */
var GuiaEsperaA = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function opciones() {
    var d = window.Hitos && Hitos.ultimosLeidos ? Hitos.ultimosLeidos() : null;
    var aj = d ? d.ajustes : null;
    return window.EstadoHito ? EstadoHito.aQuienSePuedeEsperar(aj) : [{ id: 'tercero', nombre: 'Tercero' }, { id: 'tutor', nombre: 'Familia' }];
  }

  /* Lo que dice la tarea de la guía: el id de a quién se espera, o ''. */
  function valorDe(g) { return (g && (g.esperaA || (g.papel && g.esperaAlEnviar ? 'tutor' : ''))) || ''; }

  function nombreDe(id) {
    var r = opciones().filter(function (x) { return x.id === id; })[0];
    return r ? r.nombre : id;
  }

  function etiqueta(g) { var v = valorDe(g); return v ? '⏳ ' + nombreDe(v) : ''; }

  /* El desplegable con «Nadie», la lista y «+ Nuevo…» al final. */
  function selectorHTML(g) {
    var v = valorDe(g), lista = opciones();
    if (v && !lista.some(function (r) { return r.id === v; })) lista = lista.concat([{ id: v, nombre: v }]);
    return '<label class="etiqueta" for="gsh-d-espera">Después se espera a</label>' +
      '<select class="campo gsh-espera-a" id="gsh-d-espera"><option value="">Nadie</option>' +
      lista.map(function (r) { return '<option value="' + esc(r.id) + '"' + (r.id === v ? ' selected' : '') + '>' + esc(r.nombre) + '</option>'; }).join('') +
      (window.ListaNuevo ? ListaNuevo.opcionHTML('+ Nuevo…') : '') + '</select>';
  }

  /* Apunta en la tarea lo elegido. `alCambiar` repinta la lista. */
  function enganchar(sel, g, alCambiar) {
    if (!sel) return;
    sel.onchange = function () {
      delete g.esperaAlEnviar;
      if (sel.value) g.esperaA = sel.value; else delete g.esperaA;
      if (alCambiar) alCambiar();
    };
  }

  /* Al guardar: sin papel ni nada, la tarea no lleva el dato; un rótulo tampoco. */
  function limpiar(g) {
    if (g.rotulo || !g.esperaA) { delete g.esperaA; delete g.naceEsperando; }   /* fila 864: sin a quién, no nace esperando */
    if (g.rotulo) delete g.esperaAlEnviar;
  }

  return { valorDe: valorDe, etiqueta: etiqueta, selectorHTML: selectorHTML, enganchar: enganchar, limpiar: limpiar };
})();
window.GuiaEsperaA = GuiaEsperaA;
