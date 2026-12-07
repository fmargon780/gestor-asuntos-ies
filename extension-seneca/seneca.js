/* seneca.js — va en todas las páginas y marcos de Séneca. Sin IA: sigue los pasos de un guion fijo, uno por vez,
   y los apunta en chrome.storage.local ('robot.trabajo') para que no los repitan dos marcos a la vez.

     rellenar   → abre el asiento nuevo (si no está abierto) y rellena los campos que sabe; NUNCA pulsa «Aceptar» (guardar):
     rellenado  → espera a que la persona guarde: cuando el clip se enciende, sigue;
     adjuntando → abre el clip, pone el PDF en «Nuevo fichero adjunto» y pulsa «Adjuntar»;
     adjuntado  → trae el PDF sellado y se lo manda a la app;
     hecho / fallo → el trabajo termina. Si algo no se encuentra, lo dice: nunca se queda callado. */
(function () {
  'use strict';
  if (window.__robotSeneca) return;
  window.__robotSeneca = true;

  var TRABAJO = 'robot.trabajo', ESTADO = 'robot.estado';
  var T = window.__robotSenecaTiempos || {};   /* solo para las pruebas */
  var ESPERA_ASIENTO = T.asiento || 3 * 60 * 1000, ESPERA_GUARDAR = T.guardar || 30 * 60 * 1000, ESPERA_ADJUNTAR = T.adjuntar || 30000;

  function norm(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function leer() { return new Promise(function (ok) { chrome.storage.local.get(TRABAJO, function (r) { ok(r[TRABAJO] || null); }); }); }
  function guardar(t) { var o = {}; o[TRABAJO] = t; return new Promise(function (ok) { chrome.storage.local.set(o, ok); }); }
  function decir(t, fase, mensaje, extra) {
    var o = {}; o[ESTADO] = Object.assign({ id: t.id, fase: fase, mensaje: mensaje }, extra || {});
    return new Promise(function (ok) { chrome.storage.local.set(o, ok); });
  }
  function visible(e) { return !!e && !e.disabled && (e.offsetWidth > 0 || e.offsetHeight > 0 || e.getClientRects().length > 0); }

  /* El texto que acompaña a un control: su etiqueta, su aria-label o lo que tiene delante. */
  function etiquetaDe(c) {
    if (c.labels && c.labels[0]) return norm(c.labels[0].textContent);
    if (c.getAttribute('aria-label')) return norm(c.getAttribute('aria-label'));
    var prev = c.previousElementSibling;
    if (prev && prev.textContent.length < 60) return norm(prev.textContent);
    var celda = c.closest('td,th,div');
    var antes = celda && celda.previousElementSibling;
    return antes && antes.textContent.length < 60 ? norm(antes.textContent) : '';
  }
  function controles() { return Array.prototype.slice.call(document.querySelectorAll('select, textarea, input:not([type=hidden]):not([type=file]):not([type=button]):not([type=submit])')); }
  function campo(etiqueta) {
    var buscada = norm(etiqueta);
    return controles().filter(function (c) { var e = etiquetaDe(c); return e === buscada || e.indexOf(buscada) === 0; })[0] || null;
  }
  function boton(regex) {
    var todos = Array.prototype.slice.call(document.querySelectorAll('button, a, input[type=button], [role=button], [title]'));
    return todos.filter(function (b) {
      var texto = norm((b.textContent || '') + ' ' + (b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || '') + ' ' + (b.value || ''));
      return regex.test(texto);
    })[0] || null;
  }

  /* Pone un valor en un control. En una lista, la opción que se llame igual; si no la hay, se queda como estaba y se dice. */
  function poner(c, valor) {
    if (c.tagName === 'SELECT') {
      var op = Array.prototype.filter.call(c.options, function (o) { return norm(o.textContent) === norm(valor); })[0];
      if (!op) return false;
      c.value = op.value;
    } else c.value = valor;
    c.dispatchEvent(new Event('input', { bubbles: true }));
    c.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function aBytes(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function aBase64(buf) { var u = new Uint8Array(buf), s = '', t = 32768; for (var i = 0; i < u.length; i += t) s += String.fromCharCode.apply(null, u.subarray(i, i + t)); return btoa(s); }

  async function paso() {
    var t = await leer();
    if (!t || t.fase === 'hecho' || t.fase === 'fallo') return;
    var edad = Date.now() - (t.inicio || Date.now());

    if (t.fase === 'rellenar') {
      var extracto = campo('Extracto');
      if (extracto && !(extracto.offsetWidth > 0 || extracto.getClientRects().length > 0)) extracto = null;   /* el asiento existe en la página pero no está abierto */
      if (!extracto) {
        var nuevo = boton(/nuevo asiento/);
        if (nuevo && visible(nuevo) && !t.abierto) { t.abierto = true; await guardar(t); nuevo.click(); return; }
        if (document.querySelector('iframe, frame')) return;   /* una página con marcos: el asiento estará en uno de ellos, que decide */
        if (edad > ESPERA_ASIENTO) { t.fase = 'fallo'; await guardar(t); await decir(t, 'fallo', 'No he encontrado el asiento nuevo en Séneca. Ábrelo tú (' + (t.libro || 'el libro que toca') + ') y rellénalo a mano.'); }
        return;
      }
      t.fase = 'rellenado'; await guardar(t);   /* primero se apunta, después se hace: así ningún otro marco lo repite */
      var faltan = [];
      (t.campos || []).forEach(function (c) {
        if (!c.valor) return;
        var control = campo(c.etiqueta);
        if (!control || !poner(control, c.valor)) faltan.push(c.etiqueta);
      });
      await decir(t, 'rellenado', 'Repasa el asiento en Séneca y pulsa Guardar.' + (faltan.length ? ' No he podido rellenar: ' + faltan.join(', ') + '.' : ''), { faltan: faltan });
      return;
    }

    if (t.fase === 'rellenado') {
      if (edad > ESPERA_GUARDAR) { t.fase = 'fallo'; await guardar(t); await decir(t, 'fallo', 'Séneca no ha guardado el asiento a tiempo. Si lo guardas, adjunta el PDF a mano.'); return; }
      var clip = boton(/adjunt|clip|archivos/);
      if (!clip || !visible(clip)) return;   /* sigue apagado: todavía no se ha guardado */
      t.fase = 'adjuntando'; t.inicioAdjuntar = Date.now(); await guardar(t);
      await decir(t, 'adjuntando', 'Adjuntando el PDF…');
      clip.click();
      return;
    }

    if (t.fase === 'adjuntando') {
      var fichero = document.querySelector('input[type=file]');
      var adjuntar = boton(/^adjuntar$|\badjuntar\b/);
      if (fichero && adjuntar && visible(adjuntar) && !t.adjuntado) {
        t.adjuntado = true; await guardar(t);
        var dt = new DataTransfer();
        dt.items.add(new File([aBytes(t.pdf)], t.nombrePdf || 'documento.pdf', { type: 'application/pdf' }));
        fichero.files = dt.files;
        fichero.dispatchEvent(new Event('change', { bubbles: true }));
        adjuntar.click();
        t.fase = 'adjuntado'; t.inicioDescarga = Date.now(); await guardar(t);
        return;
      }
      if (Date.now() - (t.inicioAdjuntar || Date.now()) > ESPERA_ADJUNTAR && !t.adjuntado && (fichero || !document.querySelector('iframe, frame'))) {
        t.fase = 'fallo'; await guardar(t); await decir(t, 'fallo', 'No he podido adjuntar el PDF en Séneca. Adjúntalo tú con el clip.');
      }
      return;
    }

    if (t.fase === 'adjuntado') {
      var enlace = Array.prototype.filter.call(document.querySelectorAll('a[href]'), function (a) {
        return norm(a.textContent).indexOf(norm(t.nombrePdf)) !== -1 || /descargar/.test(norm(a.textContent + ' ' + (a.title || '')));
      })[0];
      if (enlace && !t.descargando) {
        t.descargando = true; await guardar(t);
        try {
          var r = await fetch(enlace.href, { credentials: 'include' });
          if (!r.ok) throw new Error('Séneca contestó ' + r.status);
          var b64 = aBase64(await r.arrayBuffer());
          t.fase = 'hecho'; await guardar(t);
          await decir(t, 'sellado', 'Traigo el sellado de Séneca.', { sellado: b64 });
        } catch (e) {
          t.fase = 'fallo'; await guardar(t);
          await decir(t, 'fallo', 'El PDF está adjunto, pero no he podido traer el sellado (' + (e && e.message || e) + '). Descárgalo y guárdalo encima del documento como siempre.');
        }
        return;
      }
      if (Date.now() - (t.inicioDescarga || Date.now()) > ESPERA_ADJUNTAR && !t.descargando && !document.querySelector('iframe, frame')) {
        t.fase = 'fallo'; await guardar(t); await decir(t, 'fallo', 'El PDF está adjunto, pero no encuentro dónde descargar el sellado. Descárgalo y guárdalo encima del documento como siempre.');
      }
    }
  }

  var ocupado = false;
  setInterval(function () { if (ocupado) return; ocupado = true; paso().catch(function () { /* se vuelve a intentar */ }).then(function () { ocupado = false; }); }, 600);
})();
