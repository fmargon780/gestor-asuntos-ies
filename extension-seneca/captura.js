/* captura.js — va en el mundo de la propia página de Séneca (manifest: "world": "MAIN"), fila 953.
   Séneca pide el documento con el sello (`nav/EnviarFichero.jsp`, un `application/pdf`) cuando se pulsa «Ver documentación».
   Aquí solo se escucha esa respuesta: si es un PDF, se avisa a seneca.js (que vive en otro mundo) con un mensaje de la página.
   No cambia nada de lo que Séneca recibe ni de lo que enseña, y no guarda nada en el disco. Sin IA. */
(function () {
  'use strict';
  if (window.__robotSenecaCaptura) return;
  window.__robotSenecaCaptura = true;

  function aBase64(buf) { var u = new Uint8Array(buf), s = '', t = 32768; for (var i = 0; i < u.length; i += t) s += String.fromCharCode.apply(null, u.subarray(i, i + t)); return btoa(s); }
  function esPdf(tipo) { return /application\/pdf/i.test(String(tipo || '')); }
  function avisar(buf) { try { window.postMessage({ robotSenecaPdf: 1, b64: aBase64(buf) }, window.location.origin); } catch (e) { /* no crítico */ } }

  var fetchOriginal = window.fetch;
  if (typeof fetchOriginal === 'function') {
    window.fetch = function () {
      var p = fetchOriginal.apply(this, arguments);
      p.then(function (r) { if (r && esPdf(r.headers && r.headers.get('content-type'))) r.clone().arrayBuffer().then(avisar, function () { /* sin copia */ }); }, function () { /* lo suyo */ });
      return p;
    };
  }

  var abrir = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function () {
    this.addEventListener('load', function () {
      try {
        if (!esPdf(this.getResponseHeader('content-type'))) return;
        if (this.responseType === 'arraybuffer') avisar(this.response);
        else if (this.responseType === 'blob') this.response.arrayBuffer().then(avisar, function () { /* sin copia */ });
      } catch (e) { /* no crítico */ }
    });
    return abrir.apply(this, arguments);
  };
})();
