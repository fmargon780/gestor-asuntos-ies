# Reglas de negocio · Vista del asunto

Cubre: la pantalla de un asunto (cabecera, bloques, hitos a la vista), las llamadas de teléfono,
la franja «Importante» y ver un documento. Índice: `docs/REGLAS-NEGOCIO.md`. Lo sustituido:
`HISTORIA.md`. Las tareas por dentro: `tareas-del-asunto.md`.

## La pantalla

- La vista del asunto se rehízo entera porque estaba recargada, no invitaba a pensar ni enseñaba un flujo de trabajo claro; lo decidido para su diseño está en `docs/notas-diseno/622.md` (12 y 13-nov-2026, temas 602 y 630).
- En el hito no quedan botones sueltos («el hito pasaría a ser una mera estructura a la que colgar tareas»); tampoco «Hacer este hito». Generar y enviar tienen sus dos botones en la cabecera (`documentos.md`, fila 695) (13-nov-2026, tema 630).
- Al añadir una tarea, queda en la lista y no se abre ninguna ventana; después se pulsa su botón (13-nov-2026, tema 630).
- El responsable no se enseña cuando el hito es de Administración, ni se distingue entre Francisco y Diego; si es de otro, «Le toca a: …». En el resto de la app sigue (13-nov-2026, tema 630).
- Del menú del hito se quitan «Dejarlo solo informativo» (sigue en la guía) y «Enviar estado» (13-nov-2026, tema 630).
- Cabecera de una línea con tipo, número y tercero; el nombre de la carpeta no es el título. Sin pestañas: cinco bloques plegados a la derecha. «Datos» junta datos y contacto, campos del asunto y «El encargo»; «Quién lo pide» y «Por qué vía» salen con los campos, solo si están rellenos o el tipo los pide (13-nov-2026, tema 630).
- **Sin fecha límite, la cabecera no enseña nada;** el plazo se pone desde «⋯» › «Poner plazo…» (26-nov-2026, tema 691).
- **Con un documento abierto, la vista tiene tres columnas:** las tareas a la izquierda, más estrechas; el documento en el centro, la más ancha; y los bloques a la derecha, con «Datos» abierto. «← Carpeta» pasa a «Cerrar el documento»; «Solo el documento» lo deja a todo el ancho. En pantalla estrecha las tareas se pliegan en una tira «Tareas» (29-nov-2026, tema 796, fila 804).

## Lo importante

- **Lo excepcional de un asunto se fija arriba:** cualquier nota del diario del asunto se puede «Fijar arriba» y sale en una franja amarilla «Importante» bajo la cabecera, siempre a la vista, en los dos moldes; «Quitar de arriba» la saca de la franja pero la deja en el diario. No hay un sitio nuevo para escribir notas (4-dic-2026, tema 854, fila 867).
- **La franja sale también arriba en la ventana de enviar** un correo o un mensaje de Séneca desde el asunto (4-dic-2026, tema 854).

## Llamadas de teléfono

- «Llamar por teléfono» es una tarea más, con sus llamadas apuntadas debajo (intentos, si se habló y comentario). Se marca sola con la primera llamada hablada y se puede desmarcar (13-nov-2026, tema 565).
- También se apuntan llamadas emitidas y, sobre todo, recibidas que no salen de una tarea, dentro de un asunto (13-nov-2026, tema 565). Sin asunto, desde Inicio: `inicio-tablon-etiquetas.md` (3-dic-2026, tema 644).
- El botón de apuntar es un icono de teléfono a la vista, en la cabecera del asunto y en la tarea, no dentro del Registro (13-nov-2026, tema 565).
- Desde la cabecera la app pregunta si la llamada es de una tarea, y vale cualquier tarea, no solo las de llamar (le llaman por ella o le traen algo que necesita). Solo las de llamar se marcan solas (13-nov-2026, tema 565).
- Para elegir la tarea salen primero los hitos, en negrita y sin sus tareas; al pulsar uno, sus tareas (13-nov-2026, tema 565).
- Las llamadas de una tarea salen plegadas en una línea con su cuenta (13-nov-2026, tema 565).
- El día y la hora de la llamada se pueden cambiar al apuntarla; quién la apunta, no (13-nov-2026, tema 565).
- Una llamada apuntada se puede corregir y el Registro guarda cómo estaba antes. No se borra (13-nov-2026, tema 565).

## Peticiones de palabra

- **Una petición de palabra se apunta desde la cabecera de cualquier asunto**, con un bocadillo junto al teléfono («Apuntar petición de palabra»), tenga o no su guía una tarea para ello: quién vino, día y hora, qué pidió y, si se quiere, de qué tarea es. Siempre deja su línea en el Registro, con el día y la hora en que vino la persona; solo marca la tarea si es de «Recibir una petición de palabra». Ya en un asunto, no se corrige ni se borra. En los textos se escribe siempre «petición de palabra», nunca «petición» sola (en Material, «Petición de precios» es otra cosa). Francisco: «1» a cada paso de la prueba de diseño (16-dic-2026, idea 989, fila 990). Sin asunto, desde Inicio: `inicio-tablon-etiquetas.md`.
