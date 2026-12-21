/* ============================================================
   listado-pago-transferencia-ventana.js — la ventana «Apuntar la transferencia» de la AITE
   (fila 1034, docs/1034-APUNTAR-LA-TRANSFERENCIA-AITE.md; pantalla de prueba docs/pantallas/1029.html).

   Botón «Apuntar la fecha» de la tarea «Apuntar la transferencia» del asunto colectivo. Enseña: el listado (se elige si hay más de uno), la
   fecha de la transferencia (hoy; nunca una futura) y los alumnos de ese listado sin apuntar, con su importe y qué ha pasado con cada uno
   («Pagado» de entrada, «Todavía no», «No se pudo pagar»). El botón de abajo dice lo que hará: «Apuntar la fecha a N alumnos»,
   «Devolver N a la tabla» o «Nada que apuntar». Debajo, una sola línea para un pago ya apuntado que el banco devolvió.
   Lo que se hace con cada uno está en js/listado-pago-transferencia.js.
   ============================================================ */
var ListadoPagoTransferenciaVentana = (function () {

  function D() { return window.ListadoPagoDatos; }
  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  var estado = null;   /* { a, res, cual } */

  function vivas(l) { return (l.filas || []).filter(function (f) { return !f.noPagado; }); }
  function listasVivas(res) { return res.listas.filter(function (l) { return vivas(l).length; }).sort(function (a, b) { return String(a.fecha).localeCompare(String(b.fecha)); }); }
  function sinApuntar(l) { return vivas(l).filter(function (f) { return !f.pagadoEl; }); }
  function apuntadas(l) { return vivas(l).filter(function (f) { return f.pagadoEl; }); }
  function porClave(res) { var m = {}; res.todos.forEach(function (r) { m[r.clave] = r; }); return m; }
  function quien(por, f) { var r = por[f.clave]; return r && r.reservado ? '🔒 Asunto reservado' : f.nombre; }
  function totalDe(l) { return D().eur(D().totalDe(l.filas || [])); }
  function listadoTexto(l) { return 'Del ' + D().fechaCorta(l.fecha) + ' · ' + D().plural((l.filas || []).length, 'persona', 'personas') + ' · ' + totalDe(l); }

  /* El listado que se enseña: el elegido, si no el primero con alguien sin apuntar, si no el primero. */
  function elegido(res, cual) {
    var ls = listasVivas(res);
    return ls.filter(function (l) { return l.id === cual; })[0] || ls.filter(function (l) { return sinApuntar(l).length; })[0] || ls[0] || null;
  }

  function cuerpoHTML(res, cual) {
    var ls = listasVivas(res), l = elegido(res, cual);
    if (!l) return '<p>No hay ningún listado con alumnos para apuntar.</p>';
    var por = porClave(res), hoy = U.hoyIso(), h = '<div id="lpt-fallo"></div>';
    h += ls.length > 1
      ? '<label class="lpt-lab" for="lpt-cual">Listado</label><select id="lpt-cual" aria-label="Listado">' + ls.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === l.id ? ' selected' : '') + '>' + esc(listadoTexto(x)) + '</option>'; }).join('') + '</select>'
      : '<p class="lpt-lab">Listado ' + esc(listadoTexto(l).replace(/^Del /, 'del ')) + '</p>';
    h += '<label class="lpt-lab" for="lpt-fecha">Fecha de la transferencia</label><input type="date" id="lpt-fecha" aria-label="Fecha de la transferencia" value="' + esc(hoy) + '" max="' + esc(hoy) + '">';
    var sin = sinApuntar(l), ap = apuntadas(l);
    if (sin.length) {
      h += '<span class="lpt-lab">Sin apuntar</span>' + sin.map(function (f) {
        return '<div class="lpt-lin"><span>' + esc(quien(por, f)) + '</span><span>' + esc(f.importe == null ? '' : D().eur(Number(f.importe))) + '</span>' +
          '<select class="lpt-q" data-clave="' + esc(f.clave) + '" aria-label="Qué ha pasado con ' + esc(quien(por, f)) + '"><option value="si">Pagado</option><option value="aun">Todavía no</option><option value="no">No se pudo pagar</option></select></div>';
      }).join('') + '<p class="lp-suave"><b>Todavía no:</b> sigue en este listado, a la espera. <b>No se pudo pagar:</b> vuelve a la tabla para otro listado.</p>';
    }
    if (ap.length) {
      h += '<p class="lp-verde">' + (ap.length === 1 ? '1 alumno ya apuntado como pagado' : ap.length + ' alumnos ya apuntados como pagados') + '.</p>' +
        '<span class="lpt-lab">¿El banco ha devuelto algún pago ya apuntado?</span><div class="lpt-lin lpt-dev"><select id="lpt-dev" aria-label="Pago devuelto"><option value="">No</option>' +
        ap.map(function (f) { return '<option value="' + esc(f.clave) + '">' + esc(quien(por, f) + ' · ' + (f.importe == null ? '' : D().eur(Number(f.importe)) + ' · ') + 'pagado el ' + D().fechaCorta(f.pagadoEl)) + '</option>'; }).join('') +
        '</select><button type="button" class="boton boton-chico" id="lpt-devolver" disabled>Borrar su fecha y devolverlo a la tabla</button></div>';
    }
    return h;
  }

  function decisiones() {
    var d = {};
    Array.prototype.forEach.call(document.querySelectorAll('#cuadro-cuerpo .lpt-q'), function (s) { d[s.getAttribute('data-clave')] = s.value; });
    return d;
  }

  /* El botón de abajo dice lo que va a hacer. */
  function cuenta() {
    var ok = document.getElementById('cuadro-aceptar'), f = document.getElementById('lpt-fecha');
    if (!ok) return;
    var d = decisiones(), k = 0, z = 0;
    Object.keys(d).forEach(function (c) { if (d[c] === 'si') k++; else if (d[c] === 'no') z++; });
    ok.textContent = k ? 'Apuntar la fecha a ' + k + (k === 1 ? ' alumno' : ' alumnos') : z ? 'Devolver ' + z + ' a la tabla' : 'Nada que apuntar';
    ok.disabled = !(k + z) || (k > 0 && (!f || !f.value || f.value > U.hoyIso()));
  }

  async function repintar(aviso) {
    if (!estado) return;
    var res = await D().leer(estado.a.nombre, { sinPersonas: true });
    if (!res) return;
    estado.res = res;
    var l = elegido(res, estado.cual); estado.cual = l ? l.id : '';
    var cuerpo = document.getElementById('cuadro-cuerpo');
    if (!cuerpo) return;
    cuerpo.innerHTML = cuerpoHTML(res, estado.cual);
    if (aviso) { var f = document.getElementById('lpt-fallo'); if (f) f.innerHTML = aviso; }
    cuenta();
  }

  function mensajes(r, borrado) {
    if (r.cerrados && r.cerrados.length) U.aviso(r.cerrados.map(function (n) { return 'El asunto de ' + n + ' está cerrado: su fecha no se ha ' + (borrado ? 'borrado de él' : 'escrito en él'); }).join('. ') + '.', 'ambar');
    if (r.fallos && r.fallos.length) U.aviso('No he podido poner al día el asunto de ' + r.fallos.join(', ') + '. Se vuelve a intentar al abrir esta ventana.', 'ambar');
  }

  async function pulsar() {
    var ok = document.getElementById('cuadro-aceptar'), a = estado.a, cual = estado.cual;
    var fecha = (document.getElementById('lpt-fecha') || {}).value;
    ok.disabled = true;
    try {
      var r = await ListadoPagoTransferencia.apuntar(a, cual, fecha, decisiones());
      if (!r.ok) { await repintar('<p class="lp-rojo">No se ha apuntado: ' + esc(r.motivos.join(' ')) + '</p>'); return; }
      var cerrar = document.getElementById('cuadro-cancelar');
      if (cerrar) cerrar.click();
      U.aviso((r.apuntados ? 'Fecha escrita en ' + D().plural(r.apuntados, 'asunto', 'asuntos') + '.' : '') + (r.vueltos ? (r.apuntados ? ' ' : '') + r.vueltos + (r.vueltos === 1 ? ' vuelve' : ' vuelven') + ' a la tabla para otro listado.' : ''), 'bueno');
      mensajes(r, false);
    } catch (e) { U.fallo('No he podido apuntar la transferencia', e); ok.disabled = false; }
  }

  async function devolver() {
    var s = document.getElementById('lpt-dev'), b = document.getElementById('lpt-devolver');
    if (!s || !s.value) return;
    b.disabled = true;
    try {
      var r = await ListadoPagoTransferencia.devolver(estado.a, estado.cual, s.value);
      if (!r.ok) { await repintar('<p class="lp-rojo">No se ha devuelto: ' + esc(r.motivos.join(' ')) + '</p>'); return; }
      await repintar();
      U.aviso(r.nombre + ' vuelve a la tabla para otro listado.', 'bueno');
      mensajes(r, true);
    } catch (e) { U.fallo('No he podido devolver el pago a la tabla', e); b.disabled = false; }
  }

  /* Abre la ventana del asunto colectivo `a`. */
  async function abrir(a) {
    if (window.SoloConsulta && SoloConsulta.activo()) { U.aviso('Solo consulta: no se puede apuntar la transferencia.', 'ambar'); return; }
    var res = await D().leer(a.nombre, { sinPersonas: true });
    if (!res) return;
    var fallos = [];
    try { fallos = await ListadoPagoTransferencia.reintentar(a, res); } catch (e) { fallos = []; }
    if (fallos.length) U.aviso('No he podido poner al día el asunto de ' + fallos.join(', ') + '. Se vuelve a intentar al abrir esta ventana.', 'ambar');
    estado = { a: a, res: res, cual: '' };
    var l = elegido(res, ''); estado.cual = l ? l.id : '';
    var espera = U.preguntar('Apuntar la transferencia', cuerpoHTML(res, estado.cual), 'Nada que apuntar', false, 'Cerrar');
    var cuadro = document.querySelector('#capa .cuadro'), cuerpo = document.getElementById('cuadro-cuerpo'), ok = document.getElementById('cuadro-aceptar');
    if (cuadro) cuadro.classList.add('cuadro-medio');
    if (!l) ok.classList.add('oculto'); else { ok.classList.remove('oculto'); ok.onclick = pulsar; }
    cuerpo.onchange = function (e) {
      var t = e.target;
      if (t.id === 'lpt-cual') { estado.cual = t.value; repintar(); return; }
      if (t.id === 'lpt-dev') { var b = document.getElementById('lpt-devolver'); if (b) b.disabled = !t.value; return; }
      cuenta();
    };
    cuerpo.onclick = function (e) { if (e.target && e.target.id === 'lpt-devolver') devolver(); };
    cuenta();
    await espera;
    if (cuadro) cuadro.classList.remove('cuadro-medio');
    cuerpo.onchange = null; cuerpo.onclick = null;
    ok.classList.remove('oculto'); ok.disabled = false;
    estado = null;
    if (window.AsuntoSinHitos) AsuntoSinHitos.repintar();
  }

  return { abrir: abrir, cuerpoHTML: cuerpoHTML, _estado: function () { return estado; } };
})();
window.ListadoPagoTransferenciaVentana = ListadoPagoTransferenciaVentana;
