# 944 — Rellenar datos del asunto y Comprobar, en las tareas de la guía

**Título llano:** Tareas que piden datos del asunto o enseñan datos para comprobarlos
**Para qué:** que una tarea pida en su momento los datos que hacen falta (y, al contestarlos, salgan las tareas que tocan), y que una tarea de comprobar enseñe los datos que hay que comparar con el papel.
**Partes (tema 941):** 1) Acciones de botón y ventana, y la palabra «Acción» (fila 942) · 2) Cobrar, con la lista de precios (fila 943) · 3) Rellenar datos del asunto y Comprobar (fila 944)

## Lo que escribió Francisco
Ideas del tema 941: 928 «Hacer una pregunta: la tarea enseña una pregunta con sus respuestas y lo contestado rellena un dato del asunto (el que usan los «Solo si»)» · 929 «Enseñar datos para comprobar: se eligen los datos de la persona o del asunto que se ven en la tarea, con «Está bien» y «No coincide»» · 931 «Rellenar datos del asunto: la tarea pide los datos que se elijan y se marca cuando están puestos».
Aceptó la propuesta el 12-dic-2026 («Estoy de acuerdo»): 928 y 931 son una sola acción, y 929 va dentro de Comprobar.

## Lo que entendió Claude (acordado con Francisco el 12-dic-2026)

**Rellenar datos del asunto** (bloque «Sin documento» de «+ Acción»). Línea: «Pide los datos que se elijan dentro de la tarea y se marca cuando están todos puestos.»
- Pregunta en la guía **«¿Qué datos?»**: uno o varios datos del asunto, que se buscan escribiendo (la misma casilla que «Cuándo se hace»: sin escribir, los datos del tipo; al escribir, también los del centro). Lo que no existe se crea ahí mismo, avisando de los parecidos. Un dato elegido que no era del tipo pasa a serlo.
- En el asunto, bajo la frase de la tarea, salen esos datos para rellenarlos ahí mismo: un dato con respuestas fijas enseña sus respuestas como botones («A petición · Traslado · Fallecimiento», el elegido resaltado); un dato libre, su casilla (fecha, número o texto, como en «Datos del asunto»).
- Lo rellenado es el dato del asunto: sale igual en «Datos del asunto» y en las plantillas, y las tareas que solo salen según ese dato aparecen o desaparecen al momento.
- **Se marca sola** cuando todos sus datos tienen valor, se rellenen aquí o desde cualquier otro sitio. Una vez hecha, si después se vacía un dato, sigue hecha.
- Hecha: la línea verde dice los datos con su valor: «✔ Motivo: Traslado · 12-dic-2026 · Francisco», y el Registro lo apunta.
- La casilla se puede marcar y desmarcar a mano como en cualquier tarea.

**Comprobar** (bloque «Sin documento»). Línea: «Enseña los datos que se eligen para compararlos con el papel, con «Está bien» y «Falta algo».»
- Pregunta en la guía **«¿Qué datos se enseñan?»**: uno o varios datos de la persona o del asunto que la aplicación conoce (DNI, fecha de nacimiento, domicilio, teléfono, tutores…), buscados escribiendo; o «Ninguno».
- En el asunto, la tarea sin hacer enseña bajo la frase esos datos con su valor de este asunto, en una línea («DNI: 12345678Z · Fecha de nacimiento: 03-05-2011 · Domicilio: …»); un dato sin valor dice «(sin dato)». A la derecha, dos botones:
  - **«Está bien»**: la tarea queda hecha, sin ventana. Línea verde «✔ Comprobado · 12-dic-2026 · Francisco».
  - **«Falta algo»**: pide «Qué falta o qué está mal» (una línea, con «Guardar» y «Cancelar»). La tarea sigue sin hacer, en rojo, con «Falta: <lo escrito> · 12-dic-2026 · Francisco» a la vista. Después se puede pulsar «Está bien» o volver a «Falta algo» para cambiar la nota.
- Las dos cosas quedan en el Registro.
- Marcar la casilla a mano equivale a «Está bien»; desmarcarla la deja sin hacer y quita la línea verde.

## Pantalla de prueba
- No se pidió (Francisco eligió aprobar con la descripción, 12-dic-2026).

## Qué NO se hace en esta tarea
- «Verificar la identidad de quien lo pide»: idea 927, aparte; cuando entre, será una forma de Comprobar.
- Corregir desde Comprobar un dato que viene del Centro de datos: solo se enseña.

## Notas técnicas de Claude
- Necesita la fila 942 (bloques, palabra «Acción», línea verde y Registro de las acciones sin documento). No necesita la 943.
- Registro de acciones (`js/ayudas-tarea.js`): `rellenar` con la pregunta `datos` (lista de nombres de dato) y `comprobar` con la pregunta `ver` (lista de ids de campo, o `['ninguno']`). Son las primeras preguntas de varias respuestas: «Falta: qué datos» si la lista está vacía. Conservar los campos en `GuiasGuion.limpiarAyuda`.
- Buscador de «¿Qué datos?»: reutilizar el de `js/asunto-guia-cuando.js` (`sugerencias`, `buscarDato`, `engancharBuscador`, crear con `ListaNuevoListas.pedirCampoDeLista` y `escribirCampo`), aceptando también datos libres (no solo de lista cerrada) y varios.
- Controles en la tarea: `DatosDelAsuntoVista.controlHtml` / `enganchar` (`js/datos-del-asunto-vista.js`), envueltos con `U.conservandoLoEscrito` para no perder lo que se escribe al repintar; fechas con `U.alTerminarFecha`. Marcar sola: comprobar en `AyudasTareaAsunto.sincronizar` (o su equivalente en el fichero nuevo de la 942) que todos los datos tienen valor; no desmarcar al vaciarse.
- Datos de «¿Qué datos se enseñan?»: el catálogo de `CamposLista.reunir` (grupos Persona, Tutores, Asunto y del tipo), buscado escribiendo; el valor de cada uno, por el mismo camino que rellena las plantillas (`Plantillas.valoresDeAsunto` o lo que use `js/plantillas-documento.js`), para que coincida con lo que saldría en un documento.
- «Está bien» / «Falta algo»: reutilizar la lógica de `js/tarea-hecha.js` (`falta: { texto, quien, cuando }`, `hechoCon`).
- `docs/VOCABULARIO.md`: «Comprobado», «(sin dato)». Demostración: un tipo con «Preguntar el motivo» (Rellenar · Motivo, con tareas «Solo si» según el motivo) y «Comprobar la identidad» (Comprobar · DNI y Fecha de nacimiento); casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. Hijo de `docs/contexto/` al día.

## Cómo lo comprueba el segundo revisor
- En «Sin documento» salen Rellenar datos del asunto y Comprobar, con su línea.
- Rellenar pregunta «¿Qué datos?», se buscan escribiendo, se eligen varios y se crea uno nuevo ahí mismo; sin ninguno, «Falta: qué datos».
- En el asunto, un dato con respuestas fijas sale como botones y uno libre como casilla; al pulsar una respuesta salen al momento las tareas que dependen de ella.
- Con todos los datos puestos la tarea se marca sola; también si se rellenan desde «Datos del asunto». Vaciar un dato después no la desmarca.
- La línea verde dice los datos con su valor; el Registro lo apunta.
- Comprobar pregunta «¿Qué datos se enseñan?» con «Ninguno»; en el asunto la tarea enseña esos datos con su valor y «(sin dato)» donde falta.
- «Está bien» la deja hecha con «✔ Comprobado»; «Falta algo» pide la nota y la deja sin hacer, en rojo, con la nota; después «Está bien» la marca.
- Lo escrito en una casilla no se pierde mientras la pantalla se repinta.
- Marcar a mano la casilla de una tarea Comprobar hace lo mismo que «Está bien»: la deja hecha con la línea verde «✔ Comprobado · fecha · quien» y el apunte «Comprobado» en el Registro; desmarcarla la deja sin hacer y quita la línea. En las demás tareas la casilla a mano no cambia.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En un tipo con variantes, poner «Rellenar datos del asunto» con su dato de lista a la primera tarea y ver que, al contestar, salen las tareas de ese caso.
- Poner «Comprobar · DNI» a una tarea y pulsar «Está bien».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (12-dic-2026, Claude Code) BLOQUEADA con ATASCO PARA CLAUDE tras dos RECHAZADA del segundo revisor. 1ª vuelta (4 MAL, arreglados): los datos del centro no salían al escribir, un nombre parecido creaba un duplicado, el dato con respuestas fijas salía como desplegable y no como botones, la tarea no se marcaba al rellenar el dato desde «Datos del asunto», y el texto de «Añadir tarea» se perdía al guardar un dato. 2ª vuelta (1 MAL): marcar a mano la casilla de Comprobar no deja la línea verde «✔ Comprobado» ni el apunte en el Registro. No visto por el revisor: vaciar un dato (la app no deja dejar un dato sin valor desde «Datos»). Duda para Claude: si marcar a mano debe dejar la línea verde (el texto dice que equivale a «Está bien», pero en las demás tareas la casilla a mano no deja línea); el trabajo está sin fusionar en la rama `fila-944` y en la petición de cambios 500 (borrador).
- (12-dic-2026, Claude, respuesta al atasco) La duda se contesta con lo ya acordado con Francisco el 12-dic-2026 (apartado «Lo que entendió Claude»): marcar la casilla a mano de una tarea Comprobar equivale a «Está bien», con su línea verde y su apunte en el Registro. No es una pregunta para Francisco. Solo vale para las tareas con la acción Comprobar de esta fila; la casilla a mano de cualquier otra tarea queda como está. Lo he mirado en el código de la rama: la casilla (`casilla.onchange` de `js/asunto-sin-hitos.js`) solo llama a `Hitos.marcarGuion({ hecho })` y apunta «hecha», sin pasar por `TareaHecha.aplicar`, que es lo que escribe la línea y el Registro de «Está bien». Para retomar: partir de la rama `claude/eloquent-albattani-6h21et` (petición de cambios 500; la nota decía `fila-944` y esa rama no existe), fusionar `main` en ella, hacer que esa casilla, en una tarea Comprobar de esta fila, haga lo de «Está bien», pasar `npm test -- rellenar-y-comprobar` con una prueba nueva de ese caso y llamar a un revisor nuevo desde cero. Si lo aprueba, fusionar la 500 en `main` y publicar como cualquier fila.
- (13-dic-2026, Claude Code) Retomada: la casilla a mano de una tarea Comprobar (con la acción de esta fila) hace ahora lo de «Está bien» (línea verde «✔ Comprobado: está bien · fecha · quien» y apunte en el Registro); desmarcarla quita la línea. Prueba nueva en `rellenar-y-comprobar` (verde). Revisor nuevo desde cero: la 1ª vez salió RECHAZADA porque no encendió el interruptor «Guía» (sin él no salen «+ Acción» ni las preguntas); con esa pista de navegación, un revisor nuevo desde cero dio APROBADA: puntos 1 a 9 BIEN; no comprobado: vaciar un dato (la app no deja) y cerrar/archivar un asunto hasta el final en la demo (el botón «Cerrar igualmente» sigue desactivado, parece de la demo sin carpeta de archivo). Observaciones menores sin arreglar: «Falta: qué datos» se superpone al título, la casilla de «Importe» se repinta vacía tras guardar, «+ Añadir tarea» conserva el texto, «Guardando…» en el botón con «Falta algo» abierto.
