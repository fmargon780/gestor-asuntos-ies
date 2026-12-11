/* ============================================================
   cuando-datos.js — los datos que se pueden elegir para «Solo si…» desde el asunto (fila 924, docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md).

   Puro salvo `crear`. Solo se ofrecen datos que son una LISTA CERRADA de valores (el buscador de campos de js/campos-elegir.js en su modo
   «solo de lista», pero a la vista bajo la tarea, sin ventana):
     - «De este tipo de asunto»: los datos de lista que ya usa el tipo (TextoCondicional.camposDeLista, como js/guias-cuando.js);
     - «Siempre disponibles»: «Por qué vía», «Clase del tercero» y «Enseñanza del alumno» (js/solo-si.js);
     - «Otros datos de lista del centro»: los demás datos de lista del centro, SOLO al escribir y si coinciden con lo escrito.
   `crear` deja un dato de lista nuevo del centro y lo añade a los datos del tipo.
   ============================================================ */
var CuandoDatos = (function () {

  function norm(t) { return U.normalizar(String(t || '')); }

  function viasTexto() { return ((window.Nombres && Nombres.VIAS) || []).map(function (v) { return v.texto; }); }

  function delTipo(tipo) { return window.TextoCondicional ? TextoCondicional.camposDeLista(tipo) : []; }

  function fijos(tipo) {
    return [{ nombre: SoloSi.CAMPO_VIA, valores: viasTexto() },
            { nombre: SoloSi.CAMPO_TERCERO, valores: SoloSi.clasesDelTipo(tipo) },
            { nombre: SoloSi.CAMPO_ENSENANZA, valores: SoloSi.ENSENANZAS.slice() }];
  }

  /* Los datos de lista de todo el centro (`campos.json`, «propios» de clase lista). */
  function delCentro() {
    var propios = (window.App && App.E && App.E.campos && App.E.campos.propios) || [];
    return propios.filter(function (p) { return p && p.clase === 'lista' && (p.valores || []).length; }).map(function (p) { return { nombre: p.nombre, valores: p.valores.slice() }; });
  }

  function coincide(d, q) { return !q || norm(d.nombre + ' ' + (d.valores || []).join(' ')).indexOf(q) !== -1; }

  /* Lo que se ofrece para lo escrito `texto`: { delTipo, fijos, centro, hayAlgo, existe }. `existe`: ya hay un dato con ese nombre exacto. */
  function buscar(tipo, texto) {
    var q = norm(texto), propios = delTipo(tipo), nombres = {};
    propios.forEach(function (d) { nombres[norm(d.nombre)] = true; });
    var fij = fijos(tipo).filter(function (d) { return !nombres[norm(d.nombre)]; });
    fij.forEach(function (d) { nombres[norm(d.nombre)] = true; });
    var centro = q ? delCentro().filter(function (d) { return !nombres[norm(d.nombre)] && coincide(d, q); }) : [];
    var salida = { delTipo: propios.filter(function (d) { return coincide(d, q); }), fijos: fij.filter(function (d) { return coincide(d, q); }), centro: centro, existe: false };
    salida.hayAlgo = !!(salida.delTipo.length || salida.fijos.length || salida.centro.length);
    var todos = propios.concat(fijos(tipo), delCentro());
    salida.existe = !!q && todos.some(function (d) { return norm(d.nombre) === q; });
    return salida;
  }

  /* El dato por su nombre, con sus valores, entre todos los que se pueden elegir. */
  function dato(tipo, nombre) {
    var todos = delTipo(tipo).concat(fijos(tipo), delCentro());
    return todos.filter(function (d) { return norm(d.nombre) === norm(nombre); })[0] || null;
  }

  /* Crea el dato de lista `nombre` con esos valores y lo añade a los datos del tipo. Devuelve { nombre, valores }. */
  async function crear(tipo, nombre, valores) {
    nombre = String(nombre || '').trim();
    var vistos = {};
    valores = (valores || []).map(function (v) { return String(v || '').trim(); }).filter(function (v) { if (!v || vistos[norm(v)]) return false; vistos[norm(v)] = true; return true; });
    if (!nombre || !valores.length) throw new Error('El dato necesita un nombre y al menos un valor.');
    var propio = { id: 'p' + Date.now().toString(36) + 'cu', nombre: nombre, clase: 'lista', valores: valores };
    await Campos.guardarPropios(App.E.gestor, function (lista) { lista.push(propio); return lista; });
    var campos = await Campos.leer(App.E.gestor);
    var lista = ((campos.porTipo || {})[tipo] || []).slice();
    lista.push({ origen: 'propio', id: propio.id, obligatorio: false, enNombre: false });
    App.E.campos = await Campos.guardarConfigDeTipo(App.E.gestor, tipo, lista);
    return { nombre: nombre, valores: valores };
  }

  return { buscar: buscar, dato: dato, crear: crear, viasTexto: viasTexto, fijos: fijos, delTipo: delTipo };
})();
window.CuandoDatos = CuandoDatos;
