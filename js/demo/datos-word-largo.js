/* ============================================================
   demo/datos-word-largo.js — un Word de varias páginas en la copia de pruebas
   (fila 818, docs/818-WORD-POR-PAGINAS.md): para ver que se enseña partido en hojas como en Word.

   En la carpeta del asunto de Aguilar Ponce, Pablo: «Relación del alumnado (varias páginas).docx», A4, con
     - un pie «Página X de Y» (campos PAGE y NUMPAGES),
     - unos párrafos largos, una línea con tabulador y puntos hasta el margen derecho,
     - una tabla de 45 filas con su fila de títulos («Repetir como fila de encabezado»).
   Todo inventado. `Demo.wordLargo.escribir(carpeta)` lo llama js/demo/datos-plantilla.js (`construirPdf`).
   Sin número de documento ni apunte en los datos: es solo un fichero más de la carpeta.
   ============================================================ */
(function () {
  'use strict';

  var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  var CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  var NOMBRE = 'Relación del alumnado (varias páginas).docx';

  function t(txt) { return '<w:r><w:t xml:space="preserve">' + txt + '</w:t></w:r>'; }
  function parrafo(txt) { return '<w:p>' + t(txt) + '</w:p>'; }
  function celda(txt) { return '<w:tc><w:tcPr><w:tcW w:w="2800" w:type="dxa"/></w:tcPr><w:p>' + t(txt) + '</w:p></w:tc>'; }
  function fila(a, b, c, titulos) {
    return '<w:tr>' + (titulos ? '<w:trPr><w:tblHeader/></w:trPr>' : '') + celda(a) + celda(b) + celda(c) + '</w:tr>';
  }
  function campo(instr, valor) {
    return '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ' + instr + ' </w:instrText></w:r>' +
      '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' + t(valor) + '<w:r><w:fldChar w:fldCharType="end"/></w:r>';
  }

  function cuerpo() {
    var LOREM = 'Texto de ejemplo inventado para comprobar que el Word se reparte en hojas como en Word: lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. ';
    var x = '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr><w:t>RELACIÓN DEL ALUMNADO</w:t></w:r></w:p>';
    x += '<w:p><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9071"/></w:tabs></w:pPr>' + t('Nombre del centro') + '<w:r><w:tab/></w:r>' + t('IES de pruebas') + '</w:p>';
    for (var i = 1; i <= 8; i++) x += parrafo('Apartado ' + i + '. ' + new Array(6).join(LOREM));
    x += '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>' +
      ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (b) { return '<w:' + b + ' w:val="single" w:sz="4" w:space="0" w:color="808080"/>'; }).join('') +
      '</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="2800"/><w:gridCol w:w="2800"/><w:gridCol w:w="2800"/></w:tblGrid>';
    x += fila('Nº', 'Alumno', 'Curso', true);
    for (var k = 1; k <= 45; k++) x += fila(String(k), 'Apellido' + k + ' Inventado, Nombre', ((k % 4) + 1) + 'º ESO ' + 'ABC'.charAt(k % 3));
    x += '</w:tbl>';
    for (var j = 9; j <= 11; j++) x += parrafo('Apartado ' + j + '. ' + new Array(4).join(LOREM));
    return x + '<w:sectPr><w:footerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1417" w:right="1417" w:bottom="1417" w:left="1417" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>';
  }

  function bytes() {
    var entradas = [
      { nombre: '[Content_Types].xml', texto: CAB + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>' },
      { nombre: '_rels/.rels', texto: CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { nombre: 'word/document.xml', texto: CAB + '<w:document ' + W + '><w:body>' + cuerpo() + '</w:body></w:document>' },
      { nombre: 'word/_rels/document.xml.rels', texto: CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>' },
      { nombre: 'word/footer1.xml', texto: CAB + '<w:ftr ' + W + '><w:p>' + t('Página ') + campo('PAGE', '1') + t(' de ') + campo('NUMPAGES', '1') + '</w:p></w:ftr>' },
      { nombre: 'word/styles.xml', texto: CAB + '<w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>' }
    ];
    return Demo.plantilla.zip(entradas);
  }

  async function escribir(carpeta) {
    await Carpetas.escribirBytes(carpeta, NOMBRE, bytes(), Demo.plantilla.WORD);
  }

  window.Demo = window.Demo || {};
  window.Demo.wordLargo = { escribir: escribir, NOMBRE: NOMBRE, bytes: bytes };
})();
