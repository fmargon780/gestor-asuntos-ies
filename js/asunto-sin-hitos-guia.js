/* ============================================================
   asunto-sin-hitos-guia.js — la guía de un tipo «sin hitos» llega al asunto
   (18-nov-2026, fila 701, docs/701-GUIA-COMO-LISTA-DE-TAREAS.md).

   La guía de un tipo «sin hitos» es una lista de frases: un solo paso de `guias.json` con
   `listaDeTareas: true` y las frases en su `guion` (cada una puede llevar `soloSi`, js/solo-si.js).

   Al nacer, el asunto recibe una COPIA de esas tareas en el hito oculto donde vive su lista
   (`guionPropio`, con `deGuia: true`: salen sin la marca «solo aquí» y conservan su «Solo si»).
   Como son una copia, cambiar o borrar una frase en la guía no toca los asuntos abiertos; añadir una
   frase sí las lleva a todos (regla del 6-nov-2026, «añadir no es cambiar»). `tareasConocidas`
   apunta las frases de la guía que ya han llegado al asunto: una que se borró en el asunto no vuelve.
   ============================================================ */
var AsuntoSinHitosGuia = (function () {

  function pasoLista(pasos) { return (pasos || []).filter(function (p) { return p && p.listaDeTareas; })[0] || null; }

  /* Las líneas de la guía en su orden, rótulos incluidos (fila 706). */
  function lineasDe(pasos) {
    var p = pasoLista(pasos);
    return p ? (p.guion || []).filter(function (g) { return g && !g.pregunta && g.texto; }) : [];
  }

  /* Las tareas de la guía, en su orden. Fila 706: cada una lleva `grupo`, el texto del último rótulo que tiene encima
     (sin rótulo, nada); los rótulos no son tareas y no salen aquí. */
  function tareasDe(pasos) {
    var grupo = '';
    var salida = [];
    lineasDe(pasos).forEach(function (g) {
      if (g.rotulo) { grupo = g.texto; return; }
      salida.push(grupo ? Object.assign({}, g, { grupo: grupo }) : g);
    });
    return salida;
  }

  /* Las tareas de la guía de un tipo, ya puesta al día con el disco. */
  async function deLaGuia(tipo) {
    if (!window.GuiasDelCentro) return [];
    try { await GuiasDelCentro.ponerAlDia(); } catch (e) { /* se sigue con la que hay */ }
    return tareasDe(GuiasDelCentro.pasosDe(tipo));
  }

  function copia(g) {
    var c = { id: U.nuevoId('gp'), texto: g.texto, deGuia: true, origenGuia: g.id };
    if (g.soloSi) c.soloSi = JSON.parse(JSON.stringify(g.soloSi));
    if (g.papel) c.papel = g.papel;   /* fila 703: la tarea de papel de la guía */
    if (g.grupo) c.grupo = g.grupo;   /* fila 706: el rótulo bajo el que va */
    if (g.ayuda) {   /* fila 923: la ayuda de la tarea; llamar y copiar usan la acción de siempre */
      c.ayuda = JSON.parse(JSON.stringify(g.ayuda));
      if (g.ayuda.tipo === 'llamar') c.accion = 'llamar';
      if (g.ayuda.tipo === 'copiar') { c.accion = 'copiar'; c.receta = JSON.parse(JSON.stringify(g.receta || {})); }
    }
    if (g.accion === 'copiar') { c.accion = 'copiar'; c.receta = JSON.parse(JSON.stringify(g.receta || {})); }   /* fila 783: copia el papel de la tarea de encima */
    return c;
  }

  /* El día para volver a mirar una tarea que nace esperando: el que propone la app (hoy más los días hábiles de Ajustes). */
  function diaDeVolver() {
    try { if (window.TareaPapel && TareaPapel.diaPropuesto) return TareaPapel.diaPropuesto(); } catch (e) { /* hoy */ }
    return U.hoyIso();
  }

  /* Pone en el hito oculto `h` las tareas de la guía que no le habían llegado. Devuelve cuántas. */
  function darTareas(h, tareas) {
    var conocidas = h.tareasConocidas || [];
    var n = 0;
    (tareas || []).forEach(function (g) {
      if (conocidas.indexOf(g.id) !== -1) return;
      conocidas = conocidas.concat([g.id]);
      /* Fila 824: si el asunto ya tenía esa misma frase como tarea «solo aquí», esa pasa a ser la de la guía (no sale dos veces). */
      var misma = (h.guionPropio || []).filter(function (x) { return !x.deGuia && !x.origenGuia && U.normalizar(x.texto || '') === U.normalizar(g.texto || ''); })[0];
      if (misma) { misma.deGuia = true; misma.origenGuia = g.id; return; }
      var nueva = copia(g);
      h.guionPropio = (h.guionPropio || []).concat([nueva]);
      /* Fila 864: una tarea de la guía con «nace esperando» (`naceEsperando` + `esperaA`) llega ya esperando, con el día que propone la app. */
      if (g.naceEsperando && g.esperaA) {
        h.guionHecho = h.guionHecho || {};
        h.guionHecho[nueva.id] = { espera: { quien: g.esperaA, desde: U.hoyIso(), volver: diaDeVolver() }, esperaPuesta: true };
      }
      n++;
    });
    h.tareasConocidas = conocidas;
    return n;
  }

  function tipoDeAsunto(a) {
    if (window.App && typeof App.tipoDeAsunto === 'function') { try { return App.tipoDeAsunto(a); } catch (e) { /* se prueba la ficha */ } }
    return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || '';
  }

  /* Fila 1022: apunta como ya conocidas (sin darlas) las tareas `ids` en el hito oculto `h`: guardar la guía no lleva nada a un asunto
     abierto; solo el botón de llevar la guía lo hace (`ponerAlDia` las quita de aquí al llevarlas). Devuelve true si cambió algo. */
  function apuntarConocidas(h, ids) {
    var conocidas = h.tareasConocidas || [], nuevas = (ids || []).filter(function (id) { return conocidas.indexOf(id) === -1; });
    if (!nuevas.length) return false;
    h.tareasConocidas = conocidas.concat(nuevas);
    return true;
  }

  /* Al guardar la guía: las tareas que no estaban en la guía de antes se apuntan como conocidas en los asuntos abiertos de ese tipo
     que son una lista de tareas (no les llega nada). Un asunto que nazca después recibe la guía entera. */
  async function apuntarEnAbiertos(tipo, pasos, pasosAntes) {
    var antes = tareasDe(pasosAntes || []).map(function (g) { return g.id; });
    var ids = tareasDe(pasos).map(function (g) { return g.id; }).filter(function (id) { return antes.indexOf(id) === -1; });
    if (!ids.length || !tipo || !window.Gestor || typeof Gestor.asuntos !== 'function' || !window.AsuntoSinHitos) return;
    var claves = Gestor.asuntos().filter(function (a) { return tipoDeAsunto(a) === tipo; }).map(function (a) { return a.nombre; });
    if (!claves.length) return;
    await Hitos.cambiar(function (d) {
      claves.forEach(function (clave) {
        var e = d.porAsunto[clave], h = e && AsuntoSinHitos.hitoDe(e.hitos);
        if (h) apuntarConocidas(h, ids);
      });
      return d;
    });
  }

  /* Después de guardar la guía de un tipo «sin hitos»: reparte las tareas nuevas y devuelve la frase verde de después. */
  /* Lo que se enseña de la guía de un tipo: en uno «sin hitos», solo la lista de tareas (los hitos de antes se quedan sin usar). */
  function pasosVisibles(tipo, pasos) {
    var lista = esLista(tipo);
    return (pasos || []).filter(function (p) { return p && !!p.listaDeTareas === lista; });
  }

  /* Al guardar la guía de un tipo con hitos: la lista de tareas guardada (de cuando tuvo la casilla «Sin hitos») no se pierde. */
  function conservarLista(tipo, nuevos, antes) {
    if (esLista(tipo) || pasoLista(nuevos)) return nuevos;
    var p = pasoLista(antes);
    return p ? (nuevos || []).concat([p]) : nuevos;
  }

  function esLista(tipo) { return !!(window.AsuntoSinHitos && window.GuiaSinHitos && AsuntoSinHitos.tipoSinHitos(tipo)); }

  async function alGuardar(tipo, pasos, pasosAntes) {
    if (!esLista(tipo)) return '';
    if (window.CambiosAsuntosPasar) { try { await CambiosAsuntosPasar.aplicar(tipo); } catch (e) { U.accesorio('Guía guardada, pero no he podido terminar de repasar los cambios de los asuntos', e); } }   /* fila 824 */
    try { await apuntarEnAbiertos(tipo, pasos, pasosAntes); }   /* fila 1022: guardar no lleva nada a los asuntos abiertos */
    catch (e) { U.accesorio('Guía guardada, pero no he podido apuntar las tareas nuevas en los asuntos abiertos', e); }
    var n = tareasDe(pasos).length;
    if (!n) return tipo + ' se queda sin tareas en la guía.';
    return 'Guía de ' + tipo + ' guardada: ' + (n === 1 ? '1 tarea.' : n + ' tareas.');
  }

  /* La red de seguridad al abrir la ficha (Hitos.completarAsuntoConGuia): solo escribe si de verdad falta algo. */
  async function completar(clave, entradaLeida, pasos) {
    var h = window.AsuntoSinHitos && AsuntoSinHitos.hitoDe(entradaLeida && entradaLeida.hitos);
    var tareas = tareasDe(pasos);
    if (!h || !tareas.length) return null;
    var conocidas = h.tareasConocidas || [];
    if (tareas.every(function (g) { return conocidas.indexOf(g.id) !== -1; })) return null;
    var nuevas = 0;
    var datos = await Hitos.cambiar(function (d) {
      var e = d.porAsunto[clave];
      var hh = e && AsuntoSinHitos.hitoDe(e.hitos);
      nuevas = hh ? darTareas(hh, tareas) : 0;
      return d;
    });
    if (!nuevas) return null;
    return datos.porAsunto[clave] ? datos.porAsunto[clave].hitos : null;
  }

  /* Ajustes › Guía de un tipo «sin hitos»: «N tareas» y las frases en su orden, con su «Solo si». */
  function vistaHTML(pasos) {
    var tareas = tareasDe(pasos);
    if (!tareas.length) return '<div class="vacio">Todavía no hay tareas en la guía de este tipo.</div>';
    return '<p class="suave gsh-cuenta">' + (tareas.length === 1 ? '1 tarea' : tareas.length + ' tareas') + '</p>' +
      '<ol class="gsh-vista">' + lineasDe(pasos).map(function (g) {
        if (g.rotulo) return '<li class="gsh-vista-rotulo"><b>' + U.escapar(g.texto) + '</b></li>';   /* fila 706 */
        var cuando = window.SoloSi && g.soloSi ? SoloSi.etiqueta(g.soloSi) : '';
        return '<li>' + U.escapar(g.texto) + (cuando ? ' <span class="suave">· ' + U.escapar(cuando) + '</span>' : '') + '</li>';
      }).join('') + '</ol>';
  }

  return { conservarLista: conservarLista, vistaHTML: vistaHTML, pasoLista: pasoLista, tareasDe: tareasDe, lineasDe: lineasDe, deLaGuia: deLaGuia, darTareas: darTareas, apuntarConocidas: apuntarConocidas, alGuardar: alGuardar, esLista: esLista, pasosVisibles: pasosVisibles, completar: completar };
})();
window.AsuntoSinHitosGuia = AsuntoSinHitosGuia;
