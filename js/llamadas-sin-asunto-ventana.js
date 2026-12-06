/* ============================================================
   llamadas-sin-asunto-ventana.js — la ventana de la fila 639 vista desde Inicio, sin asunto (6-dic-2026, fila 843,
   docs/843-LLAMADA-SIN-ASUNTO.md). No es otra ventana: es `Llamadas.abrir` (js/llamadas-ventana.js) con el punto `montar`, que
   aquí la completa:
     - «Apuntar llamada» (desde Inicio): «Me han llamado» elegido; «Quién ha llamado» / «A quién» es una casilla que se busca
       escribiendo entre todas las personas y empresas de la app (js/llamadas-sin-asunto-personas.js); «¿De qué asunto es?»
       (se puede dejar vacío: «Ninguno todavía»), con los asuntos abiertos de la persona elegida primero; con un asunto con
       tareas sale «¿Es de una tarea?».
     - «Corregir llamada» de una por clasificar o suelta: lo mismo, relleno y sin «¿De qué asunto es?».
     - «Llevar a un asunto»: solo «¿De qué asunto es?», «¿Es de una tarea?» y «Llevar», más «Nuevo asunto».
   `abrir(modo, o)` → Promise de { r, tarea, asunto: { nombre, ficha } | null, persona (la línea elegida) | null, nuevo? } o null.
   ============================================================ */
var LlamadasSinAsuntoVentana = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }

  function montar(modo, o, estado, ctx) {
    var $ = ctx.$, S = ctx.S, personas = ctx.personas, hitos = ctx.hitos;
    var llevar = modo === 'llevar', corregir = modo === 'corregir';

    /* ---- «Quién ha llamado»: la casilla de búsqueda ---- */
    if (!llevar) {
      var buscador = document.createElement('input');
      buscador.type = 'text'; buscador.className = 'campo'; buscador.id = 'll-buscar'; buscador.autocomplete = 'off';
      buscador.placeholder = 'Escribe un nombre o un teléfono'; buscador.setAttribute('aria-label', 'Quién ha llamado');
      $('ll-rot-quien').insertAdjacentElement('afterend', buscador);
      buscador.addEventListener('input', function () {
        personas.splice.apply(personas, [0, personas.length].concat(LlamadasSinAsuntoPersonas.buscar(buscador.value)));
        S.persona = -1; estado.persona = null;
        ctx.pintar();
        if (estado.alCambiarPersona) estado.alCambiarPersona();
      });
    } else {
      ['ll-sentido', 'll-rot-quien', 'll-personas', 'll-otra', 'll-bloque-res'].forEach(function (id) { $(id).hidden = true; });
      Array.prototype.forEach.call(ctx.capa.querySelectorAll('.ll-rotulo, #ll-com, .ll-cuando'), function (e) { if (e.closest('#ll-bloque-tarea') || e.closest('#ll-bloque-asunto')) return; e.hidden = true; });
      $('ll-titulo').textContent = 'Llevar a un asunto';
      $('ll-ok').textContent = 'Llevar';
      var nuevo = document.createElement('button');
      nuevo.type = 'button'; nuevo.className = 'boton'; nuevo.id = 'll-nuevo'; nuevo.textContent = 'Nuevo asunto';
      $('ll-no').insertAdjacentElement('beforebegin', nuevo);
      nuevo.addEventListener('click', function () { ctx.cerrar({ nuevo: true, r: null, tarea: null, asunto: null, persona: estado.persona }); });
    }

    /* ---- «¿De qué asunto es?» ---- */
    if (!corregir) {
      var bloque = document.createElement('div');
      bloque.id = 'll-bloque-asunto';
      bloque.innerHTML = '<div class="ll-rotulo">¿De qué asunto es?</div>' +
        '<div class="ll-asunto-caja"><input type="text" class="campo" id="ll-asunto-q" autocomplete="off" placeholder="Ninguno todavía" aria-label="¿De qué asunto es?">' +
        '<button type="button" class="boton ll-asunto-x" id="ll-asunto-x" aria-label="Quitar el asunto" hidden>✕</button></div>' +
        '<div id="ll-asunto-lista" class="ll-tarea-lista" hidden></div>';
      $('ll-bloque-tarea').insertAdjacentElement('beforebegin', bloque);
      var q = $('ll-asunto-q'), lista = $('ll-asunto-lista');

      var pintarLista = function () {
        var salen = LlamadasSinAsuntoPersonas.buscarAsuntos(estado.asunto ? '' : q.value, estado.persona);
        lista.innerHTML = salen.length ? salen.map(function (x) {
          return '<button type="button" class="ll-asunto-op" data-nombre="' + esc(x.nombre) + '">' + esc(x.nombre) + '</button>';
        }).join('') : '<span class="ll-sin-tareas">No hay ningún asunto abierto así.</span>';
        lista.hidden = false;
      };
      var quitar = function () {
        estado.asunto = null; q.value = ''; $('ll-asunto-x').hidden = true;
        hitos.length = 0; S.sel = ''; S.hAb = ''; S.lista = false;
        $('ll-bloque-tarea').hidden = true; ctx.pintar();
      };
      var elegir = async function (nombre) {
        var ficha = ((App.E.registro && App.E.registro.asuntos) || {})[nombre] || {};
        estado.asunto = { nombre: nombre, ficha: ficha };
        q.value = nombre; lista.hidden = true; $('ll-asunto-x').hidden = false;
        var cuales = [];
        try { cuales = await Llamadas.hitosParaElegir(estado.asunto); } catch (e) { cuales = []; }
        if (!estado.asunto || estado.asunto.nombre !== nombre) return;   /* mientras tanto se ha cambiado */
        hitos.splice.apply(hitos, [0, hitos.length].concat(cuales));
        S.sel = ''; S.hAb = ''; S.lista = false;
        $('ll-bloque-tarea').hidden = !hitos.length; ctx.pintar();
      };
      q.addEventListener('focus', pintarLista);
      q.addEventListener('click', pintarLista);
      q.addEventListener('input', function () { if (estado.asunto) { var v = q.value; quitar(); q.value = v; } pintarLista(); });
      $('ll-asunto-x').addEventListener('click', function () { quitar(); q.focus(); });
      lista.addEventListener('click', function (ev) { var b = ev.target.closest('.ll-asunto-op'); if (b) elegir(b.dataset.nombre); });
      /* La lista se cierra al pulsar fuera. Al pulsar (no al soltar), porque al abrirse mueve lo de debajo; pero un botón (Llevar, Apuntar…)
         se espera a que se suelte, para que no se mueva de debajo del ratón. */
      var fuera = function (ev) { return !ev.target.closest('.ll-asunto-caja') && !ev.target.closest('#ll-asunto-lista'); };
      ctx.capa.addEventListener('mousedown', function (ev) { if (fuera(ev) && !ev.target.closest('button')) lista.hidden = true; });
      ctx.capa.addEventListener('click', function (ev) { if (fuera(ev) && ev.target.closest('button')) lista.hidden = true; });
      estado.alCambiarPersona = function () { if (!lista.hidden) pintarLista(); };
      if (llevar) q.focus();
    }

    /* La línea elegida (si la hay), para guardar a quién se llamó y para ordenar los asuntos. */
    ctx.capa.addEventListener('click', function (ev) {
      if (!ev.target.closest('[data-per]')) return;
      estado.persona = S.persona > -1 ? personas[S.persona] || null : null;
      if (estado.alCambiarPersona) estado.alCambiarPersona();
    });
  }

  /* modo: 'apuntar' | 'corregir' | 'llevar'. `o`: { corregir: { llamada, cuando } } o { persona } (para «Llevar»). */
  async function abrir(modo, o) {
    o = o || {};
    try { await LlamadasSinAsuntoPersonas.cargar(); } catch (e) { /* sin lista, queda «Otra persona o número» */ }
    var estado = { persona: modo === 'llevar' ? (o.persona || null) : null, asunto: null, alCambiarPersona: null };
    var opciones = { sinAsunto: true, llevar: modo === 'llevar', corregir: o.corregir || null, montar: function (ctx) { montar(modo, o, estado, ctx); },
      resultado: function () { return { asunto: estado.asunto, persona: estado.persona }; } };
    return Llamadas.abrir(null, opciones);
  }

  return { abrir: abrir };
})();
window.LlamadasSinAsuntoVentana = LlamadasSinAsuntoVentana;
