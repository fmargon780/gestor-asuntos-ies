/* ============================================================
   absentismo-tipo.js — el tipo «ALUMNADO ABSENTISTA» recibe su guía y sus datos
   (fila 864, 5-dic-2026, docs/notas-diseno/absentista-oficio-y-listado.md, apartados 1 a 3).

   Una pasada, una sola vez por centro, al entrar, con la pieza común de la fila 871 (`PaqueteDeTipo`) y
   `datos-biblioteca/alumnado-absentista.json`: fusiona y no pisa, los asuntos abiertos no cambian, y no hace nada con
   solo consulta, con un guardado en marcha ni si el centro no tiene ese tipo (no lo crea). Lo que pone:
   - «Sin hitos» en el tipo; los dos datos del asunto «Primer mes» y «Último mes» (js/absentismo-meses.js);
   - el tipo de documento «INFORME ABSENTISMO» (nos llega, no se registra);
   - la plantilla «Oficio de remisión de alumnado absentista» (plantillas/oficio-remision-absentismo.md);
   - la guía, en cuatro tareas: «Pedir a Jefatura el informe…» (nace esperando a Jefatura), «Señalar al alumnado del informe»,
     «Revisar y escanear los protocolos» (la que ya estaba) y «Oficio con el listado de contacto» (papel OFICIO).
   La pasada también puede lanzarla a mano quien la necesite: `AbsentismoTipo.pasada({ forzar: true })`.
   ============================================================ */
var AbsentismoTipo = (function () {

  var PAQUETE = 'alumnado-absentista';
  var TIPO = 'ALUMNADO ABSENTISTA';

  /* Devuelve lo que devuelve `PaqueteDeTipo.aplicar` (o null si no se puede en este momento). */
  async function pasada(opciones) {
    if (!window.PaqueteDeTipo || !window.App || !App.E || !App.E.gestor) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    var r = await PaqueteDeTipo.aplicarDe(PAQUETE, opciones);
    /* Fila 1046: el segundo paquete (lo nuevo de las filas 1046 a 1048), después del primero. */
    if (r && (r.estado === 'hecho' || r.estado === 'ya')) {
      for (var i = 0; i < 40; i++) {   /* el primero acaba de escribir: se espera a que no haya un guardado en marcha */
        var r2 = await PaqueteDeTipo.aplicarDe(PAQUETE + '-2', opciones);
        if (r2.estado !== 'ocupado') break;
        await new Promise(function (ok) { setTimeout(ok, 250); });
      }
    }
    return r;
  }

  /* La frase del aviso verde; vacía si no ha cambiado nada. */
  function textoAviso(r) {
    return (r && r.estado === 'hecho' && r.hecho && r.hecho.length) ? 'El tipo «' + TIPO + '» ya lleva su guía de tareas, con el oficio y el listado de contacto.' : '';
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
        /* La copia de pruebas y los navegadores automáticos (las pruebas, con su disco de mentira) solo la llevan con ?absentismo=1. */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]absentismo=1/.test(location.search)) return;
        try {
          var texto = textoAviso(await pasada());
          if (texto) U.aviso(texto, 'bueno');
        } catch (e) { U.accesorio('No he podido poner al día el tipo del alumnado absentista', e); }
      }, 5500);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    PAQUETE: PAQUETE, TIPO: TIPO, pasada: pasada, textoAviso: textoAviso,
    /* para las pruebas */
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.AbsentismoTipo = AbsentismoTipo;
