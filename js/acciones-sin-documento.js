/* ============================================================
   acciones-sin-documento.js — las acciones «Sin documento» de una tarea de la guía que se hacen con una ventana
   (fila 942, docs/942-ACCIONES-DE-BOTON-Y-VENTANA.md): Grabar o cambiar datos, Entregar, Recoger, Publicar, Pagar y Archivar.

   Una tarea de la guía de un tipo «lista de tareas» con una de estas acciones enseña en el asunto el botón de su acción
   («Grabado», «Entregado», «Recogido», «Publicado», «Pagado», «Archivado»). El botón abre la ventana de js/tarea-hecha-ventana.js
   (la de las tareas con ventana de los asuntos con hitos, js/tarea-hecha.js); al guardar, la tarea queda hecha con lo apuntado
   (`guionHecho[<tarea>].hechoCon`), enseña debajo la línea verde y deja su línea en el Registro. Ningún dato es obligatorio.
   Aquí: lo que une la acción de la guía con esa ventana, la línea verde bajo la tarea y lo que pasa al desmarcar la casilla.
   Nada del centro en el código: las personas y los sitios se leen de la aplicación.
   ============================================================ */
var AccionesSinDocumento = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  /* ¿La acción de esta tarea del asunto se hace con una ventana? */
  function esDeVentana(g) { return !!(g && g.ayuda && AyudasTarea.ventanaDe(g.ayuda)); }

  /* La tarea como la entiende la ventana de las tareas con ventana: su acción, «Cómo se hace» y lo que propone la guía. */
  function comoTarea(a, g) {
    var ay = AyudasTarea.efectiva(g) || g.ayuda, v = AyudasTarea.ventanaDe(ay);
    var persona = AyudasTarea.PERSONAS_VENTANA[ay.aquienEntrega];
    return {
      id: g.id, texto: g.texto, accion: v,
      como: window.AsuntoSinHitos && AsuntoSinHitos.comoDe ? AsuntoSinHitos.comoDe(a, g) : '',
      aQuien: (v === 'entregar' || v === 'recoger') && persona ? persona.id : '',
      donde: v === 'archivar' && ay.donde && typeof ay.donde === 'object' ? ay.donde : null,
      conceptoId: v === 'cobrado' && ay.concepto && ay.concepto !== AyudasTarea.CADA ? ay.concepto : ''   /* fila 943 */
    };
  }

  /* El botón: pide los datos, deja la tarea hecha y apunta el Registro (js/tarea-hecha.js › aplicar). Sin lo de la guía de «Cuándo» ni esperas. */
  function abrir(a, h, g, boton, guardar) {
    if (window.SoloConsulta && SoloConsulta.activo()) return;
    var t = comoTarea(a, g);
    guardar(boton, 'apuntar lo hecho', async function () {
      var r = t.accion === 'cobrado' ? await CobrarVentana.abrir(a, h, t)   /* fila 943: Cobrado, con el precio de la lista */
        : t.accion === 'peticion' ? await PeticionVentana.abrir(a, h, t)   /* fila 988: quién vino, cuándo y qué pidió */
        : await TareaHecha.pedir(a, h, t, t.accion, { sinPasos: 'La guía no dice cómo se hace. Se puede escribir en «Cómo se hace» de la tarea.' });
      if (!r) return;   /* «Cancelar»: la tarea sigue como estaba */
      await TareaHecha.aplicar(a, h, t, t.accion, r, { enLaLibreta: true });
      if (t.accion === 'cobrado' && window.PreciosGuardado) await PreciosGuardado.marcarUsado(r.conceptoId, r.precioId);   /* esa línea de precio ya no se cambia ni se borra */
      if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);   /* como la casilla: la última tarea pasa el asunto a Por liquidar */
    });
  }

  /* La línea verde bajo la tarea hecha: «✔ Entregado a Dirección · 12-dic-2026 · Francisco · nota». */
  function lineaHTML(g) {
    if (!esDeVentana(g) || !g.hecho || !g.hechoCon || !g.hechoCon.texto) return '';
    return '<div class="guion-hecha-linea ay-hecha-linea">' + esc(g.hechoCon.texto) + '</div>';
  }

  return { esDeVentana: esDeVentana, comoTarea: comoTarea, abrir: abrir, lineaHTML: lineaHTML };
})();
window.AccionesSinDocumento = AccionesSinDocumento;
