/* ============================================================
   cambios-de-datos-detectar.js — fila 998: ver si un listado nuevo de Séneca trae a alguien con otro
   nombre, otros apellidos u otro sexo. Lo llama `TraerDatos.copiarUno` (js/traer-datos.js): sirve tanto al
   Centro de datos como a «Traer datos» a mano.
   `antes(clase)` guarda cómo eran las personas ANTES de sustituir el fichero; `despues(foto)` las vuelve a
   leer, las compara por número y apunta lo que cambió (js/cambios-de-datos.js). Sin lista anterior no se
   compara nada.
   ============================================================ */
var CambiosDeDatosDetectar = (function () {
  var CLASES = ['ALUMNADO', 'PERSONAL'];

  async function foto(clase) {
    Datos.olvidar(clase);
    var f = await Datos.cargar(App.E.datos, clase);
    return (f.lista || []).map(function (p) {
      return { nombre: p.nombre, id: p.id, documento: p.documento, categoria: p.categoria || clase, campos: p.campos || {} };
    });
  }

  async function antes(clase) {
    if (CLASES.indexOf(clase) === -1 || !App.E || !App.E.datos) return null;
    var lista = [];
    try { lista = await foto(clase); } catch (e) { lista = []; }
    return lista.length ? { clase: clase, lista: lista } : null;
  }

  async function despues(previa) {
    if (!previa) return 0;
    var nueva = await foto(previa.clase);
    var cambios = CambiosDeDatos.comparar(previa.lista, nueva, previa.clase);
    if (!cambios.length) return 0;
    await CambiosDeDatos.apuntarDeSeneca(cambios);
    if (window.CambiosDeDatosAviso) await CambiosDeDatosAviso.recalcular(true);
    return cambios.length;
  }

  return { antes: antes, despues: despues };
})();
window.CambiosDeDatosDetectar = CambiosDeDatosDetectar;
