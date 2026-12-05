/* ============================================================
   datos-del-tipo-guardar.js — escribir los datos de un tipo en `campos.json` (fila 840, docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md).

   Todo pasa por la cola de `campos.json` (`App.enFila`), relee el fichero justo antes de escribir, toca solo el trozo de ese tipo y deja
   como están las claves que esta versión no conoce (`Campos.guardarDatosDelTipo`). Antes del primer cambio se guarda una copia del fichero
   tal como estaba (`campos-antes-de-datos-del-tipo.json`, una sola vez: nunca se pisa).

     estadoDe(config, tipo)          { lista, pide, anadidos } del tipo, leído de `campos.json`
     cambiar(tipo, mutar)            aplica `mutar(estado)` (devuelve el estado nuevo) y lo guarda; sin cambios, no escribe
     migrar(tipo, usadas)            marca las entradas de antes (DatosDelTipo.migrar); true si cambió algo
   ============================================================ */
var DatosDelTipoGuardar = (function () {

  var COPIA = 'campos-antes-de-datos-del-tipo.json';

  function estadoDe(config, tipo) {
    return {
      lista: JSON.parse(JSON.stringify(((config && config.porTipo) || {})[tipo] || [])),
      pide: ((config && config.datosAlCrear) || {})[tipo] || [],
      anadidos: ((config && config.datosAnadidos) || {})[tipo] || []
    };
  }

  /* La copia de antes del primer cambio de forma: una sola vez (si ya existe, no se toca). Un fallo al copiar no impide guardar, pero se avisa. */
  async function copiaPrevia(gestor, actual) {
    try {
      var hay = await Carpetas.leerJson(gestor, COPIA);
      if (!hay) await Carpetas.guardarJson(gestor, COPIA, actual);
    } catch (e) { U.accesorio('No he podido guardar la copia de los datos de los tipos antes del cambio', e); }
  }

  async function cambiar(tipo, mutar) {
    var guardado = false;
    var config = await App.enFila('campos.json', async function () {
      var actual = await Campos.leer(App.E.gestor);
      var antes = estadoDe(actual, tipo);
      var despues = mutar(antes);
      if (!despues || JSON.stringify(despues) === JSON.stringify(estadoDe(actual, tipo))) return actual;
      await copiaPrevia(App.E.gestor, actual);
      guardado = true;
      return Campos.guardarDatosDelTipo(App.E.gestor, tipo, despues);
    });
    App.E.campos = config;
    return guardado;
  }

  function migrar(tipo, usadas) {
    return cambiar(tipo, function (est) {
      var m = DatosDelTipo.migrar(est.lista, usadas);
      return m.cambio ? { lista: m.lista, pide: est.pide, anadidos: est.anadidos } : null;
    });
  }

  return { estadoDe: estadoDe, cambiar: cambiar, migrar: migrar, COPIA: COPIA };
})();
window.DatosDelTipoGuardar = DatosDelTipoGuardar;
