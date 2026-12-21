/* ============================================================
   aula-aviso-filas.js — las filas de «Crear varios desde una lista» del aula de convivencia
   (21-dic-2026, fila 1036, docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md): qué asuntos de este tipo hay ya
   (abiertos y cerrados), la revisión de cada fila contra ellos y cómo se pinta una fila y el texto con los
   nombres señalados. Lo usa js/aula-aviso-pantalla.js.
   ============================================================ */
var AulaAvisoFilas = (function () {

  var F = AulaFechas;
  var CERCA = 14;   /* días: otro asunto del mismo alumno con el primer día a esta distancia o menos avisa */

  function n(t) { return U.normalizar(String(t === undefined || t === null ? '' : t)); }
  function e(t) { return U.escapar(String(t === undefined || t === null ? '' : t)); }
  function dias(a, b) { return Math.abs(Math.round((F.deIso(a) - F.deIso(b)) / 86400000)); }

  /* ---------- lo que ya existe ---------- */

  function nombresDelTipo(tipo) { return [tipo.tipo, tipo.nombreCorto].concat(tipo.alias || []).filter(Boolean).map(n); }
  function codigoDe(texto) { return BaseFilas.codigoDe('ALUMNADO', texto); }
  function codigoDePersona(p) { return codigoDe(App.textoTercero(p)); }

  /* Los abiertos, de lo que hay en memoria: siempre al día, sin leer nada. { codigo: [{ primer, abierto, nombre }] } */
  function abiertosDe(tipo, claveDato) {
    var salida = {}, nombres = nombresDelTipo(tipo), reg = (App.E.registro && App.E.registro.asuntos) || {};
    (App.E.listaAbiertos || []).forEach(function (a) {
      var f = a.ficha || reg[a.nombre] || {};
      if (nombres.indexOf(n(f.tipo)) === -1 || !f.tercero) return;
      var v = f.campos && f.campos[claveDato] && f.campos[claveDato].valor;
      var c = codigoDe(f.tercero);
      (salida[c] = salida[c] || []).push({ primer: String(v || ''), abierto: true, nombre: a.nombre, sinDatos: !f.campos });
    });
    return salida;
  }

  /* Los cerrados, por el índice del ARCHIVO (`Base.leer`), nunca carpeta a carpeta. */
  async function cerradosDe(tipo) {
    var salida = {}, nombres = nombresDelTipo(tipo);
    try {
      var l = window.Base ? await Base.leer() : { asuntos: [] };
      (l.asuntos || []).forEach(function (a) {
        if (a.abierto || nombres.indexOf(n(a.tipo)) === -1 || !a.persona) return;
        var c = (a.campos || []).filter(function (x) { return n(x.nombre) === 'primer dia'; })[0];
        (salida[a.persona] = salida[a.persona] || []).push({ primer: c ? String(c.valor || '') : '', abierto: false, nombre: a.clave || a.id });
      });
    } catch (err) { U.accesorio('No he podido mirar los asuntos ya cerrados de este tipo', err); }
    return salida;
  }

  function unir(a, b) {
    var s = {};
    [a, b].forEach(function (m) { Object.keys(m || {}).forEach(function (k) { s[k] = (s[k] || []).concat(m[k]); }); });
    return s;
  }

  /* ---------- revisar una fila ---------- */

  /* Pone al día lo que depende del alumno, de las fechas y de lo que ya existe. Lo de la lectura (fechas dudosas) no se toca. */
  function evaluar(f, cx) {
    var propios = ['grupo', 'cercano', 'nolectivo', 'falta'];
    f.avisos = f.avisos.filter(function (a) { return propios.indexOf(a.tipo) === -1; });
    f.ya = false; f.cercano = null;
    if (f.persona && f.grupo && !f.grupoOk && F.claveGrupo(f.persona.unidad || '') !== F.claveGrupo(f.grupo)) {
      f.avisos.push({ tipo: 'grupo', texto: 'El grupo del texto es «' + f.grupo + '» y el del alumno es «' + (f.persona.unidad || 'sin grupo') + '».',
        opciones: [{ texto: 'Es este alumno, seguir', aceptar: 'grupo' }] });
    }
    if (!f.desde) f.avisos.push({ tipo: 'falta', texto: 'No encuentro el primer día: escríbelo.', opciones: [] });
    else if (!F.esLectivo(f.desde, cx.ajustes)) f.avisos.push({ tipo: 'nolectivo', texto: 'El primer día (' + F.enLetra(f.desde) + ') no es lectivo.', opciones: [] });
    if (!/^[1-9]\d*$/.test(String(f.dias))) f.avisos.push({ tipo: 'falta', texto: 'No encuentro los días lectivos: escríbelos.', opciones: [] });
    if (f.persona && f.desde) {
      var hay = (cx.existentes[codigoDePersona(f.persona)] || []).filter(function (x) { return x.primer; });
      var mismo = hay.filter(function (x) { return x.primer === f.desde; })[0];
      if (mismo) { f.ya = true; f.cercano = mismo; }
      else {
        var cerca = hay.filter(function (x) { return dias(x.primer, f.desde) <= CERCA; })[0];
        if (cerca) {
          f.cercano = cerca;
          if (!f.cercanoOk) {
            var op = [];
            if (cerca.abierto) op.push({ texto: 'Cambiar sus fechas', cambiar: cerca.nombre });
            op.push({ texto: 'Crear otro', aceptar: 'cercano' });
            f.avisos.push({ tipo: 'cercano', texto: 'Ya tiene un asunto con primer día ' + F.enLetra(cerca.primer) + '.', opciones: op });
          }
        }
      }
    }
    f.listo = !!(f.persona && f.desde && /^[1-9]\d*$/.test(String(f.dias)) && !f.avisos.length && !f.ya && !f.hecha);
    if (!f.listo) f.marcada = false;
  }

  /* ---------- pintar ---------- */

  function htmlFila(f, i) {
    var clase = 'aa-fila' + (f.hecha ? ' aa-hecha' : (f.ya ? ' aa-gris' : (f.listo ? '' : ' aa-amarilla')));
    var h = '<div class="' + clase + '" data-i="' + i + '"><div class="aa-cabecera">' +
      '<label class="aa-quien"><input type="checkbox" class="aa-marca"' + (f.marcada ? ' checked' : '') + (f.listo ? '' : ' disabled') + '> ' +
      '<strong>' + e(f.persona ? AulaNombres.nombreDe(f.persona) : f.texto) + '</strong> <small>' + e(f.persona ? (f.persona.unidad || '') : f.grupo) + '</small></label>' +
      (f.hecha ? '<span class="aa-estado">' + e(f.hecha) + '</span>' : (f.ya ? '<span class="aa-estado">Ya existe</span>' : '')) + '</div>' +
      '<div class="aa-datos"><label>Primer día <input type="date" class="campo aa-desde" value="' + e(f.desde) + '"></label>' +
      '<label>Días lectivos <input class="campo aa-dias" inputmode="numeric" size="3" value="' + e(f.dias) + '"></label></div>' +
      '<div class="aa-frase">«' + e(f.frase) + '»</div>';
    f.avisos.forEach(function (a, k) {
      h += '<div class="aa-aviso"><span>' + e(a.texto) + '</span>';
      (a.opciones || []).forEach(function (o, j) { h += ' <button type="button" class="boton aa-opcion" data-k="' + k + '" data-j="' + j + '">' + e(o.texto) + '</button>'; });
      h += '</div>';
    });
    if (f.avisoNota) h += '<div class="aa-aviso aa-nota"><span>' + e(f.avisoNota) + '</span></div>';
    if (f.error) h += '<div class="aa-aviso aa-error"><span>' + e(f.error) + '</span></div>';
    if (!f.persona) {
      h += '<div class="aa-buscar"><button type="button" class="boton aa-otro">Buscar a otro alumno</button>' +
        '<span class="aa-buscador' + (f.buscando ? '' : ' oculto') + '"><input class="campo aa-buscar-texto" placeholder="Buscar al alumno por su nombre">' +
        '<select class="campo aa-candidatos"><option value="">—</option></select></span></div>';
    }
    return h + '</div>';
  }

  /* El texto entero con los nombres señalados (siempre escapado). */
  function htmlTexto(texto, filas) {
    var marcas = [];
    filas.forEach(function (f) { if (f.mencion) marcas.push({ ini: f.mencion.ini, fin: f.mencion.fin, dudoso: !f.persona }); });
    marcas.sort(function (a, b) { return a.ini - b.ini; });
    var h = '', pos = 0;
    marcas.forEach(function (m) {
      if (m.ini < pos) return;
      h += e(texto.slice(pos, m.ini)) + '<mark class="' + (m.dudoso ? 'aa-nombre-dudoso' : 'aa-nombre') + '">' + e(texto.slice(m.ini, m.fin)) + '</mark>';
      pos = m.fin;
    });
    return h + e(texto.slice(pos));
  }

  return { abiertosDe: abiertosDe, cerradosDe: cerradosDe, unir: unir, evaluar: evaluar, htmlFila: htmlFila, htmlTexto: htmlTexto,
           codigoDePersona: codigoDePersona, nombresDelTipo: nombresDelTipo };
})();
window.AulaAvisoFilas = AulaAvisoFilas;
