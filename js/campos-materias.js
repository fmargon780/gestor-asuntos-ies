/* ============================================================
   campos-materias.js — las materias del grupo «Del trámite» y lo que se
   cambia de un campo desde Ajustes › El centro › Campos (fila 838,
   docs/838-VENTANA-DE-ELEGIR-CAMPO.md).

   Las materias son una lista de rótulos en `campos.json` → `materias`. Sin esa
   clave valen las de partida (Actividades extraescolares, Certificados,
   Compras y facturas, Convivencia, Matrícula). Un campo de «Del trámite» lleva
   su `materia` (texto); sin materia sale bajo «Sin materia».

   PURAS: `de(config)`, `agrupar(campos, materias)`, `usos(lista, materia)`.
   Con disco: `guardar`, `cambiarCampo`; quien las llame lo hace dentro de
   `App.enFila('campos.json', …)`, y se conservan las claves que no se conocen.
   ============================================================ */
var CamposMaterias = (function () {

  var SIN = 'Sin materia';
  function norm(t) { return CamposParecidos.sinTilde(String(t || '').trim()); }

  function de(config) {
    return config && Array.isArray(config.materias) ? config.materias.slice() : CamposNucleo.MATERIAS_DE_PARTIDA.slice();
  }

  /* [{ nombre, campos }]: primero las materias de la lista (las que tienen campos), luego las que solo usan los campos, y al final «Sin materia». */
  function agrupar(campos, materias) {
    var salida = [], vistas = {};
    function hay(n) { return campos.filter(function (c) { return norm(c.materia) === norm(n); }); }
    (materias || []).forEach(function (m) {
      var l = hay(m);
      vistas[norm(m)] = true;
      if (l.length) salida.push({ nombre: m, campos: l });
    });
    var otras = [];
    campos.forEach(function (c) { if (c.materia && !vistas[norm(c.materia)] && otras.indexOf(c.materia) === -1) otras.push(c.materia); });
    otras.sort().forEach(function (m) { salida.push({ nombre: m, campos: hay(m) }); });
    var sin = campos.filter(function (c) { return !c.materia; });
    if (sin.length) salida.push({ nombre: SIN, campos: sin });
    return salida;
  }

  /* Los campos de la lista que llevan esa materia (una materia con campos no se quita). */
  function usos(lista, materia) {
    return (lista || []).filter(function (c) { return c.materia && norm(c.materia) === norm(materia); });
  }

  /* Una materia nueva o con otro nombre: '' si vale, o lo que hay que decirle. */
  function validar(nombre, materias, actual) {
    var n = String(nombre || '').trim();
    if (!n) return 'Ponle un nombre a la materia.';
    if ((materias || []).some(function (m) { return norm(m) === norm(n) && norm(m) !== norm(actual); })) return 'Ya hay una materia con ese nombre.';
    return '';
  }

  /* Cambia la lista de materias; `renombre` { de, a } pasa de nombre también a los campos que la llevan. */
  async function guardar(gestor, lista, renombre) {
    var actual = await CamposNucleo.leer(gestor);
    actual.materias = CamposNucleo.normalizarMaterias(lista);
    if (renombre && renombre.de && renombre.a) {
      var cambia = function (c) { if (c.materia && norm(c.materia) === norm(renombre.de)) c.materia = renombre.a; };
      actual.propios.forEach(cambia);
      actual.calculados.forEach(cambia);
    }
    await Copias.guardar(gestor, CamposNucleo.FICHERO, actual);
    return actual;
  }

  /* El «Qué es», el grupo y la materia de un campo propio o calculado. `cambios`: { que, grupo, materia } (solo lo que venga). */
  async function cambiarCampo(gestor, campo, cambios) {
    var actual = await CamposNucleo.leer(gestor);
    var lista = campo.propioId ? actual.propios : actual.calculados;
    var id = campo.propioId || campo.calculadoId;
    var c = lista.filter(function (x) { return x.id === id; })[0];
    if (!c) throw new Error('El campo ya no está.');
    ['que', 'grupo', 'materia'].forEach(function (k) {
      if (cambios[k] === undefined) return;
      var v = String(cambios[k] || '').trim();
      if (v) c[k] = v; else delete c[k];
    });
    if (c.grupo !== 'Del trámite') delete c.materia;
    await Copias.guardar(gestor, CamposNucleo.FICHERO, actual);
    return actual;
  }

  return { SIN: SIN, de: de, agrupar: agrupar, usos: usos, validar: validar, guardar: guardar, cambiarCampo: cambiarCampo };
})();
window.CamposMaterias = CamposMaterias;
