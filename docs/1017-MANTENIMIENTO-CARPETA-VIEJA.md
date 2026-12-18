# 1017 — Lo mismo al pasar empresas a Administraciones desde Mantenimiento

**Título llano:** Que no quede la carpeta vieja vacía al pasar empresas a Administraciones desde Mantenimiento
**Para qué:** que la herramienta de Ajustes › Mantenimiento que pasa fichas de Empresas y de Otros a Administraciones deje el ARCHIVO igual de limpio que la ficha del Personal, y avise si no puede.
**Partes del tema 1013, «Tanda de arreglos de diciembre»:** 1. Que no quede la carpeta vieja vacía al unir o al pasar una ficha · 2. Que tras pasar o unir una ficha se vea enseguida la ficha buena y su aviso · 3. Lo mismo al pasar empresas a Administraciones desde Mantenimiento (esta)

## Lo que escribió Francisco
No lo pidió. Claude lo propuso al diseñar el tema 1013 («esa herramienta tiene el mismo fallo: cuando pasa una empresa con asuntos cerrados, puede dejar su carpeta vieja vacía en ARCHIVO › EMPRESAS sin avisar») y Francisco eligió meterlo en esta tanda el 18-dic-2026.

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- Igual que en la fila 1015: al pasar una ficha de Empresas o de Otros a Administraciones desde Ajustes › Mantenimiento, la carpeta vieja del ARCHIVO desaparece, también si solo le quedan ficheros ocultos de sincronización.
- Si no se puede quitar, o si aún tiene cosas de verdad dentro, sale el mismo aviso ámbar con el nombre de la carpeta. El paso de los asuntos no se deshace.
- Al terminar, la herramienta ya no se queda esperando a reconstruir el índice del ARCHIVO entero.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada más de la herramienta de Mantenimiento.

## Notas técnicas de Claude
- Necesita la fila 1015: usa su pieza (`Carpetas.quitarSiVacia` o como se haya llamado) y no programa otra.
- Necesita la fila 1016: pone al día el índice como allí (solo las entradas movidas), en lugar de `IndiceArchivo.guardar(await IndiceArchivo.construir())` de `js/administraciones-traer.js:161`.
- Hoy: `js/administraciones-traer.js` líneas 139-141 (`removeEntry` sin `recursive` y el `catch` mudo). El aviso ámbar, con `U.accesorio`.
- Prueba: amplía el apartado 5 de `pruebas/pasar-a-administraciones.mjs`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: pasar una empresa con un asunto cerrado desde Ajustes › Mantenimiento no deja su carpeta vieja en ARCHIVO › EMPRESAS.

## Revisión y respuestas durante el trabajo
Tarea pequeña, sin segundo revisor: la sesión compara lo hecho con la instrucción (18-dic-2026).
- La carpeta vieja del ARCHIVO desaparece al pasar desde Mantenimiento, también con solo ficheros ocultos de sincronización: coincide (prueba 5c de `pasar-a-administraciones`, con un `desktop.ini` dentro).
- Si no se puede quitar o aún tiene cosas de verdad, aviso ámbar con su nombre; los asuntos pasados no se deshacen: coincide (misma pieza que la 1015, `CarpetaVieja`; no se programó otra).
- Ya no se espera a reconstruir el índice entero: coincide; solo se ponen al día las entradas movidas (la prueba cuenta 0 llamadas a `IndiceArchivo.construir`).
- No lo he podido ver: la herramienta con empresas reales en el Drive; el aviso ámbar desde la pantalla de Mantenimiento (lo cubre la pieza común probada en la 1015).
- Qué hace la app que el texto no pide: nada.
