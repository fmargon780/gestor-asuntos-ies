/* ============================================================
   aula-aviso-leer.js — lee un texto sobre el aula de convivencia (el aviso de la intranet o el correo de
   Jefatura) y saca una fila por alumno (21-dic-2026, fila 1036, docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md;
   antes, fila 724, solo leía una forma fija).

   Piezas puras, sin pantalla (las usan js/aula-aviso-pantalla.js, la fila 1037 y la prueba):
   - leer(texto, { lista, ajustes, referencia }) → { filas, esperados, encontrados, referencia, frases }
     No aprende ninguna redacción: busca al alumnado que ya conoce (js/aula-aviso-nombres.js) y lee los
     datos de su frase (js/aula-aviso-fechas.js). Lo que no se entiende queda en la fila como aviso;
     nunca se inventa un dato.
   ============================================================ */
var AulaAviso = (function () {

  var F = AulaFechas, N = AulaNombres;
  var NUMEROS = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };
  /* Palabras con mayúscula que no son nombres de nadie. */
  var NO_NOMBRES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
    'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo', 'aula', 'convivencia', 'jefatura', 'estudios', 'bach', 'bachillerato',
    'instituto', 'centro', 'alumnado', 'buenas', 'buenos', 'saludos', 'gracias', 'estimados', 'hola', 'direccion', 'secretaria', 'departamento'];

  function norm(t) { return U.normalizar(t); }
  function hoy() { return U.hoyIso(); }

  /* ---------- las frases del texto ---------- */

  /* [{ ini, fin, t }]: por saltos de línea y por punto o punto y coma seguidos de una mayúscula. Sin cambiar las posiciones. */
  function frases(texto) {
    var prot = texto.replace(/\b(Bach|Bto|Sr|Sra|Dña|Dr|Dra|Avda)\./g, function (m) { return m.slice(0, -1) + ' '; });
    var corte = /\n+|[.;!?]+(?=\s+[A-ZÁÉÍÓÚÑ¿¡])|:(?=[ \t]*\n)/g, salida = [], ini = 0, m;
    function poner(a, b) {
      var t = texto.slice(a, b), izq = t.length - t.replace(/^\s+/, '').length, der = t.length - t.replace(/\s+$/, '').length;
      if (a + izq < b - der) salida.push({ ini: a + izq, fin: b - der, t: texto.slice(a + izq, b - der) });
    }
    while ((m = corte.exec(prot))) { poner(ini, m.index + (/^\n/.test(m[0]) ? 0 : m[0].length)); ini = m.index + m[0].length; if (m[0].length === 0) corte.lastIndex++; }
    poner(ini, texto.length);
    return salida;
  }

  function referenciaDe(texto, dada) {
    if (dada) return dada;
    var m = /enviado\s+el\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i.exec(texto);
    if (m && F.deIso(m[3] + '-' + m[2] + '-' + m[1]).getDate() === +m[1]) return m[3] + '-' + (m[2].length < 2 ? '0' : '') + m[2] + '-' + (m[1].length < 2 ? '0' : '') + m[1];
    return hoy();
  }

  /* Cuántos alumnos dice el texto que son («tres alumnos», «3 alumnos»); 0 si no lo dice. */
  function esperadosDe(texto) {
    var m = new RegExp('(?:^|[^\\d])(\\d{1,2}|' + Object.keys(NUMEROS).join('|') + ')\\s+(?:alumn[oa]s?|estudiantes)\\b', 'i').exec(norm(texto));
    if (!m) return 0;
    return /^\d/.test(m[1]) ? +m[1] : NUMEROS[m[1]];
  }

  /* ---------- lo que dice un trozo de texto ---------- */

  /* { grupo, diasEscritos, fechas } de un trozo; nada se inventa. */
  function datosDe(trozo, cx) {
    var grupo = F.grupoDe(trozo);
    var sin = grupo ? trozo.replace(grupo, ' ') : trozo;
    var fechas = F.fechasDe(sin, cx.referencia, cx.ajustes, 0);
    if (fechas && fechas.sinMes && cx.mes) fechas = F.fechasDe(sin, cx.referencia, cx.ajustes, cx.mes);
    if (fechas && !fechas.desde) fechas = null;
    return { grupo: grupo, diasEscritos: F.diasEscritos(sin), fechas: fechas };
  }

  function sinNada(d) { return !d.grupo && !d.diasEscritos && !d.fechas; }
  /* El grupo nunca se hereda: es de cada alumno. Los días y las fechas dichos una vez, sí. */
  function completar(d, otro) {
    if (!d.diasEscritos && otro.diasEscritos) d.diasEscritos = otro.diasEscritos;
    if (!d.fechas && otro.fechas) d.fechas = otro.fechas;
    return d;
  }

  /* Dos o más palabras seguidas con mayúscula que no son del alumnado ya reconocido: lo que parece el nombre de alguien. */
  function racha(texto, desde, hasta, mencionados) {
    var pal = N.palabras(texto), mejor = null, actual = [];
    function cierra() { if (actual.length >= 2 && !mejor) mejor = { ini: actual[0].ini, fin: actual[actual.length - 1].fin }; actual = []; }
    pal.forEach(function (w) {
      var dentro = w.ini >= desde && w.fin <= hasta;
      var capital = dentro && /^[A-ZÁÉÍÓÚÑ][a-záéíóúñü]+$/.test(w.t) && NO_NOMBRES.indexOf(w.n) === -1 && !w.part &&
        !mencionados.some(function (m) { return w.ini >= m.ini && w.fin <= m.fin; });
      if (capital && actual.length && !N.UNE.test(w.sep)) cierra();
      if (capital) actual.push(w); else cierra();
    });
    cierra();
    return mejor;
  }

  /* «Enviado el …», «De: …», «El vie, 18 dic … escribió:»: líneas de cabecera de un correo; no hablan de ningún alumno ni dan fechas. */
  function esCabecera(t) {
    var x = norm(t);
    return /^(enviado\b|(?:de|para|cc|cco|asunto|fecha|remitente|reenviado)\s*:)/.test(x) || /(escribio|wrote)\s*:?$/.test(x) || x.indexOf('@') !== -1;
  }

  function compacta(t, tope) { t = String(t).replace(/\s+/g, ' ').trim(); return t.length > tope ? t.slice(0, tope - 1) + '…' : t; }

  /* ---------- una fila ---------- */

  /* Pone las fechas de una fila (o las cambia) y recalcula sus avisos de fechas. `fechas`: lo que da AulaFechas.fechasDe. */
  function ponerFechas(f, fechas, cx) {
    f.avisos = f.avisos.filter(function (a) { return ['semana', 'dias', 'sueltos'].indexOf(a.tipo) === -1; });
    f.fechas = fechas || null;
    f.desde = f.hasta = f.dowDesde = f.dowHasta = ''; f.seguidos = true; f.fechasDias = 0;
    if (fechas) {
      f.desde = fechas.desde; f.hasta = fechas.hasta; f.seguidos = fechas.seguidos; f.dowDesde = fechas.dowDesde; f.dowHasta = fechas.dowHasta; f.fechasDias = fechas.dias;
    }
    f.dias = f.diasEscritos || f.fechasDias || '';
    if (f.desde) {
      f.avisos = f.avisos.concat(F.revisar({ desde: f.desde, hasta: f.hasta, dias: f.fechasDias, diasEscritos: f.diasEscritos, dowDesde: f.dowDesde, dowHasta: f.dowHasta, seguidos: f.seguidos }, cx.ajustes));
    }
  }

  function filaDe(cx, datos, base) {
    var f = {
      persona: null, candidatas: [], mencion: base.mencion || null, texto: base.texto, frase: compacta(base.frase, 240),
      grupo: datos.grupo || '', desde: '', hasta: '', dias: '', diasEscritos: datos.diasEscritos || 0, seguidos: true,
      dowDesde: '', dowHasta: '', avisos: base.avisos || [], marcada: false, ya: false, listo: false, cercano: null, hecha: ''
    };
    ponerFechas(f, datos.fechas, cx);
    return f;
  }

  function sinGrupoDe(f) { return F.claveGrupo(f.grupo || ''); }

  /* Decide qué alumno es el de una mención (ver js/aula-aviso-nombres.js). Pone `persona` o `candidatas` y su aviso. */
  function decidir(cx, f, m, textoMencion) {
    var escrito = sinGrupoDe(f), entradas = m.entradas;
    if (entradas.length === 1) {
      var e = entradas[0];
      if (m.completa || (escrito && escrito === e.grupo)) { f.persona = e.p; return; }
      f.candidatas = [e.p].concat(N.parecidos(textoMencion + ' ' + (f.grupo || ''), cx.indice, escrito, 3).map(function (x) { return x.p; }).filter(function (p) { return p !== e.p; }));
      f.avisos.push({ tipo: 'alumno', texto: 'Solo he leído «' + textoMencion + '». ¿Es ' + N.nombreDe(e.p) + (e.p.unidad ? ' · ' + e.p.unidad : '') + '?',
        opciones: [{ texto: 'Es él', elegir: 0 }] });
      return;
    }
    var delGrupo = escrito ? entradas.filter(function (e2) { return e2.grupo === escrito; }) : [];
    if (delGrupo.length === 1) { f.persona = delGrupo[0].p; return; }
    f.candidatas = entradas.map(function (e3) { return e3.p; });
    f.avisos.push({ tipo: 'alumno', texto: 'Hay varios alumnos que encajan con «' + textoMencion + '»: elige cuál es.',
      opciones: f.candidatas.map(function (p, k) { return { texto: N.nombreDe(p) + (p.unidad ? ' · ' + p.unidad : ''), elegir: k }; }) });
  }

  /* ---------- leer ---------- */

  function leer(texto, opciones) {
    texto = String(texto || '');
    opciones = opciones || {};
    var cx = { ajustes: opciones.ajustes || {}, referencia: referenciaDe(texto, opciones.referencia), indice: opciones.indice || N.indice(opciones.lista || []), mes: 0 };
    var mm = new RegExp('(?:^|[^\\d/])\\d{1,2}\\s+(?:de\\s+)?(' + F.MESES.join('|') + ')\\b').exec(norm(texto));
    if (mm) cx.mes = F.MESES.indexOf(mm[1]) + 1;
    var menciones = N.mencionar(texto, cx.indice);
    var fr = frases(texto);
    var comun = { grupo: '', diasEscritos: 0, fechas: null };
    var filas = [], pendientes = [];

    fr.forEach(function (s) {
      var dentro = menciones.filter(function (m) { return m.ini >= s.ini && m.fin <= s.fin; });
      var propios = datosDe(s.t, cx);
      if (!dentro.length && esCabecera(s.t)) return;
      if (!dentro.length) {
        var r = racha(texto, s.ini, s.fin, []);
        var pareceAlumno = !!propios.grupo || (!!propios.fechas && !!r);
        if (pareceAlumno) pendientes.push({ s: s, datos: propios, racha: r, orden: s.ini });
        else completar(comun, { grupo: '', diasEscritos: propios.diasEscritos, fechas: propios.fechas });
        return;
      }
      var regiones = dentro.map(function (m, i) { return texto.slice(m.ini, i + 1 < dentro.length ? dentro[i + 1].ini : s.fin); });
      var datos = regiones.map(function (t) { return datosDe(t, cx); });
      for (var i = datos.length - 2; i >= 0; i--) completar(datos[i], datos[i + 1]);   /* una fecha dicha al final vale para todos */
      var previo = datosDe(texto.slice(s.ini, dentro[0].ini), cx);
      dentro.forEach(function (m, k) {
        var d = completar(datos[k], previo);
        var etiqueta = texto.slice(m.ini, m.fin);
        var f = filaDe(cx, d, { mencion: { ini: m.ini, fin: m.fin }, texto: etiqueta, frase: dentro.length > 1 ? regiones[k] : s.t });
        f.orden = m.ini; f.cuantos = dentro.length; f.sinDatos = sinNada(datos[k]); f._m = m; f._etiqueta = etiqueta;
        filas.push(f);
      });
      /* Lo que queda de la frase y parece el nombre de otro alumno. */
      var resto = racha(texto, s.ini, s.fin, dentro);
      if (resto && (propios.grupo || propios.fechas)) {
        var sig = dentro.filter(function (m) { return m.ini > resto.fin; })[0];
        var dr = datosDe(texto.slice(resto.ini, sig ? sig.ini : s.fin), cx);
        completar(dr, { diasEscritos: propios.diasEscritos, fechas: propios.fechas });
        pendientes.push({ s: s, datos: dr, racha: resto, orden: resto.ini });
      }
    });

    /* Una fecha dicha al final de la línea vale para los alumnos nombrados antes en esa misma línea. */
    filas.sort(function (x, y) { return x.orden - y.orden; });
    for (var q = filas.length - 2; q >= 0; q--) {
      var a1 = filas[q], b1 = filas[q + 1];
      if (a1.mencion && b1.mencion && !a1.desde && b1.desde && texto.slice(a1.mencion.ini, b1.mencion.ini).indexOf('\n') === -1) {
        if (!a1.diasEscritos && b1.diasEscritos) a1.diasEscritos = b1.diasEscritos;
        ponerFechas(a1, b1.fechas, cx);
      }
    }

    /* Lo que vale para todos y se dijo una sola vez. */
    filas.forEach(function (f) {
      if (!f.desde && comun.fechas) { if (!f.diasEscritos && comun.diasEscritos) f.diasEscritos = comun.diasEscritos; ponerFechas(f, comun.fechas, cx); }
      else if (!f.diasEscritos && comun.diasEscritos) { f.diasEscritos = comun.diasEscritos; if (!f.dias) f.dias = comun.diasEscritos; }
    });

    /* Quién es cada uno. */
    filas.forEach(function (f) {
      decidir(cx, f, f._m, f._etiqueta);
      delete f._m; delete f._etiqueta;
    });

    /* Un alumno nombrado dos veces es una sola fila: la que lleva datos. */
    var vistos = {}, unicas = [];
    filas.forEach(function (f) {
      var k = f.persona ? (f.persona.id || '') + '|' + N.nombreDe(f.persona) : '';
      if (k && vistos[k]) {
        var otra = vistos[k];
        if (!otra.desde && f.desde) { unicas[unicas.indexOf(otra)] = f; vistos[k] = f; }
        return;
      }
      if (k) vistos[k] = f;
      unicas.push(f);
    });
    filas = unicas;

    /* Las frases que parecen hablar de alguien al que no se reconoce. */
    pendientes.forEach(function (p) {
      var ya = filas.some(function (f) { return f.mencion && p.racha && f.mencion.ini >= p.s.ini && f.mencion.fin <= p.s.fin && f.mencion.ini === p.racha.ini; });
      if (ya) return;
      var d = completar(p.datos, comun);
      var nombre = p.racha ? texto.slice(p.racha.ini, p.racha.fin) : compacta(p.s.t, 60);
      var f = filaDe(cx, d, { mencion: p.racha ? { ini: p.racha.ini, fin: p.racha.fin, dudoso: true } : null, texto: nombre, frase: p.s.t });
      var esc = sinGrupoDe(f);
      var par = N.parecidos(p.s.t, cx.indice, esc, 3);
      f.candidatas = par.map(function (x) { return x.p; });
      var otros = filas.map(function (x) { return x.persona; });
      f.candidatas = f.candidatas.filter(function (c) { return otros.indexOf(c) === -1; });
      f.avisos.unshift({ tipo: 'alumno', texto: 'Aquí puede faltar un alumno.' + (f.candidatas.length ? ' ¿Es ' + N.nombreDe(f.candidatas[0]) + (f.candidatas[0].unidad ? ' · ' + f.candidatas[0].unidad : '') + '?' : ''),
        opciones: f.candidatas.length ? [{ texto: 'Es él', elegir: 0 }] : [] });
      f.orden = p.orden;
      filas.push(f);
    });

    filas.sort(function (a, b) { return a.orden - b.orden; });
    var esperados = esperadosDe(texto);
    return { filas: filas, esperados: esperados, referencia: cx.referencia, frases: fr.length };
  }

  return {
    leer: leer, frases: frases, esperadosDe: esperadosDe,
    revisar: F.revisar, lectivosEntre: F.lectivosEntre, claveGrupo: F.claveGrupo, enLetra: F.enLetra, MESES: F.MESES
  };
})();
window.AulaAviso = AulaAviso;
