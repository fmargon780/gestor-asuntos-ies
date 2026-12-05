/* ============================================================
   cambio-centro.js — el expediente de cambio de centro docente pasa al molde nuevo
   (fila 809, 5-dic-2026, docs/809-CAMBIO-CENTRO.md).

   Una pasada, una sola vez por centro, al entrar, con la pieza común de la fila 871 (`PaqueteDeTipo`) y
   `datos-biblioteca/cambio-centro.json`: fusiona y no pisa, los asuntos abiertos no cambian, y no hace nada con solo
   consulta, con un guardado en marcha ni si el centro no tiene ese tipo (no lo crea). Espera a la marca `molde-nuevo.json`
   (el botón de la fila 787): sin ella no hace nada y lo vuelve a mirar al entrar la vez siguiente. Lo que pone:
   - el tipo «Expediente de cambio de centro docente» (CAMBIO CENTRO) se activa y pasa a «Sin hitos»;
   - los datos «Conductas imputadas», «Instructor del expediente», «Hechos probados», «Atenuantes y agravantes» y «Fecha de
     efectos» (se piden al generar el papel, no al crear el asunto);
   - los tipos de documento ALEGACIONES, PROPUESTA RESOLUCIÓN, RESOLUCIÓN DISCIPLINARIA y VISTA DEL EXPEDIENTE con su recorrido,
     y el de ACUERDO si no tenía;
   - las seis plantillas de Word del tipo (el acuerdo de iniciación cambia; cinco nuevas);
   - la guía: tres rótulos y once tareas, con «Cómo se hace» y «Después se espera a» la Familia en las alegaciones.
   Si el tipo ya tiene una lista de tareas escrita, no toca la guía y lo dice en el resultado.
   La puede lanzar a mano quien la necesite: `CambioCentro.pasada({ forzar: true })`.
   ============================================================ */
var CambioCentro = (function () {

  var PAQUETE = 'cambio-centro';
  var TIPO = 'Expediente de cambio de centro docente';

  /* Devuelve lo que devuelve `PaqueteDeTipo.aplicar` (o null si no se puede en este momento). */
  async function pasada(opciones) {
    if (!window.PaqueteDeTipo || !window.App || !App.E || !App.E.gestor) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    return PaqueteDeTipo.aplicarDe(PAQUETE, opciones);
  }

  /* La frase del aviso verde; vacía si no ha cambiado nada. */
  function textoAviso(r) {
    return (r && r.estado === 'hecho' && r.hecho && r.hecho.length) ? 'El expediente de cambio de centro ya tiene su guía de tareas, con los plazos de la norma y sus papeles.' : '';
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
        /* La copia de pruebas y los navegadores automáticos (las pruebas, con su disco de mentira) solo la llevan con ?cambiocentro=1. */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]cambiocentro=1/.test(location.search)) return;
        try {
          var texto = textoAviso(await pasada());
          if (texto) U.aviso(texto, 'bueno');
        } catch (e) { U.accesorio('No he podido poner al día el expediente de cambio de centro', e); }
      }, 9500);   /* después de las pasadas de las filas 807 (6,5 s) y 844 (8 s) */
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    PAQUETE: PAQUETE, TIPO: TIPO, pasada: pasada, textoAviso: textoAviso,
    /* para las pruebas */
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.CambioCentro = CambioCentro;
