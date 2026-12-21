# 1040 — Cambiar el nombre también en las carpetas que lo llevan acortado

**Título llano:** Que las carpetas con el nombre acortado cambien también al corregir los datos de la persona
**Para qué:** que ningún asunto abierto se quede con el nombre antiguo de una persona sin que nadie lo note.

## Lo que escribió Francisco
No lo escribió él: lo encontró Claude el 21-dic-2026 al diseñar el tema 1031, y Francisco eligió incluirlo en la tanda (opción 1).

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)
- Al corregir los datos de una persona cuyo nombre pasa de 40 caracteres, los asuntos abiertos cuya carpeta lleva su nombre acortado cambian como los demás, y salen en la ventana que enseña antes qué carpetas van a cambiar.
- Lo mismo donde la app cambia el nombre de las carpetas por otro camino: el aviso de cambios de Séneca, el documento nuevo de una persona, unir fichas, pasar a Administraciones y los botones de «Buscar cambios de nombre anteriores».
- La carpeta nueva lleva siempre el nombre acortado si el nuevo nombre pasa de 40 caracteres, y entero si no. Hoy «Está mal escrito» en un asunto abierto pone el nombre entero, sin acortar.
- La ficha del asunto guarda siempre el nombre completo.

## Casos
- «261201 A26-9999 PRUEBA Caso Nombrelargo Dosapellidos, María C. J. R. 7654321» y se corrige «Caso» por «Casa»: hoy la carpeta no cambia ni se avisa; pasa a «… Casa Nombrelargo Dosapellidos, María C. J. R. 7654321».
- El nombre corregido ya no pasa de 40 caracteres: la carpeta pasa a llevarlo entero.
- El nombre era corto y el corregido pasa de 40: la carpeta pasa a llevar el acortado.
- El cambio no altera el nombre acortado (solo cambia un segundo nombre con la misma inicial): la carpeta no se toca ni sale en la ventana, pero la ficha del asunto recibe el nombre completo nuevo, sin error de «ya hay otra con el nombre nuevo».
- Dos personas con los mismos apellidos y nombre y distinto número: solo cambian las carpetas de la que se corrige.

## Pantalla de prueba
- Sin pantalla: no cambia ninguna pantalla; en la ventana de siempre salen las carpetas que faltaban.

## Qué NO se hace en esta tarea
- Tocar los asuntos cerrados de dentro de la carpeta de la persona: conservan su nombre.
- Buscar o arreglar asuntos que ya se hubieran quedado con un nombre antiguo: salen en «Buscar cambios de nombre anteriores».

## Notas técnicas de Claude
- Causa, en `js/tercero-renombrar.js`: `esDelTercero` compara el final de la carpeta solo con el texto entero, y `renombrarAbiertos` corta con `info.textoAntes.length` y pone `info.textoDespues` sin acortar. La parte del ARCHIVO ya usa `Nombres.carpetaDeTercero` y está bien.
- Una sola función para «con qué forma acaba esta carpeta» (entera o `Nombres.acortarNombrePila`) y otra para «cómo se llamará». `Nombres.formasDeLaPersona` ya calcula las dos formas dentro de `js/nombres-terceros.js`: reutilizarla.
- La forma acortada solo cuenta si el texto lleva número o caracteres del documento; sin eso podría confundir a dos personas.
- También lo usan `js/personal-a-administraciones.js` (`_esDelTercero`) y `js/personal-unir.js` (`cambiarFinal`, que calcula el nombre nuevo por su cuenta: que use la misma función). Repasar además `js/documento-nuevo.js`, `js/cambios-de-datos-detectar.js`, `js/cambios-de-datos-aviso.js` y `js/tercero-cambiar-datos.js`, que llaman a `preparar` y `aplicar`.
- `preparar` devuelve en `afectados` las que cambian de nombre; las que solo cambian en la ficha van aparte, sin salir en la ventana. Comprobar que un plan sin carpetas pero con fichas pendientes llega a `aplicar`.
- Comprobado el 21-dic-2026 en la demostración: con la carpeta acortada, `preparar` con el texto entero devuelve cero afectados.
- Prueba nueva con los cinco casos; pasar también `nombres-de-pila-largos.mjs`, `ficha-tercero.mjs`, `renombrar-asunto.mjs`, `cambios-anteriores.mjs` y las de unir personal, pasar a Administraciones y documento nuevo.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Los cinco casos de arriba, mirando el nombre de la carpeta y el de la ficha.
- «Está mal escrito» en un asunto abierto de una persona de nombre muy largo mal escrito deja el nombre acortado.
- Una persona de nombre normal cambia como antes, y sus relacionados, grupos y recurrentes también.
- Los asuntos cerrados no cambian.

## Qué mirar al terminar
- Claude, en la copia de demostración: corregir los datos de la persona de nombre larguísimo con un asunto abierto y ver que la ventana lo enseña y la carpeta cambia.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code)
