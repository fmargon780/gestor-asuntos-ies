/* ============================================================
   absentismo-informe-leer.js — leer el informe de absentismo de Séneca y cruzarlo con el alumnado del centro
   (fila 1046, docs/1046-LEER-EL-INFORME-DE-ABSENTISMO.md). Todo puro: se prueba sin PDF ni carpeta.

   `leer(trozos)`: `trozos` = [{ str, x, y, ancho, horizontal, pagina }] en coordenadas de la hoja ya girada (x a la derecha,
   y hacia abajo). Devuelve { curso: 2026 (el primer año del «AÑO ACADÉMICO») | 0, alumnos: [{ nombre, unidad,
   meses: { octubre: { dias, modulos } }, total: { dias, modulos }, cuadra }] }. Un hueco vacío no es 0: ese dato no está.
   La tabla lleva la cabecera repetida con el centro de cada mes: a su izquierda van los «Días» y a su derecha el
   «Nº Mod Hor.». Un nombre partido en dos renglones se junta con la fila de números más cercana.

   `cruzar(alumnos, lista, meses, textoDe)`: una fila por alumno del informe contra la lista ALUMNADO.
   ============================================================ */
var AbsentismoInformeLeer = (function () {

  var MESES = ['septiembre', 'octubre', 'noviembre', 'diciembre', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio'];
  var SALTO_DE_RENGLON = 14;   /* puntos: más lejos que esto, un texto suelto no es la continuación de un nombre */

  function n(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }

  /* Los trozos de una página en renglones, de arriba abajo y de izquierda a derecha. */
  function renglones(trozos) {
    var tr = trozos.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    var ls = [];
    tr.forEach(function (t) {
      var l = ls[ls.length - 1];
      if (l && Math.abs(l.y - t.y) < 3) l.t.push(t); else ls.push({ y: t.y, t: [t] });
    });
    ls.forEach(function (l) { l.t.sort(function (a, b) { return a.x - b.x; }); });
    return ls;
  }

  function cabeceraDe(l) {
    var ms = l.t.filter(function (t) { var s = n(t.str); return s === 'total' || MESES.indexOf(s) !== -1; });
    if (ms.length < 5) return null;
    return ms.map(function (t) { return { m: n(t.str), c: t.x + t.ancho / 2 }; }).sort(function (a, b) { return a.c - b.c; });
  }

  function masCercana(cols, x) {
    return cols.reduce(function (a, b) { return Math.abs(b.c - x) < Math.abs(a.c - x) ? b : a; });
  }

  /* Junta los renglones de una misma tabla (una unidad en una página) y devuelve sus alumnos. */
  function cerrarBloque(b, salida) {
    if (!b || !b.filas.length) { if (b) { b.filas = []; b.sueltos = []; } return; }
    var pendientes = b.sueltos.slice(), cambia = true;
    while (cambia && pendientes.length) {
      cambia = false;
      pendientes = pendientes.filter(function (s) {
        var mejor = null, d = SALTO_DE_RENGLON + 1;
        b.filas.forEach(function (f) {
          f.partes.forEach(function (p) { if (Math.abs(p.y - s.y) < d) { d = Math.abs(p.y - s.y); mejor = f; } });
          if (Math.abs(f.y - s.y) < d) { d = Math.abs(f.y - s.y); mejor = f; }
        });
        if (!mejor) return true;
        mejor.partes.push(s); cambia = true; return false;
      });
    }
    b.filas.forEach(function (f) {
      var nombre = f.partes.sort(function (a, c) { return a.y - c.y; }).map(function (p) { return p.texto; }).join(' ')
        .replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim();
      if (nombre.indexOf(',') === -1) return;
      salida.push({ nombre: nombre, unidad: f.unidad, meses: f.meses, total: f.total, cuadra: cuadra(f) });
    });
    b.filas = []; b.sueltos = [];
  }

  /* ¿Suman los meses lo que dice el total? */
  function cuadra(f) {
    var d = 0, m = 0;
    Object.keys(f.meses).forEach(function (k) { d += f.meses[k].dias || 0; m += f.meses[k].modulos || 0; });
    return d === (f.total.dias || 0) && m === (f.total.modulos || 0);
  }

  function leer(trozos) {
    var validos = (trozos || []).filter(function (t) { return t && t.horizontal !== false && String(t.str).trim(); })
      .map(function (t) { return { str: String(t.str).trim(), x: t.x, y: t.y, ancho: t.ancho || 0, pagina: t.pagina || 1 }; });
    var paginas = [];
    validos.forEach(function (t) { (paginas[t.pagina] = paginas[t.pagina] || []).push(t); });

    var curso = 0, unidad = '', cols = null, alumnos = [];
    paginas.forEach(function (pag) {
      var bloque = { filas: [], sueltos: [] };
      renglones(pag).forEach(function (l) {
        var texto = l.t.map(function (t) { return t.str; }).join(' '), m;
        if ((m = /ano academico\D*(\d{4})\s*\/\s*(\d{4})/.exec(n(texto)))) { curso = +m[1]; return; }
        if ((m = /^unidad\s*:\s*(.+)$/i.exec(texto))) { cerrarBloque(bloque, alumnos); unidad = m[1].trim(); cols = null; return; }
        if (/^curso\s*:/i.test(texto)) { cerrarBloque(bloque, alumnos); return; }
        var cab = cabeceraDe(l);
        if (cab) { cerrarBloque(bloque, alumnos); cols = cab; return; }
        if (!cols || !unidad) return;
        var paso = cols.length > 1 ? cols[1].c - cols[0].c : 60;
        var limite = cols[0].c - paso / 2;
        var nombres = l.t.filter(function (t) { return t.x < limite && !/^\d+$/.test(t.str); });
        var derecha = l.t.filter(function (t) { return t.x >= limite; });
        var nums = derecha.filter(function (t) { return /^\d+$/.test(t.str); });
        if (derecha.length > nums.length) return;   /* la segunda línea de la cabecera («Días», «Nº Mod Hor.») */
        var nombre = nombres.map(function (t) { return t.str; }).join(' ');
        if (/^(alumno\/a|alumno|alumnado|alumnos|apellidos y nombre|nombre)$/.test(n(nombre))) return;
        if (!nums.length) { if (nombre) bloque.sueltos.push({ y: l.y, texto: nombre }); return; }
        var fila = { y: l.y, unidad: unidad, partes: nombre ? [{ y: l.y, texto: nombre }] : [], meses: {}, total: {} };
        nums.forEach(function (t) {
          var x = t.x + t.ancho / 2, col = masCercana(cols, x), clave = x < col.c ? 'dias' : 'modulos';
          var donde = col.m === 'total' ? fila.total : (fila.meses[col.m] = fila.meses[col.m] || {});
          donde[clave] = +t.str;
        });
        bloque.filas.push(fila);
      });
      cerrarBloque(bloque, alumnos);
    });
    return { curso: curso, alumnos: alumnos };
  }

  /* ---------- cruzar con el alumnado ---------- */

  /* «1º ESO A» y «1º A» son la misma unidad. */
  function claveUnidad(u) { return n(u).replace(/e\.?s\.?o\.?/g, '').replace(/[^a-z0-9]/g, ''); }

  function faltasEn(alumno, meses) {
    return (meses || []).some(function (m) { var f = alumno.meses[m]; return !!f && ((f.dias || 0) > 0 || (f.modulos || 0) > 0); });
  }

  /* `lista`: el alumnado (Datos.cargar ALUMNADO). `meses`: nombres de los meses del oficio. `claveNombre`: ListaPegada.claveNombre.
     Cada fila: { informe, estado: 'bien' | 'varios' | 'no' | 'baja', persona, candidatas, otraUnidad, faltas (bool) }. */
  function cruzar(alumnos, lista, meses, claveNombre) {
    var activos = {}, bajas = {};
    (lista || []).forEach(function (p) {
      var claves = [claveNombre(p.nombre)];
      if (p.nombreNatural) claves.push(claveNombre(p.nombreNatural));
      var mapa = p.matriculado ? activos : bajas;
      claves.forEach(function (k) {
        if (!k) return;
        mapa[k] = mapa[k] || [];
        if (mapa[k].indexOf(p) === -1) mapa[k].push(p);
      });
    });
    return (alumnos || []).map(function (a) {
      var k = claveNombre(a.nombre), c = activos[k] || [];
      var fila = { informe: a, estado: 'bien', persona: null, candidatas: [], otraUnidad: '', faltas: faltasEn(a, meses) };
      if (c.length === 1) fila.persona = c[0];
      else if (c.length > 1) {
        var misma = c.filter(function (p) { return claveUnidad(p.unidad) === claveUnidad(a.unidad); });
        if (misma.length === 1) fila.persona = misma[0]; else { fila.estado = 'varios'; fila.candidatas = c; }
      } else if (bajas[k]) fila.estado = 'baja';
      else fila.estado = 'no';
      if (fila.persona && fila.persona.unidad && claveUnidad(fila.persona.unidad) !== claveUnidad(a.unidad)) fila.otraUnidad = fila.persona.unidad;
      return fila;
    });
  }

  return { MESES: MESES, leer: leer, cruzar: cruzar, claveUnidad: claveUnidad, faltasEn: faltasEn };
})();
window.AbsentismoInformeLeer = AbsentismoInformeLeer;
