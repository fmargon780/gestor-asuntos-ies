# Reglas de negocio · Plantillas y campos

Cubre: plantillas de Word, textos condicionales, la lista de campos, la persona del asunto, el Word
dentro de la app, masculino o femenino y cambiar datos del asunto. Índice: `docs/REGLAS-NEGOCIO.md`.
Lo sustituido: `HISTORIA.md`.

## Plantillas

- Las variantes de un documento se resuelven con **textos condicionales** (párrafos que salen o no según un campo de lista del asunto), no con campos cuyas opciones son frases enteras. Valen para Word y para correo (4-nov-2026, fila 510).
- Con el campo vacío salen **todos** los textos condicionales que dependen de él, en amarillo, para que nadie firme sin elegir (4-nov-2026, fila 510).
- Nombres en toda la app: **campo variable** (antes «hueco»), **texto condicional** y **campo del asunto**. Los botones van en un recuadro **«Insertar»** con «Campo variable» y «Texto condicional» (4-nov-2026, fila 510).
- **Las plantillas de Word se pueden descargar** desde Herramientas → Plantillas («⋮» › «Descargar el Word»), para cambiarles el formato en Word y devolverlas con «Sustituir el fichero…». Las plantillas de correo no se descargan (25-nov-2026, idea 748).
- **Un documento hecho por el centro es una plantilla, no un impreso:** «Impresos» queda solo para los de la Junta con casillas; no hay lista de impresos «del centro» (29-nov-2026, tema 395).
- **Una plantilla de documento puede ser un PDF que se entrega tal cual**, también escaneado, mientras no haya Word; al llegar el Word se sustituye el fichero y la plantilla es la misma. **Imprimirlo solo deja una línea en el registro del asunto, sin copia; enviarlo por correo guarda una copia de lo enviado.** Desde una tarea, imprimir o enviar la marca hecha. No se ofrece para generar uno por persona en un grupo (Francisco, 21-dic-2026: «yo quiero poder disponer de los pdf que ya tenemos (muchos escaneados), para poder imprimir o enviar por correo»; a la anotación sin copia y a la propuesta: «1»; fila 1042).
- **Al convertir en plantilla un PDF sin su Word, sus tablas y recuadros pasan al Word** a partir de las líneas dibujadas en el PDF; lo que parece tabla sin líneas sale como renglones, con aviso (29-nov-2026, tema 395, fila 812).
- **La ventana de una plantilla, de documento o de correo, no se cierra hasta que se ha guardado:** si falta un dato o falla el guardado, sigue abierta con lo escrito y dice qué falta (22-dic-2026, tema 1045).

## El Word en la app

- **Lo que enseña la app de un Word, y el PDF que guarda, tienen las mismas páginas que el Word:** un salto de sección continuo no parte la hoja, el texto se parte en hojas según lo que cabe, con encabezado, pie y «Página X de Y» en cada una, y los tabuladores con sus puntos. Algún corte puede caer una o dos líneas antes o después que en Word (30-nov-2026, filas 817 y 818).
- Los campos que Word calcula solo, como la fecha, enseñan lo que guardó el Word: no se arreglan (30-nov-2026, fila 818).

## La lista de campos

- Hay **una sola lista de campos** para todo, que se usa allá donde haga falta (5-nov-2026, tema 518).
- De cada campo se ve **su tabla y su columna de origen** (5-nov-2026, tema 518).
- **El grupo dice de qué trata el dato; el origen, cómo llega.** No hay grupos de calculados ni de manuales (5-nov-2026, tema 518).
- **Cuándo se pide un dato no se decide en el campo:** se decide en el momento y el lugar donde hace falta, desde el asunto, para este asunto o para los siguientes (5-nov-2026, tema 518).
- Cada dato tiene un valor por asunto; lo escrito al generar se guarda en el asunto (5-nov-2026, tema 518). En un asunto de grupo, además, un valor por persona (20-nov-2026, fila 722).
- **El campo Grupo sale de la unidad del alumno** si el asunto no trae grupo propio; de baja, su última unidad (5-nov-2026, idea 525).
- **Una sola ventana para elegir o crear un campo**, desde la plantilla, el tipo y el asunto; crear un campo a partir de otros queda solo en Ajustes › El centro › Campos. No hay lista de campos del tipo («De la ficha», «Míos», «Calculados»), ni lista de copiar y pegar entre llaves, ni «Esto se pregunta cada vez», ni «Pedirlo antes» (3-dic-2026, tema 822).
- **En el Word, un campo se pone pulsando en el sitio**, también en una línea vacía, o señalando un texto para sustituirlo (3-dic-2026, tema 822).
- **El tipo y el asunto ven solos los datos de sus plantillas.** El tipo los enseña con «Pedir al crear el asunto» y deja añadir a mano los que no salen en ninguna plantilla; el asunto enseña en amarillo los que faltan, para escribirlos ahí mismo. No hay casilla «Obligatorio»: lo pedido al crear se puede dejar vacío (3-dic-2026, tema 822).
- **Para no repetir campos:** los grupos son De este tipo, Persona, Tutores, Asunto, Documento, Fechas, Centro, Firmantes y Del trámite (por materias, que se crean solo en Ajustes); cada campo lleva «Qué es» (obligatorio al crearlo, y el buscador busca en él); antes de crear, la app enseña «¿Es alguno de estos?» y no admite un nombre de una sola palabra genérica (3-dic-2026, tema 822).
- **Una cuenta bancaria se comprueba donde se escribe:** clase de dato «Cuenta bancaria (IBAN)»; si no cuadran sus dígitos de control, avisa y no se guarda (21-dic-2026, tema 1029).
- **Un campo creado por el centro se cambia sin borrarlo**, en Ajustes › El centro › Campos: nombre, «Qué es», grupo, materia, clase y opciones (o cómo se calcula). Al cambiar el nombre, la app lo cambia en todas las plantillas, textos condicionales y «Solo si» que lo usan; los valores de los asuntos se conservan y los documentos hechos no se tocan. Una opción de lista elegida en algún asunto no se quita; un valor que no encaja en la clase nueva se queda como está, en amarillo (4-dic-2026, tema 850).
- **Los repetidos se unen con «Unir con otro campo…»:** plantillas, valores y tipos pasan al que se queda; si un asunto tenía los dos, se queda el valor del que sigue y el otro queda en su registro. Con clases distintas manda la del que se queda; en listas, se suman las opciones que faltan. Los campos que trae la app no se cambian ni se unen: solo su «Qué es», grupo y materia (4-dic-2026, tema 850).
- **Los campos que ya hay se ponen en orden con una lista que prepara Claude y aprueba Francisco**, aplicada con un botón de un solo uso en Herramientas que enseña antes lo que cambia (4-dic-2026, tema 850, fila 860).
- **El horario de atención al público y el horario lectivo son datos del centro:** se escriben una vez en la configuración del centro del Centro de datos y salen solos en los documentos y correos que los piden; si están vacíos, la app pregunta al generar (29-nov-2026, tema 797).

## La persona del asunto

- **Una plantilla puede preguntar «¿Quién?» entre las personas que ya están en el asunto** (tercero, quien lo pide, terceros relacionados y, si el tercero es alumno, sus tutores), sin reglas de edad, de padre o madre ni de tutor. Se corrige con «Cambiar» (25-nov-2026, tema 745).
- **La persona elegida sirve también por partes:** una plantilla que solo lleva `(nombre)`, `(DNI)`, `(teléfono)`, `(correo)` o `(en calidad de)` pregunta «¿Quién?» igual (26-nov-2026, tema 765).
- **«En calidad de» lo pone la app y se puede cambiar:** un tutor es «padre» o «madre» según su sexo en Séneca (puede no serlo: por eso es un valor por defecto); quien lo pide, su relación; el resto, su clase. Se cambia en «Campos de este asunto» (26-nov-2026, tema 765).

## Masculino o femenino y cambiar datos

- **En todas las plantillas, la palabra de delante de una forma doble cambia con ella** («el alumno/a» → «la alumna»), y «derivarlo/la» se resuelve igual. Sin saber el sexo, queda como está escrito (3-dic-2026, tema 823).
- **Con una alumna, «nuestro», «vuestro» y «aquellos» delante de una forma doble pasan a femenino** («nuestra hija»), en todas las plantillas; con un alumno o sin saber el sexo, el texto queda como está (4-dic-2026, idea 846).
- **Un dato de fecha, número, importe o texto ya escrito en un asunto abierto se puede cambiar** desde «Campos de este asunto», en todos los tipos; el cambio queda en el registro del asunto. Si un documento hecho con ese dato aún no está registrado ni firmado, se ofrece volver a generarlo; si ya salió, solo se avisa. Los datos de la ficha de la persona no se cambian aquí (tema 503) (3-dic-2026, tema 823, fila 837).
