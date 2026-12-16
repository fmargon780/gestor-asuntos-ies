/* ============================================================
   peticion-tarea.js — «¿Es de una tarea?» de la ventana «Petición de palabra» (fila 990, docs/990-PETICION-DESDE-LA-CABECERA.md; tema 989).

   Un botón que despliega la lista: «Ninguna» y los hitos del asunto en negrita sin sus tareas; al pulsar un hito salen sus tareas
   (como en la ventana de la llamada desde la cabecera, js/llamadas-ventana.js). En un asunto de lista de tareas (hito oculto) salen
   las tareas directamente. Vale cualquier tarea, hecha o no. Usa las clases `ll-*` de css/llamadas.css.

   `PeticionTarea.gruposDe(a)` → Promise de [{ h, actual, tareas }] (vacío si el asunto no tiene tareas; nunca falla).
   `PeticionTarea.montar(caja, grupos)` → { poner(grupos), elegida() → { h, g, delActual } | null }.
   ============================================================ */
var PeticionTarea = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }

  /* Los hitos con tareas, el actual el primero. Sin tareas en ninguno, la pregunta no sale. */
  async function gruposDe(a) {
    try { return window.Llamadas && Llamadas.hitosParaElegir && a ? await Llamadas.hitosParaElegir(a) : []; }
    catch (e) { return []; }
  }

  function montar(caja, grupos0) {
    var grupos = [], S = { abierta: false, hAb: '', sel: '' };

    function esLista() { return grupos.length === 1 && !!grupos[0].h.listaDeTareas; }   /* asunto de lista de tareas: sin nivel de hitos */
    function buscar(sel) {
      var v = String(sel || '').split('|'), x = grupos.filter(function (k) { return k.h.id === v[0]; })[0];
      var g = x && x.tareas.filter(function (t) { return t.id === v[1]; })[0];
      return g ? { h: x.h, g: g, delActual: x.actual } : null;
    }
    function textoBoton() {
      var e = buscar(S.sel);
      if (!e) return 'Ninguna';
      return esLista() ? e.g.texto : (e.h.titulo || 'Hito') + ' › ' + e.g.texto;
    }
    function tareaHTML(x, g) {
      var sel = x.h.id + '|' + g.id;
      return '<button type="button" class="ll-ta' + (S.sel === sel ? ' el' : '') + '" data-sel="' + esc(sel) + '"' + (esLista() ? ' style="padding-left:10px"' : '') + '>' +
        esc(g.texto) + (g.hecho ? ' (hecha)' : '') + '</button>';
    }
    function pintar() {
      caja.hidden = !grupos.length;
      if (!grupos.length) return;
      var op = '<button type="button" data-sel=""' + (S.sel === '' ? ' class="el"' : '') + '>Ninguna</button>';
      grupos.forEach(function (x) {
        if (esLista()) { op += x.tareas.map(function (g) { return tareaHTML(x, g); }).join(''); return; }
        op += '<button type="button" class="ll-hito" data-hab="' + esc(x.h.id) + '">' + (S.hAb === x.h.id ? '▾ ' : '▸ ') + esc(x.h.titulo || 'Hito') + (x.actual ? ' (el actual)' : '') + '</button>';
        if (S.hAb === x.h.id && !x.tareas.length) op += '<span class="ll-sin-tareas">Este hito no tiene tareas.</span>';
        if (S.hAb === x.h.id) op += x.tareas.map(function (g) { return tareaHTML(x, g); }).join('');
      });
      caja.innerHTML = '<div class="ll-rotulo">¿Es de una tarea?</div>' +
        '<button type="button" class="boton ll-tarea" id="pt-tarea" aria-label="¿Es de una tarea?" aria-expanded="' + (S.abierta ? 'true' : 'false') + '">' +
        '<span>' + esc(textoBoton()) + '</span><span>' + (S.abierta ? '▴' : '▾') + '</span></button>' +
        '<div class="ll-tarea-lista" id="pt-lista"' + (S.abierta ? '' : ' hidden') + '>' + op + '</div>';
    }
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b || !caja.contains(b)) return;
      ev.stopPropagation();
      if (b.id === 'pt-tarea') { S.abierta = !S.abierta; pintar(); return; }
      if (b.dataset.hab !== undefined) { S.hAb = S.hAb === b.dataset.hab ? '' : b.dataset.hab; pintar(); return; }
      if (b.dataset.sel !== undefined) {
        S.sel = b.dataset.sel; S.abierta = false; pintar();
        var t = caja.querySelector('#pt-tarea'); if (t) t.focus();
      }
    });

    function poner(g) {
      grupos = g || [];
      if (S.sel && !buscar(S.sel)) S.sel = '';
      if (esLista()) S.hAb = grupos[0].h.id;
      pintar();
    }
    poner(grupos0);
    return { poner: poner, elegida: function () { return buscar(S.sel); } };
  }

  return { gruposDe: gruposDe, montar: montar };
})();
window.PeticionTarea = PeticionTarea;
