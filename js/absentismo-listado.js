/* ============================================================
   absentismo-listado.js — el listado de contacto del alumnado absentista
   (fila 864, 5-dic-2026, docs/notas-diseno/absentista-oficio-y-listado.md, apartados 3 y 4).

   El oficio «Oficio de remisión de alumnado absentista» (plantillas/oficio-remision-absentismo.md) lleva, en hoja aparte, el hueco
   `{{TABLA ALUMNADO ABSENTISTA}}`: una tabla de Word, con la pieza común de la fila 872 (js/tabla-personas.js), con una fila por
   alumno o alumna relacionado con el asunto:  Alumno/a · Unidad · Tutor/a 1 · Teléfono · Tutor/a 2 · Teléfono.
   - Los datos salen del Centro de datos (el RegAlum): nada se escribe a mano. Van por unidad (orden natural: 1º, 2º, 10º) y, dentro,
     por apellidos.
   - Entran solo el alumnado de este curso: quien ya no está en el centro, o no se encuentra, no sale en el listado (el aviso lo cuenta).
   - Encima de las columnas, una fila de título con los meses y el nombre del centro, que se repite en cada hoja.
   - El segundo tutor vacío es normal y no avisa. Un alumno sin teléfono de ninguno de sus tutores sale con la celda vacía y el
     aviso ámbar «A N alumnos les falta el teléfono» (no impide seguir; nunca «[falta: …]» dentro de la tabla).
   - Como la relación del grupo (fila 806), un Word con este hueco se hace UNA vez por asunto, no una por relacionado:
     `RelacionGrupo.seHaceUnaVez` lo pregunta aquí (`esDelTipo`).
   Las funciones puras (`ordenar`, `faltaTelefono`, `textoAviso`) se prueban solas; el resto lee el Centro de datos.
   ============================================================ */
var AbsentismoListado = (function () {

  var NOMBRE = 'ALUMNADO ABSENTISTA';
  var COLUMNAS = ['Alumno/a', 'Unidad', 'Tutor/a 1', 'Teléfono', 'Tutor/a 2', 'Teléfono'];
  var TITULO = 'Listado de contacto del alumnado absentista';

  function limpio(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function esDelTipo(a) {
    var tipo = a && ((a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo));
    return !!tipo && limpio(tipo) === limpio(NOMBRE);
  }

  /* ---------- lo puro ---------- */

  /* Por unidad (en orden natural) y, dentro, por apellidos. `filas`: [{ unidad, datos: { 'Alumno/a': … } }]. Devuelve una copia. */
  function ordenar(filas) {
    return (filas || []).slice().sort(function (a, b) {
      var u = limpio(a.unidad).localeCompare(limpio(b.unidad), 'es', { numeric: true, sensitivity: 'base' });
      if (u) return u;
      return limpio(a.datos['Alumno/a']).localeCompare(limpio(b.datos['Alumno/a']), 'es', { sensitivity: 'base' });
    });
  }

  /* ¿A este alumno le falta el teléfono? Sí, si ninguno de sus dos tutores lo tiene. Sin segundo tutor no cuenta aparte. */
  function faltaTelefono(datos) { return !String(datos['Teléfono'] || '').trim() && !String(datos['Teléfono 2'] || '').trim(); }

  function textoAviso(n) {
    return n === 1 ? 'A 1 alumno le falta el teléfono. Sale con la celda vacía.' : 'A ' + n + ' alumnos les falta el teléfono. Salen con la celda vacía.';
  }
  function textoFuera(n) {
    return n === 1 ? '1 alumno ya no está en el centro y no sale en el listado.' : n + ' alumnos ya no están en el centro y no salen en el listado.';
  }

  /* ---------- lo que lee ---------- */

  function nombreSinNumero(t) { return String(t || '').replace(/\s+\S*\d\S*\s*$/, '').trim(); }

  /* De la ficha de un alumno en el Centro de datos, sus dos tutores: nombre («Apellidos, Nombre») y teléfonos. */
  function tutoresDe(e) {
    var lista = (window.Datos && Datos.tutoresDe) ? Datos.tutoresDe(e) : [];
    function de(n) {
      var t = lista.filter(function (x) { return x.numero === n; })[0];
      return t ? { nombre: String(t.nombreApellidos || t.nombre || '').trim(), telefono: (t.telefonos || []).join(' / ') } : { nombre: '', telefono: '' };
    }
    return [de(1), de(2)];
  }

  /* Las filas del listado de un asunto, y cuántos no están en el centro. */
  async function filasDe(asunto) {
    var rels = (((asunto && asunto.ficha) || {}).relacionados) || [];
    var filas = [], fuera = 0, lista = null;
    for (var i = 0; i < rels.length; i++) {
      var rel = rels[i];
      if (!rel || !rel.nombre || rel.categoria !== 'ALUMNADO') continue;
      var e = null;
      try {
        lista = lista || (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista;
        var h = Datos.buscar(lista, rel.nombre, 1);
        if (!h.length) h = Datos.buscar(lista, rel.nombre.replace(/[\s\d]+$/, ''), 1);
        e = h[0] || null;
      } catch (x) { e = null; }
      if (!e || !e.matriculado) { fuera++; continue; }
      var t = tutoresDe(e);
      filas.push({ unidad: String(e.unidad || '').trim(), datos: {
        'Alumno/a': nombreSinNumero(e.nombre || rel.nombre), 'Unidad': String(e.unidad || '').trim(),
        'Tutor/a 1': t[0].nombre, 'Teléfono': t[0].telefono, 'Tutor/a 2': t[1].nombre, 'Teléfono 2': t[1].telefono } });
    }
    return { filas: ordenar(filas), fuera: fuera };
  }

  /* Las personas del hueco. Con `U.aviso` ámbar (sin impedir seguir) lo que falta. */
  async function personas(asunto) {
    var r = await filasDe(asunto);
    var sinTelefono = r.filas.filter(function (f) { return faltaTelefono(f.datos); }).length;
    pendientes = [];
    if (sinTelefono) pendientes.push(textoAviso(sinTelefono));
    if (r.fuera) pendientes.push(textoFuera(r.fuera));
    return r.filas;
  }

  /* Los avisos se enseñan al acabar de generar (js/plantillas-documento.js), después del «Documento generado», que si no los pisa.
     Ámbar y fijos; no impiden nada. */
  var pendientes = [];
  function avisarPendientes() {
    var l = pendientes; pendientes = [];
    l.forEach(function (t) { U.aviso(t, 'ambar', { fijo: true }); });
  }

  /* «Listado de contacto del alumnado absentista · a los meses de … · IES …», en dos líneas. */
  async function titulo(asunto) {
    var v = {};
    try { v = await Plantillas.valoresDeAsunto(asunto, { fecha: U.hoyIso() }); } catch (e) { v = {}; }
    return [TITULO + (v.meses ? ' · ' + v.meses : ''), v.centro || ''].filter(Boolean).join('\n');
  }

  if (window.TablaPersonas) {
    TablaPersonas.registrar(NOMBRE, { personas: personas, columnas: COLUMNAS, porUnidad: false, titulo: titulo });
  }

  return { NOMBRE: NOMBRE, COLUMNAS: COLUMNAS, esDelTipo: esDelTipo, ordenar: ordenar, faltaTelefono: faltaTelefono, textoAviso: textoAviso,
    textoFuera: textoFuera, filasDe: filasDe, personas: personas, titulo: titulo, avisarPendientes: avisarPendientes };
})();
window.AbsentismoListado = AbsentismoListado;
