/* ============================================================
   convertir-en-plantilla-campo.js — poner un campo con un clic en «Convertir
   en plantilla» (fila 839, docs/839-PONER-UN-CAMPO-CON-UN-CLIC.md): lo propio
   de esta pantalla; el menú y la ventana de elegir son de
   js/plantilla-poner-campo.js, y el cambio `insertar`, de
   js/plantilla-insertar.js.

   Aquí: qué párrafo del Word original es el que se ve (la copia de trabajo
   puede llevar el párrafo `{{MEMBRETE}}` de más al principio) y cómo entra
   cada campo puesto en «Lo que has marcado tú».
   ============================================================ */
var ConvertirEnPlantillaCampo = (function () {

  /* El índice, en el Word original, del párrafo `posicion` de la vista (`textosDom`: el texto de cada párrafo pintado), o null. */
  async function indiceDelParrafo(trabajo, textosDom, posicion) {
    var W = (await DocxSustituir.leerParrafos(trabajo.bytes)).cuerpo, D = textosDom, pos = posicion;
    if (W.length === trabajo.sobrevivientes.length + 1) {   /* el membrete que pone la app, delante de todo */
      W = W.slice(1); D = D.slice(1); pos--;
      if (pos < 0) return null;
    }
    return PlantillaRetocar.parrafoOriginal(D, pos, W, trabajo.sobrevivientes);
  }

  /* La línea de «Lo que has marcado tú» para un cambio de campo (`insertar` o `dato`, de js/plantilla-poner-campo.js). */
  function lineaManual(m) {
    var d = PlantillaInsertar.descripcion(m);
    return Object.assign({}, m, {
      mostrar: d.antes, mostrarPoner: d.despues,
      etiqueta: m.tipo === 'insertar' ? m.nombreCampo : ConvertirEnPlantillaPropuestas.etiquetaDe(m.poner)
    });
  }

  /* El contexto de js/plantilla-poner-campo.js. `dep`: { estado: () => estado de la conversión, documento: () => el documento pintado,
     anadir: async (línea manual) => la apunta y repinta }. */
  function contexto(dep) {
    return {
      tipo: function () { var st = dep.estado(); return st && st.plantilla && st.plantilla.tipo; },
      indiceDe: function (s) {
        var parrafos = Array.prototype.filter.call(dep.documento().querySelectorAll('p'), function (p) { return !p.closest('header, footer'); });
        return indiceDelParrafo(dep.estado().trabajo, parrafos.map(function (p) { return p.textContent; }), parrafos.indexOf(s.parrafo));
      },
      anadir: function (m) { return dep.anadir(lineaManual(m)); }
    };
  }

  return { contexto: contexto, indiceDelParrafo: indiceDelParrafo, lineaManual: lineaManual };
})();
window.ConvertirEnPlantillaCampo = ConvertirEnPlantillaCampo;
