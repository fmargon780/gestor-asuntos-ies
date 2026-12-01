/* ============================================================
   candidaturas-actas.js — las actas de la mesa electoral (fila 813, docs/813-ACTAS-DE-LA-MESA-ELECTORAL.md;
   modelo y norma de 2026: docs/685-ACTAS-MESA-ELECTORAL.md). Gemela de js/candidaturas-papeletas.js.

   «Actas» de la tarjeta «Candidaturas» abre una ventana con la «Norma de esta convocatoria» (el texto del punto 7 del
   acta) y un bloque por sector (Alumnado, Madres y padres, Profesorado, PAS) con «Día», «Hora» y «Miembros de la mesa».
   Lo escrito se guarda en el asunto (`actasMesa`: una norma y un elemento por sector, con su `id`). «Hacer las actas»
   genera un Word por sector con las plantillas del centro «Acta de la mesa electoral · <sector>» (tipo ELECCIONES
   CONSEJO ESCOLAR, tipo de documento ACTA), por el camino de siempre (`PlantillasDocumento.generar`). Lo que cambia
   cada vez lo pone `hueco`, que llama `TablasDatos.prepararDocumento` para los huecos {{TABLA ACTA …}} y {{DATO ACTA …}}:
     MIEMBROS, CANDIDATURAS (las admitidas del sector, por apellidos; en madres y padres, con la asociación), VOTOS
     (una fila por candidatura y «Votos en blanco», con la columna de votos vacía), ELEGIDOS (tantas filas en blanco como
     puestos: los mismos cruces que las papeletas), CURSO, DIA, HORA y NORMA. Lo que falta sale en blanco para escribirlo a mano.
   Sin contexto (alguien genera el acta con «Generar documento»), todo sale en blanco.
   ============================================================ */
var CandidaturasActas = (function () {

  var CAMPO = 'actasMesa';
  var TIPO_PLANTILLA = 'ELECCIONES CONSEJO ESCOLAR';
  var PLANTILLAS = {
    'Alumnado': 'acta-mesa-alumnado.docx', 'Madres y padres': 'acta-mesa-familias.docx',
    'Profesorado': 'acta-mesa-profesorado.docx', 'PAS': 'acta-mesa-pas.docx'
  };
  var RAYA = '______________________';
  var contexto = null;   /* el que pone `hacer` mientras genera cada acta */

  function $(id) { return document.getElementById(id); }
  function esc(v) { return U.escapar(String(v === undefined || v === null ? '' : v)); }

  /* ---------- lo guardado (puro) ---------- */

  function vacio() {
    var s = {};
    Candidaturas.SECTORES.forEach(function (x) { s[x] = { dia: '', hora: '', miembros: [] }; });
    return { norma: '', sectores: s };
  }

  /* De la lista guardada en la ficha a { norma, sectores }. */
  function leer(lista) {
    var d = vacio();
    (Array.isArray(lista) ? lista : []).forEach(function (e) {
      if (!e) return;
      if (e.id === 'norma') d.norma = String(e.texto || '');
      else if (d.sectores[e.id]) d.sectores[e.id] = { dia: e.dia || '', hora: e.hora || '', miembros: (e.miembros || []).map(function (m) { return String(m.nombre || m); }).filter(Boolean) };
    });
    return d;
  }

  /* De { norma, sectores } a los elementos que se guardan. */
  function aLista(d) {
    return [{ id: 'norma', texto: d.norma || '' }].concat(Candidaturas.SECTORES.map(function (s) {
      var x = d.sectores[s];
      return { id: s, dia: x.dia || '', hora: x.hora || '', miembros: x.miembros.map(function (n) { return { nombre: n }; }) };
    }));
  }

  /* Lo que le falta al acta de un sector, en llano. */
  function faltaDe(x) {
    var f = [];
    if (!x.dia) f.push('el día');
    if (!x.hora) f.push('la hora');
    if (!x.miembros.length) f.push('los miembros de la mesa');
    return f;
  }

  /* «Al acta de <sector> le falta: …. Saldrá en blanco.» o ''. */
  function avisoDe(sector, x) {
    var f = faltaDe(x);
    return f.length ? 'Al acta de ' + sector + ' le falta: ' + f.join(', ') + '. Saldrá en blanco.' : '';
  }

  function cursoLargo() {
    var p = String(U.cursoActual() || '').split('-');
    return p.length === 2 ? '20' + p[0] + '-20' + p[1] : String(U.cursoActual() || '');
  }

  function diaLargo(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return String(iso || '');
    var meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return parseInt(m[3], 10) + ' de ' + meses[parseInt(m[2], 10) - 1] + ' de ' + m[1];
  }

  /* El hueco {{TABLA ACTA …}} / {{DATO ACTA …}} → { tabla: { cabecera, filas } } o { texto }. `c`: { sector, datos, candidatos, puestos, norma }. */
  function huecoDe(clave, c) {
    var m = String(clave || '').match(/^\s*(tabla|dato)\s+acta\s+([a-z]+)\s*$/i);
    if (!m) return null;
    var que = m[2].toUpperCase(), familias = !!c && c.sector === 'Madres y padres', x = (c && c.datos) || { dia: '', hora: '', miembros: [] };
    var cands = (c && c.candidatos) || [];
    if (que === 'DIA') return { texto: x.dia ? diaLargo(x.dia) : RAYA };
    if (que === 'CURSO') return { texto: (c && c.curso) || '_____-_____' };
    if (que === 'HORA') return { texto: x.hora || '_____' };
    if (que === 'NORMA') return { texto: (c && c.norma) || RAYA };
    if (que === 'MIEMBROS') {
      var miembros = x.miembros.length ? x.miembros : ['', '', ''];
      return { tabla: { cabecera: ['Miembros de la mesa'], filas: miembros.map(function (n) { return [n]; }) } };
    }
    if (que === 'CANDIDATURAS') {
      var cab = familias ? ['Nº', 'Candidatura', 'Asociación'] : ['Nº', 'Candidatura'];
      return { tabla: { cabecera: cab, filas: cands.map(function (k, i) { return familias ? [String(i + 1), k.nombre, k.derecha || ''] : [String(i + 1), k.nombre]; }) } };
    }
    if (que === 'VOTOS') {
      return { tabla: { cabecera: ['Candidatura', 'Nº de votos'], filas: cands.map(function (k) { return [k.nombre, '']; }).concat([['Votos en blanco', '']]) } };
    }
    if (que === 'ELEGIDOS') {
      var n = (c && c.puestos) || 1, filas = [];
      for (var i = 1; i <= n; i++) filas.push(familias ? [String(i), '', ''] : [String(i), '']);
      return { tabla: { cabecera: familias ? ['Nº', 'Representante', 'Siglas de la asociación o federación'] : ['Nº', 'Representante'], filas: filas } };
    }
    return null;
  }

  /* Lo llama js/tablas-datos.js al preparar un documento. */
  function hueco(clave) { return huecoDe(clave, contexto); }

  /* ---------- la ventana ---------- */

  function natural(nombre) {
    var p = String(nombre || '').split(',');
    return p.length === 2 ? (p[1].trim() + ' ' + p[0].trim()).trim() : String(nombre || '').trim();
  }

  /* Los nombres que conoce la app (alumnado, tutores legales, personal), para la casilla que busca. */
  async function nombresConocidos() {
    var salida = [], visto = {};
    for (var i = 0; i < ['ALUMNADO', 'PERSONAL', 'TUTORES LEGALES'].length; i++) {
      try {
        var f = await Datos.cargar(App.E.datos, ['ALUMNADO', 'PERSONAL', 'TUTORES LEGALES'][i]);
        (f.lista || []).forEach(function (p) {
          var n = natural(p.nombre);
          if (n && !visto[n]) { visto[n] = true; salida.push(n); }
        });
      } catch (e) { /* sin esa lista, se escribe a mano */ }
    }
    return salida.sort();
  }

  function bloqueHtml(s, i, x) {
    return '<div class="act-bloque" data-sector="' + esc(s) + '"><h4>' + esc(s) + '</h4>' +
      '<div class="act-fila"><label class="etiqueta" for="act-dia-' + i + '">Día</label>' +
      '<input id="act-dia-' + i + '" class="campo act-dia" type="date" value="' + esc(x.dia) + '">' +
      '<label class="etiqueta" for="act-hora-' + i + '">Hora</label>' +
      '<input id="act-hora-' + i + '" class="campo act-hora" type="time" value="' + esc(x.hora) + '"></div>' +
      '<label class="etiqueta" for="act-nuevo-' + i + '">Miembros de la mesa</label>' +
      '<ul class="act-miembros" id="act-miembros-' + i + '"></ul>' +
      '<div class="act-fila"><input id="act-nuevo-' + i + '" class="campo act-nuevo" type="text" list="act-nombres" autocomplete="off" ' +
      'placeholder="Escribe el nombre y elige de la lista, o déjalo como lo escribas" aria-label="Añadir un miembro de la mesa de ' + esc(s) + '">' +
      '<button type="button" class="boton act-mas" data-i="' + i + '">Añadir</button></div>' +
      '<p class="nota act-aviso" id="act-aviso-' + i + '"></p></div>';
  }

  /* Pregunta qué poner. Devuelve { datos, ok }: lo escrito se devuelve siempre, para guardarlo aunque se cancele. */
  async function preguntar(a, datos, nombres, puestos) {
    var estado = JSON.parse(JSON.stringify(datos));
    var cuerpo = '<datalist id="act-nombres">' + nombres.map(function (n) { return '<option value="' + esc(n) + '"></option>'; }).join('') + '</datalist>' +
      '<p>Sale un Word por sector, con las candidaturas admitidas. Los votos y los elegidos se rellenan en la mesa.</p>' +
      '<label class="etiqueta" for="act-norma">Norma de esta convocatoria</label>' +
      '<textarea id="act-norma" class="campo act-norma" rows="5"></textarea>' +
      '<p class="nota" id="act-norma-ayuda">Copia aquí lo que dice la resolución de esta convocatoria sobre la custodia de las actas. Cambia cada dos años.</p>' +
      '<div class="act-bloques">' + Candidaturas.SECTORES.map(function (s, i) { return bloqueHtml(s, i, estado.sectores[s]); }).join('') + '</div>';
    var respuesta = U.preguntar('Actas de la mesa electoral', cuerpo, 'Hacer las actas');
    var aceptar = $('cuadro-aceptar');
    $('act-norma').value = estado.norma;

    function pintarMiembros(i) {
      var s = Candidaturas.SECTORES[i], ul = $('act-miembros-' + i);
      if (!ul) return;
      ul.innerHTML = estado.sectores[s].miembros.map(function (n, k) {
        return '<li>' + esc(n) + ' <button type="button" class="boton act-quitar" data-i="' + i + '" data-k="' + k + '" aria-label="Quitar a ' + esc(n) + '">✕</button></li>';
      }).join('');
      Array.prototype.forEach.call(ul.querySelectorAll('.act-quitar'), function (b) {
        b.onclick = function () { estado.sectores[s].miembros.splice(parseInt(b.dataset.k, 10), 1); pintarMiembros(i); avisos(); };
      });
    }
    function avisos() {
      Candidaturas.SECTORES.forEach(function (s, i) {
        var p = $('act-aviso-' + i);
        if (p) p.textContent = avisoDe(s, estado.sectores[s]);
        if (p) p.classList.toggle('act-ambar', !!p.textContent);
      });
      var sinNorma = !String(estado.norma).trim();
      if (aceptar) { aceptar.disabled = sinNorma; aceptar.title = sinNorma ? 'Falta la norma de esta convocatoria.' : ''; }
    }
    function anadir(i) {
      var campo = $('act-nuevo-' + i), nombre = campo.value.trim();
      if (!nombre) return;
      var lista = estado.sectores[Candidaturas.SECTORES[i]].miembros;
      if (lista.indexOf(nombre) === -1) lista.push(nombre);
      campo.value = '';
      pintarMiembros(i); avisos();
    }
    $('act-norma').oninput = function () { estado.norma = this.value; avisos(); };
    Candidaturas.SECTORES.forEach(function (s, i) {
      $('act-dia-' + i).oninput = $('act-dia-' + i).onchange = function () { estado.sectores[s].dia = this.value; avisos(); };
      $('act-hora-' + i).oninput = $('act-hora-' + i).onchange = function () { estado.sectores[s].hora = this.value; avisos(); };
      $('act-nuevo-' + i).onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); anadir(i); } };
      pintarMiembros(i);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.act-mas'), function (b) { b.onclick = function () { anadir(parseInt(b.dataset.i, 10)); }; });
    avisos();
    var ok = await respuesta;
    if (aceptar) { aceptar.disabled = false; aceptar.title = ''; }
    return { ok: ok, datos: estado };
  }

  /* ---------- las plantillas, guardar y generar ---------- */

  /* Las cuatro actas son plantillas del centro: si el centro aún no la tiene, se pone la del índice de plantillas. */
  async function plantillaDe(sector) {
    var fichero = PLANTILLAS[sector];
    var actual = await Plantillas.cargar(App.E.gestor);
    var indice = await App.leerFicheroDeLaApp('plantillas/indice.json', 'json');
    var e = (indice || []).filter(function (x) { return x.fichero === fichero; })[0];
    if (!e) throw new Error('No encuentro la plantilla del acta de ' + sector + ' en las del centro.');
    var ya = (actual.documentos || []).filter(function (p) { return p.tipo === e.tipo && p.nombre === e.nombre; })[0];
    if (ya) return ya;
    var bytes = await App.leerFicheroDeLaApp('plantillas/' + e.fichero, 'binario');
    var carpeta = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
    await Carpetas.escribirBytes(carpeta, e.fichero, bytes);
    var nueva = { id: Plantillas.idNuevoDocumento(), tipo: e.tipo, categoria: e.categoria, nombre: e.nombre, fichero: e.fichero,
      tipoDocumento: e.tipoDocumento, texto: e.texto || '', firmante: e.firmante || '', vistoBueno: e.vistoBueno || '' };
    await Plantillas.guardar(App.E.gestor, function (a) { a.documentos = (a.documentos || []).concat([nueva]); return a; });
    return nueva;
  }

  async function hacer(a) {
    var cands = Candidaturas.lista(a);
    var nombres = await nombresConocidos();
    var centro = window.CandidaturasPapeletas ? await CandidaturasPapeletas.delAlumnado() : { unidades: 0, grupos: {} };
    var previo = window.CandidaturasPapeletas ? CandidaturasPapeletas.recordadoDe(a) : {};
    var r = await preguntar(a, leer((a.ficha || {})[CAMPO]), nombres);
    try { await App.anotarLista(a.nombre, CAMPO, { anadir: aLista(r.datos) }); }
    catch (e) { U.fallo('No he podido guardar lo escrito de las actas', e); return; }
    if (!r.ok) return;
    var hechas = [];
    try {
      for (var i = 0; i < Candidaturas.SECTORES.length; i++) {
        var s = Candidaturas.SECTORES[i];
        var p = await plantillaDe(s);
        contexto = { sector: s, curso: cursoLargo(), datos: r.datos.sectores[s], norma: r.datos.norma.trim(),
          candidatos: CandidaturasPapeletas.admitidasDe(cands, s, centro.grupos),
          puestos: CandidaturasPapeletas.crucesDe(s, centro.unidades, !!previo.designada) };
        var g = await PlantillasDocumento.generar(a, p, 'abierto');
        if (g) hechas.push(g.nombre);
      }
    } catch (e) { U.fallo('No he podido hacer las actas', e); }
    finally { contexto = null; }
    if (hechas.length && window.RegistroAsunto) {
      try { await RegistroAsunto.auto(a, 'Actas de la mesa electoral (' + hechas.length + ')'); } catch (e2) { /* ya están guardadas */ }
    }
    if (window.CandidaturasFicha) CandidaturasFicha.repintar();
  }

  return { hacer: hacer, hueco: hueco, huecoDe: huecoDe, leer: leer, aLista: aLista, faltaDe: faltaDe, avisoDe: avisoDe, diaLargo: diaLargo, CAMPO: CAMPO, TIPO_PLANTILLA: TIPO_PLANTILLA };
})();
window.CandidaturasActas = CandidaturasActas;
