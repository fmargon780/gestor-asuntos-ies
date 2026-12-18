# 1022 — Guardar la guía no toca los asuntos abiertos, en ningún sitio

**Título llano:** Que guardar la guía haga lo mismo con los asuntos abiertos, desde Ajustes o desde un asunto
**Para qué:** una sola regla en las dos pantallas de la guía: guardar vale para los asuntos que nazcan después, y los asuntos abiertos solo cambian al pulsar el botón de llevar la guía.

## Lo que escribió Francisco
18-dic-2026, al diseñar el aviso de la fila 1019: «que las cosas iguales se hagan iguales aunque se acceda de distinto lugar». Al enseñarle que, desde Ajustes, «Guardar» lleva solas a los asuntos abiertos las tareas añadidas y, desde el asunto, no les llega nada, eligió la opción 1: nada llega solo; se lleva con el botón, en los dos sitios.

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- **Una sola regla, para los tipos «sin hitos» (lista de tareas):** guardar la guía, desde Ajustes o desde un asunto con «Guía» encendida, vale para los asuntos que nazcan después (y, desde un asunto, para ese asunto). **Ningún asunto abierto cambia por guardar**: ni las tareas añadidas, ni las cambiadas, ni las quitadas.
- **Para llevar la guía a los asuntos abiertos está el botón**, en los dos sitios: «Llevar la guía a los demás asuntos abiertos» dentro del asunto (fila 1018) y «Guardar y llevar a los asuntos abiertos» en Ajustes (fila 1020). Lleva todo junto: lo añadido, lo cambiado y lo quitado, siempre en las tareas sin hacer.
- **Desde Ajustes cambia lo que hace «Guardar»:** hasta ahora las tareas añadidas llegaban solas a los asuntos abiertos del tipo; desde esta fila no llegan. Tampoco llegan más tarde, al abrir esos asuntos: solo con el botón.
- **La frase de la cabecera de la guía en Ajustes** pasa de «Una frase por tarea, en el orden en que salen en el asunto. Un rótulo nombra el grupo de tareas que tiene debajo. Las que añadas aquí llegan también a los asuntos abiertos de este tipo; cambiar o borrar una frase no los toca.» a «Una frase por tarea, en el orden en que salen en el asunto. Un rótulo nombra el grupo de tareas que tiene debajo. Lo que guardes aquí vale para los asuntos que nazcan después. Para ponerlo también en los asuntos abiertos de este tipo, pulsa «Guardar y llevar a los asuntos abiertos».»
- **Dentro del asunto no cambia nada:** ya funciona así (decisión del 11-dic-2026, tema 921).
- **Las guías de los tipos con hitos no cambian.**

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba. El texto de arriba es el que se pone.

## Qué NO se hace en esta tarea
- Cambiar nada de los tipos con hitos ni de su editor.
- Elegir a qué asuntos abiertos se lleva la guía (va a todos, fila 1018).

## Notas técnicas de Claude
- Necesita la fila 1020 publicada (la frase nombra su botón, y la fila 1018 por la 1020).
- Hoy las tareas añadidas desde Ajustes llegan a los asuntos abiertos porque `js/asunto-sin-hitos-guia.js` añade al asunto las tareas de la guía que no están en su `tareasConocidas` (regla del 6-nov-2026, «añadir no es cambiar»). Desde el asunto no llegan porque `AsuntoGuiaEncendida.cambiarGuia` apunta las nuevas como conocidas en los demás asuntos abiertos del tipo (`js/asunto-guia-encendida.js`, ~línea 175). Lo mismo tiene que pasar al guardar desde Ajustes: al guardar la guía de un tipo «sin hitos» por `js/guias-editor.js` (Ajustes y «⋯» › «Cambiar la guía…»), apuntar las tareas nuevas como conocidas en todos los asuntos abiertos del tipo, en un solo `Hitos.cambiar`. Reutilizar lo de `cambiarGuia` (sacarlo a una función común si hace falta), sin copiarlo.
- Desde un asunto con «⋯» › «Cambiar la guía…», el propio asunto sí se pone al día (como con «Guía» encendida); comprobar qué hace hoy y dejarlo así si ya lo hace.
- «Guardar y llevar» (fila 1020) y el botón de la 1018 quitan esas tareas de `tareasConocidas` al llevar la guía (lo hace `ponerAlDia`); comprobar que con esta fila siguen llegando.
- Un asunto que nace después del guardado recibe la guía entera, como hoy.
- Comprobar que `Hitos.llevarGuiaAAbiertos` (camino de los hitos) no toca los asuntos de lista de tareas; si los toca, que deje de hacerlo solo para ellos.
- Pruebas: tipo «sin hitos» con dos asuntos abiertos; desde Ajustes añadir una tarea, cambiar la frase de otra y quitar una tercera; «Guardar»: ningún asunto abierto cambia, tampoco al volver a abrirlos; un asunto nuevo nace con la guía nueva; «Guardar y llevar»: los dos quedan al día. Línea en `js/novedades.js`.
- **Reglas de negocio que esta fila deja puestas al día en el mismo commit:** en `docs/reglas-negocio/guias.md`, «Una guía por tipo», la línea «Lo escrito con «Guía» encendido vale para ese asunto…» ya la deja Claude escrita con la fila PENDIENTE; comprobar que el resto del fichero, `tareas-del-asunto.md` y `docs/contexto/HITOS-Y-GUIAS.md` no dicen ya «añadir no es cambiar» para los tipos «sin hitos» (si lo dicen, cambiarlo). En `docs/701-GUIA-COMO-LISTA-DE-TAREAS.md` y donde esté escrita la regla del 6-nov-2026, añadir debajo «Desde el 18-dic-2026 (fila 1022), en los tipos «sin hitos» guardar no lleva nada a los asuntos abiertos; se lleva con el botón». No borrar lo escrito.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La sesión compara lo hecho con esta instrucción y lo escribe abajo.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: añadir una tarea desde Ajustes, «Guardar», abrir un asunto abierto del tipo y ver que no la tiene; volver a Ajustes, «Guardar y llevar a los asuntos abiertos» y ver que ahora sí; leer la frase nueva de la cabecera.

## Revisión y respuestas durante el trabajo
18-dic-2026, revisor local (agente aparte, Playwright): APROBADA a la primera.
- Frase nueva de la cabecera en Ajustes: coincide.
- «Guardar» (añadir, cambiar, quitar): los dos asuntos abiertos no cambian, ni al reabrirlos: coincide.
- «Guardar y llevar a los asuntos abiertos»: los deja al día (añadido, cambiado y quitado): coincide.
- Dentro del asunto: lo escrito vale para ese asunto; «Llevar la guía a los demás asuntos abiertos» lo lleva: coincide.
- Asunto nuevo del tipo: nace con la guía entera: coincide.
- Consola, pantallas y crear/abrir/archivar: coincide.
- No lo he podido ver: que «llevar» no toca lo ya hecho (no se marcó ninguna tarea como hecha; lo cubre `llevar-guia-a-abiertos`).
Pruebas: 60 de lo tocado en verde (`guia-como-lista-de-tareas` reescrita para la regla nueva).
