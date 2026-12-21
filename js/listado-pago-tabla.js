/* ============================================================
   listado-pago-tabla.js — la tabla para preparar el listado de pago de la AITE
   (fila 1033, docs/1033-LISTADO-PARA-EL-PAGO-AITE.md; pantalla de prueba docs/pantallas/1029.html).

   Botón «Preparar el listado» de la primera tarea del asunto colectivo. Una fila por alumno con asunto de beneficiario del mismo curso
   (js/listado-pago-datos.js): casilla, beneficiario con su unidad, DNI (el del alumno; «No consta» si no hay), cuenta, km, importe y
   situación. La cuenta y el importe se escriben aquí y se guardan al momento en el asunto del alumno (`DatosDelAsunto.guardar`): es
   el mismo dato visto desde los dos sitios; lo que no encaja se queda en su celda en rojo, sin guardar. Solo se marca a quien está
   completo y no está ya en un listado; al abrir salen marcados todos los que se pueden, y quien se completa aquí se marca solo.
   «Hacer el listado con N personas» lo hace js/listado-pago-hacer.js y abre el PDF.
   ============================================================ */
var ListadoPagoTabla = (function () {

  function D() { return window.ListadoPagoDatos; }
  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  var estado = null;   /* { a, res, marcas: { clave: bool }, vistos, turno } */

  function cuentaEnGrupos(c) { return window.CamposClases ? CamposClases.ibanEnGrupos(c) : String(c || ''); }
  function importeEscrito(x) { return x == null ? '' : x.toFixed(2).replace('.', ','); }

  function filaHTML(r) {
    var puedeEscribir = !r.cerrado && !r.enListado && !r.pagadoEl && !r.reservado;
    var tapa = r.reservado;   /* fila 135: un asunto reservado sale tapado, como en Inicio */
    var dis = puedeEscribir ? '' : ' disabled';
    var sit = r.situacion.map(function (s) { return '<span class="' + (s.tono === 'rojo' ? 'lp-rojo' : s.tono === 'verde' ? 'lp-verde' : '') + '">' + esc(s.texto) + '</span>'; }).join('<br>');
    return '<tr data-clave="' + esc(r.clave) + '" class="' + (r.marcable ? '' : 'lp-no') + '">' +
      '<td><input type="checkbox" class="lp-marca" aria-label="Incluir a ' + (tapa ? 'un asunto reservado' : esc(r.nombre)) + '"' + (r.marcable ? '' : ' disabled') + '></td>' +
      '<td style="white-space:nowrap"><b>' + (tapa ? '🔒 Asunto reservado' : esc(r.nombre)) + '</b>' + (r.unidad && !tapa ? '<span class="lp-unidad">' + esc(r.unidad) + '</span>' : '') + '</td>' +
      '<td class="' + (r.dni && !tapa ? '' : 'lp-suave') + '" style="white-space:nowrap">' + (tapa ? '—' : esc(r.dni || 'No consta')) + '</td>' +
      '<td><input type="text" class="lp-cuenta" aria-label="Cuenta de ' + (tapa ? 'un asunto reservado' : esc(r.nombre)) + '" placeholder="ES00 0000 0000 0000 0000 0000" value="' + (tapa ? '' : esc(cuentaEnGrupos(r.cuenta))) + '"' + dis + '></td>' +
      '<td class="lp-d">' + (tapa ? '' : esc(r.km || '')) + '</td>' +
      '<td class="lp-d"><input type="text" class="lp-importe" aria-label="Importe de ' + (tapa ? 'un asunto reservado' : esc(r.nombre)) + '" value="' + (tapa ? '' : esc(importeEscrito(r.importe))) + '"' + dis + '> €</td>' +
      '<td class="lp-sit" style="min-width:190px">' + sit + '</td></tr>';
  }

  function cuerpoHTML(res) {
    var aviso = '';
    if (res.sinCurso.length) aviso += '<p class="lp-aviso lp-suave">' + esc(D().plural(res.sinCurso.length, 'asunto no tiene curso y no sale aquí', 'asuntos no tienen curso y no salen aquí')) + ': ' + esc(res.sinCurso.join('; ')) + '.</p>';
    if (res.pagados) aviso += '<p class="lp-aviso lp-suave">No ' + (res.pagados === 1 ? 'sale 1 ya pagado' : 'salen ' + res.pagados + ' ya pagados') + '.</p>';
    var rep = D().repetidos(res.listas);
    if (rep.length) aviso += '<p class="lp-aviso lp-rojo" id="lp-repetidos">' + esc(rep.map(function (x) { return x.nombre; }).join(', ')) + ' está en dos listados a la vez. Anula uno de ellos.</p>';
    if (!res.filas.length) return aviso + '<p>No hay ningún alumno con un asunto abierto de «' + esc(res.cfg.tipoBeneficiario) + '» del curso ' + esc(res.curso) + '.</p>';
    return '<p class="lp-suave">Lo que escribes aquí se guarda al momento en el asunto del alumno. En el listado entran los que estén marcados.</p>' + aviso +
      '<div id="lp-fallo"></div>' +
      '<table class="lp-tabla"><thead><tr><th></th><th>Beneficiario</th><th>DNI</th><th>Cuenta (IBAN)</th><th class="lp-d">Km</th><th class="lp-d">Importe</th><th>Situación</th></tr></thead>' +
      '<tbody>' + res.filas.map(filaHTML).join('') + '</tbody></table><div class="lp-pie" id="lp-pie"></div>';
  }

  function porClave(clave) { return estado.res.filas.filter(function (r) { return r.clave === clave; })[0]; }

  function totales() {
    var sel = estado.res.filas.filter(function (r) { return estado.marcas[r.clave]; });
    var pie = document.getElementById('lp-pie'), ok = document.getElementById('cuadro-aceptar');
    var total = D().totalDe(sel);
    if (pie) pie.textContent = D().plural(sel.length, 'marcado', 'marcados') + ' · Total: ' + D().eur(total);
    if (ok) { ok.textContent = sel.length === 1 ? 'Hacer el listado con 1 persona' : 'Hacer el listado con ' + sel.length + ' personas'; ok.disabled = !sel.length; }
  }

  /* Pone una fila al día con los datos nuevos, sin tocar lo que se escribe en las demás (ni el foco de esta). */
  function pintarFila(tr, r) {
    var m = tr.querySelector('.lp-marca');
    m.disabled = !r.marcable; m.checked = !!estado.marcas[r.clave] && r.marcable;
    tr.className = r.marcable ? '' : 'lp-no';
    var c = tr.querySelector('.lp-cuenta'), i = tr.querySelector('.lp-importe');
    c.classList.toggle('lp-vacio', !r.cuenta); c.classList.toggle('lp-mal', !!r.motivoCuenta);
    i.classList.toggle('lp-vacio', r.importe == null);
    tr.querySelector('.lp-sit').innerHTML = r.situacion.map(function (s) { return '<span class="' + (s.tono === 'rojo' ? 'lp-rojo' : s.tono === 'verde' ? 'lp-verde' : '') + '">' + esc(s.texto) + '</span>'; }).join('<br>');
  }

  function marcarInicial() {
    estado.marcas = {};
    estado.res.filas.forEach(function (r) { estado.marcas[r.clave] = !!r.marcable && !r.dos && !r.fallo; });   /* con dos asuntos del curso, o si el pago no salió (fila 1034), no se marca solo */
    estado.vistos = {};
    estado.res.filas.forEach(function (r) { estado.vistos[r.clave] = { cuenta: r.cuenta, importe: r.importe }; });
  }

  async function volverALeer() {
    var res = await D().leer(estado.a.nombre);
    if (!res) return null;
    var antes = estado.marcas || {};
    estado.res = res;
    marcarInicial();
    res.filas.forEach(function (r) { if (r.clave in antes) estado.marcas[r.clave] = !!antes[r.clave] && !!r.marcable; });   /* lo que se marcó o desmarcó a mano se queda */
    return res;
  }

  /* El nombre actual del dato (los datos se guardan por su id; el nombre solo sirve para llegar a `DatosDelAsunto.guardar`). */
  function nombreDe(id) { var p = Campos.propioDe(id, App.E.campos); return p ? p.nombre : ''; }

  async function guardarCelda(tr, cual, texto) {
    var r = porClave(tr.dataset.clave), campo = estado.res.cfg[cual], nombre = nombreDe(campo);
    var el = tr.querySelector(cual === 'cuenta' ? '.lp-cuenta' : '.lp-importe');
    if (!nombre) { U.aviso('No encuentro el dato «' + (cual === 'cuenta' ? 'cuenta bancaria' : 'importe') + '» del tipo.', 'ambar'); return; }
    var a = ((App.E.listaAbiertos || []).filter(function (x) { return x.nombre === r.clave; })[0]);
    if (!a) return;
    var antes = r.marcable;
    try {
      var g = await DatosDelAsunto.guardar(a, nombre, texto);
      if (!g.ok) { el.classList.add('lp-mal'); el.title = g.aviso || ''; return; }
      el.classList.remove('lp-mal'); el.title = '';
      var res = await volverALeer();
      if (!res) return;
      var n = porClave(r.clave);
      if (n) { if (!antes && n.marcable) estado.marcas[n.clave] = true; pintarFila(tr, n); if (cual === 'cuenta') el.value = cuentaEnGrupos(n.cuenta); else el.value = importeEscrito(n.importe); }
      totales();
    } catch (e) { U.fallo('No he podido guardar el dato en el asunto', e); }
  }

  function enganchar(cuerpo) {
    Array.prototype.forEach.call(cuerpo.querySelectorAll('tbody tr'), function (tr) {
      var r = porClave(tr.dataset.clave);
      if (!r) return;
      pintarFila(tr, r);
      tr.querySelector('.lp-marca').onchange = function () { estado.marcas[r.clave] = this.checked; totales(); };
      tr.querySelector('.lp-cuenta').onchange = function () { guardarCelda(tr, 'cuenta', this.value); };
      tr.querySelector('.lp-importe').onchange = function () { guardarCelda(tr, 'importe', this.value); };
    });
    totales();
  }

  async function pulsarHacer() {
    var ok = document.getElementById('cuadro-aceptar'), a = estado.a;   /* `estado` se vacía al cerrarse el cuadro */
    var marcadas = estado.res.filas.filter(function (r) { return estado.marcas[r.clave] && r.marcable; }).map(function (r) { return r.clave; });
    if (!marcadas.length) return;
    ok.disabled = true;
    try {
      var r = await ListadoPagoHacer.hacer(a.nombre, marcadas, estado.vistos);
      if (!r.ok) {
        await volverALeer();
        var cuerpo = document.getElementById('cuadro-cuerpo');
        if (cuerpo) {
          cuerpo.innerHTML = cuerpoHTML(estado.res); enganchar(cuerpo);
          var f2 = document.getElementById('lp-fallo');
          if (f2) f2.innerHTML = '<p class="lp-rojo">No se ha hecho el listado: ' + esc(r.motivos.join(' ')) + ' La tabla está al día.</p>';
        }
        ok.disabled = false; ok.onclick = pulsarHacer; totales();
        return;
      }
      var cerrar = document.getElementById('cuadro-cancelar');
      if (cerrar) cerrar.click();
      U.aviso('Listado hecho y guardado en este asunto.', 'bueno');
      if (window.FichaDocumentos) { try { FichaDocumentos.pintar(a); } catch (e1) { /* solo pintar */ } }   /* que la carpeta ya lo enseñe */
      if (r.fallos && r.fallos.length) U.aviso('No he podido marcar la tarea de ' + r.fallos.join(', ') + '. Se vuelve a intentar al abrir la tabla.', 'ambar');
      try { var h = await a.handle.getFileHandle(r.doc); if (window.Visor) Visor.abrir(h, r.doc, { asunto: a, carpeta: a.handle }); }
      catch (e2) { U.accesorio('El listado está guardado, pero no he podido abrirlo', e2); }
    } catch (e) { U.fallo('No he podido hacer el listado', e); ok.disabled = false; }
  }

  /* Abre la tabla del asunto colectivo `a`. */
  async function abrir(a) {
    if (window.SoloConsulta && SoloConsulta.activo()) { U.aviso('Solo consulta: no se puede preparar el listado.', 'ambar'); return; }
    var res = await D().leer(a.nombre);
    if (!res) return;
    if (!res.curso) { await U.preguntar('Falta el curso', '<p>Este asunto no tiene «Curso Abono AITE». Ponlo en «Datos» y vuelve a abrir la tabla.</p>', 'Entendido', true); return; }
    estado = { a: a, res: res };
    marcarInicial();
    var fallos = [];
    try { fallos = await ListadoPagoHacer.reintentarMarcas(res); } catch (e) { fallos = []; }
    if (fallos.length) U.aviso('No he podido marcar la tarea de ' + fallos.join(', ') + '.', 'ambar');
    var espera = U.preguntar('Listado para el pago · curso ' + res.curso, cuerpoHTML(res), 'Hacer el listado', false, 'Cerrar');
    var cuadro = document.querySelector('#capa .cuadro');
    if (cuadro) cuadro.classList.add('cuadro-ancho');
    var ok = document.getElementById('cuadro-aceptar');
    if (!res.filas.length) { ok.classList.add('oculto'); } else { ok.classList.remove('oculto'); ok.onclick = pulsarHacer; }
    enganchar(document.getElementById('cuadro-cuerpo'));
    await espera;
    if (cuadro) cuadro.classList.remove('cuadro-ancho');
    ok.classList.remove('oculto'); ok.disabled = false;
    estado = null;
    if (window.AsuntoSinHitos) AsuntoSinHitos.repintar();
  }

  return { abrir: abrir, _estado: function () { return estado; } };
})();
window.ListadoPagoTabla = ListadoPagoTabla;
