# 846 — «Nuestro» y «vuestro» también cambian con una alumna

**Título llano:** «Nuestra hija», no «nuestro hija»
**Para qué:** que las plantillas no digan «nuestro hija» ni «aquellos alumnas» cuando el asunto es de una alumna.

## Lo que escribió Francisco
Idea de Claude (3-dic-2026, de la fila 836): con una alumna, «nuestro hijo/a» sale «nuestro hija» en la nota del aula de convivencia (y en otras plantillas). Que el género también cambie «nuestro», «vuestro» y palabras parecidas de delante de la forma doble (hoy no, por orden de la instrucción de la fila 836).

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- En todas las plantillas, con una alumna, la palabra de delante de una forma doble cambia también si es «nuestro», «vuestro», «nuestros», «vuestros» o «aquellos»: «nuestro hijo/a» → «nuestra hija», «vuestro hijo/a» → «vuestra hija», «nuestros hijos/as» → «nuestras hijas», «aquellos alumnos/as» → «aquellas alumnas».
- Con un alumno, o sin saber si es chico o chica, el texto queda como está escrito.
- «Mi», «tu» y «su» no se tocan: no cambian.
- Hoy solo lo usa la nota del aula de convivencia, en dos frases: «la asistencia y puntualidad de nuestro hijo/a» y «con el tutor o la tutora de nuestro hijo/a». Con una alumna, las dos dicen «nuestra hija». La plantilla no se toca.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Otras palabras de delante («dicho», «otro», «mismo»…): si salen en una plantilla, se apuntan como IDEA.

## Notas técnicas de Claude
- `js/genero.js`, objeto `ARTICULOS` (fila 836): añadir `nuestro: 'nuestra'`, `vuestro: 'vuestra'`, `nuestros: 'nuestras'`, `vuestros: 'vuestras'`, `aquellos: 'aquellas'`. Nada más cambia: `articuloDeDelante` ya conserva la mayúscula y solo actúa con mujer y con formas que no son par conocido.
- Pruebas: ampliar `pruebas/genero*.mjs` con «nuestro hijo/a», «Nuestro hijo/a», «vuestro hijo/a», «nuestros hijos/as» y «aquellos alumnos/as», con alumna, alumno y sin sexo; y que la nota del aula rellenada con una alumna lleve «nuestra hija» dos veces y ningún «nuestro hija».
- La línea de la nota del aula en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En la demostración, un asunto del aula de convivencia de una alumna: «Ver» la nota dice «nuestra hija» en las dos frases.
- El mismo asunto con un alumno dice «nuestro hijo».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
