/* ============================================================
   demo/datos-plantillas-pantalla.js — lo que necesita la pantalla
   «Plantillas» de Herramientas (fila 320, docs/PANTALLA-DE-PLANTILLAS.md,
   punto 8) en la copia de pruebas:
     - dos plantillas de Word que no usa ningún hito («Nota de baja médica» y, fila 322, «Aviso de revisión», para «Retocar»);
     - dos de tipos de asunto distintos que comparten el mismo .docx
       («Justificante de pago» y «Justificante de cobro»).
   «Certificado de notas» (que sí usa un hito) la crea js/demo/datos-hacer-hito.js;
   las de correo, js/demo/datos.js. Todo inventado.
   ============================================================ */
(function () {
  'use strict';

  async function construir() {
    var P = window.Demo.plantilla;
    if (!P) return;
    var carpeta = await PlantillasDocumento._interno.carpetaDePlantillas();
    async function docx(nombre, titulo) {
      var bytes = P.docx([
        P.p([P.r(titulo, true)], true),
        P.p([P.r('Se hace constar que {{NOMBRE NATURAL}} figura en los registros de este centro.')]),
        P.p([P.r('En Localidad de pruebas, a {{HOY}}')])
      ]);
      await Carpetas.escribirBytes(carpeta, nombre, bytes, P.WORD);
    }
    await docx('Nota de baja médica.docx', 'NOTA DE BAJA MÉDICA');
    /* Fila 322: «Aviso de revisión», para probar «Retocar»: una errata («el alunmo»), un hueco, «2025» dos veces, un párrafo que sobra y (fila 839) una línea vacía. */
    await Carpetas.escribirBytes(carpeta, 'Aviso de revisión.docx', P.docx([
      P.p([P.r('AVISO DE REVISIÓN', true)], true),
      P.p([P.r('Se informa de que el alunmo {{NOMBRE NATURAL}} debe presentar su documentación antes del 30 de junio de 2025.')]),
      P.p([P.r('Este aviso vale para el curso 2025 y no sustituye a ningún otro.')]),
      P.p([]),   /* fila 839: una línea vacía, para probar «Poner un campo aquí…» */
      P.p([P.r('En caso de no presentar los documentos, se archivará el expediente sin más trámite.')]),
      P.p([P.r('En Localidad de pruebas, a {{HOY}}')])
    ]), P.WORD);
    await docx('Justificante común.docx', 'JUSTIFICANTE');
    /* Fila 434: una plantilla de documento del tipo MATRICULA, para ver «Generar documento» en hitos que no traen la suya. */
    await docx('Resguardo de matrícula.docx', 'RESGUARDO DE MATRÍCULA');
    /* Fila 819: una carta con sitio para el membrete y otra sin él, las dos con «Con el logo del centro» marcado, y un logo guardado. */
    async function carta(nombre, titulo, conSitio) {
      var ps = [];
      if (conSitio) ps.push(P.p([P.r('{{MEMBRETE}}')]));
      ps.push(P.p([P.r(titulo, true)], true), P.p([P.r('Estimada Sra.: {{NOMBRE NATURAL}} queda matriculada en este centro.')]));
      await Carpetas.escribirBytes(carpeta, nombre, P.docx(ps), P.WORD);
    }
    await carta('Carta con membrete.docx', 'CARTA DE MATRÍCULA', true);
    await carta('Carta sin membrete.docx', 'CARTA SIN MEMBRETE', false);
    /* Con `&membrete=1` (y solo con él: con un logo guardado, el PDF sellado tarda más y mueve otras pruebas). */
    if (/(^|[?&])membrete=1(&|$)/.test(location.search)) try {
      var lienzo = document.createElement('canvas'); lienzo.width = 200; lienzo.height = 200;
      var cx = lienzo.getContext('2d'); cx.fillStyle = '#1f6f4a'; cx.fillRect(0, 0, 200, 200); cx.fillStyle = '#fff'; cx.fillRect(60, 60, 80, 80);
      var png = await new Promise(function (r) { lienzo.toBlob(r, 'image/png'); });
      if (window.Membrete && !(await Membrete.logoGuardado())) await Membrete.guardarLogo(png);
    } catch (e) { /* sin logo guardado, el membrete sale con la derecha en blanco */ }
    await Plantillas.guardar(App.E.gestor, function (actual) {
      function fila(tipo, categoria, nombre, fichero, tipoDocumento) {
        actual.documentos.push({ id: Plantillas.idNuevoDocumento(), tipo: tipo, categoria: categoria, nombre: nombre, fichero: fichero,
          tipoDocumento: tipoDocumento, texto: '', firmante: '', vistoBueno: '', conLogoCentro: false });
      }
      fila('BAJA MEDICA', 'PERSONAL', 'Nota de baja médica', 'Nota de baja médica.docx', 'NOTA');
      fila('BAJA MEDICA', 'PERSONAL', 'Aviso de revisión', 'Aviso de revisión.docx', 'AVISO');
      fila('FACTURA', 'EMPRESAS', 'Justificante de pago', 'Justificante común.docx', 'JUSTIFICANTE');
      fila('SEGURO ESCOLAR', 'ALUMNADO', 'Justificante de cobro', 'Justificante común.docx', 'JUSTIFICANTE');
      fila('MATRICULA', 'ALUMNADO', 'Resguardo de matrícula', 'Resguardo de matrícula.docx', 'JUSTIFICANTE');
      fila('BAJA MEDICA', 'PERSONAL', 'Carta con membrete', 'Carta con membrete.docx', 'CARTA');
      fila('BAJA MEDICA', 'PERSONAL', 'Carta sin membrete', 'Carta sin membrete.docx', 'CARTA');
      actual.documentos.slice(-2).forEach(function (x) { x.conLogoCentro = true; });
      return actual;
    });
    /* Fila 321: con `&fueradeuso=1`, «Certificado de notas» (Word, en la tarea de generar de su hito) y «Acuse de recibo del parte»
       (correo, en la tarea de comunicar del primer hito de BAJA MEDICA) arrancan fuera de uso. */
    if (/(^|[?&])fueradeuso=1(&|$)/.test(location.search)) {
      await Plantillas.guardar(App.E.gestor, function (actual) {
        (actual.documentos || []).concat(actual.lista || []).forEach(function (p) {
          if (p.nombre === 'Certificado de notas' || p.nombre === 'Acuse de recibo del parte') {
            p.fueraDeUso = { desde: new Date().toISOString(), por: 'Revisor' };
          }
        });
        return actual;
      });
    }
  }

  window.Demo = window.Demo || {};
  window.Demo.plantillasPantalla = { construir: construir };
})();
