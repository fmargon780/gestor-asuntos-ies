/* ============================================================
   molde-nuevo-pantalla.js — Herramientas → «Pasar los tipos al molde nuevo»
   (fila 787, docs/787-PASAR-LOS-TIPOS-AL-MOLDE-NUEVO.md).

   Al abrir el bloque enseña, sin cambiar nada, lo que va a cambiar (js/molde-nuevo.js). «Pasarlos» pide
   confirmación y lo hace todo de una vez (js/molde-nuevo-aplicar.js). Una vez hecho, el bloque ya no sale.
   Con «solo consulta» el botón no sale.
   ============================================================ */
var MoldeNuevoPantalla = (function () {

  var M = MoldeNuevo, pl = M.pl;

  function $(id) { return document.getElementById(id); }
  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function lista(items) { return items.length ? '<ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '<p class="suave">Nada.</p>'; }

  function aHTML(r) {
    var conGuia = r.conGuia.map(function (x) {
      return '«' + esc(x.tipo) + '»: ' + pl(x.tareas, 'tarea', 'tareas') + (x.copiadaDe ? ' (la guía de «' + esc(x.copiadaDe) + '»)' : '') + (x.sustituye ? ' (sustituye a la que tenía)' : '');
    });
    return '<p>Pasan <strong>' + pl(r.sinHitos, 'tipo', 'tipos') + '</strong> a «Sin hitos»: ' + pl(r.conGuia.length, 'con su guía', 'con su guía') + ' y ' +
      pl(r.vacia.length, 'con la guía vacía', 'con la guía vacía') + '. Los asuntos nuevos de esos tipos nacen como lista de tareas.</p>' +
      '<h4>Pasan con su guía nueva</h4>' + lista(conGuia) +
      '<h4>Pasan con la guía vacía (se escribe el primer día que se usen)</h4>' + lista(r.vacia.map(esc).map(function (x) { return '«' + x + '»'; })) +
      '<h4>Se unen tipos de asunto</h4>' + lista(r.unirTipos.map(function (u) {
        return '«' + esc(u.desaparece) + '» con «' + esc(u.seQueda) + '» (' + pl(u.abiertos, 'asunto abierto cambia', 'asuntos abiertos cambian') + ' de carpeta)';
      })) +
      '<h4>Tipos de documento</h4>' + lista([].concat(
        r.tiposDocumentoNuevos.length ? ['Se crean: ' + r.tiposDocumentoNuevos.map(function (x) { return '«' + esc(x) + '»'; }).join(', ')] : [],
        r.unirTiposDocumento.map(function (u) { return 'Se une «' + esc(u.desaparece) + '» con «' + esc(u.seQueda) + '»'; }),
        r.tiposDocumentoCambian ? [pl(r.tiposDocumentoCambian, 'plantilla o correo cambia', 'plantillas o correos cambian') + ' de tipo de documento'] : [],
        r.tiposDocumentoQuitan.map(function (x) { return 'Se quita «' + esc(x) + '» (va a la papelera)'; }))) +
      '<h4>Se ponen</h4>' + lista([pl(r.recorridos, 'recorrido', 'recorridos') + ' de tipos de documento que no tienen ninguno',
        pl(r.camposNuevos, 'dato nuevo', 'datos nuevos') + ' del asunto y ' + pl(r.camposColgados, 'dato colgado', 'datos colgados') + ' de sus tipos',
        pl(r.esperasNuevas.length, 'persona nueva', 'personas nuevas') + ' en «A quién esperamos»' + (r.esperasNuevas.length ? ': ' + r.esperasNuevas.map(esc).join(', ') : '')]) +
      '<h4>Correos</h4>' + lista([pl(r.correosCambian, 'correo cambia', 'correos cambian'), pl(r.correosNuevos, 'correo nuevo', 'correos nuevos')]) +
      (r.siguenUsando.length ? '<h4>Se queda por ahora</h4>' + lista(r.siguenUsando.map(esc)) : '') +
      '<h4>No encontrado</h4>' + lista(r.noEncontrado.map(esc)) +
      '<h4>Se salta</h4>' + lista(r.saltadas.map(esc)) +
      '<p class="explica">Antes de pasarlos se guarda una copia de las guías. Los asuntos abiertos no cambian: solo los nuevos. Esto no se puede repetir.</p>';
  }

  async function mirar() {
    var salida = $('molde-nuevo-salida');
    if (!salida || salida.dataset.mirando) return;
    salida.dataset.mirando = '1';
    salida.innerHTML = '<p class="suave">Mirando los tipos…</p>';
    try {
      var r = await MoldeNuevo.calcular();
      var consulta = window.SoloConsulta && SoloConsulta.activo();
      salida.innerHTML = '<div class="aviso aviso-ambar">Es solo lo que va a cambiar: todavía no se ha cambiado nada.</div><div class="molde-nuevo-informe">' + aHTML(r) + '</div>' +
        (consulta ? '' : '<button type="button" class="boton boton-principal" id="btn-molde-nuevo">Pasarlos</button>');
      if ($('btn-molde-nuevo')) $('btn-molde-nuevo').onclick = pasar;
    } catch (e) {
      salida.innerHTML = '';
      U.fallo('No he podido preparar el paso al molde nuevo', e);
    }
    delete salida.dataset.mirando;
  }

  async function pasar() {
    var boton = $('btn-molde-nuevo');
    var ok = await U.preguntar('Pasar los tipos al molde nuevo',
      '<p>Se guarda una copia de las guías y se pasan de una vez los tipos de la lista: sus asuntos nuevos nacerán como lista de tareas, se unen los tipos repetidos y se ponen los datos, recorridos y correos que dice la lista.</p>' +
      '<p>Los asuntos abiertos no cambian. Esto no se puede repetir.</p>', 'Pasarlos');
    if (!ok) return;
    try {
      var r = await U.mientrasGuarda(boton, function () { return MoldeNuevoAplicar.aplicar(); });
      var texto = 'Hecho: ' + pl(r.sinHitos, 'tipo pasa', 'tipos pasan') + ' al molde nuevo, con ' + pl(r.tareas, 'tarea escrita', 'tareas escritas') + ' en ' + pl(r.guias, 'guía', 'guías') +
        (r.tiposUnidos ? '; ' + pl(r.tiposUnidos, 'tipo unido', 'tipos unidos') : '') + '.';
      U.aviso(texto, r.avisos.length ? 'ambar' : 'bueno');
      var salida = $('molde-nuevo-salida');
      if (salida) salida.innerHTML = '<p class="explica">' + esc(texto) + ' La copia de las guías de antes está en la carpeta de ajustes.</p>' +
        (r.avisos.length ? '<h4>Avisos</h4>' + lista(r.avisos.map(esc)) : '');
    } catch (e) {
      U.fallo('No he podido pasar los tipos al molde nuevo', e);
    }
  }

  function bloque() {
    if ($('bloque-molde-nuevo')) return;
    var pantalla = $('ajustes-tab-mantenimiento');
    if (!pantalla) return;
    var d = document.createElement('details');
    d.className = 'bloque-ajustes';
    d.id = 'bloque-molde-nuevo';
    d.innerHTML = '<summary><span class="bloque-titulo">Pasar los tipos al molde nuevo</span>' +
      '<span class="bloque-pie">Pasa de una vez los tipos de asunto a la lista de tareas; antes enseña qué cambia</span></summary>' +
      '<div class="bloque-cuerpo"><div id="molde-nuevo-salida"></div></div>';
    pantalla.appendChild(d);
    d.addEventListener('toggle', function () { if (d.open) mirar(); });
  }

  function crear(alEntrar) {
    if (window.MoldeNuevo && MoldeNuevo.aplicado()) {
      /* Ya pasado: al volver a entrar en Herramientas el bloque se quita (mientras tanto sigue el «Hecho: …»). */
      var viejo = $('bloque-molde-nuevo');
      if (alEntrar && viejo) viejo.remove();
      return;
    }
    if (window.Gestor && window.Gestor.carpetaGestor()) bloque();
  }

  function enganchar() {
    if (!window.Gestor) return;
    window.Gestor.alRefrescar.push(function () {
      if (App.pantallaALaVista && !App.pantallaALaVista('ajustes') && !App.pantallaALaVista('herramientas')) return;
      if (!MoldeNuevo.marcaLeida() && window.Gestor.carpetaGestor()) { MoldeNuevo.leerMarca().then(crear); return; }
      crear();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enganchar);
  else enganchar();

  return { crear: crear, aHTML: aHTML };
})();
window.MoldeNuevoPantalla = MoldeNuevoPantalla;
