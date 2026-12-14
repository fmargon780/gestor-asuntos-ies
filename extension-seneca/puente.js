/* puente.js — va en la página del Gestor de asuntos. Pasa los mensajes entre la app y la extensión (versión 2, fila 953).
   La app escribe con window.postMessage({ robotSeneca: 1, de: 'app', tipo, ... }); aquí se guardan en chrome.storage.local (la «mesa»
   que también lee seneca.js) y lo que la extensión contesta vuelve a la app.
     hola       → contesta «presente» con la versión, si hay una página de Séneca abierta con sesión (el latido) y el trabajo que haya a medias;
     registrar  → deja el trabajo en la mesa (libro, casillas con su orden y el PDF);
     ir         → (fila 965) deja el trabajo `ir` con la ruta de menús de Séneca; el robot la recorre y deja Séneca en esa pantalla, sin rellenar ni pulsar nada más;
     cancelar   → quita el trabajo.
   Las reglas de qué va en cada casilla viven en la app: el robot solo sabe moverse por Séneca. Sin IA: solo pasa mensajes. */
(function () {
  'use strict';
  var TRABAJO = 'robot.trabajo', ESTADO = 'robot.estado', LATIDO = 'robot.latido', PDF = 'robot.pdf', VERSION = 2;
  var FINALES = ['hecho', 'fallo', 'cancelado'];

  function haciaLaApp(m) { window.postMessage(Object.assign({ robotSeneca: 1, de: 'extension' }, m), window.location.origin); }

  function presente(n) {
    chrome.storage.local.get([TRABAJO, LATIDO], function (r) {
      var t = r[TRABAJO] || null;
      haciaLaApp({
        tipo: 'presente', version: VERSION, n: n || '', ir: true,   /* fila 965: sabe llevar Séneca a una pantalla */
        seneca: !!(r[LATIDO] && Date.now() - r[LATIDO] < 15000),
        trabajo: t && t.tipo !== 'ir' && FINALES.indexOf(t.fase) === -1 ? {   /* un viaje a una pantalla no es un registro a medias */ id: t.id, nombrePdf: t.nombrePdf, libro: t.libro, fase: t.fase } : null
      });
    });
  }

  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== window || !m || m.robotSeneca !== 1 || m.de !== 'app') return;
    if (m.tipo === 'hola') { presente(m.n); return; }
    if (m.tipo === 'registrar') {
      var t = { id: m.id, fase: 'abrir', sentido: m.sentido === 'entrada' ? 'entrada' : 'salida', libro: m.libro || '', nombrePdf: m.nombrePdf || '', casillas: m.casillas || [], inicio: Date.now() };
      var o = {}; o[TRABAJO] = t; o[PDF] = m.pdf || '';
      chrome.storage.local.set(o);
      return;
    }
    if (m.tipo === 'ir') {   /* fila 965 */
      var ruta = (Array.isArray(m.ruta) ? m.ruta : []).map(function (x) { return String(x || '').trim(); }).filter(Boolean);
      if (!ruta.length) return;
      var v = { id: m.id, tipo: 'ir', fase: 'ir', ruta: ruta, paso: 0, inicio: Date.now() }, w = {}; w[TRABAJO] = v;
      chrome.storage.local.set(w);
      return;
    }
    if (m.tipo === 'cancelar') chrome.storage.local.remove([TRABAJO, PDF]);
  });

  chrome.storage.onChanged.addListener(function (cambios, area) {
    if (area !== 'local' || !cambios[ESTADO] || !cambios[ESTADO].newValue) return;
    haciaLaApp(Object.assign({ tipo: 'estado' }, cambios[ESTADO].newValue));
  });

  presente('');
})();
