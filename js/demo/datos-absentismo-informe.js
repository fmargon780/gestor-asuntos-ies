/* ============================================================
   demo/datos-absentismo-informe.js — el informe de absentismo INVENTADO de la copia de pruebas (fila 1046), con la
   forma del de Séneca: A4 girado (/Rotate 90), dos páginas, un bloque por unidad, los meses en la cabecera con «Días» y
   «Nº Mod Hor.» a sus lados. Solo con `?demo=1&auto=1&absentismo=1` (lo pide js/demo/datos-absentismo.js).
   Trae: faltas en el mes del oficio, solo en otros meses, un solo apellido, un nombre partido en dos renglones, dos con
   el mismo nombre (una pareja que la unidad distingue y otra que no), uno que no está, uno que ya no está matriculado,
   uno con otra unidad y una unidad que sigue en la segunda página. Ningún nombre es real.
   ============================================================ */
(function () {
  'use strict';

  var MESES = ['Septiembre', 'Octubre', 'Noviembre', 'Diciembre', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio'];

  /* El mes del oficio (el anterior al de hoy; en verano, junio), otro mes distinto y el año en que empieza el curso. */
  function meses() {
    var hoy = new Date(), d = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1);
    var m = d.getMonth() + 1, a = d.getFullYear();
    var i = m >= 9 ? m - 9 : (m <= 6 ? m + 3 : 9);
    return { mes: i, otro: i === 0 ? 1 : i - 1, curso: m >= 9 ? a : a - 1 };
  }

  /* [nombre (o sus dos renglones), 'mes' | 'otro' | 'ambos'] por unidad. */
  var BLOQUES = [
    { unidad: '1º ESO A', curso: '1º de E.S.O.', alumnos: [['Nieto Salas, Hugo', 'mes']] },
    { unidad: '1º ESO B', curso: '1º de E.S.O.', alumnos: [['Ruiz Moreno, Elena', 'ambos'], ['Benali , Yasmina', 'mes']] },
    { unidad: '1º ESO C', curso: '1º de E.S.O.', alumnos: [['Vega Lozano, Paula', 'mes']] },
    { unidad: '2º ESO A', curso: '2º de E.S.O.', alumnos: [['Castillo Pardo, Mario', 'otro'], ['Nieto Salas, Hugo', 'otro'],
      [['Fernández de Córdoba Villanueva,', 'María de los Ángeles'], 'mes']] },
    { unidad: '3º ESO C', curso: '3º de E.S.O.', alumnos: [['Soto Gil, Ana', 'mes']], pasaDePagina: true,
      siguen: [['Prieto Vidal, Noa', 'mes'], ['Lorente Casas, Álvaro', 'mes']] }
  ];

  async function construir() {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var cual = meses();
    var centro = function (k) { return 245 + k * 55; };   /* el centro de cada mes; el 10 es «Total» */
    var pagina = null, y = 0;

    /* (x, y) tal como se ve en la hoja apaisada; con /Rotate 90 es (y, x) en la hoja sin girar. */
    function texto(t, x, yy, tam) { pagina.drawText(String(t), { x: yy, y: x, size: tam || 8, font: fuente, rotate: PDFLib.degrees(90) }); }
    function centrado(t, x, yy, tam) { texto(t, x - fuente.widthOfTextAtSize(String(t), tam || 8) / 2, yy, tam); }
    function nueva() {
      pagina = doc.addPage([595, 842]);
      pagina.setRotation(PDFLib.degrees(90));
      pagina.drawText('Documento inventado para pruebas', { x: 20, y: 300, size: 7, font: fuente });   /* margen: sale en vertical */
      texto('INFORME DE ABSENTISMO DEL ALUMNADO (inventado)', 30, 40, 11);
      texto('AÑO ACADÉMICO ' + cual.curso + '/' + (cual.curso + 1), 30, 56, 9);
      y = 80;
    }
    function cabecera() {
      texto('Alumno/a', 30, y);
      MESES.concat(['Total']).forEach(function (m, k) { centrado(m, centro(k), y); });
      y += 12;
      MESES.concat(['Total']).forEach(function (m, k) { texto('Días', centro(k) - 22, y, 6); texto('Nº Mod Hor.', centro(k) - 3, y, 5); });
      y += 18;
    }
    function fila(a) {
      var nombre = [].concat(a[0]), faltas = {};
      if (a[1] !== 'otro') faltas[cual.mes] = [3, 14];
      if (a[1] !== 'mes') faltas[cual.otro] = [2, 9];
      nombre.forEach(function (n, k) { texto(n, 30, y + k * 10); });
      var yy = y + (nombre.length - 1) * 10, total = [0, 0];
      Object.keys(faltas).forEach(function (k) {
        centrado(faltas[k][0], centro(+k) - 12, yy); centrado(faltas[k][1], centro(+k) + 12, yy);
        total[0] += faltas[k][0]; total[1] += faltas[k][1];
      });
      centrado(total[0], centro(10) - 12, yy); centrado(total[1], centro(10) + 12, yy);
      y = yy + 22;
    }

    nueva();
    BLOQUES.forEach(function (b) {
      texto('Curso: ' + b.curso, 30, y); y += 14;
      texto('Unidad: ' + b.unidad, 30, y); y += 16;
      cabecera();
      b.alumnos.forEach(fila);
      if (b.pasaDePagina) { nueva(); cabecera(); b.siguen.forEach(fila); }
      y += 6;
    });
    return await doc.save();
  }

  /* Fila 1047: un protocolo escaneado inventado. Con `pesado` (megas), lleva una imagen que pesa eso (solo con `&pesado=1`). */
  async function protocolo(deQuien, pesado) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var pagina = doc.addPage([595, 842]);
    if (pesado) pagina.drawImage(await doc.embedJpg(await ruido(pesado)), { x: 0, y: 0, width: 595, height: 842 });
    pagina.drawText('Protocolo de absentismo (inventado) de ' + deQuien, { x: 40, y: 780, size: 13, font: fuente, color: PDFLib.rgb(0, 0, 0) });
    return await doc.save();
  }

  /* Un JPEG pequeño de mentira con `megas` de relleno detrás del final de la imagen: pesa como un escaneo enorme y se
     pinta al momento; al volver a guardarlo, el relleno se va. */
  async function ruido(megas) {
    var lienzo = document.createElement('canvas');
    lienzo.width = 1700; lienzo.height = 2400;
    var c = lienzo.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, 1700, 2400);
    c.fillStyle = '#ddd'; c.fillRect(100, 600, 1500, 1500);
    var blob = await new Promise(function (ok) { lienzo.toBlob(ok, 'image/jpeg', 0.9); });
    var foto = new Uint8Array(await blob.arrayBuffer());
    var todo = new Uint8Array(foto.length + Math.round(megas * 1024 * 1024));
    todo.set(foto);
    return todo;
  }

  window.Demo = window.Demo || {};
  window.Demo.absentismoInforme = { construir: construir, meses: meses, protocolo: protocolo };
})();
