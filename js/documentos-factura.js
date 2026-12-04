/* ============================================================
   documentos-factura.js — la casilla «Nº de factura» del cuadro del nombre de un documento
   (4-dic-2026, fila 810, docs/810-FACTURA-REPETIDA.md).

   Solo sale cuando el tipo de documento elegido es FACTURA. Va rellena con el número que se
   lee del PDF (o con el que ya tenía el documento), se puede corregir o dejar vacía, y debajo
   sale el aviso rojo si ya hay una factura igual guardada (js/facturas-repetidas.js). Se
   puede guardar igual. Al guardar, el número se apunta en la ficha del documento
   (`ficha.documentos[<nº>].factura = { num, fecha, nif }`) y, en un asunto COMPRA con
   «Pedido y factura», pasa a su «Nº» si estaba vacío.

   Se engancha a `js/documentos-formulario.js` (`html()` dentro del cuadro, `montar()` al
   terminar de pintarlo) y a `js/documentos-guardar.js` (`paraLaFicha()`, `alGuardar()`).
   ============================================================ */
var DocumentoFactura = (function () {

  var estado = { nif: '', fecha: '', turno: 0 };

  function $(id) { return document.getElementById(id); }
  function N() { return Documentos._interno; }

  function esFactura(tipo) { return window.U && U.normalizar(tipo || '') === 'factura'; }
  function tipoActual() { var sel = $('doc-tipo'); return sel ? N().tipoElegido() : ''; }

  function html() {
    return '<div id="doc-factura" class="oculto">' +
      '<label class="etiqueta">Nº de factura <span class="suave">(opcional)</span></label>' +
      '<input id="doc-factura-num" class="campo" autocomplete="off">' +
      '<div id="doc-factura-aviso"></div>' +
    '</div>';
  }

  /* El NIF del proveedor: el del tercero del asunto si lo lleva (es el proveedor de verdad); si no, el leído del PDF. */
  function nifDelAsunto() {
    var a = N().asuntoActual, ficha = a && window.App && App.E && App.E.registro && App.E.registro.asuntos[a.nombre];
    return FacturasRepetidas.nifDelTercero(ficha && ficha.tercero);
  }

  function datosGuardados(opciones) {
    var a = N().asuntoActual, ficha = a && App.E.registro && App.E.registro.asuntos[a.nombre];
    return (ficha && ficha.documentos && opciones.numeroDoc && ficha.documentos[opciones.numeroDoc] && ficha.documentos[opciones.numeroDoc].factura) || null;
  }

  async function leerDelPdf(opciones, fichero) {
    if (opciones.propuesta && opciones.propuesta.factura) return opciones.propuesta.factura;
    if (!fichero || !/\.pdf$/i.test(opciones.nombreActual || '') || !window.RegistroLector || !window.LectorDocumentos) return null;
    var texto = await RegistroLector.textoDe(fichero, 5);
    if (!texto) return null;
    var ctx = {};
    try { ctx = await ContextoDocumentos.delCentro(); } catch (e) { ctx = {}; }
    return LectorDocumentos.analizar(texto, ctx).factura || null;
  }

  function actualizarAviso() {
    var caja = $('doc-factura-aviso'), num = $('doc-factura-num');
    if (!caja || !num) return;
    var a = N().asuntoActual, opciones = N().ultimasOpciones || {};
    var fecha = estado.fecha || ($('doc-fecha') && $('doc-fecha').value) || '';
    FacturasRepetidas.pintarAviso(caja, estado.nif, num.value, fecha, { asunto: a && a.nombre, doc: opciones.numeroDoc || '' });
  }

  function mostrar() {
    var caja = $('doc-factura');
    if (caja) caja.classList.toggle('oculto', !esFactura(tipoActual()));
  }

  /* Al terminar de pintar el cuadro. La lectura del PDF no bloquea: la casilla sale ya y se rellena cuando llegue. */
  async function montar(opciones, fichero) {
    var num = $('doc-factura-num');
    if (!num) return;
    var mio = ++estado.turno;
    estado.nif = nifDelAsunto();
    estado.fecha = '';
    var guardada = datosGuardados(opciones);
    if (guardada) { num.value = guardada.num || ''; estado.fecha = guardada.fecha || ''; estado.nif = estado.nif || guardada.nif || ''; }
    var retardo = null;
    num.oninput = function () { clearTimeout(retardo); retardo = setTimeout(actualizarAviso, 200); };
    var fe = $('doc-fecha');
    if (fe) fe.addEventListener('change', actualizarAviso);
    $('doc-tipo').addEventListener('change', mostrar);
    mostrar();
    actualizarAviso();
    if (guardada) return;
    try {
      var leida = await leerDelPdf(opciones, fichero);
      if (mio !== estado.turno || !leida || !$('doc-factura-num') || $('doc-factura-num').value) return;
      $('doc-factura-num').value = leida.numero;
      estado.fecha = FacturasRepetidas.aIso(leida.fecha);
      estado.nif = estado.nif || leida.nif || '';
      actualizarAviso();
    } catch (e) { /* mejor esfuerzo: sin lectura, la casilla queda vacía */ }
  }

  /* Lo que se apunta en la ficha del documento: { num, fecha, nif }; null si había y se vació; undefined si no hay nada que tocar. */
  function paraLaFicha(opciones) {
    var num = $('doc-factura-num');
    var hay = num && esFactura(tipoActual()) ? FacturasRepetidas.anotacion(num.value, estado.fecha || ($('doc-fecha') && $('doc-fecha').value), estado.nif) : null;
    if (hay) return hay;
    return datosGuardados(opciones) ? null : undefined;
  }

  /* Un asunto COMPRA con «Pedido y factura»: el número pasa al «Nº» de la factura del bloque, solo si estaba vacío. */
  async function alGuardar(asunto, factura) {
    if (!factura || !factura.num || !asunto) return false;
    var ficha = App.E.registro && App.E.registro.asuntos[asunto.nombre];
    if (!ficha || !ficha.pedido || !Array.isArray(ficha.pedido.lineas) || !ficha.pedido.lineas.length) return false;
    var puesto = false;
    await Material.FacturaGuardar.cambiarPedido(asunto.nombre, function (p) {
      p.factura = Object.assign({ num: '', f: '', base: '', iva: '', tot: '' }, p.factura);
      if (!String(p.factura.num || '').trim()) { p.factura.num = factura.num; puesto = true; }
    });
    if (puesto && window.FacturaFicha) FacturaFicha.repintar();
    return puesto;
  }

  return { html: html, montar: montar, paraLaFicha: paraLaFicha, alGuardar: alGuardar, esFactura: esFactura };
})();
window.DocumentoFactura = DocumentoFactura;
