/* ============================================================
   demo/datos-propuesta-de-asunto.js — lo que necesita «Que la app proponga el asunto igual en correos y documentos» (fila 811,
   docs/811-RECONOCER-EL-ASUNTO.md) en la copia de pruebas, todo inventado:
     - Iker Delgado Prieto (su tutor escribe desde tutor.iker@correo-demo.es) con dos asuntos abiertos: una MATRICULA (del tipo que
       propone la app) y un CERTIFICADO (otro tipo);
     - un correo de ese tutor que habla de la matrícula («Podría ir en» con los dos, el de matrícula primero);
     - un correo de otra dirección que lleva el número del asunto de Pablo solo en el cuerpo («Es de», «por el número»);
     - un PDF suelto en «Por clasificar» con el número escolar de Iker (las mismas líneas «Podría ir en»).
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
    var iker = Nombres.terceroAlumno({ nombre: 'Delgado Prieto, Iker', id: '2100005' });
    if (o.tipos.MATRICULA) await o.crearAsunto(o.tipos.MATRICULA, 'ALUMNADO', iker, o.hace(3), {});
    if (o.tipos.CERTIFICADO) await o.crearAsunto(o.tipos.CERTIFICADO, 'ALUMNADO', iker, o.hace(6), {});

    /* Los dos correos. */
    if (o.disco && o.disco.bandeja) {
      var uno = {
        id: 'demo-correo-4', asunto: 'Dudas sobre la matrícula de mi hijo',
        texto: 'Buenos días, quería preguntar qué falta para la matrícula de Iker. Gracias.',
        de: { nombre: 'Tutor de Iker', correo: 'tutor.iker@correo-demo.es' }, correos: ['tutor.iker@correo-demo.es'],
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

    /* El PDF suelto, con el número escolar de Iker. */
    await Carpetas.escribirBytes(App.E.abiertos, 'Escrito de la familia de Iker.pdf',
      await pdf(['Escrito de la familia sobre la matrícula', 'Alumno: Delgado Prieto, Iker', 'Nº de identificación escolar 2100005']), 'application/pdf');
  }

  window.Demo = window.Demo || {};
  window.Demo.propuestaDeAsunto = { construir: construir };
})();
