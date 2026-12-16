# 990 — Petición de palabra desde la cabecera del asunto

**Título llano:** Apuntar una petición de palabra desde la cabecera de cualquier asunto
**Para qué:** que lo que alguien pide en persona en el mostrador se pueda apuntar en cualquier asunto, tenga o no su guía una tarea para ello, con quién vino, cuándo y qué pidió.
**Partes:** 1) Apuntar una petición de palabra desde la cabecera de cualquier asunto (esta fila). 2) Apuntar una petición de palabra desde Inicio, sin asunto (fila 991).

## Lo que escribió Francisco

Idea 989, apartada por él al diseñar el tema 984 (15-dic-2026): «Apuntar una petición de palabra desde la cabecera del asunto y desde Inicio sin asunto, como las llamadas».

Viene del aviso de soporte del 15-dic-2026 (idea 975), desde la ficha de un asunto: «Necesito poder anotar que he recibo una solicitud verbal presencialmente en ventanilla.»

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)

Diseñado con la prueba de diseño (cuatro pasos); Francisco aprobó el problema, el caso, los casos difíciles, las propuestas del repaso y el boceto («1» en cada paso).

- **Botón nuevo en la cabecera del asunto:** un bocadillo de conversación 💬 (icono de un solo color, sin texto, del mismo tamaño y aspecto que el del teléfono), justo a la derecha del teléfono y antes de «Ruta». Al pasar el ratón: «Apuntar petición de palabra». Sale en los dos moldes (lista de tareas y con hitos). En «solo consulta» se ve y no apunta nada, como el teléfono. Los directivos lo ven o no igual que ven el teléfono de la cabecera.
- **La palabra:** en todos los textos nuevos se escribe «petición de palabra» completo, nunca «petición» sola: en la app «Petición de precios» es otra cosa (Material). Una palabra, un solo significado.
- **La ventana** es la de la acción de la fila 988, con estos cambios cuando se abre desde la cabecera:
  - Título «Petición de palabra».
  - Arriba, «¿Es de una tarea?», solo si el asunto tiene tareas: se elige como en la ventana de la llamada desde la cabecera (salen primero los hitos en negrita sin sus tareas; al pulsar uno, sus tareas; en un asunto de lista de tareas, las tareas). Vale cualquier tarea. Vacía: «Ninguna».
  - «Quién vino»: las personas del asunto con su nombre y su papel y «Otra persona» con su casilla, como en la fila 988.
  - «Día y hora» con el momento actual (se puede cambiar) y «Qué pidió».
  - Botones «Cancelar» y «Apuntar».
- **Ningún dato es obligatorio.**
- **Al pulsar «Apuntar»:**
  - Siempre queda la línea en el Registro del asunto: «Petición de <persona> · <día hora> · <quién la apunta> · <lo que pidió>» (sin persona: «Petición de palabra · …»), con el día y la hora escritos en la ventana, no los del guardado. Si se eligió una tarea, la línea lo dice («· tarea: <frase de la tarea>»).
  - Si la tarea elegida es de la acción «Recibir una petición de palabra» y no estaba hecha, queda hecha con su línea verde, exactamente como si se hubiera apuntado desde su botón «Apuntar la petición».
  - Si la tarea elegida es otra, no se marca: la petición queda solo en el Registro, con la tarea nombrada. (Como las llamadas, que solo marcan solas las tareas de llamar.)
  - Un aviso verde: «Petición de palabra apuntada.» (o «Petición de palabra apuntada y tarea marcada.»).
- **Si el asunto se ha cerrado mientras la ventana estaba abierta** (otro ordenador lo archivó, lo unió o lo mandó a la papelera): al pulsar «Apuntar», aviso rojo «Este asunto ya está cerrado. No he apuntado la petición.» y la ventana sigue abierta con lo escrito.
- **Después:** una petición apuntada en un asunto no se corrige ni se borra; si hay un error, se escribe una nota o se apunta otra. Desmarcar la tarea quita la línea verde, y la línea del Registro con la petición se queda (como en la fila 988).
- **Asunto de grupo:** la petición se apunta una vez para todo el asunto, no persona a persona.
- **No cambia:** la acción «Recibir una petición de palabra» de la tarea, su botón «Apuntar la petición» y su ventana («Petición de palabra · <frase de la tarea>», «Guardar y marcar hecha») siguen exactamente igual. El teléfono no cambia.

## Pantalla de prueba
- Sin pantalla: la ventana ya existe (fila 988) y el botón copia al del teléfono. Francisco aprobó el boceto del 16-dic-2026 («1»).

## Qué NO se hace en esta tarea
- El botón de Inicio y las peticiones sin asunto: fila 991.
- Ningún papel firmado por quien vino.
- Corregir o borrar una petición ya apuntada en un asunto.

## Notas técnicas de Claude
- Leer antes `docs/988-RECIBIR-UNA-PETICION-DE-PALABRA.md`, `js/peticion-ventana.js`, `js/acciones-sin-documento.js`, `js/tarea-hecha.js`, y de las llamadas `js/llamadas-vista.js` (`botonCabecera`, `abrirDeCabecera`) y `js/llamadas-ventana.js` (cómo elige la tarea). Zonas: `docs/reglas-negocio/vista-del-asunto.md` y `tareas-del-asunto.md`.
- Lo nuevo en ficheros propios (`js/peticion-cabecera*.js`), cada uno por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`. `js/peticion-ventana.js` gana una opción (`o.cabecera`) para el título, «¿Es de una tarea?» y el botón «Apuntar»; sin la opción, idéntica a hoy. Si pasa de 400 líneas, lo nuevo va aparte. Nada con `U.envolver`.
- **El Registro sin tarea:** hoy la petición solo llega al Registro por `TareaHecha.aplicar(a, h, t, …)`, que exige una tarea. Para la petición sin tarea (o con una tarea que no se marca), escribir la línea del Registro por el mismo camino que usan las llamadas apuntadas desde la cabecera (`Llamadas.apuntar`), con `cuando` = día y hora de la ventana y `quien` = el usuario. Con una tarea de petición, por `TareaHecha.aplicar`, como desde su botón. Nunca dos líneas para la misma petición. Este camino se deja hecho para que la fila 991 lo use al llevar una petición a un asunto con su `cuando` y su `quien` originales.
- Asunto cerrado: antes de escribir, mirar que el asunto siga abierto (lápida en `borrados-listas.json` o ya no está en `asuntos.json`); si no, `U.fallo` con el texto de arriba y no se escribe nada.
- Grupo: la petición no entra en `ficha.marcasPorPersona` ni en `js/tarea-de-grupo*.js`.
- Guardado por `ColaGuardado`; `U.mientrasGuarda` solo alrededor de la escritura; repintar solo la cabecera, el Registro y la tarea tocada.
- Demostración: un asunto de lista de tareas con una tarea «Recibir la petición» (ya existe por la fila 988) y uno con hitos; caso en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. `docs/VOCABULARIO.md`: «Apuntar petición de palabra». Poner al día `docs/contexto/QUE-ESTA-HECHO.md`, el hijo de `docs/contexto/` que toque y `docs/CONTEXTO-CORTO.md`.
- Grande: segundo revisor.

## Casos
- Desde la cabecera de un asunto de ACTUALIZACION DE DATOS DEL ALUMNADO, la madre del alumno, «cambiar dirección y teléfono», sin tarea: línea en el Registro con su día y hora.
- Eligiendo la tarea «Recibir la petición» (acción de petición) sin hacer: queda hecha con su línea verde y una sola línea en el Registro.
- Eligiendo otra tarea: no se marca; el Registro nombra la tarea.
- «Otra persona» con nombre escrito: el nombre sale en la línea.
- Todo en blanco: «Petición de palabra · <día hora> · <quien>».
- Asunto con hitos: el botón está y «¿Es de una tarea?» enseña primero los hitos.
- Asunto de grupo: una sola petición, sin «N de M».
- Asunto cerrado desde otro ordenador con la ventana abierta: aviso rojo, nada guardado, ventana abierta.
- Solo consulta: el botón se ve y no apunta.

## Cómo lo comprueba el segundo revisor
- En la cabecera de un asunto de lista de tareas y de uno con hitos, a la derecha del teléfono, hay un bocadillo sin texto; al pasar el ratón dice «Apuntar petición de palabra».
- Al pulsarlo sale la ventana «Petición de palabra» con «¿Es de una tarea?» (si hay tareas), «Quién vino» (personas del asunto con su papel y «Otra persona»), «Día y hora» con el momento actual, «Qué pidió» y los botones «Cancelar» y «Apuntar».
- En el asunto con hitos, «¿Es de una tarea?» enseña primero los hitos y, al pulsar uno, sus tareas.
- Sin tarea: el Registro tiene la línea con persona, día y hora escritos (no los del guardado), quien apunta y lo pedido; ninguna tarea cambia.
- Con una tarea de «Recibir una petición de palabra»: queda hecha con su línea verde y en el Registro hay una sola línea.
- Con otra tarea: la tarea no se marca y la línea del Registro la nombra.
- Guardar en blanco apunta «Petición de palabra · …».
- Cambiar «Día y hora» a otra fecha: el Registro enseña esa fecha.
- Desmarcar la tarea marcada así quita la línea verde y el Registro conserva la petición.
- En un asunto de grupo, la petición no cuenta «N de M».
- En «solo consulta» el bocadillo no apunta nada.
- La tarea «Recibir la petición» con su botón «Apuntar la petición» y su ventana siguen como antes; el teléfono de la cabecera, también.
- Ningún texto nuevo dice «petición» sola: siempre «petición de palabra».
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- La próxima vez que alguien te pida algo en el mostrador sobre un asunto abierto, pulsa el bocadillo de su cabecera, elige quién vino, escribe lo que pidió y mira la línea en el Registro.

(Lo demás lo comprueba Claude con datos inventados.)

## Revisión y respuestas durante el trabajo
- (16-dic-2026) Revisor 1: RECHAZADA solo por el último punto: la línea del Registro y la línea verde dicen «Petición de <persona> · …», sin «de palabra». Es el formato que dicta esta instrucción («Petición de <persona> · <día hora> · …») y el de la fila 988; no se cambia. Se pasó un revisor nuevo con ese formato en su encargo.
- Revisor 2: APROBADA. Coincide en los 11 puntos (botón en los dos moldes, ventana, hitos primero, línea sin tarea con su día y hora, tarea de petición marcada con una sola línea, otra tarea nombrada y sin marcar, en blanco, fecha cambiada, desmarcar conserva el Registro, textos fijos «petición de palabra», tarea y teléfono sin cambios); consola sin errores, pantallas principales y crear/abrir/archivar bien.
- No lo he podido ver con revisor: «solo consulta» lo comprobó el revisor 1 (botón apagado) y la prueba `peticion-cabecera`. Hace la app algo que el texto no pide: nada propio; al desmarcar la tarea sale «Tarea sin hacer: …» en el Registro, como siempre.
