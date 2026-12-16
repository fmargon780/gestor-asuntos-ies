# 995 — «Plaza para el curso» sin el procedimiento de admisión

**Título llano:** Quitar «ordinario» y «extraordinario» de la plaza del solicitante
**Para qué:** que los botones de «Plaza para el curso» digan solo el año académico, porque un solicitante del curso actual puede venir del procedimiento ordinario de marzo o del extraordinario, y la etiqueta «(extraordinario)» hacía creer que no se podía registrar el primero.

**Tamaño:** pequeña (cambiar un texto). Sin pantalla de prueba. Pasa el revisor de `CLAUDE.md` («El revisor»), como toda fila de esta app.

## Lo que escribió Francisco
Aviso de usuario (fila 995, 16-dic-2026 13:54, pantalla «Personas y empresas», perfil Administración, versión 16-dic-2026 · 13:45), tal cual:

> «Tengo un solicitante de plaza en el proceso ordinario del pasado mes de marzo de 2026, para el curso 26-27. Pero no me da esa opción a la hora de darlo de alta.»

16-dic-2026, a la propuesta de Claude (primer botón «2026-2027 (este curso)»): «Me parece bien la 1, pero creo que es mejor quitar toda mención de si es ordinario u extraordinario. Una cosa es qué año académico corresponde y otra el procedimiento de admisión.»

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)
- La causa: con el curso actual 2026-2027, la plaza para 2026-2027 solo estaba en el botón «2026-2027 (extraordinario)», y la lista «Un curso anterior» empieza en 2025-2026. El solicitante del ordinario de marzo de 2026 sí se podía guardar con ese botón (la app guarda solo el curso, `26-27`), pero la etiqueta decía lo contrario.
- En la ventana de un solicitante (la misma para «Dar de alta un solicitante» y «Cambiar los datos»), la casilla «Plaza para el curso» queda así, con el curso actual 2026-2027:
  - primer botón: «2026-2027 (este curso)»;
  - segundo botón: «2027-2028 (curso siguiente)»;
  - tercer botón: «Un curso anterior», con su lista, sin ningún cambio.
- Ningún texto de la casilla nombra el procedimiento de admisión (ni «ordinario» ni «extraordinario»).
- No cambia nada más: la regla de qué botón sale marcado (de septiembre a febrero, el curso actual; de marzo a agosto, ninguno), lo que se guarda, el aviso de lo que le toca por edad, Etiquetas y «Curso de alta» siguen igual.
- No desaparece nada de la ventana.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Ningún campo para guardar el procedimiento de admisión.
- Ningún cambio en la lista de cursos anteriores ni en Etiquetas.

## Notas técnicas de Claude
- `js/alta-solicitante-reglas.js`, `plazas()`: los textos de `opciones` pasan a `textoDeCurso(actual) + ' (este curso)'` y `textoDeCurso(siguiente) + ' (curso siguiente)'`. Poner al día el comentario de encima (que no hable de ordinario ni extraordinario).
- Buscar en `js/` cualquier otro texto visible con «ordinario» o «extraordinario» ligado a la plaza del solicitante y cambiarlo igual (el 16-dic-2026 solo estaba en `plazas()`).
- Pruebas: `pruebas/alta-solicitante-segura.mjs` (líneas que comprueban «(extraordinario)» y «(ordinario)») pasan a los textos nuevos; `npm test -- alta-solicitante`.
- `js/novedades.js`: una línea, «En “Plaza para el curso” los botones dicen solo el año académico (“este curso”, “curso siguiente”), sin el procedimiento de admisión».

## Cómo lo comprueba el segundo revisor
- En la demostración (reloj en el curso 2026-2027), «Dar de alta un solicitante»: «Plaza para el curso» tiene tres botones: «2026-2027 (este curso)», «2027-2028 (curso siguiente)» y «Un curso anterior» con su lista.
- En toda la ventana no aparecen las palabras «ordinario» ni «extraordinario».
- Dar de alta un solicitante con «2026-2027 (este curso)»: se guarda; «Cambiar los datos» de esa persona abre con ese botón marcado; en Etiquetas sale con «plaza para 2026-2027».
- «Un curso anterior» con «2022-2023» sigue funcionando como antes (se guarda y Etiquetas lo enseña con ese curso).

## Qué mirar al terminar
- Abrir «Dar de alta un solicitante» y ver los dos botones con el año y «este curso» / «curso siguiente».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
