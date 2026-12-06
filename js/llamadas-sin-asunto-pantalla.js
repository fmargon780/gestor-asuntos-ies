/* ============================================================
   llamadas-sin-asunto-pantalla.js — «Llamadas por clasificar» dentro de «Por clasificar» y la ventana «Llamadas sueltas»
   (6-dic-2026, fila 843, docs/843-LLAMADA-SIN-ASUNTO.md).

   «Ha llegado: … · N llamadas por clasificar» (js/inicio.js) abre «Por clasificar» solo con las llamadas; con «Ver todo» entero
   salen también. El bloque es plegable como el de los correos; cada llamada es una línea (la más reciente arriba) con «Llevar a
   un asunto», «Dejarla suelta» y «⋮» › «Corregir». Al final, «Llamadas sueltas (N)» abre una ventana ancha con todas las sueltas
   y un buscador (persona, teléfono y comentario). Una llamada no se borra nunca. Los directivos no ven nada de esto.
   ============================================================ */
var LlamadasSinAsuntoPantalla = (function () {

  var L = window.LlamadasSinAsunto;
  var plegado = false;        /* el bloque «Llamadas por clasificar» está plegado */
  var ventanaSueltas = null;  /* { capa, buscar, repintar } mientras «Llamadas sueltas» está abierta */

  function $(id) { return document.getElementById(id); }
  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  function consulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  /* ---------- una línea ---------- */

  function lineaHTML(e, conSuelta) {
    var l = e.llamada, rec = l.sentido === 'recibida', dis = consulta() ? ' disabled data-motivo-clave="consulta"' : '';
    return '<div class="ll-pc-linea" data-id="' + esc(e.id) + '">' +
      '<div class="ll-pc-texto"><small>' + esc(Llamadas.legible(e.cuando)) + '</small> · ' + (rec ? 'Llamada recibida de ' : 'Llamada a ') + '<strong>' + esc(l.con) + '</strong> · ' +
        (l.resultado === 'si' ? '<span class="ll-si">Hablado</span>' : '<span class="ll-no">No contesta</span>') +
        (l.comentario ? ' · <span class="ll-comentario">' + esc(l.comentario) + '</span>' : '') + ' · <small>' + esc(e.quien) + '</small>' +
        (l.corregida ? ' <span class="ll-corregida" title="Corregida el ' + esc(Llamadas.legible(l.corregida.cuando)) + ' por ' + esc(l.corregida.quien) + '">corregida</span>' : '') + '</div>' +
      '<div class="acciones ll-pc-acciones">' +
        '<button type="button" class="boton boton-principal ll-pc-llevar"' + dis + '>Llevar a un asunto</button>' +
        (conSuelta ? '<button type="button" class="boton ll-pc-suelta"' + dis + '>Dejarla suelta</button>' : '') +
        '<span class="registro-menu"><button type="button" class="registro-mas" aria-label="Más acciones de la llamada"' + dis + '>⋮</button>' +
        '<span class="registro-acciones oculto"><button type="button" class="boton ll-pc-corregir">Corregir</button></span></span>' +
      '</div></div>';
  }

  /* ---------- el bloque de «Por clasificar» ---------- */

  function pintar() {
    var zona = $('zona-llamadas');
    if (!zona) return;
    var lista = L.directivo() ? [] : L.porClasificar(), sueltas = L.directivo() ? [] : L.sueltas();
    var q = U.normalizar(($('buscar-abiertos') || {}).value || '');
    if (q) lista = lista.filter(function (e) { return U.normalizar(e.llamada.con + ' ' + e.llamada.comentario).indexOf(q) !== -1; });
    zona.classList.toggle('oculto', !lista.length && !sueltas.length);
    U.conservandoLoEscrito(zona, function () {
      zona.innerHTML = '';
      if (!lista.length && !sueltas.length) return;
      var cab = document.createElement('h3');
      cab.className = 'll-pc-titulo';
      cab.innerHTML = '<button type="button" class="boton" id="ll-pc-plegar" aria-expanded="' + (!plegado) + '">Llamadas por clasificar (' + lista.length + ')</button>';
      zona.appendChild(cab);
      var cuerpo = document.createElement('div');
      cuerpo.id = 'll-pc-cuerpo'; cuerpo.className = 'll-pc-cuerpo';
      cuerpo.hidden = plegado;
      cuerpo.innerHTML = (lista.length ? lista.map(function (e) { return lineaHTML(e, true); }).join('') : '<p class="suave">No hay llamadas por clasificar.</p>') +
        '<button type="button" class="enlace" id="ll-pc-sueltas">Llamadas sueltas (' + sueltas.length + ')</button>';
      zona.appendChild(cuerpo);
    });
    if (ventanaSueltas) ventanaSueltas.repintar();
  }

  /* ---------- «Llamadas sueltas» ---------- */

  function abrirSueltas() {
    if (ventanaSueltas) return;
    var capa = document.createElement('div');
    capa.className = 'capa ll-capa';
    capa.innerHTML = '<div class="cuadro ll-cuadro ll-ancha" role="dialog" aria-modal="true" aria-labelledby="ll-sueltas-titulo">' +
      '<h3 id="ll-sueltas-titulo">Llamadas sueltas</h3>' +
      '<input type="text" class="campo" id="ll-sueltas-buscar" placeholder="Buscar por persona, teléfono o comentario" aria-label="Buscar en las llamadas sueltas" autocomplete="off">' +
      '<div class="ll-cuerpo" id="ll-sueltas-lista"></div>' +
      '<div class="cuadro-botones"><button type="button" class="boton" id="ll-sueltas-cerrar">Cerrar</button></div></div>';
    document.body.appendChild(capa);
    var previo = document.activeElement;
    var caja = capa.querySelector('#ll-sueltas-lista'), buscar = capa.querySelector('#ll-sueltas-buscar');
    function repintar() {
      var q = U.normalizar(buscar.value), lista = L.sueltas().filter(function (e) {
        return !q || U.normalizar(e.llamada.con + ' ' + e.llamada.persona + ' ' + e.llamada.telefono + ' ' + e.llamada.comentario).indexOf(q) !== -1;
      });
      caja.innerHTML = lista.length ? lista.map(function (e) { return lineaHTML(e, false); }).join('') : '<p class="suave">' + (buscar.value ? 'No hay ninguna llamada suelta así.' : 'No hay llamadas sueltas.') + '</p>';
    }
    function cerrar() {
      document.removeEventListener('keydown', alTeclear, true);
      if (capa.parentNode) capa.parentNode.removeChild(capa);
      ventanaSueltas = null;
      try { if (previo && previo.focus && document.contains(previo)) previo.focus(); } catch (e) { /* sin foco que devolver */ }
    }
    function alTeclear(ev) {
      if (ev.key !== 'Escape' || document.querySelector('.ll-capa ~ .ll-capa')) return;
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      cerrar();
    }
    document.addEventListener('keydown', alTeclear, true);
    buscar.addEventListener('input', repintar);
    capa.addEventListener('click', function (ev) {
      if (ev.target === capa || ev.target.id === 'll-sueltas-cerrar') cerrar();
    });
    ventanaSueltas = { capa: capa, repintar: repintar };
    repintar();
    buscar.focus();
  }

  /* ---------- lo que se hace con una llamada ---------- */

  async function llevar(id) {
    var e = L.porId(id);
    if (!e) { U.aviso('Esa llamada ya no está.', 'ambar'); return; }
    try { await LlamadasSinAsuntoPersonas.cargar(); } catch (e0) { /* sin lista, sin asuntos por delante */ }
    var res = await LlamadasSinAsuntoVentana.abrir('llevar', { persona: LlamadasSinAsuntoPersonas.registroDe(e.tercero) });
    if (!res) return;
    if (res.nuevo) { await nuevoAsunto(e); return; }
    try {
      var r = await L.llevar(res.asunto, id, res.tarea);
      var f = res.asunto.ficha || {};
      U.aviso('Llamada llevada al asunto ' + (f.numero || res.asunto.nombre) + (r.marcada ? '. La tarea «' + res.tarea.g.texto + '» queda hecha.' : '.'), 'bueno');
    } catch (err) { U.fallo('No he podido llevar la llamada al asunto', err); }
    Llamadas.repintar(res.asunto);
  }

  /* «Nuevo asunto» con esa persona ya puesta como tercero (si la app la conoce); al crearlo, la llamada entra sola. */
  async function nuevoAsunto(e) {
    var tercero = null;
    if (e.tercero) {
      try {
        var fuente = await Datos.cargar(App.E.datos, e.tercero.categoria);
        tercero = fuente.lista.filter(function (p) { return p.nombre === e.tercero.nombre; })[0] || null;
      } catch (err) { tercero = null; }
    }
    App.nuevoAsuntoCon(tercero ? { tercero: tercero } : {});
    App.E.nuevo.llamadaSinAsunto = e.id;
  }

  if (window.Gestor && Gestor.alCrearAsunto) {
    Gestor.alCrearAsunto.push(async function (nombre) {
      var id = App.E.nuevo && App.E.nuevo.llamadaSinAsunto;
      if (!id || !L.porId(id)) return;
      try { await L.llevar({ nombre: nombre, ficha: ((App.E.registro && App.E.registro.asuntos) || {})[nombre] || {} }, id, null); }
      catch (err) { U.accesorio('Asunto creado, pero no he podido llevar la llamada', err); }
    });
  }

  async function dejarSuelta(id) {
    try {
      if (await L.dejarSuelta(id)) U.aviso('Llamada dejada suelta. Está en «Llamadas sueltas».', 'bueno');
    } catch (err) { U.fallo('No he podido dejar la llamada suelta', err); }
  }

  async function corregir(id) {
    var e = L.porId(id);
    if (!e) { U.aviso('Esa llamada ya no está.', 'ambar'); return; }
    var res = await LlamadasSinAsuntoVentana.abrir('corregir', { corregir: { llamada: e.llamada, cuando: e.cuando } });
    if (!res) return;
    try {
      var tercero = res.persona ? { nombre: res.persona.nombreLista, categoria: res.persona.categoria } : null;
      if (await L.corregir(id, res.r, tercero)) U.aviso('Llamada corregida: lo que había antes queda guardado.', 'bueno');
      else U.aviso('No has cambiado nada.', 'ambar');
    } catch (err) { U.fallo('No he podido corregir la llamada', err); }
  }

  /* Un solo oyente atiende los botones de las dos listas (se repintan con innerHTML). */
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target : null;
    if (!t) return;
    if (t.closest('#ll-pc-plegar')) { plegado = !plegado; pintar(); return; }
    if (t.closest('#ll-pc-sueltas')) { abrirSueltas(); return; }
    var linea = t.closest('.ll-pc-linea');
    if (!linea || t.closest('[disabled]')) return;
    var id = linea.dataset.id;
    if (t.closest('.ll-pc-llevar')) { ev.preventDefault(); llevar(id); }
    else if (t.closest('.ll-pc-suelta')) { ev.preventDefault(); dejarSuelta(id); }
    else if (t.closest('.ll-pc-corregir')) { ev.preventDefault(); corregir(id); }
  });

  L.alCambiar.push(function () {
    pintar();
    if (window.Inicio && Inicio.repintar) Inicio.repintar();
  });

  return { pintar: pintar };
})();
window.LlamadasSinAsuntoPantalla = LlamadasSinAsuntoPantalla;
