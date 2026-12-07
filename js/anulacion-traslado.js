/* ============================================================
   anulacion-traslado.js — la anulación de matrícula de Bachillerato, a petición y de oficio, y la autorización del traslado
   (fila 808, 5-dic-2026, docs/808-ANULACION-Y-TRASLADO.md).

   Una pasada, una sola vez por centro y por tipo, al entrar, con la pieza común de la fila 871 (`PaqueteDeTipo`) y dos paquetes de
   `datos-biblioteca/`: fusiona y no pisa, los asuntos abiertos no cambian, y no hace nada con solo consulta, con un guardado en
   marcha ni si el centro no tiene el tipo (no lo crea). Cada paquete espera a la pasada de antes (sin ella, no hace nada y lo vuelve
   a mirar al entrar la vez siguiente).
   1. `anulacion-matricula` (tipo ANULACIÓN MATRÍCULA; espera a la fila 802, `solicitud-resolucion.json`): el dato «Cómo empieza la
      anulación» (A petición del alumno · De oficio, se pide al crear) y «Respuesta a la petición de motivos» (lo pide la plantilla);
      el tipo de documento RESOLUCIÓN ANULACIÓN (lo hacemos nosotros · firma Dirección · registro de salida · a la Familia por correo);
      las plantillas «Solicitud de anulación de matrícula», «Petición de motivos de la ausencia», «Resolución de anulación de
      matrícula de oficio» y el correo «Resolución de anulación de matrícula»; la guía: «Recibir y resolver la solicitud» solo a
      petición, «Pedir los motivos de la ausencia» (espera a la Familia) y «Preparar la resolución de anulación» solo de oficio, y
      fuera «Certificado de devolución de libros».
   2. `traslado-autorizacion` (tipo TRAS. MATR. VIVA; espera al botón de la fila 787, `molde-nuevo.json`): la tarea «Recibir la
      autorización del traslado», solo si la enseñanza del alumno es Bachillerato, delante de «Confirmar el traslado en Séneca…».
   3. `anulacion-matricula-curso` (fila 895; tipo ANULACIÓN MATRÍCULA; espera a la pasada 1): pone al día, solo si nadie los retocó, los tres Word
      que escribían el curso seguido de «de Bachillerato» (el dato Curso ya lo lleva). Sin aviso en pantalla.
   La puede lanzar a mano quien la necesite: `AnulacionTraslado.pasada({ forzar: true })`.
   ============================================================ */
var AnulacionTraslado = (function () {

  var PAQUETES = [
    { id: 'anulacion-matricula', tipo: 'ANULACIÓN MATRÍCULA' },
    { id: 'traslado-autorizacion', tipo: 'TRAS. MATR. VIVA' },
    { id: 'anulacion-matricula-curso', tipo: 'ANULACIÓN MATRÍCULA' }   /* fila 895: quita el «de Bachillerato» repetido de los tres Word; sin aviso */
  ];

  /* Devuelve { <id del paquete>: lo que devuelve `PaqueteDeTipo.aplicar` } (o null si no se puede en este momento). */
  async function pasada(opciones) {
    if (!window.PaqueteDeTipo || !window.App || !App.E || !App.E.gestor) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    var r = {};
    for (var i = 0; i < PAQUETES.length; i++) {
      r[PAQUETES[i].id] = await PaqueteDeTipo.aplicarDe(PAQUETES[i].id, opciones);
      if (r[PAQUETES[i].id] && r[PAQUETES[i].id].estado === 'hecho') await sellarAbiertos(PAQUETES[i].tipo);
    }
    return r;
  }

  /* Los asuntos que ya estaban abiertos no cambian (instrucción de la fila): al abrirlos, la app les entrega las tareas de la guía que
     no conocen, así que las de ahora se marcan como ya conocidas en cada uno. Los asuntos nuevos nacen con la guía entera. */
  async function sellarAbiertos(tipo) {
    if (!window.AsuntoSinHitos || !window.AsuntoSinHitosGuia || !window.GuiasDelCentro || !window.Gestor || !Gestor.asuntos || !window.Hitos) return;
    var ids = AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipo)).map(function (g) { return g.id; });
    var claves = Gestor.asuntos().filter(function (a) { return ((a.ficha && a.ficha.tipo) || (a.leido && a.leido.tipo)) === tipo; }).map(function (a) { return a.nombre; });
    if (!ids.length || !claves.length) return;
    await Hitos.cambiar(function (d) {
      claves.forEach(function (clave) {
        var e = d.porAsunto[clave], h = e && AsuntoSinHitos.hitoDe(e.hitos);
        if (!h) return;
        var c = h.tareasConocidas || [];
        ids.forEach(function (id) { if (c.indexOf(id) === -1) c = c.concat([id]); });
        h.tareasConocidas = c;
      });
      return d;
    });
  }

  /* La frase del aviso verde; vacía si no ha cambiado nada. */
  function textoAviso(r) {
    var a = r && r['anulacion-matricula'], t = r && r['traslado-autorizacion'];
    var hizoA = !!(a && a.estado === 'hecho' && a.hecho && a.hecho.length), hizoT = !!(t && t.estado === 'hecho' && t.hecho && t.hecho.length);
    if (hizoA && hizoT) return 'La anulación de matrícula tiene sus dos caminos (a petición y de oficio) y el traslado de Bachillerato espera su autorización.';
    if (hizoA) return 'La anulación de matrícula tiene sus dos caminos: a petición del alumno y de oficio.';
    if (hizoT) return 'El traslado de un alumno de Bachillerato espera ahora su autorización.';
    return '';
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
        if (window.Demo && Demo.montando) return;
        /* La copia de pruebas y los navegadores automáticos (las pruebas, con su disco de mentira) solo la llevan con ?anulaciontraslado=1. */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]anulaciontraslado=1/.test(location.search)) return;
        try {
          var texto = textoAviso(await pasada());
          if (texto) U.aviso(texto, 'bueno');
        } catch (e) { U.accesorio('No he podido poner al día la anulación de matrícula y el traslado', e); }
      }, 7000);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    PAQUETES: PAQUETES, pasada: pasada, textoAviso: textoAviso,
    /* para las pruebas */
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.AnulacionTraslado = AnulacionTraslado;
