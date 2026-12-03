# 835 — El tipo del aula de convivencia, bien escrito

**Título llano:** El nombre del aula de convivencia, sin la errata
**Para qué:** que el tipo se llame «EXPULSIÓN AULA CONVIVENCIA» y no «CONVICENCIA», sin perder los asuntos viejos.
**Partes:** es la primera de las tres del tema «Arreglos del aula de convivencia»: el nombre (esta), el masculino o femenino en la nota y cambiar los datos de un asunto.

## Lo que escribió Francisco
El tipo de asunto se llama «EXPULSIÓN AULA CONVICENCIA» (errata, falta una «V»). Corregir el nombre sin perder los asuntos viejos ni el alias «EXPULSIÓN CASA». (idea 725, 20-nov-2026)

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- En la app real, el nombre lo cambia la propia app, una vez, al entrar: hace lo mismo que «Cambiar el nombre» de Ajustes (el nombre viejo queda como nombre antiguo del tipo, las carpetas abiertas se renombran y el archivo no se toca). Sale un aviso verde: «El tipo del aula de convivencia ya se llama «EXPULSIÓN AULA CONVIVENCIA».» (Cambio del 3-dic-2026: Claude no pudo hacerlo con Chrome porque ningún Chrome conectado tiene las carpetas señaladas.)
- También corrige el nombre en la demostración y en lo que la app pone sola a un centro (la guía, los datos, las plantillas del tipo).
- «EXPULSIÓN AULA CONVICENCIA» y «EXPULSIÓN CASA» siguen reconociéndose como nombres antiguos del mismo tipo.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada más.

## Notas técnicas de Claude
- `datos-biblioteca/aula-convivencia.json`: `tipo.nombre` = «EXPULSIÓN AULA CONVIVENCIA», `alias` = [«EXPULSIÓN AULA CONVICENCIA», «EXPULSIÓN CASA»]; `indice` igual que el nombre nuevo si `PlantillasCentro.cargar({ soloTipo })` casa por él (mirarlo).
- `plantillas/nota-aula-convivencia.md`, `plantillas/correo-nota-aula-convivencia.md` y `plantillas/indice.json`: `tipo` con el nombre nuevo. Comprobar que, en un centro con el tipo aún mal escrito, las plantillas se siguen casando con él (`TiposNombre.nombresDe` / alias).
- `js/aula-aviso-pantalla.js` (`TIPO`), comentarios de `js/aula-convivencia*.js` y `js/plantillas.js`, `js/demo/datos-aula.js` (nombre y nombre corto «EXPUL. AULA CONVIVENCIA»; la búsqueda exacta de la línea 49 pasa a `AulaConvivencia.buscarTipo`), y las pruebas que nombran el tipo (`pruebas/aula-*.mjs`, `cambios-asuntos.mjs`, `espera-despues.mjs`, `pruebas/apoyo/datos-657/`, `datos-biblioteca/repaso-guias.json`).
- El cambio en el centro: en la pasada de `js/aula-convivencia.js`, si el tipo encontrado se llama todavía «EXPULSIÓN AULA CONVICENCIA», renombrarlo con la misma lógica de `App.renombrarTipo` (`js/tipos-nombre.js`) sin su ventana: sacar a una función la parte que no pregunta y usarla en los dos sitios. Nombre corto: si tiene, cambiar «CONVICENCIA» por «CONVIVENCIA» dentro de él. Nunca con solo consulta ni con un guardado en marcha; si falla una carpeta, aviso ámbar con cuál. Si la fila 836 sube la `VERSION` de la pasada, que esta parte corra igual en un centro que ya tenga la marca de la versión 1.
- `AulaConvivencia.buscarTipo` ya casa por nombre y alias: debe encontrar el tipo tanto si el centro aún lo tiene mal escrito como si ya está cambiado. Prueba nueva con los dos casos.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En la app real, el tipo sale como «EXPULSIÓN AULA CONVIVENCIA» y sus asuntos abiertos llevan el nombre nuevo en la carpeta.
- En la demostración (`?demo=1&auto=1`), el tipo sale como «EXPULSIÓN AULA CONVIVENCIA» y sus asuntos abren con su guía de tres tareas y la nota.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
