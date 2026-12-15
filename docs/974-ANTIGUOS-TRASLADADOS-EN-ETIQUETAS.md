# 974 — Etiquetas del alumnado trasladado o con la matrícula anulada

**Título llano:** Que en Etiquetas salga también el alumnado que se trasladó o cuya matrícula se anuló
**Para qué:** que con «Incluir antiguos» se pueda hacer la etiqueta de cualquier alumno que ya no esté matriculado, también si su única matrícula en el centro es la de este curso y Séneca la da por trasladada o anulada.

**Arreglo de la fila 950** («Hacer etiquetas del alumnado antiguo»). Tarea pequeña: corrige algo que no funciona como se acordó. Va sola, sin esperar a la tanda de arreglos, porque Francisco pidió arreglarlo ya.

## Lo que escribió Francisco
Aviso de usuario (15-dic-2026 09:16, pantalla Herramientas, versión 15-dic-2026 · 06:45):

> Tras haber desarrollado la herramienta de etiquetas para que aparezcan los antiguos alumnos (los no matriculados actualmente) detecto que una alumna que se matriculó este curso pero que se trasladó su matrícula a otro centro no sale a l buscarla para hacer su etiqueta.

15-dic-2026, a la propuesta de Claude («¿cuenta también como antiguo quien tiene la matrícula anulada?»): eligió la opción **1** (trasladadas y anuladas).

## La causa
Etiquetas toma como antiguo a quien no está matriculado este curso **y** tiene alguna matrícula que no está anulada ni trasladada (`!p.matriculado && p.anoUltima`, en `js/etiquetas-pantalla.js`). La alumna del aviso solo tiene la matrícula de este curso, en estado «Trasladada»: `js/datos-alumnado.js` no la cuenta (`ESTADOS_QUE_NO_CUENTAN`), así que no es matriculada ni tiene `anoUltima`, y Etiquetas la deja fuera de los dos grupos. Lo mismo pasa con quien solo tiene matrículas anuladas. El buscador general de personas sí la enseña (en «Antiguos»), porque allí basta con `!p.matriculado`.

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)
- En Etiquetas, con «Incluir antiguos» marcada, es **antiguo todo el alumnado del listado de Séneca que no está matriculado este curso**, sea cual sea el estado de sus matrículas (también si todas están trasladadas o anuladas). Los aspirantes dados de alta a mano (solicitantes) no son antiguos y siguen como hoy.
- **Su última matrícula** es la más reciente del listado, sea cual sea su estado. De ella salen la unidad, el nivel, la enseñanza y el curso que usan el buscador, la lista pegada, el filtro, la nota gris y la etiqueta. Es la misma fila de la que ya salen hoy la dirección y los tutores, así que unidad y dirección quedan de la misma matrícula.
- Esto cambia también un caso que hoy sale mal: quien tuvo una matrícula normal en un curso y una trasladada o anulada en otro posterior pasa a salir con la unidad y el curso de la posterior (hoy sale con la unidad de la normal y la dirección de la posterior).
- **La nota gris** añade el estado cuando la última matrícula está trasladada o anulada, entre paréntesis detrás del curso: «antiguo · última matrícula 2026-27 (trasladada) · 1º ESO B» o «antiguo · última matrícula 2026-27 (anulada) · 2º ESO A». Con una matrícula normal, la nota queda como hoy. El estado se escribe en minúscula y en femenino, como en Séneca («trasladada», «anulada»).
- **El criterio «Curso de su última matrícula»** ofrece también el curso actual cuando hay antiguos cuya última matrícula es de este curso (por ejemplo, «2026-27»: quienes se han trasladado o se les ha anulado la matrícula este curso). Un alumno matriculado este curso sigue sin cumplir este criterio.
- La lista pegada, con la casilla marcada, reconoce a estos alumnos como a cualquier otro antiguo; sin la casilla, sigue como hoy.
- Con la casilla sin marcar, Etiquetas no cambia en nada.
- Las etiquetas salen con los mismos diseños de siempre; la etiqueta no lleva el estado de la matrícula.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Ningún cambio fuera de Etiquetas: el reparto entre terceros, el buscador general de personas, la ficha de la persona y el resumen de datos siguen igual («última matrícula» en esas pantallas sigue siendo la última normal).
- Ningún cambio en cómo se calcula quién está matriculado este curso.
- Ningún aviso en la etiqueta.

## Notas técnicas de Claude
- `js/etiquetas-pantalla.js` (~línea 177): el filtro de antiguos pasa a ser «no matriculado y no solicitante» (sin exigir `anoUltima`).
- La matrícula más reciente sea cual sea su estado no se guarda hoy: `js/datos-alumnado.js` guarda `ano` (año de la fila más reciente) y `campos` (esa fila entera: `campos['Unidad']`, `campos['Curso']`, `campos['Estado Matrícula']`). Lo más limpio es que `paraEtiquetas` (`js/etiquetas-pantalla-calculo.js`, ~línea 53) use para el antiguo `p.ano` y los datos de `p.campos` (unidad, curso, estado) en lugar de `anoUltima`/`unidadUltima`/`cursoUltima`, y guarde el estado (normalizado: «trasladada», «anulada» o vacío) en la copia. Ojo: `campos` puede venir de la base de datos de alumnado (`AlumnadoBD.unir`); comprobar qué deja ahí y, si no trae la unidad o el año, caer en `unidadUltima`/`anoUltima`. Si se prefiere añadir campos nuevos en `datos-alumnado.js` (`anoReciente`, `unidadReciente`, `estadoReciente`), vale, sin cambiar los que ya hay ni lo que hacen. Las demás pantallas no se tocan.
- Si en el listado no viene la columna «Año de la matrícula» (`sinAnos`), un no matriculado solo puede serlo por trasladado o anulado: su curso es el actual (`I.CACHE.ALUMNADO.curso`).
- `notaAntiguo` (`js/etiquetas-pantalla-calculo.js`, ~línea 61) añade « (trasladada)» o « (anulada)».
- `js/repartir-filtro.js`: los cursos que se ofrecen salen de los antiguos que recibe; con la lista ampliada debería salir solo el curso actual. Comprobarlo.
- Demostración (`js/demo/datos-ficheros.js`, RegAlum): añadir una alumna con una sola fila de este curso en estado «Trasladada» y un alumno con una sola fila de este curso en estado «Anulada», con dirección, en unidades que ya existan. Antes, buscar qué pruebas cuentan el alumnado de la demostración o sus antiguos (`grep -rln "Moya Santana\|antiguo" pruebas/`) y ajustar lo que dependa del número.
- Pruebas: `npm test -- etiquetas repartir lista-pegada alumnado`, más ampliar `pruebas/etiquetas-antiguos.mjs` con: solo trasladada este curso (sale con la casilla, nota con «(trasladada)», unidad de esa matrícula, criterio de curso actual), solo anulada (igual con «(anulada)»), normal en un curso y trasladada en el siguiente (sale con la unidad de la trasladada), y sin la casilla (no sale ninguno).
- Ficheros de código: tope de 400 líneas; si alguno se acerca, el trozo nuevo va aparte.
- Novedades visibles: línea al principio de `js/novedades.js` (norma de `CLAUDE.md`), por ejemplo «Etiquetas: con "Incluir antiguos" sale también el alumnado que se trasladó o cuya matrícula se anuló este curso».
- Regla de negocio: ya puesta por Claude en `docs/reglas-negocio/inicio-tablon-etiquetas.md` al aprobarse; no hay que tocarla.

## Cómo lo comprueba el segundo revisor
- En Etiquetas, sin marcar «Incluir antiguos», la alumna trasladada y el alumno anulado de la demostración no salen en el buscador.
- Con la casilla marcada, el buscador encuentra a la alumna trasladada con la nota «antiguo · última matrícula <curso actual> (trasladada) · <su unidad>», y al alumno anulado con «(anulada)».
- El antiguo que ya había en la demostración (Moya Santana, Elena) sigue saliendo con su nota de antes, sin paréntesis.
- Con la casilla marcada, «Curso de su última matrícula» ofrece el curso actual y, elegido, deja solo a los trasladados o anulados de este curso.
- Con la casilla marcada, «Toda una unidad» con la unidad de la alumna trasladada la incluye.
- Con la casilla marcada, la lista pegada reconoce a la alumna trasladada por su número escolar.
- La etiqueta «Sobre» de la alumna trasladada sale con su dirección y sin ningún estado escrito.
- La app no hace nada que el texto no pida (ningún cambio fuera de Etiquetas).

## Qué mirar al terminar
- En Etiquetas, marca «Incluir antiguos», escribe el apellido de la alumna del aviso y mira que sale con la nota «(trasladada)».
- Haz su sobre y mira que lleva su dirección.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
