/* ============================================================
   demo/datos-hueco-sello.js — la copia de pruebas de la fila 902 (docs/902-HUECO-PARA-EL-SELLO-SOLO.md), solo con
   `?demo=1&auto=1&sello=1` (sin el parámetro no hace nada, así no se mueven los recuentos de las demás pruebas).
   En el asunto de Pablo Aguilar, cuatro PDF de papel con registro:
     - «SOLICITUD» (nos llega, se registra de entrada): uno con texto arriba a la derecha y otro con texto solo arriba a la izquierda;
     - «OFICIO» (lo hacemos, se registra de salida): uno con membrete arriba a la izquierda y otro firmado con texto arriba;
     - «INFORME» (nos llega, se registra de entrada): uno con el sitio libre.
   Los textos del propio PDF dicen qué caso es. Todo inventado. `Demo.huecoSello.construir(asuntoNombre, hace)` lo llama
   js/demo/datos-asuntos.js.
   ============================================================ */
(function () {
  'use strict';
  window.Demo = window.Demo || {};

  function pedido() { return /(?:^|[?&])sello=1(?:&|$)/.test(location.search); }

  async function pdf(textos, firmado) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    var pagina = doc.addPage([595, 842]);
    textos.forEach(function (t) { pagina.drawText(t.texto, { x: t.x, y: t.y, size: 14, font: fuente }); });
    var bytes = await doc.save();
    if (!firmado) return bytes;
    var extra = new TextEncoder().encode('\n% firma 1 << /Type /Sig /Filter /Adobe.PPKLite /ByteRange [0 100 200 300] >>');
    var junto = new Uint8Array(bytes.length + extra.length);
    junto.set(bytes, 0); junto.set(extra, bytes.length);
    return junto;
  }

  async function construir(asuntoNombre, hace) {
    if (!pedido()) return;
    var carpeta = await App.E.abiertos.getDirectoryHandle(asuntoNombre);
    ['SOLICITUD', 'INFORME', 'OFICIO'].forEach(function (t) { if (App.E.tiposDocumento.indexOf(t) === -1) App.E.tiposDocumento.push(t); });   /* para que «Registrar» reconozca el tipo */
    await RecorridoTipo.poner('SOLICITUD', { entra: true, registro: true });
    await RecorridoTipo.poner('INFORME', { entra: true, registro: true });
    await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Dirección', registro: true, envia: false });
    var casos = [
      { tipo: 'SOLICITUD', texto: 'Solicitud con texto arriba a la derecha', pdf: await pdf([{ texto: 'Texto en la esquina de arriba a la derecha', x: 300, y: 825 }, { texto: 'Cuerpo de la solicitud (copia de pruebas)', x: 50, y: 700 }]) },
      { tipo: 'SOLICITUD', texto: 'Solicitud con texto solo arriba a la izquierda', pdf: await pdf([{ texto: 'Membrete arriba a la izquierda', x: 40, y: 825 }, { texto: 'Cuerpo de la solicitud (copia de pruebas)', x: 50, y: 700 }]) },
      { tipo: 'OFICIO', texto: 'Oficio con membrete arriba a la izquierda', pdf: await pdf([{ texto: 'Membrete arriba a la izquierda', x: 40, y: 825 }, { texto: 'Cuerpo del oficio (copia de pruebas)', x: 50, y: 700 }]) },
      { tipo: 'OFICIO', texto: 'Oficio firmado con texto arriba', firmas: 1, pdf: await pdf([{ texto: 'Membrete arriba a la izquierda', x: 40, y: 825 }, { texto: 'Cuerpo del oficio firmado (copia de pruebas)', x: 50, y: 700 }], true) },
      { tipo: 'INFORME', texto: 'Informe con el sitio libre', pdf: await pdf([{ texto: 'Cuerpo del informe (copia de pruebas)', x: 50, y: 700 }]) }
    ];
    for (var i = 0; i < casos.length; i++) {
      var c = casos[i], fecha = hace(2);
      var numero = (await Numeros.reservar('documentos', '')).numero;
      var nombre = Nombres.montarDocumento({ fecha: fecha, tipo: c.tipo, extension: 'pdf', numeroDoc: numero });
      await Carpetas.escribirBytes(carpeta, nombre, c.pdf, 'application/pdf');
      var datos = { tipo: c.tipo, fecha: fecha, texto: c.texto, campos: [], valores: {}, registros: [] };
      if (c.firmas) datos.firmas = c.firmas;
      await DocumentosDatos.anotar(asuntoNombre, numero, datos);
    }
  }

  window.Demo.huecoSello = { construir: construir };
})();
