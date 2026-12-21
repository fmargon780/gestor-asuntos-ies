/* ============================================================
   demo/datos-cuenta-bancaria.js — lo que necesita «Cuenta bancaria (IBAN)» (fila 1032,
   docs/1032-DATO-CUENTA-BANCARIA.md) en la copia de pruebas, todo inventado y SIN asuntos nuevos
   (como las filas 811 y 859, para no mover los recuentos de otras pantallas).

   Campo del centro «AITE - Cuenta bancaria» (clase IBAN, grupo «Asunto», puesto en el tipo FACTURA «sin pedirlo al crear»),
   con valor en tres facturas que ya existen: una cuenta bien, otra mal copiada de antes (un dígito cambiado: sale en ámbar) y
   una en blanco. Las cuentas son inventadas (banco 9999, que no existe).
   `Demo.cuentaBancaria.construir()` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var NOMBRE = 'AITE - Cuenta bancaria';
  var BIEN = 'ES8399990001454100260757';
  var MAL = 'ES8399990001454100260758';

  async function construir() {
    var nuevo = { id: 'p-aite-cuenta', nombre: NOMBRE, clase: 'iban', valores: [], grupo: 'Asunto', que: 'Cuenta donde se paga la ayuda' };
    await Campos.guardarPropios(App.E.gestor, function (lista) { return lista.concat([nuevo]); });
    var actual = await Campos.leer(App.E.gestor);
    var delTipo = ((actual.porTipo && actual.porTipo.FACTURA) || []).concat([{ origen: 'propio', id: nuevo.id, obligatorio: false, enNombre: false, sinPedirAlCrear: true }]);
    await Campos.guardarConfigDeTipo(App.E.gestor, 'FACTURA', delTipo);
    App.E.campos = await Campos.leer(App.E.gestor);

    /* Los valores, en facturas que ya hay (solo hay cinco: las dos primeras). */
    var registro = (App.E.registro && App.E.registro.asuntos) || {};
    var claves = Object.keys(registro).filter(function (k) { return registro[k] && registro[k].tipo === 'FACTURA'; }).sort();
    var reparto = [BIEN, MAL];
    await App.guardarRegistroFresco(async function (r) {
      reparto.forEach(function (v, i) {
        var ficha = claves[i] && r.asuntos[claves[i]];
        if (!ficha) return;
        var campos = (ficha.campos && !Array.isArray(ficha.campos)) ? ficha.campos : {};
        campos['propio:' + nuevo.id] = { valor: v, enNombre: false };
        ficha.campos = campos;
      });
    });
  }

  window.Demo = window.Demo || {};
  window.Demo.cuentaBancaria = { construir: construir, BIEN: BIEN, MAL: MAL, NOMBRE: NOMBRE };
})();
