# 1039 — El nombre acortado de hoy no es un cambio de nombre

**Título llano:** Que una carpeta con el nombre acortado no salga como cambio de nombre
**Para qué:** que en «Buscar cambios de nombre anteriores» solo salgan carpetas en las que hay algo que decidir.

## Lo que escribió Francisco
No lo escribió él: es la idea 1028, vista por Claude en el instituto el 21-dic-2026 (un caso de 14):
> Fallo (de la fila 1024): en «Buscar cambios de nombre anteriores», una carpeta del ARCHIVO de un alumno con el nombre de pila muy largo sigue saliendo en la lista después de pulsar «Está mal escrito», porque la app le pone a la carpeta el nombre acortado (los nombres siguientes, en inicial) y la búsqueda lo compara con el nombre completo. Volver a pulsar no cambia nada.

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)
- Una carpeta que lleva el nombre de hoy de la persona, entero o acortado como lo acorta la app, está bien y no sale en la lista. Vale para las carpetas del ARCHIVO y para los asuntos abiertos, también los del formato antiguo con el grupo o un texto delante («ESO E Caso Nombrelargo Dosapellidos, María C. J. R. 7654321»).
- Una carpeta con otro nombre, aunque esté acortado, sigue saliendo con sus tres botones.
- Una carpeta del ARCHIVO con algo delante del nombre correcto sigue saliendo, como hoy.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Cambiar cómo se acortan los nombres (`docs/NOMBRES-DE-PILA-LARGOS.md`).
- El cambio de nombre de las carpetas: fila 1040.

## Notas técnicas de Claude
- `huella` de `js/cambios-anteriores.js`: comparar además con `Nombres.acortarNombrePila(App.textoTercero(…))`. La comparación con el acortado, por igualdad (normalizando tildes, mayúsculas y espacios), no por comienzo como hace `mismoNombre`: un acortado al que le falta una inicial no es el de hoy.
- Con `donde === 'asunto'`, `terminaEn` también contra el acortado.
- Comprobado el 21-dic-2026 en la demostración: `_huella` da hoy un cambio en los tres casos (archivo, asunto y asunto con «ESO E» delante).
- Casos nuevos en `pruebas/cambios-anteriores.mjs` y en los datos de la demostración (`docs/CASOS-DE-PRUEBA.md` ya tiene una persona de nombre larguísimo): los tres de arriba, que no salen, y uno acortado con otro apellido, que sí sale; pulsar en él «Está mal escrito» lo quita de la lista.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración y en el Chrome del instituto: el alumno que se quedaba en la lista ya no sale. En el instituto, solo mirar.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code)
