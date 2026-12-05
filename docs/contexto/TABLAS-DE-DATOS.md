# Tablas de datos y los huecos que traen datos de ellas

Documento hijo de `docs/CONTEXTO.md` (fila 110, 24-sep-2026, `docs/TABLAS-DE-DATOS.md`). Aparte de
`docs/contexto/DOCUMENTOS-PDF.md`, que ya llegaba a 40 KB. Actualízalo al tocar las tablas de
datos, sus huecos o la plantilla «Certificado de función tutorial».

## Las tablas

Las lee `js/tablas-datos.js` (`TablasDatos`, con caché: `cargar(forzar)`, `olvidar()`) de la carpeta
de datos (`App.E.datos`, `_GESTOR/datos`), y se unen a la persona por los dígitos de su documento
(`clave`, lo mismo que `Datos.clavePersona`, ahora exportada); si solo se tienen los 4 últimos
caracteres, por esos 4 y el nombre.

- **TUTORIAS** (fila 376, `docs/TUTOR-DESDE-EL-CENTRO-DE-DATOS.md`): salen **solo** de las fichas que deja
  el Centro de datos (`hecho/tutorias/<curso>/curso.json`), copiadas a `_GESTOR/datos/TUTORIAS-HECHO <curso>.json`
  por `js/centro-de-datos-tutorias.js` (`CentroDeDatosTutorias`, como el personal de la fila 327: huella SHA-256,
  apunte `hecho-tutorias|<curso>`, **todos los cursos** del índice, `acuerdoHecho` mayor que 1 = aviso ámbar y
  nada). `js/tablas-datos-tutorias.js` (`TablasDatosTutorias`) las lee todas y las deja en la misma forma de
  siempre: `{ curso: '2025/2026', grupo, nombre, dni, desde, hasta, clave }` (cada línea de `tutores` de cada
  grupo y cada una de `funcionesSinGrupo`, con el grupo «Pedagogía Terapéutica, Audición y Lenguaje o
  Diversificación»; una línea sin documento o sin `desde`/`hasta` no da fila, como no la daba el PDF; sin
  duplicados exactos). **El Gestor ya no lee el PDF** de la función tutorial: `CentroDeDatos.elegir` no toma el
  listado `tutorias` y `TablasDatos.cargar` no abre ningún PDF. Un PDF suelto en `_GESTOR/datos` de un curso que
  el Centro de datos no trae sale en ámbar («El curso X está en un PDF suelto, pero no en el Centro de datos.
  Súbelo al Centro de datos.»); si su curso sí está, se ignora sin aviso. `TablasDatosLeer.tutoriasDePdf` /
  `tutoriasDeTrozos` se quedan solo como el lector de referencia de las pruebas (`pruebas/tutor-desde-el-centro-de-datos.mjs`
  compara PDF y fichas con los mismos datos de dos cursos). «Tablas de datos» ya no tiene subida de tutorías: dice
  «Las tutorías se suben al Centro de datos.». Los textos antiguos de este apartado sobre la lectura por
  posiciones del PDF (trozos, columnas, «Ref.Doc.») siguen siendo ciertos para `tutoriasDeTrozos`.
- **CONSEJO ESCOLAR** (fila 238, `docs/CERTIFICADO-CONSEJO-ESCOLAR.md`, `js/tablas-datos-consejo.js`,
  `TablasDatosConsejo`): los CSV de Séneca `RegMieConEsc <año>-<año>.csv` (con o sin prefijo de
  números y guiones bajos), de la carpeta de datos o de `datos/Tablas/`, unidos en una tabla, una fila
  por nombramiento: `{ apellidos, nombre, sector, cargo, desde, hasta, periodos, nato, reciente,
  claveNombre, orden }`. Columnas por su título (Sector, Miembro/s, «Nombramiento», «Cese»; el HTML
  pegado se quita). Cargo = el del paréntesis del sector o, si no, el del miembro (en frase); nombres
  en mayúsculas a tipo título. Mismo nombramiento en dos ficheros = una fila; el cese, el del fichero
  más reciente que lo traiga; los natos (sin fecha), una fila por persona y cargo con sus periodos.
  Se une a la persona **por el nombre** (`claveNombre`: sin tildes, comas ni orden, «Mª» = «María»).
  Avisos ámbar (en `errores`, fichero «Consejo Escolar»): fecha posterior al periodo del fichero,
  mismo contenido en dos periodos, ceses distintos según el fichero. En Herramientas → «Tablas de
  datos», «Añadir ficheros del Consejo Escolar» los copia a `datos/Tablas/` con nombre limpio
  (pregunta antes de sustituir; uno sin las columnas, aviso ámbar y no se copia).
  `{{TABLA CONSEJO ESCOLAR}}`: Sector · Cargo · Nombramiento · Cese; sin cese en el Consejo más
  reciente, «Hasta la actualidad»; en uno antiguo, `[falta: Cese]` en amarillo y en «faltan»; nato,
  «Cursos …» y sin cese; persona sin filas, `[falta: Consejo Escolar]`. Tipo **CERTIFICADO MIEMBRO
  CONSEJO ESCOLAR** (corto `CertConsEsc`, PERSONAL) con el campo propio «DNI para el certificado»,
  que `{{DNI}}` usa si el tercero no trae documento; plantilla
  `plantillas/certificado-miembro-consejo-escolar.md`.
- **Profesorado**: no se lee otra vez, sale de `Datos` (los `RelPerCen`, `cargarPersonal`).
- **Cualquier CSV o Excel de `datos/Tablas/`**: una tabla por fichero (su nombre, en mayúsculas y sin
  extensión: `Departamentos.csv` → `DEPARTAMENTOS`), con su cabecera tal cual. La columna del DNI se
  reconoce por su nombre (`DNI`, `D.N.I.`, `DNI/Pasaporte`, `Documento`, `NIF`). El CSV, con
  `Carpetas.leerTexto` (Latin-1 si no es UTF-8) y `Datos.aTabla`; el `.xlsx`, con el lector de ZIP de
  `js/docx.js` (`Docx.interno`): la primera hoja y sus `sharedStrings`, sin librería nueva.
- **ALUMNADO BD** (filas 142 y 144, `js/alumnado-bd-ver.js`, `AlumnadoBDVer.comoTabla`): la copia de
  la base de datos de alumnado (`datos/ALUMNADO-BD.json`), una fila por alumno y una columna por dato
  (su `etiqueta`); y una tabla «ALUMNADO BD <etiqueta>» por cada dato de tipo `tabla`. Sus filas llevan
  `idEscolar` y se unen a la persona por su Nº escolar, no por DNI
  (`{{DATO ALUMNADO BD: Centro de procedencia}}`, `{{TABLA ALUMNADO BD Materias matriculadas}}`).

`TablasDatos.lista()` → tablas encontradas (fichero, cursos, filas) y ficheros que no se han podido
leer, con el motivo. `TablasDatos.filasDe(tabla, persona)`, ordenadas por curso y fecha.

## Los huecos (`js/plantillas.js`, catálogo `HUECOS`)

- `{{ESPECIALIDAD}}`: el `puesto` de la persona en los RelPerCen (del curso más reciente), tal cual.
- `{{ESPECIALIDAD FIRMANTE}}` y `{{ESPECIALIDAD VISTO BUENO}}` (fila 123): el `puesto` de quien
  ocupa ese cargo en la fecha del documento (`valores.firmante` / `valores['visto bueno']`),
  buscado en el personal por su documento si se sabe y, si no, por el nombre sin tildes, comas ni
  orden (`TablasDatos.especialidadPorNombre`). Sin dato, `[falta: …]` como `{{ESPECIALIDAD}}`.
- `{{TABLA TUTORIAS}}`: tabla de Word con **Cargo · Curso · Toma de posesión · Cese** (fila 123,
  como el certificado del centro), una fila por periodo, cabecera en negrita y bordes finos, a
  9.000 dxa. Cargo = «Tutoría » + grupo, o «Tutoría de Pedagogía Terapéutica, …» en el bloque de
  atención a la diversidad (`TablasDatos.cargoDe`); curso con guion («2025-2026»). En
  `{{TABLA TUTORIAS: …}}` valen los nombres nuevos y los viejos (Curso escolar, Grupo, Desde,
  Hasta). La tablita de la ficha del tercero usa las mismas cuatro columnas.
- **«Cursos que pide»** (fila 123): campo propio de texto del tipo DESEMPEÑO FUNCIÓN TUTORIAL. Si
  el asunto lo trae, `{{TABLA TUTORIAS}}` saca solo los periodos de esos cursos (la tablita de la
  ficha, todos). Lo entiende `js/tablas-datos-cursos.js` (`TablasDatosCursos.entender`, pura):
  «2017-2018», «2017/18», «17-18», «2017», listas con coma, punto y coma o «y», y rangos «… a …»
  (o «hasta»). Sin entenderlo, todos y una línea en el aviso ámbar; vacío, todos.
- Generales: `{{DATO <tabla>: <columna>}}` (el de la fila más reciente) y
  `{{TABLA <tabla>: <col1> | <col2> | …}}` (sin columnas, todas).

`js/plantillas-documento.js` (al generar) llama a `TablasDatos.prepararDocumento(buffer, asunto,
valores)` antes de `Docx.rellenar`: lee qué huecos trae el documento (`Docx.textoDelDocumento`, que
junta los trozos en que Word parte un hueco), busca la persona del tercero
(`FichaTercero.datosBasicos`), mete las tablas en su sitio (`Docx.ponerTabla`, en `js/docx-tabla.js`,
gemela de `Docx.ponerImagen`: sustituye el párrafo del hueco por un `<w:tbl>`) y deja lo de texto en
`valores.especialidad` y `valores.datosTablas` (que `resolverUnHueco` lee para `dato …`/`tabla …`).
**Sin dato**, el valor es `⟦falta: Especialidad⟧` y, después de rellenar,
`TablasDatos.resaltarResultado` → `Docx.resaltarFaltas` lo escribe «[falta: Especialidad]» resaltado
en amarillo (partiendo el trozo de Word donde esté), y lo suma a «faltan» (el aviso ámbar de siempre).

`js/docx.js` se partió (pasaba de 400 líneas): el membrete vive en `js/docx-imagen.js`
(`Docx.ponerImagen`) y las tablas en `js/docx-tabla.js`; los dos usan `Docx.interno` (las piezas del
ZIP). Las pruebas con jsdom que cargan `docx.js` cargan también los dos.

## Lo que se ve (`js/tablas-datos-pantalla.js`)

- Ajustes → Mantenimiento, bloque «Tablas de datos» (solo lectura): cada tabla, sus ficheros, cursos y
  filas; el profesorado (los RelPerCen); los ficheros que no se han podido leer, en ámbar; «Volver a
  leer».
- Ficha del tercero, dentro de «Datos y contacto»: plegable «Datos de las tablas» con una tablita por
  cada tabla en la que salga la persona. Sin ninguna, no se pinta.

## La plantilla «Certificado de función tutorial»

`plantillas/certificado-funcion-tutorial.md` (+ `.docx` con `node scripts/hacer-plantillas.mjs`, que
también actualiza `plantillas/indice.json`). Desde la fila 123
(`docs/CERTIFICADO-TUTORIA-DEL-CENTRO.md`), con el modelo del centro: PERSONAL, tipo **DESEMPEÑO
FUNCIÓN TUTORIAL**, tipo de documento CERTIFICADO, texto `tutorias`, firma **Secretaría** y V.º B.º
de **Dirección**. Encabezado de quien firma con su especialidad, «C E R T I F I C A:» en negrita,
«Que D./Dña. … con DNI …» (`{{DNI}}` trae ya el documento entero del personal, `dniDe` en
`js/plantillas.js`), la tabla, la fórmula con el V.º B.º («del/de la:vistobueno Director/a:vistobueno»)
y las firmas en dos columnas (tabla sin bordes; los tratamientos en mayúsculas con `<w:caps/>`).
Para eso `scripts/hacer-plantillas.mjs` entiende ahora `**negrita**`, `^^mayúsculas^^` y un bloque
`| izquierda | derecha |`. La plantilla casa con el tipo del asunto sin tildes ni mayúsculas
(`Plantillas.documentosDeTipo`). El tipo y su campo están en `datos-biblioteca/biblioteca-centro.json`
(y en `docs/contenido/BIBLIOTECA-PERSONAL.md`; ojo, volver a generar el JSON con
`herramientas/cargar-biblioteca.mjs` pierde los guiones, que se añadieron aparte): el botón de
Mantenimiento lo empareja con el tipo que ya existe, también escrito sin tilde, y le añade el campo
sin tocar su nombre corto. `{{PROVINCIA}}` es ya un hueco de cualquier plantilla. Se carga con el botón de siempre
(Mantenimiento → Plantillas del centro). `pruebas/plantillas-del-centro.mjs` acepta ya los huecos
`TABLA …`/`DATO …`.

Se comprueba con `pruebas/tablas-datos.mjs` (un PDF dibujado con pdf-lib con la disposición de
Séneca, la tabla en Word, la especialidad que falta en amarillo, un CSV en Latin-1 y un `.xlsx`).

**Quién es el tutor o tutora de una unidad** (fila 299, `js/tutor-del-grupo.js`): `TutorDelGrupo` lee las filas de TUTORIAS de `TablasDatos` del curso de hoy y del bloque de unidades (no el de Pedagogía Terapéutica), en vigor hoy, para el correo de un hito (`docs/contexto/CORREO-Y-SENECA.md`). Si la tabla no está o la unidad del alumno no casa, el cuadro de Correo lo dice en ámbar.

**De dónde llegan los listados** (fila 312, `docs/BEBER-DEL-CENTRO-DE-DATOS.md`): además de subirlos a mano, el gestor los coge de la carpeta «CENTRO DE DATOS» de Drive si está señalada en Ajustes → Este ordenador (`js/centro-de-datos*.js`). Las tutorías ya no (fila 376: vienen de las partes `hecho/tutorias`, arriba); los del Consejo Escolar pasan por `TablasDatosPantalla.anadirFicherosDelConsejo(ficheros, { sustituir, silencioso })`; lo tomado se apunta en `_GESTOR/centro-de-datos.json` y bajo «Tablas de datos» sale «Datos del Centro de datos, del …».

## La tabla ACTIVIDADES EXTRAESCOLARES (10-oct-2026, fila 311)

No sale de ningún fichero de `datos/`: `js/actividades-tabla.js` (`comoTabla`) la monta con el registro de actividades en cada `TablasDatos.cargar` (se vuelve
a leer aunque haya caché). Una fila por profesor y actividad que cuenta (`Actividades.cuenta`), unida a la persona por el DNI (los dígitos) o, sin DNI, por
`claveNombre`. Hueco `{{TABLA ACTIVIDADES EXTRAESCOLARES}}` (Fecha · Actividad · Lugar · Participación, y Horas si alguna fila las tiene; se pueden elegir
columnas) filtrado por los campos del asunto «Actividades desde» / «Actividades hasta»; `{{ACTIVIDADES PERIODO}}` da «, entre el … y el …». Tipo y plantilla
llegan solos con `ActividadesTabla.pasada` (marca `certMarcado` en `actividades.json`); también salen en la biblioteca (`CertActExtra`).

**Tabla de personas (fila 872, `js/tabla-personas.js`):** pieza común de los huecos `{{TABLA <nombre>[ POR UNIDAD]: col | col}}` cuyas filas son personas (`{ unidad, datos }`, columnas comparadas con `TablaPersonas.claveColumna`; las que no son de datos salen vacías). `registrar(nombre, { personas(asunto), columnas, porUnidad })` da su nombre a cada hueco (872: `PERSONAS DEL ASUNTO`; 806 y 864 registran el suyo); `xml` es pura; con corte por unidad, título + tabla por unidad, salto de página y «Sin unidad» al final; cabecera repetida con `w:tblHeader`. `prepararDocumento` la llama antes del hueco genérico.

**Relación del grupo para firmar (fila 806, `js/relacion-grupo.js`):** registra `PERSONAS DEL GRUPO` (por unidad; columnas de fábrica «Apellidos y nombre | Nº escolar | Unidad»; sus personas son `TablaPersonas.personasDeRelacionados` y, si el asunto no es de grupo, `personas` devuelve `null`: `prepararDocumento` deja «[falta: Personas del grupo]» en amarillo —`falta` del `registrar`—). Una plantilla con el hueco, en un asunto de grupo, se hace una sola vez: `RelacionGrupo.sinLasDelGrupo` la quita de «Generar para todos ▾» (`js/personas-del-grupo.js`) y `alPintarMesa` quita su «… para cada relacionado (N)» (`js/generar-para-relacionados.js`); `esDelGrupo` mira el texto del Word en `_GESTOR/PLANTILLAS`. En «Campo variable» sale como «Tabla de las personas del grupo» (grupo «Asunto»; `MAPA` de `js/campos-lista.js`; escribe sus tres columnas). La plantilla de Word «Relación del grupo para firmar» (sin tipo ni categoría, tipo de documento RELACION) la pone la app sola una vez al entrar (marca `relacion-grupo.json`; nunca con solo consulta; en la demostración y en los navegadores automáticos solo con `?relacion=1`); su `.docx` sale de `scripts/plantillas-propias/relacion-del-grupo-para-firmar.md` con `node scripts/hacer-plantillas.mjs` (clave `encabezado:` = el encabezado de la página, líneas separadas por « // »). Prueba: `pruebas/relacion-grupo.mjs`.

**Listado de contacto del alumnado absentista (fila 864, `js/absentismo-listado.js`):** registra `ALUMNADO ABSENTISTA` (sin corte por unidad; columnas «Alumno/a | Unidad | Tutor/a 1 | Teléfono | Tutor/a 2 | Teléfono»; la segunda «Teléfono» lee `datos['Teléfono 2']`: una columna repetida se numera). Las personas salen de los relacionados del asunto (solo ALUMNADO de este curso, buscados en el RegAlum; `Datos.tutoresDe`), por unidad en orden natural y apellidos. Sin teléfono de ningún tutor la celda sale vacía y `U.aviso` ámbar «A N alumnos les falta el teléfono» (sin impedir seguir; sin segundo tutor no avisa); quien no está matriculado no entra y también se cuenta. `registrar` acepta `titulo(asunto)`: una fila de ancho completo sobre las columnas, también en cada hoja (`Docx.tablaXml`, `opciones.titulo`). Las tablas de `TablaPersonas` van con `opciones.literal`: sus párrafos no se vuelven a rellenar al generar (`w:rsidRDefault="00864864"`; así «Alumno/a» no pide el sexo del tercero). Un asunto de este tipo hace una sola vez la plantilla con el hueco (`RelacionGrupo.seHaceUnaVez`). Los meses (`{meses}`): `AbsentismoMeses.poner` desde `Plantillas.valoresDeAsunto`; la plantilla pide también `{{ORGANISMODIRECCION}}` y `{{ORGANISMOCORREO}}` (`Administraciones.valoresDe`; el asunto ha de ser de ADMINISTRACIONES con el organismo como tercero).
