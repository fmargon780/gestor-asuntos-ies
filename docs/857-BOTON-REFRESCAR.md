# 857 — Botón «Refrescar»

**Título llano:** Un botón para refrescar sin salir de la app
**Para qué:** ver lo último que hay (lo que ha hecho el compañero, lo que ha llegado) sin volver a la pantalla de entrar.
**Partes:** Que la app abra rápido (fila 856) · Botón «Refrescar» (esta)

## Lo que escribió Francisco

Aviso del botón de soporte, 2-dic-2026 10:48, pantalla «Ficha de un asunto» (fila 828):

> «Tener un botón de actualizar que refresque pantallas y datos, pero que no nos saque fuera de la aplicación.»

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)

- Botón **«Refrescar»**, con una flecha en círculo, siempre a la vista en el menú de la izquierda, al final, justo encima de «Sesión de… · versión…». Solo dentro de la app (no en la pantalla de entrar).
- Al pulsarlo, la app vuelve a leer de las carpetas los datos del centro y los asuntos, y vuelve a pintar la pantalla en la que estás: Inicio, la ficha del asunto abierto, Asuntos cerrados, Personas, Ajustes o Herramientas. Te quedas en la misma pantalla y en el mismo sitio.
- No te saca a la pantalla de entrar, no te pide el nombre ni las carpetas, y no recarga la página.
- No se pierde nada escrito: lo que estés escribiendo en una casilla sigue ahí, con el cursor donde estaba.
- Mientras refresca, el botón dice «Refrescando…» y no se puede pulsar otra vez. Al terminar sale el aviso verde «Refrescado». Si falla, el aviso rojo con lo que ha fallado, y lo que se veía se queda como estaba.
- Si hay un guardado en marcha o una ventana abierta, espera a que termine el guardado; con una ventana abierta, refresca lo de detrás y deja la ventana como está.
- Si hay una versión nueva de la app, «Refrescar» no la pone: para eso sigue la marca «hay versión nueva» de siempre.

## Pantalla de prueba

- No se pidió.

## Qué NO se hace en esta tarea

- Poner la versión nueva de la app desde este botón.
- Cambiar cada cuánto se refrescan solas las cosas que ya lo hacen (Centro de datos cada 5 minutos, la carpeta vigilada, la presencia).

## Notas técnicas de Claude

- Fichero nuevo `js/refrescar.js`, apuntado en su lista `js/cargar-piezas-N.js`; el botón lo cuelga ese fichero en `.lateral-pie`, antes de `#usuario-pie`. No envuelve nada.
- Qué hace: lo mismo que el paso «Leyendo los datos del centro…» de `nucleo.js` (`App.cargarTipos`, `cargarTiposDocumento`, `TiposDocumentoCortos.cargar`, `RecorridoTipo.cargar`, `cargarCampos`, `Grupos.cargar`, `cargarRegistro`), después `App.verAbiertos()` y cada función de `Gestor.alRefrescar`, y por último repinta la vista a la vista (`App.irVista(App.E.vista)` o la ficha abierta, con su propio repintado). Si esos pasos están en `nucleo.js` sin función propia, sacarlos a una función (`App.cargarDatosDelCentro`) que usen «Entrar» y «Refrescar».
- Todo repintado dentro de `U.conservandoLoEscrito(raiz, fn)`; contador de turno (el último gana). Antes de leer, esperar a que `ColaGuardado` no tenga un guardado en marcha. Con `U.preguntar` abierto no se toca su cuadro.
- `U.mientrasGuarda` no: no es una escritura. Principal en rojo con `U.fallo` y `U.mensajeDeError`; verde «Refrescado».
- No escribe nada en las carpetas (vale también en solo consulta).
- Medida nueva: `Medidas.tiempo('refrescar')`.
- Prueba nueva en `pruebas/`: con la demo, cambiar por debajo un asunto en los datos, pulsar «Refrescar» y ver el cambio en Inicio y en la ficha abierta, sin volver a la pantalla de entrar; con texto escrito en una casilla, sigue ahí tras refrescar.
- Línea nueva al principio de `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- El botón «Refrescar» está al final del menú de la izquierda, encima de la línea de la sesión, en todas las pantallas de la app.
- Pulsarlo en Inicio, en la ficha de un asunto, en Ajustes y en Herramientas: sigue en la misma pantalla, sin pasar por la pantalla de entrar, y sale «Refrescado».
- Mientras refresca dice «Refrescando…» y no se puede pulsar otra vez.
- Con texto a medio escribir en una casilla de la ficha, tras refrescar el texto sigue ahí.

## Qué mirar al terminar

- Claude, con Chrome, en la dirección de prueba: pulsar «Refrescar» en Inicio y en la ficha de un asunto.
- Francisco, en el instituto: cuando Diego cambie algo en un asunto, pulsar «Refrescar» y ver el cambio sin salir (`[solo en: instituto]`).

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 4-dic-2026, Claude Code: hecho en la rama `claude/fila-857-refrescar-179638808819117` (commit 8a93a2f), publicada en la dirección de prueba (`App.VERSION` `4-dic-2026 · 13:01`). Fila grande: sigue `ESPERA TU VISTAZO`; quien la mire la fusiona en `main`.
- `js/refrescar.js` (botón y repintado) y `css/refrescar.css`; la lectura de datos de «Entrar» pasó a `App.cargarDatosDelCentro` (`js/nucleo.js`), que ahora usan «Entrar» y «Refrescar». Repinta Inicio, ficha, Archivo, Personas, Herramientas y Ajustes; «Nuevo asunto» no se toca para no perder lo que se rellena. Prueba nueva `refrescar`.
- Revisor aparte (copia juntada, local): APROBADA. No pudo ver el aviso rojo de fallo (en demostración no falla) ni que no sube la versión. Detalle que ya existía: lo escrito en la caja del registro se guarda al perder el foco, también al pulsar «Refrescar», y la caja conserva el texto.
- Pruebas: `npm test` 459 ficheros; solo falla `fecha-de-registro` (ya fallaba en `main`: fila 855). `refrescar` pasó a la segunda por un fallo de la propia prueba (un guardado pisaba el cambio hecho por debajo); arreglado.
