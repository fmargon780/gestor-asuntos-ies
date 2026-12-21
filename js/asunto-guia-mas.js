/* ============================================================
   asunto-guia-mas.js — «Cómo se hace», «Después se espera a» y los rótulos de la guía, desde el asunto
   (fila 1021, docs/1021-COMPLETAR-LA-GUIA-DESDE-EL-ASUNTO.md; tema 921, docs/921-LA-GUIA-DESDE-EL-ASUNTO.md).

   Con «Guía» encendida (js/asunto-guia-encendida.js), igual que la guía abierta desde Ajustes (js/guia-sin-hitos.js):
     - Bajo la frase de cada tarea, en la línea de «Cuándo se hace» (js/asunto-guia-cuando.js, que llama a `botonesHTML` y a
       `panelesHTML`), dos botones: «Cómo se hace» (abre un cuadro de texto, se guarda al salir de él) y «Después se espera a:
       <quién>» (abre la lista de `GuiaEsperaA`, se guarda al elegir y se cierra). Resaltados cuando no están vacíos.
     - Los rótulos se escriben en su franja (con ↑, ↓ y ✕), también si las tareas de su grupo están en gris, y «+ Añadir rótulo»
       pone uno nuevo al final; si se deja sin texto no se guarda. `rotulosAntes` los coloca entre las filas al pintar la lista.
   Todo se guarda con `AsuntoGuiaEncendida.cambiarGuia`: en la guía del tipo y en este asunto; los demás asuntos abiertos, con el
   botón de la fila 1018. «Cómo se hace» y «Después se espera a» se leen de la guía al pintar y al hacer la tarea, no se copian.
   Con «Guía» apagada, o en solo consultar, no sale nada de esto.
   ============================================================ */
var AsuntoGuiaMas = (function () {

  var abiertos = {};      /* clave|como o clave|espera -> { enfocar } mientras el panel está a la vista (vista, no se guarda) */
  var nuevoRotulo = {};   /* clave del asunto -> true: hay un rótulo nuevo, vacío, a la espera de su texto (no está en la guía) */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function GE() { return window.AsuntoGuiaEncendida; }
  function puede(a, abierto) { return !!(abierto && GE() && GE().encendida(a, abierto)); }
  function clave(a, id, que) { return a.nombre + '|' + id + '|' + que; }
  function lineaDe(a, id) { return GE().lineas(a).filter(function (l) { return l.id === id; })[0] || {}; }
  function quienDe(l) { return window.GuiaEsperaA ? GuiaEsperaA.etiqueta(l).replace(/^⏳ /, '') : ''; }

  /* ---------- los dos botones, en la línea de «Cuándo se hace» ---------- */

  function botonesHTML(g, a) {
    if (!g || !g.guiaFila || !g.guiaFila.id || !GE()) return '';
    var id = g.guiaFila.id, l = lineaDe(a, id), como = String(l.comoSeHace || '').trim(), quien = quienDe(l);
    return '<button type="button" class="agm-boton agm-como-boton' + (como ? ' con' : '') + '" aria-expanded="' + !!abiertos[clave(a, id, 'como')] + '" title="Cómo se hace esta tarea">Cómo se hace</button>' +
      (window.GuiaEsperaA ? '<button type="button" class="agm-boton agm-espera-boton' + (quien ? ' con' : '') + '" aria-expanded="' + !!abiertos[clave(a, id, 'espera')] +
        '" title="A quién se espera después de hacerla">Después se espera a: ' + esc(quien || 'Nadie') + '</button>' : '') +
      (window.AbrirPagina ? AbrirPagina.botonDondeHTML(g, a) : '');   /* fila 1038: «Dónde se hace», el último botón de la línea */
  }

  /* Los paneles que abren, debajo de la línea de botones (sin ventana). */
  function panelesHTML(g, a) {
    if (!g || !g.guiaFila || !g.guiaFila.id || !GE()) return '';
    var id = g.guiaFila.id, l = lineaDe(a, id), h = '';
    if (abiertos[clave(a, id, 'como')]) {
      h += '<div class="agm-panel agm-como-panel" data-guia="' + esc(id) + '"><textarea class="campo agm-como-texto" rows="3" data-clave="agm-como-' + esc(clave(a, id, 'como')) +
        '" placeholder="Explicación, pasos, ruta de Séneca o normativa" aria-label="Cómo se hace">' + esc(l.comoSeHace || '') + '</textarea></div>';
    }
    if (window.GuiaEsperaA && abiertos[clave(a, id, 'espera')]) {
      h += '<div class="agm-panel agm-espera-panel" data-guia="' + esc(id) + '">' + GuiaEsperaA.selectorHTML(l).replace(/gsh-d-espera/g, 'agm-espera-' + esc(id)) + '</div>';
    }
    if (window.AbrirPagina) h += AbrirPagina.panelDondeHTML(g, a);   /* fila 1038 */
    return h;
  }

  /* ---------- los rótulos ---------- */

  function rotuloHTML(l, primero, ultimo) {
    return '<div class="ash-rotulo agr" data-rotulo="' + esc(l.id) + '"><input class="campo agr-texto" data-clave="agr-' + esc(l.id) + '" value="' + esc(l.texto) +
      '" placeholder="Escribe el rótulo" aria-label="Rótulo">' +
      '<span class="agi-mandos"><button type="button" class="agr-subir" title="Subir en la guía" aria-label="Subir el rótulo"' + (primero ? ' disabled' : '') + '>↑</button>' +
      '<button type="button" class="agr-bajar" title="Bajar en la guía" aria-label="Bajar el rótulo"' + (ultimo ? ' disabled' : '') + '>↓</button>' +
      '<button type="button" class="agr-quitar" title="Quitar el rótulo de la guía" aria-label="Quitar el rótulo">✕</button></span></div>';
  }
  function rotuloNuevoHTML() {
    return '<div class="ash-rotulo agr agr-nuevo" data-rotulo=""><input class="campo agr-texto" data-clave="agr-nuevo" value="" placeholder="Escribe el rótulo" aria-label="Rótulo nuevo"></div>';
  }

  /* Los rótulos de la guía puestos entre las filas de la lista: { <id de la fila>: html que va antes de ella, __fin: html al final }.
     Un rótulo va antes de la primera tarea que tiene debajo; los del final de la guía, antes de las tareas «solo aquí»;
     el nuevo, vacío, al final de todo. Null si «Guía» no está encendida (la lista pinta los rótulos de siempre). */
  function rotulosAntes(a, filas, abierto) {
    if (!GE() || !GE().encendida(a, abierto) || !puede(a, abierto)) return null;
    var lin = GE().lineas(a), pend = [], antes = {}, salida = { __fin: '' };
    lin.forEach(function (l) { if (l.rotulo) pend.push(l); else { antes[l.id] = pend; pend = []; } });
    function pintar(lista) { return lista.map(function (l) { return rotuloHTML(l, lin[0] === l, lin[lin.length - 1] === l); }).join(''); }
    var resto = null;
    filas.forEach(function (g) {
      var gf = g.guiaFila || {};
      if (gf.id && antes[gf.id] && antes[gf.id].length) salida[g.id] = pintar(antes[gf.id]);
      else if (gf.resto && !resto) resto = g.id;
    });
    if (pend.length) { if (resto) salida[resto] = (salida[resto] || '') + pintar(pend); else salida.__fin += pintar(pend); }
    if (nuevoRotulo[a.nombre]) salida.__fin += rotuloNuevoHTML();
    return salida;
  }

  function anadirRotuloHTML() {
    return '<button type="button" class="boton boton-chico agm-anadir-rotulo">+ Añadir rótulo</button>';
  }

  /* ---------- lo que se guarda ---------- */

  function guardar(control, queNo, hacer) { return AsuntoSinHitos.guardar(control, queNo, hacer); }

  function engancharTarea(el, a, repintar) {
    var marca = el.querySelector('.agc'), id = marca ? marca.dataset.guia : '';
    if (!id) return;
    var kc = clave(a, id, 'como'), ke = clave(a, id, 'espera');
    var bc = el.querySelector('.agm-como-boton'), be = el.querySelector('.agm-espera-boton');
    if (bc) bc.onclick = function () { if (abiertos[kc]) delete abiertos[kc]; else abiertos[kc] = { enfocar: true }; repintar(); };
    if (be) be.onclick = function () { if (abiertos[ke]) delete abiertos[ke]; else abiertos[ke] = { enfocar: true }; repintar(); };

    var texto = el.querySelector('.agm-como-texto');
    if (texto) {
      texto.onchange = function () {
        var v = texto.value.trim();
        guardar(texto, 'guardar cómo se hace la tarea', function () {
          return GE().cambiarGuia(a, function (guion) {
            var k = GE().indiceDe(guion, id);
            if (k === -1 || String(guion[k].comoSeHace || '').trim() === v) return false;
            if (v) guion[k].comoSeHace = v; else delete guion[k].comoSeHace;
          });
        });
      };
      texto.onkeydown = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); delete abiertos[kc]; repintar(); } };
      if (abiertos[kc] && abiertos[kc].enfocar) { abiertos[kc].enfocar = false; texto.focus(); }
    }

    var sel = el.querySelector('.gsh-espera-a');
    if (sel) {
      sel.onchange = function () {
        if (window.ListaNuevo && sel.value === ListaNuevo.NUEVO) return;   /* «+ Nuevo…»: lo atiende la lista (js/lista-nuevo-listas.js) y vuelve a avisar al elegir */
        var v = sel.value;
        delete abiertos[ke];
        guardar(sel, 'guardar a quién se espera', function () {
          return GE().cambiarGuia(a, function (guion) {
            var k = GE().indiceDe(guion, id);
            if (k === -1) return false;
            var t = guion[k];
            if (GuiaEsperaA.valorDe(t) === v) return false;
            delete t.esperaAlEnviar;
            if (v) t.esperaA = v; else delete t.esperaA;
            GuiaEsperaA.limpiar(t);
          });
        });
      };
      if (abiertos[ke] && abiertos[ke].enfocar) { abiertos[ke].enfocar = false; sel.focus(); }
    }
  }

  function engancharRotulo(el, a, repintar) {
    var id = el.dataset.rotulo, campo = el.querySelector('.agr-texto');
    if (!campo) return;
    if (!id) {   /* el rótulo nuevo: solo existe cuando se le escribe el texto */
      campo.onchange = function () {
        var v = campo.value.trim();
        if (!v) return;
        guardar(campo, 'añadir el rótulo a la guía', function () {
          return GE().cambiarGuia(a, function (guion) { guion.push({ id: GuiasGuion.nuevoId(), texto: v, rotulo: true }); }).then(function () { delete nuevoRotulo[a.nombre]; });
        });
      };
      campo.onblur = function () {   /* sin texto al salir, el rótulo nuevo se va; si solo se repintó la lista, el campo nuevo sigue ahí */
        setTimeout(function () { if (campo.isConnected && document.activeElement !== campo && !campo.value.trim() && nuevoRotulo[a.nombre]) { delete nuevoRotulo[a.nombre]; repintar(); } }, 0);
      };
      campo.onkeydown = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); delete nuevoRotulo[a.nombre]; repintar(); } };
      campo.focus();
      return;
    }
    campo.onchange = function () {
      var v = campo.value.trim();
      if (!v) { repintar(); return; }   /* un rótulo vacío no se guarda: se queda como estaba */
      guardar(campo, 'cambiar el rótulo', function () {
        return GE().cambiarGuia(a, function (guion) { var k = GE().indiceDe(guion, id); if (k === -1 || guion[k].texto === v) return false; guion[k].texto = v; });
      });
    };
    campo.onkeydown = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); repintar(); } };
    function mover(delta) {
      return function () {
        if (window.GuiaDeshacer) GuiaDeshacer.pista(id);   /* fila 1023 */
        guardar(el.querySelector('.agi-mandos'), 'mover el rótulo', function () {
          return GE().cambiarGuia(a, function (guion) {   /* se mueve solo él: las tareas de debajo cambian de grupo, como en Ajustes */
            var k = GE().indiceDe(guion, id), j = k + delta;
            if (k === -1 || j < 0 || j >= guion.length) return false;
            var x = guion[k]; guion[k] = guion[j]; guion[j] = x;
          });
        });
      };
    }
    var s = el.querySelector('.agr-subir'), b = el.querySelector('.agr-bajar'), q = el.querySelector('.agr-quitar');
    if (s) s.onclick = mover(-1);
    if (b) b.onclick = mover(1);
    if (q) q.onclick = function () {
      guardar(q, 'quitar el rótulo de la guía', function () {
        return GE().cambiarGuia(a, function (guion) { var k = GE().indiceDe(guion, id); if (k === -1) return false; guion.splice(k, 1); });
      });
    };
  }

  function enganchar(caja, a, abierto) {
    if (!puede(a, abierto)) return;
    var repintar = function () { AsuntoSinHitos.repintar(); };
    Array.prototype.forEach.call(caja.querySelectorAll('.ash-tarea'), function (el) { engancharTarea(el, a, repintar); });
    Array.prototype.forEach.call(caja.querySelectorAll('.agr'), function (el) { engancharRotulo(el, a, repintar); });
    var nuevo = caja.querySelector('.agm-anadir-rotulo');
    if (nuevo) nuevo.onclick = function () { nuevoRotulo[a.nombre] = true; repintar(); };
  }

  return { botonesHTML: botonesHTML, panelesHTML: panelesHTML, rotulosAntes: rotulosAntes, anadirRotuloHTML: anadirRotuloHTML, enganchar: enganchar,
           _interno: { abiertos: abiertos, nuevoRotulo: nuevoRotulo } };
})();
window.AsuntoGuiaMas = AsuntoGuiaMas;
