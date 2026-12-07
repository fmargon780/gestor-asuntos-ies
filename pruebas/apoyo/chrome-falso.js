/* Un `chrome.storage.local` de mentira para probar la extensión «Robot de Séneca» sin instalarla (fila 903).
   Guarda en localStorage (lo comparten las páginas y marcos del mismo sitio) y avisa a los demás con un BroadcastChannel. */
(function () {
  'use strict';
  if (window.chrome && window.chrome.storage) return;
  var CLAVE = 'chrome-falso', oyentes = [], canal = new BroadcastChannel('chrome-falso');
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { return {}; } }
  function escribir(o) { localStorage.setItem(CLAVE, JSON.stringify(o)); }
  function avisar(cambios) { oyentes.forEach(function (f) { f(cambios, 'local'); }); }
  canal.onmessage = function (ev) { avisar(ev.data); };
  window.chrome = window.chrome || {};
  window.chrome.storage = {
    local: {
      get: function (k, cb) { var o = leer(), r = {}; (Array.isArray(k) ? k : [k]).forEach(function (x) { if (x in o) r[x] = JSON.parse(JSON.stringify(o[x])); }); setTimeout(function () { cb(r); }, 0); },
      set: function (nuevo, cb) {
        var o = leer(), cambios = {};
        Object.keys(nuevo).forEach(function (k) { cambios[k] = { oldValue: o[k], newValue: JSON.parse(JSON.stringify(nuevo[k])) }; o[k] = cambios[k].newValue; });
        escribir(o); canal.postMessage(cambios); avisar(cambios);
        if (cb) setTimeout(cb, 0);
      },
      remove: function (k, cb) { var o = leer(), cambios = {}; (Array.isArray(k) ? k : [k]).forEach(function (x) { cambios[x] = { oldValue: o[x] }; delete o[x]; }); escribir(o); canal.postMessage(cambios); avisar(cambios); if (cb) cb(); }
    },
    onChanged: { addListener: function (f) { oyentes.push(f); } }
  };
})();
