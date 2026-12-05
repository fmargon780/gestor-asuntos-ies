# 832 — Borrar un documento que está en una tarea

**Título llano:** Al borrar un documento, quitarlo también de su tarea
**Para qué:** que una tarea no se quede enseñando un documento que ya no existe, y que quien lo borra sepa antes que está en una tarea.

## Lo que escribió Francisco
Aviso de soporte (propuesta de mejora), 2-dic-2026 11:42, pantalla «Ficha de un asunto», perfil
Administración, versión 01-dic-2026 · 14:29
(https://drive.google.com/file/d/1R_5fqcbWnKglXCFC2MBS3GlqIBBO564Q/view?usp=drivesdk):

> Un documento generado desde una tarea si es borrado (desde los documentos del asunto) sigue
> apareciendo en la tarea, pero si damos en su enlace, no lo encuentra; como es lógico.
> Creo que un comportamiento más lógico es que, al intentar eliminarlo, nos avise de que también
> está asociado a una tarea y, si se elimina del asunto, que desaparezca la referencia en la tarea.

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- Al pulsar «Borrar» en un documento del asunto que está colgado de una o más tareas, el cuadro
  «¿Mandar a la papelera?» añade, encima de «Se podrá recuperar desde Ajustes › Papelera.», la
  línea: «Este documento está en la tarea «<nombre de la tarea>». Si lo borras, la tarea se queda
  sin documento.» Con varias tareas: «Este documento está en las tareas «A» y «B». Si lo borras,
  esas tareas se quedan sin documento.»
- Si se confirma, esas tareas dejan de enseñar el documento: vuelven a estar como antes de tenerlo
  (sin documento colgado, sin «(ya no está)»).
- Excepción: si en el asunto queda su gemelo (el Word o el PDF del mismo documento), no sale la
  línea del aviso y la tarea pasa a enseñar el gemelo que queda.
- Si la tarea estaba marcada como hecha, sigue hecha.
- Si después se recupera el documento de la papelera, la tarea no vuelve a tenerlo colgado.
- Vale igual en los dos sitios donde se borra un documento del asunto a mano: la lista de
  documentos de la ficha y la ventana «Documentos».

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- No se toca el estado hecho/no hecho de la tarea.
- No se cambian los borrados internos que no pulsa nadie (sustituir, separar o unir PDF, cambiar un
  dato, repartir, la bandeja…): esos ponen otro documento en su lugar.

## Notas técnicas de Claude
- El documento de cada tarea vive en `h.guionDocumento[idTarea].doc` (`js/tareas-con-documento.js`;
  `version` es lo de «_Previas» y no se toca).
- Los dos botones de borrar a mano: `js/ficha-documentos-fila.js` (≈ línea 194) y
  `js/documentos.js` (≈ línea 234). Ambos llaman a `Papelera.preguntarBorrar(nombre, notaExtra)` y
  a `Papelera.mandarDocumentoDeAsunto`. No meter la limpieza dentro de `mandarDocumentoDeAsunto`:
  la usan también los borrados internos.
- Añadir a `TareasConDocumento` una función pura que, para un asunto y un nombre de fichero, diga
  qué tareas lo tienen colgado (comparando el nombre exacto y el que resuelve
  `TareasConDocumentoVista.nombreActual`) y si queda un gemelo (`mismo`/`claveDe`) entre los
  ficheros de la carpeta sin el que se borra; y otra que, tras borrar, quite la entrada
  (`poner(h, id, null)`) o la cambie al gemelo, dentro de `Hitos.cambiar`.
- El nombre de la tarea, el mismo texto que se ve en el panel.
- Tras borrar, repintar el panel de tareas (`HitosPanel.programarRepintado` si existe).
- Si el fichero nuevo o el tocado pasan de 400 líneas, partir en uno nuevo (`js/cargar-piezas-N.js`).
- Prueba nueva en `pruebas/` con el modo demo: generar un documento desde una tarea, borrarlo,
  comprobar el texto del cuadro y que la tarea ya no lo enseña; y el caso del gemelo.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En un asunto con una tarea que tiene su documento colgado, pulsar «Borrar» en ese documento:
  el cuadro nombra la tarea.
- Confirmar: la tarea ya no enseña el documento, ni con «(ya no está)».
- Con Word y PDF del mismo documento, borrar uno: sin línea de aviso y la tarea enseña el otro.
- Borrar un documento que no está en ninguna tarea: el cuadro sale como siempre.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Tarea pequeña, sin segundo revisor: la sesión comparó lo hecho con la instrucción (5-dic-2026).
- coincide: el cuadro nombra la tarea («la tarea «X»» / «las tareas «A» y «B»») encima de «Se podrá recuperar…» (prueba, pasos 1, 3 y 6).
- coincide: al confirmar, la tarea deja de enseñar el documento; la tarea hecha sigue hecha y no se pierde ninguna tarea (pasos 2 y 3).
- coincide: con el Word y su PDF, sin línea de aviso y la tarea pasa a enseñar el que queda (paso 4).
- coincide: un documento que no está en ninguna tarea, el cuadro de siempre; cancelar no toca nada (pasos 1 y 5).
- coincide: recuperarlo de la papelera no lo vuelve a colgar (la tarea ya no lo tiene; no hay código que lo restaure).
- no lo he podido ver: el botón «Borrar» de la ventana «Documentos» (js/documentos.js) en navegador; usa la misma función que la lista de la ficha, que sí se probó.
- decisión: una tarea hecha con versión en «_Previas» conserva esa versión (solo pierde el documento actual); el borrado interno (sustituir, unir…) no pasa por aquí.
