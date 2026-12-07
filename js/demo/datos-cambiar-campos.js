/* ============================================================
   demo/datos-cambiar-campos.js — lo que necesita «Cambiar un campo y unir dos repetidos» (fila 859,
   docs/859-CAMBIAR-Y-UNIR-CAMPOS.md) en la copia de pruebas, todo inventado y SIN asuntos nuevos (como la fila 811, para no mover
   los recuentos de otras pantallas): los valores van a asuntos FACTURA que ya existen.

   Campos del centro (grupo «Asunto», puestos en el tipo FACTURA «sin pedirlo al crear»):
     - «Kilómetros reconocidos» y «AITE - Kms reconocidos»: dos campos repetidos, con valor en varios asuntos
       (uno solo el primero, otro solo el segundo y uno con los dos rellenos, para «Unir con otro campo…»);
     - «Tipo de ayuda»: una lista (Beca, Traslado, Otros) con «Beca» elegida en un asunto (puesta «solo en este asunto»);
     - «Día de la visita»: de texto, con «mañana por la tarde» en un asunto y una fecha en otro (para pasarlo a Fecha).
   Plantillas que los usan: «Aviso de kilómetros reconocidos» (correo) e «Informe de kilómetros» (Word, con una marca partida
   en dos carreras y un párrafo con «Solo si»).
   `Demo.cambiarCampos.construir({ hace })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var KMS = 'Kilómetros reconocidos', AITE = 'AITE - Kms reconocidos', AYUDA = 'Tipo de ayuda', VISITA = 'Día de la visita';

  async function construir() {
    var P = window.Demo.plantilla;
    var nuevos = [
      { id: 'p-kms', nombre: KMS, clase: 'texto', valores: [], grupo: 'Asunto', que: 'Kilómetros del viaje que se pagan' },
      { id: 'p-aite-kms', nombre: AITE, clase: 'texto', valores: [], grupo: 'Asunto', que: 'Kilómetros del viaje reconocidos, como los pide el AITE' },
      { id: 'p-tipo-ayuda', nombre: AYUDA, clase: 'lista', valores: ['Beca', 'Traslado', 'Otros'], grupo: 'Asunto', que: 'Clase de ayuda que se solicita' },
      { id: 'p-dia-visita', nombre: VISITA, clase: 'texto', valores: [], grupo: 'Asunto', que: 'Día en que viene la persona a secretaría' }
    ];
    await Campos.guardarPropios(App.E.gestor, function (lista) { return lista.concat(nuevos); });
    var actual = await Campos.leer(App.E.gestor);
    /* «Tipo de ayuda» (una lista) no va en el tipo sino «solo en este asunto», para no añadir una lista a las que ofrece FACTURA a otras pantallas. */
    var delTipo = ((actual.porTipo && actual.porTipo.FACTURA) || []).concat(nuevos.filter(function (c) { return c.id !== 'p-tipo-ayuda'; })
      .map(function (c) { return { origen: 'propio', id: c.id, obligatorio: false, enNombre: false, sinPedirAlCrear: true }; }));
    await Campos.guardarConfigDeTipo(App.E.gestor, 'FACTURA', delTipo);
    App.E.campos = await Campos.leer(App.E.gestor);

    /* Los valores, en facturas que ya hay. */
    var registro = (App.E.registro && App.E.registro.asuntos) || {};
    var claves = Object.keys(registro).filter(function (k) { return registro[k] && registro[k].tipo === 'FACTURA'; }).sort();
    var valor = function (v) { return { valor: v, enNombre: false }; };
    var reparto = [
      { 'propio:p-kms': valor('120') },
      { 'propio:p-aite-kms': valor('80') },
      { 'propio:p-kms': valor('45'), 'propio:p-aite-kms': valor('50') },
      { 'propio:p-tipo-ayuda': valor('Beca'), 'propio:p-dia-visita': valor('mañana por la tarde') }
    ];
    await App.guardarRegistroFresco(async function (r) {
      reparto.forEach(function (campos, i) {
        var ficha = claves[i] && r.asuntos[claves[i]];
        if (!ficha) return;
        ficha.campos = Object.assign({}, (ficha.campos && !Array.isArray(ficha.campos)) ? ficha.campos : {}, campos);
        if (campos['propio:p-tipo-ayuda']) ficha.camposPropiosDelAsunto = (ficha.camposPropiosDelAsunto || []).concat([{ origen: 'propio', id: 'p-tipo-ayuda' }]);
      });
    });

    /* Las plantillas que usan los campos. */
    var carpeta = await PlantillasDocumento._interno.carpetaDePlantillas();
    await Carpetas.escribirBytes(carpeta, 'Informe de kilómetros.docx', P.docx([
      P.p([P.r('INFORME DE KILÓMETROS', true)], true),
      P.p([P.r('Kilómetros reconocidos: {campo:' + KMS + '}')]),
      P.p([P.r('Según el AITE: {campo:AITE - K'), P.r('ms reconocidos} km en total.')]),
      P.p([P.r('{si:' + AYUDA + '=Beca} Al ser una beca, hace falta el justificante de la matrícula.')]),
      P.p([P.r('En Localidad de pruebas, a {{HOY}}')])
    ]), P.WORD);
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.lista.push({ id: 'pl-demo-kms', tipo: 'FACTURA', categoria: 'EMPRESAS', nombre: 'Aviso de kilómetros reconocidos',
        asunto: 'Kilómetros reconocidos: {campo:' + KMS + '}',
        texto: 'Se le reconocen {campo:' + KMS + '} kilómetros ({campo:' + AITE + '} según el AITE).\n\n{si:' + AYUDA + '=Beca} Al ser una beca, hace falta el justificante.' });
      a.documentos.push({ id: Plantillas.idNuevoDocumento(), tipo: 'FACTURA', categoria: 'EMPRESAS', nombre: 'Informe de kilómetros', fichero: 'Informe de kilómetros.docx',
        tipoDocumento: 'CERTIFICADO', texto: '', firmante: '', vistoBueno: '', conLogoCentro: false });
      return a;
    });
  }

  window.Demo = window.Demo || {};
  window.Demo.cambiarCampos = { construir: construir };
})();
