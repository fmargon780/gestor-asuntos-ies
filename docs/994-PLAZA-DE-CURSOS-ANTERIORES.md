# 994 — Plaza para un curso anterior en el alta de un solicitante

**Título llano:** Dar de alta solicitantes de plaza de cursos pasados
**Para qué:** que en «Plaza para el curso» se pueda elegir, además del curso actual y el siguiente, uno de los diez cursos anteriores, para registrar a los solicitantes históricos y sacar sus etiquetas de archivo; y que «Cambiar los datos» de un solicitante con la plaza de un curso pasado deje guardar.

**Tamaño:** pequeña (arreglo de algo que no funciona como hace falta). Sin pantalla de prueba. Pasa el revisor de `CLAUDE.md` («El revisor»), como toda fila de esta app.

## Lo que escribió Francisco
Aviso de usuario (fila 994, 16-dic-2026 13:16, pantalla «Personas y empresas», perfil Administración, versión 16-dic-2026 · 12:48), tal cual:

> «Al crear un nuevo solicitante de plaza me da a elegir la opción ordinaria u extraordinaria del próximo curso, pero esto impide registrar solicitantes históricos. Lo que muestra ahora está bien como propuesta de lo que va a ser habitual, pero debería dejarme también elegir cursos pasados.»

16-dic-2026, a la propuesta de Claude: eligió la opción **1** (lista desplegable con los diez cursos anteriores, frente a escribir el curso a mano).

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)
En la ventana de un solicitante (la misma para «Dar de alta un solicitante» y «Cambiar los datos»), la casilla «Plaza para el curso»:

- **Sigue teniendo los dos botones de hoy**, con sus mismos textos: el curso actual con «(extraordinario)» y el siguiente con «(ordinario)». La regla de cuál sale marcado no cambia: de septiembre a febrero, el curso actual; de marzo a agosto, ninguno.
- **Gana un tercer botón, «Un curso anterior»,** seguido en la misma línea de una lista desplegable con los diez cursos anteriores al actual, del más reciente al más antiguo, escritos con los años enteros: con el curso actual 2026-2027, de «2025-2026» a «2016-2017». La lista empieza en «(elegir curso)».
- **Al elegir un curso en la lista, el tercer botón se marca solo.** Si se marca el tercer botón sin haber elegido curso en la lista, no deja guardar y avisa «Elige el curso anterior en la lista». Si después se pulsa uno de los dos botones de siempre, vale ese (lo elegido en la lista se ignora).
- **Los cursos anteriores no llevan «(ordinario)» ni «(extraordinario)»:** la app no sabe por qué procedimiento se pidió una plaza antigua.
- **El aviso de «lo que le toca por edad»** funciona igual con un curso anterior. Ejemplo: nacido en 2010 y plaza para 2022-2023 → «Nacido en 2010: en 2022-2023 le toca 1º de E.S.O.».
- **«Cambiar los datos» de un solicitante con la plaza de un curso anterior** abre con el tercer botón marcado y su curso elegido en la lista, y deja guardar sin tocar nada. Si su curso es más antiguo que los diez de la lista, la lista lo añade al final, marcado, para que no se pierda.
- **Lo que se guarda no cambia de forma:** «Plaza para el curso» guarda el curso como hasta hoy (`22-23`). «Curso de alta» lo sigue poniendo la app con el curso en que se da de alta en la app (hoy, `26-27`), así que el solicitante histórico registrado hoy sigue en `solicitantes.csv` este curso, el buscador de Etiquetas lo encuentra y el botón de Ajustes «Apartar a solicitantes-anteriores.csv» no lo aparta hasta que cambie el curso.
- **En Etiquetas** el solicitante sale con «solicitante · plaza para 2022-2023 · pide …», y el criterio «Solicitantes de plaza para el curso» ofrece también ese curso. Esto ya lo hace la app con lo que lea en «Plaza para el curso»; no se toca Etiquetas.
- **No desaparece nada** de la ventana.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba. Lo que verá Francisco está escrito arriba y es lo que aprobó.

## Qué NO se hace en esta tarea
- Ningún campo para guardar si la plaza antigua fue ordinaria o extraordinaria.
- Ningún cambio en cómo se apartan los solicitantes de años pasados, ni en «Curso de alta», ni en Etiquetas.
- Ningún curso más antiguo que los diez de la lista para un alta nueva.

## Notas técnicas de Claude
- `js/alta-solicitante-reglas.js`: `plazas(hoyIso)` añade `anteriores`: los diez cursos `cursoDeAno(anoDeCurso(actual) - k)`, k = 1…10, cada uno `{ valor: '25-26', texto: '2025-2026' }`. `opciones` y `marcada` no cambian.
- `js/alta-solicitante-cuadro.js`, rama `CAMPO.plaza` de `html`: tras los dos botones, un tercer `input type="radio" name="alta-plaza" id="alta-plaza-anterior" value="anterior"` con la etiqueta «Un curso anterior» y un `<select id="alta-plaza-anterior-curso">` con «(elegir curso)» y los diez cursos. Si `valores[c]` es un curso (forma `NN-NN`) que no es ni el actual ni el siguiente, el tercer botón sale marcado y ese curso elegido; si no está entre los diez, se añade al final como opción. Si `valores[c]` no tiene forma de curso, nada marcado (como hoy).
- `plazaElegida()`: si el marcado es «anterior», devuelve el valor del `select` ('' si «(elegir curso)»). En `revisar()`, con «anterior» marcado y sin curso, el bloqueo es «Elige el curso anterior en la lista» en lugar de «Elige para qué curso pide plaza». El `change` del `select` marca el tercer botón y llama a `revisar()` (el `change` del contenedor `#alta-plaza` ya lo recoge si el `select` va dentro de él).
- El ancho: la línea de los tres botones y la lista cabe en el ancho de la ventana; si no cabe, que pase a la línea siguiente entera (sin cortar el texto de un botón).
- Prueba: ampliar `pruebas/alta-solicitante-segura.mjs` (o una nueva `pruebas/alta-solicitante-plaza-anterior.mjs`) con: alta con curso anterior guardado como `22-23`; aviso de edad con ese curso; bloqueo sin curso en la lista; «Cambiar los datos» de un solicitante con `22-23` y con `12-13` (fuera de la lista) que abre marcado y guarda.
- `js/novedades.js`: una línea, «Al dar de alta un solicitante ya se puede elegir una plaza de un curso anterior (“Un curso anterior”), para registrar solicitudes de años pasados».

## Cómo lo comprueba el segundo revisor
- En la demostración, «Dar de alta un solicitante»: «Plaza para el curso» tiene los dos botones de siempre y un tercero, «Un curso anterior», con una lista que va de «2025-2026» a «2016-2017» (con el reloj de la demostración en el curso 2026-2027).
- Elegir «2022-2023» en la lista marca solo el tercer botón; con fecha de nacimiento de 2010, el aviso gris dice «Nacido en 2010: en 2022-2023 le toca 1º de E.S.O.».
- Marcar «Un curso anterior» sin elegir curso y pulsar Guardar: no cierra y avisa «Elige el curso anterior en la lista».
- Guardar el solicitante con plaza 2022-2023; abrir «Cambiar los datos» de esa persona: sale el tercer botón marcado y «2022-2023» elegido; Guardar cierra sin aviso.
- En Etiquetas, el buscador encuentra a esa persona con «plaza para 2022-2023», y el criterio «Solicitantes de plaza para el curso» ofrece «2022-2023».
- Los dos botones de siempre siguen funcionando como antes (alta con el curso actual: se guarda y Etiquetas lo enseña con su curso).

## Qué mirar al terminar
- Dar de alta un solicitante histórico con «Un curso anterior» y comprobar que sale en Etiquetas con ese curso.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 16-dic-2026, revisor (agente aparte): APROBADA a la primera. Los 6 puntos y las 3 fijas, BIEN. Observaciones: el aviso de edad también sale con los dos botones de siempre (ya era así); tras un primer Guardar fallido hay que elegir el curso en la lista (no se rellena solo, como pide el texto).
