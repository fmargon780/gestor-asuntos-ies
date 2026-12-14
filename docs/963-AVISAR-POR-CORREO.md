# 963 — Avisar por correo desde una tarea

**Título llano:** Avisar por correo desde una tarea de la guía, sin documento
**Para qué:** que una tarea como «Avisar a Jefatura y a la tutoría del grupo» ofrezca su botón con el correo ya preparado y quede hecha sola al salir el correo.
**Partes (tema 946, «Más acciones para las tareas de la guía»):** 1) Avisar por correo desde una tarea (fila 963) · 2) Abrir el asunto que viene después, ya unido (fila 964) · 3) Llevar a la página donde se hace la tarea (fila 965) · 4) Las tareas de un asunto de grupo, persona a persona (fila 966)

## Lo que escribió Francisco
Tema 946 (reflexión del 13-dic-2026): «Más acciones para las tareas de la guía. Para qué: que una tarea de la guía pueda también abrir una página de Séneca o de la web, avisar por correo sin documento, abrir el asunto que viene después ya enlazado y repetir un trámite para cada persona de un grupo.»
Idea 933 (prevista por Claude el 11-dic-2026 a petición de Francisco, «dejarlas apuntadas como ideas»): «Ayuda nueva "Avisar a alguien": un correo con plantilla y sin documento, al tutor, al profesorado o a quien lo pide.» El 13-dic-2026 Francisco decidió abordarla sin esperar a un caso real.

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
- Acción nueva **«Avisar por correo»**, en el bloque «Sin documento» de «+ Acción», con su línea: «Abre el correo con la plantilla y se marca sola al salir».
- Preguntas en la guía: **«¿Con qué plantilla de correo?»** (se busca escribiendo; ofrece las plantillas de correo del tipo de asunto que **no** adjuntan un documento, cada una con su línea «va a <a quién dice la plantilla>»; última respuesta «Se elige en cada asunto») y **«¿Después se espera respuesta?»** (No · Sí, como en Enviar y Llamar).
- En el asunto, la tarea sin hacer ofrece el botón **«Avisar»**: abre la ventana de correo de siempre con esa plantilla puesta (a quién va, la copia y el texto, los de la plantilla; los huecos rellenos con los datos del asunto). Se revisa y se pulsa «Confirmar y enviar». Con «Se elige en cada asunto», la ventana sale con las plantillas del tipo para elegir.
- Al salir el correo, la tarea queda hecha sola, con la línea verde «Avisado · <fecha> · <quién>» bajo la frase, y el correo queda en el Registro como cualquier correo enviado. Con «Después se espera respuesta: Sí», queda «Esperando a…» con su día de reclamar.
- **Todo correo que sale guarda con qué plantilla salió**, venga de donde venga (el botón de la tarea, «Enviar ▾» de la cabecera, la ventana de correo abierta por otro camino). Un correo enviado con la plantilla de una tarea de aviso **marca la primera tarea sin hacer** que lleva esa plantilla, y solo esa. Una tarea con «Se elige en cada asunto» solo se marca con el correo que sale desde su propio botón.
- Si se cambia el texto a mano antes de enviar, la tarea se marca igual. Si en la ventana se cambia de plantilla, cuenta la plantilla con la que sale.
- Si a la tarea le falta la plantilla (sin contestar, borrada en Ajustes, o que ahora adjunta un documento), la tarea dice **«Falta: la plantilla de correo»** y no ofrece el botón; la casilla sigue para marcar a mano.
- La casilla se puede marcar y desmarcar a mano, como en todas las acciones.
- En un asunto de grupo, en esta fila la acción manda **un solo correo** a quien diga la plantilla, como en cualquier asunto. El aviso persona a persona es la fila 966.

## Casos (del tema 946)
- Caso a cámara lenta: anulación de matrícula de una alumna de 2.º ESO B; tarea «Avisar a Jefatura y a la tutoría del grupo» con la plantilla «Anulación: aviso a Jefatura y tutoría» (Para: la tutora, de la tabla de tutorías; copia: una lista del personal «Jefatura»). Diego pulsa «Avisar», no toca nada, envía; la tarea queda marcada con fecha y su nombre, y el correo en el Registro.
- La unidad no tiene tutor en el Centro de datos, o el tutor no tiene correo: la ventana avisa como hoy («Falta el correo de…»); se puede escribir a mano; sin enviar, la tarea sigue sin hacer.
- Plantilla borrada o que ahora adjunta un documento: «Falta: la plantilla de correo», sin botón.
- El mismo aviso desde «Enviar ▾» de la cabecera con esa plantilla: la tarea se marca igual.
- Dos tareas de aviso con plantillas distintas en el mismo asunto: cada una se marca solo con el correo de su plantilla. Dos tareas con la misma plantilla: el primer correo marca la primera; el segundo, la segunda.
- El envío falla (sin respuesta del programa de Google): aviso rojo de siempre; la tarea no se marca. Si no se sabe si salió (ámbar), tampoco se marca.

## Pantalla de prueba
- No se pidió: se aprobaron los bocetos en texto del 14-dic-2026 (los de esta fila: boceto 1, la lista de acciones y las preguntas; boceto 2, el botón «Avisar» y «Falta: la plantilla de correo»).

## Qué NO se hace en esta tarea
- El mensaje de Séneca como vía de la acción: fila 967 (idea aparte).
- El aviso a cada persona de un asunto de grupo: fila 966.
- Abrir el asunto siguiente y «Dónde se hace»: filas 964 y 965.
- Cambiar la ventana de correo, sus avisos de direcciones o las plantillas de correo.

## Notas técnicas de Claude
- Leer antes `docs/923-LA-TAREA-CON-SU-AYUDA.md`, `docs/942-ACCIONES-DE-BOTON-Y-VENTANA.md` y las zonas `docs/reglas-negocio/tareas-del-asunto.md` y `correo-y-seneca.md`.
- La acción va en el registro `AYUDAS` de `js/ayudas-tarea.js` (`id: 'avisar'`, `bloque: 'sin'`), con una pregunta nueva `plantillaCorreo` en `PREGUNTAS` (`cada: true`, `buscar: true`, `falta: 'la plantilla de correo'`) y `espera`. Las plantillas de correo: `Plantillas` (`_GESTOR/plantillas.json`), las del tipo del asunto (las «propias del tipo», como las ofrece hoy el cuadro), sin `adjuntar`. Guardar el `id` de la plantilla, no el nombre.
- El botón abre el cuadro de correo (`js/correo.js` › `js/correo-cuadro.js`) con la plantilla pedida (`plantillaPedida`, fila 271), sin tocar su pintado.
- **Que el correo recuerde su plantilla:** al enviar con éxito (`js/correo-cuadro.js`, junto a `marcarEnvioRealizado`, línea ~194), apuntar en el asunto `{ plantilla: <id>, cuando, quien, hilo }` (lista nueva de la ficha, fundida con `App.anotarLista`, nunca sustituida) y avisar por un punto de enganche nuevo (no envolver; si no hay remedio, `U.envolver` apuntado en `js/envolturas-esperadas.js`). Con eso, la marca de la tarea: la primera tarea sin hacer con esa plantilla que no tenga ya su envío. La fila 966 usará este mismo dato para los avisos de grupo (`js/grupo-avisos.js`): dejarlo preparado para que un aviso en bloque también lo apunte con su plantilla.
- La marca y la espera, como Enviar y Llamar: `EsperaDespues.alMarcar` antes de marcar hecha; lo apuntado en verde y el «Deshacer», como las acciones de la fila 942 (`js/acciones-sin-documento.js`). Desmarcar a mano no se vuelve a marcar solo con el mismo correo.
- Una tarea con «Se elige en cada asunto»: el botón lleva su identidad al cuadro y solo ese envío la marca.
- Ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`. Demostración y `docs/CASOS-DE-PRUEBA.md`: un tipo con esta acción y una plantilla de correo sin adjunto, y los casos de arriba. Línea en `js/novedades.js`. Poner al día `docs/contexto/` (tareas y correo).

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido, «+ Acción» enseña «Avisar por correo» en «Sin documento», con su línea.
- Sus preguntas: «¿Con qué plantilla de correo?» (se busca escribiendo; no salen las que adjuntan un documento; cada una dice a quién va; «Se elige en cada asunto») y «¿Después se espera respuesta?».
- Sin plantilla, la tarea dice «Falta: la plantilla de correo» y no tiene botón.
- En el asunto, «Avisar» abre la ventana de correo con la plantilla, los destinatarios y el texto puestos; al enviar, la tarea queda hecha con «Avisado · fecha · quién» y el correo está en el Registro.
- El mismo correo enviado desde «Enviar ▾» de la cabecera con esa plantilla marca la tarea.
- Dos tareas con la misma plantilla: un envío marca solo la primera.
- «Se elige en cada asunto»: un correo con esa plantilla mandado desde la cabecera no la marca; desde su botón, sí.
- «Después se espera respuesta: Sí» la deja «Esperando a…».
- Un envío que falla deja la tarea sin hacer.
- Desmarcar a mano funciona y no vuelve a marcarse sola.
- Un asunto con hitos y uno de lista de tareas sin esta acción, como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- La primera vez que haya que avisar a alguien en un trámite real, ponerle a esa tarea la acción «Avisar por correo» con su plantilla y enviar desde el botón (el envío real solo sale con el programa de Google de la cuenta común; en las pruebas es simulado).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (14-dic-2026) Revisor APROBADA a la primera. No visto: plantilla borrada tras guardar la acción (cubierto por la prueba `avisar-por-correo`). Observaciones del revisor, no son fallos: el cuadro de correo ofrece también las plantillas con documento (como siempre); marcar la casilla a mano no escribe la línea «Avisado»; «Para» sale vacío si el asunto no tiene dirección.
