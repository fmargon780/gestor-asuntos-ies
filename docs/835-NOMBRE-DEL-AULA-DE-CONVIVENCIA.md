# 835 — El tipo del aula de convivencia, bien escrito

**Título llano:** El nombre del aula de convivencia, sin la errata
**Para qué:** que el tipo se llame «EXPULSIÓN AULA CONVIVENCIA» y no «CONVICENCIA», sin perder los asuntos viejos.
**Partes:** es la primera de las tres del tema «Arreglos del aula de convivencia»: el nombre (esta), el masculino o femenino en la nota y cambiar los datos de un asunto.

## Lo que escribió Francisco
El tipo de asunto se llama «EXPULSIÓN AULA CONVICENCIA» (errata, falta una «V»). Corregir el nombre sin perder los asuntos viejos ni el alias «EXPULSIÓN CASA». (idea 725, 20-nov-2026)

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- En la app real del centro, el nombre lo cambia Claude desde el chat con «Cambiar el nombre» de Ajustes (lo que ya hace la app: el nombre viejo se queda como nombre antiguo del tipo, las carpetas abiertas se renombran y el archivo no se toca). Eso no es de esta fila.
- Esta fila corrige el nombre dentro de la app: en la demostración y en lo que la app pone sola a un centro (la guía, los datos, las plantillas del tipo). Así un centro nuevo y la demostración ya lo traen bien escrito.
- «EXPULSIÓN AULA CONVICENCIA» y «EXPULSIÓN CASA» siguen reconociéndose como nombres antiguos del mismo tipo.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Renombrar el tipo en el `_GESTOR` del centro: lo hace Claude con el botón que ya existe.

## Notas técnicas de Claude
- `datos-biblioteca/aula-convivencia.json`: `tipo.nombre` = «EXPULSIÓN AULA CONVIVENCIA», `alias` = [«EXPULSIÓN AULA CONVICENCIA», «EXPULSIÓN CASA»]; `indice` igual que el nombre nuevo si `PlantillasCentro.cargar({ soloTipo })` casa por él (mirarlo).
- `plantillas/nota-aula-convivencia.md`, `plantillas/correo-nota-aula-convivencia.md` y `plantillas/indice.json`: `tipo` con el nombre nuevo. Comprobar que, en un centro con el tipo aún mal escrito, las plantillas se siguen casando con él (`TiposNombre.nombresDe` / alias).
- `js/aula-aviso-pantalla.js` (`TIPO`), comentarios de `js/aula-convivencia*.js` y `js/plantillas.js`, `js/demo/datos-aula.js` (nombre y nombre corto «EXPUL. AULA CONVIVENCIA»; la búsqueda exacta de la línea 49 pasa a `AulaConvivencia.buscarTipo`), y las pruebas que nombran el tipo (`pruebas/aula-*.mjs`, `cambios-asuntos.mjs`, `espera-despues.mjs`, `pruebas/apoyo/datos-657/`, `datos-biblioteca/repaso-guias.json`).
- `AulaConvivencia.buscarTipo` ya casa por nombre y alias: debe encontrar el tipo tanto si el centro aún lo tiene mal escrito como si ya está cambiado. Prueba nueva con los dos casos.
- Sin línea en `js/novedades.js`: en la app real no cambia nada que se vea por esta fila.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En la demostración (`?demo=1&auto=1`), el tipo sale como «EXPULSIÓN AULA CONVIVENCIA» y sus asuntos abren con su guía de tres tareas y la nota.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
