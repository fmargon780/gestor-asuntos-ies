/* ============================================================
   peticiones-sin-asunto-personas.js — «Quién vino» de la ventana de Inicio (fila 991, docs/991-PETICION-SIN-ASUNTO.md): todas las personas
   y empresas que la app conoce (alumnado, tutores legales, personal, empresas, administraciones y otros), TENGAN TELÉFONO O NO, con una
   sola línea por persona: «Ruiz Pérez, Ana · madre de Gómez Ruiz, Lucía», «García López, Pedro · Personal». Sin teléfonos. Solo lee.
   (El de las llamadas, js/llamadas-sin-asunto-personas.js, monta una línea por teléfono y descarta a quien no tiene: no sirve aquí.)

   `cargar()` lee las listas una sola vez, al abrir la ventana, y junta las dos entradas de un mismo tutor (RegAlum y datos guardados).
   `buscar(texto)` filtra (al menos dos letras). `registroDe(tercero)` da la línea de una persona ya guardada.
   Cada línea: { nombre, papel, categoria, nombreLista, hijos, texto («nombre · papel»), persona («nombre (papel)»), busca }.
   Los asuntos de cada persona (`asuntosDe`, `buscarAsuntos`) son los de js/llamadas-sin-asunto-personas.js, que solo piden `nombreLista`,
   `nombre`, `categoria` e `hijos`.
   ============================================================ */
var PeticionesSinAsuntoPersonas = (function () {

  var CLASES = [['ALUMNADO', 'Alumnado'], ['TUTORES LEGALES', ''], ['PERSONAL', 'Personal'], ['EMPRESAS', 'Empresa'], ['ADMINISTRACIONES', 'Administración'], ['OTROS', 'Otros']];
  var TOPE = 30;
  var cache = null;

  function norm(t) { return U.normalizar(String(t || '')); }
  function soloElNombre(t) { return String(t || '').replace(/\s+\S*\d\S*\s*$/, '').trim(); }

  function hijosDe(p) {
    if (Array.isArray(p.hijos) && p.hijos.length) return p.hijos.map(function (h) { return soloElNombre(h.nombre); }).filter(Boolean);
    if (window.TutoresLegales && TutoresLegales.hijosDeTexto) return TutoresLegales.hijosDeTexto(p.campos && p.campos.Hijos).map(function (h) { return soloElNombre(h.nombre); }).filter(Boolean);
    return [];
  }

  /* «madre de Ruiz Pérez, Lucía»: qué es un tutor legal (`relaciones`: lo que dice el alumnado de cada tutor, por nombre). */
  function papelDeTutor(p, relaciones) {
    var s = norm(p.campos && p.campos.Sexo);
    var que = relaciones[norm(soloElNombre(p.nombre))] || relaciones[norm(p.nombre)] ||
      (/^(m|mujer|f)/.test(s) ? 'madre' : (/^(h|hombre|v|varon)/.test(s) ? 'padre' : 'tutor/a legal'));
    var hijos = hijosDe(p);
    if (!hijos.length) return que;
    return que + ' de ' + hijos[0] + (hijos.length > 1 ? ' y ' + (hijos.length - 1) + ' más' : '');
  }

  async function cargar() {
    if (cache) return cache;
    var lista = [], fuentes = {}, relaciones = {}, vistos = {};
    for (var i = 0; i < CLASES.length; i++) {
      try { fuentes[CLASES[i][0]] = (await Datos.cargar(App.E.datos, CLASES[i][0])).lista || []; } catch (e) { fuentes[CLASES[i][0]] = []; }
    }
    /* Un mismo tutor puede venir dos veces: se junta en una sola persona, con todos sus hijos. */
    var juntos = {}, orden = [];
    fuentes['TUTORES LEGALES'].forEach(function (t) {
      var k = norm(t.nombre), g = juntos[k];
      if (!g) { g = juntos[k] = { nombre: t.nombre, campos: {}, hijos: [] }; orden.push(k); }
      Object.keys(t.campos || {}).forEach(function (c) { if (c !== 'Hijos') g.campos[c] = t.campos[c]; });
      hijosDe(t).forEach(function (h) { if (!g.hijos.some(function (x) { return x.nombre === h; })) g.hijos.push({ nombre: h }); });
    });
    fuentes['TUTORES LEGALES'] = orden.map(function (k) { return juntos[k]; });
    fuentes.ALUMNADO.forEach(function (al) {
      try { (Datos.tutoresDe(al) || []).forEach(function (t) { if (t.nombre && t.relacion) relaciones[norm(soloElNombre(t.nombre))] = String(t.relacion).toLowerCase(); }); } catch (e1) { /* sin relación */ }
    });
    CLASES.forEach(function (c) {
      var cat = c[0];
      fuentes[cat].forEach(function (p) {
        var nombre = soloElNombre(p.nombre), papel = cat === 'TUTORES LEGALES' ? papelDeTutor(p, relaciones) : c[1], k = cat + '|' + norm(p.nombre);
        if (!nombre || vistos[k]) return;
        vistos[k] = true;
        lista.push({ nombre: nombre, papel: papel, categoria: cat, nombreLista: p.nombre, hijos: hijosDe(p),
          texto: nombre + (papel ? ' · ' + papel : ''), persona: nombre + (papel ? ' (' + papel + ')' : ''), busca: norm(nombre + ' ' + papel) });
      });
    });
    cache = lista;
    return cache;
  }

  function olvidar() { cache = null; }

  function registroDe(tercero) {
    if (!tercero || !cache) return null;
    return cache.filter(function (r) { return r.categoria === tercero.categoria && r.nombreLista === tercero.nombre; })[0] || null;
  }

  function buscar(texto) {
    var q = norm(texto);
    if (q.length < 2 || !cache) return [];
    var trozos = q.split(' ').filter(Boolean), salida = [];
    for (var i = 0; i < cache.length && salida.length < TOPE; i++) {
      if (trozos.every(function (t) { return cache[i].busca.indexOf(t) !== -1; })) salida.push(cache[i]);
    }
    return salida;
  }

  function asuntosDe(persona) { return window.LlamadasSinAsuntoPersonas ? LlamadasSinAsuntoPersonas.asuntosDe(persona) : []; }
  function buscarAsuntos(texto, persona) { return window.LlamadasSinAsuntoPersonas ? LlamadasSinAsuntoPersonas.buscarAsuntos(texto, persona) : []; }

  return { cargar: cargar, registroDe: registroDe, buscar: buscar, olvidar: olvidar, asuntosDe: asuntosDe, buscarAsuntos: buscarAsuntos, TOPE: TOPE };
})();
window.PeticionesSinAsuntoPersonas = PeticionesSinAsuntoPersonas;
