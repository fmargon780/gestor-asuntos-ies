/* ============================================================
   listado-pago-protege.js — lo que el listado para el pago de la AITE no deja romper (fila 1033,
   docs/1033-LISTADO-PARA-EL-PAGO-AITE.md).

   - Quitar un dato que usa el listado (curso, cuenta, importe, kilómetros y fecha de la transferencia): la app no deja, ni en los
     ajustes del tipo ni en la lista de campos del centro, y dice el motivo. Cambiarle el nombre sí se puede y el listado sigue
     funcionando (todo se guarda por id de campo, nunca por el nombre).
   - Un asunto colectivo con algún listado no se puede borrar ni unir a otro («Tiene listados de pago»).
   - Si dos campos se unen, el listado pasa a usar el que se queda (si se renombra el tipo de los beneficiarios, el listado le sigue: js/tipos-nombre.js).
   Se engancha en js/ajustes-tipo-datos.js, js/campos-lista.js (`usos`), js/campos-lista-detalle.js, js/campos-catalogo.js,
   js/campos-cambiar-aplicar.js, js/papelera.js, js/unir-asuntos-unir.js y js/tipos-nombre.js.
   ============================================================ */
var ListadoPagoProtege = (function () {

  var MOTIVO = 'No se puede quitar: lo usa el listado para el pago';
  var USO = 'Listado para el pago';

  function D() { return window.ListadoPagoDatos; }

  /* ¿Este dato (por su id de campo propio) lo usa el listado? */
  function usaListado(idPropio) { return !!(idPropio && D() && D().idsEnUso()[idPropio]); }

  /* El motivo por el que no se puede quitar `entrada` ({ origen, id }) del tipo `tipo`, o ''. Vale para el colectivo y para el de los beneficiarios. */
  function motivoDeQuitar(tipo, entrada) {
    if (!D() || !entrada || entrada.origen !== 'propio') return '';
    var tipos = D().tiposConListado().filter(function (t) { return t.tipo === tipo || t.listadoPago.tipoBeneficiario === tipo; });
    return tipos.some(function (t) { return D().CLAVES.some(function (k) { return t.listadoPago[k] === entrada.id; }); }) ? MOTIVO : '';
  }

  /* El asunto tiene listados de pago hechos. */
  function tieneListados(ficha) { return !!(ficha && Array.isArray(ficha.listadosPago) && ficha.listadosPago.length); }
  function fichaDeAsunto(a) { return (a && a.nombre && App.E.registro && App.E.registro.asuntos && App.E.registro.asuntos[a.nombre]) || (a && a.ficha) || {}; }

  /* Para borrar o unir: el texto que lo impide, o ''. `lista`: asuntos. */
  function motivoDeBorrarOUnir(lista) {
    return (lista || []).some(function (a) { return tieneListados(fichaDeAsunto(a)); }) ? 'Tiene listados de pago: no se puede borrar ni unir a otro asunto mientras los tenga.' : '';
  }

  /* Dos campos se han unido: el listado usa el que se queda. `queda` y `va`: los campos como los entrega «Unir» (propioId o origen/id). */
  function idDe(c) { return c ? (c.propioId || (c.origen === 'propio' ? c.id : '') || '') : ''; }
  async function alUnirCampos(queda, va) {
    var q = idDe(queda), v = idDe(va);
    if (!q || !v || !D()) return;
    var cambia = false;
    D().tiposConListado().forEach(function (t) { D().CLAVES.forEach(function (k) { if (t.listadoPago[k] === v) { t.listadoPago[k] = q; cambia = true; } }); });
    if (cambia) await App.guardarTipos();
  }

  return { MOTIVO: MOTIVO, USO: USO, usaListado: usaListado, motivoDeQuitar: motivoDeQuitar, tieneListados: tieneListados, motivoDeBorrarOUnir: motivoDeBorrarOUnir,
    alUnirCampos: alUnirCampos };
})();
window.ListadoPagoProtege = ListadoPagoProtege;
