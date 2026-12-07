# 894 — Que vuelva a pasar la prueba de «Importante»

**Título llano:** Que vuelva a pasar la prueba de «Importante»
**Para qué:** que la prueba `notas-fijadas` salga en verde, sin cambiar nada de la app.
Parte del tema «Tanda de arreglos de diciembre» (888). Tarea pequeña.

## Lo que se vio (fila 886)

> Arreglar la prueba `notas-fijadas`: los pasos 1 y 6 («la franja sale justo después de la cabecera de la ficha» y «en una lista de tareas, debajo de la cabecera») fallan en `main` sin ningún cambio encima: hay un DIV entre la cabecera y la franja.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)

- Ese DIV es `#ficha-fin-tramite` (fila 845: «Cerrado el…» y «Fin del trámite»), que va entre la cabecera y la franja
  «Importante» y solo tiene algo en los asuntos cerrados. En pantalla no cambia nada: en un asunto abierto está vacío.
- Se ajusta la prueba para que compruebe que la franja va debajo de la cabecera saltándose los huecos vacíos que hay
  entre medias. Nada cambia para quien usa la app.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- No se cambia el orden de `#ficha-fin-tramite` y `#ficha-importante` en `js/ficha-asunto.js`.

## Notas técnicas de Claude

- `pruebas/notas-fijadas.mjs`, pasos 1 (línea ~67) y 6 (línea ~142): en vez de `previousElementSibling`, subir por
  los hermanos anteriores saltando los que están vacíos hasta el HEADER.
- Comprobado por Claude el 7-dic-2026: sale `["DIV.",true]` en el 1 y `[true,"DIV",1]` en el 6.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- `npm test -- notas-fijadas` en verde.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
