/* ============================================================
   etiquetas-solicitantes.js — los solicitantes de plaza en Etiquetas (fila 992,
   docs/992-ETIQUETAS-DE-SOLICITANTES.md). Solo cuentas: no toca ninguna pantalla.

   Un solicitante es la persona dada de alta a mano con «Alta de solicitante» (`p.solicitante`, js/datos-alumnado.js);
   al matricularse y llegar en el listado de Séneca deja de serlo. Aquí se dice en qué curso tiene la plaza, qué nota
   gris lleva en el buscador y en qué puesto sale (los matriculados, luego los solicitantes y al final los antiguos).

   - cursoPlaza(p): «2026-2027» (el de «Plaza para el curso»; si falta, el de «Curso de alta»), o '' si no hay.
   - cursoSolicitado(p): el curso que pide («1º ESO»), o ''.
   - nota(p): «solicitante · plaza para 2026-2027 · pide 1º ESO» (sin las partes que no tiene).
   - cursos(lista): los cursos de plaza que tienen solicitantes, el más reciente primero.
   - puesto(p): 0 matriculado, 1 solicitante, 2 antiguo (el orden del buscador).
   ============================================================ */
var EtiquetasSolicitantes = (function () {

  function campo(p, nombre) { return String(((p && p.campos) || {})[nombre] || '').trim(); }

  function cursoPlaza(p) {
    var c = campo(p, 'Plaza para el curso') || campo(p, 'Curso de alta');
    return c ? AltaSolicitante.textoDeCurso(c) : '';
  }

  function cursoSolicitado(p) { return campo(p, 'Curso solicitado'); }

  function nota(p) {
    var plaza = cursoPlaza(p), pide = cursoSolicitado(p);
    return ['solicitante', plaza ? 'plaza para ' + plaza : '', pide ? 'pide ' + pide : ''].filter(Boolean).join(' · ');
  }

  function cursos(lista) {
    var vistos = {};
    (lista || []).forEach(function (p) { var c = cursoPlaza(p); if (c) vistos[c] = true; });
    return Object.keys(vistos).sort().reverse();
  }

  function puesto(p) { return p && p.antiguo ? 2 : (p && p.solicitante ? 1 : 0); }

  return { cursoPlaza: cursoPlaza, cursoSolicitado: cursoSolicitado, nota: nota, cursos: cursos, puesto: puesto };
})();
window.EtiquetasSolicitantes = EtiquetasSolicitantes;
