/* ============================================================
   solicitud-resolucion.js — SOLICITUD-RESOLUCIÓN «Nos llega y lo devolvemos resuelto»
   (fila 802, docs/802-NOS-LLEGA-Y-LO-DEVOLVEMOS.md; sobre lo que deja «Pasar los tipos al molde nuevo», fila 787).

   Una pasada, una sola vez por centro, al entrar y sin preguntar:
   1. El tipo de documento SOLICITUD-RESOLUCIÓN pasa a «Nos llega y lo devolvemos resuelto»: se registra de entrada, firma
      Dirección, se registra de salida y se envía a «Quien lo pide» por «Correo electrónico». Solo si su recorrido es el de la
      fila 787 (`entra` y `registro`, nada más): si ya se cambió a mano, no se toca.
   2. En la guía de ANULACIÓN MATRÍCULA, la tarea «Firma del director, registro de salida y envío» desaparece y «Recibir la
      solicitud» pasa a llamarse «Recibir y resolver la solicitud». Solo si las dos están tal cual, una detrás de la otra.

   Los asuntos de anulación ya abiertos no cambian. Sin el botón de la fila 787 pulsado (sin su marca), no hace nada y lo vuelve
   a mirar al entrar la vez siguiente. La marca `solicitud-resolucion.json` de `_GESTOR` dice que ya se hizo. Nunca con solo
   consulta ni con un guardado en marcha.
   ============================================================ */
var SolicitudResolucion = (function () {

  var VERSION = 1;
  var MARCA = 'solicitud-resolucion.json';
  var TIPO_DOCUMENTO = 'SOLICITUD-RESOLUCIÓN';
  var TIPO_ASUNTO = 'ANULACIÓN MATRÍCULA';
  var TEXTO_RECIBIR = 'Recibir la solicitud';
  var TEXTO_NUEVO = 'Recibir y resolver la solicitud';
  var TEXTO_VIEJO = 'Firma del director, registro de salida y envío';
  var RECORRIDO = { entra: true, devuelve: true, firma: 'Dirección', registro: true, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Correo electrónico' };
  var corriendo = false;

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function gestor() { return window.App && App.E && App.E.gestor; }
  function dos(x) { return String(x).padStart(2, '0'); }
  function sello() { var d = new Date(); return '' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' + dos(d.getHours()) + dos(d.getMinutes()); }

  /* Función pura. ¿Es el recorrido que dejó la fila 787 (llega y se registra, nada más)? */
  function esElDeLaFila787(r) {
    return !!r && r.entra === true && !r.devuelve && r.registro === true && !r.registroSalida && !r.envia && (!r.firma || r.firma === 'Nadie');
  }

  /* Función pura. La lista de tareas (`listaDeTareas`) de los pasos de una guía, o null. */
  function listaDe(pasos) {
    return (pasos || []).filter(function (p) { return p && p.listaDeTareas && (p.guion || []).length; })[0] || null;
  }

  /* Función pura. Cambia el guion de la lista si las dos tareas están tal cual, una detrás de la otra: devuelve true si lo ha cambiado. */
  function cambiarGuion(guion) {
    for (var i = 0; i + 1 < (guion || []).length; i++) {
      var a = guion[i], b = guion[i + 1];
      if (a && b && a.texto === TEXTO_RECIBIR && n(a.papel) === n(TIPO_DOCUMENTO) && b.texto === TEXTO_VIEJO) {
        a.texto = TEXTO_NUEVO;
        guion.splice(i + 1, 1);
        return true;
      }
    }
    return false;
  }

  /* El recorrido nuevo, con la vía escrita como la tenga el centro. */
  function recorridoNuevo() {
    var r = Object.assign({}, RECORRIDO);
    var via = RecorridoTipo.vias().filter(function (v) { return n(v) === n(RECORRIDO.via); })[0];
    if (via) r.via = via;
    return r;
  }

  async function leerMarca() {
    try { var m = await Carpetas.leerJson(gestor(), MARCA); return (m && m.version >= VERSION) ? m : null; }
    catch (e) { return null; }
  }

  /* 1. El recorrido del tipo de documento. Devuelve true si lo ha cambiado. */
  async function ponerRecorrido() {
    var nombre = (App.E.tiposDocumento || []).filter(function (x) { return n(x) === n(TIPO_DOCUMENTO); })[0];
    if (!nombre || !RecorridoTipo.tiene(nombre)) return false;
    if (!esElDeLaFila787(RecorridoTipo.de(nombre))) return false;   /* ya se cambió a mano: no se toca */
    await RecorridoTipo.poner(nombre, recorridoNuevo());
    return true;
  }

  /* 2. La guía de la anulación. Devuelve true si la ha cambiado. */
  async function ponerGuia() {
    var tipo = (App.E.tipos || []).filter(function (t) { return n(t.tipo) === n(TIPO_ASUNTO); })[0];
    if (!tipo || !window.GuiasDelCentro) return false;
    var g = gestor(), hecho = false;
    var antes = JSON.parse(JSON.stringify(GuiasDelCentro.todas() || {}));
    var lista = listaDe(antes[tipo.tipo]);
    if (!lista || !lista.guion.some(function (t) { return t.texto === TEXTO_VIEJO; })) return false;
    await ColaGuardado.poner('guias.json', async function () {
      var leido = await Carpetas.leerJson(g, 'guias.json');
      var datos = (leido && typeof leido === 'object') ? leido : {};
      var propia = listaDe(datos[tipo.tipo]);
      if (!propia || !cambiarGuion(propia.guion)) return;   /* no están tal cual: no se toca nada */
      await Carpetas.guardarJson(g, 'guias-antes-de-solicitud-resolucion-' + sello() + '.json', antes);
      await Copias.guardar(g, 'guias.json', datos);
      hecho = true;
    });
    if (hecho) await GuiasDelCentro.recargar();
    return hecho;
  }

  /* La pasada entera. `forzar`: aunque la marca esté puesta (la copia de pruebas). Devuelve el resumen, o null si no ha corrido. */
  async function pasada(opciones) {
    var forzar = !!(opciones && opciones.forzar);
    if (corriendo) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return null;
    if (!gestor() || !App.E || !App.E.tipos || !Array.isArray(App.E.tiposDocumento) || !window.RecorridoTipo) return null;
    corriendo = true;
    try {
      if (!forzar && await leerMarca()) return null;
      /* Sin el botón de la fila 787 pulsado en este centro, no hay nada que cambiar: se vuelve a mirar la vez siguiente. */
      if (window.MoldeNuevo && !(await MoldeNuevo.leerMarca())) return null;
      var r = { recorrido: await ponerRecorrido(), guia: await ponerGuia() };
      await Copias.guardar(gestor(), MARCA, { version: VERSION, aplicado: new Date().toISOString(), recorrido: r.recorrido, guia: r.guia });
      if (App.pintarTiposDeDocumento) App.pintarTiposDeDocumento();
      return r;
    } finally {
      corriendo = false;
    }
  }

  /* Al entrar: en segundo plano, nunca con un guardado en marcha; si falla, solo ámbar. */
  var yaMirado = false;
  function alEntrar() {
    if (yaMirado || !window.App || !App.E || !App.E.gestor || !window.Gestor || !Gestor.carpetaGestor()) return;
    yaMirado = true;
    var intentos = 0;
    (function turno() {
      setTimeout(async function () {
        if (window.ColaGuardado && ColaGuardado.hayGuardado() && ++intentos < 10) return turno();
        if (window.Demo && Demo.montando) return turno();
        try { await pasada(); }
        catch (e) { U.accesorio('No he podido poner al día SOLICITUD-RESOLUCIÓN y la guía de la anulación', e); }
      }, 5000);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    VERSION: VERSION, MARCA: MARCA, RECORRIDO: RECORRIDO, TEXTO_NUEVO: TEXTO_NUEVO, TEXTO_VIEJO: TEXTO_VIEJO, pasada: pasada,
    esElDeLaFila787: esElDeLaFila787, cambiarGuion: cambiarGuion,
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.SolicitudResolucion = SolicitudResolucion;
