/* ============================================================
   demo/datos-peticiones-sin-asunto.js — las peticiones de palabra apuntadas desde Inicio sin asunto (fila 991,
   docs/991-PETICION-SIN-ASUNTO.md) en la copia de pruebas: tres por clasificar (una de ellas ya corregida) y dos sueltas.
   Todo inventado. Lo llama `Demo.perfil.construir` (js/demo/datos-perfil.js) al final, con los asuntos ya montados.
   ============================================================ */
(function () {
  'use strict';

  async function construir(o) {
    if (!window.PeticionesSinAsunto) return;
    function dia(dias) { return o.hace(dias); }
    function pet(persona, fecha, hora, nota, extra) { return Object.assign({ persona: persona, categoria: '', lista: '', fecha: fecha, hora: hora, nota: nota }, extra || {}); }
    await PeticionesSinAsunto.cambiar(function (d) {
      d.peticiones.push(
        { id: 'pet-demo-1', estado: 'clasificar', cuando: dia(0) + 'T09:10:00.000Z', quien: 'Revisor', correcciones: [],
          peticion: pet('La madre de Aguilar Ponce, Pablo', dia(0), '09:10', 'Quiere cambiar la dirección y el teléfono por una mudanza.') },
        { id: 'pet-demo-2', estado: 'clasificar', cuando: dia(1) + 'T11:30:00.000Z', quien: 'Revisor', correcciones: [],
          peticion: pet('Un vecino del instituto', dia(1), '11:30', 'Pregunta cómo pedir un certificado de estudios antiguos.') },
        { id: 'pet-demo-3', estado: 'clasificar', cuando: dia(2) + 'T12:20:00.000Z', quien: 'Revisor',
          correcciones: [{ cuando: dia(1) + 'T09:00:00.000Z', quien: 'Revisor', antes: 'Petición de El padre de Klein Soto, Ana · ' + dia(2) + ' 12:20 · Pide el justificante de asistencia.' }],
          peticion: pet('La madre de Klein Soto, Ana', dia(2), '12:20', 'Pide el justificante de asistencia de toda la semana.') },
        { id: 'pet-demo-4', estado: 'suelta', cuando: dia(5) + 'T10:05:00.000Z', quien: 'Revisor', correcciones: [],
          peticion: pet('Un representante de una editorial', dia(5), '10:05', 'Deja un catálogo de libros de texto; no interesa.') },
        { id: 'pet-demo-5', estado: 'suelta', cuando: dia(8) + 'T13:15:00.000Z', quien: 'Revisor', correcciones: [],
          peticion: pet('Copistería Central', dia(8), '13:15', 'Pregunta por el pago de la factura de fotocopias.') }
      );
    });
  }

  window.Demo = window.Demo || {};
  window.Demo.peticionesSinAsunto = { construir: construir };
})();
