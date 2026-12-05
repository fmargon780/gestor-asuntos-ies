/* ============================================================
   bandeja-guardar-archivado.js — guardar un correo en un asunto CERRADO sin reabrirlo (fila 869).

   Un asunto archivado ya no tiene su ficha en `_GESTOR/asuntos.json`: vive en `_ficha.json` de su carpeta del ARCHIVO (fila 64).
   `App.anotarLista` y `Notas.anadirAuto` escriben en `asuntos.json` y, con un cerrado, dejarían allí una ficha suelta (solo con notas e
   hilos). Con «Guardar sin reabrir» la nota del correo y la huella de su hilo se escriben entonces en esa `_ficha.json`, y la
   huella también en la entrada del índice del ARCHIVO (para reconocer la próxima respuesta). Los asuntos cerrados que sí siguen en
   `asuntos.json` (los de antes de la fila 64) van por el camino de siempre.
   ============================================================ */
window.BandejaArchivado = (function () {

  /* ¿Cerrado y sin ficha en asuntos.json? Entonces su ficha está en su carpeta. */
  function esDelArchivo(elAsunto) {
    if (!window.Bandeja || !Bandeja.estaArchivado(elAsunto.ficha)) return false;
    var registro = (App.E.registro && App.E.registro.asuntos) || {};
    return !registro[elAsunto.nombre];
  }

  /* Cambia la ficha de la carpeta `destino` con `cambio(ficha)` y la vuelve a escribir. */
  async function cambiarFicha(destino, cambio) {
    if (!window.FichaArchivo) return;
    var ficha = (await FichaArchivo.leer(destino)) || {};
    cambio(ficha);
    await FichaArchivo.escribir(destino, ficha);
  }

  /* La nota automática del correo: la misma forma que `Notas.anadirAuto`. */
  async function anotarCorreo(destino, apunte) {
    await cambiarFicha(destino, function (ficha) {
      var nota = { texto: apunte.texto, quien: (window.Gestor && Gestor.usuario()) || '', cuando: U.ahora(), auto: true };
      Object.keys(apunte.extra || {}).forEach(function (k) {
        var v = apunte.extra[k];
        if (v !== undefined && v !== null && v !== '') nota[k] = v;
      });
      ficha.notas = (Array.isArray(ficha.notas) ? ficha.notas : []).concat([nota]);
      ficha.notaEl = nota.cuando; ficha.notaPor = nota.quien;
    });
  }

  /* La huella del hilo, en la ficha y en el índice del ARCHIVO. */
  async function apuntarHuella(destino, elAsunto, d) {
    if (!d || !d.id) return;
    var huella = Bandeja.huellaDelCorreo(d);
    await cambiarFicha(destino, function (ficha) {
      ficha.hilos = (Array.isArray(ficha.hilos) ? ficha.hilos : []).filter(function (h) { return !(h && h.id === d.id); }).concat([huella]);
    });
    if (!window.IndiceArchivo) return;
    try {
      var leido = await IndiceArchivo.leerDisco({ todos: true });
      var entrada = leido && leido.ok && (leido.datos.asuntos || []).filter(function (e) { return e.nombre === elAsunto.nombre; })[0];
      if (!entrada) return;
      entrada.hilos = (entrada.hilos || []).filter(function (h) { return h.id !== d.id; })
        .concat([{ id: huella.id, matriculas: huella.matriculas }]);
      await IndiceArchivo.anadirEntrada(entrada);
    } catch (e) { /* el índice es prescindible: se reconstruye */ }
  }

  return { esDelArchivo: esDelArchivo, anotarCorreo: anotarCorreo, apuntarHuella: apuntarHuella };
})();
