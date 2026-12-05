/* ============================================================
   demo/datos-anulacion-traslado.js — lo que necesita la fila 808 (docs/808-ANULACION-Y-TRASLADO.md, la anulación de matrícula
   a petición y de oficio, y la autorización del traslado de Bachillerato) en la copia de pruebas, solo con
   `?demo=1&auto=1&anulaciontraslado=1`:
     - «ANULACIÓN MATRÍCULA» con su guía de antes (la de la fila 787 con la 802 ya aplicada, con el certificado de libros) y
       «TRAS. MATR. VIVA» con la suya (sin la autorización), las dos «Sin hitos»;
     - los tipos de documento que usan (SOLICITUD-RESOLUCIÓN con el recorrido de la fila 802, REQUERIMIENTO, RESOLUCION, CERTIFICADO…) y
       las marcas de las filas 802 y 787 (sin ellas el paquete espera);
     - al acabar de montar: la pasada de la fila 808 y cuatro asuntos nuevos: una anulación a petición (Fuentes Calvo, Rubén), una de
       oficio (Gallardo Reyes, Vera), un traslado de Bachillerato (Herrera Lozano, Diego) y uno de ESO (Aguilar Ponce, Marina).
   Todo inventado. `Demo.anulacionTraslado.construir({ crearTipoConGuia, crearAsunto, hace })` y `.alAcabar()` los llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var ANULACION = 'ANULACIÓN MATRÍCULA', TRASLADO = 'TRAS. MATR. VIVA';
  var RECORRIDO_SOLICITUD = { entra: true, devuelve: true, firma: 'Dirección', registro: true, registroSalida: true, envia: true, aquien: 'Quien lo pide', via: 'Correo electrónico' };
  var DOCUMENTOS = ['SOLICITUD-RESOLUCIÓN', 'REQUERIMIENTO', 'RESOLUCION', 'CERTIFICADO', 'INFORME PERSONAL TRASLADO', 'HISTORIAL ACADÉMICO'];
  var o = null;

  function pedido() { return /(?:^|[?&])anulaciontraslado=1(?:&|$)/.test(location.search); }

  var LIBROS = { texto: 'Certificado de devolución de libros', papel: 'CERTIFICADO', soloSi: { campo: 'Enseñanza del alumno', valores: ['E.S.O.'] }, comoSeHace: 'Con la plantilla «Devolución de libros de gratuidad».' };

  function guiaAnulacion() {
    return [
      { id: 'at-a1', texto: 'Recibir y resolver la solicitud', papel: 'SOLICITUD-RESOLUCIÓN' },
      { id: 'at-a2', texto: 'Anular la matrícula en Séneca y quitarle la unidad' },
      { id: 'at-a3', texto: 'Avisar a Jefatura y a la tutoría del grupo', comoSeHace: 'Con «Enviar ▾», el correo «Comunicación baja matrícula»; se marca a mano.' },
      Object.assign({ id: 'at-a4' }, LIBROS),
      { id: 'at-a5', texto: 'Guardar el expediente en el archivo histórico' }
    ];
  }
  function guiaTraslado() {
    return [
      { id: 'at-t1', texto: 'Informe personal por traslado', papel: 'INFORME PERSONAL TRASLADO' },
      { id: 'at-t2', texto: 'Historial académico', papel: 'HISTORIAL ACADÉMICO' },
      { id: 'at-t3', texto: 'Confirmar el traslado en Séneca y quitarle la unidad' },
      { id: 'at-t4', texto: 'Avisar a Jefatura' },
      Object.assign({ id: 'at-t5' }, LIBROS)
    ];
  }
  function paso(guion) { return { id: 'at-lista', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }; }

  async function construir(opciones) {
    if (!pedido()) return;
    o = opciones;
    DOCUMENTOS.forEach(function (d) { if (App.E.tiposDocumento.indexOf(d) === -1) App.E.tiposDocumento.push(d); });
    await App.guardarTiposDocumento();
    if (window.RecorridoTipo) await RecorridoTipo.poner('SOLICITUD-RESOLUCIÓN', RECORRIDO_SOLICITUD);
    /* «ANULACIÓN MATRÍCULA» ya la ha puesto la demostración de la fila 802 (dos tareas): aquí se completa su guía. */
    var anulacion = (App.E.tipos || []).filter(function (t) { return t.tipo === ANULACION; })[0];
    /* Los asuntos que ya había (fila 802) guardan su lista de dos tareas antes de cambiar la guía: así «los de antes» siguen como estaban. */
    if (anulacion && window.AsuntoSinHitos && window.Gestor && Gestor.asuntos) {
      var previos = Gestor.asuntos().filter(function (x) { return (x.ficha && x.ficha.tipo) === ANULACION || (x.leido && x.leido.tipo) === ANULACION; });
      for (var q = 0; q < previos.length; q++) { try { await AsuntoSinHitos.crear(previos[q].nombre, ANULACION); } catch (e) { /* se abre con la guía de entonces */ } }
    }
    if (!anulacion) anulacion = await o.crearTipoConGuia(ANULACION, 'ALUMNADO', [paso(guiaAnulacion())], null);
    else await GuiasDelCentro.guardarPasos(ANULACION, Guias.normalizar([paso(guiaAnulacion())]), { sinLlevar: true });   /* los asuntos abiertos de la fila 802 no cambian */
    anulacion.sinHitos = true;
    var traslado = await o.crearTipoConGuia(TRASLADO, 'ALUMNADO', [paso(guiaTraslado())], null);
    traslado.sinHitos = true;
    await App.guardarTipos();
    await Copias.guardar(Gestor.carpetaGestor(), 'solicitud-resolucion.json', { version: 1, aplicado: new Date().toISOString(), recorrido: true, guia: true });
    await Copias.guardar(Gestor.carpetaGestor(), 'molde-nuevo.json', { version: 1, aplicado: new Date().toISOString() });
  }

  /* Ya montado todo lo demás: la pasada y los cuatro asuntos nuevos. */
  async function alAcabar() {
    if (!pedido() || !window.AnulacionTraslado || !o) return;
    var r = null;
    for (var i = 0; i < 40 && !(r && r['anulacion-matricula'] && r['anulacion-matricula'].estado === 'hecho' && r['traslado-autorizacion'] && r['traslado-autorizacion'].estado === 'hecho'); i++) {
      r = await AnulacionTraslado.pasada({ forzar: true });   /* la pasada espera a que no haya un guardado en marcha */
      if (!(r && r['anulacion-matricula'] && r['anulacion-matricula'].estado === 'hecho' && r['traslado-autorizacion'] && r['traslado-autorizacion'].estado === 'hecho')) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    if (!r) return;
    var casos = [
      [ANULACION, 'Fuentes Calvo, Rubén', '2100007', 'Cómo empieza la anulación', 'A petición del alumno'],
      [ANULACION, 'Gallardo Reyes, Vera', '2100008', 'Cómo empieza la anulación', 'De oficio'],
      [TRASLADO, 'Herrera Lozano, Diego', '2100009', null, null],
      [TRASLADO, 'Aguilar Ponce, Marina', '2100001', null, null]
    ];
    for (var k = 0; k < casos.length; k++) {
      var c = casos[k];
      var tipo = App.E.tipos.filter(function (t) { return t.tipo === c[0]; })[0];
      var campos = {};
      if (c[3]) {
        var dato = App.E.campos.propios.filter(function (p) { return p.nombre === c[3]; })[0];
        if (dato) campos[Campos.claveDeCampo({ origen: 'propio', id: dato.id })] = { valor: c[4], enNombre: false };   /* la ficha guarda { <clave>: { valor, enNombre } } */
      }
      await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: c[1], id: c[2] }), o.hace(0), { abiertoEl: new Date().toISOString(), datos: { campos: campos } });
    }
    U.aviso(AnulacionTraslado.textoAviso(r), 'bueno');
  }

  window.Demo = window.Demo || {};
  window.Demo.anulacionTraslado = { construir: construir, alAcabar: alAcabar };
})();
