/* ============================================================
   guia-propuesta-vista.js — la guía propuesta por Claude, vista como una guía (fila 858, docs/858-GUIA-PROPUESTA-POR-CLAUDE.md)
   Es el editor de la guía de un tipo «sin hitos» (js/guia-sin-hitos.js) en solo lectura: la lista de tareas a la izquierda, con sus
   rótulos, y la tarea elegida en grande a la derecha (frase, papel con su recorrido, «Cuándo se hace», «Cómo se hace», «Después se
   espera a»). «Ver la guía para» funciona igual (con los datos y valores que trae la propuesta). Debajo de la lista, lo que la
   propuesta añade (datos, tipos de documento, recorridos) y lo que sustituye. Abajo, «Ponerla» y «Descartarla», cada uno con su
   confirmación dentro de la misma ventana (solo hay un cuadro a la vez). No se puede cambiar nada.

   `GuiaPropuestaVista.abrir(propuesta)` devuelve 'puesta', 'descartada' o null (se cerró sin decidir).
   Los estilos son los de css/guia-sin-hitos.css.
   ============================================================ */
var GuiaPropuestaVista = (function () {

  var P = GuiaPropuesta;

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function $(id) { return document.getElementById(id); }
  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }

  /* Los valores que se pueden elegir para un dato en «Ver la guía para»: los del tipo y los que trae la propuesta. */
  function valoresDe(p, campo) {
    var c = (window.GuiasCuando ? GuiasCuando.campos() : []).filter(function (x) { return n(x.nombre) === n(campo); })[0];
    var valores = c ? c.valores.slice() : [];
    (p.campos || []).forEach(function (x) {
      if (x && n(x.nombre) === n(campo)) (x.valores || []).forEach(function (v) { if (!valores.some(function (y) { return n(y) === n(v); })) valores.push(v); });
    });
    (p.valores || []).forEach(function (x) {
      if (x && n(x.campo) === n(campo)) (x.anadir || []).forEach(function (v) { if (!valores.some(function (y) { return n(y) === n(v); })) valores.push(v); });
    });
    return valores;
  }

  function barraHTML(p, tareas, elegidos) {
    var usados = GuiaSinHitosMapa.datosUsados(tareas);
    Object.keys(elegidos).forEach(function (k) { if (!usados.some(function (u) { return n(u) === n(k); })) delete elegidos[k]; });
    if (!usados.length) return '';
    return '<span class="etiqueta">Ver la guía para:</span>' + usados.map(function (campo) {
      var k = Object.keys(elegidos).filter(function (x) { return n(x) === n(campo); })[0];
      var actual = k === undefined ? '' : elegidos[k];
      return '<label>' + esc(campo) + ' <select class="gsh-ver-dato" data-campo="' + esc(campo) + '"><option value="">Todos los casos</option>' +
        valoresDe(p, campo).map(function (v) { return '<option value="' + esc(v) + '"' + (v === actual ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') +
        '</select></label>';
    }).join('');
  }

  function abrir(p) {
    var tareas = P.tareasDe(p), faltan = P.datosQueFaltan(p), elegida = 0, elegidos = {}, decision = null;
    var cuadro = document.querySelector('#capa .cuadro');
    var antes = P.guiaDeAhora(p.tipo), tipo = ((App.E && App.E.tipos) || []).filter(function (t) { return t.tipo === p.tipo; })[0];

    var extras = P.aniade(p).map(function (t) { return '<li>' + esc(t) + '</li>'; });
    if (antes) extras.push('<li>Sustituye a la guía que tiene ahora (' + antes + ')</li>');
    if (tipo && !tipo.sinHitos) extras.push('<li>Los asuntos nuevos de este tipo serán una lista de tareas</li>');
    var fecha = P.fechaDe(p);

    var esperar = U.preguntar('Guía propuesta por Claude para ' + p.tipo,
      '<div class="gsh-cab"><h3 class="gsh-cab-titulo">Guía propuesta por Claude para ' + esc(p.tipo) + '</h3>' +
        '<p class="nota gsh-cab-nota">' + (fecha ? 'Propuesta del ' + esc(fecha) + '. ' : '') + 'Es solo para leerla: no se puede cambiar aquí. Si la pones, la retocas en el editor; los asuntos que ya están abiertos no cambian.</p>' +
        '<div class="gsh-cab-herr"><button type="button" class="boton" id="gp-cerrar">Cerrar</button></div></div>' +
      '<div class="gsh-dos"><div class="gsh-izq"><div class="gsh-ver" id="gp-ver"></div><div id="gp-lista" class="gsh-lista"></div>' +
        '<ul class="gp-extras" id="gp-extras">' + extras.join('') + '</ul></div>' +
      '<div class="gsh-der" id="gp-der"></div></div>' +
      '<div class="gp-pie" id="gp-pie"></div>',
      'Cerrar', true);
    if (cuadro) cuadro.classList.add('cuadro-gsh');

    /* Debajo de «Papel»: el recorrido del tipo de documento; si aún no existe, el que trae la propuesta (se pondrá con ella). */
    function recorridoHTML(papel) {
      var d = papel && !(window.RecorridoTipo && RecorridoTipo.tiene(papel)) ? P.tiposDocumentoDe(p).filter(function (x) { return n(x.nombre) === n(papel) && x.recorrido; })[0] : null;
      if (!d) return GuiaSinHitosMapa.recorridoHTML(papel);
      var r = RecorridoTipo.limpiar(d.recorrido);
      return '<div class="gsh-recorrido"><div>Así saldrá en la tarea: <span class="gsh-rec-pasos">' + RecorridoTipo.pasosDe(r).map(function (x) { return esc(x.t); }).join(' › ') + '</span></div>' +
        '<div class="gsh-rec-resumen">' + esc(RecorridoTipo.resumenDe(r)) + '</div></div>';
    }

    function numeroDe(i) { var c = 0; for (var k = 0; k <= i; k++) if (!tareas[k].rotulo) c++; return c; }

    /* Los datos de los «Solo si» que no existen: la tarea sale marcada y no se deja poner la propuesta. */
    function condicionesDe(g) {
      var s = window.SoloSi && !g.rotulo ? SoloSi.normalizar(g.soloSi) : null;
      return s ? [{ campo: s.campo }].concat(s.ademas || []) : [];
    }
    function faltaDe(g) { return condicionesDe(g).filter(function (c) { return faltan.some(function (f) { return n(f) === n(c.campo); }); }).map(function (c) { return c.campo; }); }

    function marcasHTML(g) {
      if (g.rotulo) return '';
      var m = [], s = window.SoloSi ? SoloSi.normalizar(g.soloSi) : null;
      if (g.papel) m.push('<span class="gsh-marca gsh-marca-papel">📄 ' + esc(g.papel) + '</span>');
      if (s) m.push('<span class="gsh-marca gsh-marca-solo-si">' + esc(SoloSi.etiqueta(s)) + '</span>');
      if (g.esperaA) m.push('<span class="gsh-marca gsh-marca-espera">Después se espera a ' + esc(g.esperaA) + '</span>');
      if (String(g.comoSeHace || '').trim()) m.push('<span class="gsh-marca">Cómo se hace</span>');
      faltaDe(g).forEach(function (c) { m.push('<span class="gsh-marca gsh-marca-aviso">Falta el dato ' + esc(c) + '</span>'); });
      return m.length ? '<div class="gsh-marcas">' + m.join('') + '</div>' : '';
    }

    function pintarVer() {
      var caja = $('gp-ver');
      if (!caja) return;
      var html = barraHTML(p, tareas, elegidos);
      caja.classList.toggle('oculto', !html);
      caja.innerHTML = html;
      Array.prototype.forEach.call(caja.querySelectorAll('select'), function (s) {
        s.onchange = function () { if (s.value) elegidos[s.dataset.campo] = s.value; else delete elegidos[s.dataset.campo]; pintarLista(); };
      });
    }

    function pintarLista() {
      pintarVer();
      var caja = $('gp-lista');
      caja.innerHTML = '';
      var c = 0;
      tareas.forEach(function (g, i) {
        if (!g.rotulo) c++;
        var quitada = !g.rotulo && !GuiaSinHitosMapa.sale(g, elegidos);
        var f = document.createElement('div');
        f.className = 'gsh-fila' + (g.rotulo ? ' gsh-rotulo' : '') + (i === elegida ? ' elegida' : '') + (quitada ? ' no-sale' : '');
        f.dataset.pos = i;
        if (quitada) f.title = 'En este caso, esta tarea no sale en el asunto';
        f.innerHTML = '<span class="gsh-num">' + (g.rotulo ? '' : c) + '</span><div class="gsh-cuerpo"><div class="gp-texto">' + esc(g.texto) + '</div>' + marcasHTML(g) + '</div>';
        f.addEventListener('click', function () { elegida = i; pintarLista(); pintarDetalle(); });
        caja.appendChild(f);
      });
    }

    function pintarDetalle() {
      var caja = $('gp-der'), g = tareas[elegida];
      if (!g) { caja.innerHTML = '<p class="vacio">Esta propuesta no trae tareas.</p>'; return; }
      var s = window.SoloSi ? SoloSi.normalizar(g.soloSi) : null;
      var rot = !!g.rotulo;
      caja.innerHTML = '<h4 class="gsh-der-titulo">' + (rot ? 'Rótulo' : 'Tarea ' + numeroDe(elegida)) + '</h4>' +
        '<div class="gsh-grupo"><div class="etiqueta">' + (rot ? 'Rótulo' : 'Frase') + '</div><div class="gp-valor">' + esc(g.texto) + '</div></div>' +
        (rot ? '' : '<div class="gsh-dos-grupos"><div class="gsh-grupo"><div class="etiqueta">Papel</div>' +
          '<div class="gp-valor">' + (g.papel ? esc(g.papel) : '<span class="suave">Ninguno</span>') + '</div>' + recorridoHTML(g.papel) + '</div>' +
          '<div class="gsh-grupo"><div class="etiqueta">Cuándo se hace</div><div class="gp-valor">' + (s ? esc(SoloSi.etiqueta(s)) : 'Siempre') + '</div>' +
          '<div class="etiqueta gp-sep">Después se espera a</div><div class="gp-valor">' + (g.esperaA ? esc(g.esperaA) : '<span class="suave">A nadie</span>') + '</div></div></div>' +
          '<div class="gsh-grupo"><div class="etiqueta">Cómo se hace</div><div class="gp-valor gp-como">' + (String(g.comoSeHace || '').trim() ? esc(g.comoSeHace) : '<span class="suave">Sin explicación</span>') + '</div></div>' +
          faltaDe(g).map(function (c) { return '<p class="gp-falta">Falta el dato «' + esc(c) + '»: no existe en este tipo ni viene en la propuesta.</p>'; }).join(''));
    }

    /* El pie: los dos botones, o la confirmación de uno de ellos (dentro de esta misma ventana). */
    function cerrarCon(valor) { decision = valor; $('cuadro-aceptar').click(); }
    function pintarPie(confirmar, error) {
      var pie = $('gp-pie');
      if (!pie) return;
      if (!confirmar) {
        pie.innerHTML = (error ? '<p class="gp-error">' + esc(error) + '</p>' : '') +
          '<div class="gp-botones"><button type="button" class="boton boton-principal" id="gp-poner">Ponerla</button>' +
          '<button type="button" class="boton" id="gp-descartar">Descartarla</button></div>';
        $('gp-poner').onclick = function () {
          if (faltan.length) { U.aviso('Esta propuesta tiene un fallo: díselo a Claude.', 'malo'); return; }
          pintarPie('poner');
        };
        $('gp-descartar').onclick = function () { pintarPie('descartar'); };
        return;
      }
      var poner = confirmar === 'poner';
      pie.innerHTML = '<p class="gp-pregunta">' + (poner
        ? '¿Poner esta guía como la guía de ' + esc(p.tipo) + '? ' + (antes ? 'Sustituye a la que tiene ahora (' + antes + '), de la que se guarda una copia. ' : '') + 'Los asuntos abiertos no cambian.'
        : '¿Descartar esta propuesta? La guía de ' + esc(p.tipo) + ' no cambia y la propuesta deja de salir.') + '</p>' +
        '<div class="gp-botones"><button type="button" class="boton boton-principal" id="gp-si">' + (poner ? 'Sí, ponerla' : 'Sí, descartarla') + '</button>' +
        '<button type="button" class="boton" id="gp-no">No</button></div>';
      $('gp-no').onclick = function () { pintarPie(null); };
      $('gp-si').onclick = async function () {
        $('gp-si').disabled = true; $('gp-no').disabled = true;
        var r = poner ? await P.poner(p) : await P.descartar(p);
        if (!r.ok) { pintarPie(null, r.texto); return; }
        if (poner) U.aviso('Guía de ' + p.tipo + ' puesta. Ya puedes retocarla.', 'bueno'); else U.aviso('Propuesta descartada.', 'bueno');
        cerrarCon(poner ? 'puesta' : 'descartada');
      };
    }

    $('gp-cerrar').onclick = function () { $('cuadro-cancelar').click(); };
    pintarLista();
    pintarDetalle();
    pintarPie(null);

    return esperar.then(function () {
      if (cuadro) cuadro.classList.remove('cuadro-gsh');
      return decision;
    });
  }

  return { abrir: abrir };
})();
window.GuiaPropuestaVista = GuiaPropuestaVista;
