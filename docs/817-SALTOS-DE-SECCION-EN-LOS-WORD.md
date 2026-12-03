# 817 — Saltos de sección continuos en los Word

**Título llano:** Que un salto de sección continuo no parta la hoja
**Para qué:** que un Word con saltos de sección continuos se vea en la app como en Word, sin hojas
nuevas donde Word no las pone; también en «Guardar PDF» e «Imprimir».
**Partes:** 1) Que un salto de sección continuo no parta la hoja (esta fila). 2) Que un Word de
varias páginas se vea por páginas, como en Word (fila 818, en diseño).

## Lo que escribió Francisco

Aviso de usuario (algo no funciona), 30-nov-2026 13:19, pantalla Inicio, perfil Administración,
versión 30-nov-2026 · 05:42:

> Hemos intentado crear una plantilla (Comunicación de matrículación) a partir de un word previo
> que tenemos. Este word tiene unos saltos de sección en los que se continua seguidamente. Cuando
> subimos ese word a la plantilla en la app se ve con saltos de página. Si descargo el word desde
> la app, y abro el word en el ordenador, se ve bien.

## Lo que entendió Claude (acordado con Francisco el 30-nov-2026)

- El Word no se estropea: el fallo está solo en cómo lo pinta la app.
- Un salto de sección **continuo** sigue en la misma hoja, como en Word. Lo mismo cuando la
  sección nueva cambia a dos columnas y vuelve a una.
- Un salto de sección **de página siguiente** (o página par / impar), un salto de página manual y
  un cambio a hoja apaisada siguen empezando hoja nueva, como hoy.
- Vale en todos los sitios donde la app enseña un Word: el visor, «Convertir en plantilla», la
  muestra de una plantilla, «Guardar PDF» e «Imprimir». El PDF ya no lleva hojas de más.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- Partir en páginas un Word largo sin saltos (hoy sale como una sola hoja larga), los tabuladores
  con puntos y los campos de fecha: van en la fila 818, que se está diseñando.

## Notas técnicas de Claude

- Causa: `js/lib/docx-preview.min.js`, función `groupByPageBreaks`. Con la opción
  `ignoreLastRenderedPageBreak: true` (la que usa `js/word-visor.js`, `OPCIONES_DE_PINTADO`), la
  condición `this.options.ignoreLastRenderedPageBreak || s.pageBreak || this.isPageBreakSection(…)`
  abre hoja nueva al final de **cada** sección, sea del tipo que sea.
- Arreglo: corregir esa condición en nuestra copia de la librería para que se abra hoja nueva solo
  si el trozo acaba en salto de página (`s.pageBreak`), si cambia el tamaño u orientación
  (`isPageBreakSection`) o si la **sección siguiente** no es `continuous` (`sectProps.type`; sin
  tipo, Word entiende «página siguiente»). Dejar un comentario junto al cambio con la fecha y esta
  fila, porque es un cambio a una librería ajena. No cambiar `ignoreLastRenderedPageBreak`.
- Al juntar en una hoja secciones con columnas distintas, cada sección ya va en su propio
  `<article>` con su número de columnas (`createSectionContent`): comprobar que sigue así.
- Muestras para la prueba, en `docs/817-muestras/`: `seccion-continua.docx` (3 secciones
  continuas → 1 hoja), `dos-columnas.docx` (una, dos y una columna, continuas → 1 hoja, con la parte
  central a dos columnas), `saltos-que-si-cambian.docx` (salto manual y sección de página siguiente
  → 3 hojas) y `apaisada.docx` (→ 2 hojas, la segunda apaisada). Prueba nueva con las cuatro, que
  cuente las `section.docx` y mire su tamaño.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- Claude: abrir en la app de verdad las cuatro muestras de `docs/817-muestras/` y contar las hojas
  (1, 1, 3 y 2).
- Francisco: volver a subir el Word de «Comunicación de matriculación» y ver que ya no sale partido.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 30-nov-2026, tarea pequeña, sin revisor aparte: la sesión compara lo hecho con la instrucción.
- Coincide: `groupByPageBreaks` (`js/lib/docx-preview.min.js`, con comentario «CAMBIO PROPIO … fila 817») abre hoja nueva solo si el trozo acaba en salto de página, cambia el tamaño u orientación, o la sección siguiente no es `continuous` (sin tipo = página siguiente). `ignoreLastRenderedPageBreak` no se toca. Cada sección sigue en su `<article>` con sus columnas.
- Coincide: prueba nueva `pruebas/saltos-de-seccion.mjs` con las cuatro muestras: 1, 1, 3 y 2 hojas (la segunda apaisada). Sin el arreglo falla en las dos primeras.
- Ojo: `dos-columnas.docx` lleva 1, 2 y **2** columnas (la última sección también es de dos), no 1, 2 y 1 como decía la nota; la prueba comprueba lo que trae el fichero.
- No lo he podido ver: el Word real de «Comunicación de matriculación» (no está en el repositorio) ni «Guardar PDF» / «Imprimir» a ojo; usan el mismo pintado.
