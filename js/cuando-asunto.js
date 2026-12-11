/* ============================================================
   cuando-asunto.js — «Cuándo se hace» desde el asunto (fila 924, docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md).

   Con «Guía» encendida (js/asunto-guia-encendida.js), cada tarea de la guía lleva bajo la frase un botón con su condición:
   «Siempre» o «Solo si <dato>: <valores>». Pulsarlo abre, debajo de la tarea y sin ventana, «¿Cuándo se hace esta tarea?»:
   «Siempre» o «Solo si…». Con «Solo si…» el dato se BUSCA escribiendo (js/cuando-datos.js: solo datos de lista); elegido, se ve
   su nombre con «Cambiar» y sus valores como casillas. Lo elegido va a la guía del tipo (`soloSi`, js/solo-si.js; no llega a los
   demás asuntos abiertos) y a las tareas sin hacer de este asunto. Con «Guía» apagada se ve la condición, sin botón, si no es «Siempre».
   Entre dos tareas de la guía, «+» escribe una nueva: nace con la condición de las dos si es la misma; la del final, en «Siempre».
   Una condición con dos datos a la vez (`ademas`) se respeta y se enseña; se cambia en la pantalla grande de la guía.
   ============================================================ */
var CuandoAsunto = (function () {

  var abiertos = {};   /* id de la tarea de la guía → true: el panel está a la vista */
  var borrador = {};   /* id → { solo, campo, q, cambiando, nuevo, valores }: lo que se está eligiendo y aún no es una condición guardada */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t || '')); }
  function repintar() { if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); }
  function tipoDe(a) { return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || ''; }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  /* Función pura. «Siempre» o «Solo si <dato>: <valores>». */
  function textoDe(c) {
    c = window.SoloSi ? SoloSi.normalizar(c) : c;
    if (!c) return 'Siempre';
    return 'Solo si ' + [c].concat(c.ademas || []).map(function (x) { return x.campo + ': ' + x.valores.join(' o '); }).join(' y ');
  }

  function tareaDeGuia(a, gid) { return window.AyudasTareaEditor ? AyudasTareaEditor.tareaDeGuia(a, gid) : null; }
  function estadoDe(gid) { return borrador[gid] || (borrador[gid] = {}); }

  /* ---------- lo que se ve ---------- */

  function sugerenciasHTML(a, st) {
    var r = CuandoDatos.buscar(tipoDe(a), st.q || ''), q = (st.q || '').trim();
    function grupo(titulo, lista) {
      return lista.length ? '<div class="suave cu-grupo">' + esc(titulo) + '</div>' + lista.map(function (d) {
        return '<button type="button" class="boton boton-chico cu-dato" data-cu-dato="' + esc(d.nombre) + '">' + esc(d.nombre) + ' <span class="suave">(' + esc(d.valores.join(', ')) + ')</span></button>';
      }).join(' ') : '';
    }
    var h = grupo('De este tipo de asunto', r.delTipo) + grupo('Siempre disponibles', r.fijos) + grupo('Otros datos de lista del centro', r.centro);
    if (!q) h += '<div class="suave cu-grupo">Los demás datos del centro salen al escribir.</div>';
    else if (!r.hayAlgo) h += '<div class="suave cu-grupo">Ningún dato de lista con ese nombre.</div>';
    if (q && !r.existe) {
      if (st.nuevo) {
        h += '<div class="cu-crear"><label class="etiqueta" for="cu-valores">Valores del dato «' + esc(q) + '» (separados por comas)</label>' +
          '<input class="campo cu-valores-nuevos" id="cu-valores" data-clave="cu-valores-nuevos" placeholder="Normal, Con horario"> ' +
          '<button type="button" class="boton boton-chico boton-primario" data-cu-crear="1">Crear y usar</button> <button type="button" class="enlace" data-cu-no-crear="1">Cancelar</button></div>';
      } else {
        h += '<div class="cu-crear"><button type="button" class="boton boton-chico" data-cu-nuevo="1">+ Crear el dato «' + esc(q) + '»</button>' +
          (r.hayAlgo ? ' <span class="suave">Mira antes si alguno de los de arriba ya sirve.</span>' : '') + '</div>';
      }
    }
    return h;
  }

  /* El panel de una tarea de la guía `t` (con su `soloSi` guardado, si lo lleva). */
  function panelHTML(a, t) {
    var st = borrador[t.id] || {}, c = t.soloSi || null;
    var solo = st.solo !== undefined ? st.solo : !!c;
    var campo = st.campo !== undefined ? st.campo : (c ? c.campo : '');
    var h = '<div class="cu-panel ay-panel" data-cu-guia="' + esc(t.id) + '"><h4>¿Cuándo se hace esta tarea?</h4>' +
      '<label class="ay-op"><input type="radio" name="cu-' + esc(t.id) + '" data-cu="siempre"' + (!solo ? ' checked' : '') + '><span><b>Siempre</b> <span class="suave">— sale en todos los asuntos de este tipo.</span></span></label>' +
      '<label class="ay-op"><input type="radio" name="cu-' + esc(t.id) + '" data-cu="solo"' + (solo ? ' checked' : '') + '><span><b>Solo si…</b> <span class="suave">— sale solo cuando un dato del asunto vale lo que marques; con el dato sin rellenar sale en amarillo.</span></span></label>';
    if (c && (c.ademas || []).length) {
      h += '<p class="suave cu-dos">Esta condición mira varios datos a la vez (' + esc(textoDe(c)) + '). Se cambia en la pantalla grande de la guía.</p>';
    } else if (solo && (!campo || st.cambiando)) {
      h += '<div class="cu-buscador"><input type="search" class="campo cu-buscar" data-clave="cu-buscar-' + esc(t.id) + '" value="' + esc(st.q || '') + '" placeholder="Escribe para buscar el dato (por ejemplo: baja, vía)" aria-label="Buscar el dato">' +
        '<div class="cu-sugerencias">' + sugerenciasHTML(a, st) + '</div></div>';
    } else if (solo) {
      var d = CuandoDatos.dato(tipoDe(a), campo), valores = d ? d.valores.slice() : [];
      if (c && norm(c.campo) === norm(campo)) c.valores.forEach(function (v) { if (!valores.some(function (x) { return norm(x) === norm(v); })) valores.push(v); });
      var marcados = (c && norm(c.campo) === norm(campo) ? c.valores : []).map(norm);
      h += '<div class="cu-elegido"><b>' + esc(campo) + '</b> <button type="button" class="enlace" data-cu-cambiar="1">Cambiar</button></div><div class="cu-valores">' +
        valores.map(function (v) {
          return '<label class="ay-op"><input type="checkbox" data-cu-valor="' + esc(v) + '"' + (marcados.indexOf(norm(v)) !== -1 ? ' checked' : '') + '><span>' + esc(v) + '</span></label>';
        }).join('') + '</div>' + (marcados.length ? '' : '<p class="suave">Marca al menos un valor; si no, la tarea sale siempre.</p>');
    }
    return h + '<p><button type="button" class="boton boton-chico boton-primario" data-cu-cerrar="1">Hecho</button></p></div>';
  }

  /* Lo que va bajo la frase: el botón de la condición (con «Guía» encendida) o la condición sola (apagada), y su panel. */
  function debajoHTML(g, a, abierto) {
    var gf = g.guiaFila && g.guiaFila.id ? g.guiaFila : null, ge = window.AsuntoGuiaEncendida;
    var editable = !!(gf && !gf.gris && !gf.resto && abierto && !soloLectura() && ge && ge.encendida(a, abierto));
    var t = editable ? tareaDeGuia(a, gf.id) : null;
    if (t) {
      var c = t.soloSi || null;
      return '<button type="button" class="cu-boton' + (c ? ' con-condicion' : '') + '" data-cu-abrir="1" aria-expanded="' + !!abiertos[gf.id] + '" title="Cuándo se hace">' + esc(textoDe(c)) + '</button>' +
        (abiertos[gf.id] ? panelHTML(a, t) : '');
    }
    return g.soloSi ? '<div class="cu-solo suave">' + esc(textoDe(g.soloSi)) + '</div>' : '';
  }

  /* ---------- lo que se guarda ---------- */

  function indiceDe(guion, id) { for (var k = 0; k < guion.length; k++) if (guion[k].id === id) return k; return -1; }

  function guardarCondicion(a, gid, condicion) {
    var c = window.SoloSi ? SoloSi.normalizar(condicion) : null;
    return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) {
      var k = indiceDe(guion, gid);
      if (k === -1) return false;
      var antes = JSON.stringify(guion[k].soloSi || null);
      if (antes === JSON.stringify(c)) return false;
      if (c) { var ademas = guion[k].soloSi && guion[k].soloSi.ademas; if (ademas && ademas.length) c.ademas = ademas; guion[k].soloSi = c; } else delete guion[k].soloSi;
    });
  }

  /* Función pura. La condición de una tarea nueva escrita entre `antes` y `despues`: la de las dos si es la misma, si no «Siempre». */
  function heredada(antes, despues) {
    var x = window.SoloSi && SoloSi.normalizar(antes && antes.soloSi), y = window.SoloSi && SoloSi.normalizar(despues && despues.soloSi);
    return x && y && JSON.stringify(x) === JSON.stringify(y) ? JSON.parse(JSON.stringify(x)) : null;
  }

  /* Escribe una tarea nueva en la guía justo después de la tarea `idPrevia`. */
  function insertar(a, idPrevia, texto) {
    return AsuntoGuiaEncendida.cambiarGuia(a, function (guion, nuevas) {
      var k = indiceDe(guion, idPrevia);
      if (k === -1) return false;
      var sig = guion.slice(k + 1).filter(function (x) { return !x.rotulo; })[0] || null;
      var id = GuiasGuion.nuevoId(), nueva = { id: id, texto: texto }, cond = heredada(guion[k], sig);
      if (cond) nueva.soloSi = cond;
      guion.splice(k + 1, 0, nueva);
      nuevas.push(id);
    });
  }

  /* ---------- engancharlo ---------- */

  function enganchar(el, a, g, guardar) {
    var gf = g.guiaFila && g.guiaFila.id ? g.guiaFila : null;
    if (!gf) return;
    var abrir = el.querySelector('[data-cu-abrir]');
    if (abrir) abrir.onclick = function () { if (abiertos[gf.id]) delete abiertos[gf.id]; else abiertos[gf.id] = true; repintar(); };
    var panel = el.querySelector('.cu-panel');
    if (!panel) return;
    var st = estadoDe(gf.id), t = tareaDeGuia(a, gf.id), c = t && t.soloSi;
    var cierra = panel.querySelector('[data-cu-cerrar]');
    if (cierra) cierra.onclick = function () { delete abiertos[gf.id]; delete borrador[gf.id]; repintar(); };
    var siempre = panel.querySelector('[data-cu="siempre"]'), solo = panel.querySelector('[data-cu="solo"]');
    if (siempre) siempre.onchange = function () { delete borrador[gf.id]; guardar(siempre, 'guardar cuándo se hace', function () { return guardarCondicion(a, gf.id, null); }); };
    if (solo) solo.onchange = function () { st.solo = true; if (!c) st.campo = ''; repintar(); };
    var buscar = panel.querySelector('.cu-buscar');
    if (buscar) {
      buscar.oninput = function () { st.q = buscar.value; st.nuevo = false; repintar(); };
      buscar.onkeydown = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); st.cambiando = false; st.q = ''; repintar(); } };
    }
    Array.prototype.forEach.call(panel.querySelectorAll('[data-cu-dato]'), function (b) {
      b.onclick = function () {
        st.campo = b.dataset.cuDato; st.cambiando = false; st.q = ''; st.nuevo = false; st.solo = true;
        var cc = c && norm(c.campo) === norm(st.campo) ? c : null;
        if (!cc && c) guardar(b, 'guardar cuándo se hace', function () { return guardarCondicion(a, gf.id, null); }); else repintar();
      };
    });
    var cambiar = panel.querySelector('[data-cu-cambiar]');
    if (cambiar) cambiar.onclick = function () { st.cambiando = true; st.q = ''; repintar(); };
    var nuevo = panel.querySelector('[data-cu-nuevo]');
    if (nuevo) nuevo.onclick = function () { st.nuevo = true; repintar(); };
    var noCrear = panel.querySelector('[data-cu-no-crear]');
    if (noCrear) noCrear.onclick = function () { st.nuevo = false; repintar(); };
    var crear = panel.querySelector('[data-cu-crear]');
    if (crear) crear.onclick = function () {
      var valores = (panel.querySelector('.cu-valores-nuevos').value || '').split(',');
      if (!valores.some(function (v) { return v.trim(); })) { U.aviso('Escribe al menos un valor, separados por comas.', 'ambar'); return; }
      guardar(crear, 'crear el dato', async function () {
        var d = await CuandoDatos.crear(tipoDe(a), st.q.trim(), valores);
        st.campo = d.nombre; st.cambiando = false; st.q = ''; st.nuevo = false; st.solo = true;
      });
    };
    var marcas = panel.querySelectorAll('[data-cu-valor]');
    Array.prototype.forEach.call(marcas, function (m) {
      m.onchange = function () {
        var valores = Array.prototype.filter.call(marcas, function (x) { return x.checked; }).map(function (x) { return x.dataset.cuValor; });
        st.solo = true; st.campo = c && norm(c.campo) === norm(st.campo || c.campo) ? (c.campo) : st.campo;
        var campo = st.campo || (c && c.campo) || '';
        guardar(m, 'guardar cuándo se hace', function () { return guardarCondicion(a, gf.id, valores.length ? { campo: campo, valores: valores } : null); });
      };
    });
  }

  /* Entre dos tareas de la guía, «+»: escribir una tarea nueva ahí. */
  function insertadores(caja, a, abierto) {
    var ge = window.AsuntoGuiaEncendida;
    if (!ge || !ge.encendida(a, abierto) || soloLectura()) return;
    var frases = Array.prototype.filter.call(caja.querySelectorAll('.ash-tarea'), function (el) { return el.querySelector('.agi-frase'); });
    frases.forEach(function (el, i) {
      if (i === frases.length - 1) return;   /* detrás de la última, la «+ Añadir tarea» de siempre */
      var id = el.querySelector('.agi-frase').dataset.guia;
      var d = document.createElement('div');
      d.className = 'cu-entre';
      d.innerHTML = '<button type="button" class="cu-mas-entre" data-ayuda="Escribir una tarea aquí" aria-label="Escribir una tarea aquí">+</button>';
      var sigue = el.nextSibling;
      while (sigue && sigue.classList && sigue.classList.contains('ay-docgrupo')) sigue = sigue.nextSibling;
      el.parentNode.insertBefore(d, el.nextSibling);
      d.querySelector('button').onclick = function () {
        d.innerHTML = '<input class="campo cu-entre-texto" data-clave="cu-entre-' + esc(id) + '" placeholder="Escribe la tarea que va aquí (Intro la añade, Escape cancela)" aria-label="Tarea nueva en este sitio">';
        var campo = d.querySelector('input');
        campo.focus();
        campo.onkeydown = function (ev) {
          if (ev.key === 'Escape') { ev.preventDefault(); repintar(); return; }
          if (ev.key !== 'Enter') return;
          ev.preventDefault();
          var v = campo.value.trim();
          if (!v) { repintar(); return; }
          AsuntoSinHitos.guardar(campo, 'añadir la tarea a la guía', function () { return insertar(a, id, v); });
        };
      };
    });
  }

  return { textoDe: textoDe, heredada: heredada, debajoHTML: debajoHTML, enganchar: enganchar, insertadores: insertadores, panelHTML: panelHTML };
})();
window.CuandoAsunto = CuandoAsunto;
