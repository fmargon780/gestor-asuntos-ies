/* ============================================================
   demo/datos-baja-peticion.js — lo que necesita la fila 807 (docs/807-BAJA-A-PETICION.md, la baja de matrícula que pide el
   alumno) en la copia de pruebas, solo con `?demo=1&auto=1&bajapeticion=1` (o `&bajafallecimiento=1`, que añade lo de la fila 844):
     - el tipo «BAJA» de antes (alumnado, con su guía de tres hitos) y un asunto abierto suyo, que sigue con sus hitos;
     - los tipos de documento SOLICITUD-RESOLUCIÓN (con el recorrido «Nos llega y lo devolvemos resuelto» de la fila 802),
       ANEXO y CERTIFICADO, y la marca de la pasada de la fila 802 (sin ella el paquete espera);
     - al acabar de montar: la pasada de la fila 592 (el tipo pasa a «Baja de matrícula»), la del paquete de la fila 807 y
       tres asuntos nuevos: una baja a petición de un alumno de ESO, otra de uno de Bachillerato y un traslado al extranjero;
       y, solo con `&bajafallecimiento=1` (fila 844), la pasada de la baja por fallecimiento con dos asuntos más: uno con el protocolo de absentismo «Sí» y otro con «No».
   Todo inventado. `Demo.bajaPeticion.construir({ crearTipoConGuia, crearAsunto, hace })` y `Demo.bajaPeticion.alAcabar()` los
   llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var TIPO = 'Baja de matrícula';
  var RECORRIDO_SOLICITUD = { entra: true, devuelve: true, firma: 'Dirección', registro: true, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Correo electrónico' };
  var o = null;

  function pedido() { return /(?:^|[?&])(?:bajapeticion|bajafallecimiento)=1(?:&|$)/.test(location.search); }
  function pedidoFallecimiento() { return /(?:^|[?&])bajafallecimiento=1(?:&|$)/.test(location.search); }   /* fila 844 */

  async function construir(opciones) {
    if (!pedido()) return;
    o = opciones;
    var tipo = await o.crearTipoConGuia('BAJA', 'ALUMNADO', [
      { id: 'bp-1', titulo: 'Registrar el motivo de la baja', cuerpo: '<p>Traslado, fin de escolarización u otro.</p>', responsable: 'yo' },
      { id: 'bp-2', titulo: 'Dar la baja en Séneca', cuerpo: '<p>Con su fecha y su motivo.</p>', responsable: 'yo' },
      { id: 'bp-3', titulo: 'Comunicar a la tutoría', cuerpo: '<p>Que sepa que ya no está en el grupo.</p>', responsable: 'yo' }
    ], null);
    await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Delgado Prieto, Iker', id: '2100005' }), o.hace(20), { abiertoEl: o.hace(20) + 'T09:00:00.000Z' });
    ['SOLICITUD-RESOLUCIÓN', 'ANEXO', 'CERTIFICADO'].forEach(function (d) { if (App.E.tiposDocumento.indexOf(d) === -1) App.E.tiposDocumento.push(d); });
    await App.guardarTiposDocumento();
    if (window.RecorridoTipo) await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', RECORRIDO_SOLICITUD);
    await Copias.guardar(Gestor.carpetaGestor(), 'solicitud-resolucion.json', { version: 1, aplicado: new Date().toISOString(), recorrido: true, guia: false });
  }

  /* Ya montado todo lo demás: las dos pasadas y los tres asuntos nuevos. */
  async function alAcabar() {
    if (!pedido() || !window.BajaAPeticion || !o) return;
    var antes = null;
    for (var j = 0; j < 40 && !antes; j++) {   /* la pasada de la fila 592 también espera a que no haya un guardado en marcha */
      antes = await BajaMatricula.pasada({ forzar: true });
      if (!antes) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    var r = null;
    for (var i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) {   /* la pasada espera a que no haya un guardado en marcha */
      r = await BajaAPeticion.pasada({ forzar: true });
      if (!(r && r.estado === 'hecho')) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    if (!r || r.estado !== 'hecho') return;
    var tipo = App.E.tipos.filter(function (t) { return t.tipo === TIPO; })[0];
    var casos = [['Aguilar Ponce, Marina', '2100001', 'A petición del alumno'], ['Fuentes Calvo, Rubén', '2100007', 'A petición del alumno'], ['Castro Reina, Noa', '2100004', 'Traslado al extranjero']];
    var motivo = App.E.campos.propios.filter(function (p) { return p.nombre === 'Motivo de la baja'; })[0];
    var clave = Campos.claveDeCampo({ origen: 'propio', id: motivo.id });   /* la ficha guarda { <clave>: { valor, enNombre } } */
    for (var k = 0; k < casos.length; k++) {
      var campos = {}; campos[clave] = { valor: casos[k][2], enNombre: false };
      await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: casos[k][0], id: casos[k][1] }), o.hace(0), {
        abiertoEl: new Date().toISOString(), datos: { campos: campos }
      });
    }
    /* Fila 844: la baja por fallecimiento, encima de la anterior: un asunto con protocolo «Sí» y otro con protocolo «No». */
    if (window.BajaFallecimiento && pedidoFallecimiento()) {
      var f = null;
      for (var m = 0; m < 40 && !(f && f.estado === 'hecho'); m++) {
        f = await BajaFallecimiento.pasada({ forzar: true });
        if (!(f && f.estado === 'hecho')) await new Promise(function (ok) { setTimeout(ok, 250); });
      }
      if (f && f.estado === 'hecho') {
        var prot = App.E.campos.propios.filter(function (p) { return p.nombre === 'Protocolo de absentismo iniciado'; })[0];
        var claveProt = Campos.claveDeCampo({ origen: 'propio', id: prot.id });
        var fallecidos = [['Herrera Lozano, Diego', '2100009', 'Sí'], ['Ibarra Nieto, Sara', '2100010', 'No']];
        for (var q = 0; q < fallecidos.length; q++) {
          var cf = {}; cf[clave] = { valor: 'Fallecimiento', enNombre: false }; cf[claveProt] = { valor: fallecidos[q][2], enNombre: false };
          await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: fallecidos[q][0], id: fallecidos[q][1] }), o.hace(0), {
            abiertoEl: new Date().toISOString(), datos: { campos: cf }
          });
        }
      }
    }
    U.aviso(BajaAPeticion.textoAviso(r), 'bueno');
  }

  window.Demo = window.Demo || {};
  window.Demo.bajaPeticion = { construir: construir, alAcabar: alAcabar };
})();
