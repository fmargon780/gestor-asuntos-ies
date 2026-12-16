/* ============================================================
   cambios-documento.js — fila 999 (docs/999-CAMBIOS-ANTERIORES-Y-DOCUMENTO.md): el documento que justifica una
   línea de «Cambios de sus datos» (la sentencia, la resolución, el certificado del Registro). Máximo uno por
   línea. Se guarda como copia en `_GESTOR/cambios-de-datos/AAMMDD CAMBIO DE DATOS <id de la línea>.<ext>` y el
   nombre queda en el campo `documento` de la línea (js/cambios-de-datos.js). El original no se toca.
   ============================================================ */
var CambiosDocumento = (function () {
  var CARPETA = 'cambios-de-datos';

  function sinPermiso() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function carpeta(crear) { return App.E.gestor.getDirectoryHandle(CARPETA, { create: !!crear }); }

  function nombreDe(linea, extension) {
    var f = String(linea.fecha || U.hoyIso()).replace(/-/g, '').slice(2, 8);
    return f + ' CAMBIO DE DATOS ' + linea.id + (extension ? '.' + extension : '');
  }

  /* Cuelga el documento de una línea. `elegido`: un fichero ya elegido (la ventana de «Apuntar un cambio anterior»
     lo elige antes de que exista la línea); sin él se abre el explorador. Devuelve true si quedó colgado. */
  async function colgar(linea, elegido) {
    if (sinPermiso()) return false;
    if (linea.documento && !elegido) {
      var cambiar = await U.preguntar('Cambiar el documento', '<p>Esta línea ya tiene un documento. ¿Lo cambio por el nuevo?</p>', 'Cambiarlo');
      if (!cambiar) return false;
    }
    var h = elegido || null;
    if (!h) {
      try { h = await Carpetas.elegirFichero(); }
      catch (e) { if (e && e.name === 'AbortError') return false; throw e; }
    }
    var original = await h.getFile();
    var nombre = nombreDe(linea, Nombres.extensionDe(original.name));
    var dir = await carpeta(true);
    await Carpetas.copiarFicheroEn(dir, h, nombre);
    var copia = await (await dir.getFileHandle(nombre)).getFile();
    if (copia.size !== original.size) {
      try { await dir.removeEntry(nombre); } catch (e2) { /* ya no está */ }
      throw new Error('La copia no ha salido completa. No se ha colgado el documento.');
    }
    var anterior = linea.documento;
    await CambiosDeDatos.editarLinea(linea.id, function (l) { l.documento = nombre; });
    linea.documento = nombre;
    if (anterior && anterior !== nombre) { try { await dir.removeEntry(anterior); } catch (e3) { /* ya no estaba */ } }
    U.aviso('Documento colgado.', 'bueno');
    return true;
  }

  /* Abre el documento en otra pestaña. */
  async function ver(linea) {
    if (!linea.documento) return false;
    try {
      var f = await (await (await carpeta(false)).getFileHandle(linea.documento)).getFile();
      var url = URL.createObjectURL(f);
      window.open(url, '_blank');
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      return true;
    } catch (e) {
      U.fallo('No he podido abrir el documento', e);
      return false;
    }
  }

  async function quitar(linea) {
    if (sinPermiso() || !linea.documento) return false;
    var ok = await U.preguntar('Quitar el documento', '<p>¿Quito el documento de este cambio? El fichero se borra de la carpeta del gestor.</p>', 'Quitarlo');
    if (!ok) return false;
    var nombre = linea.documento;
    await CambiosDeDatos.editarLinea(linea.id, function (l) { l.documento = ''; });
    linea.documento = '';
    try { await (await carpeta(false)).removeEntry(nombre); } catch (e) { /* ya no estaba */ }
    return true;
  }

  return { colgar: colgar, ver: ver, quitar: quitar, nombreDe: nombreDe, carpetaDe: carpeta, CARPETA: CARPETA };
})();
window.CambiosDocumento = CambiosDocumento;
