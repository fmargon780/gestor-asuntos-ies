/* ============================================================
   plantilla-insertar.js — poner un campo en un punto de un párrafo del
   Word, sin texto seleccionado (fila 839, docs/839-PONER-UN-CAMPO-CON-UN-CLIC.md).

   Es el cambio `{ tipo: 'insertar', indice, antes, poner }` de «Retocar» y de
   «Convertir en plantilla»: `indice` es el del párrafo en el Word original
   (el mismo que usan el texto condicional y «Quitar el párrafo entero»),
   `antes` el texto del párrafo que hay justo delante del punto (vacío al
   principio o en una línea vacía) y `poner` el campo (`{Nombre}`). Aquí solo
   hay funciones PURAS sobre texto y XML; escribir dentro del párrafo lo hace
   `DocxParrafo.insertar` (fila 873) y recorrer el .docx, `DocxSustituir`.

   Qué punto es: lo que se ve en pantalla y el XML no coinciden letra a letra
   en los espacios (Word guarda tabuladores y espacios dobles que la vista
   junta), así que el punto se busca contando solo las letras que no son
   espacio. Si lo que había delante ya no está (se quitó un campo puesto
   antes en el mismo párrafo), se busca el final de lo que quede.

   API (todo en `window.PlantillaInsertar`):
   - `posicion(texto, antes)` -> posición en `texto` (0 = principio), o null
       si no se puede saber.
   - `enParrafo(xml, antes, poner)` -> { xml, puesto } sobre el XML de un
       párrafo (`<w:p …>…</w:p>`).
   - `agrupar(lineas)` -> { <índice de párrafo>: [{ id, antes, poner }] }, en el
       orden de las líneas, con solo las de tipo `insertar`.
   - `descripcion(linea)` -> el texto de «Lo que has cambiado» para una línea
       `insertar`, o para una `dato` puesta con la ventana de campos.
   ============================================================ */
var PlantillaInsertar = (function () {

  function sinEspacios(t) { return String(t === undefined || t === null ? '' : t).replace(/\s+/g, ''); }

  /* Cuántas letras (no espacios) hay en `texto` hasta el final de `n` letras no-espacio, saltando después los espacios que sigan
     (el punto queda detrás de ellos, como en pantalla), si `conEspacio`. */
  function posicionTrasLetras(texto, n, conEspacio) {
    var vistas = 0, i = 0;
    if (n > 0) {
      for (; i < texto.length; i++) {
        if (!/\s/.test(texto.charAt(i))) { vistas++; if (vistas === n) { i++; break; } }
      }
      if (vistas < n) return texto.length;
    }
    if (conEspacio) while (i < texto.length && /\s/.test(texto.charAt(i))) i++;
    return i;
  }

  function posicion(texto, antes) {
    texto = String(texto === undefined || texto === null ? '' : texto);
    antes = String(antes === undefined || antes === null ? '' : antes);
    var a = sinEspacios(antes), t = sinEspacios(texto);
    var acaba = /\s$/.test(antes);
    if (!a) return acaba && /^\s/.test(texto) ? posicionTrasLetras(texto, 0, true) : 0;
    if (t.indexOf(a) === 0) return posicionTrasLetras(texto, a.length, acaba);
    /* Lo de delante ya no está tal cual: se busca el final más largo que sí esté (de 30 letras a 4: con menos, cualquier sitio vale). */
    for (var largo = Math.min(a.length, 30); largo >= Math.min(a.length, 4); largo--) {
      var cola = a.slice(a.length - largo), i = t.indexOf(cola);
      if (i !== -1) return posicionTrasLetras(texto, i + largo, acaba);
    }
    return null;
  }

  function enParrafo(xml, antes, poner) {
    xml = String(xml || '');
    var leido = DocxParrafo.leer(xml);
    var pos = posicion(leido.texto, antes);
    if (pos === null || poner === undefined || poner === null || poner === '') return { xml: xml, puesto: false };
    return { xml: DocxParrafo.insertar(xml, pos, poner), puesto: true };
  }

  function agrupar(lineas) {
    var salida = {};
    (lineas || []).forEach(function (l) {
      if (l.tipo !== 'insertar') return;
      (salida[l.indice] = salida[l.indice] || []).push({ id: l.id, antes: l.antes, poner: l.poner });
    });
    return salida;
  }

  /* { antes, despues } de una línea de «Lo que has cambiado»; null si no es de las de un campo puesto con un clic. */
  function descripcion(l) {
    if (l.tipo === 'insertar') return { antes: 'Campo «' + l.nombreCampo + '» puesto', despues: '' };
    if (l.tipo === 'dato' && l.nombreCampo) return { antes: '“' + l.buscar + '”', despues: 'campo «' + l.nombreCampo + '»' };
    return null;
  }

  return { posicion: posicion, enParrafo: enParrafo, agrupar: agrupar, descripcion: descripcion };
})();
window.PlantillaInsertar = PlantillaInsertar;
