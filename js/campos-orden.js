/* ============================================================
   campos-orden.js — «Poner en orden los campos»: lo de solo lectura
   (fila 860, docs/860-PONER-EN-ORDEN-LOS-CAMPOS.md; tema 850; lista aprobada por Francisco el 4-dic-2026).

   Un botón de un solo uso en Herramientas pone a los campos del centro (`campos.json`) su grupo, su materia y su
   «Qué es», y une los repetidos, con lo que dice `datos-biblioteca/orden-campos.json` (copia tal cual de
   `docs/860-DATOS.json`). En la copia de pruebas se lee `datos-biblioteca/orden-campos-demo.json`, en el mismo formato.
   Aquí está el cálculo, que NO escribe nada: es lo que se enseña antes de pulsar «Ponerlos en orden»
   (js/campos-orden-pantalla.js). Lo que escribe está en js/campos-orden-aplicar.js.

   Los campos que trae la app no pasan por aquí: su «Qué es», grupo y materia están en js/campos-del-codigo.js.

   - Un campo se busca por su `id` (hay nombres repetidos). Si ya no existe, se salta y se dice.
   - Un campo cuyo «Qué es», materia o grupo ya cambió alguien a mano (distinto de la lista) no se toca, y se dice.
   - Las uniones se hacen con `CamposCambiarAplicar.unir` (fila 859): plantillas, valores y tipos pasan al que se queda.

   - `calcular(datos, config, huecos)`  PURA: { uniones, cambios, calculados, materiasNuevas, grupoCambia, queNuevo, noTocados }
   ============================================================ */
var CamposOrden = (function () {

  var VERSION = 1;
  var MARCA = 'orden-campos.json';
  var RUTA = 'datos-biblioteca/orden-campos.json';
  var RUTA_DEMO = 'datos-biblioteca/orden-campos-demo.json';
  var datosLeidos = null, marca = null, marcaLeida = false;

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function pl(x, uno, varios) { return x + ' ' + (x === 1 ? uno : varios); }
  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }
  function aplicado() { return !!marca; }
  function enDemo() { return !!(window.Demo && Demo.activo && Demo.activo()); }

  async function leerDatos() {
    if (!datosLeidos) datosLeidos = await App.leerFicheroDeLaApp(enDemo() ? RUTA_DEMO : RUTA, 'json');
    return datosLeidos;
  }

  async function leerMarca() {
    var g = gestor();
    if (!g) return null;
    try {
      var d = await Carpetas.leerJson(g, MARCA);
      marca = (d && d.version >= VERSION) ? d : null;
      marcaLeida = true;
    } catch (e) { /* sin lectura, se queda como estaba */ }
    return marca;
  }
  function ponerMarca(m) { marca = m; marcaLeida = true; }

  function porId(lista, id) { return (lista || []).filter(function (c) { return c.id === id; })[0] || null; }

  /* El campo del código con esa clave, en la forma de `CamposUnirPlan`; null si ya no está. */
  function delCodigo(clave, huecos) {
    var h = (huecos || []).filter(function (x) { return x.clave === clave; })[0];
    return h ? { origen: 'app', id: '', nombre: h.etiqueta, clase: 'texto', opciones: [], marca: '{' + h.clave + '}' } : null;
  }
  function delCentro(c) {
    return { origen: 'propio', id: c.id, nombre: c.nombre, clase: c.clase || 'texto', opciones: (c.valores || []).slice(), marca: '{campo:' + c.nombre + '}' };
  }

  /* ¿Lo ha cambiado alguien a mano? Distinto de lo que dice la lista (el grupo «Asunto» es el de siempre y no cuenta). */
  function aMano(campo, p, propio) {
    if (campo.que && n(campo.que) !== n(p.que)) return true;
    if (campo.materia && n(campo.materia) !== n(p.materia)) return true;
    if (campo.grupo && campo.grupo !== p.grupo && !(propio && campo.grupo === 'Asunto')) return true;
    return false;
  }

  /* Lo que cambia en un campo del centro: { que, grupo, materia } con lo que dice la lista, o null si ya está así. */
  function cambioDe(campo, p) {
    var materia = p.grupo === 'Del trámite' && p.materia ? p.materia : '';
    var mismo = n(campo.que) === n(p.que) && (campo.grupo || '') === (p.grupo || '') && n(campo.materia) === n(materia);
    return mismo ? null : { que: p.que || '', grupo: p.grupo || '', materia: materia };
  }

  function calcular(datos, config, huecos) {
    datos = datos || {}; config = config || {};
    var r = { uniones: [], cambios: [], calculados: [], materiasNuevas: [], grupoCambia: 0, queNuevo: 0, noTocados: [] };
    var propios = config.propios || [], calcs = config.calculados || [];
    var materias = (config.materias && Array.isArray(config.materias)) ? config.materias
      : (window.CamposNucleo && CamposNucleo.MATERIAS_DE_PARTIDA ? CamposNucleo.MATERIAS_DE_PARTIDA : []);
    var desaparecen = {};

    (datos.uniones || []).forEach(function (u) {
      var va = u.desaparece || {}, qd = u.se_queda || {};
      var vaCampo = va.tipo === 'propio' ? porId(propios, va.id) : null;
      if (!vaCampo) { r.noTocados.push('«' + (va.nombre || '?') + '»: ya no está, no se une con «' + (qd.nombre || qd.clave || '?') + '»'); return; }
      var quedaDesc = null;
      if (qd.tipo === 'propio') { var q = porId(propios, qd.id); quedaDesc = q ? delCentro(q) : null; }
      else quedaDesc = delCodigo(qd.clave, huecos);
      if (!quedaDesc) { r.noTocados.push('«' + va.nombre + '»: no encuentro «' + (qd.nombre || qd.clave) + '», no se une'); return; }
      desaparecen[va.id] = true;
      r.uniones.push({ queda: quedaDesc, va: delCentro(vaCampo), motivo: u.motivo || '' });
    });

    (datos.propios || []).forEach(function (p) {
      var campo = porId(propios, p.id);
      if (!campo) { r.noTocados.push('«' + p.nombre + '»: ya no está'); return; }
      if (desaparecen[p.id]) return;
      if (aMano(campo, p, true)) { r.noTocados.push('«' + campo.nombre + '»: ya estaba cambiado a mano'); return; }
      var c = cambioDe(campo, p);
      if (!c) return;
      if ((campo.grupo || 'Asunto') !== c.grupo) r.grupoCambia++;
      if (!campo.que && c.que) r.queNuevo++;
      r.cambios.push({ id: p.id, nombre: campo.nombre, cambio: c });
    });
    (datos.calculados || []).forEach(function (p) {
      var campo = porId(calcs, p.id);
      if (!campo) { r.noTocados.push('El campo calculado «' + p.id + '» ya no está'); return; }
      if (aMano(campo, p, false)) { r.noTocados.push('«' + campo.nombre + '»: ya estaba cambiado a mano'); return; }
      var c = cambioDe(campo, p);
      if (!c) return;
      if (campo.grupo !== c.grupo) r.grupoCambia++;
      if (!campo.que && c.que) r.queNuevo++;
      r.calculados.push({ id: p.id, nombre: campo.nombre, cambio: c });
    });

    var vistas = {};
    materias.forEach(function (m) { vistas[n(m)] = true; });
    r.cambios.forEach(function (x) {
      var m = x.cambio.materia;
      if (m && !vistas[n(m)]) { vistas[n(m)] = true; r.materiasNuevas.push(m); }
    });
    return r;
  }

  return {
    VERSION: VERSION, MARCA: MARCA, RUTA: RUTA, RUTA_DEMO: RUTA_DEMO, leerDatos: leerDatos, leerMarca: leerMarca, ponerMarca: ponerMarca,
    aplicado: aplicado, marcaLeida: function () { return marcaLeida; }, calcular: calcular, delCodigo: delCodigo, pl: pl, gestor: gestor
  };
})();
window.CamposOrden = CamposOrden;
