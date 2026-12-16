/* ============================================================
   cambios-de-datos-detectar.js — fila 998: ver si un listado nuevo de Séneca trae a alguien con otro
   nombre, otros apellidos u otro sexo. Lo llama `TraerDatos.copiarUno` (js/traer-datos.js): sirve tanto al
   Centro de datos como a «Traer datos» a mano.
   `antes(clase)` guarda cómo eran las personas ANTES de sustituir el fichero; `despues(foto)` las vuelve a
   leer, las compara por número y apunta lo que cambió (js/cambios-de-datos.js). Sin lista anterior no se
   compara nada.
   Fila 1003: del listado del alumnado salen también los cambios de los tutores legales (reconocidos por su documento,
   una sola vez aunque sean de dos hermanos) y del documento del alumno. Un tutor sin carpetas deja su línea y no avisa.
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

  /* Los cambios de los tutores legales entre las dos fotos; sin carpetas (ni asunto abierto ni ARCHIVO), sin aviso. */
  async function tutores(antes, nueva) {
    if (!window.PersonasFamilias || !Datos.tutoresDe) return [];
    var cambios = CambiosDeDatos.compararTutores(PersonasFamilias.indice(antes, true).familias, PersonasFamilias.indice(nueva, true).familias);
    for (var i = 0; i < cambios.length; i++) {
      try {
        var plan = await TerceroRenombrar.preparar({ categoria: cambios[i].categoria, textoAntes: cambios[i].textoAntes, textoDespues: cambios[i].textoDespues });
        cambios[i].sinAviso = !plan.afectados.length && !plan.archivo;
      } catch (e) { cambios[i].sinAviso = false; /* sin poder mirar las carpetas, mejor avisar */ }
    }
    return cambios;
  }

  async function despues(previa) {
    if (!previa) return 0;
    var nueva = await foto(previa.clase);
    var cambios = CambiosDeDatos.comparar(previa.lista, nueva, previa.clase);
    if (previa.clase === 'ALUMNADO') cambios = cambios.concat(await tutores(previa.lista, nueva));
    if (cambios.length) {
      await CambiosDeDatos.apuntarDeSeneca(cambios);
      if (window.CambiosDeDatosAviso) await CambiosDeDatosAviso.recalcular(true);
    }
    /* Fila 1004: quien cambia de documento (NIE a DNI) es la misma persona. */
    if (window.DocumentoNuevo) {
      try { await DocumentoNuevo.detectar(previa.clase, previa.lista, nueva); }
      catch (e) { U.accesorio('No he podido mirar si ha cambiado el documento de alguien', e); }
    }
    return cambios.length;
  }

  return { antes: antes, despues: despues };
})();
window.CambiosDeDatosDetectar = CambiosDeDatosDetectar;
