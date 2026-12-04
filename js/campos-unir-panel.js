/* ============================================================
   campos-unir-panel.js — «Unir con otro campo…» para dos campos repetidos, en el panel de la derecha de
   Ajustes › El centro › Campos (fila 859, docs/859-CAMBIAR-Y-UNIR-CAMPOS.md).

   Se elige el otro campo en una casilla que se busca escribiendo, y después cuál de los dos se queda. Antes de
   unir, la pantalla dice: en cuántas plantillas cambia el nombre, en cuántos asuntos pasa el valor y en cuántos
   estaban rellenos los dos (el valor del que desaparece queda apuntado en el registro del asunto). Aquí solo se
   unen campos del centro (los manuales y los hechos a partir de otros); la función de unir
   (`CamposCambiarAplicar.unir`) admite que el que se queda sea uno de la app, para la fila 860.

   `CamposUnirPanel.abrir(caja, campo, ctx)`: `campo` es el de `CamposLista.reunir`; `ctx`, el de `CamposListaDetalle`.
   ============================================================ */
var CamposUnirPanel = (function () {

  function esc(t) { return U.escapar(String(t === undefined || t === null ? '' : t)); }
  function asuntos() { return (App.E.registro && App.E.registro.asuntos) || {}; }

  /* Un campo de la lista, en la forma de `CamposUnirPlan`. */
  function descriptor(c) {
    if (c.propioId) return { origen: 'propio', id: c.propioId, nombre: c.nombre, clase: c.clase || 'texto', opciones: (c.opciones || []).slice(), marca: c.marca, listaId: c.id };
    return { origen: 'calculado', id: c.calculadoId, nombre: c.nombre, clase: 'texto', opciones: [], marca: c.marca, listaId: c.id };
  }

  function tiposDe(d) {
    return d.origen === 'propio' ? Campos.tiposQueUsanPropio(App.E.campos, d.id) : Campos.tiposQueUsanCalculado(App.E.campos, d.id);
  }

  /* Todo lo que se dice antes de unir, con los dos campos ya elegidos. */
  async function datosDelResumen(queda, va) {
    var plan = CamposUnirPlan.planDeMarcas(queda, va);
    var faltan = CamposUnirPlan.opcionesQueFaltan(queda, va);
    var d = { queda: queda.nombre, desaparece: va.nombre, usos: await CamposCambiarTextos.usos(plan), tipos: tiposDe(va), faltan: faltan,
      resumen: CamposUnirPlan.resumen(asuntos(), queda, va), appQueda: queda.origen === 'app', claseDistinta: null };
    if (va.clase !== queda.clase && queda.origen !== 'app') {
      var kq = CamposUnirPlan.clave(queda), kv = CamposUnirPlan.clave(va), todos = asuntos();
      var pasan = CamposCambiarPlan.noEncajan(todos, kv, queda.clase, (queda.opciones || []).concat(faltan)).filter(function (v) {
        var c = todos[v.asunto] && todos[v.asunto].campos, g = c && !Array.isArray(c) ? c[kq] : null;
        return !g || !String(g.valor === undefined || g.valor === null ? '' : g.valor).trim();
      });
      d.claseDistinta = { clase: CamposClases.nombreDe(queda.clase), noEncajan: pasan };
    }
    return d;
  }

  function abrir(caja, campo, ctx) {
    var este = descriptor(campo), otro = null, turno = 0;
    var candidatos = ctx.lista().filter(function (c) { return (c.propioId || c.calculadoId) && c.id !== campo.id; });
    caja.innerHTML = '<div class="campos-editar" id="cu"><h4>Unir «' + esc(campo.nombre) + '» con otro campo</h4>' +
      '<p class="suave pequeno">Para dos campos que son lo mismo. Uno desaparece: sus plantillas y sus valores pasan al que se queda.</p>' +
      '<label class="etiqueta" for="cu-buscar">El otro campo (escribe para buscarlo)</label>' +
      '<input id="cu-buscar" class="campo" type="search" autocomplete="off" placeholder="Nombre del otro campo">' +
      '<div id="cu-resultados" class="campos-unir-resultados"></div>' +
      '<div id="cu-eleccion" class="oculto"></div><div id="cu-resumen"></div>' +
      '<div id="cu-error" class="aviso-ambar oculto" role="alert"></div>' +
      '<div class="fila-botones"><button type="button" class="boton principal" id="cu-unir" disabled>Unir los campos</button>' +
      '<button type="button" class="boton" id="cu-cancelar">Cancelar</button></div></div>';
    function $(id) { return caja.querySelector('#' + id); }
    function error(t) { var e = $('cu-error'); e.textContent = t || ''; e.classList.toggle('oculto', !t); }

    function pintarResultados() {
      var q = U.normalizar($('cu-buscar').value.trim());
      var l = candidatos.filter(function (c) { return !q || U.normalizar(c.nombre + ' ' + (c.que || '')).indexOf(q) !== -1; }).slice(0, 10);
      $('cu-resultados').innerHTML = l.length ? l.map(function (c) {
        return '<button type="button" class="cu-candidato' + (otro && otro.listaId === c.id ? ' on' : '') + '" data-id="' + esc(c.id) + '">' + esc(c.nombre) +
          (c.que ? ' <span class="suave pequeno">' + esc(c.que) + '</span>' : '') + '</button>';
      }).join('') : '<p class="suave pequeno">Ningún campo del centro con ese nombre.</p>';
    }

    function quedaYVa() {
      var r = caja.querySelector('input[name="cu-queda"]:checked');
      return r && r.value === 'otro' ? { queda: otro, va: este } : { queda: este, va: otro };
    }

    async function pintarResumen() {
      var mio = ++turno, y = quedaYVa();
      $('cu-unir').disabled = true;
      $('cu-resumen').innerHTML = '<p class="suave">Mirando dónde se usan…</p>';
      error('');
      var html, bloqueo = CamposUnirPlan.quienLoUsa(App.E.campos, y.va);
      try { html = CamposCambiarResumen.unir(await datosDelResumen(y.queda, y.va)); }
      catch (e) { if (mio === turno) { $('cu-resumen').innerHTML = ''; error('No he podido mirar dónde se usan: ' + U.mensajeDeError(e)); } return; }
      if (mio !== turno) return;
      $('cu-resumen').innerHTML = html;
      if (bloqueo.length) error('«' + y.va.nombre + '» lo usa el campo calculado «' + bloqueo[0] + '»: cámbialo antes de unirlos.');
      else $('cu-unir').disabled = false;
    }

    function elegirOtro(id) {
      var c = candidatos.filter(function (x) { return x.id === id; })[0];
      if (!c) return;
      otro = descriptor(c);
      pintarResultados();
      $('cu-eleccion').classList.remove('oculto');
      $('cu-eleccion').innerHTML = '<p><strong class="pequeno">¿Cuál se queda?</strong></p>' +
        '<label class="cu-queda"><input type="radio" name="cu-queda" value="este" checked> «' + esc(este.nombre) + '»</label>' +
        '<label class="cu-queda"><input type="radio" name="cu-queda" value="otro"> «' + esc(otro.nombre) + '»</label>';
      Array.prototype.forEach.call(caja.querySelectorAll('input[name="cu-queda"]'), function (r) { r.onchange = pintarResumen; });
      pintarResumen();
    }

    $('cu-buscar').oninput = pintarResultados;
    $('cu-resultados').onclick = function (ev) {
      var b = ev.target.closest && ev.target.closest('.cu-candidato');
      if (b) elegirOtro(b.getAttribute('data-id'));
    };
    $('cu-cancelar').onclick = function () { ctx.recargar(); };
    $('cu-unir').onclick = async function () {
      var y = quedaYVa();
      var ok = await U.preguntar('Unir los campos', '<p>' + esc('«' + y.va.nombre + '» dejará de existir y todo pasará a «' + y.queda.nombre + '». ¿Unirlos?') + '</p>', 'Unir');
      if (!ok) return;
      U.mientrasGuarda($('cu-unir'), async function () {
        var r;
        try { r = await CamposCambiarAplicar.unir(y.queda, y.va); }
        catch (e) { U.fallo('No he podido unir los campos', e); return; }
        U.aviso('Campos unidos: «' + y.va.nombre + '» ya no existe y todo pasa a «' + y.queda.nombre + '».', 'bueno');
        CamposCambiarPanel.avisarPendientes(r.pendientes, CamposUnirPlan.planDeMarcas(y.queda, y.va), ctx.recargar);
        ctx.elegir(y.queda.listaId || '');
        await ctx.recargar();
      });
    };
    pintarResultados();
    $('cu-buscar').focus();
  }

  return { abrir: abrir };
})();
window.CamposUnirPanel = CamposUnirPanel;
