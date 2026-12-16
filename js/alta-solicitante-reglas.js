/* ============================================================
   alta-solicitante-reglas.js — las comprobaciones del alta de un solicitante (fila 868,
   docs/868-ALTA-SOLICITANTE-SEGURA.md). Solo cuentas: no toca ninguna pantalla.

   Las usa js/alta-solicitante-cuadro.js (la ventana) y js/solicitantes-curso-pasar.js (lo viejo).
   Los cursos académicos se guardan como en toda la app, `26-27` (U.cursoActual); al usuario se le
   enseñan con los años enteros, `2026-2027`.
   ============================================================ */
window.AltaSolicitante = (function () {
  var LETRAS = 'TRWAGMYFPDXBNJZSQVHLCKE';

  function limpiarDocumento(t) { return String(t || '').toUpperCase().replace(/[\s.\-]/g, ''); }

  /* 'vacio' | 'ok' | 'letra' (tiene forma de DNI/NIE y la letra no sale) | 'forma' (no parece ni DNI ni NIE). */
  function comprobarDocumento(texto) {
    var t = limpiarDocumento(texto);
    if (!t) return 'vacio';
    var m = t.match(/^(\d{7,8})([A-Z])$/) || t.match(/^([XYZ]\d{7})([A-Z])$/);
    if (!m) return 'forma';
    var cifras = m[1].replace(/^X/, '0').replace(/^Y/, '1').replace(/^Z/, '2');
    return LETRAS.charAt(parseInt(cifras, 10) % 23) === m[2] ? 'ok' : 'letra';
  }

  /* La fecha como la guarda el CSV (dd/mm/aaaa o aaaa-mm-dd) a aaaa-mm-dd; '' si no se entiende. */
  function aIso(t) {
    t = String(t || '').trim();
    var e = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/), i = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    var a, m, d;
    if (e) { d = +e[1]; m = +e[2]; a = +e[3]; } else if (i) { a = +i[1]; m = +i[2]; d = +i[3]; } else return '';
    function dos(n) { return String(n).padStart(2, '0'); }
    var iso = a + '-' + dos(m) + '-' + dos(d);
    var f = new Date(iso + 'T12:00:00');
    return isNaN(f.getTime()) || f.toISOString().slice(0, 10) !== iso ? '' : iso;
  }

  /* '26-27' -> 2026 (el año en que empieza); 0 si no es un curso. */
  function anoDeCurso(c) {
    var m = String(c || '').match(/^(\d{2})-(\d{2})$/);
    return m ? 2000 + parseInt(m[1], 10) : 0;
  }
  function cursoDeAno(a) {
    return String(a % 100).padStart(2, '0') + '-' + String((a + 1) % 100).padStart(2, '0');
  }
  function textoDeCurso(c) { var a = anoDeCurso(c); return a ? a + '-' + (a + 1) : String(c || ''); }

  /* Las dos plazas posibles: el curso de hoy y el siguiente (el texto dice solo el año académico, nunca el procedimiento de admisión, fila 995); y `anteriores`, los diez cursos anteriores (fila 994).
     `marcada`: de septiembre a febrero el de hoy; de marzo a agosto, ninguna. */
  function plazas(hoyIso) {
    var iso = hoyIso || U.hoyIso();
    var actual = U.cursoDeFecha(iso), siguiente = cursoDeAno(anoDeCurso(actual) + 1);
    var mes = parseInt(String(iso).split('-')[1], 10);
    var anteriores = [];
    for (var k = 1; k <= 10; k++) { var cv = cursoDeAno(anoDeCurso(actual) - k); anteriores.push({ valor: cv, texto: textoDeCurso(cv) }); }
    return {
      anteriores: anteriores,
      opciones: [{ valor: actual, texto: textoDeCurso(actual) + ' (este curso)' },
                 { valor: siguiente, texto: textoDeCurso(siguiente) + ' (curso siguiente)' }],
      marcada: (mes >= 9 || mes <= 2) ? actual : ''
    };
  }

  /* Lo que toca por edad: nacido en N, en un curso que empieza en Y, 1º de E.S.O. = Y-12 … 2º de Bachillerato = Y-17.
     { texto, ensenanza ('ESO'|'BACH'|''), numero } o null si falta algún dato. */
  function cursoPorEdad(fechaIso, curso) {
    var nac = parseInt(String(fechaIso || '').slice(0, 4), 10), y = anoDeCurso(curso);
    if (!nac || !y) return null;
    var d = y - nac, nombres = { 12: ['ESO', 1], 13: ['ESO', 2], 14: ['ESO', 3], 15: ['ESO', 4], 16: ['BACH', 1], 17: ['BACH', 2] };
    var base = 'Nacido en ' + nac + ': en ' + textoDeCurso(curso) + ' ';
    if (d < 12) return { texto: base + 'aún le toca Primaria.', ensenanza: '', numero: 0 };
    if (d > 17) return { texto: base + 'por edad ya habría terminado 2º de Bachillerato.', ensenanza: '', numero: 0 };
    var n = nombres[d];
    return { texto: base + 'le toca ' + n[1] + 'º de ' + (n[0] === 'ESO' ? 'E.S.O.' : 'Bachillerato.'), ensenanza: n[0], numero: n[1] };
  }

  /* Del nombre de un curso de Séneca («2º de E.S.O.», «1º de Bachillerato de Ciencias»): enseñanza y número. */
  function partirCurso(texto) {
    var t = U.normalizar(texto), n = t.match(/(\d)\s*º?/);
    var ens = /bachiller/.test(t) ? 'BACH' : (/e\.?s\.?o/.test(t) ? 'ESO' : '');
    return { ensenanza: ens, numero: n ? parseInt(n[1], 10) : 0 };
  }

  var DE_FABRICA = ['1º de E.S.O.', '2º de E.S.O.', '3º de E.S.O.', '4º de E.S.O.', '1º de Bachillerato', '2º de Bachillerato'];

  /* Los cursos del alumnado matriculado, escritos como en Séneca y ordenados; los de fábrica si no hay ninguno. */
  function listaDeCursos(alumnado) {
    var vistos = {}, lista = [];
    (alumnado || []).forEach(function (p) {
      var c = String(p.matriculado && p.curso || '').trim();
      if (c && !vistos[c]) { vistos[c] = true; lista.push(c); }
    });
    if (!lista.length) return DE_FABRICA.slice();
    var orden = { ESO: 0, BACH: 1, '': 2 };
    return lista.sort(function (a, b) {
      var x = partirCurso(a), y = partirCurso(b);
      return orden[x.ensenanza] - orden[y.ensenanza] || x.numero - y.numero || (a < b ? -1 : 1);
    });
  }

  /* ¿El curso solicitado es el que toca por edad? (solo número y enseñanza, sin la modalidad) */
  function coincideConLaEdad(cursoSolicitado, porEdad) {
    if (!porEdad || !porEdad.ensenanza) return false;
    var p = partirCurso(cursoSolicitado);
    return p.ensenanza === porEdad.ensenanza && p.numero === porEdad.numero;
  }

  /* El otro (matriculado, antiguo o solicitante) que ya tiene ese Nº de identificación escolar o ese documento.
     `propio`: el nombre de quien se está cambiando, que no cuenta. { persona, por: 'id'|'documento' } o null. */
  function buscarRepetido(lista, id, documento, propio) {
    var i = String(id || '').trim(), d = limpiarDocumento(documento), yo = U.normalizar(propio || '');
    for (var k = 0; k < (lista || []).length; k++) {
      var p = lista[k];
      if (yo && U.normalizar(p.nombre) === yo) continue;
      if (i && String(p.id || '').trim() === i) return { persona: p, por: 'id' };
      var pd = limpiarDocumento((window.Dni && Dni.de ? Dni.de(p) : '') || p.documento || (p.campos && p.campos['Documento de identidad']) || '');
      if (d && pd && pd === d) return { persona: p, por: 'documento' };
    }
    return null;
  }

  function dePersona(p) {
    return p.matriculado ? (p.curso || 'matriculado') : (p.solicitante ? 'solicitante' : (p.cursoUltima || 'alumnado de años anteriores'));
  }

  return { comprobarDocumento: comprobarDocumento, aIso: aIso, anoDeCurso: anoDeCurso, cursoDeAno: cursoDeAno,
           textoDeCurso: textoDeCurso, plazas: plazas, cursoPorEdad: cursoPorEdad, partirCurso: partirCurso,
           listaDeCursos: listaDeCursos, coincideConLaEdad: coincideConLaEdad, buscarRepetido: buscarRepetido,
           dePersona: dePersona };
})();
