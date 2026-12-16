/* ============================================================
   herramientas.js — la pestaña "Herramientas" (fila 200, apartado 7,
   docs/AJUSTES-DEL-TIPO-Y-HERRAMIENTAS.md).

   El marco no tiene nada propio: los cuatro bloques (Papelera, Traer
   el alumnado, Tablas de datos, Restaurar una copia de seguridad) los
   pintan sus propios módulos de siempre (js/papelera-ajustes.js,
   js/traer-datos.js + js/alumnado-bd.js, js/tablas-datos-pantalla.js,
   js/ajustes-mantenimiento.js), tal cual lo hacían dentro de
   Ajustes → Mantenimiento; aquí solo se los llama cada vez que se
   entra en la pantalla, igual que hacía App.pintarAjustesMantenimiento
   con ellos. Se llama desde App.ir (js/nucleo.js). */

App.pintarHerramientas = async function () {
  /* Fila 543: el bloque temporal «Tipos y su uso» sale al entrar, sin haber pasado antes por Ajustes. */
  if (window.TiposYSuUso) TiposYSuUso.crear();
  /* Fila 603: Etiquetas y Plantillas se cierran ANTES de cualquier espera (se abren desde un asunto o un tipo con App.ir; si se cierran después de un await, quedan ocultas). */
  if (window.EtiquetasPantalla) EtiquetasPantalla.cerrar();
  if (window.PlantillasPantalla) PlantillasPantalla.cerrar();
  /* Fila 551: «Aplicar el plan de las guías» (js/plan-guias-pantalla.js); sale al entrar y desaparece al aplicarlo. */
  if (window.PlanGuiasAplicar) await PlanGuiasAplicar.leerMarca();
  if (window.PlanGuiasPantalla) PlanGuiasPantalla.crear();
  /* Fila 657: «Aplicar el repaso de la lista común» (js/repaso-guias-pantalla.js); sale al entrar y desaparece al aplicarlo. */
  if (window.RepasoGuiasAplicar) await RepasoGuiasAplicar.leerMarca();
  if (window.RepasoGuiasPantalla) RepasoGuiasPantalla.crear();
  /* Fila 659: «Aplicar el repaso del dónde» (js/repaso-donde-pantalla.js); sale al entrar y desaparece al aplicarlo. */
  if (window.RepasoDondeAplicar) await RepasoDondeAplicar.leerMarca();
  if (window.RepasoDondePantalla) RepasoDondePantalla.crear();
  /* Fila 787: «Pasar los tipos al molde nuevo» (js/molde-nuevo-pantalla.js); sale al entrar y desaparece al pasarlos. */
  if (window.MoldeNuevo) await MoldeNuevo.leerMarca();
  if (window.MoldeNuevoPantalla) MoldeNuevoPantalla.crear(true);
  /* Fila 860: «Poner en orden los campos» (js/campos-orden-pantalla.js); sale al entrar y desaparece al hacerlo. */
  if (window.CamposOrden) await CamposOrden.leerMarca();
  if (window.CamposOrdenPantalla) CamposOrdenPantalla.crear(true);
  /* Fila 999: «Buscar cambios de nombre anteriores» (js/cambios-anteriores.js). */
  if (window.CambiosAnteriores) CambiosAnteriores.crear();
  /* Fila 259: al entrar se ve la lista de bloques; el control del registro se abre con su botón. */
  if (window.ControlRegistroPantalla) ControlRegistroPantalla.cerrar();
  /* Fila 344: las etiquetas también se cierran (antes de cualquier espera: se abren desde un asunto con App.ir); su botón se engancha. */
  if (window.EtiquetasPantalla) EtiquetasPantalla.enlazarBloque();
  /* Fila 320: lo mismo con la pantalla de plantillas; y la línea de su bloque («12 de Word · 30 de correo»). */
  if (window.PlantillasPantalla) await PlantillasPantalla.pintarBloque();
  /* Fila 310: lo mismo con la pantalla de actividades extraescolares, que se reabre si se vuelve de la ficha de una actividad. */
  if (window.ActividadesPantalla) await ActividadesPantalla.alEntrarEnHerramientas();
  if (typeof App.pintarPapelera === 'function') await App.pintarPapelera();
  if (typeof App.pintarCopias === 'function') await App.pintarCopias();
  if (window.TablasDatosPantalla) await TablasDatosPantalla.pintar();
  if (window.AlumnadoBD) await AlumnadoBD.pintarAjustes();
  /* Fila 292: nadie llamaba a esta; su lista salía siempre vacía. */
  if (typeof App.pintarBorradosFusion === 'function') await App.pintarBorradosFusion();
};
