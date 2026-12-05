/* ============================================================
   tarea-documento-borrar.js — al borrar a mano un documento del asunto, la tarea que lo tiene colgado deja de
   enseñarlo (fila 832, docs/832-BORRAR-DOCUMENTO-DE-UNA-TAREA.md). Lo usan los dos botones «Borrar»: la lista de
   documentos de la ficha (js/ficha-documentos-fila.js) y la ventana «Documentos» (js/documentos.js).

     var ant = await TareaDocumentoBorrar.preparar(asunto, nombreDelFichero);
     var ok = await Papelera.preguntarBorrar(nombre, ant.nota);   // ant.nota: la línea del aviso, o ''
     … Papelera.mandarDocumentoDeAsunto(…) …
     await ant.aplicar();                                          // después de borrar

   No va dentro de Papelera.mandarDocumentoDeAsunto: los borrados internos (sustituir, separar, unir, repartir…)
   ponen otro documento en su lugar y no pasan por aquí.
   ============================================================ */
window.TareaDocumentoBorrar = (function () {

  var NADA = { nota: '', aplicar: async function () {} };

  function lista(nombres) {
    var n = nombres.map(function (t) { return '«' + U.escapar(t) + '»'; });
    return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1];
  }

  /* De los ficheros de la carpeta, el gemelo que queda sin el que se borra (el PDF antes que el Word), o ''. */
  function gemeloQueQueda(ficheros, nombre) {
    var T = window.TareasConDocumento;
    var otros = ficheros.map(function (f) { return f.nombre; }).filter(function (n) { return n !== nombre && T.mismo(n, nombre); });
    if (!otros.length) return '';
    var HD = window.HitoMesaDocumentos;
    var g = HD && HD.agrupar ? HD.agrupar(otros, null) : [];
    return g.length ? g[0].nombre : otros[0];
  }

  /* Antes de preguntar: mira qué tareas tienen el documento colgado. Si algo falla al mirar, el borrado sigue como siempre. */
  async function preparar(a, nombre) {
    var T = window.TareasConDocumento;
    if (!T || !window.Hitos || !a || !nombre) return NADA;
    try {
      var hitos = await Hitos.hitosDe(a.nombre);
      var tareas = T.tareasConElDocumento(a, hitos, nombre);
      if (!tareas.length) return NADA;
      var gemelo = gemeloQueQueda(await Carpetas.ficheros(a.handle), nombre);
      var textos = [];
      tareas.forEach(function (t) { if (textos.indexOf(t.texto) === -1) textos.push(t.texto); });
      var uno = textos.length === 1;
      return {
        nota: gemelo ? '' : '<p>Este documento está en ' + (uno ? 'la tarea ' : 'las tareas ') + lista(textos) + '. Si lo borras, ' +
          (uno ? 'la tarea se queda' : 'esas tareas se quedan') + ' sin documento.</p>',
        aplicar: async function () {
          try {
            await Hitos.cambiar(function (d) {
              var e = d.porAsunto && d.porAsunto[a.nombre];
              if (e) T.recorrer(e.hitos, function (h) { T.alBorrar(h, nombre, gemelo); });
              return d;
            });
            if (window.HitosPanel && HitosPanel.programarRepintado) HitosPanel.programarRepintado();
          } catch (err) {
            if (window.U && U.accesorio) U.accesorio('Documento mandado a la papelera, pero no he podido quitarlo de su tarea', err);
          }
        }
      };
    } catch (e) {
      return NADA;
    }
  }

  return { preparar: preparar };
})();
