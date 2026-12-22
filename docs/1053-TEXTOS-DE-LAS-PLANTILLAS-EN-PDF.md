# 1053 — Los textos de las plantillas en PDF

**Título llano:** Que la app diga la verdad sobre las plantillas en PDF
**Para qué:** que nadie crea que no hay plantillas cuando las hay, ni suba ficheros a mano sin necesidad.
**Partes:** No perder lo escrito en una plantilla si falta un dato · Decir dónde se hace una tarea también desde Ajustes · Que la app diga la verdad sobre las plantillas en PDF · Que se vean todos los botones de la lista de personas de un grupo · Corregir la frase del correo que dice esperando a el tercero · Que la persona de un documento salga en el asunto nada más guardarlo

## Lo que escribió Francisco
No lo escribió él. Es la idea 1043, vista por el segundo revisor de la fila 1042:
> Fallo (de la fila 1042): textos inexactos con plantillas en PDF. En un grupo cuyo tipo solo tiene plantillas en PDF, «Generar para todos ▾» dice «No hay ninguna plantilla de documento para este tipo de asunto.», y sí la hay, pero en PDF. En Ajustes, el tipo, «Plantilla de documento» dice que «Generar documento» saca una copia ya rellena (un PDF no se rellena) y que hay que subir antes el fichero a la nube (ya existe «Traer un fichero del ordenador…»)

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)
- **«Generar para todos ▾»**, si el tipo solo tiene plantillas en PDF: «Las plantillas de este tipo son PDF y no se rellenan para cada persona. Ábrelas desde «Generar documento ▾», arriba, para imprimirlas o enviarlas.» Si no hay ninguna plantilla, el texto de hoy.
- **La tarea de generar de un grupo**, si solo hay plantillas en PDF para ella: el mismo texto, en vez de «Elige la plantilla en «Generar para todos»…».
- **Ajustes, el tipo, «Plantilla de documento»**, el párrafo de arriba pasa a ser: «Estas plantillas salen en «Generar documento ▾» de los asuntos de este tipo. Un Word sale ya relleno con los datos del asunto; un PDF se abre tal cual, para imprimirlo o enviarlo. Para añadir una, pulsa «+ Nueva plantilla»: ahí mismo puedes traer el fichero del ordenador.» Desaparece la instrucción de subirlo antes a la nube. La línea sobre «Convertir en plantilla» se queda.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Que un PDF se pueda generar para cada persona de un grupo (regla del 21-dic-2026, fila 1042).

## Notas técnicas de Claude
- `menuDeGenerar` en `js/personas-del-grupo.js` (pasa de 400 líneas: no alargarlo): distinguir «no hay ninguna» de «las había y eran PDF» antes del filtro de `Plantillas.esPdf`. Lo que quitan después `Actividades` y `RelacionGrupo` no cuenta como PDF: si había algún Word, el texto de hoy.
- `accion`, `tipo === 'generar'`, en `js/tarea-de-grupo-acciones.js`: el texto nuevo solo si `plantillasDe` da alguna y todas son PDF.
- Una sola constante para el texto. El párrafo de Ajustes, en `pintarDeTipo` de `js/plantillas-documento-ajustes.js`.
- Comprobar que «Generar documento ▾» de la cabecera ofrece de verdad esos PDF en un asunto de grupo; si no, dejarlo escrito en «Revisión y respuestas» sin inventar otro texto.
- Pruebas: casos en `formularios-pdf` y `personas-del-grupo`. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración con `&pdf=1`: los tres textos, y que en un grupo con plantilla de Word todo sigue igual.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (22-dic-2026, Claude Code; tarea pequeña, comparado por la sesión en la demostración)
- «Generar para todos ▾» con solo PDF: el texto acordado: coincide. Sin ninguna plantilla: el texto de hoy (no se ha tocado).
- La tarea de generar de un grupo con solo PDF: mismo texto: coincide (probado llamando a la acción de la tarea, no pulsando en una guía).
- Ajustes, «Plantilla de documento»: el párrafo nuevo, sin lo de subir a la nube; la línea de «Convertir en plantilla» se queda: coincide (leído en el código, no lo he mirado en pantalla).
- «Generar documento ▾» de la cabecera ofrece esos PDF, con la marca «PDF», en un asunto de grupo: coincide.
