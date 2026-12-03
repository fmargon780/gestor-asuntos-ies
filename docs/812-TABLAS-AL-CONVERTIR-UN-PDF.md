# 812 — Tablas y recuadros al convertir un PDF en plantilla

**Título llano:** Que la plantilla hecha desde un PDF salga con sus tablas y recuadros
**Para qué:** que al convertir en plantilla un documento del centro que solo está en PDF, el
resultado se parezca al original, con sus tablas y cuadros, y no salga como renglones sueltos.
**Partes:** del tema «Documentos del centro tal como son»: 1) esta; 2) «Las actas de la mesa
electoral» (fila 813).

## Lo que escribió Francisco

Aviso de usuario (21-oct-2026, Ficha de un asunto, idea 388): «Necesito que la herramienta de
convertir en plantilla sea capaz también de montar tablas y cuadros para que el resultado sea un
espejo del documento original. ¿Qué posibilidades tendríamos?»

Tema 395: «que al convertir un documento del centro en plantilla salga igual que el original, con
sus tablas y cuadros, y que se puedan dar de alta los impresos propios del centro».

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

- Desde un Word, «Convertir en plantilla» ya conserva tablas, recuadros y formato: eso no cambia.
- Desde un PDF sin su Word (fila 281), hoy solo se copia el texto. Desde esta fila, la app usa
  **las líneas dibujadas en el PDF** para rehacer en el Word nuevo sus **tablas** (con sus filas,
  columnas y bordes) y sus **recuadros** (un texto dentro de un marco). El texto que queda fuera de
  ellas sale en párrafos, como hoy.
- La pantalla de «Convertir en plantilla» es la de siempre: el Word nuevo a la izquierda y el PDF
  original al lado, para compararlos antes de guardar. Los cambios por campos variables valen igual
  dentro de las celdas.
- Si el PDF tiene algo que **parece una tabla pero sin líneas** (columnas alineadas a base de
  espacios), sigue la pregunta de hoy, con este texto: **«Parte de este documento parece una tabla
  sin líneas. Esa parte saldrá como renglones de texto.»**, con «Seguir» y «Cancelar». Si todas las
  tablas del PDF tienen líneas, no se pregunta nada.
- Puede no salir idéntico: celdas unidas poco corrientes, sombreados y colores pueden salir
  distintos. Un PDF escaneado sigue sin poderse (mismo aviso de hoy).
- Un documento hecho por el centro es una **plantilla**, no un impreso: «Impresos» sigue siendo solo
  para los impresos de la Junta con casillas. No se hace lista aparte de impresos «del centro»
  (idea 474).

## Pantalla de prueba

- Sin pantalla: la pantalla de «Convertir en plantilla» no cambia; solo cambia lo que sale en el
  Word nuevo.

## Qué NO se hace en esta tarea

- Nada en la conversión desde Word (ya conserva todo).
- Nada en «Impresos».
- Leer tablas de un PDF escaneado.

## Notas técnicas de Claude

- Pieza nueva `js/pdf-a-tablas.js` (menos de 400 líneas, en su `js/cargar-piezas-N.js`), pura salvo
  la lectura: de cada página, con pdf.js (`page.getOperatorList()`, operaciones `constructPath`
  con `re`, `moveTo`/`lineTo`, y la matriz de transformación), saca los segmentos horizontales y
  verticales y los rectángulos (los muy finos cuentan como líneas). Junta los que se tocan en
  rejillas; una rejilla de una sola celda es un recuadro. Cada trozo de texto de
  `PdfAParrafos` que cae dentro de una celda va a esa celda; lo demás, a los párrafos de siempre,
  en su sitio por altura.
- `DocxCrear.crear` acepta, además de párrafos, bloques `{ tabla: { anchos, filas: [[celda]] } }`
  (celda: `{ parrafos, unirColumnas, unirFilas }`), con bordes finos (`w:tblBorders`) y anchos
  proporcionales al PDF sobre el ancho útil de la página. Un recuadro es una tabla de una celda.
  Si `js/docx-crear.js` pasa de 400 líneas, la parte de tablas va a `js/docx-crear-tablas.js`.
- `ConvertirEnPlantillaPropuestas` y `DocxSustituir` ya recorren las tablas del cuerpo: comprobar
  con una prueba que un campo variable propuesto dentro de una celda se aplica.
- `PdfAParrafos.tieneTabla` mira solo el texto que queda fuera de las rejillas.
- Prueba nueva en `pruebas/` con PDF inventados hechos con pdf-lib: una tabla de 3 × 4 con bordes,
  un recuadro, una tabla con una celda unida, y columnas sin líneas (sale la pregunta).
- Añadir el caso a `docs/CASOS-DE-PRUEBA.md` y a la demostración un PDF sin Word con tabla.
- Novedades: «Al convertir en plantilla un PDF, sus tablas y recuadros salen también en el Word.»

## Cómo lo comprueba el segundo revisor

- Un PDF con una tabla con bordes da un Word con una tabla del mismo número de filas y columnas, y
  el texto de cada celda en su celda.
- Un recuadro del PDF sale como un texto dentro de un marco.
- Un campo variable propuesto dentro de una celda se aplica al guardar.
- Con columnas sin líneas sale la pregunta con el texto nuevo; con todas las tablas con líneas, no.
- Un PDF escaneado y un PDF con casillas dan los mismos avisos de hoy.
- La conversión desde Word no cambia.

## Qué mirar al terminar

- (Claude, con Chrome, en la demostración) Convertir en plantilla el PDF sin Word de la demostración
  que tiene tabla: el Word de la izquierda enseña la tabla y el recuadro.
- (Francisco, con un PDF real del centro con tablas) Convertirlo y compararlo con el original.

## Revisión y respuestas durante el trabajo


- (1-dic-2026, revisor aparte en local, APROBADA a la primera) Coincide: tabla de 4 × 3 con la última fila unida y el texto en cada celda; el recuadro sale como tabla de una celda; título, recuadro y fecha en su orden; sin pregunta con tablas con líneas; con `LISTADO`, la pregunta con el texto nuevo, «Seguir» y «Cancelar»; el escaneado y el PDF con Word dan los avisos de siempre; la conversión desde Word no cambia; consola sin errores. No lo he podido ver: un campo variable dentro de una celda (lo cubre `pdf-a-tablas`). Sobraba: el recuadro de la demostración salía negro macizo (el PDF de ejemplo sin relleno): arreglado con relleno blanco.
- La línea fija de arriba cambia cuando salen tablas: «Este PDF no tiene su Word: he copiado el texto y las tablas y los recuadros que tienen líneas.» (si no, la de siempre).
