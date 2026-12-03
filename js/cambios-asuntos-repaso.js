/* ============================================================
   cambios-asuntos-repaso.js — el repaso de los cambios hechos en los asuntos, dentro del editor de la guía
   (3-dic-2026, fila 824, docs/824-CAMBIOS-DE-LOS-ASUNTOS-A-REPASAR.md).

   Encima de la lista de tareas del editor (js/guia-sin-hitos.js), una línea «Cambios hechos en los asuntos (N)», solo si
   hay alguno. Al pulsarla, la parte de la derecha enseña los cambios, los iguales juntos y con los asuntos debajo
   (nombre, quién y el día, y un enlace que abre el asunto). Cada línea lleva «Pasar a la guía» y «Dejarlo en su asunto»:
   la línea sale de la lista y se decide al momento, pero solo vale al pulsar «Guardar» en el editor (con «Cancelar» no se
   toca nada). Lo escribe js/cambios-asuntos-pasar.js.
   ============================================================ */
var CambiosAsuntosRepaso = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function plural(n, uno, varios) { return n === 1 ? '1 ' + uno : n + ' ' + varios; }

  function textoDe(l) {
    var distintos = {};
    l.cambios.forEach(function (c) { distintos[c.asunto] = true; });
    var en = ' · en ' + plural(Object.keys(distintos).length, 'asunto', 'asuntos');
    if (l.clase === 'tarea-anadida') return 'Tarea añadida: ' + l.despues + en;
    if (l.clase === 'frase-cambiada') return 'Frase cambiada: «' + l.antes + '» → «' + l.despues + '»' + en;
    if (l.clase === 'tarea-borrada') return 'Tarea borrada: ' + l.antes + en;
    if (l.clase === 'dato-anadido') return 'Dato añadido: ' + l.despues + en;
    return 'Plantilla usada: ' + l.despues + en;
  }

  function diaLegible(iso) {
    var p = String(iso || '').split('-');
    return p.length === 3 ? Number(p[2]) + '-' + p[1] + '-' + p[0] : String(iso || '');
  }

  /* `ctx`: { tareas (la lista del editor, viva), nuevoId, elegirTarea(i), pintarTodo(), cerrarEditor() } */
  function crear(tipo, ctx) {
    var pendientes = [];   /* líneas aún sin decidir */
    var decididos = [];    /* { linea, eleccion } */
    var R = { mostrando: false };
    var cajaLinea = null, cajaDetalle = null;

    function pintarLinea() {
      if (!cajaLinea) return;
      cajaLinea.classList.toggle('oculto', !pendientes.length);
      cajaLinea.innerHTML = pendientes.length
        ? '<button type="button" class="gsh-cambios-boton' + (R.mostrando ? ' elegida' : '') + '" id="gsh-cambios-boton">Cambios hechos en los asuntos (' + pendientes.length + ')</button>' : '';
      var b = cajaLinea.querySelector('button');
      if (b) b.onclick = function () { R.mostrando = true; pintarLinea(); if (ctx.alEnseniar) ctx.alEnseniar(); };
    }

    function decidir(linea, eleccion) {
      pendientes = pendientes.filter(function (l) { return l !== linea; });
      decididos.push({ linea: linea, eleccion: eleccion });
      if (eleccion === 'pasar' && /^(tarea-anadida|frase-cambiada|tarea-borrada)$/.test(linea.clase)) {
        var i = CambiosAsuntosPasar.alGuia(linea, ctx.tareas, ctx.nuevoId);
        if (i !== -1) { R.mostrando = false; ctx.elegirTarea(i); pintarLinea(); return; }
      }
      pintarLinea();
      pintarDetalle();
    }

    function lineaHtml(l, n) {
      return '<div class="gsh-cambio" data-n="' + n + '"><div class="gsh-cambio-texto">' + esc(textoDe(l)) + '</div>' +
        '<ul class="gsh-cambio-asuntos">' + l.cambios.map(function (c) {
          return '<li><a href="#" class="gsh-cambio-abrir" data-asunto="' + esc(c.asunto) + '" title="Cierra la guía sin guardar y abre el asunto">' + esc(c.asunto) + '</a>' +
            ' <span class="suave">· ' + esc(c.quien || 'alguien') + ' · ' + esc(diaLegible(c.dia)) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="gsh-cambio-botones"><button type="button" class="boton boton-principal gsh-cambio-pasar">Pasar a la guía</button>' +
        '<button type="button" class="boton gsh-cambio-dejar">Dejarlo en su asunto</button></div></div>';
    }

    function pintarDetalle(caja) {
      if (caja) cajaDetalle = caja;
      if (!cajaDetalle) return;
      cajaDetalle.innerHTML = '<h4 class="gsh-der-titulo">Cambios hechos en los asuntos</h4>' +
        '<p class="nota">Lo que se cambió en un asunto se queda en ese asunto. Aquí decides si pasa también a la guía. Vale al pulsar «Guardar».</p>' +
        (pendientes.length ? pendientes.map(lineaHtml).join('') : '<p class="vacio">No queda ningún cambio por repasar.</p>');
      Array.prototype.forEach.call(cajaDetalle.querySelectorAll('.gsh-cambio'), function (el) {
        var linea = pendientes[Number(el.dataset.n)];
        el.querySelector('.gsh-cambio-pasar').onclick = function () { decidir(linea, 'pasar'); };
        el.querySelector('.gsh-cambio-dejar').onclick = function () { decidir(linea, 'dejar'); };
        Array.prototype.forEach.call(el.querySelectorAll('.gsh-cambio-abrir'), function (enlace) {
          enlace.onclick = function (ev) {
            ev.preventDefault();
            var a = (window.Gestor && Gestor.asuntos ? Gestor.asuntos() : []).filter(function (x) { return x.nombre === enlace.dataset.asunto; })[0];
            if (!a) { U.aviso('Ese asunto ya no está entre los abiertos.', 'ambar'); return; }
            ctx.cerrarEditor();
            setTimeout(function () { App.abrirFicha(a, 'abierto'); }, 50);
          };
        });
      });
    }

    /* Lee lo apuntado y pone la línea en `caja`. */
    R.cargar = async function (caja) {
      cajaLinea = caja;
      try { pendientes = await CambiosAsuntos.deTipo(tipo); } catch (e) { pendientes = []; }
      pintarLinea();
    };
    R.pintarDetalle = pintarDetalle;
    R.pintarLinea = pintarLinea;
    R.deja = function () { R.mostrando = false; pintarLinea(); };
    /* Al pulsar «Guardar»: lo decidido queda para aplicarlo tras guardar la guía; al cancelar, nada. */
    R.alTerminar = function (ok) { CambiosAsuntosPasar.dejarDecidido(tipo, ok ? decididos : []); };
    return R;
  }

  return { crear: crear, textoDe: textoDe };
})();
window.CambiosAsuntosRepaso = CambiosAsuntosRepaso;
