# 985 — La lista de acciones se cierra y deja cambiar de acción

**Título llano:** Que la lista de acciones de una tarea de la guía se pueda cerrar sin buscar el botón y que deje cambiar de acción
**Para qué:** que al pulsar «+ Acción» la lista no se quede abierta ocupando la pantalla, y que una acción elegida por error se pueda cambiar por otra con un botón.
**Partes (tema 983, «Tanda de arreglos de diciembre»):** 1) La lista de acciones se cierra y deja cambiar de acción (fila 985) · 2) Un PDF firmado y sellado se coloca en su persona del grupo (fila 986)

## Lo que escribió Francisco
Aviso de soporte (propuesta de mejora), 15-dic-2026 10:58, pantalla «Ficha de un asunto», asunto A26-0822 (ACTUALIZACION DE DATOS DEL ALUMNADO), versión 15-dic-2026 · 06:45:
«Si pulso acción, se queda desplegado y deja de ser usable.
Si me equivoco de acción, no me deja cambiarla.»
Aviso completo: https://drive.google.com/file/d/10ZHp6ZRoASs3hY2gKawUp1VOFic9EB-8/view?usp=drivesdk (captura en la misma carpeta: «2026-12-15 105839 mejora.jpg»: la guía encendida, la tarea «Solicitud» con el cuadro «¿Qué acción lleva esta tarea?» abierto y más largo que la pantalla).

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)
- Solo en la guía encendida del asunto (el cuadro de la acción bajo una tarea de la guía). Nada más cambia.
- **«+ Acción» abre y cierra:** la primera pulsación abre la lista «¿Qué acción lleva esta tarea?»; otra pulsación la cierra.
- **«Cerrar» arriba:** el botón «Cerrar» pasa a la cabecera del cuadro, a la derecha de «¿Qué acción lleva esta tarea?», y deja de estar al final de la lista (no hay dos «Cerrar»). Se ve siempre sin bajar.
- **«Cambiar de acción»:** cuando la tarea ya tiene una acción, en su cuadro (el que enseña el nombre de la acción y sus preguntas) sale el botón «Cambiar de acción» junto al nombre de la acción. Al pulsarlo vuelve la lista de acciones:
  - eligiendo otra, la nueva sustituye a la anterior y las respuestas de la anterior se borran (eran preguntas de la otra acción); el cuadro enseña entonces la nueva con sus preguntas sin contestar;
  - eligiendo la misma, se queda como estaba, con sus respuestas;
  - cerrando la lista sin elegir («Cerrar»), la tarea sigue con la acción que tenía y vuelve su cuadro.
- «Hecho» y «Quitar la acción» siguen como hoy.
- El cambio va a la guía del tipo, como todo lo que se hace en la guía encendida: vale para este asunto y los que nazcan después. Una tarea que ya está hecha en este asunto no cambia lo que ya hizo (como hoy).

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Ningún cambio en las acciones mismas, en sus preguntas ni en lo que hacen en el asunto.
- Ningún cambio en el editor de la guía a toda la pantalla («⋯» › «Cambiar la guía…»), salvo que use este mismo cuadro: entonces lleva el arreglo sin más.
- Un PDF firmado y sellado en un grupo: fila 986.

## Notas técnicas de Claude
- `js/ayudas-tarea-editor.js` (`listaHTML`, `panelHTML`, `enganchar`) y `js/ayudas-tarea-asunto.js` (~línea 249: el `onclick` de `[data-ay-abrir]`, que con `data-ay-mas` siempre abre; que cierre si ya está abierta).
- «Cambiar de acción»: un estado de este ordenador por tarea de la guía (como `abiertas`), p. ej. `eligiendo[gid]`, que hace que `panelHTML` pinte la lista aunque haya `ayuda`. Elegir en ese modo: si es el mismo `tipo`, no se guarda nada; si es otro, `ponerAyuda` (ya sustituye la ayuda entera por `AyudasTarea.nueva(tipo)`, así que las respuestas anteriores se van). «Cerrar» en ese modo quita `eligiendo` y deja el panel abierto con la acción de antes.
- «No encuentro la acción que necesito» sigue en la lista, al final.
- Clases y botones: se mueve «Cerrar», no se duplica (quitar, no sumar). Estilos en `css/asunto-sin-hitos.css` (`.ay-panel`): la cabecera con el título a la izquierda y «Cerrar» a la derecha.
- Pruebas: buscar las que pulsan `[data-ay-cerrar]` o esperan «Cerrar» al final (`grep -rln "ay-cerrar\|Qué acción lleva" pruebas/`) y ajustarlas. Prueba nueva `pruebas/acciones-lista-cerrar.mjs` con: «+ Acción» abre y cierra; «Cerrar» está en la cabecera y cierra; con una acción puesta y una respuesta contestada, «Cambiar de acción» → otra acción sustituye y deja sus preguntas sin contestar; «Cambiar de acción» → la misma conserva la respuesta; «Cambiar de acción» → «Cerrar» conserva la acción y la respuesta.
- Ficheros de código por debajo de 400 líneas. Línea al principio de `js/novedades.js`, por ejemplo: «Guía del asunto: "+ Acción" abre y cierra la lista, "Cerrar" está arriba, y una acción elegida se cambia con "Cambiar de acción"».
- Regla de negocio: ya puesta por Claude en `docs/reglas-negocio/tareas-del-asunto.md` al aprobarse; no hay que tocarla.

## Cómo lo comprueba el segundo revisor
Tarea pequeña: sin segundo revisor; el revisor de `CLAUDE.md` pasa esta lista en la demostración, con la guía encendida en un asunto «Sin hitos»:
- En una tarea sin acción, «+ Acción» abre la lista y otra pulsación la cierra.
- Con la lista abierta, «Cerrar» se ve en la cabecera del cuadro sin bajar, cierra la lista, y no hay otro «Cerrar» al final.
- Elegida una acción con preguntas y contestada una, junto a su nombre sale «Cambiar de acción».
- «Cambiar de acción» y elegir otra: el cuadro enseña la nueva con sus preguntas sin contestar; al recargar, la tarea sigue con la nueva.
- «Cambiar de acción» y elegir la misma: sigue con su respuesta.
- «Cambiar de acción» y «Cerrar»: sigue la acción de antes con su respuesta.
- «Hecho» y «Quitar la acción» hacen lo de siempre.
- La app no hace nada que el texto no pida.

## Qué mirar al terminar
- En un asunto con la guía encendida, pulsa «+ Acción» en una tarea y vuelve a pulsarlo: la lista se cierra.
- Elige una acción, pulsa «Cambiar de acción» y elige otra: la tarea se queda con la nueva.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Revisor (local, contexto limpio): APROBADA, los 8 puntos y las 3 fijas BIEN. No lo ha podido ver: recarga completa del navegador (la demo no guarda). Usó A26-0048 porque ningún asunto «Sin hitos» de la demo tiene la lista del centro cargada.
