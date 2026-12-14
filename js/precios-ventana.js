/* ============================================================
   precios-ventana.js — la ventana «Precios de lo que se cobra» (fila 943, docs/943-COBRAR-CON-LISTA-DE-PRECIOS.md).

   A la izquierda, los conceptos con su precio de hoy y «+ Nuevo concepto» (nombre, precio y fecha desde la que vale; avisa si ya hay uno de
   nombre parecido). A la derecha, el concepto elegido: su nombre (se puede cambiar), su historia de precios (una línea por precio; «Nuevo precio»
   añade una sin borrar la anterior; una línea se cambia o se borra solo mientras ningún cobro la haya usado), «Ya no se cobra» / «Volver a cobrar»
   y «Borrar el concepto» (solo si ningún cobro lo ha usado). Se abre desde Ajustes › El centro › «Precios de lo que se cobra»
   (`#precios-abrir`) y, para crear un concepto al vuelo (la pregunta «¿Qué se cobra?» de la guía), con `PreciosVentana.nuevoConcepto`.
   Lo guardado, en js/precios-guardado.js.
   ============================================================ */
var PreciosVentana = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  /* 1,12 → «1,12 €». */
  function euros(n) { return Number(n).toFixed(2).replace('.', ',') + ' €'; }
  /* «2026-09-01» → «01-09-2026». */
  function fecha(iso) { var p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : ''; }
  function hoy() { return (window.U && U.hoyIso && U.hoyIso()) || ''; }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  /* Guarda el cambio que devuelve `hacer(datos)`; si hay un error, lo dice. Devuelve { datos, nuevo } o null. */
  async function guardar(hacer) {
    try {
      var r = await PreciosGuardado.cambiar(hacer);
      if (r && r.error) { U.aviso(r.error, 'ambar'); return null; }
      return r;
    } catch (err) { U.fallo('No he podido guardar los precios', err); return null; }
  }

  /* ---------- crear un concepto (desde la ventana y desde la guía) ---------- */

  /* Pide nombre, precio y fecha; avisa de los parecidos. `o.nombre`: el nombre ya escrito; `o.desde`: «Vale desde» (por defecto hoy, fila 961). Devuelve el concepto creado o null. */
  function nuevoConcepto(o) {
    o = o || {};
    return new Promise(function (resolver) {
      var capa = document.createElement('div');
      capa.className = 'capa capa-campos precios-capa precios-capa-nuevo';
      capa.innerHTML = '<div class="cuadro" role="dialog" aria-modal="true" aria-label="Nuevo concepto" style="max-width:460px;width:100%"><h3>Nuevo concepto</h3>' +
        '<label class="th-rotulo" for="pn-nombre">Qué se cobra</label><input type="text" class="campo" id="pn-nombre" autocomplete="off" value="' + esc(o.nombre || '') + '">' +
        '<div id="pn-aviso"></div>' +
        '<label class="th-rotulo" for="pn-precio">Precio por unidad, en euros</label><input type="text" class="campo" id="pn-precio" inputmode="decimal" placeholder="1,12" autocomplete="off">' +
        '<label class="th-rotulo" for="pn-desde">Vale desde</label><input type="date" class="campo" id="pn-desde" value="' + esc(o.desde || hoy()) + '">' +
        '<div class="cuadro-botones"><button type="button" class="boton" id="pn-no">Cancelar</button><button type="button" class="boton boton-principal" id="pn-ok">Crear el concepto</button></div></div>';
      document.body.appendChild(capa);
      var previo = document.activeElement;
      function $(id) { return capa.querySelector('#' + id); }
      var cerrado = false;
      function cerrar(v) {
        if (cerrado) return; cerrado = true;
        document.removeEventListener('keydown', tecla, true);
        if (capa.parentNode) capa.parentNode.removeChild(capa);
        try { if (previo && previo.focus && document.contains(previo)) previo.focus(); } catch (e) { /* sin foco */ }
        resolver(v);
      }
      function tecla(ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cerrar(null); } }
      document.addEventListener('keydown', tecla, true);
      function avisar() {
        var par = Precios.parecidos(Precios.datos(), $('pn-nombre').value);
        $('pn-aviso').innerHTML = par.length ? '<div class="ln-aviso"><b>Ya hay algo parecido en esta lista:</b>' + par.map(function (c) { return '<div>«' + esc(c.nombre) + '»' + (c.activo ? '' : ' (ya no se cobra)') + '</div>'; }).join('') + '</div>' : '';
      }
      $('pn-nombre').oninput = avisar;
      avisar();
      $('pn-no').onclick = function () { cerrar(null); };
      $('pn-ok').onclick = async function () {
        var r = await guardar(function (d) { return Precios.anadirConcepto(d, $('pn-nombre').value, $('pn-precio').value, $('pn-desde').value); });
        if (r) cerrar(Precios.concepto(r.datos, r.nuevo));
      };
      var primero = $('pn-nombre').value ? $('pn-precio') : $('pn-nombre');
      primero.focus();
    });
  }

  /* ---------- la ventana de Ajustes ---------- */

  async function abrir(o) {
    o = o || {};
    try { await PreciosGuardado.cargar(true); } catch (e) { /* con lo que haya */ }
    var S = { sel: '', modo: 'ver', editando: '' };
    var capa = document.createElement('div');
    capa.className = 'capa capa-campos precios-capa';
    capa.innerHTML = '<div class="cuadro precios-cuadro" role="dialog" aria-modal="true" aria-label="Precios de lo que se cobra" style="max-width:860px;width:100%">' +
      '<h3>Precios de lo que se cobra</h3>' +
      '<div class="precios-cuerpo" style="display:flex;gap:16px;flex-wrap:wrap;overflow:auto"><div id="pv-lista" style="flex:1 1 260px"></div><div id="pv-panel" style="flex:2 1 320px"></div></div>' +
      '<div class="cuadro-botones"><button type="button" class="boton" id="pv-cerrar">Cerrar</button></div></div>';
    document.body.appendChild(capa);
    var previo = document.activeElement;
    function $(id) { return capa.querySelector('#' + id); }
    function cerrar() {
      document.removeEventListener('keydown', tecla, true);
      if (capa.parentNode) capa.parentNode.removeChild(capa);
      if (previo && previo.focus && document.contains(previo)) { try { previo.focus(); } catch (e) { /* sin foco */ } }
      if (o.alCerrar) o.alCerrar();
    }
    function tecla(ev) { if (ev.key === 'Escape' && !document.querySelector('.precios-capa-nuevo')) { ev.preventDefault(); ev.stopPropagation(); cerrar(); } }
    document.addEventListener('keydown', tecla, true);
    $('pv-cerrar').onclick = cerrar;
    var lectura = soloLectura();

    function datos() { return Precios.datos(); }

    function pintarLista() {
      var d = datos();
      $('pv-lista').innerHTML = '<div class="sitios-titulo"><strong>Lo que se cobra</strong>' + (lectura ? '' : ' <button type="button" class="boton boton-chico" id="pv-nuevo">+ Nuevo concepto</button>') + '</div>' +
        (d.conceptos.length ? d.conceptos.map(function (c) {
          var v = Precios.vigente(c, hoy());
          return '<button type="button" class="sitio precios-concepto' + (S.modo === 'ver' && S.sel === c.id ? ' activo' : '') + '" data-id="' + esc(c.id) + '" style="display:flex;justify-content:space-between;width:100%;text-align:left"><span>' +
            esc(c.nombre) + (c.activo ? '' : ' <span class="suave">(ya no se cobra)</span>') + '</span><span class="suave">' + (v ? esc(euros(v.precio)) : 'sin precio') + '</span></button>';
        }).join('') : '<p class="explica">Aún no hay ningún concepto. Empieza por «+ Nuevo concepto».</p>');
      var nuevo = $('pv-nuevo');
      if (nuevo) nuevo.onclick = async function () {
        var c = await nuevoConcepto({});
        if (c) { S.sel = c.id; S.modo = 'ver'; pintar(); }
      };
      Array.prototype.forEach.call($('pv-lista').querySelectorAll('.precios-concepto'), function (b) {
        b.onclick = function () { S.sel = b.dataset.id; S.modo = 'ver'; S.editando = ''; pintar(); };
      });
    }

    function lineaHTML(c, p) {
      if (S.editando === p.id) {
        return '<div class="precios-linea" data-p="' + esc(p.id) + '">desde <input type="date" class="campo" id="pv-e-desde" value="' + esc(p.desde) + '"> <input type="text" class="campo" id="pv-e-precio" inputmode="decimal" value="' + esc(String(p.precio).replace('.', ',')) + '" style="width:90px"> €' +
          ' <button type="button" class="boton boton-chico boton-principal pv-e-ok">Guardar</button> <button type="button" class="boton boton-chico pv-e-no">Cancelar</button></div>';
      }
      var usada = Precios.usadaLinea(p);
      return '<div class="precios-linea" data-p="' + esc(p.id) + '"><span>desde el ' + esc(fecha(p.desde)) + ' · <b>' + esc(euros(p.precio)) + '</b></span>' +
        (usada ? ' <span class="suave precios-usado">Ya se ha cobrado con este precio; añade un precio nuevo con su fecha.</span>'
          : (lectura ? '' : ' <button type="button" class="boton boton-chico pv-cambiar">Cambiar</button> <button type="button" class="boton boton-chico boton-peligro pv-borrar">Borrar</button>')) + '</div>';
    }

    function pintarPanel() {
      var c = Precios.concepto(datos(), S.sel);
      if (!c) { $('pv-panel').innerHTML = '<p class="explica">Elige un concepto para ver su historia de precios.</p>'; return; }
      var lineas = c.precios.slice().reverse();
      $('pv-panel').innerHTML = '<h4>' + esc(c.nombre) + (c.activo ? '' : ' <span class="suave">· ya no se cobra</span>') + '</h4>' +
        (lectura ? '' : '<div><label class="th-rotulo" for="pv-nombre">Nombre</label> <input type="text" class="campo" id="pv-nombre" value="' + esc(c.nombre) + '" style="max-width:260px"> <button type="button" class="boton boton-chico" id="pv-renombrar">Cambiar el nombre</button></div>') +
        '<div class="precios-historia"><div class="th-rotulo">Historia de precios</div>' + (lineas.length ? lineas.map(function (p) { return lineaHTML(c, p); }).join('') : '<p class="explica">Sin precio todavía.</p>') + '</div>' +
        (lectura ? '' : '<div class="precios-nuevo-precio"><div class="th-rotulo">Nuevo precio</div>precio <input type="text" class="campo" id="pv-n-precio" inputmode="decimal" placeholder="1,20" style="width:90px"> € vale desde <input type="date" class="campo" id="pv-n-desde" value="' + esc(hoy()) + '"> ' +
          '<button type="button" class="boton boton-chico boton-principal" id="pv-n-ok">Nuevo precio</button></div>' +
          '<div class="precios-acciones" style="margin-top:12px"><button type="button" class="boton" id="pv-activar">' + (c.activo ? 'Ya no se cobra' : 'Volver a cobrar') + '</button> ' +
          '<button type="button" class="boton boton-peligro" id="pv-borrar-concepto">Borrar el concepto</button></div>');
      if (lectura) return;
      $('pv-renombrar').onclick = async function () { if (await guardar(function (d) { return Precios.renombrar(d, c.id, $('pv-nombre').value); })) pintar(); };
      $('pv-n-ok').onclick = async function () { if (await guardar(function (d) { return Precios.anadirPrecio(d, c.id, $('pv-n-precio').value, $('pv-n-desde').value); })) pintar(); };
      $('pv-activar').onclick = async function () { if (await guardar(function (d) { return Precios.activar(d, c.id, !c.activo); })) pintar(); };
      $('pv-borrar-concepto').onclick = async function () {
        if (Precios.conUsos(c)) { U.aviso('Ya se ha cobrado con este concepto: no se puede borrar. Usa «Ya no se cobra».', 'ambar'); return; }
        var ok = await U.preguntar('Borrar el concepto', '<p>' + esc(c.nombre) + '</p><p class="nota">Se borra con toda su historia de precios.</p>', 'Borrar');
        if (ok && await guardar(function (d) { return Precios.borrarConcepto(d, c.id); })) { S.sel = ''; pintar(); }
      };
      Array.prototype.forEach.call($('pv-panel').querySelectorAll('.precios-linea'), function (el) {
        var idP = el.dataset.p;
        var cambiar = el.querySelector('.pv-cambiar'), borrar = el.querySelector('.pv-borrar'), ok = el.querySelector('.pv-e-ok'), no = el.querySelector('.pv-e-no');
        if (cambiar) cambiar.onclick = function () { S.editando = idP; pintarPanel(); };
        if (no) no.onclick = function () { S.editando = ''; pintarPanel(); };
        if (ok) ok.onclick = async function () { if (await guardar(function (d) { return Precios.cambiarPrecio(d, c.id, idP, $('pv-e-precio').value, $('pv-e-desde').value); })) { S.editando = ''; pintar(); } };
        if (borrar) borrar.onclick = async function () { if (await guardar(function (d) { return Precios.borrarPrecio(d, c.id, idP); })) pintar(); };
      });
    }

    function pintar() { pintarLista(); pintarPanel(); }
    if (datos().conceptos.length) S.sel = datos().conceptos[0].id;
    pintar();
  }

  /* El botón de Ajustes. */
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('#precios-abrir') : null;
    if (b) abrir({});
  });

  return { abrir: abrir, nuevoConcepto: nuevoConcepto, euros: euros, fecha: fecha };
})();
window.PreciosVentana = PreciosVentana;
