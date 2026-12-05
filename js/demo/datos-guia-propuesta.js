/* ============================================================
   demo/datos-guia-propuesta.js — lo que necesita «Guía propuesta por Claude» (fila 858, docs/858-GUIA-PROPUESTA-POR-CLAUDE.md)
   en la copia de pruebas: dos tipos de asunto, uno SIN guía («CERTIFICADO DE CONVIVENCIA») y otro CON hitos («AUSENCIA JUSTIFICADA», dos
   hitos y sin la casilla «Sin hitos»), cada uno con su propuesta de `datos-biblioteca/guias-propuestas-demo.json` (en la demostración no
   se lee el fichero real). La del primero trae rótulos, papeles, un «Solo si» sobre un dato nuevo, un tipo de documento nuevo y un recorrido
   nuevo. Todo inventado. `Demo.guiaPropuesta.construir({ crearTipoConGuia })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  async function construir(o) {
    await o.crearTipoConGuia('CERTIFICADO DE CONVIVENCIA', 'ALUMNADO', [], null);
    await o.crearTipoConGuia('AUSENCIA JUSTIFICADA', 'ALUMNADO', [
      { titulo: 'Recibir el justificante', cuerpo: '<p>Anota cuándo llega.</p>', responsable: 'yo' },
      { titulo: 'Comprobar el motivo', cuerpo: '<p>Con el protocolo de absentismo.</p>', responsable: 'yo' }
    ], null);
  }

  window.Demo = window.Demo || {};
  window.Demo.guiaPropuesta = { construir: construir };
})();
