/* ============================================================
   llamadas-sin-asunto-personas.js — las personas con teléfono de toda la app y los asuntos de cada una (6-dic-2026, fila 843,
   docs/843-LLAMADA-SIN-ASUNTO.md), para «Quién ha llamado» y «¿De qué asunto es?» de la ventana de Inicio.

   `cargar()` lee una sola vez, al abrir la ventana, las seis listas de personas de la app (alumnado, tutores legales, personal,
   empresas, administraciones y otros) y deja una línea por cada teléfono: { nombre, papel, telefono, copia, categoria, nombreLista,
   hijos, custodia: false }. `buscar(texto)` filtra esa lista (al menos dos letras). Solo salen los que tienen teléfono. Solo lee.
   `asuntosDe(persona)`: los asuntos abiertos donde está (como tercero, como tutor legal del tercero, como quien lo pide o como
   relacionado).
   ============================================================ */
var LlamadasSinAsuntoPersonas = (function () {

  var CLASES = [['ALUMNADO', 'Alumnado'], ['TUTORES LEGALES', ''], ['PERSONAL', 'Personal'], ['EMPRESAS', 'Empresa'], ['ADMINISTRACIONES', 'Administración'], ['OTROS', 'Otros']];
  var TOPE = 30;
  var cache = null;

  function norm(t) { return U.normalizar(String(t || '')); }
  function soloElNombre(t) { return String(t || '').replace(/\s+\S*\d\S*\s*$/, '').trim(); }

  /* Los hijos de un tutor legal: los de la lista, o los que dice su columna «Hijos». */
  function hijosDe(p) {
    if (Array.isArray(p.hijos) && p.hijos.length) return p.hijos.map(function (h) { return soloElNombre(h.nombre); }).filter(Boolean);
    if (window.TutoresLegales && TutoresLegales.hijosDeTexto) return TutoresLegales.hijosDeTexto(p.campos && p.campos.Hijos).map(function (h) { return soloElNombre(h.nombre); }).filter(Boolean);
    return [];
  }

  /* «madre de Ortega Lima, Rosa»: qué es un tutor legal (`relaciones`: lo que dice el alumnado de cada tutor, por nombre). */
  function papelDeTutor(p, relaciones) {
    var s = norm(p.campos && p.campos.Sexo);
    var que = relaciones[norm(soloElNombre(p.nombre))] || relaciones[norm(p.nombre)] ||
      (/^(m|mujer|f)/.test(s) ? 'madre' : (/^(h|hombre|v|varon)/.test(s) ? 'padre' : 'tutor/a legal'));
    var hijos = hijosDe(p);
    if (!hijos.length) return que;
    return que + ' de ' + hijos[0] + (hijos.length > 1 ? ' y ' + (hijos.length - 1) + ' más' : '');
  }

  /* Los teléfonos de familia que el RegAlum trae sin tutor («Teléfono del tutor» a secas): salen como «tutores legales de <alumno>». */
  function telefonosDeFamilia(p) {
    var lista = [];
    Object.keys(p.campos || {}).forEach(function (k) {
      var n = norm(k), v = String(p.campos[k] || '').trim();
      if (/tutor|padre|madre|responsable|familia/.test(n) && /telefono|movil/.test(n) && LlamadasPersonas.digitos(v)) lista.push(v);
    });
    return lista;
  }

  async function cargar() {
    if (cache) return cache;
    var lista = [], vistos = {}, delTutor = {}, fuentes = {}, relaciones = {};
    for (var i = 0; i < CLASES.length; i++) {
      try { fuentes[CLASES[i][0]] = (await Datos.cargar(App.E.datos, CLASES[i][0])).lista || []; } catch (e) { fuentes[CLASES[i][0]] = []; }
    }
    /* Un mismo tutor puede venir dos veces (del RegAlum y de sus datos guardados): se juntan sus teléfonos y sus hijos. */
    var juntos = {}, ordenT = [];
    fuentes['TUTORES LEGALES'].forEach(function (t) {
      var k = norm(t.nombre), g = juntos[k];
      if (!g) { g = juntos[k] = { nombre: t.nombre, campos: {}, hijos: [] }; ordenT.push(k); }
      Object.keys(t.campos || {}).forEach(function (c) { if (c !== 'Hijos') g.campos[c] = t.campos[c]; });
      hijosDe(t).forEach(function (h) { if (!g.hijos.some(function (x) { return x.nombre === h; })) g.hijos.push({ nombre: h }); });
    });
    fuentes['TUTORES LEGALES'] = ordenT.map(function (k) { return juntos[k]; });
    /* Lo que el alumnado dice de cada tutor («madre», «padre»…). */
    fuentes.ALUMNADO.forEach(function (al) {
      try { (Datos.tutoresDe(al) || []).forEach(function (t) { if (t.nombre && t.relacion) relaciones[norm(soloElNombre(t.nombre))] = String(t.relacion).toLowerCase(); }); } catch (e1) { /* sin relación */ }
    });
    function poner(p, cat, nombre, papel, t) {
      var copia = LlamadasPersonas.digitos(t), k = cat + '|' + norm(p.nombre) + '|' + nombre + '|' + copia;
      if (!copia || vistos[k]) return;
      vistos[k] = true;
      lista.push({ nombre: nombre, nombreLista: p.nombre, categoria: cat, papel: papel, telefono: t, copia: copia, custodia: false,
        hijos: hijosDe(p), busca: norm(nombre + ' ' + papel + ' ' + copia + ' ' + t) });
    }
    /* Los tutores legales primero: su teléfono ya no sale otra vez como «familia» del alumno. */
    [1, 0, 2, 3, 4, 5].forEach(function (k) {
      var cat = CLASES[k][0];
      fuentes[cat].forEach(function (p) {
        var tels = [];
        try { tels = LlamadasPersonas.telefonosDe(p, cat); } catch (e2) { tels = []; }
        var nombre = soloElNombre(p.nombre);
        var papel = cat === 'TUTORES LEGALES' ? papelDeTutor(p, relaciones) : CLASES[k][1];
        tels.forEach(function (t) { poner(p, cat, nombre, papel, t); if (cat === 'TUTORES LEGALES') delTutor[LlamadasPersonas.digitos(t)] = true; });
        if (cat === 'ALUMNADO') {
          telefonosDeFamilia(p).forEach(function (t) {
            if (!delTutor[LlamadasPersonas.digitos(t)]) poner(p, cat, 'La familia de ' + nombre, 'tutores legales', t);
          });
        }
      });
    });
    cache = lista;
    return cache;
  }

  /* Hay que volver a leer si cambian las listas (la ventana se abre de nuevo y las lee otra vez). */
  function olvidar() { cache = null; }

  /* La línea de la lista que corresponde a una persona ya guardada ({ nombre de la lista, categoría }), para ordenar sus asuntos. */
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

  /* ---------- los asuntos de una persona ---------- */

  function abiertos() {
    return ElegirAsunto.todos().filter(function (x) { return !ElegirAsunto.estaArchivado(x.ficha); });
  }

  /* Los asuntos abiertos donde está esa persona, con los suyos primero; `persona` es una de las líneas de `buscar`. */
  function asuntosDe(persona) {
    if (!persona) return [];
    var nombres = [norm(persona.nombreLista || persona.nombre)];
    if (persona.categoria === 'TUTORES LEGALES') nombres = (persona.hijos || []).map(norm);   /* el tercero de sus asuntos es su hijo */
    var soloNombre = norm(persona.nombre);
    return abiertos().filter(function (x) {
      var f = x.ficha || {};
      if (nombres.some(function (n) { return n && ElegirAsunto.terceroDentroDe(f, n); })) return true;
      var pide = norm(f.loPide && f.loPide.nombre);
      if (pide && soloNombre && (pide.indexOf(soloNombre) !== -1 || soloNombre.indexOf(pide) !== -1)) return true;
      return (f.relacionados || []).some(function (r) { var n = norm(r && r.nombre); return n && soloNombre && (n.indexOf(soloNombre) !== -1 || soloNombre.indexOf(n) !== -1); });
    });
  }

  /* Los asuntos abiertos que salen al escribir: número, tipo y tercero están en el nombre de la carpeta. */
  function buscarAsuntos(texto, persona) {
    var q = norm(texto), propios = asuntosDe(persona), claves = {};
    propios.forEach(function (x) { claves[x.nombre] = true; });
    if (!q) return propios.slice(0, 40);
    var trozos = q.split(' ').filter(Boolean);
    var vale = function (x) { var n = norm(x.nombre + ' ' + ((x.ficha && x.ficha.numero) || '') + ' ' + ((x.ficha && x.ficha.tercero) || '')); return trozos.every(function (t) { return n.indexOf(t) !== -1; }); };
    return propios.filter(vale).concat(abiertos().filter(function (x) { return !claves[x.nombre] && vale(x); })).slice(0, 40);
  }

  return { cargar: cargar, registroDe: registroDe, buscar: buscar, olvidar: olvidar, asuntosDe: asuntosDe, buscarAsuntos: buscarAsuntos, TOPE: TOPE };
})();
window.LlamadasSinAsuntoPersonas = LlamadasSinAsuntoPersonas;
