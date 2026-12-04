/* ============================================================
   campos-del-codigo.js — el «Qué es», el grupo y la materia de los campos que
   vienen en el código (huecos de `Plantillas.HUECOS`, Centro de datos, tablas)
   (fila 838, docs/838-VENTANA-DE-ELEGIR-CAMPO.md).

   Los campos propios y calculados llevan su `que` y su `materia` en
   `campos.json`; estos no, porque no se guardan. Su sitio es esta tabla, por
   el `id` de `CamposLista.reunir` ('h:nombre', 'd:…', 'f:…'):

     TABLA['h:nombre'] = { que: 'Apellidos y nombre de la persona…', grupo: 'Persona', materia: '' }

   Está vacía a propósito: la rellena la fila 841 («Poner en orden los campos
   que ya hay»). Mientras tanto, un campo del código sale sin «Qué es» y con el
   grupo de siempre. `grupo` y `materia` son opcionales.
   ============================================================ */
var CamposDelCodigo = (function () {
  var TABLA = {};
  function de(id) { return TABLA[id] || null; }
  return { TABLA: TABLA, de: de };
})();
window.CamposDelCodigo = CamposDelCodigo;
