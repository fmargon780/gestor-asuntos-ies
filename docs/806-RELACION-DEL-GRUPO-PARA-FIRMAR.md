# 806 — Relación del grupo para firmar

**Título llano:** Relación del grupo para firmar
**Para qué:** sacar en un Word la relación de las personas de un asunto de grupo, una página por unidad, con columnas en blanco para marcar y firmar (por ejemplo, «Sí / No participa» en una convocatoria de huelga).

Tema 533 («Listados de alumnado para firmar»), con la idea 527.

## Lo que escribió Francisco

Tema 533: «Listados de alumnado para firmar. Para qué: sacar una relación del alumnado de una unidad, por ejemplo de 3º de ESO, con columnas para marcar y firmar, como la de «Voy a la huelga sí/no». Hoy el filtro del alumnado solo exporta la lista a Excel o PDF, sin esas columnas.»

Aviso de Diego Herrera (idea 527, 5-nov-2026, pantalla Inicio), tal cual:

> Convocatoria huelga alumnado
> Relación de alumno por unidad desde 3º de la ESO en adelante, con la firma de si/no participa

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

- La relación es **un documento del asunto**, no una exportación: se hace en un asunto de grupo, con una plantilla de Word, y queda guardada en el asunto. Francisco: «Me parece bien tu propuesta».
- Las personas se eligen como hoy: un asunto de grupo, con el filtro del alumnado (por ejemplo, «de 3º de ESO en adelante»).
- En las plantillas de Word, «Insertar › Campo variable» ofrece un campo nuevo: **«Tabla de las personas del grupo»**.
- Al ponerlo, se escriben sus columnas, en el orden en que salen. Las que son datos se rellenan solas: «Apellidos y nombre», «Nº escolar» y «Unidad». Cualquier otra columna («Sí», «No», «Firma»…) sale **en blanco**, para escribir a mano.
- Al generar, **cada unidad va en su página**: el nombre de la unidad arriba y, debajo, su tabla, con las personas por apellidos. Las unidades van en orden. Las personas sin unidad (por ejemplo, personal) van juntas en la última página, «Sin unidad».
- Si la tabla de una unidad no cabe en una hoja, sigue en la siguiente y la fila de títulos de las columnas se repite arriba.
- En un asunto de grupo, «Generar documento» con una plantilla que lleva este campo saca **un solo Word para todo el grupo**, no uno por persona. Es algo que se añade: lo de un documento por persona (tema 393) sigue igual con las demás plantillas.
- Fuera de un asunto de grupo, el campo sale en amarillo como «[falta: Personas del grupo]», como los demás campos sin dato.
- Las hojas firmadas se guardan después en el mismo asunto, como cualquier documento.
- **Añadido por Claude, aceptado por Francisco:** la app trae hecha una plantilla de Word, **«Relación del grupo para firmar»**, con las columnas «Apellidos y nombre», «Sí», «No» y «Firma». Su título y el nombre del centro van en el encabezado de la página, para que salgan en todas las hojas. Sale en «Generar documento ▾ › Otra plantilla…» de cualquier asunto y se cambia como cualquier otra.
- «Exportar la lista» del filtro del alumnado no cambia.

## Pantalla de prueba

- Sin pantalla: es un Word; lo que se ve está escrito arriba (decidido el 29-nov-2026).

## Qué NO se hace en esta tarea

- Apuntar en la app quién ha marcado «Sí» o «No» al volver las hojas firmadas.
- Cambiar «Exportar la lista ▾» del filtro del alumnado.

## Notas técnicas de Claude

- El campo es un hueco de tabla más de `js/tablas-datos.js` (`prepararDocumento`): `{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Sí | No | Firma}}`. Sin columnas tras los dos puntos, valen «Apellidos y nombre | Nº escolar | Unidad».
- Las filas son los relacionados del asunto de grupo (`AsuntoDeGrupo.personasDe`). La unidad y el Nº escolar del alumnado se buscan como ya lo hace la app para un relacionado (mirar `js/libros-ficha.js`, `personaDeAsunto`, y `js/plantillas-valores.js`); no se abre ningún fichero de datos por otro lado.
- Una columna que no es de datos sale vacía; el nombre de columna se compara sin tildes ni mayúsculas.
- Varias tablas con salto de página entre unidades: `Docx.ponerTabla` (`js/docx-tabla.js`) hoy pone una sola; añadir lo necesario (título de unidad, tabla, salto de página) sin romper los usos de hoy. Fila de títulos repetida (`w:tblHeader`).
- El campo se ofrece en «Campo variable» por `CamposLista.reunir` (`js/campos-elegir.js`), en el grupo que mejor le encaje (por ejemplo «Asunto de grupo»), con la etiqueta «Tabla de las personas del grupo».
- Una plantilla con este campo, en un asunto de grupo, se genera una sola vez desde «Generar documento ▾» de la cabecera y en «Personas del grupo» no se ofrece para cada persona. Mirar cómo decide hoy la app si una plantilla va por persona y engancharse ahí, sin envolver.
- La plantilla «Relación del grupo para firmar» la pone la app sola, una vez, al entrar (como las de `js/aula-convivencia.js` o `js/baja-matricula*.js`), sin tipo de asunto; si ya existe una con ese nombre, no se toca. Mira `SoloConsulta.activo()`.
- Ficheros nuevos por debajo de 400 líneas y apuntados en su `js/cargar-piezas-N.js`.
- Demostración: un asunto de grupo con alumnado de al menos tres unidades y alguna persona sin unidad, apuntado en `docs/CASOS-DE-PRUEBA.md`.
- Línea en `js/novedades.js`.
- Fila grande: segundo revisor y dirección de prueba.

- **Pieza común (fila 872, 4-dic-2026):** el hueco de tabla de las personas, con el corte por unidad y el salto de página, ya lo hace la pieza de la fila 872. Lo propio de esta fila: su nombre en la ventana de elegir campo, la generación una sola vez en un asunto de grupo y la plantilla.

## Cómo lo comprueba el segundo revisor

- En Herramientas › Plantillas existe «Relación del grupo para firmar», con las columnas «Apellidos y nombre», «Sí», «No» y «Firma».
- En el editor de una plantilla de Word, «Insertar › Campo variable» ofrece «Tabla de las personas del grupo» y permite escribir sus columnas.
- En el asunto de grupo de la demostración, «Generar documento ▾ › Otra plantilla…» con «Relación del grupo para firmar» saca un solo Word.
- En ese Word hay una página por unidad, en orden, con el nombre de la unidad arriba y sus personas por apellidos.
- Las personas sin unidad salen juntas en la última página, «Sin unidad».
- La columna «Apellidos y nombre» trae los nombres; «Sí», «No» y «Firma» están vacías.
- El título y el centro salen en todas las hojas.
- Una plantilla con «Unidad» y «Nº escolar» en sus columnas los trae rellenos.
- En un asunto que no es de grupo, el campo sale en amarillo «[falta: Personas del grupo]».
- Generar una plantilla sin este campo en un asunto de grupo hace lo mismo que antes.
- «Exportar la lista ▾» del filtro del alumnado sigue sacando lo mismo.

## Qué mirar al terminar

- Crear un asunto de grupo con el alumnado de 3º de ESO en adelante y generar «Relación del grupo para firmar».
- Imprimirla en el instituto y ver que cada unidad sale en su hoja, con su nombre arriba.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
