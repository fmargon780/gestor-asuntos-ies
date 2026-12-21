/* ============================================================
   listado-pago-pdf.js — el PDF del listado para el pago de la AITE (fila 1033, docs/1033-LISTADO-PARA-EL-PAGO-AITE.md).

   Un PDF apaisado con el membrete del centro: título, curso de la ayuda, fecha y número del asunto; una tabla con nº,
   beneficiario, DNI, unidad, cuenta, kilómetros e importe (con salto de página y la cabecera repetida); y el total con el número
   de transferencias. Se guarda SOLO en la carpeta del asunto colectivo, como `AAMMDD LISTADO DE PAGO D26-….pdf` (tipo de
   documento LISTADO DE PAGO, creado solo si no existe, sin firma ni registro). pdf-lib viene de js/pdf-herramientas.js.
   Nada de esto va a «Medidas», ni a «Soporte», ni a la consola: lleva cuentas de otras familias.
   ============================================================ */
var ListadoPagoPdf = (function () {

  var TIPO_DOCUMENTO = 'LISTADO DE PAGO';
  var CORTO = 'LISTADO DE PAGO';

  /* Helvetica de pdf-lib solo sabe escribir WinAnsi: lo que no cabe se cambia por «?» en vez de romper. */
  var EXTRA_WINANSI = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
  function limpio(t) {
    return String(t || '').normalize('NFC').split('').map(function (c) {
      var k = c.charCodeAt(0);
      if (k === 9) return ' ';
      if ((k >= 32 && k <= 126) || (k >= 160 && k <= 255) || EXTRA_WINANSI.indexOf(c) !== -1) return c;
      return '?';
    }).join('');
  }

  function cuentaEnGrupos(c) { return window.CamposClases ? CamposClases.ibanEnGrupos(c) : String(c || ''); }

  /* `d` = { centro, curso, fecha, numero, filas: [{ nombre, dni, unidad, cuenta, km, importe }] }. Devuelve los bytes. */
  async function pdfDe(d) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var normal = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var negrita = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    var gris = PDFLib.rgb(0.35, 0.35, 0.35), negro = PDFLib.rgb(0, 0, 0);
    var ANCHO = 841.89, ALTO = 595.28, M = 40, SALTO = 15;
    var COL = { n: M, nombre: M + 26, dni: 250, unidad: 332, cuenta: 408, km: 640, importe: ANCHO - M };   /* x de cada columna; km e importe, alineados a la derecha */
    var pagina, y, imagen = null;

    if (window.Membrete && Membrete.montar) {
      try { var m = await Membrete.montar({ conLogoCentro: true }); if (m && m.bytes) imagen = await doc.embedPng(m.bytes); }
      catch (e) { imagen = null; }   /* sin membrete, como el resto de documentos */
    }

    function texto(t, x, yy, tam, fuente, color) { pagina.drawText(limpio(t), { x: x, y: yy, size: tam, font: fuente || normal, color: color || negro }); }
    function derecha(t, xDer, yy, tam, fuente) { var f = fuente || normal, s = limpio(t); pagina.drawText(s, { x: xDer - f.widthOfTextAtSize(s, tam), y: yy, size: tam, font: f, color: negro }); }
    function cabeceraTabla() {
      texto('Nº', COL.n, y, 9, negrita); texto('Beneficiario', COL.nombre, y, 9, negrita); texto('DNI', COL.dni, y, 9, negrita);
      texto('Unidad', COL.unidad, y, 9, negrita); texto('Cuenta (IBAN)', COL.cuenta, y, 9, negrita);
      derecha('Km', COL.km, y, 9, negrita); derecha('Importe', COL.importe, y, 9, negrita);
      y -= 6;
      pagina.drawLine({ start: { x: M, y: y }, end: { x: ANCHO - M, y: y }, thickness: 0.6, color: gris });
      y -= SALTO;
    }
    function nuevaPagina(conCabecera) { pagina = doc.addPage([ANCHO, ALTO]); y = ALTO - M; if (conCabecera) cabeceraTabla(); }
    function corta(t, ancho, tam) {
      var s = limpio(t);
      while (s.length > 3 && normal.widthOfTextAtSize(s, tam) > ancho) s = s.slice(0, -2);
      return s !== limpio(t) ? s + '…' : s;
    }

    nuevaPagina(false);
    if (imagen) {
      var escala = Math.min((ANCHO - 2 * M) / imagen.width, 60 / imagen.height, 1);
      pagina.drawImage(imagen, { x: M, y: y - imagen.height * escala, width: imagen.width * escala, height: imagen.height * escala });
      y -= imagen.height * escala + 12;
    } else if (d.centro) { texto(d.centro, M, y, 11, negrita); y -= SALTO + 6; }
    texto('Ayuda Individualizada para el Transporte Escolar (AITE): listado para el pago', M, y, 14, negrita); y -= 20;
    texto('Curso de la ayuda: ' + d.curso + '   ·   Fecha: ' + ListadoPagoDatos.fechaCorta(d.fecha).replace(/-/g, '/') + (d.numero ? '   ·   Asunto ' + d.numero : ''), M, y, 10.5, normal);
    y -= SALTO + 10;
    cabeceraTabla();

    d.filas.forEach(function (f, i) {
      if (y < M + 50) nuevaPagina(true);
      texto(String(i + 1), COL.n, y, 9);
      texto(corta(f.nombre, COL.dni - COL.nombre - 6, 9), COL.nombre, y, 9);
      texto(f.dni || 'No consta', COL.dni, y, 9);
      texto(corta(f.unidad || '', COL.cuenta - COL.unidad - 6, 9), COL.unidad, y, 9);
      texto(cuentaEnGrupos(f.cuenta), COL.cuenta, y, 9);
      derecha(f.km || '', COL.km, y, 9);
      derecha(ListadoPagoDatos.eur(f.importe), COL.importe, y, 9);
      y -= SALTO;
    });

    if (y < M + 50) nuevaPagina(false);
    y -= 4;
    pagina.drawLine({ start: { x: COL.cuenta, y: y + 11 }, end: { x: ANCHO - M, y: y + 11 }, thickness: 0.6, color: gris });
    var k = d.filas.length;
    texto('Total (' + ListadoPagoDatos.plural(k, 'transferencia', 'transferencias') + ')', COL.cuenta, y, 10.5, negrita);
    derecha(ListadoPagoDatos.eur(ListadoPagoDatos.totalDe(d.filas)), COL.importe, y, 10.5, negrita);

    var paginas = doc.getPages();
    paginas.forEach(function (p, i) {
      pagina = p;
      var num = 'Página ' + (i + 1) + ' de ' + paginas.length;
      texto(num, ANCHO - M - normal.widthOfTextAtSize(num, 8), 24, 8, normal, gris);
    });
    doc.setTitle(limpio('Listado para el pago de la AITE ' + d.curso));
    return doc.save();
  }

  /* ---------- guardarlo en el asunto colectivo ---------- */

  async function asegurarTipoDeDocumento() {
    if (!window.App || !App.E || !Array.isArray(App.E.tiposDocumento)) return;
    if (App.E.tiposDocumento.indexOf(TIPO_DOCUMENTO) === -1) {
      if (window.Borrados && Borrados.revivir) await Borrados.revivir(App.E.gestor, 'tiposDocumento', TIPO_DOCUMENTO);
      App.E.tiposDocumento.push(TIPO_DOCUMENTO);
      await App.guardarTiposDocumento();
    }
    if (window.TiposDocumentoCortos && !TiposDocumentoCortos.de(TIPO_DOCUMENTO)) {
      try { await TiposDocumentoCortos.poner(TIPO_DOCUMENTO, CORTO); } catch (e) { /* sin nombre corto, sale el entero */ }
    }
  }

  /* El asunto colectivo (con su carpeta) por su clave. */
  function asuntoDe(clave) {
    return ((App.E.listaAbiertos || []).filter(function (x) { return x.nombre === clave; })[0]) || null;
  }

  /* Escribe el PDF en la carpeta del asunto y lo apunta en su ficha. Devuelve { nombre, numeroDoc }. */
  async function guardar(a, bytes, fecha) {
    if (!a || !a.handle) throw new Error('No encuentro la carpeta del asunto.');
    await asegurarTipoDeDocumento();
    var numeroDoc = (await Numeros.reservar('documentos', '')).numero;
    var nombre = Nombres.montarDocumento({ fecha: fecha, tipo: TIPO_DOCUMENTO, extension: 'pdf', numeroDoc: numeroDoc });
    await Carpetas.escribirBytes(a.handle, nombre, bytes, 'application/pdf');
    try { await DocumentosDatos.anotar(a.nombre, numeroDoc, { tipo: TIPO_DOCUMENTO, fecha: fecha, registros: [], campos: [], texto: '', listadoPago: true }); }
    catch (e) { U.accesorio('El listado está guardado, pero no he podido apuntar sus datos en la ficha', e); }
    return { nombre: nombre, numeroDoc: numeroDoc };
  }

  return { pdfDe: pdfDe, guardar: guardar, asuntoDe: asuntoDe, limpio: limpio, TIPO_DOCUMENTO: TIPO_DOCUMENTO };
})();
window.ListadoPagoPdf = ListadoPagoPdf;
