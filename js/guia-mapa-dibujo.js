/* ============================================================
   guia-mapa-dibujo.js — el mapa de la guía de un tipo «lista de tareas»
   (fila 925, docs/925-EL-MAPA-DE-LA-GUIA.md; tema 921, docs/921-LA-GUIA-DESDE-EL-ASUNTO.md;
   pantalla de prueba docs/pantallas/921.html, función `mapa()`).

   Funciones puras: de las tareas de la guía (y, si se le pasa, del asunto) sale el HTML del mapa. Sin librerías ni internet.
     - Las tareas de «Siempre» van en una columna, unidas por una raya.
     - Donde hay tareas seguidas con «Solo si» sobre un mismo dato, el dibujo se abre en un recuadro con el nombre del dato
       y una columna por cada valor (con el valor encima); una tarea que vale para valores contiguos ocupa el ancho de
       sus columnas. Después vuelve a una columna.
     - Si una tarea depende de dos datos, va en la columna del primero y la segunda condición se escribe dentro de su caja.
     - Cada caja lleva la frase y, debajo, el resumen de su acción (o «solo texto»). Borde continuo: tiene acción (o papel);
       de rayas: solo texto. Con un asunto: resaltada (le toca), gris (no le toca), amarilla (depende de un dato sin
       rellenar), verde con «✓» (hecha). Sin asunto (la pantalla grande de la guía) no hay camino resaltado.
     - Los rótulos no salen.

   `GuiaMapaDibujo.cajaHTML(tareas, tipo, opciones)`: el recuadro entero (título, línea, mapa y leyenda).
   `GuiaMapaDibujo.enganchar(raiz, alPulsar)`: pulsar una caja llama a `alPulsar(idDeLaTareaDeLaGuia)`.
   `opciones`: { valores: función(campo) -> valores posibles del dato,
                 asunto: { valores: SoloSi.valoresDe(a) o null, hechas: { idGuia: true }, elegida: idGuia } o ausente }.
   ============================================================ */
var GuiaMapaDibujo = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t == null ? '' : t)); }
  function condicionDe(g) { return window.SoloSi ? SoloSi.normalizar(g && g.soloSi) : null; }

  /* El resumen de la caja: lo que lleva la tarea. { texto, conAyuda }. */
  function resumenDe(g) {
    var r = g && g.ayuda && window.AyudasTarea ? AyudasTarea.resumen(g.ayuda) : '';
    if (r) return { texto: r, conAyuda: true };
    if (g && g.papel) return { texto: 'Papel: ' + g.papel, conAyuda: true };
    if (g && g.accion === 'copiar') return { texto: 'Copia a otra carpeta', conAyuda: true };
    return { texto: 'solo texto', conAyuda: false };
  }

  /* Cómo está la tarea en el asunto: 'si' (le toca), 'no' (no le toca), 'duda' (depende de un dato sin rellenar) o '' (sin asunto). */
  function estadoEn(g, asunto) {
    if (!asunto || !asunto.valores || !window.SoloSi) return '';
    var c = condicionDe(g);
    if (!c) return 'si';
    var e = SoloSi.detalle(c, asunto.valores).estado;
    return e === 'quita' ? 'no' : (e === 'falta' ? 'duda' : 'si');
  }

  function ademasTexto(c) {
    return (c && c.ademas || []).map(function (x) { return x.campo + ': ' + x.valores.join(' o '); }).join(' y ');
  }

  function cajaDe(g, opciones, estilo) {
    var asunto = opciones.asunto || null;
    var estado = estadoEn(g, asunto);
    var hecha = !!(asunto && asunto.hechas && asunto.hechas[g.id]);
    var res = resumenDe(g);
    var c = condicionDe(g);
    var texto = String(g.texto || '').trim() || '(sin frase)';
    var clases = 'gmd-caja ' + (res.conAyuda ? 'con-ayuda' : 'sin-ayuda') + (estado ? ' ' + estado : '') + (hecha ? ' he' : '') +
      (asunto && asunto.elegida === g.id ? ' sel' : '');
    return '<div class="' + clases + '" data-ir="' + esc(g.id) + '" role="button" tabindex="0"' + (estilo ? ' style="' + estilo + '"' : '') + '>' +
      (hecha ? '✓ ' : '') + esc(texto) + '<small>' + esc(res.texto) + '</small>' +
      (c && c.ademas ? '<small class="gmd-ademas">y además ' + esc(ademasTexto(c)) + '</small>' : '') + '</div>';
  }

  /* Los valores del dato, con los que usan las tareas del tramo si el dato ya no los tiene (para que se dibujen igual). */
  function valoresDelDato(campo, tramo, opciones) {
    var vals = (opciones.valores ? opciones.valores(campo) : []) || [];
    vals = vals.slice();
    tramo.forEach(function (t) {
      condicionDe(t).valores.forEach(function (v) { if (!vals.some(function (x) { return norm(x) === norm(v); })) vals.push(v); });
    });
    return vals;
  }

  /* Un tramo de tareas seguidas con «Solo si» sobre el mismo dato: un recuadro con una columna por valor. */
  function ramaHTML(campo, vals, tramo, opciones) {
    var libre = vals.map(function () { return 3; });   /* la primera fila libre de cada columna (1: el dato, 2: el valor) */
    var h = '<div class="gmd-rama" style="grid-template-columns:repeat(' + vals.length + ',minmax(0,1fr))">' +
      '<div class="gmd-dato" style="grid-column:1/-1;grid-row:1">' + esc(campo) + '</div>' +
      vals.map(function (v, k) { return '<div class="gmd-valor" style="grid-column:' + (k + 1) + ';grid-row:2">' + esc(v) + '</div>'; }).join('');
    tramo.forEach(function (t) {
      var c = condicionDe(t);
      var idx = [];
      vals.forEach(function (v, k) { if (c.valores.some(function (x) { return norm(x) === norm(v); })) idx.push(k); });
      var trozos = [], a = idx[0], b = idx[0], k;
      for (k = 1; k < idx.length; k++) { if (idx[k] === b + 1) b = idx[k]; else { trozos.push([a, b]); a = b = idx[k]; } }
      trozos.push([a, b]);
      trozos.forEach(function (z) {
        var fila = 3;
        for (k = z[0]; k <= z[1]; k++) fila = Math.max(fila, libre[k]);
        for (k = z[0]; k <= z[1]; k++) libre[k] = fila + 1;
        h += cajaDe(t, opciones, 'grid-column:' + (z[0] + 1) + '/' + (z[1] + 2) + ';grid-row:' + fila);
      });
    });
    return h + '</div>';
  }

  /* Las tareas de la guía, de arriba abajo. */
  function mapaHTML(tareas, opciones) {
    var ts = (tareas || []).filter(function (g) { return g && !g.rotulo; });
    if (!ts.length) return '<div class="gmd-vacia">La guía está vacía.</div>';
    var h = '', i = 0, primera = true;
    while (i < ts.length) {
      if (!primera) h += '<div class="gmd-raya"></div>';
      primera = false;
      var t = ts[i], c = condicionDe(t);
      var ya = c && opciones.valores ? (opciones.valores(c.campo) || []) : [];
      if (!c || !ya.length) { h += cajaDe(t, opciones, ''); i++; continue; }
      var tramo = [];
      while (i < ts.length) {
        var ci = condicionDe(ts[i]);
        if (!ci || norm(ci.campo) !== norm(c.campo)) break;
        tramo.push(ts[i]); i++;
      }
      h += ramaHTML(c.campo, valoresDelDato(c.campo, tramo, opciones), tramo, opciones);
    }
    return h;
  }

  function leyendaHTML(opciones) {
    return '<div class="gmd-ley">Borde continuo: tarea con acción. Borde de rayas: solo texto, se marca a mano.' +
      (opciones.asunto ? ' Resaltada: le toca a este asunto. En gris: no le toca. En amarillo: depende de un dato sin rellenar. En verde: hecha.' : '') + '</div>';
  }

  function cajaHTML(tareas, tipo, opciones) {
    opciones = opciones || {};
    return '<div class="gmd"><b class="gmd-titulo">Mapa de la guía de ' + esc(tipo) + '</b>' +
      '<div class="nota gmd-nota">Se dibuja solo con lo que hay ' + (opciones.asunto ? 'a la izquierda' : 'en la lista') + '. Pulsa una caja para ir a su tarea.</div>' +
      '<div class="gmd-mapa">' + mapaHTML(tareas, opciones) + '</div>' + leyendaHTML(opciones) + '</div>';
  }

  function enganchar(raiz, alPulsar) {
    if (!raiz || !alPulsar) return;
    Array.prototype.forEach.call(raiz.querySelectorAll('.gmd-caja'), function (caja) {
      caja.onclick = function () { alPulsar(caja.dataset.ir); };
      caja.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); alPulsar(caja.dataset.ir); } };
    });
  }

  return { cajaHTML: cajaHTML, mapaHTML: mapaHTML, enganchar: enganchar, resumenDe: resumenDe, estadoEn: estadoEn };
})();
window.GuiaMapaDibujo = GuiaMapaDibujo;
