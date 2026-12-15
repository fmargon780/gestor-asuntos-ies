# 988 — Recibir una petición de palabra

**Título llano:** Apuntar lo que se pide en persona
**Para qué:** que una tarea de la guía pueda apuntar quién vino, cuándo y qué pidió de palabra, quede marcada al apuntarlo y lo deje en el Registro del asunto.

## Lo que escribió Francisco

Aviso de soporte del 15-dic-2026 10:51 (idea 975), desde la ficha de un asunto:

> Falta una acción para: Solicitud (ACTUALIZACION DE DATOS DEL ALUMNADO)
> Necesito poder anotar que he recibo una solicitud verbal presencialmente en ventanilla.

Tema 984 (reflexión del 15-dic-2026): «Apuntar lo que se pide en persona. Para qué: que una tarea de la guía pueda apuntar quién vino, cuándo y qué pidió de palabra, quede marcada al apuntarlo y lo deje en el Registro del asunto.» Nota de la reflexión: el nombre de la acción no lleva la palabra «ventanilla», que en la app nombra la Ventanilla Electrónica.

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)

- **Acción nueva «Recibir una petición de palabra»**, en el bloque «Sin documento» de la lista «+ Acción» (elegido por Francisco, opción 1). Su línea: «Apunta quién vino, cuándo y qué pidió de palabra; se marca al apuntarlo.»
- **«Petición», no «solicitud»:** SOLICITUD es un tipo de documento de la app; una palabra, un solo significado.
- **En la guía no pregunta nada:** la acción se elige y ya está completa (sin «Falta: …»).
- **En el asunto, la tarea enseña el botón «Apuntar la petición».** Abre una ventana titulada «Petición de palabra · <frase de la tarea>» con:
  - **«Quién vino»:** las personas del asunto con su nombre y su papel (el alumno o la alumna, sus tutores legales, por ejemplo «María López Ruiz (madre)»), y al final «Otra persona». Al elegir «Otra persona» aparece una casilla para escribir su nombre. Sale sin nadie elegido («Sin decir»). **No salen** Dirección, Jefatura de Estudios, Secretaría, Tutor/a ni «Familia» sin nombre: quien viene al mostrador es una persona concreta.
  - **«Día y hora»:** puesto el momento actual; se puede cambiar.
  - **«Qué pidió»:** recuadro de texto de varias líneas.
  - Botones «Cancelar» y «Guardar y marcar hecha».
- **Ningún dato es obligatorio:** guardar en blanco deja la tarea hecha.
- **Al guardar:** la tarea queda hecha y enseña debajo, en verde, una línea como «✔ Petición de María López Ruiz (madre) · 15-dic-2026 10:40 · Francisco · cambiar el teléfono de contacto» (sin persona: «✔ Petición de palabra · …»). La misma línea queda en el Registro del asunto.
- **Desmarcar la casilla** quita la línea verde de la tarea, como en las demás acciones sin documento; la línea del Registro con lo que se pidió **se queda**, y se añade la de «sin hacer».
- **Marcar la casilla a mano** deja la tarea hecha sin datos, como en las demás.
- **En un asunto de grupo** la acción se hace una vez para todo el grupo, no persona a persona.
- **No genera ningún papel** firmado por quien vino: es una anotación de Administración. Si un trámite necesita la firma de la persona, su guía usa «Generar un documento con una plantilla».

## Pantalla de prueba
- Sin pantalla: es una ventana pequeña como las de las demás acciones sin documento, descrita arriba; Francisco aprueba con la descripción.

## Qué NO se hace en esta tarea
- Apuntar una petición en persona desde la cabecera del asunto o desde Inicio sin asunto, como las llamadas: idea 989, aparte.
- Las tareas de los asuntos con hitos no cambian.

## Notas técnicas de Claude
- Leer antes `docs/942-ACCIONES-DE-BOTON-Y-VENTANA.md` (cómo se hicieron las acciones de ventana) y las zonas `docs/reglas-negocio/tareas-del-asunto.md` y `guias.md`.
- Registro de acciones: `js/ayudas-tarea.js` (`AYUDAS`): `{ id: 'peticion', bloque: 'sin', ventana: 'peticion', nombre: 'Recibir una petición de palabra', linea: …, preguntas: [], boton: 'Apuntar la petición', paso: '' }`, detrás de `llamar`.
- Ventana: `js/tarea-hecha-ventana.js` con la acción `peticion`: lista de personas propia (solo las del asunto de `LlamadasPersonas.personasDe` y el tercero, más «Otra persona» con casilla de texto), `datetime-local` en lugar de `date`, rótulo «Qué pidió» para la nota. Si el fichero pasa de 400 líneas, lo nuevo en uno propio (por ejemplo `js/peticion-ventana.js`, en su `js/cargar-piezas-N.js`). Los asuntos con hitos no deben ver cambio.
- Lo apuntado: `guionHecho[<tarea>].hechoCon` con `quien` (texto de la persona), `fecha`, `hora` y `nota`; `hechoDe('peticion', d)` da «Petición de <persona>» o «Petición de palabra»; la fecha con su hora en la línea. Registro: el camino de siempre (`TareaHecha.aplicar`).
- Comprobar que desmarcar no borra la línea del Registro con la petición (hoy no la borra: `Hitos` solo quita `hechoCon`).
- Grupo: `peticion` no entra en la lista de acciones que cuentan persona a persona (`js/tarea-de-grupo*.js`).
- `GuiasGuion.limpiarAyuda` y `Guias.normalizar` deben conservar `tipo: 'peticion'`.
- Demostración: en el tipo de lista de tareas de la demo con acciones, una tarea «Recibir la petición» con esta acción; caso en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. `docs/VOCABULARIO.md`: «Petición de palabra» (y que «solicitud» sigue siendo el tipo de documento). Poner al día el hijo de `docs/contexto/` que toque y `docs/contexto/QUE-ESTA-HECHO.md`.

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido, «+ Acción» de una tarea enseña en «Sin documento» «Recibir una petición de palabra» con su línea.
- Al elegirla, la tarea no dice «Falta: …» y no se hace ninguna pregunta.
- En el asunto, la tarea enseña «Apuntar la petición»; la ventana tiene «Quién vino», «Día y hora» (con el momento actual) y «Qué pidió».
- «Quién vino» lista las personas del asunto con nombre y papel y «Otra persona»; no lista Dirección, Jefatura de Estudios, Secretaría, Tutor/a ni «Familia» sin nombre.
- Con «Otra persona» aparece la casilla del nombre y lo escrito sale en la línea verde.
- Guardar en blanco deja la tarea hecha con «✔ Petición de palabra · …».
- Con datos, la línea verde y el Registro dicen persona, día y hora, quién lo apunta y lo pedido.
- Desmarcar la casilla quita la línea verde; el Registro conserva la línea de la petición.
- En un asunto de grupo, la tarea no cuenta «N de M»: se hace una vez.
- Un asunto con hitos y las demás acciones sin documento se ven y funcionan como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En la guía del tipo ACTUALIZACION DE DATOS DEL ALUMNADO, poner a la tarea «Solicitud» la acción «Recibir una petición de palabra».
- En un asunto de ese tipo, pulsar «Apuntar la petición», elegir a la madre o al padre, escribir lo que pidió y guardar: mirar la línea verde y el Registro.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (15-dic-2026, Claude Code) Segundo revisor (agente aparte, contexto limpio, servidor local): APROBADA a la primera. Coincide: la acción en «Sin documento» con su línea y sin preguntas; «Apuntar la petición» y la ventana (Quién vino, Día y hora, Qué pidió); personas con papel y «Otra persona»; línea verde y Registro; desmarcar conserva el Registro; grupo sin «N de M»; hitos y demás acciones como antes; consola sin errores. Avisos del revisor, sin cambiar: los tutores añadidos a mano salen como «(relacionado)», no «tutor» (así los guarda la app); «Pagados 12,00 €» es el texto de la fila 942, anterior. No lo he podido ver: un asunto con tutores legales venidos de Séneca (la demostración no los trae).
