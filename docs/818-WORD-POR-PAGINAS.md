# 818 — Word de varias páginas, como en Word

**Título llano:** Word de varias páginas, como en Word
**Para qué:** que lo que enseña la app y el PDF que guarda tengan las mismas páginas que el Word,
con su encabezado, su pie y sus tabuladores.
**Partes:** 1) Que un salto de sección continuo no parta la hoja (fila 817). 2) Word de varias
páginas, como en Word (esta fila).

## Lo que escribió Francisco

Sale del aviso de la fila 817 (`docs/817-SALTOS-DE-SECCION-EN-LOS-WORD.md`). Al comprobar si había
más diferencias entre la app y Word, Claude encontró estas (30-nov-2026, con 13 Word de prueba
abiertos con la pieza de la app y con LibreOffice):

- Un Word de varias páginas sale como **una sola hoja larga**, con un solo pie y «Página 1 de 1»;
  «Guardar PDF» hace un PDF de una sola página larguísima.
- Los **tabuladores** no se respetan: «Nombre del alumno.........FINAL» sale sin puntos y pegado.
- Los campos que Word pone solo (la fecha) enseñan lo que había al guardar el Word.

Francisco: «Prefiero meterlo todo junto para no tener siempre cosas pendiente de un mismo asunto»;
acordó hacerlo en dos pasos del mismo asunto, y a la propuesta de abajo dijo «Sí».

## Lo que entendió Claude (acordado con Francisco el 30-nov-2026)

- La app parte el Word en hojas del tamaño de su página (A4, apaisada…) según lo que cabe, como
  Word. Vale en todos los sitios donde la app enseña un Word: el visor, la muestra de una plantilla,
  «Convertir en plantilla», «Retocar», la bandeja, «Guardar PDF» y los PDF de
  «Generar para todos».
- Un párrafo que no cabe entero se parte por líneas y sigue en la hoja siguiente.
- Una fila de tabla pasa entera a la hoja siguiente. Si la tabla tiene fila de títulos (en Word,
  «Repetir como fila de encabezado»), se repite arriba en cada hoja.
- Un título marcado en Word «Conservar con el siguiente» no se queda solo al pie de una hoja.
- El encabezado y el pie salen en **cada** hoja. «Página X de Y» dice el número de esa hoja y el
  total. Si el Word tiene primera página distinta (o pares e impares distintas), se respeta.
- Los tabuladores van donde los pone Word (a la izquierda, centrados, a la derecha o decimales), con
  sus puntos, guiones o raya de relleno.
- El PDF que guarda la app tiene una página por hoja, todas del tamaño de la página del Word.
- Algún corte puede caer una o dos líneas antes o después que en Word, sobre todo con letras que no
  están en el ordenador (Century Gothic, Garamond…). Es lo aceptado: solo Word parte exactamente
  como Word.

## Pantalla de prueba

- No se pidió: lo que se ve es el propio Word, partido en hojas como en Word.

## Qué NO se hace en esta tarea

- Los campos que Word calcula solo, como la fecha (`DATE`): siguen enseñando lo que guardó el Word.
  Claude propuso no arreglarlo y Francisco no lo pidió.
- Corregir el Word dentro de la app sigue BLOQUEADO (fila 165).
- (Decidido por Francisco el 1-dic-2026) Que «Imprimir», con el cuadro de imprimir del navegador, dé las mismas hojas que se ven: con un Word de 5 hojas salen 6 páginas. Va aparte, en la fila 820. Esta tarea sale sin eso y no se programa nada más para arreglarlo.

## Notas técnicas de Claude

- Necesita la fila 817 (cambia la misma pieza: `js/lib/docx-preview.min.js` y `js/word-visor.js`).
- `docx-preview` no parte en páginas: solo cambia de hoja en saltos puestos a mano. Hacer una pieza
  propia (por ejemplo `js/word-paginar.js`) que, después de `docx.renderAsync`, mida y reparta el
  contenido de cada `section.docx` en hojas nuevas del mismo tamaño y márgenes, y llamarla desde el
  único sitio por el que pasan todos (`OPCIONES_DE_PINTADO` / `pintarEn`, `abrir`, `pdfDe` de
  `js/word-visor.js`). `hacerPdfDe` ya hace una página por `section.docx`.
- Alto disponible de cada hoja = alto de página menos márgenes, encabezado y pie de esa hoja.
- Para partir un párrafo por líneas, medir con rangos (`Range.getClientRects`) y cortar entre
  palabras; los dos trozos conservan el estilo del párrafo (el segundo sin sangría de primera línea
  ni espacio antes, y el primero sin espacio después). Respetar `keepNext`, `keepLines` y
  `pageBreakBefore` (los lee la librería en `paragraphProps`). Control de viudas y huérfanas: dos
  líneas como mínimo a cada lado, como Word por defecto.
- Filas de tabla: no partir una fila; repetir las filas con `w:tblHeader`. Si una sola fila no cabe
  en una hoja vacía, se deja entera (desborda) antes que perder texto.
- Encabezado y pie: hoy la librería los pinta una vez por grupo de páginas
  (`renderHeaderFooter`); clonarlos en cada hoja eligiendo `first`, `even` o `default` como hace
  ella (`titlePage`, `evenAndOddHeaders`).
- `PAGE`, `NUMPAGES` y `SECTIONPAGES`: la librería pinta el valor guardado. Marcar al pintar los
  trozos que son resultado de esos campos (puede hacer falta tocar la librería: comentario con
  fecha y fila) y rellenarlos tras paginar.
- Tabuladores: la opción `experimental: true` de la librería **no** los resolvió en la prueba del
  30-nov-2026 (tabulador derecho con puntos a 16 cm). Calcular cada tabulador tras pintar, con los
  `tabs` del párrafo (posición, tipo y relleno) y las tabulaciones por defecto de `settings`
  (`defaultTabStop`).
- «Convertir en plantilla» y «Retocar» (`js/plantilla-seleccion.js`) trabajan sobre el texto pintado:
  seleccionar y resaltar huecos tiene que seguir funcionando igual, también con un hueco o una
  selección que quede partida entre dos hojas. Si eso no se puede garantizar, decirlo en la nota
  antes de cambiar esas pantallas (BLOQUEADA con «PREGUNTA PARA CLAUDE»).
- Muestras en `docs/818-muestras/`, con su PDF hecho por LibreOffice al lado
  (`como-en-libreoffice/`), que sirve de referencia: `texto-largo.docx` (4 hojas),
  `pie-pagina-x-de-y.docx` (4 hojas, «Página N de 4» en cada pie), `primera-pagina-distinta.docx`
  (4 hojas; encabezado propio solo en la 1), `tabuladores.docx` (puntos hasta 16 cm y «Centrado a
  8 cm») y `tabla-larga-y-titulos.docx` (5 hojas; fila «Nº · Alumno · Curso» arriba en cada hoja
  con tabla). Prueba nueva que las pinte y compruebe el número de hojas (el de LibreOffice, con una
  de margen), el tamaño A4 de cada una y que ninguna pasa de su alto. Las muestras de la fila 817
  siguen dando 1, 1, 3 y 2 hojas.
- Para el revisor: si la demostración no tiene un Word de varias páginas a mano, añadir uno a sus
  datos (`js/demo/`), con pie «Página X de Y», una tabla con fila de títulos y un tabulador con
  puntos.

## Cómo lo comprueba el segundo revisor

- En la demostración, abrir un Word de varias páginas: sale en varias hojas, todas del mismo
  tamaño, y ninguna es más larga que las demás.
- El pie sale en cada hoja con «Página 1 de N», «Página 2 de N»… hasta la última.
- Una tabla larga sigue en la hoja siguiente con su fila de títulos arriba; ninguna fila sale
  partida entre dos hojas.
- Un párrafo que no cabe sigue en la hoja siguiente sin perder ni repetir texto.
- Una línea con tabulador y puntos llega con los puntos hasta el sitio del tabulador.
- «Guardar PDF» de ese Word: el PDF tiene tantas páginas como hojas se ven, todas A4.
- En «Convertir en plantilla» con ese Word, seleccionar una frase y cambiarla por un dato funciona
  como antes.

## Qué mirar al terminar

- Claude, en la dirección de prueba: los cinco Word de `docs/818-muestras/` frente a sus PDF de
  LibreOffice, y «Guardar PDF» de uno largo.
- Francisco: el Word real de «Comunicación de matriculación» y otro Word largo del centro,
  comparando con Word en el ordenador.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (30-nov-2026, sesión de la fila 818) Hecho en la rama `claude/charming-turing-vwlkbj`: `js/word-paginar.js` (nuevo), cambios en `js/word-visor.js`, `js/lib/docx-preview.min.js` (comentarios «CAMBIO PROPIO … fila 818»), `css/word-visor.css`, Word de demostración `js/demo/datos-word-largo.js` y `pruebas/word-por-paginas.mjs`. Primer revisor: RECHAZADA (la fila de títulos de la tabla no se repetía cuando Word escribe `tblHeader` sin `val`); arreglado. Segundo revisor: RECHAZADA solo en «Imprimir»: 6 páginas para 5 hojas con `page.pdf` A4 (el pie de la hoja 1 cae en una página casi vacía). Todo lo demás BIEN. Pista: mirar si cada hoja (1122,5 px) más algo del visor pasa del alto de página al imprimir; sin ver con el cuadro real. Sin tocar: el visor sale en una columna estrecha en «Trabajo» y hay que desplazar la hoja de lado (ya era así); el visor activa la partición de palabras con guion (ya era así).
- (1-dic-2026, Claude en el chat, por decisión de Francisco) La fila 818 sale sin «Imprimir». Los dos revisores aprobaron todo lo demás y el único rechazo era «Imprimir»; no se repite el revisor porque el sistema niega a las sesiones arrancar el servidor local (como en las filas 754 y 804). La sustituye la mirada de Claude con Chrome en la dirección de prueba. Retomar desde la rama `claude/confident-pascal-1hv22u` (commit bddcc745, con `main` fusionado). No reproducir «Imprimir».
- (1-dic-2026, sesión de la fila 818 retomada) Código de la rama `claude/confident-pascal-1hv22u` fusionado en `claude/serene-davinci-0fpxmt`. `npm test` completa: 445 de 445 bien. Publicado en la dirección de prueba (`pruebas-pages.yml`, `App.VERSION` 1-dic-2026 · 08:56 comprobada con curl). Sin segundo revisor ni servidor local, como acordó Francisco. Falta la mirada de Claude con Chrome.
