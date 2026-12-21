/* ============================================================
   cuenta-bancaria-clase.js — «AITE - Cuenta bancaria» pasa sola a la clase
   «Cuenta bancaria (IBAN)» (21-dic-2026, fila 1032,
   docs/1032-DATO-CUENTA-BANCARIA.md).

   Una pasada, una sola vez por centro, al entrar (o al montar la copia de
   pruebas): el campo propio con ese nombre cambia de clase sin que nadie lo
   toque; si no existe, se crea con esta clase (sin ponerlo en ningún tipo).
   Los valores que ya hubiera no se tocan: una cuenta mal escrita se queda
   como está y se enseña en ámbar (js/campos-clases.js).

   La marca `cuenta-bancaria-iban.json` de `_GESTOR` dice que ya se hizo.
   Nunca con solo consulta ni con un guardado en marcha.
   ============================================================ */
var CuentaBancariaClase = (function () {

  var VERSION = 1;
  var MARCA = 'cuenta-bancaria-iban.json';
  var NOMBRE = 'AITE - Cuenta bancaria';
  var corriendo = false;

  function n(t) { return U.normalizar(String(t || '')).trim(); }
  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }

  async function leerMarca() {
    try { var m = await Carpetas.leerJson(gestor(), MARCA); return (m && m.version >= VERSION) ? m : null; }
    catch (e) { return null; }
  }

  /* La pasada. `forzar`: aunque la marca esté puesta. Devuelve { cambiado, creado } o null si no ha corrido. */
  async function pasada(opciones) {
    var forzar = !!(opciones && opciones.forzar);
    if (corriendo) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return null;
    if (!gestor() || !App.E) return null;
    corriendo = true;
    try {
      if (!forzar && await leerMarca()) return null;
      var r = { cambiado: false, creado: false };
      var campos = await Campos.leer(App.E.gestor);
      var propio = (campos.propios || []).filter(function (p) { return n(p.nombre) === n(NOMBRE); })[0];
      if (!propio) {
        campos = await Campos.guardarPropios(App.E.gestor, function (lista) {
          lista.push({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), nombre: NOMBRE, clase: 'iban', valores: [] });
          return lista;
        });
        r.creado = true;
      } else if (propio.clase !== 'iban') {
        campos = await Campos.guardarPropios(App.E.gestor, function (lista) {
          lista.forEach(function (p) { if (p.id === propio.id) { p.clase = 'iban'; p.valores = []; } });
          return lista;
        });
        r.cambiado = true;
      }
      App.E.campos = campos;
      await Copias.guardar(gestor(), MARCA, { version: VERSION, aplicado: new Date().toISOString() });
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
        if (window.Demo && Demo.montando) return;
        /* La copia de pruebas y los navegadores automáticos solo la llevan con ?cuenta=1 (su demostración ya trae el campo). */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]cuenta=1/.test(location.search)) return;
        try { await pasada(); }
        catch (e) { U.accesorio('No he podido poner al día «' + NOMBRE + '»', e); }
      }, 5000);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    VERSION: VERSION, MARCA: MARCA, NOMBRE: NOMBRE, pasada: pasada,
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.CuentaBancariaClase = CuentaBancariaClase;
