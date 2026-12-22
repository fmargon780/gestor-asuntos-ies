# 1046 — Leer el informe de absentismo de Séneca

**Título llano:** Añadir al asunto los alumnos del informe de absentismo
**Para qué:** no buscar ni pegar a mano a los alumnos que vienen en el informe que manda Jefatura.
**Partes (tema 919):** 1) Añadir al asunto los alumnos del informe de absentismo (fila 1046) · 2) Guardar cada protocolo de absentismo con su alumno (fila 1047) · 3) Enviar juntos el oficio, el informe y los protocolos (fila 1048)

## Lo que escribió Francisco

- 4-dic-2026: cada mes se envía a Servicios Sociales Municipales un oficio, un listado de contacto y el informe de absentismo de Séneca; pide que el listado lo haga la app a partir de la lista de Séneca (pegada o en PDF). Texto completo: `docs/notas-diseno/absentista-oficio-y-listado.md`.
- 9-dic-2026, desde el botón de soporte: «En el Tipo de asunto absentismo, además de los listados ya preparados para enviar a Servicios Sociales del Ayuntamiento, hay que enviar los protocolos abiertos. Se nos plantea la duda de si abrir asuntos a parte por estos protocolos y después poder desde el asunto de los listados enviar el oficio, los listados y los protocolos (relacionando de alguna forma los distintos asuntos) o añadir los protocolos al asunto de los listados en una gestión conjunta, que quizá pueda resultar más compleja. ¿Cómo se puede hacer ahora estas gestiones desde la app y cómo crees que sería la mejor forma de hacerlo?»

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)

- En un asunto ALUMNADO ABSENTISTA, al guardar un PDF como INFORME ABSENTISMO se abre la ventana **«Alumnos del informe»**: una fila por alumno con casilla, nombre, unidad y sus faltas (días y módulos horarios) de los meses del oficio, y una columna con el total del curso.
- Salen **marcados** los reconocidos que tienen alguna falta en los meses del oficio. Los que solo tienen faltas en otros meses salen **sin marcar**, y se pueden marcar.
- Lo dudoso sale **en amarillo y sin marcar**: dos alumnos con el mismo nombre que la unidad no distingue (se elige), un nombre que no se encuentra (se busca escribiendo) o alguien que ya no está matriculado (no se puede marcar).
- Un alumno reconocido cuya unidad no coincide con la del informe sale marcado, con las dos unidades a la vista.
- Los que ya están en el asunto dicen «Ya está» y no se repiten. Desmarcar no saca a nadie del asunto.
- El botón dice **«Añadir al asunto los N»**. No se añade nada sin pulsarlo. Al pulsarlo, la tarea «Señalar al alumnado del informe» queda hecha.
- Esa tarea lleva un botón **«Alumnos del informe»** para abrir la ventana cuando se quiera, con el informe guardado más reciente.
- Avisos ámbar arriba, sin impedir seguir: el informe es de otro curso; no trae datos de alguno de los meses del oficio (dice cuáles); al asunto le faltan los meses (entonces no sale nadie marcado).
- Un PDF escaneado, o que no es ese informe, se guarda igual y dice «No he podido leer los alumnos de este informe. Puedes añadirlos con «Pegar una lista».». «Pegar una lista» sigue como está.

## Pantalla de prueba

- No se pidió: Francisco aprobó el conjunto el 22-dic-2026 («1») con la descripción de lo que verá.

## Qué NO se hace en esta tarea

- Guardar las faltas de los alumnos: solo se enseñan en la ventana.
- Leer informes escaneados ni en otros formatos.
- Tocar los asuntos cerrados ni la guía de los abiertos.

## Notas técnicas de Claude

- **Nunca** un nombre real en el repositorio, las pruebas ni la demostración. El informe real no está aquí a propósito.
- **Forma del PDF:** A4 con `/Rotate 90`. pdf.js da las coordenadas sin girar: hay que pasar cada trozo por `Util.transform(viewport.transform, item.transform)` (con `getViewport({ scale: 1 })`). `TablasDatosLeer.trozosDePdf` no lo hace: no usarla tal cual ni cambiarla para las tutorías. El texto del margen sale vertical y se descarta por eso.
- Bloques «Curso: …» / «Unidad: 1º ESO A» + tabla con cabecera repetida. En la cabecera, el centro de cada mes («Septiembre»… «Junio», «Total»); cada número va al mes de centro más cercano: a su izquierda, «Días»; a su derecha, «Nº Mod Hor.». Vacío no es 0. Quien tiene un apellido sale «Apellido , Nombre». El año sale de «AÑO ACADÉMICO 2026/2027»: de septiembre a diciembre, el primero; de enero a junio, el segundo.
- **Algoritmo comprobado** con el informe real: `docs/1046-PROTOTIPO-LECTOR.mjs` (18 alumnos, 12 unidades, la suma de los meses da el total en todos). La app hace esa misma suma: si a un alumno no le cuadra, su fila sale en amarillo («Las faltas no suman el total: compruébalo en el informe»).
- No visto en la muestra, y hay que cubrirlo: un nombre partido en dos renglones y una unidad que sigue en la página siguiente (con o sin repetir «Unidad:»: se conserva la última).
- Ficheros nuevos: `js/absentismo-informe-leer.js` (puro, sobre trozos `{ str, x, y, ancho, horizontal, pagina }`) y `js/absentismo-informe.js` (ventana). Reconocer por nombre con `ListaPegada.claveNombre` sobre `Datos.cargar(App.E.datos, 'ALUMNADO')`, solo matriculados, y desempatar por unidad comparada sin «ESO», espacios ni signos («1º ESO A» = «1º A»). Añadir con `Relacionados.combinarRelacionados` + `App.anotarLista(…, 'relacionados', …)` + `TareaGrupo.alAnadirPersona`.
- Los meses, de `AbsentismoMeses` (`mesDe` sobre «Primer mes» y «Último mes»).
- Enganche al guardar: al final de `guardar` de `js/documentos-guardar.js`, como `Candidaturas.alGuardar`, cuando el tipo es INFORME ABSENTISMO y `AbsentismoListado.esDelTipo`. Vale para «Añadir documento», «Por clasificar» y poner nombre a uno que ya estaba en la carpeta.
- La tarea se busca por su texto (sin tildes ni mayúsculas). Si la guía se cambió y no está, la ventana se abre igual al guardar. Su «Cómo se hace» se pone al día con un paquete nuevo, `datos-biblioteca/alumnado-absentista-2.json` (`necesita.marcas: ["paquete-alumnado-absentista.json"]`, `cambiar` con `antes`), que lanza `AbsentismoTipo` después del primero.
- `SoloConsulta.activo()`: ni ventana ni botón. Ventana con la regla común `.capa > .cuadro`.
- Demostración `?absentismo=1`: un informe inventado con esa misma forma (hacerlo con pdf-lib: página girada, 2 páginas), con un alumno con faltas en el mes, uno solo en meses anteriores, uno de un solo apellido, dos del mismo nombre en unidades distintas y uno que no está. Caso en `docs/CASOS-DE-PRUEBA.md`.
- Prueba `pruebas/absentismo-informe.mjs`. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- Guardar el informe inventado abre la ventana con todas sus filas, cada falta bajo su mes.
- Con el oficio de un mes, sale sin marcar quien solo tiene faltas en otros; cambiando los meses del asunto y volviendo a abrir, cambia lo marcado.
- Los dos del mismo nombre se distinguen por la unidad; el que no está sale en amarillo y se puede buscar.
- «Añadir al asunto los N» los añade, marca la tarea y, al reabrir, dicen «Ya está».
- Cerrar la ventana sin pulsar no añade a nadie y el informe queda guardado.
- Un PDF que no es el informe se guarda y sale el aviso con «Pegar una lista».
- «Generar documento» del oficio saca en el listado a los añadidos.

## Qué mirar al terminar

- (Claude, en la dirección de prueba) guardar el informe inventado y añadir a los alumnos.

## Revisión y respuestas durante el trabajo

- (22-dic-2026) Primer revisor: RECHAZADA por un punto (al reabrir, quien tenía dos candidatos del mismo nombre y ya estaba añadido no decía «Ya está»). Arreglado.
- (22-dic-2026) Segundo revisor, desde cero: APROBADA.
- Guardar el informe abre la ventana con sus filas (también desde «Por clasificar»): coincide.
- Los meses del oficio mandan en lo marcado y salen los avisos ámbar: coincide.
- Mismo nombre, no encontrado, ya no matriculado y otra unidad: coincide.
- «Añadir al asunto los N», tarea hecha y «Ya está»: coincide.
- Cerrar sin pulsar no añade a nadie: coincide.
- Un PDF que no es el informe da el aviso con «Pegar una lista»: coincide.
- El oficio saca en el listado a los añadidos: coincide.
