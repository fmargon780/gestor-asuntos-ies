/* ============================================================
   demo/datos-ventanilla-comunicacion.js — lo que necesita «La comunicación de la Ventanilla» (fila 826,
   docs/826-COMUNICACION-DE-LA-VENTANILLA.md) en la copia de pruebas, todo inventado:
     el documento «RESOLUCIÓN-VENTANILLA» (recorrido: Dirección firma, registro de salida, se envía por la Ventanilla Electrónica) y el tipo
     «RECLAMACIÓN VENTANILLA» (alumnado, «Sin hitos») con su tarea de papel, y tres asuntos:
       - uno con el documento ya registrado de salida (S/0801) y su comunicación en la carpeta, con su línea en el Registro:
         la tarea sale «Enviado» y con «Ver la comunicación»;
       - uno con el documento registrado de salida (S/0802) y, sueltos en «Por clasificar», dos PDF con ese mismo sello (comunicación y documento);
       - uno con el documento sin registrar y, dentro de su carpeta, los dos PDF con el mismo sello de salida (S/0803): la ficha los coloca sola.
   `Demo.ventanillaComunicacion.construir({ crearTipoConGuia, crearAsunto, hace })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var TIPO = 'RECLAMACIÓN VENTANILLA';
  var DOC = 'RESOLUCIÓN-VENTANILLA';
  var RECORRIDO = { entra: false, devuelve: false, firma: 'Dirección', registro: false, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Ventanilla Electrónica' };

  async function pdf(lineas, sellos, paginas) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    for (var n = 0; n < (paginas || 1); n++) {
      var pagina = doc.addPage([595, 842]);
      lineas.forEach(function (l, i) { pagina.drawText(l + (n ? ' (página ' + (n + 1) + ')' : ''), { x: 50, y: 780 - i * 20, size: 12, font: fuente }); });
      if (n === 0) (sellos || []).forEach(function (s, i) { pagina.drawText(s, { x: 50, y: 40 + i * 14, size: 9, font: fuente }); });
    }
    return doc.save();
  }

  function sello(numero, f) {
    return String(new Date().getFullYear()) + '/29700692/M000000000' + numero + 'SALIDA Fecha: ' + f + ' 12:10:00';
  }

  function salida(fecha, numero) {
    var ano = fecha.slice(2, 4);
    return { ano: ano, sentido: 'S', modo: 'M', numero: numero, fecha: fecha, fuente: 'sello', codigo: Nombres.codigoRegistro({ ano: ano, sentido: 'S', modo: 'M', numero: numero }) };
  }

  async function ponerDocumento(asunto, fecha, bytes, datos) {
    var carpeta = await App.E.abiertos.getDirectoryHandle(asunto);
    var numero = (await Numeros.reservar('documentos', '')).numero;
    var nombre = Nombres.montarDocumento({ fecha: fecha, tipo: DOC, extension: 'pdf', numeroDoc: numero });
    await Carpetas.escribirBytes(carpeta, nombre, bytes, 'application/pdf');
    await DocumentosDatos.anotar(asunto, numero, Object.assign({ tipo: DOC, fecha: fecha, texto: '', campos: [], valores: {} }, datos));
    return { numero: numero, nombre: nombre, carpeta: carpeta };
  }

  async function construir(o) {
    if (App.E.tiposDocumento.indexOf(DOC) === -1) App.E.tiposDocumento.push(DOC);
    await App.guardarTiposDocumento();
    if (window.RecorridoTipo) await RecorridoTipo.poner(DOC, RECORRIDO);
    var guion = [{ id: 'vc-1', texto: 'Resolver la reclamación y enviarla', papel: DOC }];
    var tipo = await o.crearTipoConGuia(TIPO, 'ALUMNADO', [
      { id: 'vc-0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }
    ], null);
    tipo.sinHitos = true;
    await App.guardarTipos();

    var hoy = new Date();
    var f = String(hoy.getDate()).padStart(2, '0') + '/' + String(hoy.getMonth() + 1).padStart(2, '0') + '/' + hoy.getFullYear();
    var texto = ['Resolución de la reclamación sobre la nota de Matemáticas', 'Se desestima la reclamación presentada por la familia'];

    /* Uno: ya registrado de salida, con su comunicación y su línea en el Registro. */
    var f1 = o.hace(5);
    var a1 = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Barea Solís, Irene', id: '2100811' }), f1, { abiertoEl: f1 + 'T09:00:00.000Z' });
    var d1 = await ponerDocumento(a1, f1, await pdf(texto, [], 1), { firmas: 1, registros: [salida(f1, '0801')] });
    var com1 = f1.slice(2, 4) + f1.slice(5, 7) + f1.slice(8, 10) + ' COMUNICACION VENTANILLA ' + d1.numero + '.pdf';
    await Carpetas.escribirBytes(d1.carpeta, com1, await pdf(['Comunicación de la Ventanilla Electrónica', 'Resolución de la reclamación enviada a la familia'], [sello('0801', f)], 1), 'application/pdf');
    await DocumentosDatos.anotar(a1, d1.numero, { comunicacion: com1 });
    var ficha1 = App.E.registro.asuntos[a1];
    if (window.Notas) await Notas.sustituir({ nombre: a1, ficha: ficha1, handle: d1.carpeta }, 'Comunicación de la Ventanilla del ' + d1.nombre + ' · registro ' + salida(f1, '0801').codigo, 'comunicacionVentanilla', d1.numero,
      { auto: true, abrir: [{ texto: 'Abrir la comunicación', fichero: com1 }, { texto: 'Es el documento, no la comunicación', cambiar: d1.numero }] });

    /* Dos: registrado de salida, y dos PDF sueltos con ese sello. */
    var f2 = o.hace(4);
    var a2 = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Nieto Calvo, Hugo', id: '2100812' }), f2, { abiertoEl: f2 + 'T09:00:00.000Z' });
    await ponerDocumento(a2, f2, await pdf(['Resolución de la reclamación sobre la nota de Lengua', 'Se estima en parte la reclamación'], [], 1), { firmas: 1, registros: [salida(f2, '0802')] });
    await Carpetas.escribirBytes(App.E.abiertos, 'Comunicación enviada 0802.pdf', await pdf(['Comunicación de la Ventanilla Electrónica', 'Su reclamación ha sido resuelta'], [sello('0802', f)], 1), 'application/pdf');
    await Carpetas.escribirBytes(App.E.abiertos, 'Resolución enviada 0802.pdf', await pdf(['Resolución de la reclamación sobre la nota de Lengua', 'Se estima en parte la reclamación'], [sello('0802', f)], 2), 'application/pdf');

    /* Tres: documento sin registrar y los dos PDF con el mismo sello dentro de su carpeta. */
    var f3 = o.hace(2);
    var a3 = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Cano Ibáñez, Sara', id: '2100813' }), f3, { abiertoEl: f3 + 'T09:00:00.000Z' });
    var d3 = await ponerDocumento(a3, f3, await pdf(['Resolución de la reclamación sobre la nota de Inglés', 'Se desestima la reclamación'], [], 1), { firmas: 1, registros: [] });
    await Carpetas.escribirBytes(d3.carpeta, 'comunicación Ventanilla Inglés.pdf', await pdf(['Comunicación de la Ventanilla Electrónica', 'Documento enviado'], [sello('0803', f)], 1), 'application/pdf');
    await Carpetas.escribirBytes(d3.carpeta, 'resolución Inglés enviada.pdf', await pdf(['Resolución de la reclamación sobre la nota de Inglés', 'Se desestima la reclamación'], [sello('0803', f)], 2), 'application/pdf');
  }

  window.Demo = window.Demo || {};
  window.Demo.ventanillaComunicacion = { construir: construir };
})();
