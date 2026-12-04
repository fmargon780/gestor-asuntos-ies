/* ============================================================
   campos-parecidos.js — los campos parecidos a un nombre nuevo y la palabra
   genérica sola (fila 838, docs/838-VENTANA-DE-ELEGIR-CAMPO.md). FUNCIONES PURAS.

   Antes de crear un campo, la ventana de elegir enseña los que ya existen y se
   le parecen, para no repetir lo mismo con otro nombre:

   - `esGenerica(nombre)`: una sola palabra de las que sirven para muchas cosas
     (Importe, Fecha, Nombre, Número, Hora, Lugar, Motivo, Cantidad, Total,
     Dato, Día). Se pide «de qué» antes de seguir.
   - `parecidos(nombre, lista)`: los campos de `lista` ({ nombre, que }) que
     comparten con `nombre` alguna palabra de cuatro letras o más, sin contar
     «del», «para» y parecidas, en su nombre o en su «Qué es». Sin tildes ni
     mayúsculas.
   - `existe(nombre, lista)`: ya hay un campo con ese nombre.
   ============================================================ */
var CamposParecidos = (function () {

  var GENERICAS = ['importe', 'fecha', 'nombre', 'numero', 'hora', 'lugar', 'motivo', 'cantidad', 'total', 'dato', 'dia'];
  var VACIAS = ['para', 'como', 'donde', 'cada', 'este', 'esta', 'esto', 'estos', 'estas', 'otro', 'otra', 'desde', 'entre', 'sobre', 'hasta', 'cuando', 'sino', 'pero', 'tiene', 'sirve'];

  function sinTilde(t) { return String(t == null ? '' : t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function palabras(texto) {
    return sinTilde(texto).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4 && VACIAS.indexOf(w) === -1; });
  }

  function esGenerica(nombre) {
    var p = sinTilde(nombre).split(/[^a-z0-9]+/).filter(Boolean);
    return p.length === 1 && GENERICAS.indexOf(p[0]) !== -1;
  }

  function existe(nombre, lista) {
    var q = sinTilde(String(nombre || '').trim());
    return !!q && (lista || []).some(function (c) { return sinTilde(String(c.nombre || '').trim()) === q; });
  }

  function parecidos(nombre, lista) {
    var mias = palabras(nombre);
    if (!mias.length) return [];
    return (lista || []).filter(function (c) {
      return palabras(String(c.nombre || '') + ' ' + String(c.que || '')).some(function (w) { return mias.indexOf(w) !== -1; });
    });
  }

  return { GENERICAS: GENERICAS, esGenerica: esGenerica, parecidos: parecidos, existe: existe, palabras: palabras, sinTilde: sinTilde };
})();
window.CamposParecidos = CamposParecidos;
