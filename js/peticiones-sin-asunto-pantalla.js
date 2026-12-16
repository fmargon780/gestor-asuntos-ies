/* ============================================================
   peticiones-sin-asunto-pantalla.js — «Peticiones de palabra por clasificar» dentro de «Por clasificar» y la ventana «Peticiones de palabra
   sueltas» (fila 991, docs/991-PETICION-SIN-ASUNTO.md; como js/llamadas-sin-asunto-pantalla.js, con su propio bloque debajo del de las llamadas).

   «Ha llegado: … · N peticiones de palabra por clasificar» (js/inicio.js) abre «Por clasificar» solo con ellas; con «Ver todo» salen también.
   El bloque es plegable; cada petición es una línea (la más reciente arriba: día y hora, quién vino, lo pedido y quién la apuntó) con «Llevar a un
   asunto», «Dejarla suelta» y «⋮» › «Corregir». Al final, «Peticiones de palabra sueltas (N)» abre una ventana ancha con todas las sueltas y un buscador
   (quién vino y lo que pidió). Una petición no se borra nunca. Los directivos no ven nada de esto.
   ============================================================ */
var PeticionesSinAsuntoPantalla = (function () {

  var P = window.PeticionesSinAsunto;
  var plegado = false;        /* el bloque «Peticiones de palabra por clasificar» está plegado */
  var ventanaSueltas = null;  /* { capa, repintar } mientras «Peticiones de palabra sueltas» está abierta */

  function $(id) { return document.getElementById(id); }
  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  function consulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function busca(e) { return U.normalizar(e.peticion.persona + ' ' + e.peticion.nota); }

  /* ---------- una línea ---------- */

  function lineaHTML(e, conSuelta) {
    var p = e.peticion, dis = consulta() ? ' disabled data-motivo-clave="consulta"' : '';
    return '<div class="pc-linea" data-id="' + esc(e.id) + '">' +
      '<div class="pc-texto"><small>' + esc(Llamadas.legible(e.cuando)) + '</small> · Petición de <strong>' + esc(p.persona || 'palabra') + '</strong>' +
        (p.nota ? ' · <span class="ll-comentario">' + esc(p.nota) + '</span>' : '') + ' · <small>' + esc(e.quien) + '</small>' +
        (e.correcciones.length ? ' <span class="ll-corregida" title="Corregida el ' + esc(Llamadas.legible(e.correcciones[e.correcciones.length - 1].cuando)) + ' por ' + esc(e.correcciones[e.correcciones.length - 1].quien) + '">corregida</span>' : '') + '</div>' +
      '<div class="acciones pc-acciones">' +
        '<button type="button" class="boton boton-principal pc-llevar"' + dis + '>Llevar a un asunto</button>' +
        (conSuelta ? '<button type="button" class="boton pc-suelta"' + dis + '>Dejarla suelta</button>' : '') +
        '<span class="registro-menu"><button type="button" class="registro-mas" aria-label="Más acciones de la petición de palabra"' + dis + '>⋮</button>' +
        '<span class="registro-acciones oculto"><button type="button" class="boton pc-corregir">Corregir</button></span></span>' +
      '</div></div>';
  }

  /* ---------- el bloque de «Por clasificar» ---------- */

  function pintar() {
    var zona = $('zona-peticiones');
    if (!zona) return;
    var lista = P.directivo() ? [] : P.porClasificar(), sueltas = P.directivo() ? [] : P.sueltas();
    var q = U.normalizar(($('buscar-abiertos') || {}).value || '');
    if (q) lista = lista.filter(function (e) { return busca(e).indexOf(q) !== -1; });
    zona.classList.toggle('oculto', !lista.length && !sueltas.length);
    U.conservandoLoEscrito(zona, function () {
      zona.innerHTML = '';
      if (!lista.length && !sueltas.length) return;
      var cab = document.createElement('h3');
      cab.className = 'pc-titulo';
      cab.innerHTML = '<button type="button" class="boton" id="pc-plegar" aria-expanded="' + (!plegado) + '">Peticiones de palabra por clasificar (' + lista.length + ')</button>';
      zona.appendChild(cab);
      var cuerpo = document.createElement('div');
      cuerpo.id = 'pc-cuerpo'; cuerpo.className = 'pc-cuerpo';
      cuerpo.hidden = plegado;
      cuerpo.innerHTML = (lista.length ? lista.map(function (e) { return lineaHTML(e, true); }).join('') : '<p class="suave">No hay peticiones de palabra por clasificar.</p>') +
        '<button type="button" class="enlace" id="pc-sueltas">Peticiones de palabra sueltas (' + sueltas.length + ')</button>';
      zona.appendChild(cuerpo);
    });
    if (ventanaSueltas) ventanaSueltas.repintar();
  }

  /* ---------- «Peticiones de palabra sueltas» ---------- */

  function abrirSueltas() {
    if (ventanaSueltas) return;
    var capa = document.createElement('div');
    capa.className = 'capa ll-capa';
    capa.innerHTML = '<div class="cuadro ll-cuadro ll-ancha" role="dialog" aria-modal="true" aria-labelledby="pc-sueltas-titulo">' +
      '<h3 id="pc-sueltas-titulo">Peticiones de palabra sueltas</h3>' +
      '<input type="text" class="campo" id="pc-sueltas-buscar" placeholder="Buscar por quién vino o por lo que pidió" aria-label="Buscar en las peticiones de palabra sueltas" autocomplete="off">' +
      '<div class="ll-cuerpo" id="pc-sueltas-lista"></div>' +
      '<div class="cuadro-botones"><button type="button" class="boton" id="pc-sueltas-cerrar">Cerrar</button></div></div>';
    document.body.appendChild(capa);
    var previo = document.activeElement;
    var caja = capa.querySelector('#pc-sueltas-lista'), buscar = capa.querySelector('#pc-sueltas-buscar');
    function repintar() {
      var q = U.normalizar(buscar.value), lista = P.sueltas().filter(function (e) { return !q || busca(e).indexOf(q) !== -1; });
      caja.innerHTML = lista.length ? lista.map(function (e) { return lineaHTML(e, false); }).join('') : '<p class="suave">' + (buscar.value ? 'No hay ninguna petición de palabra suelta así.' : 'No hay peticiones de palabra sueltas.') + '</p>';
    }
    function cerrar() {
      document.removeEventListener('keydown', alTeclear, true);
      if (capa.parentNode) capa.parentNode.removeChild(capa);
      ventanaSueltas = null;
      try { if (previo && previo.focus && document.contains(previo)) previo.focus(); } catch (e) { /* sin foco que devolver */ }
    }
    function alTeclear(ev) {
      if (ev.key !== 'Escape' || document.querySelector('.th-capa, .ll-capa ~ .ll-capa')) return;
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      cerrar();
    }
    document.addEventListener('keydown', alTeclear, true);
    buscar.addEventListener('input', repintar);
    capa.addEventListener('click', function (ev) { if (ev.target === capa || ev.target.id === 'pc-sueltas-cerrar') cerrar(); });
    ventanaSueltas = { capa: capa, repintar: repintar };
    repintar();
    buscar.focus();
  }

  /* ---------- lo que se hace con una petición ---------- */

  async function llevar(id) {
    var e = P.porId(id);
    if (!e) { U.aviso('Esa petición de palabra ya no está.', 'ambar'); return; }
    try { await LlamadasSinAsuntoPersonas.cargar(); } catch (e0) { /* sin la lista, sin asuntos por delante */ }
    var tercero = e.peticion.categoria && e.peticion.lista ? { nombre: e.peticion.lista, categoria: e.peticion.categoria } : null;
    var hecho = null;
    var res = await PeticionesSinAsuntoVentana.abrir('llevar', { persona: await personaDe(tercero), guardar: async function (x) { hecho = await P.llevar(x.asunto, id, x.tarea); } });
    if (!res) return;
    if (res.nuevo) { await nuevoAsunto(e, tercero); return; }
    var f = res.asunto.ficha || {};
    U.aviso('Petición de palabra llevada al asunto ' + (f.numero || res.asunto.nombre) + (hecho && hecho.marcada ? '. La tarea «' + res.tarea.g.texto + '» queda hecha.' : '.'), 'bueno');
    PeticionCabecera.repintar(res.asunto);
  }

  async function personaDe(tercero) {
    try { await PeticionesSinAsuntoPersonas.cargar(); } catch (e) { return null; }
    return PeticionesSinAsuntoPersonas.registroDe(tercero);
  }

  /* «Nuevo asunto» con esa persona ya puesta como tercero (si la app la conoce); al crearlo, la petición entra sola. */
  async function nuevoAsunto(e, t) {
    var tercero = null;
    if (t) {
      try { tercero = (await Datos.cargar(App.E.datos, t.categoria)).lista.filter(function (p) { return p.nombre === t.nombre; })[0] || null; } catch (err) { tercero = null; }
    }
    App.nuevoAsuntoCon(tercero ? { tercero: tercero } : {});
    App.E.nuevo.peticionSinAsunto = e.id;
  }

  if (window.Gestor && Gestor.alCrearAsunto) {
    Gestor.alCrearAsunto.push(async function (nombre) {
      var id = App.E.nuevo && App.E.nuevo.peticionSinAsunto;
      if (!id || !P.porId(id)) return;
      try { await P.llevar({ nombre: nombre, ficha: ((App.E.registro && App.E.registro.asuntos) || {})[nombre] || {} }, id, null); }
      catch (err) { U.accesorio('Asunto creado, pero no he podido llevar la petición de palabra', err); }
    });
  }

  async function dejarSuelta(id) {
    try { if (await P.dejarSuelta(id)) U.aviso('Petición de palabra dejada suelta. Está en «Peticiones de palabra sueltas».', 'bueno'); }
    catch (err) { U.fallo('No he podido dejar la petición de palabra suelta', err); }
  }

  async function corregir(id) {
    var e = P.porId(id);
    if (!e) { U.aviso('Esa petición de palabra ya no está.', 'ambar'); return; }
    var res = await PeticionesSinAsuntoVentana.abrir('corregir', { corregir: { peticion: e.peticion, cuando: e.cuando } });
    if (!res) return;
    try {
      if (await P.corregir(id, res.r)) U.aviso('Petición de palabra corregida: lo que había antes queda guardado.', 'bueno');
      else U.aviso('No has cambiado nada.', 'ambar');
    } catch (err) { U.fallo('No he podido corregir la petición de palabra', err); }
  }

  /* Un solo oyente atiende los botones de las dos listas (se repintan con innerHTML). */
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target : null;
    if (!t) return;
    if (t.closest('#pc-plegar')) { plegado = !plegado; pintar(); return; }
    if (t.closest('#pc-sueltas')) { abrirSueltas(); return; }
    var linea = t.closest('.pc-linea');
    if (!linea || t.closest('[disabled]')) return;
    var id = linea.dataset.id;
    if (t.closest('.pc-llevar')) { ev.preventDefault(); llevar(id); }
    else if (t.closest('.pc-suelta')) { ev.preventDefault(); dejarSuelta(id); }
    else if (t.closest('.pc-corregir')) { ev.preventDefault(); corregir(id); }
  });

  P.alCambiar.push(function () {
    pintar();
    if (window.Inicio && Inicio.repintar) Inicio.repintar();
  });

  return { pintar: pintar };
})();
window.PeticionesSinAsuntoPantalla = PeticionesSinAsuntoPantalla;
