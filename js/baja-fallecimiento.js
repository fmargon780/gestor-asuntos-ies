/* ============================================================
   baja-fallecimiento.js — el tipo «Baja de matrícula» cubre la baja por fallecimiento del alumno
   (fila 844, 5-dic-2026, docs/844-BAJA-POR-FALLECIMIENTO.md).

   Una pasada, una sola vez por centro, al entrar, con la pieza común de la fila 871 (`PaqueteDeTipo`) y
   `datos-biblioteca/baja-fallecimiento.json`: fusiona y no pisa, los asuntos abiertos no cambian, y no hace nada con solo
   consulta, con un guardado en marcha ni si el centro no tiene ese tipo. Espera a la pasada de la fila 807 (marca
   `paquete-baja-a-peticion.json`): sin ella no hace nada y lo vuelve a mirar al entrar la vez siguiente. Lo que pone:
   - la opción «Fallecimiento» en «Motivo de la baja» (la fecha va en «Fecha de efectos de la baja», que ya existe);
   - en la guía: la frase del fallecimiento en la tarea de Séneca; «Avisar a Jefatura», «Comunicar la baja a Servicios Sociales»
     y «Certificado de devolución de libros» pasan a salir solo en los otros dos motivos; las tareas nuevas «Cerrar los demás
     asuntos abiertos del alumno» y «Comunicar el fallecimiento a Servicios Sociales»;
   - el correo «Fallecimiento · Servicios Sociales» para este tipo.
   La puede lanzar a mano quien la necesite: `BajaFallecimiento.pasada({ forzar: true })`.
   ============================================================ */
var BajaFallecimiento = (function () {

  var PAQUETE = 'baja-fallecimiento';
  var TIPO = 'Baja de matrícula';

  /* Devuelve lo que devuelve `PaqueteDeTipo.aplicar` (o null si no se puede en este momento). */
  async function pasada(opciones) {
    if (!window.PaqueteDeTipo || !window.App || !App.E || !App.E.gestor) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    return PaqueteDeTipo.aplicarDe(PAQUETE, opciones);
  }

  /* La frase del aviso verde; vacía si no ha cambiado nada. */
  function textoAviso(r) {
    return (r && r.estado === 'hecho' && r.hecho && r.hecho.length) ? 'El tipo «' + TIPO + '» ya cubre también la baja por fallecimiento del alumno.' : '';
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
        /* La copia de pruebas y los navegadores automáticos la llevan desde la demostración de la fila 807 (`?bajapeticion=1`). */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]bajafallecimiento=1/.test(location.search)) return;
        try {
          var texto = textoAviso(await pasada());
          if (texto) U.aviso(texto, 'bueno');
        } catch (e) { U.accesorio('No he podido poner al día el tipo de la baja de matrícula (fallecimiento)', e); }
      }, 8000);   /* después de la pasada de la fila 807 (6,5 s) */
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    PAQUETE: PAQUETE, TIPO: TIPO, pasada: pasada, textoAviso: textoAviso,
    /* para las pruebas */
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.BajaFallecimiento = BajaFallecimiento;
