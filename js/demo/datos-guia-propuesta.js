/* ============================================================
   demo/datos-guia-propuesta.js — lo que necesita «Guía propuesta por Claude» (fila 858, docs/858-GUIA-PROPUESTA-POR-CLAUDE.md)
   en la copia de pruebas: cuatro tipos de asunto (los dos primeros, de la fila 858; los otros dos, de la 899, para ver los pasos de cada tarea), uno SIN guía («CERTIFICADO DE CONVIVENCIA») y otro CON hitos («AUSENCIA JUSTIFICADA», dos
   hitos y sin la casilla «Sin hitos»), cada uno con su propuesta de `datos-biblioteca/guias-propuestas-demo.json` (en la demostración no
   se lee el fichero real). La del primero trae rótulos, papeles, un «Solo si» sobre un dato nuevo, un tipo de documento nuevo y un recorrido
   nuevo. Todo inventado. `Demo.guiaPropuesta.construir({ crearTipoConGuia })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  /* Fila 899: las plantillas que el centro de la demostración ya tiene para los pasos de cada tarea (la propuesta trae el resto). Los Word son
     los de `plantillas/` de la app: «Ver el texto» los lee de allí si `_GESTOR/PLANTILLAS` no los tiene. */
  async function plantillas() {
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.documentos = a.documentos || []; a.lista = a.lista || [];
      a.documentos.push(
        { id: 'pd-demo-gp-justificante', tipo: 'CERTIFICADO DE CONVIVENCIA', categoria: 'ALUMNADO', nombre: 'Justificante de entrega del certificado', fichero: 'citacion-familia.docx',
          tipoDocumento: 'JUSTIFICANTE DE ENTREGA', texto: '', firmante: 'secretaria', vistoBueno: '' },
        { id: 'pd-demo-gp-citacion', tipo: 'CITACION POR FALTAS', categoria: 'ALUMNADO', nombre: 'Citación del centro', fichero: 'citacion-familia.docx',
          tipoDocumento: 'CITACION', texto: '', firmante: 'jefatura-estudios', vistoBueno: 'direccion' });
      a.lista.push(
        { id: 'pl-demo-gp-envio', tipo: 'CITACION POR FALTAS', categoria: 'ALUMNADO', nombre: 'Envío de la citación', adjuntar: 'CITACION', para: ['legales'], copia: ['tutor'], saludo: 'Buenas:',
          texto: 'Les enviamos adjunta la citación para hablar de la asistencia a clase de {{NOMBRE NATURAL}}.' },
        { id: 'pl-demo-gp-recordatorio', tipo: 'CITACION POR FALTAS', categoria: 'ALUMNADO', nombre: 'Recordatorio de la reunión', adjuntar: 'CITACION', para: ['legales'], saludo: 'Buenas:',
          texto: 'Les recordamos la reunión a la que les hemos citado en el centro.' });
      return a;
    });
  }

  async function construir(o) {
    await o.crearTipoConGuia('CERTIFICADO DE CONVIVENCIA', 'ALUMNADO', [], null);
    await o.crearTipoConGuia('AUSENCIA JUSTIFICADA', 'ALUMNADO', [
      { titulo: 'Recibir el justificante', cuerpo: '<p>Anota cuándo llega.</p>', responsable: 'yo' },
      { titulo: 'Comprobar el motivo', cuerpo: '<p>Con el protocolo de absentismo.</p>', responsable: 'yo' }
    ], null);
    await o.crearTipoConGuia('CITACION POR FALTAS', 'ALUMNADO', [], null);   /* fila 899: Word con firmante y correo que ya están, correo que cambia y plantillas de la biblioteca */
    await o.crearTipoConGuia('AVISO A LA FAMILIA', 'ALUMNADO', [], null);   /* fila 899: un papel que se envía sin plantilla de Word ni de correo: «Falta» */
    await plantillas();
  }

  window.Demo = window.Demo || {};
  window.Demo.guiaPropuesta = { construir: construir };
})();
