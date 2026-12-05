/* ============================================================
   demo/datos-orden-campos.js — lo que necesita «Poner en orden los campos» (fila 860,
   docs/860-PONER-EN-ORDEN-LOS-CAMPOS.md) en la copia de pruebas, todo inventado y SIN asuntos nuevos ni plantillas nuevas.
   Su lista de prueba, en el mismo formato que la de verdad, es `datos-biblioteca/orden-campos-demo.json`.

   Campos del centro (sin grupo ni «Qué es», como estaban antes de ponerlos en orden):
     - «Compromiso con la familia», «Beca solicitada» e «Suministro contratado»: reciben su grupo «Del trámite», su materia y su «Qué es»
       (la materia «Ayudas y becas» no está entre las de partida: se crea);
     - «Protocolo en marcha»: ya tiene un «Qué es» escrito a mano distinto del de la lista, así que no se toca;
     - «Horario de atención al público»: se une con «Horario de atención», que ya trae la app.
   Y «Kilómetros reconocidos» y «AITE - Kms reconocidos» (js/demo/datos-cambiar-campos.js) se unen: se queda el de «AITE».
   `Demo.ordenCampos.construir()` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  async function construir() {
    var nuevos = [
      { id: 'po-compromiso', nombre: 'Compromiso con la familia', clase: 'texto', valores: [] },
      { id: 'po-convocatoria', nombre: 'Beca solicitada', clase: 'texto', valores: [] },
      { id: 'po-importe', nombre: 'Suministro contratado', clase: 'texto', valores: [] },
      { id: 'po-protocolo', nombre: 'Protocolo en marcha', clase: 'texto', valores: [], que: 'El protocolo que yo he escrito a mano' },
      { id: 'po-horario', nombre: 'Horario de atención al público', clase: 'texto', valores: [] }
    ];
    await Campos.guardarPropios(App.E.gestor, function (lista) { return lista.concat(nuevos); });
    App.E.campos = await Campos.leer(App.E.gestor);
  }

  window.Demo = window.Demo || {};
  window.Demo.ordenCampos = { construir: construir };
})();
