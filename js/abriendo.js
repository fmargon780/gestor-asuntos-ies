/* Fila 856 (docs/856-ABRIR-RAPIDO.md): la línea de la caja de entrada mientras la página abre.
   Se carga la primera y suelta (no va en el fichero junto). Dice:
     · «Abriendo el Gestor…», siempre mientras abre;
     · «Hay una versión nueva: poniéndola…», si es la primera vez que este navegador abre esta versión
       y ya había abierto otra (la versión de la copia publicada va en `data-version` de #arranque,
       que escribe scripts/juntar-piezas.mjs; en el repositorio sin juntar no hay y no se compara);
     · a los 60 segundos añade que está tardando más de lo normal;
     · si falla la carga de una pieza, lo dice en rojo con lo que dice el navegador.
   Mientras dura, `window.GestorAbriendo.activo` es verdadero y «Entrar» sigue apagado
   (App.revisarArranque, js/nucleo.js). js/abriendo-fin.js lo apaga al cargar la última pieza. */
(function () {
  'use strict';
  var CLAVE = 'gestor.ultimaVersionAbierta';
  var linea = document.getElementById('arranque-abriendo');
  var arranque = document.getElementById('arranque');
  var version = arranque ? (arranque.getAttribute('data-version') || '') : '';
  var estado = window.GestorAbriendo = { activo: true, version: version, clave: CLAVE, fallo: false };

  var anterior = '';
  try { anterior = localStorage.getItem(CLAVE) || ''; } catch (e) { /* nada */ }
  var texto = (version && anterior && anterior !== version) ? 'Hay una versión nueva: poniéndola…' : 'Abriendo el Gestor…';
  if (linea) linea.textContent = texto;

  estado.aviso = setTimeout(function () {
    if (!estado.activo || estado.fallo || !linea) return;
    linea.textContent = texto + ' Está tardando más de lo normal. Si no termina, recarga la página.';
  }, 60000);

  /* Una pieza que no carga (los errores de carga no suben: se oyen en la captura). */
  window.addEventListener('error', function (ev) {
    var t = ev.target;
    if (!estado.activo || !linea) return;
    if (t && t.tagName === 'SCRIPT' && t.src) {
      estado.fallo = true;
      linea.className = 'nota arranque-abriendo aviso-rojo';
      linea.textContent = 'No se ha podido cargar «' + t.getAttribute('src') + '». El navegador no la ha traído. Recarga la página.';
    } else if (ev.message && !estado.fallo) {
      estado.fallo = true;
      linea.className = 'nota arranque-abriendo aviso-rojo';
      linea.textContent = 'El Gestor no ha podido abrir: ' + ev.message;
    }
  }, true);
}());
