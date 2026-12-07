/* ============================================================
   guia-propuesta-plantilla.js — «Ver el texto» y «Así le llega» de una plantilla dentro de la ventana de una guía propuesta por Claude
   (fila 899, docs/899-REVISAR-LA-GUIA-PASO-A-PASO.md). Solo para leer: nada se puede cambiar ni se escribe en el centro.

   - `verWord(d)`: el Word de la plantilla, como se ve en «Retocar» pero sin poder tocarlo. Se lee de `_GESTOR/PLANTILLAS` si el centro ya
     lo tiene; si no (lo da de alta la propuesta), de `plantillas/` de la app.
   - `verCorreo(c, ctx)`: el correo como lo verá quien lo reciba (asunto, saludo, texto y firma, con los datos de un asunto de muestra),
     como «Así le llega» del editor de plantillas de correo.
   Solo hay un cuadro a la vez: quien llama cierra el suyo antes y lo vuelve a abrir al volver (js/guia-propuesta-vista.js).
   ============================================================ */
var GuiaPropuestaPlantilla = (function () {

  var TIPO_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  /* Los bytes del Word: primero el del centro (sin crear nada), después el de la app. */
  async function bytesDe(fichero) {
    try {
      var dir = await App.E.gestor.getDirectoryHandle('PLANTILLAS');
      return await (await (await dir.getFileHandle(fichero)).getFile()).arrayBuffer();
    } catch (e) { /* el centro aún no lo tiene */ }
    return App.leerFicheroDeLaApp('plantillas/' + fichero, 'binario');
  }

  async function mostrar(titulo, cuerpo, despues) {
    var esperar = U.preguntar(titulo, cuerpo, 'Cerrar', true);
    var cuadro = document.querySelector('#capa .cuadro');
    if (cuadro) cuadro.classList.add('cuadro-gp-plantilla');
    if (despues) await despues();
    await esperar;
    if (cuadro) cuadro.classList.remove('cuadro-gp-plantilla');
  }

  async function verWord(d) {
    var bytes = null;
    try { bytes = d.fichero ? await bytesDe(d.fichero) : null; } catch (e) { bytes = null; }
    if (!bytes) { U.aviso('No encuentro el Word de «' + d.nombre + '».', 'ambar'); return; }
    await mostrar('«' + d.nombre + '»', '<p class="nota">Es solo para leerla: no se puede cambiar aquí.</p><div class="gp-hoja" id="gp-hoja"></div>', async function () {
      try { await WordVisor.pintarEn(document.getElementById('gp-hoja'), new Blob([bytes], { type: TIPO_DOCX })); }
      catch (e) { document.getElementById('gp-hoja').innerHTML = '<p class="explica">No he podido enseñar este Word: ' + esc(U.mensajeDeError(e)) + '</p>'; }
    });
  }

  function verCorreo(c, ctx) {
    var v = ctx.muestra || {};
    function rel(t) { return Plantillas.rellenar(String(t || ''), v).texto; }
    var asunto = '';
    try { asunto = AsuntoExtracto.asiSale(c.asunto || AsuntoExtracto.modeloGeneralDeAsunto(Plantillas.enMemoria()), { unaLinea: true, valores: v }); } catch (e) { asunto = ''; }
    var cuerpo = '';
    try { cuerpo = CorreoFormato.rellenar(CorreoFormato.htmlDe({ texto: c.texto, html: c.html }), v).html; } catch (e) { cuerpo = esc(rel(c.texto)); }
    var firma = c.firma ? rel(c.firma) : (window.CorreoNucleo && CorreoNucleo.firmaDe ? CorreoNucleo.firmaDe() : '');
    var nombres = function (ids) { return (ids || []).map(function (id) { return window.PlantillaPapeles ? PlantillaPapeles.nombreDe(id) : id; }).join(', '); };
    return mostrar('Así le llega · ' + c.nombre,
      '<p class="nota">Con los datos de un asunto de muestra. Es solo para leerlo: no se puede cambiar aquí.</p>' +
      '<div class="pcp-llega gp-llega">' +
        [['Para', c.para], ['Copia', c.copia], ['Copia oculta', c.oculta]].filter(function (x) { return (x[1] || []).length; })
          .map(function (x) { return '<div class="pcp-llega-asunto"><span class="pcp-llega-rotulo">' + x[0] + '</span> ' + esc(nombres(x[1])) + '</div>'; }).join('') +
        '<div class="pcp-llega-asunto"><span class="pcp-llega-rotulo">Asunto</span> <b>' + esc(asunto) + '</b></div>' +
        '<div class="pcp-pre">' + esc(c.saludo ? rel(c.saludo) : '') + '</div>' +
        '<div class="pcp-pre correo-html">' + (cuerpo || '(vacío)') + '</div>' +
        '<div class="pcp-pre">' + esc(firma) + '</div>' +
      '</div>');
  }

  return { verWord: verWord, verCorreo: verCorreo, bytesDe: bytesDe };
})();
window.GuiaPropuestaPlantilla = GuiaPropuestaPlantilla;
