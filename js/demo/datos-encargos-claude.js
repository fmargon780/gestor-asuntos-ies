/* ============================================================
   demo/datos-encargos-claude.js — lo que necesitan los «Encargos de Claude» (fila 901, docs/901-ENCARGOS-DE-CLAUDE.md) en la copia de pruebas:
   tres tipos inventados («PEDIDO DE MATERIAL» y «COMPRA DE MATERIAL», cada uno con un asunto abierto, y «AVISO ANTIGUO»), un dato «Proveedor» en el asunto de
   COMPRA para los cinco encargos de `datos-biblioteca/encargos-demo.json` (en la demostración se lee ese
   fichero y también el real): unir dos tipos, cambiar el adjunto de un correo (el de «CITACION POR FALTAS», de la fila 899), desactivar un tipo, poner un
   dato en un asunto, y uno que ya no casa («Ha cambiado»). Todo inventado. `Demo.encargosClaude.construir({ crearTipoConGuia, crearAsunto, hace })`
   lo llama js/demo/datos.js, después de js/demo/datos-guia-propuesta.js.
   ============================================================ */
(function () {
  'use strict';

  async function construir(o) {
    var pedido = await o.crearTipoConGuia('PEDIDO DE MATERIAL', 'ALUMNADO', [], null);
    var compra = await o.crearTipoConGuia('COMPRA DE MATERIAL', 'ALUMNADO', [], null);
    await o.crearTipoConGuia('AVISO ANTIGUO', 'ALUMNADO', [], null);
    await o.crearAsunto(pedido, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Mora Pastor, Lucía', id: '2100091' }), o.hace(3), { abiertoEl: o.hace(3) + 'T09:00:00.000Z' });
    var nombre = await o.crearAsunto(compra, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Prieto Lara, Alba', id: '2100092' }), o.hace(2), { abiertoEl: o.hace(2) + 'T09:00:00.000Z' });
    await Campos.guardarPropios(App.E.gestor, function (l) { return l.concat([{ id: 'p-enc-proveedor', nombre: 'Proveedor', clase: 'texto', valores: [], grupo: 'Asunto', que: 'Quién nos vende' }]); });
    App.E.campos = await Campos.leer(App.E.gestor);
    await CampoDesdeElAsunto._i.escribirEnAsunto({ nombre: nombre }, 'propio:p-enc-proveedor', { valor: 'Papelería Sur' });
  }

  window.Demo = window.Demo || {};
  window.Demo.encargosClaude = { construir: construir };
})();
