/* ============================================================
   demo/datos-numero.js — el caso de la fila 997 (docs/997-PERSONA-POR-SU-NUMERO.md) en la copia de
   pruebas, solo con `?demo=1&auto=1&numero=1`: un asunto abierto de CERTIFICADO DE NOTAS cuya carpeta
   lleva el nombre ANTIGUO de una alumna («Aguilar Ponce, Lucía 2100001»), mientras el listado trae a esa
   misma persona (Nº 2100001) como «Aguilar Ponce, Marina». Con «Generar documento» sale con los datos
   de Marina. Sin el parámetro no hace nada (no mueve los recuentos de otras pruebas). Todo inventado.
   ============================================================ */
(function () {
  'use strict';
  function pedido() { return /(?:^|[?&])numero=1(?:&|$)/.test(location.search); }

  async function construir(o) {
    if (!pedido() || !o || !o.tipo) return;
    var antiguo = Nombres.terceroAlumno({ nombre: 'Aguilar Ponce, Lucía', id: '2100001' });
    await o.crearAsunto(o.tipo, 'ALUMNADO', antiguo, o.hace(4), { abiertoEl: o.hace(4) + 'T09:00:00.000Z' });
  }

  window.Demo = window.Demo || {};
  window.Demo.numero = { construir: construir };
})();
