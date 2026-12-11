/* ============================================================
   espera-despues.js — «Después se espera a»: la tarea hecha queda esperando
   (fila 785, docs/785-DESPUES-SE-ESPERA-A.md; tema 694).

   La guía de un tipo «sin hitos» puede decir de una tarea `esperaA: <id de «A quién esperamos»>` (js/guia-espera-a.js).
   Se lee de la guía por `origenGuia`, no se copia al asunto. Lo que hace el asunto, con la espera de la fila 702
   (`guionHecho[<id>].espera = { quien, desde, volver }`, js/tarea-espera.js) y el día que propone la app
   (`TareaPapel.diaPropuesto()`):
   - Tarea sin papel: al marcar la casilla no queda hecha, queda esperando (`alMarcar`). «Ya ha llegado» la hace.
   - Tarea de un papel que enviamos: al quedar todos sus pasos hechos, queda esperando (`alQuedarEnviada`, desde js/tarea-papel.js).
   - Tarea de un papel que tiene que llegar: queda esperando cuando se hace la tarea de encima (js/papel-espera-recibir.js).
   En los tres casos, una vez puesta, `esperaPuesta` queda apuntada en la tarea: «Dejar de esperar» no la vuelve a poner.
   Una tarea que ya espera, hecha o «No aplica» no se toca.
   ============================================================ */
var EsperaDespues = (function () {

  function tipoDe(a) { return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || ''; }
  function categoriaDe(a) { return (a.ficha && a.ficha.categoria) || (a.leido && a.leido.categoria) || ''; }

  /* A quién dice la guía que se espera tras esta tarea ('' si a nadie). Función pura sobre las tareas de la guía.
     `esperaAlEnviar` (fila 723) equivale a «Familia» si el asunto es de alumnado y «Tercero» si no. */
  function quienDice(tareasGuia, g, categoria) {
    var t = (tareasGuia || []).filter(function (x) { return x.id === g.origenGuia; })[0];
    if (!t) return '';
    if (t.esperaA) return t.esperaA;
    if (t.ayuda && t.ayuda.espera === 'Sí') return categoria === 'ALUMNADO' ? 'tutor' : 'tercero';   /* fila 923: «¿Después se espera respuesta? Sí» */
    return t.esperaAlEnviar ? (categoria === 'ALUMNADO' ? 'tutor' : 'tercero') : '';
  }

  function guiaDe(a) {
    if (!window.GuiasDelCentro || !window.AsuntoSinHitosGuia) return [];
    return AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipoDe(a)) || []);
  }

  function quienDeLaGuia(a, g) { return g.origenGuia ? quienDice(guiaDe(a), g, categoriaDe(a)) : ''; }

  function libre(g) { return !g.hecho && !g.noaplica && !g.espera && !g.esperaPuesta; }

  /* Pone la espera de la tarea con el día propuesto, la apunta en el Registro y avisa de la fecha. */
  async function poner(a, h, g, quien, motivo) {
    if (window.SoloConsulta && SoloConsulta.activo()) return false;
    var dia = TareaPapel.diaPropuesto();
    await Hitos._guionInterno.editarHito(a.nombre, h.id, function (hito) {
      hito.guionHecho = hito.guionHecho || {};
      var e = hito.guionHecho[g.id] = hito.guionHecho[g.id] || {};
      e.espera = { quien: quien, desde: U.hoyIso(), volver: dia };
      e.esperaPuesta = true;
    });
    if (window.RegistroAsunto) await RegistroAsunto.auto(a, motivo + ' (volver a mirarlo el ' + (window.TareaEspera ? TareaEspera.diaCorto(dia) : dia) + '): ' + g.texto);
    if (window.TareaEspera) await TareaEspera.avisar();
    return true;
  }

  /* La casilla de una tarea sin papel: si la guía dice a quién se espera, la tarea no queda hecha, queda esperando.
     Devuelve true si ha puesto la espera (quien llama no la marca hecha). */
  async function alMarcar(a, h, g) {
    if (g.papel || !libre(g)) return false;
    var quien = quienDeLaGuia(a, g);
    if (!quien) return false;
    return poner(a, h, g, quien, 'Tarea en espera tras hacerla');
  }

  /* Una tarea de papel que enviamos con todos sus pasos hechos: ¿hay que ponerla en espera en vez de hecha? */
  async function alQuedarEnviada(a, h, g) {
    if (!g.papel || !libre(g)) return false;
    var quien = quienDeLaGuia(a, g);
    if (!quien) return false;
    return poner(a, h, g, quien, 'Tarea en espera tras enviar el papel');
  }

  /* Una tarea que ya está esperando por su guía no se marca hecha sola (js/tarea-papel.js › ponerHechas). */
  function estaEsperando(g) { return !!g.espera && !!g.esperaPuesta; }

  return { quienDice: quienDice, quienDeLaGuia: quienDeLaGuia, libre: libre, poner: poner, alMarcar: alMarcar,
           alQuedarEnviada: alQuedarEnviada, estaEsperando: estaEsperando, categoriaDe: categoriaDe, tipoDe: tipoDe };
})();
window.EsperaDespues = EsperaDespues;
