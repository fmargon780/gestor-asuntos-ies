/* ============================================================
   campos-cambiar-panel.js — el botón «Cambiar» de un campo creado por el centro, en el panel de la derecha de
   Ajustes › El centro › Campos (fila 859, docs/859-CAMBIAR-Y-UNIR-CAMPOS.md; el panel es el de la fila 838).

   Al pulsarlo, el panel pasa a casillas: nombre, «Qué es», grupo, materia y, en un campo manual, la clase y las
   opciones de la lista (una por línea, cada una con su «Quitar»). En uno hecho a partir de otros, «Cambiar cómo se
   calcula…» abre el editor con el que se creó. Antes de guardar sale lo que cambia:
   «Se cambiará en N plantillas» (con la lista) y los valores de los asuntos que no encajan en la clase nueva.

   `CamposCambiarPanel.abrir(caja, campo, ctx)`: `campo` es el de `CamposLista.reunir`; `ctx`: el de `CamposListaDetalle`
   ({ lista(), recargar(), elegir(id) }). Las cuentas, en `CamposCambiarPlan`; lo que se escribe, en `CamposCambiarAplicar`.
   ============================================================ */
var CamposCambiarPanel = (function () {

  function esc(t) { return U.escapar(String(t === undefined || t === null ? '' : t)); }
  function asuntos() { return (App.E.registro && App.E.registro.asuntos) || {}; }

  /* Los Word que no se han podido escribir: ámbar fijo con «Reintentar» (el resto ya está cambiado). */
  function avisarPendientes(pendientes, plan, alTerminar) {
    if (!pendientes || !pendientes.length) return;
    var que = pendientes.map(function (p) { return p.nombres.join(', ') + (p.motivo ? ' (' + p.motivo + ')' : ''); }).join('; ');
    U.aviso('El campo ya está cambiado, pero no he podido escribir el nombre nuevo en estas plantillas de Word: ' + que, 'ambar', {
      boton: 'Reintentar', fijo: true,
      alPulsar: async function () {
        var quedan = await CamposCambiarTextos.reintentar(pendientes, plan);
        if (quedan.length) avisarPendientes(quedan, plan, alTerminar);
        else { U.aviso('Plantillas de Word cambiadas.', 'bueno'); if (alTerminar) alTerminar(); }
      }
    });
  }

  function filaOpcion(texto, orig) {
    return '<div class="ced-opcion"' + (orig === null ? '' : ' data-orig="' + esc(orig) + '"') + '>' +
      '<input class="campo ced-op-texto" aria-label="Opción de la lista" autocomplete="off" value="' + esc(texto) + '">' +
      '<button type="button" class="boton ced-op-quitar">Quitar</button><span class="ced-op-aviso aviso-ambar oculto" role="alert"></span></div>';
  }

  function formulario(campo, materias) {
    var esPropio = !!campo.propioId;
    var clases = CamposClases.CLASES.map(function (c) { return '<option value="' + c.id + '"' + (c.id === campo.clase ? ' selected' : '') + '>' + esc(c.nombre) + '</option>'; }).join('');
    var ops = (campo.opciones || []).map(function (o) { return filaOpcion(o, o); }).join('') || filaOpcion('', null);
    return '<div class="campos-editar"><h4>Cambiar «' + esc(campo.nombre) + '»</h4>' +
      '<label class="etiqueta" for="ced-nombre">Nombre</label><input id="ced-nombre" class="campo" autocomplete="off" value="' + esc(campo.nombre) + '">' +
      '<label class="etiqueta" for="ced-que">Qué es</label>' +
      '<input id="ced-que" class="campo" autocomplete="off" value="' + esc(campo.que) + '" placeholder="Una línea que diga qué es">' +
      '<label class="etiqueta" for="ced-grupo">De qué trata</label>' +
      '<select id="ced-grupo" class="campo">' + CamposLista.GRUPOS_GUARDABLES.map(function (g) { return '<option' + (g === campo.grupo ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' +
      '<div id="ced-materia-caja"' + (campo.grupo === 'Del trámite' ? '' : ' class="oculto"') + '><label class="etiqueta" for="ced-materia">Materia</label>' +
      '<select id="ced-materia" class="campo"><option value="">Sin materia</option>' + materias.map(function (m) { return '<option' + (m === campo.materia ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div>' +
      (esPropio ? '<label class="etiqueta" for="ced-clase">Qué clase de dato es</label><select id="ced-clase" class="campo">' + clases + '</select>' +
        '<div id="ced-opciones-caja"' + (campo.clase === 'lista' ? '' : ' class="oculto"') + '><label class="etiqueta">Opciones de la lista, una por línea</label>' +
        '<div id="ced-opciones">' + ops + '</div><button type="button" class="boton" id="ced-anadir-opcion">+ Añadir opción</button></div>'
        : '<div><button type="button" class="boton" id="ced-receta">Cambiar cómo se calcula…</button></div>') +
      '<div id="ced-error" class="aviso-ambar oculto" role="alert"></div>' +
      '<div class="fila-botones"><button type="button" class="boton principal" id="ced-guardar">Guardar los cambios</button>' +
      '<button type="button" class="boton" id="ced-cancelar">Cancelar</button></div></div>';
  }

  function abrir(caja, campo, ctx) {
    var materias = CamposMaterias.de(App.E.campos);
    if (campo.materia && materias.indexOf(campo.materia) === -1) materias = materias.concat([campo.materia]);
    caja.innerHTML = formulario(campo, materias);
    function $(id) { return caja.querySelector('#' + id); }
    function error(t) { var e = $('ced-error'); e.textContent = t || ''; e.classList.toggle('oculto', !t); }
    var clave = campo.propioId ? Campos.claveDeCampo({ origen: 'propio', id: campo.propioId }) : '';

    $('ced-grupo').onchange = function () { $('ced-materia-caja').classList.toggle('oculto', $('ced-grupo').value !== 'Del trámite'); };
    $('ced-cancelar').onclick = function () { ctx.recargar(); };
    if (campo.propioId) {
      $('ced-clase').onchange = function () { $('ced-opciones-caja').classList.toggle('oculto', $('ced-clase').value !== 'lista'); };
      $('ced-anadir-opcion').onclick = function () {
        $('ced-opciones').insertAdjacentHTML('beforeend', filaOpcion('', null));
        var nuevas = $('ced-opciones').querySelectorAll('.ced-op-texto'); nuevas[nuevas.length - 1].focus();
      };
      /* «Quitar»: una opción que algún asunto tiene elegida no se quita. */
      $('ced-opciones').onclick = function (ev) {
        var b = ev.target.closest && ev.target.closest('.ced-op-quitar');
        if (!b) return;
        var fila = b.parentNode, orig = fila.getAttribute('data-orig');
        var n = orig === null ? 0 : CamposCambiarPlan.conLaOpcion(asuntos(), clave, orig).length;
        if (n) { var a = fila.querySelector('.ced-op-aviso'); a.textContent = CamposCambiarPlan.textoLaTienen(n) + ': no se quita.'; a.classList.remove('oculto'); return; }
        fila.parentNode.removeChild(fila);
      };
    } else {
      $('ced-receta').onclick = function () { abrirReceta(caja, campo, ctx); };
    }

    $('ced-guardar').onclick = async function () {
      error('');
      var nombre = $('ced-nombre').value.trim(), que = $('ced-que').value.trim(), grupo = $('ced-grupo').value;
      var fallo = CamposManualNuevo.validar(nombre, ctx.lista().filter(function (x) { return x.id !== campo.id; }), campo.nombre) || (!que ? CamposManualNuevo.QUE_FALTA : '');
      var clase = campo.propioId ? $('ced-clase').value : '', op = { error: '', valores: [], cambiadas: [], quitadas: [] };
      if (!fallo && clase && clase !== campo.clase && window.ListadoPagoProtege && ListadoPagoProtege.usaListado(campo.propioId)) fallo = 'No se puede cambiar la clase: lo usa el listado para el pago.';   /* fila 1033 */
      if (!fallo && clase === 'lista') {
        var filas = Array.prototype.map.call($('ced-opciones').querySelectorAll('.ced-opcion'), function (f) {
          return { orig: f.hasAttribute('data-orig') ? f.getAttribute('data-orig') : null, texto: f.querySelector('.ced-op-texto').value };
        });
        op = CamposCambiarPlan.opciones(campo.clase === 'lista' ? campo.opciones : [], filas);
        fallo = op.error;
        if (!fallo) {
          var enUso = op.quitadas.filter(function (q) { return CamposCambiarPlan.conLaOpcion(asuntos(), clave, q).length; })[0];
          if (enUso) fallo = '«' + enUso + '»: ' + CamposCambiarPlan.textoLaTienen(CamposCambiarPlan.conLaOpcion(asuntos(), clave, enUso).length) + ': no se quita.';
        }
      }
      if (fallo) { error(fallo); return; }
      var cambios = { nombre: nombre, que: que, grupo: grupo, materia: grupo === 'Del trámite' ? $('ced-materia').value : '', clase: clase, valores: op.valores, opciones: op };
      var plan = CamposCambiarPlan.planDeCambio(campo, { nombre: nombre, cambiadas: op.cambiadas });
      var cuerpo = '';
      try {
        if (CamposCambioMarcas.cambiaElNombre(plan) || plan.opciones.length) {
          var u = await CamposCambiarTextos.usos(plan);
          if (u.total || u.otros.length) cuerpo += CamposCambiarResumen.usos(u);
        }
        if (clase && clase !== campo.clase) {
          cuerpo += CamposCambiarResumen.noEncajan(CamposCambiarPlan.noEncajan(asuntos(), clave, clase, op.valores), CamposClases.nombreDe(clase));
        }
      } catch (e) { error('No he podido mirar dónde se usa: ' + U.mensajeDeError(e)); return; }
      if (cuerpo && !(await U.preguntar('Guardar los cambios', cuerpo, 'Guardar los cambios'))) return;
      U.mientrasGuarda($('ced-guardar'), async function () {
        var r;
        try { r = await CamposCambiarAplicar.cambiar(campo, cambios); }
        catch (e) { U.fallo('No he podido cambiar el campo', e); return; }
        U.aviso('Campo «' + nombre + '» cambiado.', 'bueno');
        avisarPendientes(r.pendientes, plan, ctx.recargar);
        await ctx.recargar();
      });
    };
    $('ced-nombre').focus();
  }

  /* Un campo hecho a partir de otros: el editor con el que se creó, con su receta. */
  function abrirReceta(caja, campo, ctx) {
    var existente = ((App.E.campos && App.E.campos.calculados) || []).filter(function (c) { return c.id === campo.calculadoId; })[0];
    if (!existente) { U.aviso('El campo ya no está.', 'malo'); return; }
    caja.querySelector('.campos-editar').classList.add('oculto');
    var hueco = document.createElement('div');
    caja.appendChild(hueco);
    var plan = null;
    CamposCalculadosEditor.abrir(hueco, {
      existente: existente,
      confirmar: async function (nuevo) {
        var fallo = CamposManualNuevo.validar(nuevo.nombre, ctx.lista().filter(function (x) { return x.id !== campo.id; }), campo.nombre);
        if (fallo) { U.aviso(fallo, 'malo'); return false; }
        plan = { de: existente.nombre, a: nuevo.nombre, opciones: [] };
        if (!CamposCambioMarcas.cambiaElNombre(plan)) return true;
        var u = await CamposCambiarTextos.usos(plan);
        return (u.total || u.otros.length) ? U.preguntar('Guardar los cambios', CamposCambiarResumen.usos(u), 'Guardar los cambios') : true;
      },
      alGuardar: async function (cal) {
        var r = { pendientes: [] };
        try { r = await CamposCambiarAplicar.cambiarNombreDeUnCalculado(existente.nombre, cal.nombre); }
        catch (e) { U.accesorio('El campo está guardado, pero no he podido cambiar su nombre en las plantillas', e); }
        avisarPendientes(r.pendientes, plan, ctx.recargar);
        await ctx.recargar();
      },
      alCancelar: function () { ctx.recargar(); }
    });
  }

  return { abrir: abrir, avisarPendientes: avisarPendientes };
})();
window.CamposCambiarPanel = CamposCambiarPanel;
