/* ============================================================
   campos-cambiar-plan.js — las cuentas de «Cambiar» un campo (fila 859,
   docs/859-CAMBIAR-Y-UNIR-CAMPOS.md). PURO: sin disco ni pantalla.

   - `opciones(viejas, filas)`          qué opciones de una lista cambian de texto, se quitan o se añaden
   - `textoNoEncaja(clase, valor, op)`  '' si el valor vale en esa clase, o lo que hay que decir («“mañana” no es una fecha»)
   - `noEncaja(clase, valor, op)`       lo mismo como sí/no (el ámbar de «Campos de este asunto»)
   - `valoresDe(asuntos, clave)`        [{ asunto, valor }] de los asuntos que tienen valor en ese campo
   - `noEncajan(asuntos, clave, clase, op)`  los que no encajan en la clase nueva
   - `conLaOpcion(asuntos, clave, op)`  los asuntos que tienen elegida esa opción
   - `planDeCambio(campo, nuevo)`       el `plan` de `CamposCambioMarcas` (nombre y opciones)
   - `textoSeCambiara(n)`, `textoLaTienen(n)`  las frases

   `asuntos`: { nombreDelAsunto: ficha } (los abiertos, `App.E.registro.asuntos`); el valor de un campo está en
   `ficha.campos[clave].valor`, con `clave` como la da `Campos.claveDeCampo` (`propio:<id>`).
   ============================================================ */
var CamposCambiarPlan = (function () {

  function norm(t) { return U.normalizar(String(t === undefined || t === null ? '' : t).trim()); }

  /* viejas: [texto]; filas: [{ orig: texto de antes | null si es nueva, texto }]. */
  function opciones(viejas, filas) {
    var salida = { error: '', valores: [], cambiadas: [], quitadas: [], anadidas: [] };
    var vistas = {};
    (filas || []).forEach(function (f) {
      var t = String(f.texto === undefined || f.texto === null ? '' : f.texto).trim();
      var antes = f.orig === null || f.orig === undefined ? null : String(f.orig);
      if (!t) { if (antes !== null && !salida.error) salida.error = 'Una opción no puede quedar vacía: escríbela o quítala.'; return; }
      if (vistas[norm(t)] && !salida.error) salida.error = 'La opción «' + t + '» está repetida.';
      vistas[norm(t)] = true;
      salida.valores.push(t);
      if (antes === null) salida.anadidas.push(t);
      else if (t !== antes) salida.cambiadas.push({ de: antes, a: t });
    });
    var quedan = {};
    (filas || []).forEach(function (f) { if (f.orig !== null && f.orig !== undefined) quedan[String(f.orig)] = true; });
    (viejas || []).forEach(function (v) { if (!quedan[String(v)]) salida.quitadas.push(String(v)); });
    if (!salida.valores.length && !salida.error) salida.error = 'Escribe al menos una opción para la lista.';
    return salida;
  }

  var NOMBRE_DE_CLASE = { fecha: 'una fecha', importe: 'un importe', numero: 'un número', iban: 'una cuenta bancaria válida' };

  function textoNoEncaja(clase, valor, op) {
    var t = String(valor === undefined || valor === null ? '' : valor).trim();
    if (!t) return '';
    if (clase === 'lista') {
      return (op || []).some(function (o) { return norm(o) === norm(t); }) ? '' : '«' + t + '» no es una de las opciones';
    }
    if (window.CamposClases && CamposClases.noEncaja(clase, t)) return '“' + t + '” no es ' + (NOMBRE_DE_CLASE[clase] || 'un valor de esa clase');
    return '';
  }

  function noEncaja(clase, valor, op) { return textoNoEncaja(clase, valor, op) !== ''; }

  function valoresDe(asuntos, clave) {
    var salida = [];
    Object.keys(asuntos || {}).forEach(function (nombre) {
      var c = asuntos[nombre] && asuntos[nombre].campos;
      var g = c && !Array.isArray(c) ? c[clave] : null;
      if (g && g.valor !== undefined && g.valor !== null && String(g.valor).trim()) salida.push({ asunto: nombre, valor: String(g.valor) });
    });
    return salida;
  }

  function noEncajan(asuntos, clave, clase, op) {
    return valoresDe(asuntos, clave).map(function (v) {
      return { asunto: v.asunto, valor: v.valor, motivo: textoNoEncaja(clase, v.valor, op) };
    }).filter(function (v) { return v.motivo; });
  }

  function conLaOpcion(asuntos, clave, op) {
    return valoresDe(asuntos, clave).filter(function (v) { return norm(v.valor) === norm(op); }).map(function (v) { return v.asunto; });
  }

  /* El plan de `CamposCambioMarcas`: `nuevo` = { nombre, cambiadas: [{ de, a }] }. */
  function planDeCambio(campo, nuevo) {
    return { de: campo.nombre, a: nuevo.nombre === undefined ? campo.nombre : nuevo.nombre,
      hermanos: campo.clase === 'personaAsunto', opciones: nuevo.cambiadas || [] };
  }

  function textoSeCambiara(n) { return 'Se cambiará en ' + n + (n === 1 ? ' plantilla' : ' plantillas'); }
  function textoLaTienen(n) { return n === 1 ? 'La tiene elegida 1 asunto' : 'La tienen elegida ' + n + ' asuntos'; }

  return { opciones: opciones, textoNoEncaja: textoNoEncaja, noEncaja: noEncaja, valoresDe: valoresDe, noEncajan: noEncajan,
    conLaOpcion: conLaOpcion, planDeCambio: planDeCambio, textoSeCambiara: textoSeCambiara, textoLaTienen: textoLaTienen };
})();
window.CamposCambiarPlan = CamposCambiarPlan;
