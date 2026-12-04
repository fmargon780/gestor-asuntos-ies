/* ============================================================
   campos-manual-nuevo.js — el formulario de un campo nuevo, el último paso de
   crear un campo (fila 528, docs/528-LISTA-DE-CAMPOS.md, punto 6 y 9; fila 838,
   docs/838-VENTANA-DE-ELEGIR-CAMPO.md).

   Lo usan, a través de `CamposCrearPasos` (js/campos-crear-pasos.js), la
   pantalla «Campos» de Ajustes y la ventana de elegir un campo. Pide:
   Nombre (ya escrito), «Qué es» (obligatorio: una línea para que otros lo
   encuentren y no lo repitan), la clase de dato (texto, lista, fecha, importe,
   número; si es lista, sus opciones), «De qué trata» (los grupos, de entrada
   «Del trámite») y, si es «Del trámite», la materia. «Cuándo se pide» NO se
   decide aquí: lo decide cada tipo de asunto.

   CamposManualNuevo.pintar(caja, { nombre, textoCrear, existentes(), materias(),
     alCrear(propio), alCancelar() }) guarda el campo en `campos.json` por su cola
   (`App.enFila`, `Campos.guardarPropios`) y avisa.
   ============================================================ */
var CamposManualNuevo = (function () {

  function opcionesHtml(valores, elegido) {
    return valores.map(function (v) {
      return '<option value="' + U.escapar(v.id) + '"' + (v.id === elegido ? ' selected' : '') + '>' + U.escapar(v.nombre) + '</option>';
    }).join('');
  }

  /* `actual`: el nombre que ya tiene el campo que se cambia. Si el nombre NO cambia no se mira si está repetido (otro campo
     puede llamarse igual, p. ej. «Curso» calculado y «Curso» del Centro de datos); si cambia, se mira contra los demás. */
  function validar(nombre, existentes, actual) {
    var n = String(nombre || '').trim();
    if (!n) return 'Ponle un nombre.';
    if (actual !== undefined && U.normalizar(n) === U.normalizar(String(actual || '').trim())) return '';
    if (/[{}:|]/.test(n)) return 'El nombre no puede llevar llaves, dos puntos ni barras.';
    var q = U.normalizar(n);
    if ((existentes || []).some(function (c) { return U.normalizar(c.nombre) === q; })) return 'Ya hay un campo con ese nombre.';
    return '';
  }

  var QUE_FALTA = 'Escribe en una línea qué es: así otros lo encuentran y no lo repiten.';

  function pintar(caja, ctx) {
    var grupos = CamposLista.GRUPOS_GUARDABLES.map(function (g) { return { id: g, nombre: g }; });
    var clases = CamposClases.CLASES.map(function (c) { return { id: c.id, nombre: c.nombre }; });
    var materias = (ctx.materias ? ctx.materias() : []).map(function (m) { return { id: m, nombre: m }; });
    caja.innerHTML =
      '<div class="campo-manual-nuevo">' +
      '<h3 class="campo-manual-titulo">Campo nuevo</h3>' +
      '<label class="etiqueta" for="cmn-nombre">Nombre</label>' +
      '<input id="cmn-nombre" class="campo" autocomplete="off" value="' + U.escapar(ctx.nombre || '') + '">' +
      '<label class="etiqueta" for="cmn-que">Qué es (una línea; el buscador también busca aquí)</label>' +
      '<input id="cmn-que" class="campo" autocomplete="off" placeholder="Por ejemplo: dinero que se cobra por expedir el certificado">' +
      '<label class="etiqueta" for="cmn-clase">Qué clase de dato es</label>' +
      '<select id="cmn-clase" class="campo">' + opcionesHtml(clases, 'texto') + '</select>' +
      '<div id="cmn-opciones-caja" class="oculto"><label class="etiqueta" for="cmn-opciones">Opciones de la lista, separadas por comas</label>' +
      '<input id="cmn-opciones" class="campo" autocomplete="off" placeholder="Por ejemplo: Beca, Traslado, Otros"></div>' +
      '<label class="etiqueta" for="cmn-grupo">De qué trata</label>' +
      '<select id="cmn-grupo" class="campo">' + opcionesHtml(grupos, 'Del trámite') + '</select>' +
      '<div id="cmn-materia-caja"><label class="etiqueta" for="cmn-materia">Materia</label>' +
      '<select id="cmn-materia" class="campo"><option value="">Sin materia</option>' + opcionesHtml(materias, '') + '</select>' +
      '<p class="suave pequeno">Las materias nuevas se crean en Ajustes › El centro › Campos.</p></div>' +
      '<p class="suave pequeno">Se escribe en cada asunto. Queda en la lista para todas las plantillas.</p>' +
      '<div id="cmn-error" class="aviso-ambar oculto" role="alert"></div>' +
      '<div class="fila-botones"><button type="button" class="boton principal" id="cmn-crear">' + U.escapar(ctx.textoCrear || 'Crear y poner') + '</button>' +
      '<button type="button" class="boton" id="cmn-cancelar">← Volver</button></div></div>';

    function $(id) { return caja.querySelector('#' + id); }
    function error(t) { var e = $('cmn-error'); e.textContent = t || ''; e.classList.toggle('oculto', !t); }
    $('cmn-clase').onchange = function () { $('cmn-opciones-caja').classList.toggle('oculto', $('cmn-clase').value !== 'lista'); };
    $('cmn-grupo').onchange = function () { $('cmn-materia-caja').classList.toggle('oculto', $('cmn-grupo').value !== 'Del trámite'); };
    $('cmn-cancelar').onclick = function () { caja.innerHTML = ''; if (ctx.alCancelar) ctx.alCancelar(); };
    $('cmn-crear').onclick = async function () {
      var existentes = ctx.existentes ? ctx.existentes() : [];
      var nombre = $('cmn-nombre').value.trim(), clase = $('cmn-clase').value, que = $('cmn-que').value.trim();
      var valores = clase === 'lista' ? $('cmn-opciones').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
      var fallo = validar(nombre, existentes) || (!que ? QUE_FALTA : '') || (clase === 'lista' && !valores.length ? 'Escribe al menos una opción para la lista.' : '');
      if (fallo) { error(fallo); return; }
      var grupo = $('cmn-grupo').value, materia = grupo === 'Del trámite' ? $('cmn-materia').value : '';
      var nuevo = { id: 'p' + Date.now() + Math.floor(Math.random() * 1000), nombre: nombre, clase: clase, valores: valores, grupo: grupo, que: que };
      if (materia) nuevo.materia = materia;
      try {
        App.E.campos = await App.enFila('campos.json', function () {
          return Campos.guardarPropios(App.E.gestor, function (propios) { return propios.concat([nuevo]); });
        });
      } catch (e) { error('No he podido guardarlo: ' + U.mensajeDeError(e)); return; }
      U.aviso('Campo «' + nombre + '» creado.', 'bueno');
      caja.innerHTML = '';
      if (ctx.alCrear) ctx.alCrear(nuevo);
    };
    $('cmn-que').focus();
  }

  return { pintar: pintar, validar: validar, QUE_FALTA: QUE_FALTA };
})();
window.CamposManualNuevo = CamposManualNuevo;
