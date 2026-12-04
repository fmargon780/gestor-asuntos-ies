/* ============================================================
   demo/datos-propuesta-de-asunto.js — lo que necesita «Que la app proponga el asunto igual en correos y documentos» (fila 811,
   docs/811-RECONOCER-EL-ASUNTO.md) en la copia de pruebas, todo inventado:
     - sin asuntos nuevos (para no mover los recuentos de otras pantallas): usa los que ya tiene Marina Aguilar Ponce (su tutora escribe desde
       tutor.marina@correo-demo.es), con una MATRICULA abierta y otros de otro tipo;
     - un correo de su tutora que habla de la matrícula («Podría ir en» con el de matrícula primero, «mismo tercero y tipo»);
     - un correo de otra dirección que lleva el número del asunto de Pablo solo en el cuerpo («Es de», «por el número»);
     - un PDF suelto en «Por clasificar» con el número escolar de Marina y la palabra matrícula (las mismas líneas «Podría ir en»).
   `Demo.propuestaDeAsunto.construir({ tipos, crearAsunto, hace, disco })` lo llama js/demo/datos.js, después de crear la bandeja.
   ============================================================ */
(function () {
  'use strict';

  async function pdf(lineas) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    var doc = await PDFLib.PDFDocument.create();
    var fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var pagina = doc.addPage([595, 842]);
    lineas.forEach(function (l, i) { pagina.drawText(l, { x: 50, y: 780 - i * 20, size: 12, font: fuente }); });
    return doc.save();
  }

  async function construir(o) {
    /* Los dos correos. */
    if (o.disco && o.disco.bandeja) {
      var uno = {
        id: 'demo-correo-4', asunto: 'Dudas sobre la matrícula de mi hija',
        texto: 'Buenos días, quería preguntar qué falta para la matrícula de Marina. Gracias.',
        de: { nombre: 'Rocío Ponce Duarte', correo: 'tutor.marina@correo-demo.es' }, correos: ['tutor.marina@correo-demo.es'],
        fecha: o.hace(0), fechaUltimo: o.hace(0), adjuntos: []
      };
      await Carpetas.guardarJson(o.disco.bandeja, uno.id + '.json', uno);

      var registro = (App.E.registro && App.E.registro.asuntos) || {};
      var pablo = Object.keys(registro).filter(function (k) { return /MATRICULA Aguilar Ponce, Pablo/.test(k); })[0];
      var numero = pablo && (registro[pablo].numero || Numeros.delNombreDeAsunto(pablo));
      if (numero) {
        var dos = {
          id: 'demo-correo-5', asunto: 'Documentación que faltaba',
          texto: 'Buenas tardes, les mando lo que faltaba para el expediente ' + numero + '. Un saludo.',
          de: { nombre: 'Familia sin ficha', correo: 'familia@sin-ficha-demo.es' }, correos: ['familia@sin-ficha-demo.es'],
          fecha: o.hace(0), fechaUltimo: o.hace(0), adjuntos: []
        };
        await Carpetas.guardarJson(o.disco.bandeja, dos.id + '.json', dos);
      }
    }

    /* El PDF suelto, con el número escolar de Marina. */
    await Carpetas.escribirBytes(App.E.abiertos, 'Escrito de la familia de Marina.pdf',
      await pdf(['Escrito de la familia sobre la matrícula', 'Alumno: Aguilar Ponce, Marina', 'Nº de identificación escolar 2100001']), 'application/pdf');

    /* Con `?latido=`, la bandeja ya hizo su primera mirada antes de que existieran estos dos correos: se mira otra vez. */
    if (/[?&]latido=/.test(location.search) && window.Bandeja && Bandeja.mirarDeNuevo) await Bandeja.mirarDeNuevo(true);
  }

  window.Demo = window.Demo || {};
  window.Demo.propuestaDeAsunto = { construir: construir };
})();
