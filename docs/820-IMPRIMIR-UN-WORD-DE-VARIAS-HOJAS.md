# 820 — Imprimir un Word de varias hojas

**Título llano:** Que al imprimir un Word salga una página por hoja
**Para qué:** que «Imprimir» saque las mismas páginas que se ven en pantalla, sin una página de más
con el pie suelto.

## Lo que escribió Francisco
Fallo (de la fila 818): al imprimir un Word de varias hojas con el cuadro de imprimir del navegador
salen 6 páginas para 5 hojas: el pie «Página 1 de 5» cae solo en una página casi vacía y las hojas
2 a 5 salen en las páginas 3 a 6 (visto con `emulateMedia('print')` y `page.pdf` A4). Pista: la hoja
mide 1122,5 px y algo del visor más la hoja pasa del alto de la página impresa
(`css/word-visor.css`).

## Lo que entendió Claude (acordado con Francisco el 1-dic-2026)
- La causa: cuando arriba hay una franja fija (la de demostración o la de «solo consultar»), el
  `body` lleva un hueco arriba (`padding-top`) del alto de esa franja. Al imprimir, la franja se
  esconde pero el hueco se queda: empuja la hoja 1 hacia abajo y su pie pasa a otra página.
- Al imprimir con el visor abierto, no queda ningún hueco arriba y cada hoja ocupa justo una página
  de papel, sin pasarse nunca: tantas páginas impresas como hojas se ven.
- En pantalla no cambia nada.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada más: ni el tamaño de papel ni los márgenes de impresión.

## Notas técnicas de Claude
- Dentro de `@media print` de `css/word-visor.css`: `body.con-word-visor` sin `padding` ni
  `margin` (con `!important`: `css/demo.css` y `css/estilos.css` ponen el `padding-top`), y lo
  mismo en `#word-visor` y `.docx-wrapper`.
- Cada `section.docx` impresa, con su alto justo y sin poder partirse ni pasarse (por ejemplo
  `height` igual a su `min-height`, `overflow: hidden`, `break-inside: avoid`), para que un
  redondeo de décimas de píxel no cree una página de más. Mantener `page-break-after` entre hojas.
- Mirar si `css/convertir-en-plantilla.css` («Retocar» / «Convertir en plantilla») imprime algo; si
  no imprime, no se toca.
- Prueba nueva (o un caso más en `pruebas/word-por-paginas.mjs`): en demostración (que tiene la
  franja, así que reproduce el fallo), abrir en el visor un Word de varias hojas de
  `docs/818-muestras/` (por ejemplo `pie-pagina-x-de-y.docx`), `emulateMedia({ media: 'print' })`,
  `page.pdf({ format: 'A4', preferCSSPageSize: true })` y contar las páginas del PDF: tienen que
  ser tantas como `section.docx`. Comprobar que la prueba falla sin el cambio.
- No cambia nada visible: no lleva línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En la app, abrir un Word de varias hojas, pulsar «Imprimir» y mirar en la vista previa que hay
  tantas páginas como hojas, y que el pie «Página N de M» sale abajo en cada una. Lo mira Francisco:
  la extensión de Chrome no ve la vista previa de imprimir.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 1-dic-2026. Hecho en `css/word-visor.css` (`@media print`: sin `padding`/`margin` en `body`, `#word-visor` y `.docx-wrapper`; cada hoja con `overflow: hidden` y `break-inside: avoid`) y caso nuevo 7b en `pruebas/word-por-paginas.mjs`, que falla sin el cambio. Primera versión de la prueba no reproducía el fallo: en `?demo=1&auto=1` el `body` no lleva `demo-activo`; ahora la prueba pone la franja.
- Revisor local (agente aparte): coincide. El PDF A4 con el visor abierto tiene tantas páginas como `section.docx` (4, 5 y 4 en `pie-pagina-x-de-y`, `tabla-larga-y-titulos` y `texto-largo`), con y sin franja; cada «Página N de 4» en su página; al cerrar el visor la app vuelve a verse normal. En pantalla la barra del visor («Guardar PDF», «Imprimir», «Cerrar») queda tapada por la franja de demostración: no lo toca esta fila (solo `@media print`), ya era así; no comparado a la vista con la versión anterior.
- No lo he podido ver: el cuadro real de imprimir del navegador (solo `page.pdf` de Playwright). Lo mira Francisco.
- Publicación: no se pudo comprobar `gestor-asuntos-ies.github.io` (el proxy de la sesión no llega a ese host).
