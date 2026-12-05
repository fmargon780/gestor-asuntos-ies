/* ============================================================
   baja-a-peticion.js — el tipo «Baja de matrícula» pasa a lista de tareas y cubre la baja a petición del alumno
   (fila 807, 5-dic-2026, docs/807-BAJA-A-PETICION.md).

   Una pasada, una sola vez por centro, al entrar, con la pieza común de la fila 871 (`PaqueteDeTipo`) y
   `datos-biblioteca/baja-a-peticion.json`: fusiona y no pisa, los asuntos abiertos siguen con sus hitos, y no hace nada con
   solo consulta, con un guardado en marcha ni si el centro no tiene ese tipo (no lo crea). Espera a las pasadas de las filas
   592 (`baja-matricula.json`) y 802 (`solicitud-resolucion.json`, que a su vez espera al botón de la fila 787): sin ellas no
   hace nada y lo vuelve a mirar al entrar la vez siguiente. Lo que pone:
   - «Sin hitos» en el tipo; el dato «Estado de los libros»; la opción «A petición del alumno» en «Motivo de la baja»;
   - el tipo de documento RESOLUCIÓN BAJA (lo hacemos nosotros · firma Dirección · registro de salida · a la Familia por correo)
     y la plantilla de la resolución de traslado pasa a él;
   - las plantillas «Solicitud de baja de matrícula» (SOLICITUD-RESOLUCIÓN), «Baja de matrícula aceptada» (correo) y
     «Devolución de libros de gratuidad» para este tipo;
   - la guía, en siete tareas (ver el paquete), con sus «Solo si» del motivo, el protocolo de absentismo y la enseñanza.
   Si el tipo ya tiene una lista de tareas escrita, no toca la guía y lo dice en el resultado.
   La puede lanzar a mano quien la necesite: `BajaAPeticion.pasada({ forzar: true })`.
   ============================================================ */
var BajaAPeticion = (function () {

  var PAQUETE = 'baja-a-peticion';
  var TIPO = 'Baja de matrícula';

  /* Devuelve lo que devuelve `PaqueteDeTipo.aplicar` (o null si no se puede en este momento). */
  async function pasada(opciones) {
    if (!window.PaqueteDeTipo || !window.App || !App.E || !App.E.gestor) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    return PaqueteDeTipo.aplicarDe(PAQUETE, opciones);
  }

  /* La frase del aviso verde; vacía si no ha cambiado nada. */
  function textoAviso(r) {
    return (r && r.estado === 'hecho' && r.hecho && r.hecho.length) ? 'El tipo «' + TIPO + '» ya es una lista de tareas y cubre la baja que pide el alumno.' : '';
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
        /* La copia de pruebas y los navegadores automáticos (las pruebas, con su disco de mentira) solo la llevan con ?bajapeticion=1. */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]bajapeticion=1/.test(location.search)) return;
        try {
          var texto = textoAviso(await pasada());
          if (texto) U.aviso(texto, 'bueno');
        } catch (e) { U.accesorio('No he podido poner al día el tipo de la baja de matrícula', e); }
      }, 6500);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    PAQUETE: PAQUETE, TIPO: TIPO, pasada: pasada, textoAviso: textoAviso,
    /* para las pruebas */
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.BajaAPeticion = BajaAPeticion;
