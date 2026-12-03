/* ============================================================
   cambios-asuntos-pasar.js — «Pasar a la guía» y «Dejarlo en su asunto» de un cambio apuntado
   (3-dic-2026, fila 824, docs/824-CAMBIOS-DE-LOS-ASUNTOS-A-REPASAR.md).

   Las tareas (añadida, frase cambiada, borrada) se pasan a la lista de la guía que se está editando (`alGuia`): al
   pulsar «Guardar» en el editor quedan en la guía, con las reglas de siempre (una tarea nueva llega a los asuntos
   abiertos del tipo; cambiar o quitar una no los toca). El dato y la plantilla se pasan al guardar (`aplicar`): el
   tipo pasa a tener el dato, o la plantilla cuelga también de él. Lo elegido se queda apuntado en el cambio
   (`repasado`) y el cambio no se borra.
   ============================================================ */
var CambiosAsuntosPasar = (function () {

  var porAplicar = {};   /* tipo -> [{ linea, eleccion }] decididos en el editor y aún sin guardar */

  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function posicionDe(tareas, id) {
    for (var i = 0; i < tareas.length; i++) if (tareas[i].id === id) return i;
    return -1;
  }

  /* Pasa a la lista `tareas` (la del editor de la guía) un cambio de tarea. Devuelve el sitio de la tarea que ha quedado
     elegida (o -1 si no hay ninguna que enseñar). `nuevoId`: genera el id de una tarea de la guía. */
  function alGuia(linea, tareas, nuevoId) {
    var c = linea.cambios[0];
    if (linea.clase === 'tarea-anadida') {
      var g = { id: nuevoId(), texto: linea.despues };
      if (c.papel) g.papel = c.papel;
      tareas.push(g);
      return tareas.length - 1;
    }
    var i = posicionDe(tareas, c.origen);
    if (linea.clase === 'frase-cambiada') {
      if (i === -1) return -1;
      tareas[i].texto = linea.despues;
      return i;
    }
    if (linea.clase === 'tarea-borrada') {
      if (i === -1) return -1;
      tareas.splice(i, 1);
      return tareas.length ? Math.min(i, tareas.length - 1) : -1;
    }
    return -1;
  }

  function quitarSoloAqui(linea) {
    var I = window.CampoDesdeElAsunto && CampoDesdeElAsunto._i;
    if (!I || !window.Gestor || typeof Gestor.asuntos !== 'function') return Promise.resolve();
    var abiertos = Gestor.asuntos();
    return linea.cambios.reduce(function (previa, c) {
      return previa.then(function () {
        var a = abiertos.filter(function (x) { return x.nombre === c.asunto; })[0];
        if (!a) return null;
        return I.escribirEnAsunto(a, c.clave, { quitar: true }).catch(function () { /* el asunto ya no lo tiene: nada que hacer */ });
      });
    }, Promise.resolve());
  }

  /* El dato pasa a ser del tipo. */
  async function datoAlTipo(tipo, linea) {
    var entrada = linea.cambios[0].entrada;
    if (!entrada) return;
    var I = CampoDesdeElAsunto._i;
    await CampoDesdeElAsuntoEscribir.anadirAlTipo(tipo, I.entradaLimpia(entrada));
    await quitarSoloAqui(linea);
  }

  /* La plantilla de documento cuelga también del tipo (una fila más en `documentos`, como cualquier otra colgada de un tipo). */
  async function plantillaAlTipo(tipo, linea) {
    var id = linea.cambios[0].clave;
    var categoria = window.Nombres ? Nombres.categoriaDeTipo(App.E.tipos, tipo) : '';
    await Plantillas.guardar(App.E.gestor, function (actual) {
      var original = (actual.documentos || []).filter(function (p) { return p.id === id; })[0];
      if (!original) return actual;
      var yaCuelga = Plantillas.documentosDeTipo(actual, categoria, tipo, true).some(function (p) {
        return p.id === id || (U.normalizar(p.nombre) === U.normalizar(original.nombre) && p.fichero === original.fichero);
      });
      if (!yaCuelga) {
        var fila = copia(original);
        fila.id = Plantillas.idNuevoDocumento();
        fila.tipo = tipo;
        if (categoria) fila.categoria = categoria;
        actual.documentos = (actual.documentos || []).concat([fila]);
      }
      return actual;
    });
    if (Plantillas.olvidar) Plantillas.olvidar();
  }

  /* Lo decidido en el editor, para aplicarlo cuando se guarde la guía. */
  function dejarDecidido(tipo, decididos) { porAplicar[tipo] = decididos || []; }

  /* Tras guardar la guía de `tipo`: lo que se pasó al tipo se escribe y todo lo decidido queda repasado. */
  async function aplicar(tipo) {
    var decididos = porAplicar[tipo] || [];
    delete porAplicar[tipo];
    if (!decididos.length) return;
    var pasados = [], dejados = [];
    for (var k = 0; k < decididos.length; k++) {
      var d = decididos[k], ids = d.linea.cambios.map(function (c) { return c.id; });
      if (d.eleccion === 'pasar') {
        try {
          if (d.linea.clase === 'dato-anadido') await datoAlTipo(tipo, d.linea);
          else if (d.linea.clase === 'plantilla-usada') await plantillaAlTipo(tipo, d.linea);
        } catch (e) {
          U.accesorio('No he podido pasar «' + d.linea.despues + '» al tipo ' + tipo + ': se queda por repasar', e);
          continue;
        }
        pasados = pasados.concat(ids);
      } else dejados = dejados.concat(ids);
    }
    try {
      if (pasados.length) await CambiosAsuntos.repasar(pasados, 'pasar');
      if (dejados.length) await CambiosAsuntos.repasar(dejados, 'dejar');
    } catch (e) { U.accesorio('La guía se ha guardado, pero no he podido apuntar lo repasado', e); }
  }

  return { alGuia: alGuia, dejarDecidido: dejarDecidido, aplicar: aplicar };
})();
window.CambiosAsuntosPasar = CambiosAsuntosPasar;
