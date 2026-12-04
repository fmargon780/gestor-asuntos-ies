/* ============================================================
   lector-factura.js — el número y la fecha de una factura, leídos del texto
   de un PDF (4-dic-2026, fila 810, docs/810-FACTURA-REPETIDA.md).

   Una sola función pública, `leer`, **pura**: no toca disco ni pantalla. La
   llama `LectorDocumentos.analizar` (js/lector-documentos.js) y devuelve su
   resultado en `analisis.factura`. Sin OCR: un escaneado sin texto no trae
   número y la casilla queda vacía. Nunca decide: solo propone.

   Un texto «parece una factura» cuando trae la palabra «factura» y algún NIF
   de empresa. Si no lo parece, o no se encuentra número, devuelve null.

   Devuelve: { numero, fecha: 'dd/mm/aaaa' o '', nif: NIF del proveedor o '' }
   ============================================================ */
var LectorFactura = (function () {

  var MESES = { enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6, julio: 7, agosto: 8,
    septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12 };

  function dos(n) { n = String(n); return n.length < 2 ? '0' + n : n; }

  function quitarTildes(v) { return String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  /* El primer trozo con alguna cifra, tras una de las formas de escribir «factura número». Letras, cifras, «-», «/» y «.». */
  var TOKEN = '([A-Za-z0-9][A-Za-z0-9\\-\\/\\.]*)';
  var PREFIJOS = [
    'n[uú]mero\\s+de\\s+factura',
    'n\\.?\\s?[º°o]\\.?\\s*(?:de\\s+)?factura',
    'factura\\s*(?:n\\.?\\s?[º°o]\\.?|n[uú]m(?:ero)?\\.?)',
    'factura\\s*:'
  ];

  function numeroDe(texto) {
    for (var i = 0; i < PREFIJOS.length; i++) {
      var re = new RegExp(PREFIJOS[i] + '\\s*[:.\\-]?\\s*' + TOKEN, 'ig'), m;
      while ((m = re.exec(texto))) {
        var t = m[1].replace(/[.\-\/]+$/, '');
        if (/\d/.test(t)) return t;
      }
    }
    return '';
  }

  function fechaDe(texto, porDefecto) {
    var re = /fecha\s+(?:de\s+)?(?:factura|expedici[oó]n)\s*[:.]?\s*(?:(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})|(\d{1,2})\s+de\s+([a-záéíóúñ]+)\s+de\s+(\d{4}))/i;
    var m = re.exec(texto);
    if (m) {
      if (m[1]) return dos(m[1]) + '/' + dos(m[2]) + '/' + m[3];
      var mes = MESES[quitarTildes(m[5])];
      if (mes) return dos(m[4]) + '/' + dos(mes) + '/' + m[6];
    }
    return porDefecto || '';
  }

  /* El NIF del proveedor: el del tercero de empresa ya reconocido, el del desconocido que se propone dar de alta,
     o el primer NIF de empresa del texto. */
  function nifDe(documentos, tercero, desconocido) {
    var limpio = function (v) { return String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); };
    if (tercero && tercero.categoria === 'EMPRESAS' && tercero.persona && tercero.persona.nif) return limpio(tercero.persona.nif);
    if (desconocido && desconocido.categoria === 'EMPRESAS' && desconocido.documento) return limpio(desconocido.documento);
    var nifs = (documentos || []).filter(function (d) { return d.clase === 'NIF'; });
    return nifs.length ? nifs[0].valor : '';
  }

  function leer(texto, fechaDelAnalisis, documentos, tercero, desconocido) {
    texto = String(texto || '');
    if (!/factura/i.test(texto)) return null;
    var nif = nifDe(documentos, tercero, desconocido);
    if (!nif) return null;
    var numero = numeroDe(texto);
    if (!numero) return null;
    return { numero: numero, fecha: fechaDe(texto, fechaDelAnalisis), nif: nif };
  }

  return { leer: leer };
})();
