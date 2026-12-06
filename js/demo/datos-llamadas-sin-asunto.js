/* ============================================================
   demo/datos-llamadas-sin-asunto.js — las llamadas apuntadas desde Inicio sin asunto (fila 843,
   docs/843-LLAMADA-SIN-ASUNTO.md) en la copia de pruebas: tres por clasificar (una de ellas ya corregida) y dos sueltas.
   Todo inventado. Lo llama `Demo.perfil.construir` (js/demo/datos-perfil.js) al final, con los asuntos ya montados.
   ============================================================ */
(function () {
  'use strict';

  async function construir(o) {
    if (!window.LlamadasSinAsunto) return;
    function cuando(dias, hora) { return o.hace(dias) + 'T' + hora + ':00.000Z'; }
    function llamada(id, sentido, con, resultado, comentario, extra) {
      return Object.assign({ id: id, sentido: sentido, con: con, persona: '', telefono: '', resultado: resultado, comentario: comentario }, extra || {});
    }
    await LlamadasSinAsunto.cambiar(function (d) {
      d.llamadas.push(
        { id: 'lls-demo-1', estado: 'clasificar', cuando: cuando(0, '08:40'), quien: 'Revisor', tercero: null, correcciones: [],
          llamada: llamada('ll-demo-1', 'recibida', 'La madre de Aguilar Ponce, Pablo · 600 111 222', 'si', 'Pregunta cuándo puede recoger el certificado de matrícula.') },
        { id: 'lls-demo-2', estado: 'clasificar', cuando: cuando(1, '10:15'), quien: 'Revisor', tercero: null, correcciones: [],
          llamada: llamada('ll-demo-2', 'emitida', 'Copistería Central · 958 000 111', 'no', '') },
        { id: 'lls-demo-3', estado: 'clasificar', cuando: cuando(2, '12:05'), quien: 'Revisor', tercero: null,
          correcciones: [{ cuando: cuando(1, '09:00'), quien: 'Revisor', antes: 'Llamada recibida de El padre de Klein Soto, Ana · 600 222 444.' }],
          llamada: llamada('ll-demo-3', 'recibida', 'La madre de Klein Soto, Ana · 600 222 444', 'si', 'Avisa de que Ana no vendrá toda la semana.', { corregida: { cuando: cuando(1, '09:00'), quien: 'Revisor' } }) },
        { id: 'lls-demo-4', estado: 'suelta', cuando: cuando(5, '11:20'), quien: 'Revisor', tercero: null, correcciones: [],
          llamada: llamada('ll-demo-4', 'recibida', 'Un comercial de fotocopiadoras · 600 999 111', 'si', 'Ofrece una oferta de fotocopiadoras; no interesa.') },
        { id: 'lls-demo-5', estado: 'suelta', cuando: cuando(8, '13:45'), quien: 'Revisor', tercero: null, correcciones: [],
          llamada: llamada('ll-demo-5', 'emitida', 'Servicio de Inspección · 958 111 000', 'si', 'Confirman la cita del jueves.') }
      );
    });
  }

  window.Demo = window.Demo || {};
  window.Demo.llamadasSinAsunto = { construir: construir };
})();
