/* ============================================================
   aula-aviso-nombres.js — encuentra en un texto al alumnado que ya conoce la aplicación
   (21-dic-2026, fila 1036, docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md).

   Piezas puras, sin pantalla. No aprende ninguna redacción: busca el nombre de pila y al menos un
   apellido, seguidos, en cualquier orden y con o sin coma («Lucas Vera Montes», «Vera Montes, Lucas»).
   Solo cuenta el alumnado `matriculado`. Con todo el nombre presente y un solo alumno, es seguro; con
   alguna parte ausente, seguro solo si es único y el grupo escrito coincide; si no, se ofrece al más
   parecido. Nunca se elige entre dos alumnos: se devuelven los dos.
   ============================================================ */
var AulaNombres = (function () {

  var PARTICULAS = { de: 1, del: 1, la: 1, las: 1, los: 1, y: 1, e: 1, el: 1, da: 1, do: 1, di: 1, van: 1, von: 1 };
  var PALABRA = /[\p{L}\p{M}]+/gu;
  var UNE = /^(?:[ \t,]*|-|'|’)$/;   /* lo que puede haber entre dos palabras de un mismo nombre */

  function norm(t) { return U.normalizar(t); }
  function nombreDe(p) { return String((p && (p.nombre || p.nombreNatural)) || ''); }

  /* Las palabras de un texto, con dónde empiezan y acaban: [{ n, ini, fin, sep }]. `sep` es lo que hay entre la anterior y esta. */
  function palabras(texto) {
    var salida = [], m, ult = 0;
    PALABRA.lastIndex = 0;
    while ((m = PALABRA.exec(texto))) {
      salida.push({ n: norm(m[0]), t: m[0], ini: m.index, fin: m.index + m[0].length, sep: texto.slice(ult, m.index), part: !!PARTICULAS[norm(m[0])] });
      ult = m.index + m[0].length;
    }
    return salida;
  }

  /* El alumnado matriculado, partido en nombre y apellidos, con un índice por palabra. Se hace una vez. */
  function indice(lista) {
    var ix = { entradas: [], porPalabra: {} }, vistos = {};
    (lista || []).forEach(function (p) {
      if (!p || !p.matriculado) return;
      var clave = (p.id || '') + '|' + norm(nombreDe(p));
      if (vistos[clave]) return;
      vistos[clave] = true;
      var texto = nombreDe(p), coma = texto.indexOf(',');
      if (coma === -1) return;
      var ape = palabras(texto.slice(0, coma)).filter(function (w) { return !w.part; }).map(function (w) { return w.n; });
      var nom = palabras(texto.slice(coma + 1)).filter(function (w) { return !w.part; }).map(function (w) { return w.n; });
      if (!ape.length || !nom.length) return;
      var e = { p: p, ape: ape, nom: nom, grupo: AulaFechas.claveGrupo(p.unidad || '') };
      ix.entradas.push(e);
      nom.forEach(function (w) { (ix.porPalabra[w] = ix.porPalabra[w] || []); if (ix.porPalabra[w].indexOf(e) === -1) ix.porPalabra[w].push(e); });
    });
    return ix;
  }

  function contar(lista) { var c = {}; lista.forEach(function (w) { c[w] = (c[w] || 0) + 1; }); return c; }

  /* Desde la palabra de pila `i`, la tirada de palabras que son del alumno `e`: { lo, hi, nom, ape } o null. */
  function tirada(pal, i, e) {
    var disp = contar(e.nom.concat(e.ape)), lo = i, hi = i, nom = 0, ape = 0, nomUsado = {};
    function toma(w) {
      if (!disp[w.n]) return false;
      disp[w.n]--;
      if (e.nom.indexOf(w.n) !== -1 && !nomUsado[w.n]) { nomUsado[w.n] = true; nom++; }
      else if (e.ape.indexOf(w.n) !== -1) ape++;
      return true;
    }
    if (!toma(pal[i])) return null;
    var ok = UNE;
    for (var j = i + 1; j < pal.length; j++) {
      if (!ok.test(pal[j].sep)) break;
      if (pal[j].part) {   /* «de la»: se salta si lo que viene detrás es del alumno */
        var jj = j;
        while (jj < pal.length && pal[jj].part && ok.test(pal[jj].sep)) jj++;
        if (jj < pal.length && ok.test(pal[jj].sep) && disp[pal[jj].n]) { j = jj - 1; continue; }
        break;
      }
      if (!toma(pal[j])) break;
      hi = j;
    }
    for (var k = i - 1; k >= 0; k--) {
      if (!ok.test(pal[k + 1].sep)) break;
      if (pal[k].part) {
        var kk = k;
        while (kk >= 0 && pal[kk].part && (kk === 0 || ok.test(pal[kk].sep))) kk--;
        if (kk >= 0 && disp[pal[kk].n] && ok.test(pal[kk + 1].sep)) { k = kk + 1; continue; }
        break;
      }
      if (!toma(pal[k])) break;
      lo = k;
    }
    var total = e.nom.length + e.ape.length;
    return { lo: lo, hi: hi, nom: nom, ape: ape, puntos: nom + ape, completa: nom === e.nom.length && ape === e.ape.length, total: total };
  }

  /* Los alumnos nombrados en el texto, en orden: [{ ini, fin, entradas: [e…], completa, puntos }].
     Dos o más `entradas` quiere decir que el texto encaja con varios alumnos por igual. */
  function mencionar(texto, ix) {
    var pal = palabras(texto), candidatos = [];
    for (var i = 0; i < pal.length; i++) {
      var posibles = ix.porPalabra[pal[i].n];
      if (!posibles) continue;
      posibles.forEach(function (e) {
        var t = tirada(pal, i, e);
        if (t && t.nom >= 1 && t.ape >= 1) candidatos.push({ e: e, lo: t.lo, hi: t.hi, puntos: t.puntos, completa: t.completa });
      });
    }
    candidatos.sort(function (a, b) { return b.puntos - a.puntos || (b.hi - b.lo) - (a.hi - a.lo) || a.lo - b.lo; });
    var salida = [], usado = [];
    candidatos.forEach(function (c) {
      if (usado.some(function (u) { return c.lo <= u.hi && c.hi >= u.lo; })) {
        /* Mismo sitio y los mismos puntos que uno ya cogido: es otro alumno posible. */
        var m = salida.filter(function (s) { return s.lo === c.lo && s.hi === c.hi && s.puntos === c.puntos; })[0];
        if (m && m.entradas.indexOf(c.e) === -1) m.entradas.push(c.e);
        return;
      }
      usado.push({ lo: c.lo, hi: c.hi });
      salida.push({ lo: c.lo, hi: c.hi, ini: pal[c.lo].ini, fin: pal[c.hi].fin, entradas: [c.e], completa: c.completa, puntos: c.puntos });
    });
    return salida.sort(function (a, b) { return a.ini - b.ini; });
  }

  /* ---------- parecidos ---------- */

  function distancia(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 2) return 9;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 1; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  function parecida(w, x) {
    if (w === x) return 1;
    if (w.length < 4 || x.length < 4) return 0;
    var d = distancia(w, x);
    return d <= 1 ? 0.8 : (d === 2 && w.length >= 7 ? 0.6 : 0);
  }

  /* Los alumnos que más se parecen a lo escrito en `texto` (hasta `max`), con preferencia por los del grupo escrito.
     [{ p, puntos }]. Hace falta que al menos dos palabras se parezcan a otras tantas del nombre. */
  function parecidos(texto, ix, claveGrupo, max) {
    var ws = palabras(texto).filter(function (w) { return !w.part && w.n.length >= 3; }).map(function (w) { return w.n; });
    if (ws.length < 2) return [];
    var res = [];
    ix.entradas.forEach(function (e) {
      var usadas = {}, puntos = 0, aciertos = 0;
      ws.forEach(function (w) {
        var mejor = 0, cual = '';
        e.nom.concat(e.ape).forEach(function (x) { if (usadas[x]) return; var v = parecida(w, x); if (v > mejor) { mejor = v; cual = x; } });
        if (mejor) { usadas[cual] = true; puntos += mejor; aciertos++; }
      });
      if (aciertos < 2) return;
      var tienePila = e.nom.some(function (x) { return usadas[x]; });
      if (!tienePila) return;
      if (claveGrupo && e.grupo === claveGrupo) puntos += 0.5;
      res.push({ p: e.p, puntos: puntos });
    });
    return res.sort(function (a, b) { return b.puntos - a.puntos; }).slice(0, max || 3);
  }

  return { indice: indice, palabras: palabras, mencionar: mencionar, parecidos: parecidos, nombreDe: nombreDe, UNE: UNE };
})();
window.AulaNombres = AulaNombres;
