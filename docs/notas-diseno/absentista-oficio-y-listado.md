# ALUMNADO ABSENTISTA: oficio mensual, listado de contacto y aviso de los asuntos que se repiten (en diseño desde el 4-dic-2026)

Sin número de fila todavía: se le pone al pasar a PENDIENTE (`METODO.md` 4). Borrador de Claude, sin aprobar (salvo lo marcado «Decidido»).

## Decidido (4-dic-2026)

- El oficio lo firma **Secretaría con el visto bueno de Dirección**, como el recorrido del tipo OFICIO (27-nov-2026). No se cambia ese recorrido. Septiembre lo firmó el director; desde ahora, no.
- **Entran en esta idea:** la tarea «Pedir a Jefatura el informe», los meses propuestos por la app y dejar fuera la referencia «N/Ref».
- **Va aparte (idea por apuntar en la cola):** unir el informe de Séneca al PDF del oficio antes de la firma.

## Lo que escribió Francisco (4-dic-2026)

- Cada mes se envía a Servicios Sociales Municipales un oficio, un listado de contacto y el informe de absentismo de Séneca. Ejemplo: asunto 261007 A26-0113 (septiembre).
- El tipo no tiene plantilla de oficio. El listado de contacto se hacía fuera de la app (probablemente Access).
- El 4-dic hizo a mano el de octubre-noviembre con `RegAlum.csv`: alumnado de este curso; Teléfono 1 = primer tutor, Teléfono 2 = segundo; nombre y apellidos de los dos tutores.
- El informe de Séneca lo saca Jefatura de Estudios; su perfil no puede. Hoy lo tiene escaneado y pedirá el PDF original o una hoja de cálculo.
- Fallo visto en `js/recurrentes.js`: si un asunto que se repite nunca se ha creado, el aviso solo sale el mismo día 1; al día siguiente salta al mes siguiente.
- Pide diseñar tres piezas: la plantilla del oficio (con el mes o los meses), el listado de contacto hecho por la app a partir de la lista de Séneca (pegada o en PDF) y el arreglo del aviso.

## Lo que he mirado (4-dic-2026)

- **El oficio de septiembre** (Drive, `261007 26SM0692 OFICIO Sep.pdf`): cabecera con código del centro, fecha y destinatario (Ayuntamiento de Alhaurín el Grande, Servicios Sociales Municipales, su dirección y su correo); «Asunto: Alumnado absentista»; un solo párrafo: «Por la presente le remito listado alumnado absentista correspondiente al mes de SEPTIEMBRE de 2026.» y «Un saludo». **Lo firma el director.** Son 4 páginas en un solo PDF: la 1 es el oficio y las otras 3 llevan solo el sello de la firma y del registro (26SM0692), es decir, el listado y el informe iban pegados al oficio y se firmaron y registraron juntos.
- **El historial de ese asunto**: Generar Oficio, Enviar a firma Dirección, Revisar y escanear protocolos, Registrar en Séneca, Enviar por correo del centro, Archivar. No lleva la marca de asunto recurrente: se creó a mano el 7-oct.
- **La guía del tipo** (`docs/notas-diseno/694.md`, `694-tanda-1.md`, `docs/787-DATOS.json`): el plan de la fila 787 la deja en dos tareas, «Revisar y escanear los protocolos» y «Oficio a Servicios Sociales con la relación de alumnado absentista» (papel OFICIO). El recorrido de OFICIO que se aprobó el 27-nov: lo hacemos, **Secretaría con visto bueno de Dirección**, registro de salida, correo a otro centro u organismo.
- **Plantillas**: ninguna es de este tipo. `plantillas/oficio-remision.md` es otro formato (CORRESPONDENCIA, «Adjunto le remito la documentación siguiente…»). `plantillas/correo-absentismo.md` es la citación a la familia del tipo ABSENTISMO: no sirve.
- **Lo que ya existe y se reutiliza**: «Pegar una lista» (`js/lista-pegada.js`, filas 296 y 722), que reconoce al alumnado por Nº escolar, DNI o nombre y dice quién no encuentra; los campos de tutores del Centro de datos (`{tutor1}`, `{tutor1telefono}`, `{tutor2}`, `{tutor2telefono}`, `{grupo}`, en `js/campos-lista.js`); el hueco de tabla de Word `{{TABLA …}}` (`js/tablas-datos.js`, `Docx.ponerTabla`, filas 110 y 806); el lector de PDF por posiciones que ya usa la función tutorial.
- **Lo que no existe**: leer el informe de absentismo de Séneca; la plantilla del oficio; los meses del periodo como dato.
- **No he podido ver**: el informe de Séneca (solo está escaneado); cómo se llaman las columnas de teléfono en el `RegAlum.csv` real (la app llama «Teléfono Primer tutor» y «Teléfono Segundo tutor» a lo que Francisco llama Teléfono 1 y 2); si «Pegar una lista» en un asunto que no es de grupo guarda también las columnas de la lista (fila 722 lo describe para asuntos de grupo).

## Propuesta de Claude (sin aprobar)

### 1. Cómo queda cada mes

- Desde el día en que toca, Inicio dice «1 asunto que se repite toca crearlo» y lo mantiene hasta que se crea (apartado 6).
- Al crearlo, el asunto trae los meses que recoge ya puestos (apartado 2) y cuatro tareas:
  1. **Pedir a Jefatura el informe de absentismo de Séneca.** Nace «Esperando a Jefatura». Papel: INFORME ABSENTISMO (nos llega, no se registra).
  2. **Señalar al alumnado del informe.** «+ Añadir personas ▸ Pegar una lista»: la app reconoce a cada alumno y dice a quién no encuentra.
  3. **Revisar y escanear los protocolos** (la que ya está en el plan de la fila 787).
  4. **Oficio con el listado de contacto.** Papel OFICIO. «Generar documento» saca un solo Word con el oficio y, detrás, el listado. Después firma, registro y envío por correo, como cualquier papel.
- La guía del tipo la cambia Claude con Chrome en la app, no Francisco (`LECCIONES.md`, 2-dic-2026).

### 2. Los meses

- El asunto lleva dos datos, «Primer mes» y «Último mes», que la app propone y se pueden cambiar.
- Propuesta: desde el mes siguiente al último que cubrió el asunto anterior de este tipo, hasta el mes anterior al de hoy. Sin asunto anterior con meses, solo el mes anterior.
- Ejemplo: el 4-dic, con septiembre como último cubierto, propone octubre a noviembre. Así un mes que se pasa no se pierde.
- La app compone la frase del oficio: «al mes de SEPTIEMBRE de 2026», «a los meses de OCTUBRE y NOVIEMBRE de 2026», «a los meses de OCTUBRE a DICIEMBRE de 2026», «a los meses de NOVIEMBRE de 2026 a ENERO de 2027».

### 3. El oficio

- Plantilla nueva de Word, «Oficio de remisión de alumnado absentista», del tipo ALUMNADO ABSENTISTA, tipo de documento OFICIO.
- Texto como el de septiembre: membrete del centro, destinatario con la dirección y el correo de la ficha de la Administración, fecha, código del centro, «Asunto: Alumnado absentista», «Por la presente le remito listado alumnado absentista correspondiente {meses}.» y «Un saludo». Sin «N/Ref.».
- Firma: **Secretaría con el visto bueno de Dirección** (decidido), la del recorrido del tipo OFICIO. La plantilla lleva firmante Secretaría y visto bueno Dirección.
- Detrás, en hoja aparte, el listado del apartado 4. Es un solo Word: se firma y se registra una vez, como en septiembre.

### 4. El listado de contacto

- Tabla de Word, una fila por alumno del asunto, ordenada por unidad y después por apellidos.
- Columnas: Alumno/a · Unidad · Tutor/a 1 · Teléfono · Tutor/a 2 · Teléfono. Los datos salen del Centro de datos (`RegAlum`), nunca se escriben a mano.
- Título: «Listado de contacto del alumnado absentista · {meses}», con el nombre del centro, en el encabezado de cada hoja. Si no cabe en una hoja, sigue en la siguiente con la fila de títulos repetida.
- Qué pasa si falta algo: el segundo tutor vacío es normal y no avisa. Un alumno sin teléfono de ninguno de los dos tutores sale con la celda vacía y el aviso ámbar de siempre antes de generar dice «A N alumnos les falta el teléfono», sin impedir seguir. Nada de «[falta: …]» dentro de una tabla que se firma y se envía fuera.
- El alumnado del informe que ya no está en el centro sale en «No encontradas» al pegar la lista y no entra en el listado.

### 5. Leer la lista de Séneca

- **Ahora (parte B):** vale lo que ya sabe «Pegar una lista»: texto pegado desde una hoja, CSV o Excel, con una columna que reconozca al alumno (Nº escolar, DNI o nombre entero). Si Jefatura puede dar el informe en hoja de cálculo, esto basta.
- **Cuando haya el original (parte C):** si solo hay PDF con texto, un lector por posiciones como el de la función tutorial. Sus columnas no se pueden diseñar sin ver el PDF. Un PDF escaneado no se puede leer (aviso de siempre).
- Las demás columnas del informe (faltas, etc.) no salen en el listado: el informe de Séneca va entero aparte.

### 6. El aviso de los asuntos que se repiten (pequeña, primero)

Qué pasa hoy (leído en `js/recurrentes.js`, `proximaSinPausa`): si el asunto que se repite nunca se ha creado, la próxima fecha se calcula desde hoy. El día 1 sale `f == hoy` y avisa. El día 2, `f < hoy`, así que salta al día 1 del mes siguiente y el aviso desaparece. Si ya se creó alguna vez, la fecha sale de la última y se queda en el pasado hasta que se crea: ahí funciona bien.

Qué cambia: la primera fecha se cuenta desde el día en que se apuntó el asunto que se repite, no desde hoy. Desde esa fecha el aviso se queda hasta que se crea, igual que ya pasa con los demás.

- Se apuntó el 4-dic, mensual, día 1: toca desde el 1-ene y sigue tocando el 2, el 3, hasta que se crea.
- Se apuntó el 1-dic, mensual, día 1: toca desde ese mismo día.
- Qué notará: algún asunto apuntado antes que nunca se creó y cuya fecha ya pasó saldrá ahora en el aviso. Es lo correcto (se había perdido) y no se crea nada sin pulsar «Crear».
- En la lista de «Se repite», un asunto nunca creado cuya fecha ya pasó dice «toca desde el <fecha>» en vez de una fecha futura.
- Después del arreglo se apunta el asunto que se repite de ALUMNADO ABSENTISTA · Servicios Sociales Municipales (cada mes, día 1).

## Qué desaparece

Hacer a mano el oficio y el listado fuera de la app, y escribir a mano los meses. Nada más de lo que hay hoy cambia.

## Qué NO se hace

- Crear ningún asunto sin que se pulse «Crear».
- Leer el informe escaneado.
- Unir el informe de Séneca al PDF del oficio (va aparte).
- Guardar nombres reales de alumnado en el repositorio, en las pruebas ni en la demostración.
- Tocar el recorrido del tipo OFICIO para los demás oficios.

## Orden y filas

- **A (pequeña, sin pantalla de prueba ni segundo revisor):** apartado 6, el aviso. Va primero.
- **B (grande):** apartados 1 a 4 y la parte «ahora» del 5: plantilla del oficio con listado, meses, guía del tipo y «Pegar una lista».
- **C (cuando haya el informe original):** el lector del PDF de Séneca.
- **D (idea aparte):** unir el informe de Séneca al PDF del oficio.
- El de octubre-noviembre ya está hecho a mano: esto se estrena en enero, con diciembre.

## Notas técnicas de Claude

- **A**: en `proximaSinPausa`, la rama «Nunca se ha creado» pasa a contar desde `r.desde` (fecha ISO). `alta()` la pone con `U.hoyIso()`. Sin `desde` (los ya apuntados): la fecha que lleva el `id` (`'r' + Date.now()`), y si no es un número, hoy. Mensual y trimestral: `f = conDia(desde.año, desde.mes, dia)`; si `f < desde`, sumar `saltoEnMeses`. Anual: `conDia(desde.año, mes - 1, dia)`; si `f < desde`, un año más. El mismo día del alta cuenta (como hoy). La función ya no mira `new Date()`. `proxima` (fila 422, `noAntesDe`) no cambia. Buscar si algo más da de alta recurrentes y ponerle `desde`.
- **A, prueba**: sección nueva en `pruebas/recurrentes.mjs` con `_proxima` sola, sin depender de la fecha de hoy: mensual día 1 desde 2026-12-04 → 2027-01-01; desde 2026-12-01 → 2026-12-01; trimestral día 15 desde 2026-12-20 → 2027-03-15; anual mes 3 día 10 desde 2026-12-04 → 2027-03-10; sin `desde` y con `id` de esa fecha → igual; nunca creado con `desde` de hace 40 días → está en `_pendientes()`.
- **Pieza común (fila 872, 4-dic-2026):** el listado del alumnado va con el hueco de tabla de las personas del asunto de la fila 872.
- **B**: la plantilla va en `plantillas/` con su `.md` (firmante Secretaría, visto bueno Dirección), su `.docx` (`scripts/hacer-plantillas.mjs`) y su entrada en `plantillas/indice.json`. El listado es un hueco `{{TABLA …}}` sobre los relacionados del asunto (la fila 806 lo hace para asuntos de grupo: mirar si se amplía a un asunto normal con relacionados). Los meses: un dato calculado a partir de «Primer mes» y «Último mes»; si el catálogo de calculados no sabe componer esa frase, un hueco propio. «Primer mes» y «Último mes» se rellenan al crear el asunto desde un recurrente (`crearUno`), que hoy no pone datos. El último mes cubierto se lee de los asuntos archivados con `Base.leer`, no abriendo carpetas.
- Piezas nuevas por debajo de 400 líneas, en su `js/cargar-piezas-N.js`. Respetar `SoloConsulta.activo()`. Línea en `js/novedades.js`. Textos con las palabras de `docs/VOCABULARIO.md`. Demostración: un asunto con cuatro alumnos inventados, uno sin teléfono y uno que no está en el centro; caso en `docs/CASOS-DE-PRUEBA.md`.

## Cómo lo comprueba el segundo revisor

**A**
- Un asunto que se repite, mensual, día 1, nunca creado y apuntado hace 40 días sale en el aviso de Inicio.
- Sigue saliendo mientras no se cree, aunque no sea el día 1.
- Tras «Crear», deja de salir y su siguiente fecha es la del periodo que viene.
- Uno apuntado hoy con el día de mañana no sale hoy.
- Los que ya se habían creado se comportan como antes.

**B**
- En la demostración, el asunto nuevo trae los meses puestos y las cuatro tareas.
- «Pegar una lista» con cuatro alumnos inventados reconoce a tres y dice que uno no está.
- «Generar documento» saca un Word con el oficio y, en hoja aparte, la tabla con tres filas, por unidad y apellidos.
- El oficio pide la firma de Secretaría con el visto bueno de Dirección y no lleva «N/Ref.».
- El alumno sin teléfono de ningún tutor sale con la celda vacía y el aviso ámbar lo cuenta; sin segundo tutor no avisa.
- La frase del oficio sale bien con un mes, con dos, con tres y cruzando de año.
- Una tabla larga sigue en la hoja siguiente con los títulos repetidos.

## Qué mirar al terminar

- (Claude, con Chrome, en la dirección de prueba) crear el asunto, pegar una lista inventada, generar el Word y abrirlo.
- (Francisco, en enero) con el informe real de diciembre: pegar la lista, mirar que casi todo el alumnado sale reconocido y que los teléfonos y los tutores son los de su listado de noviembre.

## Decisiones pendientes

Ninguna. Falta que Francisco apruebe el orden A, B, C y D para pasar las filas a PENDIENTE (`METODO.md` 4, paso 5).

## El informe de Séneca, visto el 22-dic-2026 (partes C y D)

Francisco adjuntó en el chat el informe original. **No se guarda aquí: el repositorio es público y lleva nombres de alumnado.** Quien diseñe o programe trabaja con uno inventado que tenga esta forma.

- «Relación del Alumnado Absentista» (`AlumAbs.jrxml`), PDF de Séneca **con texto** (no escaneado), A4 apaisado (página girada 90°), Helvetica. El de muestra: 4 páginas, 18 alumnos, generado el 4-dic-2026.
- Cada página repite cabecera (centro, título, año académico). En el margen, en vertical, la referencia, el código del centro y la fecha de generación: el lector no debe mezclarlos con la tabla.
- Va por unidades: «Curso: 1º de E.S.O.», «Unidad: 1º ESO A» y una tabla, con sus títulos repetidos en cada unidad.
- Columnas: Alumno/a; de septiembre a junio, dos por mes («Días» y «Nº Mod Hor.»); y Total, con las mismas dos.
- **No trae Nº de identificación escolar ni DNI:** solo «Apellidos, Nombre» y la unidad. Hay que reconocer por nombre y usar la unidad para confirmar o desempatar.
- Quien tiene un solo apellido sale con un espacio antes de la coma («Apellido , Nombre»).
- Las celdas vacías no dejan texto: el mes de cada cifra solo se sabe por su posición horizontal. Vacío y «0» son cosas distintas (hay meses con 0 días y decenas de módulos).
- **Es acumulado del curso, no de un mes:** en el de muestra, los 18 tienen datos en octubre, 7 en septiembre y solo 5 en noviembre.

Por decidir con Francisco al diseñar: si al listado de contacto van todos los del informe o solo los que tienen datos en los meses del oficio.

Sin comprobar: si un nombre muy largo parte en dos renglones, y si una unidad con muchos alumnos sigue en la página siguiente (en la muestra no pasa).

## Tema 919: lo hablado el 22-dic-2026

**Elegido por Francisco («1», 10:31):** los protocolos se guardan **en el asunto mensual, cada uno con su alumno**; no se abre un asunto por protocolo. La alternativa era un asunto propio por alumno.

**Propuesto por Claude en el mismo mensaje, sin objeciones suyas; falta su aprobación del conjunto:**
- Al guardar el INFORME ABSENTISMO se abre una tabla con alumno, unidad y faltas de los meses del oficio. Salen marcados los reconocidos con faltas en esos meses; los demás, sin marcar; los dudosos, en amarillo. Un botón los añade al asunto. «Pegar una lista» se queda por si el informe no se puede leer.
- Oficio, listado e informe, un solo PDF, unido antes de la firma: se firma y se registra una vez. Si hay protocolos, el oficio dice cuántos se adjuntan.
- El correo se abre con el oficio registrado y los protocolos adjuntos; «Enviar» lo pulsa la persona.

**Añadido al repasarlo (se le cuenta a la vez que se le pide la aprobación):**
- Un alumno con protocolo que no está en el informe entra también en el listado de contacto (el listado sale de los relacionados ALUMNADO).
- Protocolo guardado después de generar el oficio: aviso de que la cuenta del oficio ya no cuadra y hay que volver a generarlo.
- Sin informe guardado al generar: se avisa y se puede seguir, con el oficio y el listado solos.
- Los protocolos no se firman ni se registran: van como adjuntos aparte.
- Más de 20 MB: `CorreoAdjuntos.MAXIMO_BYTES` ya lo impide; se avisa al guardar los protocolos y se ofrece `PdfComprimir`.

**Partes previstas:** (1) leer el informe y añadir al alumnado; (2) guardar cada protocolo con su alumno; (3) unir el informe al oficio y preparar el correo.

**Piezas que ya existen:** `TablasDatosLeer` (lector por posiciones), `ListaPegada.reconocer`, `AbsentismoMeses`, `PdfHerramientas.unir`, `CorreoAdjuntos` (`extra.adjuntosMarcados`), `PaqueteDeTipo`.

**Aprobado por Francisco el 22-dic-2026 («1»), sin pantalla de prueba.** Diseñado en las filas 1046 a 1048 (`docs/1046-…`, `docs/1047-…`, `docs/1048-…`): si algo choca con esta nota, mandan ellas. La nota se queda porque es también la instrucción de la fila 864.
