/* ============================================================
   carpeta-vieja-aviso.js — lo que se hace DESPUÉS de trasladar carpetas archivadas a otra persona (filas 1015 y 1016).

   Al unir una ficha, al pasarla a Administraciones o al pasar una empresa desde Mantenimiento, lo principal son los asuntos
   movidos; esto va después, sin retrasar lo principal:
     - `CarpetaVieja.despues(o)`: pone al día en el índice del ARCHIVO solo las carpetas movidas (nunca lo reconstruye entero)
       y quita la carpeta vieja con `Carpetas.quitarSiVacia`. Devuelve { carpetaVieja, fallos }; no lanza.
         o = { categoria, tercero, dirDestino, movidas: [{ viejo, nuevo }], padreViejo, nombreViejo }
         (categoria y tercero: los del DESTINO; padreViejo y nombreViejo: dónde estaba la carpeta vieja; sin ellos no se quita nada.)
     - `CarpetaVieja.avisar(r)`: el aviso ámbar si la carpeta vieja no se quitó (sin quitar el verde de lo principal).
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

  async function despues(o) {
    var fallos = [], carpetaVieja = null;
    if (window.IndiceArchivo && o.dirDestino && (o.movidas || []).length) {
      try {
        for (var i = 0; i < o.movidas.length; i++) {
          var m = o.movidas[i];
          if (m.viejo !== m.nuevo) await IndiceArchivo.quitarEntrada(m.viejo);
          var h = await o.dirDestino.getDirectoryHandle(m.nuevo);
          await IndiceArchivo.anadirEntrada(await IndiceArchivo.entradaDe(h, m.nuevo, o.categoria, o.tercero, o.categoria + ' / ' + o.tercero, '', App.E.tipos));
        }
      } catch (e) { fallos.push('el índice del archivo (Reconstruir el índice lo arregla): ' + U.mensajeDeError(e)); }
    }
    if (o.padreViejo && o.nombreViejo) {
      try { carpetaVieja = Object.assign({ nombre: o.nombreViejo }, await Carpetas.quitarSiVacia(o.padreViejo, o.nombreViejo)); }
      catch (e2) { carpetaVieja = { nombre: o.nombreViejo, quitada: false, motivo: 'ocupada', error: e2 }; }
    }
    return { carpetaVieja: carpetaVieja, fallos: fallos };
  }

  return { texto: texto, avisar: avisar, despues: despues };
})();
window.CarpetaVieja = CarpetaVieja;
