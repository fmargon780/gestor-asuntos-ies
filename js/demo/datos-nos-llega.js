/* ============================================================
   demo/datos-nos-llega.js — lo que necesita «Nos llega y lo devolvemos resuelto» (fila 802,
   docs/802-NOS-LLEGA-Y-LO-DEVOLVEMOS.md) en la copia de pruebas:
     el tipo «ANULACIÓN MATRÍCULA» (alumnado, «Sin hitos») con su tarea «Recibir y resolver la solicitud» (papel
     SOLICITUD-RESOLUCIÓN, que llega y se devuelve resuelto), y dos asuntos abiertos:
       - uno con la solicitud que llega ya con UNA firma (la de la familia) y su registro de entrada: «Firmado» no sale;
       - otro con un PDF suelto que trae los DOS sellos (ENTRADA y SALIDA): al elegir el documento se anota el de salida.
   Todo inventado. `Demo.nosLlega.construir({ crearTipoConGuia, crearAsunto, hace })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var TIPO = 'ANULACIÓN MATRÍCULA';
  var DOC = 'SOLICITUD-RESOLUCIÓN';
  var RECORRIDO = { entra: true, devuelve: true, firma: 'Dirección', registro: true, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Correo electrónico' };

  async function pdf(texto, sellos, firmas) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var pagina = doc.addPage([595, 842]);
    pagina.drawText(texto + ' (copia de pruebas)', { x: 50, y: 780, size: 12, font: fuente });
    (sellos || []).forEach(function (s, i) { pagina.drawText(s, { x: 50, y: 40 + i * 14, size: 9, font: fuente }); });
    var bytes = await doc.save();
    if (!firmas) return bytes;
    var cola = '';
    for (var i = 0; i < firmas; i++) cola += '\n% firma ' + (i + 1) + ' << /Type /Sig /Filter /Adobe.PPKLite /ByteRange [0 100 200 300] >>';
    var extra = new TextEncoder().encode(cola), junto = new Uint8Array(bytes.length + extra.length);
    junto.set(bytes, 0); junto.set(extra, bytes.length);
    return junto;
  }

  /* Un documento con número en la carpeta del asunto: PDF + ficha (registros y firmas que lleve). */
  async function ponerDocumento(asunto, fecha, bytes, datos) {
    var carpeta = await App.E.abiertos.getDirectoryHandle(asunto);
    var numero = (await Numeros.reservar('documentos', '')).numero;
    var nombre = Nombres.montarDocumento({ fecha: fecha, tipo: DOC, extension: 'pdf', numeroDoc: numero });
    await Carpetas.escribirBytes(carpeta, nombre, bytes, 'application/pdf');
    await DocumentosDatos.anotar(asunto, numero, Object.assign({ tipo: DOC, fecha: fecha, texto: '', campos: [], valores: {} }, datos));
    return { numero: numero, nombre: nombre };
  }

  function entrada(fecha, numero) {
    var ano = fecha.slice(2, 4);
    return { ano: ano, sentido: 'E', modo: 'M', numero: numero, fecha: fecha, fuente: 'sello', codigo: Nombres.codigoRegistro({ ano: ano, sentido: 'E', modo: 'M', numero: numero }) };
  }

  async function construir(o) {
    if (App.E.tiposDocumento.indexOf(DOC) === -1) App.E.tiposDocumento.push(DOC);
    await App.guardarTiposDocumento();
    if (window.RecorridoTipo) await RecorridoTipo.poner(DOC, RECORRIDO);
    var guion = [
      { id: 'nl-1', texto: 'Recibir y resolver la solicitud', papel: DOC },
      { id: 'nl-2', texto: 'Anular la matrícula en Séneca y quitarle la unidad' }
    ];
    var tipo = await o.crearTipoConGuia(TIPO, 'ALUMNADO', [
      { id: 'nl-0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }
    ], null);
    tipo.sinHitos = true;
    await App.guardarTipos();

    /* Uno: la solicitud llega con una firma (la de la familia) y su registro de entrada. */
    var fecha1 = o.hace(6);
    var a1 = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Lara Vidal, Nuria', id: '2100801' }), fecha1, { abiertoEl: fecha1 + 'T09:00:00.000Z' });
    await ponerDocumento(a1, fecha1, await pdf('Solicitud de anulación firmada por la familia', [], 1), { firmas: 1, registros: [entrada(fecha1, '0451')] });

    /* Otro: la solicitud ya registrada de entrada y firmada por Dirección, y suelto un PDF con los dos sellos. */
    var fecha2 = o.hace(3);
    var a2 = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Moya Ríos, Álvaro', id: '2100802' }), fecha2, { abiertoEl: fecha2 + 'T09:00:00.000Z' });
    await ponerDocumento(a2, fecha2, await pdf('Solicitud de anulación firmada por Dirección', [], 2), { firmas: 2, registros: [entrada(fecha2, '0452')] });
    var carpeta2 = await App.E.abiertos.getDirectoryHandle(a2);
    var ano = String(new Date().getFullYear()), hoy = new Date();
    var f = String(hoy.getDate()).padStart(2, '0') + '/' + String(hoy.getMonth() + 1).padStart(2, '0') + '/' + ano;
    await Carpetas.escribirBytes(carpeta2, 'resolución sellada de Séneca.pdf', await pdf('Resolución sellada en la entrada y en la salida', [
      ano + '/29700692/M000000000452ENTRADA Fecha: ' + f + ' 09:30:00', ano + '/29700692/M000000000731SALIDA Fecha: ' + f + ' 12:10:00'
    ], 0), 'application/pdf');
  }

  window.Demo = window.Demo || {};
  window.Demo.nosLlega = { construir: construir };
})();
