/* ============================================================
   tabla-personas.js — pieza común: la tabla de personas en un Word
   (fila 872, 4-dic-2026, docs/872-PIEZA-TABLA-DE-PERSONAS.md). La usan la
   fila 872 (`{{TABLA PERSONAS DEL ASUNTO: …}}`), la 806 (la relación del
   grupo para firmar) y la 864 (el listado del absentismo): cada una pone
   su propio nombre al hueco con `registrar` y da sus personas.

   API (todo sale en `window.TablaPersonas`; se carga después de js/docx-tabla.js):

   - `registrar(nombre, { personas: async (asunto) => [persona…], columnas: [..], porUnidad: bool, titulo: async (asunto) => 'texto' })`
     Fila 864: `titulo` (opcional) pone en el hueco una fila de título de ancho completo sobre la de las columnas, que se repite en cada hoja.
     Una columna repetida («Teléfono | … | Teléfono») lee de `datos` «Teléfono» y, la segunda vez, «Teléfono 2».
     Da de alta un hueco `{{TABLA <nombre>: col | col | …}}`. `columnas` son las de
     fábrica (sin nada tras los dos puntos); `porUnidad` es lo de fábrica de ese
     hueco, y el texto «<nombre> POR UNIDAD» / «<nombre> SIN UNIDADES» lo cambia.
     Fila 806: `falta` (texto) y `personas` que devuelve `null` = el hueco no vale en este asunto:
     js/tablas-datos.js lo deja en amarillo «[falta: <falta>]».
   - `deHueco(textoDelHueco)` -> { nombre, columnas, porUnidad, personas, falta } o null
     si el hueco no es de ninguno de los registrados (lo llama js/tablas-datos.js).
   - `ponerEn(buffer, textoDelHueco, personas, { columnas, porUnidad })`
     -> Promise<{ bytes, encontrado }>: pone la(s) tabla(s) en el sitio del hueco.
   - `xml(columnas, personas, { porUnidad })` -> texto XML (puro, sin Word): una
     tabla; o, con `porUnidad`, por cada unidad su título y su tabla, con salto de
     página antes de cada título menos el primero, y al final «Sin unidad» con las
     personas sin unidad. Todas llevan la fila de títulos repetida (`w:tblHeader`).
   - `claveColumna(texto)`: el nombre de una columna sin tildes, mayúsculas, «º»
     ni puntos («Nº escolar» = «n escolar»).
   - `personasDeRelacionados(asunto)`: las personas de un asunto (sus
     relacionados) con los datos que ya busca la app (ver `DATOS`).

   Forma de una persona: `{ unidad: 'texto o vacío', datos: { <columna>: 'texto', … } }`;
   las columnas de `datos` se comparan por `claveColumna`. Una columna del hueco
   que no esté en `datos` sale vacía (para «Sí», «No», «Firma»…). Dentro de una
   unidad, las personas van por la columna «Apellidos y nombre» si la traen.
   ============================================================ */
(function () {
  var REGISTRO = {};
  var SIN_UNIDAD = 'Sin unidad';

  function sinTildes(t) { return String(t === null || t === undefined ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function claveColumna(t) {
    return sinTildes(t).toLowerCase().replace(/[º°ª.]/g, '').replace(/\s+/g, ' ').trim();
  }
  function comparar(a, b) { return sinTildes(a).toLowerCase() < sinTildes(b).toLowerCase() ? -1 : (sinTildes(a).toLowerCase() > sinTildes(b).toLowerCase() ? 1 : 0); }
  /* Unidades en orden natural: «1ºA» < «2ºA» < «10ºA». */
  function compararUnidades(a, b) {
    return sinTildes(a).localeCompare(sinTildes(b), 'es', { numeric: true, sensitivity: 'base' });
  }

  /* ---------- el XML (puro) ---------- */

  /* Una columna repetida («Teléfono | … | Teléfono», fila 864) lee de `datos` la primera vez «Teléfono», la segunda «Teléfono 2», etc. */
  function celdasDe(columnas, persona) {
    var datos = {}, vistas = {};
    Object.keys((persona && persona.datos) || {}).forEach(function (k) { datos[claveColumna(k)] = persona.datos[k]; });
    return columnas.map(function (c) {
      var k = claveColumna(c);
      vistas[k] = (vistas[k] || 0) + 1;
      var v = datos[vistas[k] > 1 ? k + ' ' + vistas[k] : k];
      return v === undefined || v === null ? '' : String(v);
    });
  }

  function ordenadas(personas, columnas) {
    var iNombre = -1;
    columnas.forEach(function (c, i) { if (iNombre === -1 && claveColumna(c) === 'apellidos y nombre') iNombre = i; });
    if (iNombre === -1) return personas.slice();
    return personas.slice().sort(function (a, b) { return comparar(celdasDe(columnas, a)[iNombre], celdasDe(columnas, b)[iNombre]); });
  }

  function titulo(texto, conSalto) {
    return '<w:p><w:pPr><w:keepNext/>' + (conSalto ? '<w:pageBreakBefore/>' : '') + '<w:spacing w:before="0" w:after="120"/></w:pPr>' +
      '<w:r><w:rPr><w:b/><w:sz w:val="28"/></w:rPr><w:t xml:space="preserve">' + Docx.escaparTexto(texto) + '</w:t></w:r></w:p>';
  }

  function tabla(columnas, personas, titulo) {
    return Docx.tablaXml(columnas, ordenadas(personas, columnas).map(function (p) { return celdasDe(columnas, p); }), { repetirCabecera: true, titulo: titulo || '', literal: true });
  }

  function xml(columnas, personas, opciones) {
    personas = personas || [];
    var tituloTabla = (opciones && opciones.titulo) || '';   /* fila 864: una fila de título que se repite en cada hoja */
    if (!(opciones && opciones.porUnidad)) return tabla(columnas, personas, tituloTabla);
    var porUnidad = {}, sin = [];
    personas.forEach(function (p) {
      var u = String((p && p.unidad) || '').trim();
      if (!u) { sin.push(p); return; }
      (porUnidad[u] = porUnidad[u] || []).push(p);
    });
    var grupos = Object.keys(porUnidad).sort(compararUnidades).map(function (u) { return { titulo: u, personas: porUnidad[u] }; });
    if (sin.length) grupos.push({ titulo: SIN_UNIDAD, personas: sin });
    if (!grupos.length) return tabla(columnas, [], tituloTabla);
    return grupos.map(function (g, i) { return titulo(g.titulo, i > 0) + tabla(columnas, g.personas, tituloTabla); }).join('');
  }

  /* ---------- los huecos ---------- */

  function registrar(nombre, def) { REGISTRO[claveColumna(nombre)] = { nombre: nombre, def: def || {} }; }

  /* `{{TABLA <nombre>[ POR UNIDAD| SIN UNIDADES]: col | col}}` (con o sin las llaves). */
  function deHueco(texto) {
    var m = String(texto || '').replace(/^\s*\{\{\s*|\s*\}\}\s*$/g, '').match(/^TABLA\s+([^:]+?)\s*(?::\s*([\s\S]*))?$/i);
    if (!m) return null;
    var nombre = m[1].trim(), porUnidad = null;
    var opcion = nombre.match(/^(.*?)\s+(POR\s+UNIDAD|SIN\s+UNIDADES)$/i);
    if (opcion) { nombre = opcion[1]; porUnidad = /^por/i.test(opcion[2]); }
    var r = REGISTRO[claveColumna(nombre)];
    if (!r) return null;
    var columnas = (m[2] || '').split('|').map(function (c) { return c.trim(); }).filter(Boolean);
    return { nombre: r.nombre, columnas: columnas.length ? columnas : (r.def.columnas || []).slice(),
      porUnidad: porUnidad === null ? !!r.def.porUnidad : porUnidad, personas: r.def.personas || null, falta: r.def.falta || '', titulo: r.def.titulo || null };
  }

  async function ponerEn(buffer, textoDelHueco, personas, opciones) {
    var d = deHueco(textoDelHueco) || {};
    var columnas = (opciones && opciones.columnas) || d.columnas || [];
    var porUnidad = opciones && opciones.porUnidad !== undefined ? !!opciones.porUnidad : !!d.porUnidad;
    var titulo = (opciones && typeof opciones.titulo === 'string') ? opciones.titulo : '';
    return Docx.ponerBloque(buffer, textoDelHueco.replace(/^\s*\{\{\s*|\s*\}\}\s*$/g, ''), function () { return xml(columnas, personas, { porUnidad: porUnidad, titulo: titulo }); });
  }

  /* ---------- las personas de un asunto (relacionados) ---------- */

  var RE_TELEFONO = /telefono|movil/;
  function primerValor(campos, patron) {
    var claves = Object.keys(campos || {});
    for (var i = 0; i < claves.length; i++) {
      if (!patron.test(claveColumna(claves[i]))) continue;
      var v = String(campos[claves[i]] || '').trim();
      if (v) return v;
    }
    return '';
  }

  /* Los datos que se saben de un relacionado: `rel` ({ nombre, categoria }) y su ficha en el listado de datos (o null). */
  function datosDe(rel, e) {
    e = e || {};
    var nombre = String(e.nombre || rel.nombre || '').replace(/\s+\S*\d\S*\s*$/, '').trim();
    return {
      unidad: rel.categoria === 'ALUMNADO' && e.matriculado ? String(e.unidad || '').trim() : '',
      datos: { 'Apellidos y nombre': nombre, 'Nº escolar': rel.categoria === 'ALUMNADO' ? (e.id || '') : '', 'Unidad': rel.categoria === 'ALUMNADO' && e.matriculado ? (e.unidad || '') : '',
        'Curso': e.curso || '', 'Documento': e.documento || '', 'Teléfono': primerValor(e.campos, RE_TELEFONO), 'Categoría': rel.categoria || '' }
    };
  }

  async function personasDeRelacionados(asunto) {
    var rels = window.AsuntoDeGrupo ? AsuntoDeGrupo.personasDe(asunto) : (((asunto && asunto.ficha) || {}).relacionados || []);
    var listas = {}, salida = [];
    for (var i = 0; i < rels.length; i++) {
      var rel = rels[i];
      if (!rel || !rel.nombre) continue;
      var e = null;
      try {
        if (rel.categoria && window.Datos && window.App && App.E && App.E.datos) {
          listas[rel.categoria] = listas[rel.categoria] || (await Datos.cargar(App.E.datos, rel.categoria)).lista;
          var h = Datos.porNumeroDelTexto(listas[rel.categoria], rel.nombre);   /* fila 997 */
          if (!h.length) h = Datos.buscar(listas[rel.categoria], rel.nombre, 1);
          if (!h.length) h = Datos.buscar(listas[rel.categoria], rel.nombre.replace(/[\s\d]+$/, ''), 1);
          e = h[0] || null;
        }
      } catch (x) { e = null; }
      salida.push(datosDe(rel, e));
    }
    return salida;
  }

  /* El hueco de la fila 872. */
  registrar('PERSONAS DEL ASUNTO', { personas: personasDeRelacionados, columnas: ['Apellidos y nombre', 'Nº escolar', 'Unidad'], porUnidad: false });

  window.TablaPersonas = { registrar: registrar, deHueco: deHueco, ponerEn: ponerEn, xml: xml, claveColumna: claveColumna,
    personasDeRelacionados: personasDeRelacionados, SIN_UNIDAD: SIN_UNIDAD, _datosDe: datosDe };
})();
