# 1016 — Que tras pasar o unir una ficha se vea enseguida la ficha buena y su aviso

**Título llano:** Que tras pasar o unir una ficha se vea enseguida la ficha buena y el aviso de que ha terminado
**Para qué:** que, al pulsar «Pasar» o «Unir», se sepa en todo momento que la app está trabajando y, al terminar, se abra la ficha buena con su aviso, sin tener que cambiar de lista para ver el resultado.
**Partes del tema 1013, «Tanda de arreglos de diciembre»:** 1. Que no quede la carpeta vieja vacía al unir o al pasar una ficha · 2. Que tras pasar o unir una ficha se vea enseguida la ficha buena y su aviso (esta) · 3. Lo mismo al pasar empresas a Administraciones desde Mantenimiento

## Lo que escribió Francisco
Fila 1011: «Fallo (de la fila 1008): al pulsar «Pasar» en la ventana «¿A qué Administración pasa…?» de «DTMa EDU-SG RRHH», el traslado se hizo bien, pero la pantalla siguió enseñando la ficha del Personal, con su botón «Pasar a Administraciones…», y no se abrió la ficha de «Servicio de Recursos Humanos (DTMA Edu)», como estaba acordado; solo al cambiar la lista a Administraciones se vio el resultado. No se vio ningún aviso de que hubiera terminado.»

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- Causa: antes de enseñar el aviso y abrir la ficha, la app reconstruye el índice del ARCHIVO entero, carpeta por carpeta. En la copia de demostración es un instante; en el Drive real, con cientos de carpetas, puede tardar minutos, con la ventana ya cerrada y nada a la vista. (En la copia de demostración, el mismo caso de Francisco, con un asunto cerrado y ninguno abierto, abre la ficha y da el aviso.)
- Al pulsar «Pasar» o «Unir», mientras dura el traslado se ve que la app está trabajando («Pasando…» o «Uniendo…»), y no se puede pulsar otra vez.
- En cuanto los asuntos están movidos, sale el aviso verde de siempre y se abre la ficha buena: la de la Administración al pasar; la de la persona buena al unir.
- Si algo de lo que va después falla (el índice, la carpeta vieja de la fila 1015), sale además el aviso ámbar, y la ficha buena se abre igual. Hoy, si algo no sale entero al pasar, la ficha no se abre: eso cambia.
- Vale para «Pasar a Administraciones…» y para «Es la misma persona que…».

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- La herramienta de Mantenimiento: es la parte 3 (fila 1017).

## Notas técnicas de Claude
- Necesita la fila 1015 (el resultado de la carpeta vieja ya viene en lo que devuelven `unir` y `pasar`).
- Hoy: `js/personal-unir.js:87` y `js/personal-a-administraciones.js:96` llaman a `IndiceArchivo.guardar(await IndiceArchivo.construir())`, que recorre el ARCHIVO entero (`js/archivo-indice-construir.js`). Se sustituye por poner al día solo las entradas movidas: al unir, `IndiceArchivo.cambiarTercero(categoria, viejo, nuevo)` (`js/archivo-indice.js`, fila 266); al pasar, cambian la categoría y el tercero, así que por cada carpeta archivada movida, `quitarEntrada` de la vieja y `anadirEntrada` con `IndiceArchivo.entradaDe` de la nueva (o amplía `cambiarTercero` con la categoría nueva, sin romper a quien ya lo usa).
- Orden en las dos ventanas (`js/personal-a-administraciones-ventana.js` y `js/personal-unir-ventana.js`): mover los asuntos → aviso verde y abrir la ficha buena → índice y carpeta vieja (fila 1015) → aviso ámbar si algo de eso falla. Lo de después no se espera para enseñar la ficha.
- Mientras se mueve: `U.mientrasGuarda` alrededor de la escritura y la ventana sin cerrarse, con el botón apagado y el texto «Pasando…» o «Uniendo…» (un solo cuadro a la vez, `U.preguntar`).
- `pasar`: con `res.saltados` o `res.fallos`, aviso ámbar y la ficha se abre igual.
- Pruebas: amplía `pruebas/pasar-a-administraciones.mjs` (en «a una nueva» comprueba también que se abre la ficha, que hoy no se comprueba) y `pruebas/unir-ficha-a-mano.mjs`; comprueba que no se llama a `IndiceArchivo.construir`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: al pasar a una Administración que ya existe y a una nueva, se ve «Pasando…», sale el aviso verde y se abre la ficha de la Administración.
- Lo mira Claude: al unir dos fichas, se abre la ficha de la persona buena con su aviso.
- Francisco, la próxima vez que pase o una una ficha en el instituto: que la ficha buena y el aviso salgan en pocos segundos. [solo en: el instituto]

## Revisión y respuestas durante el trabajo
Tarea pequeña, sin segundo revisor: la sesión compara lo hecho con la instrucción (18-dic-2026).
- Mientras dura el traslado se ve «Pasando…» / «Uniendo…», botón apagado, sin Cancelar: coincide (`CuadroTrabajando`; pruebas 3- de `pasar-a-administraciones` y `unir-ficha-a-mano`).
- En cuanto los asuntos están movidos sale el aviso verde y se abre la ficha buena (Administración / persona buena), también en «A una nueva»: coincide (pruebas 3a, 4a2, 3b2).
- El índice y la carpeta vieja van después, sin esperarlos: coincide; el índice ya no se reconstruye entero, solo se ponen al día las entradas movidas (`CarpetaVieja.despues`; la prueba cuenta 0 llamadas a `IndiceArchivo.construir`). Aviso ámbar si algo de eso falla: coincide.
- Al pasar con `saltados` o `fallos`: aviso ámbar y la ficha se abre igual: coincide. Al unir, la ficha se abre como antes.
- No lo he podido ver: la rapidez en el Drive real con cientos de carpetas.
- Qué hace la app que el texto no pide: nada.
