# 896 — Que el dato elegido de una lista en «Faltan datos» entre en el documento

**Título llano:** Que el dato elegido de una lista en «Faltan datos» entre en el documento
**Para qué:** que lo que se elige en la ventana «Faltan datos» salga ya en el documento que se está generando.
Parte del tema «Tanda de arreglos de diciembre» (888). Tarea pequeña.

## Lo que se vio (fila 885)

> Fallo (de la fila 840): en la ventana «Faltan datos», el valor de una lista cerrada (por ejemplo «Tipo de ayuda») elegido ahí se guarda en el asunto pero no entra en el documento que se genera en ese momento. Sale «[falta: Tipo de ayuda]» en amarillo; con el dato ya rellenado en la ficha sale bien, y el texto libre sí entra.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)

- Al pulsar «Generar» en «Faltan datos», el valor elegido en un desplegable entra en el documento que se genera en
  ese momento, igual que ya entra lo escrito a mano. Y se sigue guardando en el asunto, como hoy.
- Lo que verá quien use la app: el documento sale con el dato elegido, sin «[falta: …]» en amarillo.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- No cambia la ventana «Faltan datos» ni qué pregunta.

## Notas técnicas de Claude

- El camino: `js/word-faltan.js` (`preguntar` y `guardarEnElAsunto`) devuelve `aMano`, y `js/plantillas-documento.js`
  (`generarDocumento`, líneas ~180-192) vuelve a rellenar con `valores.aMano`, que lee `escritoAMano` en
  `js/plantillas.js` (~línea 396) y `js/texto-condicional.js` (~línea 91). Para el texto libre funciona; para un
  campo de lista no. Buscar por qué: puede que el hueco de la lista se llame distinto en `faltan` que en `aMano`
  (`campo:` delante, la clave del campo «solo en este asunto»), o que `DatosDelAsunto.guardar` cambie o vacíe el valor
  de la lista en `aMano`. Arreglarlo en el punto común, para cualquier campo de lista, no solo «Tipo de ayuda».
- Reproducir: en `?demo=1&auto=1`, el asunto FACTURA de la fila 859 con «Informe de kilómetros» y «Tipo de ayuda»
  (`js/demo/datos-cambiar-campos.js`), en un asunto sin el dato puesto. Mirar también la plantilla de la fila 839.
- Prueba nueva o ampliada: elegir el valor en «Faltan datos», generar y leer el texto del Word generado.
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- Claude, en el servidor local: generar «Informe de kilómetros» en un asunto sin «Tipo de ayuda», elegir «Beca» en
  «Faltan datos» y ver que el documento lo lleva y que la ficha del asunto lo guarda.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
