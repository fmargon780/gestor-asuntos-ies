/* ============================================================
   papel-espera-recibir.js — la tarea de un papel que tiene que llegar queda esperando
   cuando se hace la tarea de encima
   (20-nov-2026, fila 723; 30-nov-2026, fila 785, docs/785-DESPUES-SE-ESPERA-A.md).

   Una tarea de papel que NOS LLEGA (por ejemplo «Recibir la parte firmada y el compromiso») puede llevar en la guía de
   su tipo «Después se espera a» (`esperaA`; antes de la fila 785, `esperaAlEnviar`). Cuando la tarea que tiene justo
   encima (la anterior que no es «No aplica») queda hecha, si esa tarea aún no tiene documento ni espera, queda
   esperando a quien diga la guía con la espera de la fila 702 (js/tarea-espera.js), y como día de volver a mirarlo,
   el que propone la app (hoy más los días hábiles de Ajustes, el mismo número que para la firma). Al llegar el día,
   el asunto vuelve a «En Administración» con «Reclamar a…». Cuando llega el documento, la tarea queda hecha
   (js/tarea-papel.js) y la espera deja de verse. Se lee de la guía cada vez, no se copia al asunto.
   Lo llaman js/papel-enviado.js, js/tarea-papel.js (sincronizar) y la casilla de js/asunto-sin-hitos.js.
   ============================================================ */
var PapelEsperaRecibir = (function () {

  /* ¿La guía del tipo dice que esta tarea espera? Función pura sobre las tareas de la guía. */
  function laGuiaLoDice(tareasGuia, g) {
    var t = (tareasGuia || []).filter(function (x) { return x.id === g.origenGuia; })[0];
    return !!(t && (t.esperaA || t.esperaAlEnviar));
  }

  /* Las tareas de papel de `guion` que tienen que quedar esperando ahora: sin hacer, sin documento, sin espera ni
     espera ya puesta, con la guía diciéndolo y con la tarea de encima hecha. Función pura. */
  function cuales(guion, guia) {
    return guion.filter(function (g, i) {
      if (!(g.papel && !g.hecho && !g.noaplica && !g.espera && !g.esperaPuesta && !(g.papelDoc && g.papelDoc.numero) && g.origenGuia && laGuiaLoDice(guia, g))) return false;
      for (var k = i - 1; k >= 0; k--) { if (guion[k].noaplica) continue; return !!guion[k].hecho; }
      return false;
    });
  }

  /* Pone la espera. Devuelve cuántas tareas ha puesto en espera. */
  async function alEnviar(a) {
    if (!a || !window.AsuntoSinHitos || !window.Hitos || !window.TareaPapel || !window.GuiasDelCentro || !window.AsuntoSinHitosGuia || !window.EsperaDespues) return 0;
    if (window.SoloConsulta && SoloConsulta.activo()) return 0;
    var h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(a.nombre));
    if (!h) return 0;
    var guia = AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(EsperaDespues.tipoDe(a)) || []);
    var lista = cuales(Hitos.guionDe(a, h), guia), n = 0;
    for (var i = 0; i < lista.length; i++) {
      var quien = EsperaDespues.quienDice(guia, lista[i], EsperaDespues.categoriaDe(a));
      if (quien && await EsperaDespues.poner(a, h, lista[i], quien, 'Tarea en espera')) n++;
    }
    return n;
  }

  return { alEnviar: alEnviar, laGuiaLoDice: laGuiaLoDice, cuales: cuales };
})();
window.PapelEsperaRecibir = PapelEsperaRecibir;
