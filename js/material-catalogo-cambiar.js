/* ============================================================
   material-catalogo-cambiar.js — corregir el catálogo (fila 801, docs/792-CORREGIR-EL-CATALOGO.md):
   los botones «Cambiar…», «Dejar de comprarlo» / «Volver a comprarlo» y «Borrar» de un artículo, y
   «Borrar la categoría» (desde el cuadro «Cambiar la categoría»). La lógica pura está en
   js/material-datos.js; los cuadros de cambiar, en js/material-catalogo.js.
   ============================================================ */
(function () {

  var esc = function (s) { return U.escapar(s); };

  async function guardar(hacer, fallo) {
    try { return await Material.cambiarCatalogo(hacer); }
    catch (e) { U.fallo(fallo, e); return null; }
  }

  async function dejar(a) {
    var nombre = Material.nombreDe(Material.estado.cat, a);
    var ok = await U.preguntar('Dejar de comprarlo', '<p>¿Dejar de comprar «' + esc(nombre) + '»? Ya no saldrá al apuntar lo que falta. Sus precios y pedidos se conservan.</p>', 'Dejar de comprarlo');
    if (!ok) return;
    var r = await guardar(function (d) { return Material.ponerBaja(d, a.id, true); }, 'No he podido dejar de comprarlo');
    if (!r) return;
    if (!r.ok) { U.aviso(r.error, 'ambar'); return; }
    U.aviso('«' + nombre + '» ya no se compra.');
    await Material.recargar();
  }

  async function volver(a) {
    var r = await guardar(function (d) { return Material.ponerBaja(d, a.id, false); }, 'No he podido volver a comprarlo');
    if (!r) return;
    if (!r.ok) { U.aviso(r.error, 'ambar'); return; }
    U.aviso('«' + Material.nombreDe(Material.estado.cat, a) + '» vuelve a comprarse.');
    await Material.recargar();
  }

  async function borrar(a) {
    var nombre = Material.nombreDe(Material.estado.cat, a), precios, falta;
    try { precios = await Material.leerPrecios(); falta = await Material.leerFalta(); }
    catch (e) { U.fallo('No he podido mirar si tiene precios o pedidos', e); return; }
    var asuntos = (window.App && App.E && App.E.registro && App.E.registro.asuntos) || {};
    if (Material.tieneUso(a.id, precios, asuntos)) {
      U.aviso('Ya tiene precios o pedidos: mejor «Dejar de comprarlo», que conserva lo que ya hay.', 'ambar');
      return;
    }
    var lineas = Material.lineasDe(falta, a.id);
    var ok = await U.preguntar('Borrar el artículo', '<p>¿Borrar «' + esc(nombre) + '»? No se puede deshacer.</p>' +
      (lineas.length ? '<p>También se quitará de «Lo que falta».</p>' : ''), 'Borrar');
    if (!ok) return;
    var r = await guardar(function (d) { return Material.borrarArticulo(d, a.id); }, 'No he podido borrarlo');
    if (!r) return;
    if (!r.ok) { U.aviso(r.error, 'ambar'); return; }
    if (lineas.length) {
      try { await Material.cambiarFalta(function (d) { Material.quitar(d, Material.lineasDe(d, a.id).map(function (l) { return l.id; })); return { ok: true }; }); }
      catch (e) { U.fallo('No he podido quitarlo de «Lo que falta»', e); }
    }
    Material.Catalogo.elegir(a.cat, '');
    U.aviso('Borrado «' + nombre + '».');
    await Material.recargar();
  }

  async function borrarCategoria(c) {
    var ok = await U.preguntar('Borrar la categoría', '<p>¿Borrar la categoría «' + esc(c.nombre) + '»?</p>', 'Borrar');
    if (!ok) return;
    var r = await guardar(function (d) { return Material.borrarCategoria(d, c.id); }, 'No he podido borrar la categoría');
    if (!r) return;
    if (!r.ok) { U.aviso(r.error, 'ambar'); return; }
    Material.Catalogo.elegir('', '');
    U.aviso('Borrada la categoría «' + c.nombre + '».');
    await Material.recargar();
  }

  Material.Corregir = {
    borrarCategoria: borrarCategoria,
    articulo: function (que, id) {
      var a = Material.articuloDe(Material.estado.cat, id);
      if (!a) return Promise.resolve();
      if (que === 'cambiar') return Material.altaArticulo({ articulo: id });
      if (que === 'dejar') return dejar(a);
      if (que === 'volver') return volver(a);
      return borrar(a);
    }
  };
})();
