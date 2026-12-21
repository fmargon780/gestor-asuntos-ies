/* ============================================================
   aula-aviso-fechas.js — fechas, días y grupo de un texto del aula de convivencia
   (21-dic-2026, fila 1036, docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md).

   Piezas puras, sin pantalla. No esperan una forma fija: buscan en la frase de un alumno los números
   que son días («21 y 22 de diciembre», «del 30 de noviembre al 2 de diciembre», «21/12», «lunes 21»),
   cuántos días lectivos dice («2 días lectivos», «dos días») y el grupo («1º ESO F», «1ºF», «2 B»).
   Nunca se inventa un dato: lo que no se encuentra se devuelve vacío y la pantalla lo pide.
   ============================================================ */
var AulaFechas = (function () {

  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MES_CORTO = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, sept: 9, set: 9, oct: 10, nov: 11, dic: 12 };
  var SEMANA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  var SEMANA_BONITA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DOW = '(?:domingo|lunes|martes|miercoles|jueves|viernes|sabado)';
  var MES = '(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|sept|ene|feb|mar|abr|jun|jul|ago|sep|set|oct|nov|dic)';
  var NUMEROS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };

  function norm(t) { return U.normalizar(t); }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function aIso(a, m, d) { return a + '-' + dos(m) + '-' + dos(d); }
  function deIso(i) { var p = String(i || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return aIso(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
  function existe(a, m, d) { var f = new Date(a, m - 1, d); return f.getFullYear() === a && f.getMonth() === m - 1 && f.getDate() === d; }
  function numeroDeMes(t) { var s = String(t || '').replace(/\./g, ''); var i = MESES.indexOf(s); if (i !== -1) return i + 1; return s === 'setiembre' ? 9 : (MES_CORTO[s] || 0); }

  /* «martes 3 de noviembre». */
  function enLetra(isoFecha) {
    var d = deIso(isoFecha);
    return SEMANA_BONITA[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  }

  /* ---------- días lectivos ---------- */

  function esLectivo(s, ajustes) {
    var d = deIso(s);
    if (d.getDay() === 0 || d.getDay() === 6) return false;
    return ((ajustes && ajustes.festivos) || []).indexOf(s) === -1 && ((ajustes && ajustes.noLectivos) || []).indexOf(s) === -1;
  }

  /* Días lectivos de `a` a `b` (AAAA-MM-DD), ambos incluidos: sin sábados ni domingos ni festivos ni días no lectivos. */
  function lectivosEntre(a, b, ajustes) {
    var d = deIso(a), fin = deIso(b), n = 0;
    for (var i = 0; d <= fin && i < 400; i++) {
      if (esLectivo(iso(d), ajustes)) n++;
      d.setDate(d.getDate() + 1);
    }
    return n;
  }

  /* ¿Hay algún día lectivo entre `a` y `b`, sin contar ninguno de los dos? */
  function hayLectivoEntre(a, b, ajustes) {
    var d = deIso(a); d.setDate(d.getDate() + 1);
    var fin = deIso(b);
    for (var i = 0; d < fin && i < 400; i++) {
      if (esLectivo(iso(d), ajustes)) return true;
      d.setDate(d.getDate() + 1);
    }
    return false;
  }

  /* ---------- grupo ---------- */

  /* El grupo del texto y el del alumno son el mismo: «1º ESO B», «1ºB», «1 B», «1ESOB» y «1º B» → 1b; «1º Bach A» → 1bacha. */
  function claveGrupo(g) {
    var t = norm(g).replace(/[.\-º°ª]/g, ' ');
    var curso = (/\d/.exec(t) || [''])[0];
    var bach = /bach|bto/.test(t) ? 'bach' : '';
    var resto = t.replace(/bachillerato|bach|bto/g, ' ').replace(/e\s?s\s?o/g, ' ').replace(/\d/g, ' ').replace(/\bde\b/g, ' ').trim();
    var letra = (/(?:^|\s)([a-z])$/.exec(resto) || ['', ''])[1];
    return curso + bach + letra;
  }

  /* El grupo que se nombra en un trozo de texto escrito de verdad («1º ESO F», «1ºF», «2 B», «1º Bach. A»). '' si no hay. */
  function grupoDe(texto) {
    var m = /(?:^|[^\d/.,:])([1-4])\s*[º°ª]?\s*(?:de\s+)?(?:E\.?\s?S\.?\s?O\.?|ESO|Bach(?:illerato)?\.?|Bto\.?)?\s*[-–.]?\s*([A-K])(?![A-Za-zÁ-ÿ0-9])/.exec(String(texto || ''));
    return m ? m[0].replace(/^[^\d]/, '').replace(/\s+/g, ' ').trim() : '';
  }

  /* ---------- días que dice el texto ---------- */

  /* «2 días lectivos», «dos días», «un día»: el número, o 0. */
  function diasEscritos(texto) {
    var m = new RegExp('(?:^|[^\\d/])(\\d{1,2}|' + Object.keys(NUMEROS).join('|') + ')\\s+d[ií]as?\\b', 'i').exec(norm(texto));
    if (!m) return 0;
    var n = /^\d/.test(m[1]) ? +m[1] : NUMEROS[m[1]];
    return n > 0 && n < 60 ? n : 0;
  }

  /* ---------- fechas ---------- */

  var ITEM = new RegExp(
    '(?<![\\d/])(?:(' + DOW + ')\\s+)?(?:' +
      '(0?[1-9]|[12]\\d|3[01])[/-](0?[1-9]|1[0-2])(?:[/-](\\d{4}|\\d{2}))?(?![\\d/])' +
    '|' +
      '(0?[1-9]|[12]\\d|3[01])(?![\\d/:a-z])(?!\\s*(?:[º°ª]|dias?\\b|alumn|horas?\\b|h\\b|eso\\b|bach|bto))' +
      '(?:\\s*(?:de\\s+)?(' + MES + ')\\b\\.?)?' +
    ')', 'g');

  /* Los números del texto que son días, en orden: [{ pos, fin, d, m, y, dow }] (mes y año pueden faltar). */
  function itemsDe(t) {
    var salida = [], m;
    ITEM.lastIndex = 0;
    while ((m = ITEM.exec(t))) {
      if (m[2]) salida.push({ pos: m.index, fin: ITEM.lastIndex, d: +m[2], m: +m[3], y: m[4] ? (m[4].length === 2 ? 2000 + +m[4] : +m[4]) : 0, dow: m[1] || '' });
      else if (m[5]) salida.push({ pos: m.index, fin: ITEM.lastIndex, d: +m[5], m: m[6] ? numeroDeMes(m[6]) : 0, y: 0, dow: m[1] || '' });
      if (ITEM.lastIndex === m.index) ITEM.lastIndex++;
    }
    return salida;
  }

  function conexion(c) {
    c = c.replace(/\s+/g, ' ').trim();
    if (/^(al|a|hasta|hasta el|hasta el dia|-|–|—)$/.test(c)) return 'rango';
    if (c.length <= 14 && /^[,;]?\s*(?:y\s+|e\s+)?(?:el\s+|los\s+|dia\s+|dias\s+)?(?:y\s+)?(?:el\s+)?(?:dia\s+)?$/.test(c + ' ')) return 'lista';
    return '';
  }

  /* El año de un día y mes sin año: el que deja la fecha más cerca de `referencia` (AAAA-MM-DD). */
  function anioMasCercano(d, m, referencia) {
    var ref = deIso(referencia), mejor = 0, dist = Infinity;
    for (var a = ref.getFullYear() - 1; a <= ref.getFullYear() + 1; a++) {
      if (!existe(a, m, d)) continue;
      var x = Math.abs(new Date(a, m - 1, d) - ref);
      if (x < dist) { dist = x; mejor = a; }
    }
    return mejor;
  }

  /* Las fechas de un trozo de texto: { desde, hasta, dias, seguidos, dowDesde, dowHasta, sinMes } o null si no hay ninguna.
     `referencia`: el día en que se escribió el texto (de ahí el año). `mesPorDefecto`: 1-12, para «el 21 y 22» sin mes. */
  function fechasDe(texto, referencia, ajustes, mesPorDefecto) {
    var t = norm(texto);
    var items = itemsDe(t);
    if (!items.length) return null;
    /* Cadenas de números unidos por «y», comas o «al»; vale la primera que tenga algún mes escrito (si no, la primera). */
    var cadenas = [], actual = [items[0]], enl = [], todosEnlaces = [];
    for (var i = 1; i < items.length; i++) {
      var c = conexion(t.slice(items[i - 1].fin, items[i].pos));
      if (c) { actual.push(items[i]); enl.push(c); }
      else { cadenas.push(actual); todosEnlaces.push(enl); actual = [items[i]]; enl = []; }
    }
    cadenas.push(actual); todosEnlaces.push(enl);
    var elegida = 0;
    for (var z = 0; z < cadenas.length; z++) if (cadenas[z].some(function (x) { return x.m; })) { elegida = z; break; }
    var cadena = cadenas[elegida], enlaces = todosEnlaces[elegida];
    /* El mes que falta es el del siguiente que lo tenga; el último, el del anterior. */
    for (var k = cadena.length - 2; k >= 0; k--) if (!cadena[k].m && cadena[k + 1].m && !cadena[k].y) cadena[k].m = cadena[k + 1].m;
    for (var j = 1; j < cadena.length; j++) if (!cadena[j].m && cadena[j - 1].m) cadena[j].m = cadena[j - 1].m;
    var sinMes = false;
    cadena.forEach(function (x) { if (!x.m && mesPorDefecto) x.m = mesPorDefecto; if (!x.m) sinMes = true; });
    if (sinMes) return { desde: '', hasta: '', dias: 0, seguidos: true, dowDesde: '', dowHasta: '', sinMes: true };
    var fechas = [];
    for (var q = 0; q < cadena.length; q++) {
      var x = cadena[q];
      var a = x.y || anioMasCercano(x.d, x.m, referencia);
      if (!a || !existe(a, x.m, x.d)) return { desde: '', hasta: '', dias: 0, seguidos: true, dowDesde: '', dowHasta: '', sinMes: false, invalida: true };
      fechas.push(aIso(a, x.m, x.d));
    }
    var seguidos = true, dias = 0;
    for (var r = 0; r < fechas.length; r++) {
      if (r > 0 && enlaces[r - 1] === 'rango') { dias += lectivosEntre(fechas[r - 1], fechas[r], ajustes) - (esLectivo(fechas[r - 1], ajustes) ? 1 : 0); continue; }
      dias += 1;
      if (r > 0 && hayLectivoEntre(fechas[r - 1], fechas[r], ajustes)) seguidos = false;
    }
    return { desde: fechas[0], hasta: fechas[fechas.length - 1], dias: dias, seguidos: seguidos,
             dowDesde: cadena[0].dow, dowHasta: cadena[cadena.length - 1].dow, sinMes: false, hayLista: enlaces.indexOf('lista') !== -1 };
  }

  /* El día más cercano a `fechaIso` (± 3 días) que cae en ese día de la semana. */
  function conDiaDeSemana(fechaIso, dow) {
    var objetivo = SEMANA.indexOf(dow), d = deIso(fechaIso);
    for (var k = 0; k <= 3; k++) {
      for (var s = -1; s <= 1; s += 2) {
        var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + s * k);
        if (x.getDay() === objetivo) return iso(x);
      }
    }
    return '';
  }

  /* Los avisos de fechas de una fila ({ desde, hasta, dias, dowDesde, dowHasta, diasEscritos }): [{ tipo, texto, opciones }]. */
  function revisar(f, ajustes) {
    var avisos = [];
    if (!f.desde || !f.hasta) return avisos;
    var malo = [];
    [['desde', 'dowDesde'], ['hasta', 'dowHasta']].forEach(function (par) {
      var dow = f[par[1]];
      if (dow && SEMANA[deIso(f[par[0]]).getDay()] !== dow) malo.push(par[0]);
    });
    malo.forEach(function (cual) {
      var dowEscrito = f[cual === 'desde' ? 'dowDesde' : 'dowHasta'];
      var tal = conDiaDeSemana(f[cual], dowEscrito);
      var escrito = SEMANA_BONITA[SEMANA.indexOf(dowEscrito)];
      var opciones = [f[cual], tal].filter(Boolean).map(function (x) {
        var desde = cual === 'desde' ? x : f.desde, hasta = cual === 'hasta' ? x : f.hasta;
        var n = hasta >= desde ? lectivosEntre(desde, hasta, ajustes) : 0;
        return { texto: enLetra(x) + ' (' + n + (n === 1 ? ' día lectivo' : ' días lectivos') + ')', desde: desde, hasta: hasta, dias: n };
      });
      avisos.push({ tipo: 'semana', texto: 'El texto dice «' + escrito + ' ' + deIso(f[cual]).getDate() + '», pero el ' + deIso(f[cual]).getDate() + ' de ' +
        MESES[deIso(f[cual]).getMonth()] + ' es ' + SEMANA_BONITA[deIso(f[cual]).getDay()] + '. ¿Cuál vale?', opciones: opciones });
    });
    var cuenta = f.dias;
    if (!malo.length && f.diasEscritos && cuenta !== f.diasEscritos) {
      avisos.push({ tipo: 'dias', texto: 'Las fechas no cuadran: el texto dice ' + f.diasEscritos + (f.diasEscritos === 1 ? ' día' : ' días') + ', pero del ' + enLetra(f.desde) + ' al ' + enLetra(f.hasta) +
        ' hay ' + cuenta + (cuenta === 1 ? ' día lectivo' : ' días lectivos') + '. ¿Cuál vale?',
        opciones: [{ texto: f.diasEscritos + (f.diasEscritos === 1 ? ' día' : ' días') + ', como dice el texto', desde: f.desde, hasta: f.hasta, dias: f.diasEscritos },
                   { texto: cuenta + (cuenta === 1 ? ' día lectivo' : ' días lectivos') + ', los de las fechas', desde: f.desde, hasta: f.hasta, dias: cuenta }] });
    }
    if (!f.seguidos) {
      avisos.push({ tipo: 'sueltos', texto: 'Los días no son seguidos. La nota solo dirá el primer día y cuántos son: complétala a mano.',
        opciones: [{ texto: 'Entendido', aceptar: 'sueltos' }] });
    }
    return avisos;
  }

  return { MESES: MESES, enLetra: enLetra, esLectivo: esLectivo, lectivosEntre: lectivosEntre, claveGrupo: claveGrupo, grupoDe: grupoDe,
           diasEscritos: diasEscritos, fechasDe: fechasDe, revisar: revisar, conDiaDeSemana: conDiaDeSemana, deIso: deIso, iso: iso };
})();
window.AulaFechas = AulaFechas;
