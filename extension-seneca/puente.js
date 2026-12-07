/* puente.js — va en la página del Gestor de asuntos. Pasa los mensajes entre la app y la extensión.
   La app escribe con window.postMessage({ robotSeneca: 1, de: 'app', tipo, ... }); aquí se guardan en
   chrome.storage.local (la «mesa» que también lee seneca.js) y lo que la extensión contesta vuelve a la app.
   Sin IA: solo pasa mensajes. */
(function () {
  'use strict';
  var TRABAJO = 'robot.trabajo', ESTADO = 'robot.estado';

  function haciaLaApp(m) { window.postMessage(Object.assign({ robotSeneca: 1, de: 'extension' }, m), window.location.origin); }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== window || !m || m.robotSeneca !== 1 || m.de !== 'app') return;
    if (m.tipo === 'hola') { haciaLaApp({ tipo: 'presente', version: 1 }); return; }
    if (m.tipo === 'registrar') {
      var t = { id: m.id, fase: 'rellenar', campos: m.campos || [], libro: m.libro || '', nombrePdf: m.nombrePdf || '', pdf: m.pdf || '', inicio: Date.now() };
      var o = {}; o[TRABAJO] = t; o[ESTADO] = { id: m.id, fase: 'rellenar', mensaje: 'Abre en Séneca el ' + (m.libro || 'libro') + '.' };
      chrome.storage.local.set(o);
      return;
    }
    if (m.tipo === 'cancelar') chrome.storage.local.remove(TRABAJO);
  });

  chrome.storage.onChanged.addListener(function (cambios, area) {
    if (area !== 'local' || !cambios[ESTADO] || !cambios[ESTADO].newValue) return;
    haciaLaApp(Object.assign({ tipo: 'estado' }, cambios[ESTADO].newValue));
  });

  haciaLaApp({ tipo: 'presente', version: 1 });
})();
