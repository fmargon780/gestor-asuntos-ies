/* ============================================================
   demo/datos-plantillas-pdf.js — lo que necesita «Formularios del centro en PDF, tal cual» (fila 1042,
   docs/1042-FORMULARIOS-DEL-CENTRO-EN-PDF.md) en la copia de pruebas. Todo inventado.
   Solo con `&pdf=1` (como `&membrete=1`): así «Generar documento ▾» de BAJA MEDICA no cambia en las demás pruebas.

   Dos plantillas en PDF del tipo BAJA MEDICA (PERSONAL):
     - «Solicitud de permiso (PDF)»: un formulario con texto.
     - «Autorización escaneada (PDF)»: una página que es una imagen (como un escaneo), sin texto.
   `Demo.plantillasPdf.construir()` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  async function escaneo() {
    var lienzo = document.createElement('canvas'); lienzo.width = 420; lienzo.height = 594;
    var cx = lienzo.getContext('2d');
    cx.fillStyle = '#f4f1e8'; cx.fillRect(0, 0, 420, 594);
    cx.fillStyle = '#222'; cx.font = 'bold 22px sans-serif'; cx.fillText('AUTORIZACION (escaneada)', 30, 60);
    cx.font = '16px sans-serif';
    for (var i = 0; i < 9; i++) { cx.fillText('Linea ' + (i + 1) + ': ______________________', 30, 120 + i * 40); }
    var blob = await new Promise(function (r) { lienzo.toBlob(r, 'image/png'); });
    return new Uint8Array(await blob.arrayBuffer());
  }

  async function construir() {
    if (!/(^|[?&])pdf=1(&|$)/.test(location.search)) return;
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var carpeta = await PlantillasDocumento._interno.carpetaDePlantillas();

    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var pagina = doc.addPage([595, 842]);
    pagina.drawText('SOLICITUD DE PERMISO (formulario de pruebas)', { x: 50, y: 780, size: 16, font: fuente });
    ['Nombre y apellidos: ____________________________', 'Motivo: ____________________________________', 'Fecha: ____ / ____ / ________', 'Firma:']
      .forEach(function (t, i) { pagina.drawText(t, { x: 50, y: 720 - i * 40, size: 12, font: fuente }); });
    await Carpetas.escribirBytes(carpeta, 'Solicitud de permiso.pdf', await doc.save(), 'application/pdf');

    var doc2 = await PDFLib.PDFDocument.create();
    var pagina2 = doc2.addPage([420, 594]);
    var imagen = await doc2.embedPng(await escaneo());
    pagina2.drawImage(imagen, { x: 0, y: 0, width: 420, height: 594 });
    await Carpetas.escribirBytes(carpeta, 'Autorización escaneada.pdf', await doc2.save(), 'application/pdf');

    await Plantillas.guardar(App.E.gestor, function (actual) {
      function fila(nombre, fichero, tipoDocumento) {
        actual.documentos.push({ id: Plantillas.idNuevoDocumento(), tipo: 'BAJA MEDICA', categoria: 'PERSONAL', nombre: nombre, fichero: fichero,
          tipoDocumento: tipoDocumento, texto: '', firmante: '', vistoBueno: '', conLogoCentro: true });
      }
      fila('Solicitud de permiso', 'Solicitud de permiso.pdf', 'FORMULARIO');
      fila('Autorización escaneada', 'Autorización escaneada.pdf', 'AUTORIZACIÓN');
      return actual;
    });
  }

  window.Demo = window.Demo || {};
  window.Demo.plantillasPdf = { construir: construir };
})();
