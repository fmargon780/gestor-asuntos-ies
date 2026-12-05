/* ============================================================
   plantilla-poner-campo.js — «Poner un campo aquí…» y «Poner un campo en
   su lugar…», lo que comparten «Retocar» (js/plantilla-retocar-pantalla.js)
   y «Convertir en plantilla» (js/convertir-en-plantilla-pantalla.js)
   (fila 839, docs/839-PONER-UN-CAMPO-CON-UN-CLIC.md).

   Las dos pantallas montan el menú de js/plantilla-seleccion.js con lo que
   devuelve `opciones(contexto)`:
     - con texto seleccionado, una sola entrada, «Poner un campo en su
       lugar…» (antes «Cambiar por un campo variable…»), que cambia el texto
       por el campo elegido;
     - con un clic sin señalar nada, «Poner un campo aquí…»: el campo entra
       justo en ese punto del párrafo (cambio `insertar`, js/plantilla-insertar.js).
   El campo se elige en la ventana de la fila 838 (`CamposElegir`).

   `contexto`: { tipo: () => nombre del tipo de asunto de la plantilla,
                 indiceDe: async (s) => índice del párrafo en el Word original, o null si no se sabe,
                 anadir: async (cambio) => apunta el cambio y repinta }.
   ============================================================ */
var PlantillaPonerCampo = (function () {

  var AVISO_PARRAFO = 'No sé en cuál de los párrafos iguales quieres poner el campo. Ponlo en Word y usa «Sustituir el fichero».';

  async function elegir(contexto, alElegir) {
    try { await CamposElegir.abrir({ tipo: contexto.tipo, alElegir: alElegir }); }
    catch (e) { U.fallo('No he podido abrir la lista de campos', e); }
  }

  /* Un clic sin señalar nada: el campo entra en ese punto. */
  async function aqui(s, contexto) {
    var indice = await contexto.indiceDe(s);
    if (indice === null || indice === undefined) { U.aviso(AVISO_PARRAFO, 'ambar'); return; }
    await elegir(contexto, function (c) {
      return contexto.anadir({ tipo: 'insertar', indice: indice, antes: s.antes, buscar: '', poner: c.marca, nombreCampo: c.nombre });
    });
  }

  /* Texto seleccionado: el campo ocupa su lugar. */
  function enSuLugar(s, contexto) {
    return elegir(contexto, function (c) {
      return contexto.anadir({ tipo: 'dato', buscar: s.texto, poner: c.marca, nombreCampo: c.nombre });
    });
  }

  /* Lo que ofrece la entrada de campo en el menú de la selección: [texto, acción]. */
  function opcionDeSeleccion(s, contexto) { return ['Poner un campo en su lugar…', function () { enSuLugar(s, contexto); }]; }
  function opcionesDePunto(s, contexto) { return [['Poner un campo aquí…', function () { aqui(s, contexto); }]]; }

  return { opcionDeSeleccion: opcionDeSeleccion, opcionesDePunto: opcionesDePunto, AVISO_PARRAFO: AVISO_PARRAFO };
})();
window.PlantillaPonerCampo = PlantillaPonerCampo;
