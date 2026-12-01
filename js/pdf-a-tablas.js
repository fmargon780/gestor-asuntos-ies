/* ============================================================
   pdf-a-tablas.js — las tablas y los recuadros de un PDF (fila 812,
   docs/812-TABLAS-AL-CONVERTIR-UN-PDF.md).

   Para «Convertir en plantilla» con un PDF que no tiene su Word. Usa las
   LÍNEAS dibujadas en el PDF para rehacer sus tablas (con filas, columnas
   y celdas unidas) y sus recuadros (una tabla de una sola celda). El
   texto que cae dentro de una celda va a esa celda; el que queda fuera
   sigue el camino de `PdfAParrafos`.

   Puro, salvo `leer` (pdf.js, por `App.cargarPdfJs`). Las líneas son
   `{ h: [{ y, x0, x1 }], v: [{ x, y0, y1 }] }` en puntos (`y` crece hacia
   arriba, como en pdf.js).

     formasDe(fnArray, argsArray, OPS) -> { h, v }  las líneas de una página
     rejillas(formas, pagina)          -> [{ xs, ys, celdas }]  las tablas
     montar(paginas, formasPorPagina)  -> { bloques, repetidos, paginasSinTabla }
        bloques: párrafos de PdfAParrafos y `{ tabla: { anchos, filas }, pagina, y }`
   ============================================================ */
var PdfATablas = (function () {

  var TOL = 2;           /* lo que se perdona al juntar líneas, en puntos */
  var FINO = 1.6;        /* un rectángulo más delgado que esto es una línea */
  var MINIMO = 6;        /* una tabla más pequeña que esto no cuenta */

  /* ---------- las líneas de una página ---------- */

  function multiplicar(m, c) {
    return [m[0] * c[0] + m[1] * c[2], m[0] * c[1] + m[1] * c[3], m[2] * c[0] + m[3] * c[2], m[2] * c[1] + m[3] * c[3],
            m[4] * c[0] + m[5] * c[2] + c[4], m[4] * c[1] + m[5] * c[3] + c[5]];
  }
  function punto(c, x, y) { return [c[0] * x + c[2] * y + c[4], c[1] * x + c[3] * y + c[5]]; }

  /* Las líneas rectas (horizontales y verticales) que el PDF dibuja con trazo o con relleno delgado. */
  function formasDe(fnArray, argsArray, OPS) {
    var h = [], v = [], ctm = [1, 0, 0, 1, 0, 0], pila = [], pendiente = [];
    function segmento(a, b, lista) { lista.push({ a: a, b: b }); }
    function consolidar(trazo) {
      pendiente.forEach(function (s) {
        if (s.rect) {
          var r = s.rect, fino = Math.min(r.w, r.h) <= FINO;
          if (fino) {
            if (r.w >= r.h) h.push({ y: r.y + r.h / 2, x0: r.x, x1: r.x + r.w });
            else v.push({ x: r.x + r.w / 2, y0: r.y, y1: r.y + r.h });
          } else if (trazo) {
            h.push({ y: r.y, x0: r.x, x1: r.x + r.w }, { y: r.y + r.h, x0: r.x, x1: r.x + r.w });
            v.push({ x: r.x, y0: r.y, y1: r.y + r.h }, { x: r.x + r.w, y0: r.y, y1: r.y + r.h });
          }
        } else if (trazo) {
          var a = s.a, b = s.b;
          if (Math.abs(a[1] - b[1]) <= 0.5 && Math.abs(a[0] - b[0]) >= MINIMO / 2) h.push({ y: (a[1] + b[1]) / 2, x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]) });
          else if (Math.abs(a[0] - b[0]) <= 0.5 && Math.abs(a[1] - b[1]) >= MINIMO / 2) v.push({ x: (a[0] + b[0]) / 2, y0: Math.min(a[1], b[1]), y1: Math.max(a[1], b[1]) });
        }
      });
      pendiente = [];
    }
    function trazo(args) {
      var ops = args[0], datos = args[1], k = 0, ini = null, cur = null;
      for (var i = 0; i < ops.length; i++) {
        var op = ops[i];
        if (op === OPS.moveTo) { cur = punto(ctm, datos[k], datos[k + 1]); ini = cur; k += 2; }
        else if (op === OPS.lineTo) {
          var p = punto(ctm, datos[k], datos[k + 1]); k += 2;
          if (cur) segmento(cur, p, pendiente);
          cur = p;
        } else if (op === OPS.curveTo) { cur = punto(ctm, datos[k + 4], datos[k + 5]); k += 6; }
        else if (op === OPS.curveTo2 || op === OPS.curveTo3) { cur = punto(ctm, datos[k + 2], datos[k + 3]); k += 4; }
        else if (op === OPS.closePath) { if (cur && ini) segmento(cur, ini, pendiente); cur = ini; }
        else if (op === OPS.rectangle) {
          var a = punto(ctm, datos[k], datos[k + 1]), b = punto(ctm, datos[k] + datos[k + 2], datos[k + 1] + datos[k + 3]); k += 4;
          pendiente.push({ rect: { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(b[0] - a[0]), h: Math.abs(b[1] - a[1]) } });
        }
      }
    }
    var TRAZOS = [OPS.stroke, OPS.closeStroke, OPS.fillStroke, OPS.eoFillStroke, OPS.closeFillStroke, OPS.closeEOFillStroke];
    var RELLENOS = [OPS.fill, OPS.eoFill];
    for (var i = 0; i < fnArray.length; i++) {
      var fn = fnArray[i], args = argsArray[i];
      if (fn === OPS.save) pila.push(ctm.slice());
      else if (fn === OPS.restore) ctm = pila.pop() || ctm;
      else if (fn === OPS.transform) ctm = multiplicar(args, ctm);
      else if (fn === OPS.constructPath) trazo(args);
      else if (TRAZOS.indexOf(fn) !== -1) consolidar(true);
      else if (RELLENOS.indexOf(fn) !== -1) consolidar(false);
      else if (fn === OPS.endPath || fn === OPS.clip || fn === OPS.eoClip) pendiente = [];
    }
    return { h: h, v: v };
  }

  /* ---------- de las líneas a las tablas ---------- */

  /* Niveles (y o x) que difieren menos de TOL son el mismo. Devuelve los valores medios, de menor a mayor. */
  function niveles(valores) {
    var orden = valores.slice().sort(function (a, b) { return a - b; }), grupos = [];
    orden.forEach(function (x) {
      var g = grupos[grupos.length - 1];
      if (g && x - g.fin <= TOL) { g.suma += x; g.n++; g.fin = x; } else grupos.push({ suma: x, n: 1, fin: x });
    });
    return grupos.map(function (g) { return g.suma / g.n; });
  }

  function raiz(p, i) { while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; }
  function unir(p, a, b) { a = raiz(p, a); b = raiz(p, b); if (a !== b) p[a] = b; }

  function rejillas(formas, pagina) {
    var seg = [], i, j;
    (formas.h || []).forEach(function (s) { seg.push({ t: 'h', y: s.y, x0: s.x0, x1: s.x1 }); });
    (formas.v || []).forEach(function (s) { seg.push({ t: 'v', x: s.x, y0: s.y0, y1: s.y1 }); });
    var p = seg.map(function (_, k) { return k; });
    for (i = 0; i < seg.length; i++) for (j = i + 1; j < seg.length; j++) {
      var a = seg[i], b = seg[j];
      if (a.t === b.t) continue;
      var hh = a.t === 'h' ? a : b, vv = a.t === 'h' ? b : a;
      if (vv.x >= hh.x0 - TOL && vv.x <= hh.x1 + TOL && hh.y >= vv.y0 - TOL && hh.y <= vv.y1 + TOL) unir(p, i, j);
    }
    var grupos = {};
    seg.forEach(function (s, k) { var r = raiz(p, k); (grupos[r] = grupos[r] || []).push(s); });
    var salida = [];
    Object.keys(grupos).forEach(function (k) {
      var g = grupos[k], hs = g.filter(function (s) { return s.t === 'h'; }), vs = g.filter(function (s) { return s.t === 'v'; });
      var xs = niveles(vs.map(function (s) { return s.x; })), ys = niveles(hs.map(function (s) { return s.y; })).reverse();
      if (xs.length < 2 || ys.length < 2) return;
      if (xs[xs.length - 1] - xs[0] < MINIMO || ys[0] - ys[ys.length - 1] < MINIMO) return;
      var rej = celdasDe(xs, ys, hs, vs);
      if (!rej) return;
      /* Un solo recuadro que ocupa casi toda la hoja es un marco de adorno, no una tabla. */
      if (rej.celdas.length === 1 && pagina && (xs[xs.length - 1] - xs[0]) * (ys[0] - ys[ys.length - 1]) > 0.85 * pagina.ancho * pagina.alto) return;
      salida.push(rej);
    });
    return salida;
  }

  /* ¿Hay una línea sobre `nivel` (mismo y o x) que cubra todo el tramo [desde, hasta]? */
  function cubre(lineas, campo, nivel, ini, fin, desde, hasta) {
    var tramos = lineas.filter(function (s) { return Math.abs(s[campo] - nivel) <= TOL; })
      .map(function (s) { return [s[ini], s[fin]]; }).sort(function (a, b) { return a[0] - b[0]; });
    var alcance = desde;
    for (var i = 0; i < tramos.length; i++) {
      if (tramos[i][0] <= alcance + TOL) alcance = Math.max(alcance, tramos[i][1]);
      if (alcance >= hasta - TOL) return true;
    }
    return alcance >= hasta - TOL;
  }

  function celdasDe(xs, ys, hs, vs) {
    var nx = xs.length - 1, ny = ys.length - 1, p = [], i, f, c;
    for (i = 0; i < nx * ny; i++) p.push(i);
    var id = function (c, f) { return f * nx + c; };
    for (f = 0; f < ny; f++) for (c = 0; c < nx; c++) {
      if (c + 1 < nx && !cubre(vs, 'x', xs[c + 1], 'y0', 'y1', ys[f + 1], ys[f])) unir(p, id(c, f), id(c + 1, f));
      if (f + 1 < ny && !cubre(hs, 'y', ys[f + 1], 'x0', 'x1', xs[c], xs[c + 1])) unir(p, id(c, f), id(c, f + 1));
    }
    var conjuntos = {};
    for (f = 0; f < ny; f++) for (c = 0; c < nx; c++) {
      var r = raiz(p, id(c, f)), s = conjuntos[r];
      if (!s) s = conjuntos[r] = { c0: c, c1: c, f0: f, f1: f, n: 0 };
      s.c0 = Math.min(s.c0, c); s.c1 = Math.max(s.c1, c); s.f0 = Math.min(s.f0, f); s.f1 = Math.max(s.f1, f); s.n++;
    }
    var celdas = [];
    var rectangular = Object.keys(conjuntos).every(function (k) { var s = conjuntos[k]; return s.n === (s.c1 - s.c0 + 1) * (s.f1 - s.f0 + 1); });
    if (!rectangular) {   /* celdas unidas raras: cada hueco, suelto */
      for (f = 0; f < ny; f++) for (c = 0; c < nx; c++) celdas.push({ f: f, c: c, filas: 1, cols: 1 });
    } else {
      Object.keys(conjuntos).forEach(function (k) { var s = conjuntos[k]; celdas.push({ f: s.f0, c: s.c0, filas: s.f1 - s.f0 + 1, cols: s.c1 - s.c0 + 1 }); });
    }
    celdas.forEach(function (d) { d.x0 = xs[d.c]; d.x1 = xs[d.c + d.cols]; d.yAlto = ys[d.f]; d.yBajo = ys[d.f + d.filas]; });
    return { xs: xs, ys: ys, celdas: celdas };
  }

  /* ---------- texto dentro de las celdas ---------- */

  function celdaDe(rej, it) {
    var cx = it.x + (it.ancho || 0) / 2, cy = it.y + 0.3 * (it.alto || 0);
    return rej.celdas.filter(function (d) { return cx >= d.x0 - TOL && cx <= d.x1 + TOL && cy <= d.yAlto + TOL && cy >= d.yBajo - TOL; })[0];
  }

  /* La tabla con el formato que entiende `DocxCrear`: filas de celdas con su texto, en columnas de la rejilla. */
  function tablaDe(rej, items) {
    var nx = rej.xs.length - 1, ny = rej.ys.length - 1;
    var dentro = rej.celdas.map(function () { return []; });
    var fuera = [];
    items.forEach(function (it) {
      var d = celdaDe(rej, it);
      if (d) dentro[rej.celdas.indexOf(d)].push({ texto: it.texto, x: it.x - d.x0, y: it.y, ancho: it.ancho, alto: it.alto });
      else fuera.push(it);
    });
    var filas = [], f, c;
    for (f = 0; f < ny; f++) filas.push([]);
    rej.celdas.forEach(function (d, k) {
      var ps = PdfAParrafos.parrafos([{ ancho: d.x1 - d.x0, alto: 0, items: dentro[k] }]).map(function (q) {
        return { texto: q.texto, centrado: q.centrado, tamano: q.tamano, titulo: false, enCelda: true };
      });
      filas[d.f].push({ c: d.c, parrafos: ps, unirColumnas: d.cols, unirFilas: d.filas });
      for (var r = 1; r < d.filas; r++) filas[d.f + r].push({ c: d.c, parrafos: [], unirColumnas: d.cols, continua: true });
    });
    filas = filas.map(function (fila) { return fila.sort(function (a, b) { return a.c - b.c; }); });
    var anchos = [];
    for (c = 0; c < nx; c++) anchos.push(rej.xs[c + 1] - rej.xs[c]);
    return { tabla: { anchos: anchos, filas: filas }, fuera: fuera };
  }

  /* Los párrafos que lleva dentro una tabla (los de las celdas con texto). */
  function parrafosDeTabla(t) {
    var n = 0;
    t.filas.forEach(function (fila) { fila.forEach(function (c) { n += c.parrafos.length; }); });
    return n;
  }

  /* De las páginas leídas y sus líneas a la lista de bloques del Word nuevo, en su orden. */
  function montar(paginas, formasPorPagina) {
    var sinTabla = [], tablas = [];
    (paginas || []).forEach(function (pg, n) {
      var rejs = formasPorPagina && formasPorPagina[n] ? rejillas(formasPorPagina[n], pg) : [];
      var restantes = pg.items || [];
      rejs.forEach(function (rej) {
        var r = tablaDe(rej, restantes);
        restantes = r.fuera;
        tablas.push({ tabla: r.tabla, pagina: n + 1, y: rej.ys[0] });
      });
      sinTabla.push({ ancho: pg.ancho, alto: pg.alto, items: restantes });
    });
    var parrafos = PdfAParrafos.parrafos(sinTabla);
    var bloques = parrafos.concat(tablas).sort(function (a, b) { return (a.pagina - b.pagina) || (b.y - a.y); });
    var repetidos = [];
    bloques.forEach(function (b) {
      if (b.tabla) for (var i = 0, n = parrafosDeTabla(b.tabla); i < n; i++) repetidos.push(false);
      else repetidos.push(!!b.repetido);
    });
    return { bloques: bloques, repetidos: repetidos, paginasSinTabla: sinTabla, hayTablas: tablas.length > 0 };
  }

  /* ---------- leer el PDF (pdf.js) ---------- */

  async function leer(buffer) {
    var pdfjsLib = await App.cargarPdfJs();
    var documento = await pdfjsLib.getDocument({ data: new Uint8Array(buffer.slice ? buffer.slice(0) : buffer) }).promise;
    var salida = [];
    for (var n = 1; n <= documento.numPages; n++) {
      var pagina = await documento.getPage(n);
      var lista = await pagina.getOperatorList();
      salida.push(formasDe(lista.fnArray, lista.argsArray, pdfjsLib.OPS));
    }
    return salida;
  }

  return { formasDe: formasDe, rejillas: rejillas, tablaDe: tablaDe, montar: montar, leer: leer, parrafosDeTabla: parrafosDeTabla };
})();
window.PdfATablas = PdfATablas;
