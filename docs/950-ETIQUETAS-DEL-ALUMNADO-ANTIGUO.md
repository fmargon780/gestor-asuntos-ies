# 950 — Etiquetas del alumnado que ya no está matriculado

**Título llano:** Hacer etiquetas del alumnado antiguo
**Para qué:** que en Etiquetas se pueda elegir también al alumnado que ya no está matriculado en el centro (por ejemplo, quienes terminaron el curso pasado) y sacar sus sobres y etiquetas como los de cualquier otro.
**Parte de:** el tema 918, «Tanda de arreglos de diciembre» (fila 918, uno de sus cuatro arreglos).

**Tarea pequeña:** arregla algo que no funciona como estaba previsto (la casilla «Incluir antiguos» ya estaba prevista en `docs/ETIQUETAS.md`, apartado 2, y no hace nada en Etiquetas). Sin pantalla de prueba. Lleva, aparte, un criterio nuevo de filtro, aprobado por Francisco; por eso la sesión pasa el revisor de `CLAUDE.md` («El revisor») igualmente.

## Lo que escribió Francisco
- Aviso de usuario (idea 915, resumido en la fila 918): «que se puedan hacer etiquetas del alumnado que ya no está matriculado».
- 14-dic-2026: «Puedes comprobar si hemos hecho un desarrollo que permita hacer etiquetas de alumnos antiguos, que ya no están matriculados en nuestro centro?» · «Sí, lo necesito».
- 14-dic-2026, a la propuesta de Claude: eligió la opción **1** (con el criterio «Curso de su última matrícula»).

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
Hoy Etiquetas solo trabaja con el alumnado matriculado este curso; la casilla «Incluir antiguos» del filtro se ve y no hace nada. Después de esta tarea:

- **Casilla sin marcar:** todo igual que hoy.
- **Casilla «Incluir antiguos» marcada** (pestañas «Alumnado» y «Tutores legales», que comparten selección): el alumnado antiguo entra en
  - el **buscador** «Buscar a una persona…» (por apellidos, nombre o número escolar);
  - la **lista pegada**: reconoce al antiguo como a cualquier otro (hoy lo manda a «dudosas» con un aviso; con la casilla marcada deja de ir ahí; sin marcar, sigue como hoy);
  - el **filtro**: «Toda una unidad», «Todo un nivel», «Toda una enseñanza» y «Por datos del alumnado» valen también para ellos, según la **unidad de su última matrícula**;
  - el grupo que llega desde un asunto de grupo no cambia.
- **Criterio nuevo «Curso de su última matrícula»:** aparece en el filtro solo mientras la casilla está marcada, como los demás atajos (se escribe y se elige de una lista de cursos, por ejemplo «2024-25»). Solo ofrece los cursos que existan en las últimas matrículas del alumnado antiguo. Sirve para sacar, por ejemplo, a quienes terminaron el curso pasado sin mezclar años. Se combina con los demás criterios (todos deben cumplirse). Un alumno actual no cumple este criterio.
- **Cómo se ve cada antiguo** en el buscador y en la lista de personas, con una nota gris igual que la de otras pantallas: «antiguo · última matrícula 2024-25 · 4º ESO A» (la unidad se omite si no la tiene).
- **Las etiquetas** salen con los mismos diseños de siempre. En un antiguo, el dato «Unidad» (y el nivel y la enseñanza que salen de ella) es el de su última matrícula; la dirección de casa y los tutores, los que traiga su ficha del listado de Séneca (los de su última matrícula, que pueden estar desfasados: la app no avisa de ello en la etiqueta).
- **Hermanos:** un antiguo y un hermano suyo actual, elegidos a la vez, salen en una sola etiqueta de familia, igual que los hermanos actuales. En «Tutores legales» ocurre lo mismo (una por familia).
- **Cuántos hay:** el contador «N personas · N etiquetas» cuenta también a los antiguos elegidos.
- **Desmarcar la casilla** con antiguos ya elegidos: dejan de verse en la lista y en el contador; no se pierde la selección de los demás. Si se vuelve a marcar, vuelven a estar.
- Al volver a abrir Etiquetas, el estado de la casilla se recuerda como ya se recuerda hoy (ya se guarda `antiguos` en el trabajo guardado).
- «Empezar de cero» desmarca la casilla, como ahora.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Ningún aviso en la etiqueta sobre dirección o tutores desfasados.
- Ningún cambio en el reparto entre terceros: allí la casilla y el filtro siguen como están (`js/repartir-filtro.js` se amplía sin cambiar lo que hace en el reparto).
- Ningún cambio en el listado de Séneca ni en cómo se calculan los antiguos (`js/datos-alumnado.js`).
- Etiquetas de personal antiguo: no se pidió.

## Notas técnicas de Claude
- `js/etiquetas-pantalla.js` (`cargarDatos`, ~línea 174) se queda con `p.matriculado`. Hay que guardar también la lista completa del alumnado (`fuenteAl.lista`) y trabajar con la que toque según la casilla. Mismo recorte en `js/etiquetas-pantalla-calculo.js` (~líneas 83 y 176: `candidatas` y `buscarPersonas`) y en `restaurar` (~línea 117).
- `PersonasFamilias.indice(...)` y `EtiquetasTutores.indice(...)` se calculan hoy con los matriculados; deben incluir a los antiguos cuando la casilla esté marcada (o siempre, pero sin cambiar lo que sale con la casilla sin marcar). Ver `js/personas-familias.js` línea 48 (ya contempla `todos`).
- Unidad efectiva de un antiguo: `unidadUltima` (y `cursoUltima`, `anoUltima`), que `js/datos-alumnado.js` (~líneas 160-190) ya calcula; `U.cursoDeAno(anoUltima)` da «2024-25» (ver `js/datos-resumen.js` línea 56 y `js/asuntos-nuevo.js` línea 497). Para no tocar `p.unidad` (que es vacía en un antiguo y la usan otras pantallas), mejor un adaptador que, solo en Etiquetas, entregue copias con `unidad` rellena, o que `EtiquetasDatos.valores` y los atajos usen `p.unidad || p.unidadUltima`.
- `js/repartir-filtro.js`: `calcular` parte de `f.lista` (hoy, matriculados) y `AlumnadoBDVer.filtrar(..., f.antiguos)` ya sabe de antiguos, pero luego se recorta contra `f.lista`. En Etiquetas, `crear` debe recibir la lista completa y excluir a los antiguos cuando `f.antiguos` es falso. El criterio nuevo (tipo `curso`) va como una opción de `crear` que el reparto no activa. Los textos de las pastillas siguen `textoCond`.
- `js/lista-pegada.js` (líneas 14-16 y 95-96, 196-220): hoy en alumnado solo busca entre matriculados y manda a «dudosas» al que solo aparece como antiguo. Añadir una opción (`incluirAntiguos`) que lo trate como encontrado cuando la casilla está marcada; sin ella, igual que ahora. Respeta las pruebas de la lista pegada.
- Ficheros de código: tope de 400 líneas; ninguno de estos lo pasa hoy. Si alguno se acerca, el trozo nuevo va en un fichero nuevo.
- Pruebas existentes a pasar: `npm test -- etiquetas repartir lista-pegada`. Una prueba nueva (`pruebas/etiquetas-antiguos.mjs`) con datos inventados: un antiguo y un actual, casilla sin marcar (no sale), marcada (sale, con su nota), unidad, curso de su última matrícula, lista pegada, hermano, y desmarcar con antiguos elegidos.
- Novedades visibles: línea al principio de `js/novedades.js` (norma de `CLAUDE.md`).

## Cómo lo comprueba el segundo revisor
- Con la casilla sin marcar, un antiguo no sale ni en el buscador ni en la lista pegada (en esa va a «dudosas» como hoy).
- Marcada, el buscador encuentra a un antiguo y le pone «antiguo · última matrícula …».
- Marcada, la lista pegada reconoce a un antiguo por número escolar y por nombre.
- Marcada, «Toda una unidad» con la unidad de su última matrícula lo incluye; el criterio «Curso de su última matrícula» deja solo a los de ese curso y no aparece con la casilla sin marcar.
- Una etiqueta «Sobre» y una «Alumno» de un antiguo salen con los datos de su última matrícula.
- Un antiguo y su hermano actual juntos dan una sola etiqueta de familia.
- Desmarcar la casilla quita a los antiguos de la lista y del contador sin perder a los demás.
- El reparto entre terceros sigue igual (su casilla y su filtro).
- La app no hace nada que el texto no pida (por ejemplo, ningún aviso nuevo en la etiqueta).

## Qué mirar al terminar
- En Etiquetas, marca «Incluir antiguos», escribe el apellido de un antiguo y míralo en el buscador con su nota gris.
- Marca «Incluir antiguos», elige «Curso de su última matrícula» con el curso pasado y mira que salgan quienes terminaron entonces.
- Saca un sobre de un antiguo y comprueba que lleva la dirección que tenía en su última matrícula.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
