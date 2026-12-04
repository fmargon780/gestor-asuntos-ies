/* Fila 856 (docs/856-ABRIR-RAPIDO.md): la última pieza que carga la página. Quita la línea
   «Abriendo el Gestor…», apunta en este navegador la versión abierta y enciende «Entrar». */
(function () {
  'use strict';
  var est = window.GestorAbriendo;
  if (!est) return;
  est.activo = false;
  clearTimeout(est.aviso);
  if (!est.fallo) {
    var linea = document.getElementById('arranque-abriendo');
    if (linea && linea.parentNode) linea.parentNode.removeChild(linea);
    try { if (est.version) localStorage.setItem(est.clave, est.version); } catch (e) { /* nada */ }
  }
  if (window.App && App.revisarArranque) App.revisarArranque();
}());
