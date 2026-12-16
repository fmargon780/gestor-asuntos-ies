/* ============================================================
   peticiones-sin-asunto-ventana.js — la ventana «Petición de palabra» vista desde Inicio, sin asunto (fila 991,
   docs/991-PETICION-SIN-ASUNTO.md; la de la cabecera es js/peticion-ventana.js, fila 990).

   De arriba abajo: «¿De qué asunto es?» (casilla que se busca escribiendo entre los asuntos abiertos; con una persona elegida, primero
   sus asuntos abiertos sin escribir nada; vacía, «Ninguno todavía»), «¿Es de una tarea?» (solo con un asunto con tareas, js/peticion-tarea.js),
   «Quién vino» (casilla que se busca escribiendo entre todas las personas y empresas, una línea por persona, y «Otra persona» con su
   casilla; escribir en ella suelta a la persona elegida), «Día y hora» (el momento actual) y «Qué pidió». Ningún dato es obligatorio.
   `abrir(modo, o)`: modo 'apuntar' | 'corregir' (relleno y sin «¿De qué asunto es?») | 'llevar' (solo asunto y tarea, más «Nuevo asunto»).
   `o`: { corregir: { peticion, cuando }, persona (línea para ordenar los asuntos al llevar), guardar(res) (lo que escribe; si lanza AsuntoCerrado
   sale el aviso rojo y la ventana sigue abierta) }.
   Devuelve una promesa de { r: { persona, categoria, lista, fecha, hora, nota }, asunto: { nombre, ficha } | null, tarea: { h, g, delActual } | null,
   persona (la línea elegida) | null, nuevo? } o null si se cancela.
   ============================================================ */
var PeticionesSinAsuntoVentana = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function ahoraLocal() {
    var d = new Date();
    return (window.U && U.hoyIso ? U.hoyIso() : d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate())) + 'T' + dos(d.getHours()) + ':' + dos(d.getMinutes());
  }

  async function abrir(modo, o) {
    o = o || {};
    try { await PeticionesSinAsuntoPersonas.cargar(); } catch (e) { /* sin lista, queda «Otra persona» */ }
    var llevar = modo === 'llevar', corregir = modo === 'corregir', corr = corregir && o.corregir ? o.corregir.peticion : null;
    var E = { persona: llevar ? (o.persona || null) : null, asunto: null, resultados: [] };
    var otraInicial = '';
    if (corr) {
      E.persona = corr.categoria && corr.lista ? PeticionesSinAsuntoPersonas.registroDe({ nombre: corr.lista, categoria: corr.categoria }) : null;
      if (!E.persona) otraInicial = corr.persona || '';
    }

    return new Promise(function (resolver) {
      var previo = document.activeElement;
      var capa = document.createElement('div');
      capa.className = 'capa th-capa';
      capa.innerHTML = '<div class="cuadro th-cuadro" role="dialog" aria-modal="true" aria-labelledby="th-titulo">' +
        '<h3 id="th-titulo">' + (llevar ? 'Llevar a un asunto' : corregir ? 'Corregir petición de palabra' : 'Petición de palabra') + '</h3><div class="th-cuerpo">' +
        (corregir ? '' : '<div id="pa-asunto"><div class="ll-rotulo">¿De qué asunto es?</div>' +
          '<div class="ll-asunto-caja"><input type="text" class="campo" id="pa-asunto-q" autocomplete="off" placeholder="Ninguno todavía" aria-label="¿De qué asunto es?">' +
          '<button type="button" class="boton ll-asunto-x" id="pa-asunto-x" aria-label="Quitar el asunto" hidden>✕</button></div>' +
          '<div id="pa-asunto-lista" class="ll-tarea-lista" hidden></div></div>') +
        '<div id="th-tarea" hidden></div>' +
        (llevar ? '' : '<label class="th-rotulo" for="pa-buscar">Quién vino</label>' +
          '<input type="text" class="campo" id="pa-buscar" autocomplete="off" placeholder="Escribe un nombre" aria-label="Quién vino">' +
          '<div id="pa-personas"></div>' +
          '<input type="text" class="campo" id="th-otra" placeholder="Otra persona" autocomplete="off" aria-label="Otra persona">' +
          '<label class="th-rotulo" for="th-fecha">Día y hora</label><input type="datetime-local" class="campo" id="th-fecha">' +
          '<label class="th-rotulo" for="th-nota">Qué pidió</label><textarea class="campo" id="th-nota" rows="4" placeholder="Opcional"></textarea>') +
        '<p class="ll-falta" id="th-falta" role="alert" hidden></p></div><div class="cuadro-botones"><button type="button" class="boton" id="th-no">Cancelar</button>' +
        (llevar ? '<button type="button" class="boton" id="pa-nuevo">Nuevo asunto</button>' : '') +
        '<button type="button" class="boton boton-principal" id="th-ok">' + (llevar ? 'Llevar' : corregir ? 'Guardar' : 'Apuntar') + '</button></div></div>';
      document.body.appendChild(capa);
      function $(id) { return capa.querySelector('#' + id); }
      var tarea = window.PeticionTarea ? PeticionTarea.montar($('th-tarea'), []) : null;
      if (!llevar) {
        $('th-fecha').value = corr && corr.fecha ? corr.fecha + 'T' + (corr.hora || '00:00') : ahoraLocal();
        $('th-nota').value = corr ? corr.nota || '' : '';
        $('th-otra').value = otraInicial;
      }
      var cerrado = false;
      function cerrar(valor) {
        if (cerrado) return;
        cerrado = true;
        document.removeEventListener('keydown', alTeclear, true);
        if (capa.parentNode) capa.parentNode.removeChild(capa);
        try { if (previo && previo.focus && document.contains(previo)) previo.focus(); } catch (e) { /* sin foco que devolver */ }
        resolver(valor);
      }
      function alTeclear(ev) {
        if (ev.key !== 'Escape') return;
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        cerrar(null);
      }
      document.addEventListener('keydown', alTeclear, true);

      /* ---- «Quién vino» ---- */
      function pintarPersonas() {
        var caja = $('pa-personas');
        if (!caja) return;
        caja.innerHTML = E.resultados.map(function (p, i) {
          return '<div class="ll-per' + (E.persona === p ? ' el' : '') + '" data-per="' + i + '" role="button" tabindex="0" aria-pressed="' + (E.persona === p) + '"><span class="ll-q">' + esc(p.texto) + '</span></div>';
        }).join('') + (E.persona && E.resultados.indexOf(E.persona) === -1 ? '<div class="ll-per el" aria-pressed="true"><span class="ll-q">' + esc(E.persona.texto) + '</span></div>' : '');
      }
      if (!llevar) {
        $('pa-buscar').addEventListener('input', function () {
          E.resultados = PeticionesSinAsuntoPersonas.buscar(this.value);
          E.persona = null; pintarPersonas(); alCambiarPersona();
        });
        $('th-otra').addEventListener('input', function () { if (this.value && E.persona) { E.persona = null; pintarPersonas(); alCambiarPersona(); } });
        $('pa-personas').addEventListener('click', function (ev) {
          var f = ev.target.closest('[data-per]');
          if (!f) return;
          var p = E.resultados[+f.dataset.per];
          E.persona = E.persona === p ? null : p;
          if (E.persona) $('th-otra').value = '';
          pintarPersonas(); alCambiarPersona();
        });
        $('pa-personas').addEventListener('keydown', function (ev) {
          if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.dataset && ev.target.dataset.per !== undefined) { ev.preventDefault(); ev.target.click(); }
        });
        if (E.persona) { E.resultados = [E.persona]; $('pa-buscar').value = E.persona.nombre; pintarPersonas(); }
      }

      /* ---- «¿De qué asunto es?» ---- */
      var alCambiarPersona = function () { /* sin casilla de asunto (corregir) */ };
      if (!corregir) {
        var q = $('pa-asunto-q'), lista = $('pa-asunto-lista');
        var pintarLista = function () {
          var salen = PeticionesSinAsuntoPersonas.buscarAsuntos(E.asunto ? '' : q.value, E.persona);
          lista.innerHTML = salen.length ? salen.map(function (x) {
            return '<button type="button" class="ll-asunto-op" data-nombre="' + esc(x.nombre) + '">' + esc(x.nombre) + '</button>';
          }).join('') : '<span class="ll-sin-tareas">No hay ningún asunto abierto así.</span>';
          lista.hidden = false;
        };
        var quitar = function () {
          E.asunto = null; q.value = ''; $('pa-asunto-x').hidden = true;
          if (tarea) tarea.poner([]);
        };
        var elegir = async function (nombre) {
          var ficha = ((App.E.registro && App.E.registro.asuntos) || {})[nombre] || {};
          E.asunto = { nombre: nombre, ficha: ficha };
          q.value = nombre; lista.hidden = true; $('pa-asunto-x').hidden = false;
          var grupos = window.PeticionTarea ? await PeticionTarea.gruposDe(E.asunto) : [];
          if (!E.asunto || E.asunto.nombre !== nombre) return;   /* mientras tanto se ha cambiado */
          if (tarea) tarea.poner(grupos);
        };
        q.addEventListener('focus', pintarLista);
        q.addEventListener('click', pintarLista);
        q.addEventListener('input', function () { if (E.asunto) { var v = q.value; quitar(); q.value = v; } pintarLista(); });
        $('pa-asunto-x').addEventListener('click', function () { quitar(); q.focus(); });
        lista.addEventListener('click', function (ev) { var b = ev.target.closest('.ll-asunto-op'); if (b) elegir(b.dataset.nombre); });
        var fuera = function (ev) { return !ev.target.closest('.ll-asunto-caja') && !ev.target.closest('#pa-asunto-lista'); };
        capa.addEventListener('mousedown', function (ev) { if (fuera(ev) && !ev.target.closest('button')) lista.hidden = true; });
        capa.addEventListener('click', function (ev) { if (fuera(ev) && ev.target.closest('button')) lista.hidden = true; });
        alCambiarPersona = function () { if (!lista.hidden) pintarLista(); };
        if (llevar) q.focus();
      }

      /* ---- aceptar ---- */
      var guardando = false;
      function resultado() {
        var p = E.persona, otra = llevar ? '' : $('th-otra').value.trim(), momento = llevar ? '' : $('th-fecha').value || '';
        return { r: llevar ? null : { persona: p ? p.persona : otra, categoria: p ? p.categoria : '', lista: p ? p.nombreLista : '', fecha: momento.slice(0, 10), hora: momento.slice(11, 16), nota: $('th-nota').value.trim() },
          asunto: E.asunto, tarea: tarea ? tarea.elegida() : null, persona: p };
      }
      async function aceptar() {
        if (guardando) return;
        if (llevar && !E.asunto) { $('th-falta').textContent = 'Elige el asunto al que va la petición de palabra.'; $('th-falta').hidden = false; return; }
        var res = resultado();
        if (!o.guardar) { cerrar(res); return; }
        guardando = true; $('th-ok').disabled = true; $('th-falta').hidden = true;
        try { await o.guardar(res); cerrar(res); }
        catch (e) {
          if (e && e.name === 'AsuntoCerrado') U.aviso('Este asunto ya está cerrado. No he apuntado la petición.', 'malo');
          else U.fallo('No he podido apuntar la petición de palabra', e);
        } finally { guardando = false; if (!cerrado) $('th-ok').disabled = false; }
      }
      capa.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (!b || ev.target === capa) return;
        if (b.id === 'th-no') cerrar(null);
        else if (b.id === 'th-ok') aceptar();
        else if (b.id === 'pa-nuevo') cerrar({ nuevo: true, r: null, tarea: null, asunto: null, persona: E.persona });
      });
      var primero = $('pa-asunto-q') || $('pa-buscar') || $('th-no');
      primero.focus();
    });
  }

  return { abrir: abrir };
})();
window.PeticionesSinAsuntoVentana = PeticionesSinAsuntoVentana;
