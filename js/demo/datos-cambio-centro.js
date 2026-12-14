/* ============================================================
   demo/datos-cambio-centro.js — lo que necesita la fila 809 (docs/809-CAMBIO-CENTRO.md, el expediente de cambio de centro como
   medida disciplinaria) en la copia de pruebas, solo con `?demo=1&auto=1&cambiocentro=1`:
     - el tipo «Expediente de cambio de centro docente» (CAMBIO CENTRO, alumnado) como está en un centro antes de la fila: DESACTIVADO,
       con una guía de tres hitos y un asunto abierto suyo (Gallardo Reyes, Vera), que sigue con sus hitos;
     - los tipos de documento ACUERDO (sin recorrido) y OFICIO, y la marca de la pasada de la fila 787 (sin ella el paquete espera);
     - al acabar de montar: la pasada del paquete `cambio-centro` y dos asuntos nuevos del tipo (Castro Reina, Noa y Delgado Prieto, Iker).
   Todo inventado. `Demo.cambioCentro.construir({ crearAsunto, hace })` y `Demo.cambioCentro.alAcabar()` los llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var TIPO = 'Expediente de cambio de centro docente';
  var o = null;

  function pedido() { return /(?:^|[?&])cambiocentro=1(?:&|$)/.test(location.search); }

  async function construir(opciones) {
    if (!pedido()) return;
    o = opciones;
    var tipo = await App.crearTipo({ nombre: TIPO, categoria: 'ALUMNADO', nombreCorto: 'CAMBIO CENTRO', sinHitos: false });
    await GuiasDelCentro.guardarPasos(TIPO, Guias.normalizar([
      { id: 'cc-1', titulo: 'Acordar el inicio del expediente', cuerpo: '<p>Con el instructor nombrado.</p>', responsable: 'yo' },
      { id: 'cc-2', titulo: 'Instruir el expediente', cuerpo: '<p>Alegaciones y propuesta.</p>', responsable: 'yo' },
      { id: 'cc-3', titulo: 'Resolver', cuerpo: '<p>La Dirección resuelve.</p>', responsable: 'yo' }
    ]));
    await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Gallardo Reyes, Vera', id: '2100008' }), o.hace(20), { abiertoEl: o.hace(20) + 'T09:00:00.000Z' });
    tipo.desactivado = true;   /* como está en un centro antes de la fila: apagado */
    await App.guardarTipos();
    ['ACUERDO', 'OFICIO'].forEach(function (d) { if (App.E.tiposDocumento.indexOf(d) === -1) App.E.tiposDocumento.push(d); });
    await App.guardarTiposDocumento();
    await Copias.guardar(Gestor.carpetaGestor(), 'molde-nuevo.json', { version: 1, aplicado: new Date().toISOString() });
  }

  /* Ya montado todo lo demás: la pasada y los dos asuntos nuevos. */
  async function alAcabar() {
    if (!pedido() || !window.CambioCentro || !o) return;
    var r = null;
    for (var i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) {   /* la pasada espera a que no haya un guardado en marcha */
      r = await CambioCentro.pasada({ forzar: true });
      if (!(r && r.estado === 'hecho')) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    if (!r || r.estado !== 'hecho') return;
    var tipo = App.E.tipos.filter(function (t) { return t.tipo === TIPO; })[0];
    var casos = [['Castro Reina, Noa', '2100004'], ['Delgado Prieto, Iker', '2100005']];
    for (var k = 0; k < casos.length; k++) {
      await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: casos[k][0], id: casos[k][1] }), o.hace(0), { abiertoEl: new Date().toISOString(), datos: { campos: {} } });
    }
    U.aviso(CambioCentro.textoAviso(r), 'bueno');
  }

  window.Demo = window.Demo || {};
  window.Demo.cambioCentro = { construir: construir, alAcabar: alAcabar };
})();
