# 1052 — «Dónde se hace» en la guía abierta desde Ajustes

**Título llano:** Decir dónde se hace una tarea también desde Ajustes
**Para qué:** que la guía se pueda completar entera en los dos sitios donde se cambia.
**Partes:** No perder lo escrito en una plantilla si falta un dato · Decir dónde se hace una tarea también desde Ajustes · Que la app diga la verdad sobre las plantillas en PDF · Que se vean todos los botones de la lista de personas de un grupo · Corregir la frase del correo que dice esperando a el tercero · Que la persona de un documento salga en el asunto nada más guardarlo

## Lo que escribió Francisco
No lo escribió él. Es la idea 1041, vista por Claude al diseñar el tema 1031 y que Francisco dejó aparte ese día:
> Que «Dónde se hace» (la pantalla de Séneca o la página de internet de una tarea) se pueda poner también en la guía abierta desde Ajustes. Hoy solo se puede dentro de un asunto, con «Guía» encendida.

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)
- En la guía a toda la pantalla (Ajustes, y «⋯» › «Cambiar la guía…»), la tarea elegida lleva a la derecha **«Dónde se hace»**, debajo de «Después se espera a», con las tres opciones del asunto: «Ninguno», «Una pantalla de Séneca» y «Una página de internet». Con Séneca sale «Ruta»; con la página, «Dirección», con los mismos textos de ayuda.
- Están siempre a la vista, sin botón que las abra: aquí solo se ve una tarea cada vez.
- Una dirección que no empieza por http:// o https:// da el mismo aviso que en el asunto y no se apunta.
- En la lista de la izquierda, la tarea lleva la marca **«Séneca»** o **«Página de internet»**.
- Un rótulo no lleva «Dónde se hace».
- Se guarda con «Guardar», como todo lo de esa pantalla; «Cancelar» lo descarta y «Deshacer: …» lo deshace.
- Al guardar, el botón «Abrir en Séneca» o «Abrir la página» sale también en los asuntos ya abiertos que tienen esa tarea. Ya ocurre así cuando se pone desde un asunto, y se mantiene.
- Boceto:
  `Cuándo se hace: Siempre` / `Después se espera a: Familia` / `Dónde se hace: ( ) Ninguno (•) Una pantalla de Séneca ( ) Una página de internet   Ruta [Alumnado › Matrícula]`

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Cambiar lo que hacen «Abrir en Séneca» y «Abrir la página», ni cómo se pone desde el asunto.
- Los tipos con hitos: tienen su propio «Dónde se hace», que no se toca.

## Notas técnicas de Claude
- El dato es `abrir` en cada tarea del guion; `GuiasGuion.normalizar` ya lo conserva (`js/guias-guion.js`) con `AbrirPagina.limpiar`.
- La pantalla es `js/guia-sin-hitos.js` (326 líneas) y su acción `js/guia-sin-hitos-accion.js`. Sacar de `panelDondeHTML` (`js/abrir-pagina-tarea.js`) el interior que comparten los dos sitios, para no escribir dos veces las opciones, y añadir allí el enganche que cambia `g.abrir` en la lista de la pantalla.
- Cada cambio: apuntarlo en `g`, llamar a `cambio()` (Deshacer, `js/guia-deshacer.js`) y repintar lista y detalle sin perder el foco. Al pulsar «Guardar» con la casilla de ruta o dirección aún con el cursor dentro, lo escrito no se pierde.
- Mirar que `GuiaDeshacer.igual` y su frase tengan en cuenta `abrir`. En `limpias()`, un rótulo borra también `abrir`.
- La marca, en `marcasHTML`. Con solo consultar, se ve y no se cambia.
- Demostración: tipo «DONDE SE HACE LISTA» (`js/demo/datos-ayudas.js`), con Séneca, página y ninguna.
- Pruebas: caso nuevo (poner Séneca con ruta, cambiar a página, dirección mala, deshacer, cancelar, guardar y ver el botón en el asunto abierto) y pasar `abrir-pagina-tarea`, `guia-como-lista-de-tareas` y las de la guía a toda la pantalla y de deshacer.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración, a 1500 y a 1100 de ancho: poner una ruta de Séneca desde Ajustes, guardar y ver la marca en la lista y el botón «Abrir en Séneca» en el asunto.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (22-dic-2026, Claude Code; tarea pequeña, comparado por la sesión con Chromium en la demostración, a 1500 y 1100 px)
- «Dónde se hace» a la derecha, debajo de «Después se espera a», con las tres opciones, «Ruta» y «Dirección» con los textos del asunto, sin botón que las abra: coincide.
- Dirección mala: mismo aviso y no se apunta: coincide.
- Marca «Séneca» o «Página de internet» en la lista: coincide. Un rótulo no lleva «Dónde se hace»: coincide.
- «Guardar», «Cancelar» y «Deshacer: cambiar dónde se hace …»; no se pierde lo escrito al guardar con el cursor en la casilla: coincide.
- El botón «Abrir en Séneca» sale en el asunto ya abierto: coincide.
- Con solo consultar, se ve y no se cambia: las casillas salen apagadas; no lo he podido ver en pantalla (no he abierto la guía en solo consulta).
