# Reglas de negocio · La app por dentro

Cubre: dónde se abre la app, abrir rápido y refrescar, el Chromebook, las pruebas, el tamaño de los
ficheros, lo que lee Claude y el Centro de mando. Índice: `docs/REGLAS-NEGOCIO.md`. Lo sustituido:
`HISTORIA.md`.

## Dónde se abre

- **La app se abre solo en `https://gestor-asuntos-ies.github.io`**, una dirección de GitHub que abre en la red del instituto. `asuntos.fmargon.com` solo dice que la app se ha mudado, con el enlace; ya no se publica en ella. La copia sin internet se queda como plan B. **Una publicación no vale si alguna pieza llega vacía** a esa dirección: se repite una vez y, si sigue, falla en rojo (20-nov-2026, tema 718; 3-dic-2026, fila 842; 14-dic-2026, tema 918).
- **En cada ordenador hay que señalar las carpetas de nuevo** en la dirección nueva (el navegador guarda los permisos por dirección). La app lo guía, carpeta por carpeta y por su nombre, desde la lista «Carpetas por señalar» (20-nov-2026, tema 718).
- **La dirección de prueba** sigue en demostración y no comparte permisos con la de verdad (20-nov-2026, tema 718).
- **Solo en un Chromebook,** «Ruta» copia solo el nombre de la carpeta o del documento, para pegarlo en la lupa de la ventana «Abrir archivo», que encuentra las carpetas de Drive por su número de asunto. En la ficha del asunto hay un botón «Abrir en Drive», que busca la carpeta en otra pestaña con la cuenta común. En «Comprobación al entrar» no sale la línea «Ruta de la nube en este ordenador». En Windows no cambia nada (26-nov-2026, tema 757).

## Abrir rápido y refrescar

- **La app publicada va junta en un fichero de código y uno de estilos**, para que abrirla no tarde minutos. Mientras abre dice «Abriendo el Gestor…» o, con versión nueva, «Hay una versión nueva: poniéndola…», con «Entrar» apagado hasta que esté lista (4-dic-2026, tema 848, fila 856).
- **Botón «Refrescar» al final del menú de la izquierda:** vuelve a leer los datos y repinta la pantalla en la que se está, sin volver a la pantalla de entrar ni perder lo escrito; no pone la versión nueva (para eso sigue la marca de siempre) (4-dic-2026, tema 848, fila 857).

## Pruebas

- **Las pruebas se hacen solo con datos inventados y casos inventados**, no con una copia de los datos reales con los nombres cambiados. Claude no ve nunca datos reales. La demostración crece (fila 711) (19-nov-2026, tema 470).
- **Se prueba antes de pasar a producción:** cada fila grande la mira un revisor en un servidor local, en demostración, antes de fusionar; desde el 4-dic-2026 no hay parada en la dirección de prueba (`CLAUDE.md`, «El revisor») (19-nov-2026, tema 470; 4-dic-2026).
- En la dirección de prueba la app **solo entra en demostración**: no ofrece señalar carpetas de verdad, para que una versión sin aprobar no pueda escribir en los datos reales (19-nov-2026, tema 470).

## Ficheros y lo que lee Claude

- No se parten todos los ficheros largos a la vez: se partieron los 10 de más de 600 líneas y `js/hitos-guion.js`; los demás de más de 400, cuando se toquen (5-nov-2026, tema 534).
- Claude lee `guias.json`, `tareas-comunes.json`, `hitos-comunes.json` y `tipos.json` de `_GESTOR` porque están compartidos, solo como lector, con el Gmail personal de Francisco. Nada con datos de personas se comparte fuera de la cuenta del centro (14-nov-2026).

## Números de asunto y de documento

- **Los números de asunto y de documento los da un solo contador:** el programa de Google de la cuenta común de Administración (el de los correos), de uno en uno, para que dos ordenadores, o uno desde casa, no den nunca el mismo. Sin internet o sin respuesta del programa, no se crea ni se guarda nada hasta reintentar. Los ya repetidos (D26-00763 en A26-0810 y A26-0811) se quedan como están. «Sí» de Francisco (14-dic-2026, fila 949).

## Centro de mando

- Las filas DEVUELTA cuentan en «En cola». Llegan arriba, pero llevan flechas: Francisco decide el orden completo y puede poner una PENDIENTE delante (4-nov-2026, tema 504).
- En la tabla de entrada, el número de devueltas va en rojo y entre paréntesis junto al de «En cola», con una leyenda abajo que lo explica (4-nov-2026, tema 504).
