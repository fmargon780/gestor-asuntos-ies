/* ============================================================
   carpeta-vieja-aviso.js — el aviso ámbar de la carpeta vieja (fila 1015).

   Al unir una ficha o pasarla a Administraciones, la carpeta vieja del ARCHIVO se quita con `Carpetas.quitarSiVacia`.
   Si no se ha podido, aquí se dice, en ámbar y sin quitar el verde de lo principal (`U.accesorio`).
   `CarpetaVieja.avisar({ nombre, quitada, motivo, error })`: no hace nada si se quitó (o si no hay dato).
   ============================================================ */
var CarpetaVieja = (function () {
  function texto(r) {
    if (!r || r.quitada || !r.nombre) return '';
    if (r.motivo === 'tiene cosas') return 'La carpeta «' + r.nombre + '» del ARCHIVO no se ha quitado porque aún tiene cosas dentro.';
    return 'La carpeta «' + r.nombre + '» del ARCHIVO se ha quedado vacía y no he podido quitarla.';
  }

  function avisar(r) {
    var t = texto(r);
    if (t) U.accesorio(t.replace(/\.$/, ''));
    return t;
  }

  return { texto: texto, avisar: avisar };
})();
window.CarpetaVieja = CarpetaVieja;
