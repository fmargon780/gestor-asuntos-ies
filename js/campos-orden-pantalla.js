/* ============================================================
   campos-orden-pantalla.js — Herramientas → «Poner en orden los campos»
   (fila 860, docs/860-PONER-EN-ORDEN-LOS-CAMPOS.md).

   Al abrir el bloque enseña, sin cambiar nada, lo que va a cambiar (js/campos-orden.js): cuántos campos cambian de grupo, cuántos
   reciben su «Qué es», qué materias se crean y qué parejas se unen (con cuál se queda). «Ponerlos en orden» pide confirmación y lo
   hace todo de una vez (js/campos-orden-aplicar.js); «Cancelar» cierra el bloque sin tocar nada. Una vez hecho, el bloque ya no sale.
   Con «solo consulta» el botón no sale. Como el de pasar los tipos al molde nuevo (fila 787).
   ============================================================ */
var CamposOrdenPantalla = (function () {

  var O = CamposOrden, pl = O.pl;

  function $(id) { return document.getElementById(id); }
  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function lista(items) { return items.length ? '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '<p class="suave">Nada.</p>'; }

  function aHTML(r) {
    var campos = r.cambios.length + r.calculados.length;
    return '<p>Cambian <strong>' + pl(campos, 'campo', 'campos') + '</strong> del centro: ' + pl(r.grupoCambia, 'cambia de grupo', 'cambian de grupo') + ' y ' +
      pl(r.queNuevo, 'recibe su «Qué es»', 'reciben su «Qué es»') + '.</p>' +
      '<h4>Materias que se crean</h4>' + lista(r.materiasNuevas.map(function (m) { return '«' + esc(m) + '»'; })) +
      '<h4>Se unen campos repetidos</h4>' + lista(r.uniones.map(function (u) {
        return '«' + esc(u.va.nombre) + '» se une con «' + esc(u.queda.nombre) + '»' + (u.queda.origen === 'app' ? ' (el que trae la app)' : '') + ': <strong>se queda «' + esc(u.queda.nombre) + '»</strong>.' +
          (u.motivo ? ' <span class="suave">' + esc(u.motivo) + '</span>' : '');
      })) +
      '<h4>No tocaré</h4>' + lista(r.noTocados.map(esc)) +
      '<p class="explica">Las plantillas, los valores de los asuntos y los tipos que usaban el campo que desaparece pasan al que se queda. Esto no se puede repetir.</p>';
  }

  async function mirar() {
    var salida = $('orden-campos-salida');
    if (!salida || salida.dataset.mirando) return;
    salida.dataset.mirando = '1';
    salida.innerHTML = '<p class="suave">Mirando los campos…</p>';
    try {
      var datos = await CamposOrden.leerDatos();
      var r = CamposOrden.calcular(datos, await Campos.leer(App.E.gestor), (window.Plantillas && Plantillas.HUECOS) || []);
      var consulta = window.SoloConsulta && SoloConsulta.activo();
      salida.innerHTML = '<div class="aviso aviso-ambar">Es solo lo que va a cambiar: todavía no se ha cambiado nada.</div><div class="orden-campos-informe">' + aHTML(r) + '</div>' +
        (consulta ? '' : '<div class="fila-botones"><button type="button" class="boton boton-principal" id="btn-orden-campos">Ponerlos en orden</button>' +
          '<button type="button" class="boton" id="btn-orden-campos-cancelar">Cancelar</button></div>');
      if ($('btn-orden-campos')) $('btn-orden-campos').onclick = poner;
      if ($('btn-orden-campos-cancelar')) $('btn-orden-campos-cancelar').onclick = cancelar;
    } catch (e) {
      salida.innerHTML = '';
      U.fallo('No he podido preparar el orden de los campos', e);
    }
    delete salida.dataset.mirando;
  }

  function cancelar() {
    var d = $('bloque-orden-campos'), salida = $('orden-campos-salida');
    if (salida) salida.innerHTML = '';
    if (d) d.open = false;
  }

  async function poner() {
    var boton = $('btn-orden-campos');
    var ok = await U.preguntar('Poner en orden los campos',
      '<p>Cada campo del centro recibirá su grupo, su materia y su «Qué es», y se unirán los campos repetidos de la lista.</p>' +
      '<p>Los campos cambiados a mano no se tocan. Esto no se puede repetir.</p>', 'Ponerlos en orden');
    if (!ok) return;
    try {
      var r = await U.mientrasGuarda(boton, function () { return CamposOrdenAplicar.aplicar(); });
      var texto = 'Hecho: ' + pl(r.campos, 'campo puesto', 'campos puestos') + ' en su grupo' + (r.unidos ? ' y ' + pl(r.unidos, 'pareja unida', 'parejas unidas') : '') + '.';
      U.aviso(texto, r.avisos.length ? 'ambar' : 'bueno');
      var salida = $('orden-campos-salida');
      if (salida) salida.innerHTML = '<p class="explica">' + esc(texto) + '</p>' +
        (r.noTocados.length ? '<h4>No he tocado</h4>' + lista(r.noTocados.map(esc)) : '') +
        (r.avisos.length ? '<h4>Avisos</h4>' + lista(r.avisos.map(esc)) : '');
    } catch (e) {
      U.fallo('No he podido poner en orden los campos', e);
    }
  }

  function bloque() {
    if ($('bloque-orden-campos')) return;
    var pantalla = $('ajustes-tab-mantenimiento');
    if (!pantalla) return;
    var d = document.createElement('details');
    d.className = 'bloque-ajustes';
    d.id = 'bloque-orden-campos';
    d.innerHTML = '<summary><span class="bloque-titulo">Poner en orden los campos</span>' +
      '<span class="bloque-pie">Da a cada campo su grupo, su materia y su «Qué es», y une los repetidos; antes enseña qué cambia</span></summary>' +
      '<div class="bloque-cuerpo"><div id="orden-campos-salida"></div></div>';
    pantalla.appendChild(d);
    d.addEventListener('toggle', function () { if (d.open) mirar(); });
  }

  function crear(alEntrar) {
    if (window.CamposOrden && CamposOrden.aplicado()) {
      /* Ya hecho: al volver a entrar en Herramientas el bloque se quita (mientras tanto sigue el «Hecho: …»). */
      var viejo = $('bloque-orden-campos');
      if (alEntrar && viejo) viejo.remove();
      return;
    }
    if (window.Gestor && window.Gestor.carpetaGestor()) bloque();
  }

  function enganchar() {
    if (!window.Gestor) return;
    window.Gestor.alRefrescar.push(function () {
      if (App.pantallaALaVista && !App.pantallaALaVista('ajustes') && !App.pantallaALaVista('herramientas')) return;
      if (!CamposOrden.marcaLeida() && window.Gestor.carpetaGestor()) { CamposOrden.leerMarca().then(crear); return; }
      crear();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enganchar);
  else enganchar();

  return { crear: crear, aHTML: aHTML };
})();
window.CamposOrdenPantalla = CamposOrdenPantalla;
