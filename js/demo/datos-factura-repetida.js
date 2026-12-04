/* ============================================================
   demo/datos-factura-repetida.js — lo que necesita «Que la app avise si llega una factura que ya tenemos» (fila 810,
   docs/810-FACTURA-REPETIDA.md) en la copia de pruebas, todo inventado:
     - un asunto FACTURA de «Papelería La Esquina, S.L.» (NIF B87654321, el de uno de los pedidos de «Material») con su
       documento FACTURA ya guardado con el número F-118 y fecha de este año;
     - dos PDF sueltos en «Por clasificar», los dos con la factura F-118 de ese proveedor: uno de este año (repetida:
       sale el aviso rojo) y otro del año anterior (no es la misma: sin aviso).
   `Demo.facturaRepetida.construir({ crearAsunto, hace })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var PROVEEDOR = 'Papelería La Esquina, S.L.', NIF = 'B87654321', NUMERO = 'F-118';

  async function pdf(lineas) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var pagina = doc.addPage([595, 842]);
    lineas.forEach(function (l, i) { pagina.drawText(l, { x: 50, y: 780 - i * 20, size: 12, font: fuente }); });
    return doc.save();
  }

  function dmy(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  async function construir(o) {
    var tipo = (App.E.tipos || []).filter(function (t) { return t.tipo === 'FACTURA'; })[0];
    if (!tipo) return;
    var fechaFactura = o.hace(22);                       /* de este año (la demostración corre en cualquier fecha: mismo año que «hoy») */
    var anoAntes = String(parseInt(fechaFactura.slice(0, 4), 10) - 1);
    var cabecera = [PROVEEDOR, 'NIF ' + NIF, 'Factura nº ' + NUMERO];

    /* El asunto con la factura ya guardada. */
    var asunto = await o.crearAsunto(tipo, 'EMPRESAS', Nombres.terceroEmpresa({ nombre: PROVEEDOR, nif: NIF }), fechaFactura, {});
    var carpeta = await App.E.abiertos.getDirectoryHandle(asunto);
    var numeroDoc = (await Numeros.reservar('documentos', '')).numero;
    var nombre = Nombres.montarDocumento({ fecha: fechaFactura, tipo: 'FACTURA', extension: 'pdf', numeroDoc: numeroDoc });
    await Carpetas.escribirBytes(carpeta, nombre, await pdf(cabecera.concat(['Fecha factura: ' + dmy(fechaFactura)])), 'application/pdf');
    await DocumentosDatos.anotar(asunto, numeroDoc, { tipo: 'FACTURA', fecha: fechaFactura, registros: [], campos: [], texto: '', factura: { num: NUMERO, fecha: fechaFactura, nif: NIF } });

    /* Los dos sueltos de «Por clasificar». */
    await Carpetas.escribirBytes(App.E.abiertos, 'Factura Papelería La Esquina.pdf',
      await pdf(cabecera.concat(['Fecha factura: ' + dmy(fechaFactura), 'Cartulina azul: 5 x 8,10 EUR'])), 'application/pdf');
    await Carpetas.escribirBytes(App.E.abiertos, 'Factura Papelería La Esquina del año pasado.pdf',
      await pdf(cabecera.concat(['Fecha factura: 15/11/' + anoAntes, 'Cartulina azul: 4 x 7,90 EUR'])), 'application/pdf');
  }

  window.Demo = window.Demo || {};
  window.Demo.facturaRepetida = { construir: construir };
})();
