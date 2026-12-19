# 1023 — Deshacer el último cambio de la guía

**Título llano:** Poder deshacer el último cambio al escribir la guía, durante un minuto
**Para qué:** que un error al pulsar mientras se escribe una guía (quitar una tarea, cambiarle la acción, moverla) se pueda deshacer enseguida, en Ajustes y dentro de un asunto, sin tener que volver a escribir lo perdido.

## Lo que escribió Francisco
18-dic-2026, al diseñar la fila 1021: «Además me preocupa en estas labores de edición en no poder deshacer la última acción al menos durante un minutillo, por si me equivoco al pulsar.» Al ver la propuesta, eligió la opción 1: solo el último cambio.

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- **Igual en las dos pantallas de la guía** de un tipo «sin hitos»: la de Ajustes (y «⋯» › «Cambiar la guía…») y la del asunto con «Guía» encendida.
- **Un botón «Deshacer: <lo último que se hizo>» en la cabecera de la guía.** En Ajustes, junto a «Cancelar». En el asunto, en la línea de la nota «Guía encendida: …». Ejemplos del texto: «Deshacer: quitar «Pedir a la familia el número de cuenta»», «Deshacer: cambiar la acción de «Guardar el recibí firmado»», «Deshacer: mover «Firma de Dirección»», «Deshacer: añadir el rótulo «Pago»». Sale después de cada cambio y desaparece **un minuto** después de ese cambio. Un cambio nuevo lo sustituye (y vuelve a contar el minuto).
- **Solo el último cambio.** Al pulsarlo se deshace ese cambio y el botón desaparece hasta el siguiente. No se puede ir más atrás.
- **Qué cuenta como cambio:** escribir la frase de una tarea o un rótulo (todo lo escrito en el campo hasta salir de él es un solo cambio), subir, bajar, quitar y añadir tareas o rótulos, poner, cambiar o quitar la acción y cada respuesta de sus preguntas, «Cuándo se hace», «Cómo se hace», «Después se espera a», y en Ajustes el papel y la casilla de copiar de las tareas que ya los tienen.
- **Al pulsarlo, la guía vuelve a como estaba antes de ese cambio.** En el asunto, ese asunto también: si se había quitado una tarea, reaparece en su sitio con su frase, su acción y sus respuestas. Las tareas ya hechas o marcadas «No aplica» no se tocan.
- **Después de «Guardar» en Ajustes** sale el aviso «Guía guardada.» con el botón «Deshacer» durante un minuto. Al pulsarlo, la guía del tipo vuelve a como estaba antes de abrir la pantalla, y sale el aviso verde «He dejado la guía como estaba.». Ningún asunto abierto cambia (con la fila 1022, guardar no los toca).
- **Si en ese minuto otra persona ha cambiado lo mismo** (por ejemplo Diego, en otro asunto del mismo tipo, la misma tarea), «Deshacer» no pisa su cambio: aviso ámbar «No lo he deshecho: otra persona ha cambiado esa tarea después.» y el botón desaparece.
- **No se deshace** «Llevar la guía a los demás asuntos abiertos» ni «Guardar y llevar a los asuntos abiertos» (ya piden confirmación con el número de asuntos), ni marcar una tarea como hecha (eso tiene su «Deshacer» en el menú ⋮ de la tarea).
- En «solo consultar», para un directivo y en un asunto cerrado no hay nada que deshacer (no se puede escribir la guía).

## Pantalla de prueba
- Sin pantalla: un botón en la cabecera de cada pantalla y el aviso de siempre con «Deshacer», como ya hay en la aplicación (`js/campo-desde-el-asunto.js`).

## Qué NO se hace en esta tarea
- Deshacer varios pasos atrás (Francisco eligió solo el último).
- Deshacer en las guías con hitos o en otras pantallas de Ajustes.
- Deshacer al llevar la guía a los asuntos abiertos.

## Notas técnicas de Claude
- Necesita las filas 1021 y 1022 publicadas: deshace también lo que añaden (rótulos, «Cómo se hace» y «Después se espera a» en el asunto) y se apoya en que guardar desde Ajustes no toca los asuntos abiertos. La 1020 va antes que la 1022.
- Leer antes `docs/1020-ACCION-DESDE-AJUSTES.md`, `docs/1021-COMPLETAR-LA-GUIA-DESDE-EL-ASUNTO.md`, `docs/1022-GUARDAR-LA-GUIA-NO-TOCA-LOS-ABIERTOS.md` y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- Una sola pieza para las dos pantallas (fichero nuevo, por ejemplo `js/guia-deshacer.js`, apuntado en su `js/cargar-piezas-N.js`, por debajo de 400 líneas): guarda la última foto «antes» y «después» de la tarea o tareas tocadas, el texto del botón y la hora; pinta el botón; lo quita al minuto con un temporizador.
- Asunto: todo cambio pasa por `AsuntoGuiaEncendida.cambiarGuia(a, mutar)`. Guardar ahí, antes de `mutar`, la copia del `guion` de la guía y, después, la del resultado; deshacer es otro `cambiarGuia` que devuelve a su estado «antes» solo las tareas que el cambio tocó (y el orden, si fue mover), tras comprobar que siguen como en la foto «después»; si no, el aviso ámbar. El asunto se pone al día como con cualquier cambio (`ponerAlDia`), y una tarea quitada vuelve con su `origenGuia` (comprobar que `tareasConocidas` no la deja fuera).
- Ajustes: los cambios están en `tareas` en memoria (`js/guia-sin-hitos.js`); guardar una copia de `tareas` antes de cada cambio y, al deshacer, volver a ella y `pintarTodo`. Para «Guía guardada»: guardar los pasos del tipo leídos al abrir; deshacer los vuelve a guardar por `GuiasDelCentro.cambiarPasos` solo si la guía sigue como quedó al guardar (si no, el aviso ámbar). El aviso, con `U.aviso` y su `boton`/`alPulsar`, como `js/campo-desde-el-asunto.js`, con duración de un minuto.
- El texto del botón usa la frase de la tarea entre comillas latinas, cortada a 40 caracteres con «…».
- Demostración y `docs/CASOS-DE-PRUEBA.md`: lo que ya dejen las filas 1020 y 1021 basta; añadir un caso de «otra persona ha cambiado esa tarea».
- Pruebas: en el asunto, quitar una tarea con acción y respuestas → «Deshacer: quitar «…»» → vuelve igual; cambiar una respuesta y deshacer; mover y deshacer; el botón desaparece al minuto (adelantar el reloj de la prueba, no esperar); un segundo «Deshacer» no existe; cambio de otra persona en medio → ámbar y nada cambia. En Ajustes, lo mismo en memoria y «Guía guardada» → «Deshacer» deja la guía como estaba. Línea en `js/novedades.js`.
- **Reglas de negocio que esta fila deja puestas al día en el mismo commit:** en `docs/reglas-negocio/guias.md`, «El editor», la línea del deshacer ya la deja Claude escrita con la fila PENDIENTE; comprobar que es verdad al terminar. `docs/VOCABULARIO.md`: «Deshacer» ya existe; no hace falta otra palabra.

## Cómo lo comprueba el segundo revisor
- En `?demo=1&auto=1`, un asunto de lista de tareas con «Guía» encendida: quitar con ✕ una tarea que lleva acción. En la línea de la nota sale «Deshacer: quitar «<frase>»». Pulsarlo: la tarea vuelve en su sitio, con su acción y sus respuestas, y el botón desaparece.
- Cambiar una respuesta de una acción: sale «Deshacer: …»; pulsarlo: la respuesta vuelve a la de antes.
- Subir una tarea y deshacer: vuelve a su sitio.
- Hacer dos cambios seguidos: el botón nombra solo el último y deshace solo ese; después no hay botón.
- Esperar un minuto sin tocar nada: el botón desaparece.
- En la guía de Ajustes del mismo tipo: quitar una tarea → junto a «Cancelar» sale «Deshacer: quitar «…»»; pulsarlo la recupera.
- «Guardar» en Ajustes: sale «Guía guardada.» con «Deshacer»; pulsarlo: aviso «He dejado la guía como estaba.» y, al volver a abrir la guía, está como antes de los cambios.
- «Llevar la guía…» y «Guardar y llevar…» no dejan botón de deshacer.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: lo de la lista del revisor.
- Francisco: nada obligado; la próxima vez que se equivoque al escribir una guía, usarlo.

## Revisión y respuestas durante el trabajo
(Lo escribe la sesión que programe la fila.)

(19-dic-2026) Revisor local, sin ver el código: APROBADA a la primera. Coincide: quitar con ✕ una tarea con acción y deshacer (vuelve con su acción y respuestas); cambiar una respuesta y deshacer; subir y deshacer; dos cambios seguidos (solo el último); el botón desaparece al minuto; en Ajustes, quitar y deshacer junto a «Cancelar»; «Guardar» → «Guía guardada.» con «Deshacer» → «He dejado la guía como estaba.»; «Llevar…» y «Guardar y llevar…» no dejan botón. No lo he podido ver: el aviso ámbar con otra persona real (lo cubre `pruebas/guia-deshacer.mjs`).
Avisos del revisor, no cambian el texto acordado: tras deshacer el «Guardar» de Ajustes, la tarjeta «Guía» desplegada enseña el recuento viejo hasta volver a entrar; el «Deshacer» de un asunto sigue tras «Llevar la guía…» y solo deshace en ese asunto; el botón de Ajustes corta con «…» las frases largas (el texto entero está en su ayuda). Otra frase: el aviso de después de guardar, en un tipo de lista de tareas, ahora es «Guía guardada.» (antes «Guía de X guardada: N tareas.»).
