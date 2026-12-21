# 1038 — «Dónde se hace», un botón más bajo la tarea

**Título llano:** Que decir dónde se hace una tarea ocupe un botón y no cuatro renglones de la guía
**Para qué:** que, con «Guía» encendida dentro de un asunto, la lista de tareas se lea de un vistazo, y que «Cómo se hace» no salga escrito dos veces.
**Partes:** Que decir dónde se hace una tarea ocupe un botón y no cuatro renglones de la guía · Que una carpeta con el nombre acortado no salga como cambio de nombre · Que las carpetas con el nombre acortado cambien también al corregir los datos de la persona

## Lo que escribió Francisco
No lo escribió él: es la idea 1027, vista por el segundo revisor de la fila 1021:
> Fallo (de la fila 1021): con «Guía» encendida en un asunto de lista de tareas, el bloque «Dónde se hace» de cada tarea sale con letra grande y sin el estilo del resto, aunque la tarea no tenga acción; y si la ⓘ de «Cómo se hace» estaba desplegada antes de encender «Guía», el texto se ve dos veces (en el cuadro que se escribe y debajo).

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)
- Solo con «Guía» encendida. Con «Guía» apagada todo sigue igual, también la ⓘ y los botones «Abrir en Séneca» y «Abrir la página» junto a la frase.
- «Dónde se hace» es un botón más de la línea de «Siempre», «Cómo se hace» y «Después se espera a: …», el último, con su mismo aspecto. Dice **«Dónde se hace: Ninguno»**, **«Dónde se hace: Séneca»** o **«Dónde se hace: Página de internet»**, y sale resaltado cuando no es «Ninguno».
- Al pulsarlo se abren debajo, con el margen y el tamaño de letra de los otros paneles, las tres opciones de hoy («Ninguno», «Una pantalla de Séneca», «Una página de internet») en un solo renglón, y la casilla «Ruta» o «Dirección» si toca. Pulsarlo otra vez lo cierra. Elegir una opción no lo cierra: puede faltar escribir la ruta o la dirección.
- Con «Guía» encendida, la ⓘ no sale en las tareas de la guía, ni el texto que despliega: ya lo enseña el botón «Cómo se hace». Al apagar «Guía», la ⓘ vuelve.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba. Boceto aprobado:
  `(Siempre) (Cómo se hace) (Después se espera a: Familia) (Dónde se hace: Séneca)`

## Qué NO se hace en esta tarea
- Poner «Dónde se hace» desde la guía abierta en Ajustes: idea 1041.
- Cambiar lo que hacen «Abrir en Séneca» y «Abrir la página».

## Notas técnicas de Claude
- Hoy `AbrirPagina.debajoHTML` (`js/abrir-pagina-tarea.js`) pinta `dondeEditableHTML` siempre que la fila es editable, y las clases `ap-donde`, `ap-op`, `ap-ruta` y `ap-url` no tienen ninguna regla en `css/`.
- El botón y su panel, como los de `js/asunto-guia-mas.js` (`botonesHTML`, `panelesHTML`, `abiertos`, clases `agm-boton`, `con`, `agm-panel`), que pinta `js/asunto-guia-cuando.js`. `debajoHTML` conserva `mensajes` (lo que ha pasado al pulsar «Abrir en Séneca») y deja de pintar el bloque.
- Se conservan las condiciones de hoy para que sea editable: no en tareas en gris ni en las que ya no están en la guía, ni en solo consultar.
- El panel sigue abierto tras repintar al guardar. No perder lo que se escribe (`U.conservandoLoEscrito`).
- La ⓘ y `.ash-como`: en `tareaHTML` de `js/asunto-sin-hitos.js`, no pintarlos si `gf && gf.id`. Ese fichero ya pasa de 400 líneas: no alargarlo.
- `pruebas/abrir-pagina-tarea.mjs` (caso 8) espera el bloque siempre a la vista: adaptarla a abrir antes el botón. Pasar también `guia-completar-desde-el-asunto.mjs`, `guia-cuando-desde-el-asunto.mjs` y `guia-encendida-en-el-asunto.mjs`.
- Reproducido el 21-dic-2026 en `?demo=1&auto=1&completar=1`, tipo «TRÁMITE DE LA GUÍA».
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración, a 1500 y a 1100 de ancho: la línea de cuatro botones, abrir y cerrar «Dónde se hace», elegir Séneca y escribir una ruta, y desplegar la ⓘ antes de encender «Guía» y ver que el texto sale una sola vez.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code)
