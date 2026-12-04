/* ============================================================
   facturas-repetidas.js — avisar si llega una factura que ya tenemos (4-dic-2026,
   fila 810, docs/810-FACTURA-REPETIDA.md).

   Una factura es la misma si coinciden el proveedor (su NIF), el número (sin mayúsculas ni
   espacios: «F 118» y «f118» son lo mismo) y el año de su fecha. Si una de las dos no tiene
   fecha, cuenta igual y el aviso dice «(sin fecha)». Se avisa, nunca se impide guardar.

   Qué cuenta como factura guardada, en `App.E.registro.asuntos` (abiertos y cerrados):
     - `ficha.documentos[<nº>].factura = { num, fecha (AAAA-MM-DD), nif }`, de los documentos
       FACTURA guardados con número desde esta fila;
     - `ficha.pedido.factura` (`num`, `f`), el bloque «Pedido y factura» de un asunto COMPRA, con
       el NIF que lleva el tercero del asunto.

   `buscar` y `anotacion` son puras (reciben el registro). `aviso` y `pintarAviso` dibujan.
   ============================================================ */
var FacturasRepetidas = (function () {

  function clave(n) { return String(n == null ? '' : n).toLowerCase().replace(/\s+/g, ''); }
  function limpioNif(v) { return String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }

  /* El año de 'dd/mm/aaaa' o 'aaaa-mm-dd'; '' si no hay fecha. */
  function anio(f) {
    var m = String(f || '').match(/(?:^|\D)(\d{4})-\d{2}-\d{2}|\d{2}\/\d{2}\/(\d{4})/);
    return m ? (m[1] || m[2]) : '';
  }

  /* 'dd/mm/aaaa' -> 'aaaa-mm-dd'; si ya viene en ISO, tal cual; si no se entiende, ''. */
  function aIso(f) {
    f = String(f || '');
    var m = f.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (m) return m[3] + '-' + m[2] + '-' + m[1];
    return /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : '';
  }

  /* El NIF que va al final del tercero de una empresa («Papelería Sur B12345678»); '' si no lo lleva. */
  function nifDelTercero(tercero) {
    var m = String(tercero || '').match(/(?:^|\s)([ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J])\s*$/i);
    return m ? m[1].toUpperCase() : '';
  }

  function nombreDelTercero(tercero) {
    return String(tercero || '').replace(/\s*[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]\s*$/i, '').trim();
  }

  /* Todas las facturas guardadas: [{ asunto, numeroAsunto, proveedor, nif, num, fecha (ISO o ''), doc }]. */
  function guardadas(registro) {
    var salida = [];
    var asuntos = (registro && registro.asuntos) || {};
    Object.keys(asuntos).forEach(function (nombre) {
      var ficha = asuntos[nombre] || {};
      var base = { asunto: nombre, numeroAsunto: ficha.numero || nombre, proveedor: nombreDelTercero(ficha.tercero) };
      var docs = ficha.documentos || {};
      Object.keys(docs).forEach(function (numDoc) {
        var f = docs[numDoc] && docs[numDoc].factura;
        if (f && f.num) salida.push(Object.assign({}, base, { nif: limpioNif(f.nif) || nifDelTercero(ficha.tercero), num: f.num, fecha: aIso(f.fecha), doc: numDoc }));
      });
      var pf = ficha.pedido && ficha.pedido.factura;
      if (pf && pf.num) salida.push(Object.assign({}, base, { nif: nifDelTercero(ficha.tercero), num: pf.num, fecha: aIso(pf.f), doc: '' }));
    });
    return salida;
  }

  /* La primera factura guardada que coincide, o null.
     `excepto` = { asunto, doc, bloque }: en el propio asunto nunca avisa del bloque «Pedido y factura» ni del propio documento (`doc`);
     con `bloque` (se mira desde el bloque) tampoco de ningún documento del propio asunto: solo cuentan los demás asuntos. */
  function buscar(nif, num, fecha, registro, excepto) {
    var n = clave(num), p = limpioNif(nif), a = anio(fecha);
    if (!n || !p) return null;
    excepto = excepto || {};
    var lista = guardadas(registro);
    for (var i = 0; i < lista.length; i++) {
      var g = lista[i];
      if (g.nif !== p || clave(g.num) !== n) continue;
      if (excepto.asunto && g.asunto === excepto.asunto && (!g.doc || excepto.bloque || g.doc === excepto.doc)) continue;
      var ga = anio(g.fecha);
      if (a && ga && a !== ga) continue;
      return g;
    }
    return null;
  }

  /* Lo que se apunta del documento al guardarlo: { num, fecha, nif } o null sin número. */
  function anotacion(num, fecha, nif) {
    var n = String(num == null ? '' : num).trim();
    return n ? { num: n, fecha: aIso(fecha), nif: limpioNif(nif) } : null;
  }

  /* La fecha del aviso, como en el resto de la app («12-nov-2026»), o «(sin fecha)». */
  function fechaDelAviso(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m && window.U && U.fechaCorta ? (U.fechaCorta(m[3] + '/' + m[2] + '/' + m[1]) || '(sin fecha)') : '(sin fecha)';
  }

  /* La línea roja: «Factura repetida: la F-118 de Papelería Sur ya está en A26-0412 (12-nov-2026)». El número del asunto se pulsa. */
  function aviso(c, numeroEscrito) {
    var div = document.createElement('div');
    div.className = 'factura-repetida';
    div.setAttribute('role', 'alert');
    div.appendChild(document.createTextNode('Factura repetida: la ' + (numeroEscrito || c.num) + (c.proveedor ? ' de ' + c.proveedor : '') + ' ya está en '));
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton-enlace factura-repetida-asunto';
    b.textContent = c.numeroAsunto;
    b.onclick = function (ev) {
      if (ev) ev.stopPropagation();
      if (!window.Navegacion || !Navegacion.abrirAbierto(c.asunto)) U.aviso('No encuentro ese asunto entre los abiertos. Pulsa Recargar.', 'ambar');
    };
    div.appendChild(b);
    div.appendChild(document.createTextNode(' (' + fechaDelAviso(c.fecha) + ')'));
    return div;
  }

  /* Pone (o quita) el aviso dentro de `caja`, buscando entre las facturas guardadas. Devuelve la coincidencia. */
  function pintarAviso(caja, nif, num, fecha, excepto) {
    if (!caja) return null;
    var c = buscar(nif, num, fecha, window.App && App.E && App.E.registro, excepto);
    caja.innerHTML = '';
    if (c) caja.appendChild(aviso(c, String(num || '').trim()));
    return c;
  }

  /* La coincidencia de lo que ha leído `LectorDocumentos.analizar` (`analisis.factura`), o null. */
  function deAnalisis(analisis) {
    var f = analisis && analisis.factura;
    return f ? buscar(f.nif, f.numero, f.fecha, window.App && App.E && App.E.registro) : null;
  }

  return { deAnalisis: deAnalisis, buscar: buscar, anotacion: anotacion, aviso: aviso, pintarAviso: pintarAviso, guardadas: guardadas,
    clave: clave, anio: anio, aIso: aIso, nifDelTercero: nifDelTercero, nombreDelTercero: nombreDelTercero };
})();
window.FacturasRepetidas = FacturasRepetidas;
