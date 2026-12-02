/* ============================================================
   centro-de-datos-cada-cinco-minutos.js — lo que se sube al Centro de datos llega al
   Gestor en minutos (fila 189 del Centro de datos, 2-dic-2026).

   Antes el gestor solo miraba el Centro de datos al entrar (js/centro-de-datos.js,
   `alEntrar`). Ahora, mientras está abierto, lo mira cada 5 minutos con la pestaña
   visible (`document.visibilityState === 'visible'`) y, al volver a la pestaña, si han
   pasado más de 5 minutos desde la última mirada.

   Mira con `CentroDeDatos.traer({ avisar: false, pedir: false })`: sin pedir permiso
   (si no hay permiso, no hace nada y no avisa), sin interrumpir y sin repintar nada más:
   si hay algo nuevo, `traer` ya lo dice con el aviso verde de siempre («Traído del
   Centro de datos: …»). No corre en «solo consulta» ni si ya se está trayendo (`traer`
   ya lo controla), ni con un guardado en marcha (se deja para la vez siguiente).
   ============================================================ */
var CentroDeDatosCadaCinco = (function () {

  var CADA_MS = 5 * 60 * 1000;
  var ultima = 0;          /* cuándo se miró por última vez (milisegundos) */
  var reloj = null;
  var arrancado = false;

  function visible() { return !window.document || document.visibilityState === 'visible'; }

  async function mirar() {
    if (!visible() || !window.CentroDeDatos) return false;
    if (window.SoloConsulta && SoloConsulta.activo()) return false;
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return false;
    ultima = Date.now();
    try { await CentroDeDatos.traer({ avisar: false, pedir: false }); } catch (e) { /* a la siguiente vez */ }
    return true;
  }

  function alVolver() {
    if (visible() && Date.now() - ultima > CADA_MS) mirar();
  }

  function arrancar() {
    if (arrancado || !window.App || !App.E || !App.E.datos || !App.E.registro) return;
    arrancado = true;
    ultima = Date.now();   /* la mirada de la entrada (a los 1,5 s) cuenta como la primera */
    reloj = setInterval(mirar, CADA_MS);
    document.addEventListener('visibilitychange', alVolver);
  }

  function parar() {   /* para las pruebas */
    if (reloj) clearInterval(reloj);
    reloj = null; arrancado = false;
    document.removeEventListener('visibilitychange', alVolver);
  }

  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(arrancar);

  return { CADA_MS: CADA_MS, mirar: mirar, arrancar: arrancar, parar: parar, ultima: function () { return ultima; }, _poner: function (ms) { ultima = ms; } };
})();
window.CentroDeDatosCadaCinco = CentroDeDatosCadaCinco;
