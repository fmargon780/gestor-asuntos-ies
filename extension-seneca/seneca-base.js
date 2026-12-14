/* seneca-base.js — lo común del robot en las páginas de Séneca (fila 953, docs/953-ROBOT-RECORRIDO-ENTERO.md).
   Va antes que seneca.js, en el mismo mundo de la extensión: lo deja en `window.__RS`. Sin IA.
   Séneca ya no va en marcos: es una sola página (docs/917-SENECA-VISTO.md). Los botones se distinguen por `aria-label` y las
   casillas por su `id` fijo, los mismos en los dos libros. Aquí: leer y apuntar el trabajo en `chrome.storage.local` (la «mesa»
   que también lee puente.js), saber en qué pantalla de Séneca se está, poner un valor en una casilla y dar el latido que dice a la
   app que Séneca está abierto. */
(function () {
  'use strict';
  if (window.__RS) return;
  var RS = window.__RS = { TRABAJO: 'robot.trabajo', ESTADO: 'robot.estado', LATIDO: 'robot.latido', VERSION: 2 };
  RS.instancia = Math.random().toString(36).slice(2);   /* una por cada carga de página: quien lleva el trabajo */

  RS.norm = function (t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); };
  RS.leer = function () { return new Promise(function (ok) { chrome.storage.local.get(RS.TRABAJO, function (r) { ok(r[RS.TRABAJO] || null); }); }); };
  RS.guardar = function (t) { var o = {}; o[RS.TRABAJO] = t; return new Promise(function (ok) { chrome.storage.local.set(o, ok); }); };
  RS.decir = function (t, fase, mensaje, extra) {
    var o = {}; o[RS.ESTADO] = Object.assign({ id: t.id, fase: fase, mensaje: mensaje || '' }, extra || {});
    return new Promise(function (ok) { chrome.storage.local.set(o, ok); });
  };
  RS.pausa = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  RS.visible = function (e) { return !!e && (e.offsetWidth > 0 || e.offsetHeight > 0 || e.getClientRects().length > 0); };
  RS.activo = function (e) { return RS.visible(e) && !e.disabled && e.getAttribute('aria-disabled') !== 'true'; };
  RS.porId = function (id) { return document.querySelector('[id="' + id + '"]'); };
  RS.boton = function (aria) { return Array.prototype.filter.call(document.querySelectorAll('[aria-label="' + aria + '"]'), RS.visible)[0] || null; };

  /* El título de la pantalla (no el menú): encabezados y cajas de título que no están dentro de un enlace, botón, menú o lista. */
  RS.titulo = function () {
    var t = '';
    Array.prototype.forEach.call(document.querySelectorAll('h1,h2,h3,h4,h5,[role=heading],legend,[class*=titulo],[class*=title],[id*=titulo],[id*=title]'), function (e) {
      if (!RS.visible(e) || e.closest('nav,[role=menu],[role=menubar],[role=tab],a,button,li')) return;
      t += ' ' + String(e.textContent || '').slice(0, 120);
    });
    return RS.norm(t + ' ' + document.title);
  };
  /* En qué pantalla se está: { tipo: 'lista' | 'asiento' | 'adjuntos' | 'otra', libro: 'entrada' | 'salida' | '' } */
  RS.pagina = function () {
    var t = RS.titulo(), m;
    if (/archivos adjuntos del asiento/.test(t)) return { tipo: 'adjuntos', libro: '' };
    if ((m = /asiento del libro de (entrada|salida)/.exec(t))) return { tipo: 'asiento', libro: m[1] };
    if ((m = /libro de (entrada|salida)/.exec(t))) return { tipo: 'lista', libro: m[1] };
    return { tipo: 'otra', libro: '' };
  };
  /* El primer elemento visible cuyo texto (o aria-label) es justo ese; el más pequeño si hay varios anidados. */
  RS.porTexto = function (texto, selector) {
    var n = RS.norm(texto), hallados = Array.prototype.filter.call(document.querySelectorAll(selector || 'a,button,li,span,div,td,[role=tab],[role=menuitem],[aria-label]'), function (e) {
      if (!RS.visible(e)) return false;
      var propio = RS.norm(e.getAttribute('aria-label') || '') === n || RS.norm(e.getAttribute('title') || '') === n || (e.textContent.length < 80 && RS.norm(e.textContent) === n);
      return propio;
    });
    return hallados.filter(function (e) { return !hallados.some(function (o) { return o !== e && e.contains(o); }); })[0] || null;
  };

  /* Pone un valor en una casilla. En una lista, la opción que se llame igual (o empiece igual); si no la hay, se queda como estaba y devuelve false. */
  RS.poner = function (c, valor) {
    var v = RS.norm(valor);
    if (c.tagName === 'SELECT') {
      var ops = Array.prototype.slice.call(c.options);
      var op = ops.filter(function (o) { return RS.norm(o.textContent) === v; })[0] || ops.filter(function (o) { return v && RS.norm(o.textContent).indexOf(v) === 0; })[0];
      if (!op) return false;
      c.value = op.value;
    } else if (c.tagName === 'INPUT' || c.tagName === 'TEXTAREA') {
      var cual = c.tagName === 'INPUT' ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
      var poner = Object.getOwnPropertyDescriptor(cual, 'value');
      if (poner && poner.set) poner.set.call(c, valor); else c.value = valor;
    } else return false;
    ['input', 'change', 'blur'].forEach(function (n) { c.dispatchEvent(new Event(n, { bubbles: true })); });
    return true;
  };

  RS.aBytes = function (b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  RS.aBase64 = function (buf) { var u = new Uint8Array(buf), s = '', t = 32768; for (var i = 0; i < u.length; i += t) s += String.fromCharCode.apply(null, u.subarray(i, i + t)); return btoa(s); };

  /* El latido: mientras haya una página de Séneca con sesión (sin la casilla de la clave), la app sabe que Séneca está abierto. */
  RS.latir = function () {
    if (!document.body || document.querySelector('input[type=password]') || (document.body.innerText || '').length < 20) return;
    var o = {}; o[RS.LATIDO] = Date.now(); chrome.storage.local.set(o);
  };
  RS.latir();
  document.addEventListener('DOMContentLoaded', RS.latir);
  setInterval(RS.latir, 4000);

  /* Lo que la página ha pedido como PDF (lo apunta captura.js, en el mundo de la página): el último y cuándo llegó. */
  RS.pdf = null;
  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== window || !m || m.robotSenecaPdf !== 1 || !m.b64) return;
    RS.pdf = { b64: m.b64, cuando: Date.now() };
  });
})();
