/* ============================================================
   cuadro-trabajando.js — «Pasando…», «Uniendo…» mientras dura un traslado largo (fila 1016).

   `CuadroTrabajando.mientras(titulo, texto, boton, hacer)`: abre un cuadro con el botón apagado y su texto («Pasando…»),
   sin Cancelar, mientras `hacer()` trabaja; al acabar (o fallar) lo cierra y devuelve lo que devolvió `hacer`.
   Si otro cuadro lo sustituye por el camino, no toca el nuevo.
   ============================================================ */
var CuadroTrabajando = (function () {
  async function mientras(titulo, texto, boton, hacer) {
    var cerrado = false;
    var promesa = U.preguntar(titulo, '<p>' + texto + '</p>', boton, true);
    promesa.then(function () { cerrado = true; });
    var aceptar = document.getElementById('cuadro-aceptar');
    aceptar.disabled = true;
    try { return await hacer(); }
    finally {
      await Promise.resolve();
      if (!cerrado) { aceptar.disabled = false; aceptar.click(); }
    }
  }
  return { mientras: mientras };
})();
window.CuadroTrabajando = CuadroTrabajando;
