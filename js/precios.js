/* ============================================================
   precios.js — la lista de precios de lo que se cobra (fila 943, docs/943-COBRAR-CON-LISTA-DE-PRECIOS.md).
   Parte pura, sin pantalla ni disco: el guardado es js/precios-guardado.js y la ventana de Ajustes js/precios-ventana.js.

   `_GESTOR/precios.json`: { version: 1, conceptos: [{ id, nombre, activo, precios: [{ id, desde (AAAA-MM-DD), precio (número), usado? }] }], borrados: [ids] }.
   Un precio nunca se borra al subirlo: se añade otra línea con su fecha «desde». El precio de una fecha es el de la línea con la fecha
   «desde» más reciente que no pase de ella. Una línea que ya usó un cobro (`usado`) no se cambia ni se borra; un concepto con alguna línea
   usada no se borra (se deja de cobrar con «Ya no se cobra», y conserva su historia). Nada del centro en el código: los conceptos los escribe el centro.
   ============================================================ */
var Precios = (function () {

  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function norm(t) { return (window.U && U.normalizar) ? U.normalizar(String(t || '')) : String(t || '').toLowerCase().trim(); }
  function nuevoId(p) { return (window.U && U.nuevoId) ? U.nuevoId(p) : p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function hoy() { return (window.U && U.hoyIso && U.hoyIso()) || ''; }
  function dia(t) { return /^\d{4}-\d{2}-\d{2}/.test(String(t || '')) ? String(t).slice(0, 10) : ''; }
  function numero(n) { var v = typeof n === 'number' ? n : parseFloat(String(n == null ? '' : n).replace(',', '.')); return isNaN(v) || !isFinite(v) || v < 0 ? null : Math.round(v * 100) / 100; }

  function partida() { return { version: 1, conceptos: [], borrados: [] }; }

  function normalizar(leido) {
    if (!leido || !Array.isArray(leido.conceptos)) return partida();
    var borrados = (Array.isArray(leido.borrados) ? leido.borrados : []).filter(function (x) { return typeof x === 'string'; });
    var vistos = {};
    function id(i, p) { var v = i || nuevoId(p); while (vistos[v]) v = nuevoId(p); vistos[v] = true; return v; }
    var conceptos = [];
    leido.conceptos.forEach(function (c) {
      var nombre = String((c && c.nombre) || '').trim();
      if (!nombre || (c.id && borrados.indexOf(c.id) !== -1)) return;
      var precios = [];
      ((c && c.precios) || []).forEach(function (p) {
        var v = numero(p && p.precio), d = dia(p && p.desde);
        if (v == null || !d) return;
        var x = { id: id(p.id, 'pr'), desde: d, precio: v };
        if (p.usado) x.usado = true;
        precios.push(x);
      });
      precios.sort(function (a, b) { return a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0; });
      conceptos.push({ id: id(c.id, 'cn'), nombre: nombre, activo: c.activo !== false, precios: precios });
    });
    return { version: 1, conceptos: conceptos, borrados: borrados };
  }

  var cache = null;
  function datos() { return cache || partida(); }
  function poner(d) { cache = normalizar(d); return cache; }

  function concepto(d, id) { return (d.conceptos || []).filter(function (c) { return c.id === id; })[0] || null; }
  function activos(d) { return (d.conceptos || []).filter(function (c) { return c.activo; }); }
  /* Un concepto por lo que se escribe (sin mayúsculas ni tildes); null si no es ninguno de los activos. */
  function dePalabras(d, texto) { var t = norm(texto); return t ? activos(d).filter(function (c) { return norm(c.nombre) === t; })[0] || null : null; }
  /* Los conceptos (también los que ya no se cobran) con nombre parecido a `nombre`; `salvo`: el id que no cuenta (al renombrar). */
  function parecidos(d, nombre, salvo) {
    var lista = (d.conceptos || []).filter(function (c) { return c.id !== salvo; });
    return window.ListaNuevo ? ListaNuevo.buscarParecidos(nombre, lista) : lista.filter(function (c) { return norm(c.nombre) === norm(nombre); });
  }

  /* La línea de precio que vale en `fecha` (la de «desde» más reciente que no pasa de ella); null si no hay. */
  function vigente(c, fecha) {
    var f = dia(fecha) || hoy(), v = null;
    ((c && c.precios) || []).forEach(function (p) { if (p.desde <= f && (!v || p.desde >= v.desde)) v = p; });
    return v;
  }
  function usadaLinea(p) { return !!(p && p.usado); }
  function conUsos(c) { return !!(c && c.precios.some(usadaLinea)); }

  /* ---------- cambios: cada uno devuelve el mapa nuevo (copia) o { error } ---------- */

  function cambiar(d, hacer) { var n = copia(d); var r = hacer(n); return r && r.error ? r : normalizar(n); }

  function anadirConcepto(d, nombre, precio, desde) {
    nombre = String(nombre || '').trim();
    if (!nombre) return { error: 'Escribe el nombre del concepto.' };
    var p = numero(precio);
    if (String(precio == null ? '' : precio).trim() && p == null) return { error: 'El precio no es un número: escríbelo como 1,12.' };
    var id = nuevoId('cn');
    var n = cambiar(d, function (m) { m.conceptos.push({ id: id, nombre: nombre, activo: true, precios: p == null ? [] : [{ id: nuevoId('pr'), desde: dia(desde) || hoy(), precio: p }] }); });
    if (n.error) return n;
    n._nuevo = id;
    return n;
  }

  function anadirPrecio(d, idC, precio, desde) {
    var p = numero(precio);
    if (p == null) return { error: 'Escribe el precio como 1,12.' };
    var f = dia(desde) || hoy();
    return cambiar(d, function (m) {
      var c = concepto(m, idC);
      if (!c) return { error: 'Ese concepto ya no está.' };
      /* Una fecha que ya tiene precio lo cambia solo si ningún cobro lo usó. */
      var igual = c.precios.filter(function (x) { return x.desde === f; })[0];
      if (igual && usadaLinea(igual)) return { error: 'Ya se ha cobrado con el precio de esa fecha; elige otra fecha.' };
      if (igual) igual.precio = p; else c.precios.push({ id: nuevoId('pr'), desde: f, precio: p });
    });
  }

  var AVISO_USADO = 'Ya se ha cobrado con este precio; añade un precio nuevo con su fecha.';
  function cambiarPrecio(d, idC, idP, precio, desde) {
    var p = numero(precio), f = dia(desde);
    if (p == null || !f) return { error: 'Escribe el precio como 1,12 y la fecha desde la que vale.' };
    return cambiar(d, function (m) {
      var c = concepto(m, idC), x = c && c.precios.filter(function (q) { return q.id === idP; })[0];
      if (!x) return { error: 'Esa línea ya no está.' };
      if (usadaLinea(x)) return { error: AVISO_USADO };
      if (c.precios.some(function (q) { return q.id !== idP && q.desde === f; })) return { error: 'Ya hay un precio con esa fecha.' };
      x.precio = p; x.desde = f;
    });
  }

  function borrarPrecio(d, idC, idP) {
    return cambiar(d, function (m) {
      var c = concepto(m, idC), x = c && c.precios.filter(function (q) { return q.id === idP; })[0];
      if (!x) return { error: 'Esa línea ya no está.' };
      if (usadaLinea(x)) return { error: AVISO_USADO };
      c.precios = c.precios.filter(function (q) { return q.id !== idP; });
    });
  }

  function renombrar(d, idC, nombre) {
    nombre = String(nombre || '').trim();
    if (!nombre) return { error: 'Escribe el nombre del concepto.' };
    return cambiar(d, function (m) { var c = concepto(m, idC); if (!c) return { error: 'Ese concepto ya no está.' }; c.nombre = nombre; });
  }

  function activar(d, idC, si) {
    return cambiar(d, function (m) { var c = concepto(m, idC); if (!c) return { error: 'Ese concepto ya no está.' }; c.activo = !!si; });
  }

  function borrarConcepto(d, idC) {
    return cambiar(d, function (m) {
      var c = concepto(m, idC);
      if (!c) return { error: 'Ese concepto ya no está.' };
      if (conUsos(c)) return { error: 'Ya se ha cobrado con este concepto: no se puede borrar. Usa «Ya no se cobra».' };
      m.conceptos = m.conceptos.filter(function (x) { return x.id !== idC; });
      m.borrados = (m.borrados || []).concat([idC]);
    });
  }

  /* El cobro usó esta línea: ya no se cambia ni se borra. */
  function marcarUsado(d, idC, idP) {
    return cambiar(d, function (m) { var c = concepto(m, idC), x = c && c.precios.filter(function (q) { return q.id === idP; })[0]; if (x) x.usado = true; });
  }

  return { partida: partida, normalizar: normalizar, datos: datos, poner: poner, concepto: concepto, activos: activos, dePalabras: dePalabras, parecidos: parecidos,
           vigente: vigente, conUsos: conUsos, usadaLinea: usadaLinea, numero: numero, anadirConcepto: anadirConcepto, anadirPrecio: anadirPrecio, cambiarPrecio: cambiarPrecio,
           borrarPrecio: borrarPrecio, renombrar: renombrar, activar: activar, borrarConcepto: borrarConcepto, marcarUsado: marcarUsado, AVISO_USADO: AVISO_USADO };
})();
window.Precios = Precios;
