# El nombre y el registro de un documento, el código de verificación, "Por clasificar"

Documento hijo de `docs/CONTEXTO.md` (fila 65, `docs/DOCUMENTOS-QUE-QUEPAN.md`, 19-sep-2026). Actualízalo al tocar el nombre de un documento, su registro, o la bandeja de "Por clasificar". El índice general, las reglas de código comunes y la tabla de ficheros del repositorio están en el propio `docs/CONTEXTO.md`.

---

### Las opciones de cada documento, en su fila (fila 168)

`docs/DOCUMENTOS-EN-UN-SOLO-SITIO.md`, y desde la fila 439 (`docs/DOCUMENTOS-EN-UNA-LINEA.md`) **una sola línea por
documento**. En la ficha del asunto (`js/ficha-documentos.js`, `filaDeDocumento`), cada fila de «Documentos de la
carpeta» lleva, de izquierda a derecha: casilla (con un hito abierto), tipo y nombre (abre el visor; la etiqueta del
hito y «Hito N» detrás), **«Ruta»** pegado al nombre, «Sin registrar» (solo sin registro), los datos en gris
(`.doc-datos`, cortados con «…», enteros en el `title`; el nombre no se corta antes que ellos) y ⋮. El menú ⋮ trae,
en orden: **Copiar el nombre** (`.ficha-documento-copiar`, `U.copiar` sin extensión), **Registrar** (solo sin registro),
**Cambiar el nombre** (`App.verDocumentos(a, { ponerNombre })`, repinta al cerrar), **Asociar a un hito** (fila 282:
«Quitar del hito» arriba si tiene hito, raya y los hitos; el desplegable cuelga de un ancla sin tamaño
`.ficha-documento-ancla` junto al ⋮, que pulsa la entrada), **Traer a este hito** (fila 425; `aplicarMarcas` la
muestra solo con un hito abierto del que el documento no es), «Convertir en plantilla», «Pasar a versiones previas» y
«Borrar». En la mesa del hito (`js/hito-mesa-documentos.js`) la línea es casilla · tipo · nombre · «Ruta» · fecha,
registro y campos en gris (`datosDeLaLinea`) · estado · «Enviar ▾» · ⋯; las versiones previas (ficha y mesa), nombre
(abre) · «Ruta» · ⋮ con «Sacar de versiones previas». CSS al final de `css/filas.css`; en pantalla estrecha (700 px)
puede bajar a dos renglones. En el título, **«+ Añadir documento»** (`irDirectoAAnadir`). El índice del
expediente no lleva «Cambiar el nombre», «Registrar» ni «Asociar».

Las herramientas de PDF (Separar, Unir, Sacar páginas, Ajustar tamaño si hay `PrepararDocumento`,
Repartir si `Repartir.puede(a)`) salen del menú y van a **una barra encima del documento en el
visor** (`barraPdf(f, a)`, pasada como `opts.acciones` a `Visor.abrir`; clase `.visor-barra-pdf`),
solo al abrir un PDF desde esa lista; al terminar, repintan la lista. Abierto desde otro sitio, o
un no-PDF, no hay barra. La ventana de `App.verDocumentos` se queda (tarjeta de la lista, «Por
clasificar», «Nuevo asunto»). `js/copiar.js` ya no vigila la ficha (fuera su envoltura de
`App.abrirFicha`). Se comprueba con `pruebas/documentos-en-un-solo-sitio.mjs`.

### Los nombres, con tope de largo (fila 130/177; sustituido en los nombres nuevos por la fila 239)

Desde la fila 239 los nombres nuevos tienen estructura fija con número (`docs/contexto/NOMBRES-FIJOS.md`)
y **no se recortan**: solo se comprueba que la ruta completa cabe (`Nombres.cabeEnRuta`, aviso rojo
`Nombres.AVISO_NO_CABE`). El tope con recorte de las filas 130 y 177 (`Nombres.topes()`, 150/120 o el hueco
de la ruta, `avisoRecorte` ámbar) vale solo para los nombres de antes, sin número: se recorta primero el texto
libre y después los campos, nunca la fecha, el tipo, el año, el grupo ni el tercero. Los adjuntos de la
bandeja: extensión limpia de 10 caracteres como mucho, o ninguna. Los asuntos que ya existen no se renombran.

### Campos del tipo de documento en el nombre (23-sep-2026, fila 96)

`docs/CAMPOS-EN-EL-NOMBRE-DEL-DOCUMENTO.md`, `js/documentos-campos.js` (`window.DocCampos`). Cada
tipo de DOCUMENTO puede llevar campos propios (texto, lista cerrada, fecha o, desde la fila 435, «Persona de las listas»; obligatorios si se
quiere), que entran en el nombre **entre el tipo y el texto adicional**:
`AAMMDD [REGISTRO] TIPO [CAMPOS] [TEXTO ADICIONAL].ext` (`Nombres.montarDocumento`, `datos.campos`) en los documentos de antes; desde la fila 239 los campos van a la ficha (`DocumentosDatos`).
No son los campos del tipo de ASUNTO, que siguen fuera del nombre de los documentos.

**«Persona de las listas»** (fila 435, 23-oct-2026, `docs/DOCUMENTOS-CON-PERSONA-Y-LINEA-DE-DATOS.md`, parte A).
Clase `persona` de `Campos.normalizarCampoDeDocumento`, con `listas: [categorías de Nombres.CATEGORIAS]` (al menos
una: `DocCampos.editar` no deja guardar sin ninguna, «Marca al menos una lista»). En el cuadro de nombre
(`DocCampos.pintar`) es una `CajaConSugerencias` que busca con `Datos.buscar` solo en las listas marcadas (lista
al lado de cada resultado); si lo escrito no coincide con nada queda «escrito a mano». Al guardar, la elegida de
las listas pasa sola, sin preguntar, a `relacionados` del asunto (`DocCampos.relacionar`, vía `App.anotarLista`;
no el titular, no la escrita a mano, nunca se quita). El tipo SOLICITUD DE CANDIDATURA y `js/candidaturas.js` no
se tocan. Prueba: `pruebas/documentos-persona-de-las-listas.mjs`.

- Se configuran en Ajustes → El centro → Tipos de documento, menú ⋮ → «Campos del nombre»
  (`DocCampos.editar`: añadir, quitar, subir y bajar). La tarjeta los enseña en una línea.
- Se guardan en `_GESTOR/campos.json`, clave `porTipoDocumento` (`Campos.guardarCamposDeDocumento`,
  que relee y solo toca su trozo). `tipos-documento.json` sigue siendo una lista de nombres.
- En el cuadro de poner nombre (`js/documentos.js`), al elegir el tipo salen sus campos debajo; la
  vista previa los mete en su sitio. Un obligatorio vacío no deja guardar («Hace falta rellenar
  "X".»). Al renombrar, un valor de **lista** que ya esté tal cual justo detrás del tipo se
  reconoce (`DocCampos.reconocer`) y sale del texto adicional; nada más se adivina.
- Registrar no pregunta nada: `Documentos.leerNombre` devuelve los valores dentro del texto
  adicional, y así viajan tal cual. No se guarda nada en `asuntos.json`: el nombre es el dato.

Se comprueba con `pruebas/campos-del-documento.mjs` (montaje sin navegador, cuadro y editor en
navegador de verdad).

### El texto adicional y el tipo, ya propuestos (28-sep-2026, fila 201,
### docs/NOMBRE-DE-DOCUMENTO-PROPUESTO.md, apartados 1 y 4)

El texto adicional del nombre («matrícula 2º ESO B») se escribía a mano cada vez en el cuadro de
"Cambiar el nombre". Ahora se puede fijar de antemano, en dos sitios, y el cuadro sale ya relleno.

- **Dónde se escribe** (apartado 1), por orden de prioridad:
  1. **El hito** (de la biblioteca o propio de una guía): campos `textoDocumentos` y
     `tipoDocumento` del paso (ver "El texto y el tipo de documento de este hito" en
     `docs/contexto/HITOS-Y-GUIAS.md`). Con huecos, como una plantilla.
  2. **El tipo de documento** (Ajustes → El centro → Tipos de documento, menú ⋮ → «Texto por
     defecto»): `Campos.textoPorDefectoDeDocumento`/`guardarTextoPorDefectoDeDocumento`
     (`js/campos.js`), guardado en `_GESTOR/campos.json`, clave `textoPorTipoDocumento` (indexada
     por el nombre del tipo de documento, igual que `porTipoDocumento`, la de los campos del
     nombre de la fila 96). También con huecos.
  3. Nada en ninguno de los dos: el cuadro sale vacío, como antes de esta fila.
- **Dónde se propone** (apartado 4), en `js/documentos-formulario.js`
  (`Documentos._interno.pintarFormulario`), que es el único sitio por el que pasan los tres
  caminos de añadir o nombrar un documento desde un hito ("Añadir documento" de la mesa,
  `js/hitos-anadir.js`; "Cambiar el nombre" del menú de tres puntos de un documento del hito,
  `js/hitos-documento-menu.js`; "Meter aquí" desde "Por clasificar" eligiendo un hito,
  `App.llevarSueltoA`): los tres ya le pasaban el hito a `Documentos.abrir`/`App.verDocumentos`
  desde antes de esta fila (`Documentos._interno.hitoActual`), así que no ha hecho falta tocarlos.
  - **El tipo de documento**: `N.propuestaDesdeHito({ delNombre, delHito, delTipo })` (función
    pura, sin DOM ni async, para poder probarla sin navegador) — lo que ya trae el nombre del
    fichero manda (fila 174: `previo.tipo`); si no, el `tipoDocumento` del hito; si no,
    `ultimoTipoDocumento` (la memoria de la fila 174); si no, el primero de la lista, como siempre.
  - **El texto adicional**: la misma función, con `previo.curso` (lo que ya trae el nombre),
    el `textoDocumentos` del hito (con sus huecos ya resueltos por `Plantillas.rellenar`, con
    `Plantillas.valoresDeAsunto(asunto, { hito })`) y el `textoPorDefectoDeDocumento` del tipo YA
    ELEGIDO (también con huecos, con los mismos valores). Si `Plantillas.rellenar` no llega a
    ejecutarse (sin asunto, o un fallo), el texto se queda tal cual está escrito, sin cortar el
    cuadro.
  - Sin ningún hito de por medio (o desde "Por clasificar"): `N.hitoActual` es `null`, así que solo
    puede salir el texto del tipo de documento; nunca el de un hito, porque no hay ninguno.
  - Los campos del nombre del propio tipo de documento (fila 96, `js/documentos-campos.js`) siguen
    reconociéndose al principio del texto adicional ya propuesto, exactamente como antes.
  - Siempre se puede cambiar el tipo o el texto antes de guardar: esto solo rellena el cuadro, no
    obliga a nada. Lo que la fila 174 ya rellena (fecha y número de registro leídos del PDF) manda
    sobre esto y no se toca.

**La guardia de parecidos** (28-sep-2026, fila 202, docs/NOMBRE-DE-DOCUMENTO-PROPUESTO.md, apartado
3, punto 4): al escribir el «Texto por defecto» de un tipo de documento (`App.
editarTextoPorDefectoDocumento`, `js/ajustes-centro.js`), si otro hito, otro modelo de la biblioteca
o el «Texto por defecto» de otro tipo de documento ya tiene ese mismo texto (salvo tildes,
mayúsculas y espacios), avisa de dónde sale y ofrece copiarlo tal cual
(`GuiasBiblioteca.textoDocumentosParecido`, detalle completo en `docs/contexto/HITOS-Y-GUIAS.md`).
Mismo aviso al escribir el texto de un hito, en el editor de la guía.

Se comprueba con `pruebas/texto-del-documento-propuesto.mjs` (parte 1, sin navegador, la regla de
prioridad; parte 2, en navegador: el editor del paso, la biblioteca, `Hitos.pasoAHito` y las cuatro
combinaciones del cuadro — con texto e hito propios, solo con el tipo, sin nada, y sin ningún hito).

### Registrar un documento en un paso

Botón **Registrar**, en cada documento que aún no lleve las cuatro piezas del registro en su
nombre (en "Gestionar documentos" y en la ficha del asunto). Al pulsarlo se elige la copia
sellada, y solo se pide el número de registro: el resto del nombre (fecha, tipo, texto
adicional) se lee del documento original (`Documentos.leerNombre`). El nombre se monta con
`Nombres.montarDocumento`, la copia se guarda con `Carpetas.copiarFicheroEn`, el original se
queda como está, y se anota una nota en el asunto con `Notas.sustituir` ("Registrado 26EM1234 ·
<documento>"; ver más abajo). Si ya hay un fichero con ese nombre, avisa y no lo sobrescribe.

Casilla "Pendiente de registro" en el cuadro de nombrar un documento (solo si aún no lleva
registro); lo marcado se guarda en `pendientesRegistro`, en la ficha del asunto. Un pendiente
lleva marca ámbar "Sin registrar" y su botón Registrar sale destacado; al registrarlo se quita
solo de la lista, y al renombrarlo desde "Gestionar documentos" se actualiza con él.

**La tarjeta del asunto no lleva nada de esto** (ver `BOTONES_DE_LA_TARJETA`). Vive en
`js/registro.js`: "Gestionar documentos" ya tiene su `U.preguntar` abierto y pinta dentro
(`Registro.pintarEnContenedor`); la ficha del asunto no tiene cuadro abierto y abre uno nuevo
(`Registro.abrirCuadro`). **Solo hay un cuadro de diálogo en toda la aplicación**: abrir un
segundo `U.preguntar` mientras el primero espera le roba los botones al de fuera, que se queda
colgado. `Registro.proponer({ anio, tipo, serie, numero })` rellena las cuatro piezas (`tipo` es
E/S, `serie` es M/A). El explorador de "Abrir archivo" (`Carpetas.elegirFichero`, más abajo) se
abre ya en la carpeta del asunto.

### El explorador de ficheros, ya en la carpeta que toca (17-sep-2026, fila 20)

`window.showOpenFilePicker` admite `startIn` con el manejador de una carpeta. `Carpetas.elegirFichero(carpetaInicio)`
lo admite como argumento opcional; sin él, se abre donde el navegador quiera, como siempre.
Lo pasan sus llamadores cuando conocen la carpeta: `js/documentos.js` y `js/registro.js` (la del
asunto abierto) y `js/traer-datos.js` (la de `_GESTOR/datos`, aunque los CSV vengan de fuera: es
la única carpeta de la aplicación que ese botón tiene a mano).

### El código de verificación del pie de un documento

(17-sep-2026, fila 19, docs/CSV-DEL-DOCUMENTO.md). Los documentos electrónicos de la
administración llevan en el pie un código de verificación (CSV, CVE...) y la dirección donde se
teclea para comprobar el documento. Aquí solo se lee, para no teclearlo a mano: **nunca se
descarga nada de esa página** (cada administración tiene la suya, y su formulario no se abre con
una dirección que lleve el código dentro) y **nada se guarda** en ningún fichero compartido.

- `js/verificacion.js` (`window.Verificacion`), nuevo: `leerDelTexto(texto)` y
  `leerDelFichero(fichero)`. Reutiliza `RegistroLector.textoDePrimeraPagina`, sacada de
  `js/registro-lector.js` para esto (no se carga pdf.js dos veces ni se duplica cómo se saca el
  texto de una página).
- **El código**: se busca una etiqueta ("Código Seguro de Verificación (CSV)", "Código de
  verificación", "CSV", "CVE"...), sin distinguir mayúsculas ni tildes, y se coge lo que venga
  detrás —dos puntos, un guion o nada— hasta el primer carácter que no sea letra, número, o
  `+ / = - _ .`, con ocho de esos caracteres como mínimo. El espacio no entra en ese conjunto, así
  que el propio patrón para solo donde toca: no hace falta adivinar dónde acaba el código.
- **La dirección**: cualquier `http(s)://` del texto cuya dirección contenga `verifica`, `csv`,
  `cve`, `valida`, `cotejo` o `sede`; se coge la primera, recortando los puntos, comas, paréntesis
  y comillas que suelan quedar pegados al final por venir dentro de una frase.
- **En `js/lector.js`** (el panel de leer un correo, `con-lector`): al abrir un PDF
  (`Lector.abrir({ blob, ... })`) se lee el pie en paralelo, sin retrasar el panel; si aparecen
  código y dirección, salen debajo "Copiar el código" (con el código al lado, en gris) y "Abrir la
  verificación" (`target="_blank"`, `rel="noopener"`); solo código, solo el primer botón; nada,
  nada. Un número de generación descarta la lectura si se ha abierto otra cosa mientras tanto
  (mismo problema, mismo remedio, que el `repintando`/`actual !== a` de otros paneles que se
  repintan solos). **No toca `js/visor.js`**: por ahora, este atajo solo está donde se lee un
  correo antes de archivarlo, que es cuando de verdad hace falta no teclear nada a mano.

Se comprueba con `pruebas/verificacion.mjs`, sin PDF ni navegador (`leerDelTexto` no toca ninguno
de los dos): mismo patrón que `pruebas/logica.mjs`, cargando el fichero con `vm` de Node.

### «Coger de Por clasificar» desde la tarea (fila 646)

Junto al recuadro «Suelta aquí el PDF» de la siguiente tarea de añadir documento (hito abierto) sale `Coger de Por clasificar`
(`js/tarea-coger-de-bandeja.js`, `window.TareaCogerDeBandeja`; `js/hito-mesa-guion.js` solo pinta `botonHTML()` y llama a `enganchar`).
La lista sale de `App.E.sueltos` con `App.fechaDeSuelto` (más reciente arriba; solo documentos sueltos, no correos) y se abre con `U.preguntar`.
Al elegir: `App.llevarSueltoA(s, a.nombre, a.ficha, { hito, tarea: g.id })` (fila 661): cuadro del nombre con hito y tarea puestos, y el fichero
entra al pulsar «Guardar». El directivo no lo ve (`body.perfil-directivo .guion-coger`). Prueba `pruebas/coger-de-por-clasificar.mjs`.
En la copia de pruebas, los sueltos salen con `?demo=1&auto=1&latido=hoy` o `&entrada=1`; sin ellos, la lista dice que no hay.

### Un suelto con el número de un asunto va a su asunto (fila 760)

`js/documentos-sueltos-numero.js` (`window.SueltoConNumero`, envuelve `App.tarjetaSuelto` después del lector): si el **nombre** del suelto
(sin extensión) lleva el número de un asunto (`Bandeja.asuntoPorNumeroEnElTexto`, la misma función de los correos, fila 627: entero y
suelto), o el **texto del PDF** que ya lee `js/documentos-sueltos-lector.js` (guarda el asunto en `porNumero`; `LectorDeSueltos.asuntoPorNumero`),
la tarjeta añade la línea «Es de <asunto>» (`.propuesta-numero`) y botones delante: «Guardar en ese asunto» (principal; asunto abierto) o
«Reabrir y guardar aquí» + «Guardar sin reabrir» (cerrado), que llaman a `App.meterSueltoEnAsuntoElegido(s, elegido, opciones, decision)`
(4.º parámetro `'reabrir'`/`'guardar'`: no pregunta). «Crear asunto con él» baja a discreto y, con número, no se calculan las sugerencias por
tercero. Nunca guarda sin pulsar. Demo: `crearSueltosConNumero` en `js/demo/datos-resto.js` (suelto de Pablo A26-0002; el caso archivado solo está en la prueba, porque un archivado en asuntos.json sale en «Problemas»). Límite: el número solo se busca en `App.E.registro.asuntos` (igual que en los correos): un archivado cuya ficha ya está solo en el ARCHIVO no se encuentra. Prueba `pruebas/documento-con-numero-de-asunto.mjs`.

### El mismo orden y el porqué en correos y documentos (fila 811, 4-dic-2026, `docs/811-RECONOCER-EL-ASUNTO.md`)

`js/propuesta-de-asunto.js` (`window.PropuestaDeAsunto`) es la única pieza que ordena a qué asunto va un correo o un suelto: `ordenar(datos, abiertos, archivados)`
(pura) y `resolver(datos)` (lee el índice del ARCHIVO solo si hace falta). Orden: 1) número del asunto (`esDe`, «por el número»), 2) solo correos: respuesta a un
correo nuestro («responde a nuestro correo»), 3) abierto del mismo tercero y tipo («mismo tercero y tipo»), 4) mismo tercero, otro tipo («otro tipo», «mismo
tercero»; con el tercero reconocido solo por su nombre, «su nombre sale en el texto»), 5) nada: queda «Crear asunto». Cerrados: solo sin abiertos, del mismo tipo
y con índice (fila 88). `SugerenciasAsuntoExistente.calcular` ya solo llama a la pieza; `PropuestaDeAsunto.linea` dibuja «Podría ir en: <asunto> <marca> · <porqué>
[Guardar aquí]» en las dos tarjetas. En el correo: `Bandeja.asuntoDeEsteCorreo` devuelve `por` y mira también el **cuerpo** (`d.texto`) si el asunto del correo no lleva
el número; la tarjeta dice «Es de» (antes «Respuesta de») con el porqué, y con el tercero reconocido añade hasta tres líneas «Podría ir en» (`.podria-correo`) con
«Guardar aquí» = `App.guardarCorreoEnElAsuntoElegido(item, elegido)` (sacada de `App.elegirAsuntoDelCorreo`; pregunta si reabrir si está cerrado); «Crear el asunto» baja a
discreto. «Podrían encajar» del cuadro «Guardar en un asunto» pone primero lo de esta pieza y detrás su puntuación de siempre. Si el cuerpo cita el número de otro asunto, la
propuesta es errónea: se ve antes de pulsar. Demo: `js/demo/datos-propuesta-de-asunto.js` (Iker con MATRICULA y CERTIFICADO, `demo-correo-4`, `demo-correo-5` con el número de Pablo
solo en el cuerpo y un PDF suelto de Iker; la bandeja de la demo solo sale con `&latido=hoy`). Prueba `pruebas/propuesta-de-asunto.mjs`.

Fila 869: en «Por clasificar» el número de un asunto **cerrado** (en el nombre del PDF o en su texto) también dice «Es de» con «asunto cerrado», «Reabrir y guardar aquí» y «Guardar sin reabrir»: `SueltoConNumero.delNombre` y el lector (`procesarUno`, que espera a `CerradosReconocer.cargado()`) buscan con `Bandeja.asuntoPorNumeroEnElTexto`, que ya mira los cerrados del índice del ARCHIVO (`js/asuntos-cerrados-reconocer.js`, ver `docs/contexto/CORREO-Y-SENECA.md`). Prueba `pruebas/asuntos-cerrados-reconocer.mjs`.

### El cuadro de elegir asunto, y "Por clasificar"

El cuadro para escoger un asunto a mano vive en **`js/elegir-asunto.js`** (`window.ElegirAsunto`)
y lo usan dos sitios: la bandeja de correos ("Elegir asunto") y "Por clasificar" ("Meter en un
asunto"). Se carga antes que `js/documentos-sueltos.js`, `js/bandeja-enlace.js` y
`js/papelera.js`.

- `elegir({titulo, cabecera, sugeridos})` monta el cuadro sobre `#capa`, con "Podrían encajar"
  arriba (solo si hay) y "Todos los asuntos" debajo, con buscador (`#enlace-buscar`,
  `#enlace-todos`), abiertos primero y archivados después con su etiqueta. Devuelve
  `{nombre, ficha}` o `null`. Fila 230: lleva una ✕ (`#elegir-cerrar`) arriba a la derecha y el
  pie («Cancelar») fijos —solo se desplaza el cuerpo, clase `.cuadro-elegir` en
  `css/bandeja.css`—; Escape cierra solo este cuadro (escucha propia en captura mientras está
  abierto, y si el foco se fue a un marco como el PDF del visor, devuelve el cursor al
  buscador); y la opción `crearNuevo: {texto, alPulsar}` pone a la izquierda del pie «No está:
  crear un asunto nuevo…» (`App.empezarAsuntoCon` en el documento suelto,
  `Bandeja.llevarANuevo` en el correo). **La puntuación no se calcula aquí**: cada sitio mide su propio
  parecido y le pasa `sugeridos` ya hecho, porque de un correo se sabe mucho más que del nombre
  de un fichero.
- Fila 959: con `conCerrados: true` (lo pasan la bandeja y «Por clasificar»; `todos(true)` en sus puntuaciones), «Todos los asuntos» suma, detrás
  de los abiertos, los cerrados de la copia del índice del ARCHIVO (`CerradosReconocer.porNombre()`, todos los cursos; se repinta al llegar
  la lectura). El buscador mira nombre, tercero y número. Si un correo nombra un número que ni los abiertos ni el índice conocen,
  `CerradosReconocer.recuperarSiFalta` reconstruye el índice una vez por sesión (`js/bandeja-pantalla.js`).
- `preguntarSiReabrir(elAsunto, {explica, reabrir, sinReabrir})` es el cuadro de "Ese asunto
  está archivado", con los textos de cada sitio. Se abre cuando el otro ya está cerrado.
- Piezas comunes de puntuación: `trozosDelTercero`, `terceroDentroDe`, `puntosPorPalabras`,
  `puntosDeBase` (+15 abierto, +10 movido en 30 días), `mejores` (los que pasan de 40 puntos,
  como mucho cinco). Y `carpetaDelAsunto(nombre, ficha)`, que baja al ARCHIVO si está archivado.

**"Meter en un asunto"** (`App.meterSueltoEnAsunto`, en `js/documentos-sueltos.js`) es el tercer
botón de cada tarjeta de "Por clasificar", entre "Crear asunto con él" y "Borrar" (este último
se lo pone `js/papelera.js` por envoltura). Su puntuación de partida solo tiene el nombre del
fichero: +10 por cada palabra de cuatro letras o más (sin extensión, sin la fecha AAMMDD de
delante y sin el código de registro) que esté en el nombre del asunto, +40 si el nombre del
tercero del asunto sale en el nombre del fichero, +15 abierto y +10 movido hace poco. Desde la
fila 88 (21-sep-2026, ver más abajo "Sugerir un asunto ya existente"), si `js/documentos-sueltos-
lector.js` ya tiene un resultado en caché para ese fichero, se suma sin quitar nada: +50 si el
tercero leído es el del asunto, +10 si el tipo leído es el del asunto.

**Desde la fila 661 (14-nov-2026, `docs/661-BANDEJA-CON-HITO-Y-TAREA.md`) el documento ya no se mueve al elegir el asunto.**
`App.llevarSueltoA` llama a `BandejaAAsunto.suelto` (`js/bandeja-a-asunto.js`), que abre el cuadro del nombre
(`Documentos.abrir` con `desdeBandeja`: el cuadro de «Añadir documento», `modo: 'anadir'`, con el fichero todavía en la bandeja) y
el documento entra al pulsar «Guardar», con su nombre y colgado de su tarea. «Volver», «Cerrar» y la ✕ no guardan nada. El bloque
«¿De qué tarea es?» (`js/documento-tarea-bloque.js`, `DocumentoTareaBloque`) va dentro del cuadro, debajo de «Tipo de documento»:
propone la tarea de «Añadir documento», sin hacer, cuyo `tipoDocumento` («Qué documento», fila 659) es el tipo elegido; si no hay,
sale vacío con «Hito», «+ Añadir hito» (`AnadirHito.abrir(a, ancla, alCerrar)`, fila 660) y las tareas del hito más «Tarea nueva»
(`DocumentoATarea.colgar` con `conMarca`: por `DondeSeGuardaTareas.nueva`, que obedece a la marca de la guía). Sin hito y tarea no se
guarda. Al guardar: `opciones.desdeBandeja.antes` (ruta larga), copia con el nombre nuevo (si ya existe uno igual, no se pisa),
`despues` (quita el original de la bandeja; si no puede, aviso ámbar) y `DocumentoATarea.colgar`. Las pruebas antiguas que solo querían
ver entrar un documento usan `pruebas/apoyo/bandeja-guardar.mjs`. Se comprueba con `pruebas/bandeja-con-hito-y-tarea.mjs`.

El PDF del correo y el del hilo (`… CORREO …`, `… HILO …`) no cuelgan de ninguna tarea: `DocumentoATarea.sinTarea` los salta.

Antes de la fila 661, el traslado (`App.llevarSueltoA`) usaba `Carpetas.moverFichero`, que copia, comprueba que la copia
pesa lo mismo y solo entonces borra: en Dropbox el `move()` del navegador no vale. Si ya había un
fichero con ese nombre en el destino **no se pisaba**; si la ruta pasaba de
`App.LARGO_MAXIMO_NOMBRE` (180) se avisaba y se dejaba decidir (ahora lo hace `antes`). Si el asunto
elegido está archivado se ofrece "Reabrir y meterlo aquí" (`App.reabrirAsunto`) o "Meterlo sin
reabrir", y entonces el fichero va a la carpeta del asunto dentro del ARCHIVO.

Se comprueba con `pruebas/documentos-sueltos.mjs`.

### "Por clasificar": el documento a la vista, marcado en la lista

(17-sep-2026, fila 25). Al abrir un documento suelto en el panel de la derecha, su tarjeta en la
lista de la izquierda queda marcada (`.tarjeta-abierta`, fondo y borde), la lista se desplaza sola
hasta ella si hace falta, y la cabecera del panel enseña su nombre completo (cortado por el medio,
no por el final, si no cabe: así se ve la extensión). Debajo de la cabecera van los mismos botones
de la tarjeta —Crear asunto con él, Meter en un asunto, Borrar—, y al terminar una acción el panel
se cierra solo si el documento ya no está en "Por clasificar".

- **`js/visor.js` no sabe nada de "Por clasificar"**: solo lleva un `marcador` (un texto
  cualquiera que pone quien abre, aquí `'suelto:<nombre>'`) y avisa (`Visor.alCambiar(fn)`) cada
  vez que cambia, al abrir o al cerrar. `Visor.marcadorAbierto()` lo devuelve en cualquier
  momento. `Visor.abrir(handle, nombre, {marcador, acciones})` acepta los dos como opcionales: sin
  ellos se comporta exactamente como antes (así lo siguen usando `js/ficha-asunto.js` y
  `js/unir-asuntos.js`, sin marcador ni acciones). `acciones` es un elemento que se cuelga en un
  hueco nuevo bajo la cabecera (`#visor-acciones`, `css/visor.css`).
- **`js/documentos-sueltos.js` traduce el marcador a la tarjeta de verdad**: se engancha a
  `Visor.alCambiar` (esperando a `DOMContentLoaded`, porque `js/visor.js` se carga después) y, con
  cada aviso, quita `.tarjeta-abierta` de todas y la pone en la que tenga
  `dataset.suelto === nombre`, con `scrollIntoView({behavior:'smooth', block:'nearest'})`. Al
  repintar la lista entera (`App.pintarSueltos`), cada tarjeta nace ya con la clase puesta si le
  toca, sin esperar al aviso.
- **Las acciones del panel no duplican nada**: `App.accionesDeSuelto(s)` construye la tarjeta
  entera con `App.tarjetaSuelto` (que a esa altura ya lleva el botón "Borrar" que le cuelga
  `js/papelera.js` por envoltura), le quita el botón "Abrir" —huelga, ya se está viendo— y
  devuelve su `.acciones`. Un solo sitio con la lógica de los tres botones.
- **El cierre solo si ya no está**: `App.pintarSueltos` empieza siempre comprobando si el
  marcador abierto es un `'suelto:...'` que ya no aparece en `App.E.sueltos`, y si es así llama a
  `Visor.cerrar()`. Como `App.verAbiertos` (que releva `App.E.sueltos` y llama a
  `App.pintarSueltos`) ya se llama tras crear un asunto, meter el documento en uno o borrarlo, no
  hace falta tocar esas tres acciones para nada.

Se comprueba con `pruebas/documento-a-la-vista.mjs`.

### Pulsar la tarjeta de un documento lo abre (20-sep-2026, fila 86)

En toda lista de la aplicación que enseñe un documento por su nombre, pulsar sobre la fila lo
abre, sin pasar por ningún botón:

- **"Por clasificar"** (`js/documentos-sueltos.js`, `App.tarjetaSuelto`): el `div` de la tarjeta
  lleva `onclick` a `App.abrirSuelto(s)` (que `js/visor.js` convierte en `Visor.abrir` con su
  marcador, como ya hacía el botón "Abrir" del menú). `.tarjeta-suelto` lleva `cursor: pointer` y
  el mismo realce que ya usa `.ficha-documento` al pasar por encima.
- **El cuadro "Documentos ▾"** (`js/documentos.js`, `pintarLista`): este cuadro no tiene panel de
  la derecha (es un cuadro modal con su propio visor a la izquierda), así que pulsar la fila
  abre el mismo formulario que "Poner nombre" (`pintarFormulario({modo:'renombrar', ...})`), que
  ya enseña el documento mientras se rellenan los campos.
- **La bandeja de correos** (`js/bandeja-pantalla.js`, `tarjeta(item)`): solo cuando el correo
  trae su PDF (`d.pdf || d.pdfMensaje`) y hay `window.Lector`, la tarjeta entera hace lo mismo que
  el botón "Leer el correo" (clase `tarjeta-correo-pulsable`, `css/bandeja.css`).
- **La papelera** (`js/papelera.js`, `filaDePapelera`): un documento (`clase: 'documento'` o
  `'suelto'`) se puede ver sin sacarlo de la papelera, resolviendo el handle igual que hace
  `devolverDocumento` (`carpetaPapelera()` → `getDirectoryHandle(ficha.carpeta)` →
  `getFileHandle(ficha.nombre)`) y llamando a `Visor.abrir`. Clase `fila-papelera-pulsable`.
- **`js/ficha-documentos.js` ya cumplía** (el nombre es un `<button>` que llama a
  `abrirDocumento`), y por tanto también el ARCHIVO, que reutiliza esa misma pieza.
- **No se toca**: `js/duplicados.js` (enseña carpetas de asuntos, no documentos).

La condición que no se puede romper en todos los casos: el `onclick` de la fila comprueba
`ev.target.closest('button, a, input, select, textarea, label, .acciones')` antes de abrir nada,
así que ningún botón de la propia fila (ni el menú de tres puntos) dispara una apertura doble.

Se comprueba con `pruebas/documentos-sueltos.mjs` (test 7).

### Leer los documentos que entran en "Por clasificar" (17-sep-2026, fila 41,
### docs/LEER-DOCUMENTOS-POR-CLASIFICAR.md)

Hasta ahora un documento suelto solo se podía abrir, borrar, o meter en un asunto (nuevo o ya
existente): el tipo, la fecha, el registro y el tercero los escribía Francisco a mano. Ahora la
aplicación lee el texto del PDF con pdf.js y **propone** lo que ha encontrado; nunca decide sola.
Sin OCR (un escaneado sin texto se queda exactamente como hoy), sin ningún servicio de inteligencia
artificial por internet, sin aprendizaje automático: el tipo se acierta contando coincidencias de
palabras clave.

- **Sacar el texto**: `RegistroLector.textoDe(fichero, topePaginas)` (nueva en
  `js/registro-lector.js`, 5 páginas por defecto), que reutiliza `cargarPdfJs` tal cual —no carga
  pdf.js dos veces ni copia cómo se saca el texto—. `textoHastaElSello` y `leerSello` no se tocan:
  el sello sigue exactamente igual que antes de esta fila. Antes de cargar pdf.js, `textoDe` mira
  los cinco primeros bytes del fichero (`fichero.slice(0,5).text()`) y solo sigue si son `%PDF-`:
  un fichero con extensión `.pdf` que no lo sea de verdad (un adjunto renombrado a mano, o el de
  mentira de las pruebas) ni se intenta abrir con pdf.js, así no hay avisos de su consola por
  ficheros que no son PDF.
- **El análisis, puro**: `js/lector-documentos.js` (`window.LectorDocumentos`), nuevo,
  `analizar(texto, contexto)` — sin tocar el disco, ni la pantalla, ni pdf.js, así se prueba con
  textos de mentira y listas fabricadas (`pruebas/lector-documentos.mjs`, cargado con `vm` igual
  que `pruebas/registro-sin-duplicar.mjs`, junto con `registro-lector.js`).
  - **Registro**: `RegistroLector.buscarEnTexto(texto)`, la misma función de siempre.
  - **Fecha**: la del sello si la hay; si no, la primera `dd/mm/aaaa`, `dd-mm-aaaa` o "17 de
    septiembre de 2026" del texto (con o sin tildes en el mes); si no aparece ninguna, se deja
    vacía — **nunca** la fecha de hoy.
  - **Documentos de identidad**: DNI (ocho cifras + letra) y NIE (X/Y/Z + siete cifras + letra),
    los dos con la letra comprobada contra la tabla `TRWAGMYFPDXBNJZSQVHLCKE` (el NIE cambia antes
    su X/Y/Z por 0/1/2); NIF de empresa (letra + siete cifras + control), sin comprobar el dígito
    de control (no lo pedía el encargo, y cada letra tiene su propia fórmula); Nº de identificación
    escolar, como cualquier tirada de 5 a 10 cifras sueltas (no tiene una forma fija que comprobar:
    solo cuenta si coincide con un alumno de verdad al cotejar).
  - **Tercero**: `contexto` trae tres listas ya montadas por quien llama (`alumnado`, `personal`,
    `empresas`), cada una `{ nombre, documento, persona }` — `persona` es el objeto tal cual que
    espera `App.fijarTercero`. Un documento que cuadra (comparado sin espacios ni guiones, en
    mayúsculas) vale más que un nombre que cuadra: el nombre solo se prueba si ningún documento ha
    coincidido, en las dos formas ("García Pérez, Ana" y "Ana García Pérez", por palabra entera). Si
    cuadran dos terceros distintos (por documento, o si no por nombre), no se propone ninguno.
  - **Tipo**: se cuentan, por palabras enteras (sin tildes ni mayúsculas, para que "baja" no
    dispare con "trabaja"), cuántas de las `palabrasClave` del tipo (más su propio nombre) aparecen
    en el texto; gana el que más tenga, y si empatan dos, no se propone ninguno.
- **Palabras clave por tipo**: clave nueva `palabrasClave` (lista de textos) en `tipos.json`,
  vacía en los tipos que ya existían, editable en la sección "Palabras clave" de la pantalla del
  tipo (ver más arriba, "Ajustes: tres pestañas..."), en `js/ajustes-tipo-palabras-clave.js`.
- **En "Por clasificar"**: `js/documentos-sueltos-lector.js`, nuevo, envuelve `App.tarjetaSuelto`
  igual que `js/papelera.js` con el botón Borrar —no toca `js/documentos-sueltos.js` por dentro—.
  Solo a los PDF (`PdfHerramientas.esPdf`, o la extensión si ese módulo no está), debajo del nombre:
  mientras se lee, una línea gris "Leyendo el documento…"; al terminar, lo encontrado separado por
  puntos (`26EM0368 · 10-sep-2026 · SOLICITUD · García Pérez, Ana`, con `Nombres.codigoRegistro`
  para el código y los mismos meses abreviados que `App.VERSION`); si no hay nada que proponer, o
  el fichero no se ha podido leer, la línea se quita entera y la tarjeta se queda exactamente como
  antes de esta fila. Desde la fila 174 (26-sep-2026, docs/POR-CLASIFICAR-USA-LO-LEIDO.md) ya no
  hay un botón "Aceptar" aparte: `js/documentos-sueltos-lector.js` solo ajusta el título y el
  destacado del propio "Crear asunto con él" (`[data-accion-suelto="crear"]`, en `.acciones`,
  `js/documentos-sueltos.js`), que ya sabe usar lo leído por su cuenta (ver más abajo).
  - **Solo se lee al abrir la pantalla**: `App.tarjetaSuelto` solo se llama con "Por clasificar" a
    la vista (desde `App.pintarSueltos` y desde `App.accionesDeSuelto`, del panel del visor), nunca
    al arrancar. Los ficheros se leen de uno en uno, con una cola en memoria (nunca en paralelo: la
    pantalla no se bloquea), cacheados por nombre de fichero —volver a la lista no vuelve a leer
    nada—; el contexto de `analizar` (tipos y las tres listas de terceros) se monta una sola vez
    por pantalla. Cómo se montan esas tres listas vive en `js/contexto-documentos.js`
    (`ContextoDocumentos.delCentro()`, 18-sep-2026, fila 49, sacada de aquí para que
    `js/bandeja-adjuntos-lector.js` la use también sin escribirla dos veces), apoyándose en la
    caché propia de `Datos.cargar`.
- **Crear el asunto de un clic**: `App.crearAsuntoConPropuesta(tipo, tercero, documentoSuelto)`
  (nueva en `js/asuntos-nuevo.js`, unas quince líneas) reutiliza tal cual el mismo camino manual:
  `App.E.pendiente` + `App.ir('nuevo')` + `App.elegirCategoria`/`elegirTipo`/`fijarTercero` (ya
  existentes) + el mismo `$('btn-crear').onclick()` de siempre —con su aviso de asunto duplicado
  (`js/duplicados.js`) funcionando igual—. `js/campos.js` no se ha tocado: los campos propios del
  tipo ya se rellenan solos al fijar el tercero (`App.pintarCamposDelTipo`), sin nada nuevo que
  hacer aquí.
- `js/ajustes-tipo.js` (429 líneas) y `js/asuntos-nuevo.js` (en torno a 895) ya pasaban de las 400
  líneas antes de esta fila —pantallas de un solo módulo, mismo criterio que se dejó para
  `js/ajustes.js` en la fila 39—: el añadido de esta fila en cada uno es una veintena de líneas de
  enganche a un módulo nuevo, sin repetir ninguna lógica, así que no se han partido.
- Un documento que no sea PDF (Word, imagen, hoja de cálculo) ni se intenta leer.

Se comprueba con `pruebas/lector-documentos.mjs` (los 6 escenarios de la instrucción, sin pdf.js ni
navegador) y con la batería completa en verde (`pruebas/documentos-sueltos.mjs`,
`pruebas/ajustes-por-tipo.mjs` actualizada a las ocho secciones).

### Lo leído viaja hasta el cuadro de nombre (26-sep-2026, fila 174, docs/POR-CLASIFICAR-USA-LO-LEIDO.md)

El lector ya proponía tipo, fecha, registro y tercero (arriba), pero dos clics después la
aplicación lo volvía a preguntar en blanco. Ahora viaja con el documento hasta el propio cuadro de
ponerle nombre.

- **`pintarFormulario(opciones)` acepta `opciones.propuesta`** (`js/documentos-formulario.js`), con
  la misma forma que devuelve `LectorDocumentos.analizar`. Lo que ya trae el nombre del fichero
  manda: la propuesta solo rellena lo que falte. La fecha, convertida de `dd/mm/aaaa` a ISO con
  una función mínima propia del fichero (`isoDeFechaLector`, no una sola en `js/util.js`: mismo
  criterio que `U.fechaCorta` con `hitos-archivo.js`/`lo-pide.js`). El registro, si el nombre no lo
  trae, marca "Está registrado en Séneca", rellena los cuatro campos y enseña, en verde, "Leído
  del sello de Séneca." (`#doc-registro-leido`, mismo texto que `js/registro.js`).
- **El tipo de documento, por memoria** (el lector nunca lo lee): si el nombre tampoco lo trae, el
  desplegable arranca en el último tipo de documento guardado en un asunto de ese mismo tipo de
  asunto, en este ordenador (`localStorage`, clave `gestor-ultimo-tipo-doc`, `{ TIPO_ASUNTO:
  TIPO_DOCUMENTO }`; se apunta al guardar, en `js/documentos-guardar.js`).
- **Un solo botón para crear** (arriba): `App.empezarAsuntoCon(s)` (`js/documentos-sueltos.js`)
  mira `LectorDeSueltos.resultadoDe(s.nombre)` al pulsarlo: con tipo y tercero, crea de un tirón
  (`App.crearAsuntoConPropuesta`); con tercero y sin tipo, `App.nuevoAsuntoCon({ tercero, fecha })`
  (fila 173) deja el tercero esperando; sin nada, como siempre. La fecha leída va siempre a "Fecha
  de inicio". `js/documentos-sueltos-lector.js` ya no monta un botón "Aceptar" aparte (quitado):
  solo ajusta el título y la clase de ese mismo botón.
- **Tras meter o crear, directo al nombre**: `App.llevarSueltoA` (`js/documentos-sueltos.js`) y
  `App.crearAsuntoDelFormulario` (`js/asuntos-nuevo-crear.js`) pasan siempre `{ ponerNombre:
  s.nombre, propuesta }` a `App.verDocumentos`/`Documentos.abrir`, que ya no exige un hito para
  saltarse la lista (antes solo lo hacía con hito). La propuesta se recoge de
  `LectorDeSueltos.resultadoDe` **antes** de mover el fichero (el nombre no cambia mientras dura la
  lectura, pero así no depende de en qué momento se relea la caché).
- **"Guardar" cierra el cuadro cuando se abrió para eso** (`js/documentos-guardar.js`): con
  `opciones.ponerNombre`, al terminar de guardar bien se recorre `N.alTerminarPonerNombre` (punto
  previsto, un array de `fn(nombreGuardado, opciones) -> bool`) y, si ninguna toma el relevo, se
  pulsa el "Cerrar" de verdad (`N.cerrarCuadro`). Abierto desde la lista ("Poner nombre" de una
  fila, sin `ponerNombre`), se sigue volviendo a la lista, como siempre.
- **Los adjuntos de un correo, uno detrás de otro** (`js/bandeja-guardar.js`): al terminar
  `engancharCorreo`/`guardarEnAsunto`, si ha entrado algún adjunto de verdad (ni el PDF del correo
  ni el del hilo), se abre el cuadro de nombre para el primero, con lo leído de **ese** fichero
  (`js/bandeja-adjuntos-lector.js` ahora guarda también el análisis por nombre de fichero,
  `BandejaAdjuntosLector.propuestaDeAdjunto(idCorreo, nombre)`, no solo el mezclado de todos). Al
  guardar ese nombre, `opciones.serieAdjuntos = { idCorreo, restantes }` (que viaja colgado de las
  propias opciones del formulario) hace que el punto previsto de arriba abra el siguiente con
  `Documentos._interno.pintarFormulario` directamente (reutilizando el mismo cuadro, sin
  cancelarlo y volver a abrirlo); al cerrar sin guardar, el enganche no llega a llamarse y la serie
  se acaba sola. `js/bandeja-adjuntos-lector.js`, `engancharLlevarANuevo`: el guardia de "el correo
  ya dejó algo puesto" mira también `App.E.nuevo.terceroPropuesto` (fila 173: el tercero puede
  estar solo propuesto, sin tipo todavía, y aun así no hay que pisarlo con lo que traiga el PDF).
- **"Registrar" iguala su camino al del sello detectado solo** (`js/registro.js`, `guardar`): si el
  PDF sellado que se ha elegido con el selector de ficheros es distinto del original (lo normal:
  un escaneo suelto, no el propio documento ya en la carpeta), el original pasa a "... SIN
  SELLAR" y a «Versiones previas» (`RegistroSellado.nombreSinSellar`/`nombreLibreEntre`, ya
  expuestas por `js/registro-sellado.js`, más `VersionesPrevias.mover`), exactamente igual que ya
  hacía `js/registro-sellado.js` con un sello detectado sin pulsar nada. Si el fichero elegido es
  el mismo que ya estaba en la carpeta, no se toca nada más. El movimiento es accesorio: si falla,
  el registro ya está hecho (`U.accesorio`).

Se comprueba con `pruebas/por-clasificar-usa-lo-leido.mjs` y con la batería completa en verde.

### Sugerir un asunto ya existente (21-sep-2026, fila 88, docs/POR-CLASIFICAR-ASUNTO-EXISTENTE.md)

Lo leído de un documento suelto (arriba) solo servía para crear un asunto nuevo. Con tercero
reconocido, se mira además si ese tercero ya tiene asuntos, y se ofrecen para meter el documento
dentro sin crear uno nuevo.

- **`js/documentos-sueltos-sugerencias.js`** (`window.SugerenciasAsuntoExistente`) no envuelve
  nada: `js/documentos-sueltos-lector.js` lo llama directamente (`calcular(propuesta)`), en el
  mismo paso de su cola, justo después de leer el PDF y solo si `propuesta.tercero` está puesto.
  Guarda el resultado en `propuesta.sugerencias`.
- **De qué tercero es un asunto**: se compara por documento —Nº de identificación escolar del
  alumnado, los cuatro últimos caracteres del documento del personal, o el NIF de una empresa: el
  mismo código que `js/nombres.js` pega al final del nombre de la carpeta— cuando los dos lados
  lo tienen; si no, por el nombre (`ElegirAsunto.terceroDentroDe`, la misma pieza de "Meter en un
  asunto"). Los terceros relacionados no cuentan, solo `ficha.tercero`.
- **Abiertos**: se miran en `App.E.listaAbiertos`, ya en memoria. Hasta tres: primero los del
  tipo que ha propuesto el lector, después los demás (marcados «otro tipo»); dentro de cada
  grupo, el que se movió más recientemente primero (`ElegirAsunto.cuandoSeMovio`). Sin tipo
  propuesto, todos sin marca, por reciente.
- **Archivados**: solo cuando no hay ningún abierto, y solo con el índice guardado del ARCHIVO
  (`IndiceArchivo.leerDisco({ todos: true })`, fila 177: de cualquier curso) — nunca recorriendo el
  ARCHIVO carpeta a carpeta. Sin tipo
  propuesto, o sin índice (no hecho, roto, o de otra versión), no se sugiere ningún archivado.
  Hasta tres, del tipo propuesto, el más reciente primero (por `cerradoEl`, o si no por la fecha
  AAMMDD del nombre de la carpeta).
- **En la tarjeta**: debajo de la línea de lo leído, una línea por sugerencia («Podría ir en:
  *nombre*», con «otro tipo» o «archivado» si toca) y su botón «Meter aquí» —el destacado de la
  línea—. Con alguna sugerencia, "Aceptar" (que crea el asunto nuevo) pasa a llamarse «Crear
  asunto nuevo» y a discreto; sin ninguna, se queda exactamente como antes de esta fila.
- **«Meter aquí»** llama a `App.meterSueltoEnAsuntoElegido(s, sugerencia)`, sacada de
  `App.meterSueltoEnAsunto` (`js/documentos-sueltos.js`) para no repetir el mismo camino (mover el
  documento, o preguntar "¿reabrir?" primero si el asunto está archivado).
- **"Meter en un asunto" también usa lo leído** (punto 8 del encargo): `App.parecidoDelSuelto`
  suma +50/+10 a su puntuación de siempre si el lector ya tiene resultado en caché para ese
  fichero (ver más arriba). `window.LectorDeSueltos.resultadoDe(nombre)` expone ese resultado
  (`undefined` si no se ha leído aún, `null` si se leyó y no había nada), y
  `SugerenciasAsuntoExistente.esDelMismoTercero(tercero, terceroCandidato)` queda exportado para
  no repetir la comparación de documento/nombre en los dos sitios.

Se comprueba con `pruebas/sugerir-asunto-existente.mjs`, en navegador de verdad: un abierto del
mismo tipo (sin marca); cuatro abiertos, dos del tipo propuesto y dos de otro (salen tres, el
tercero con «otro tipo»); sin abiertos, con archivados del mismo tipo y uno de otro (con
«archivado», y "Meter aquí" pregunta si reabrir); un abierto y un archivado del mismo tercero
(solo sale el abierto); sin tercero reconocido (la tarjeta, igual que antes de esta fila); y que
"Meter en un asunto" pone arriba los asuntos del tercero leído.

### «Es un documento nuevo» en el aviso del sello (fila 233, `docs/SELLO-DOCUMENTO-NUEVO.md`)

El aviso ámbar de un PDF con sello suelto (`js/ficha-sellos.js`) lleva un tercer botón, **«Es un documento
nuevo»** (el primero; sin documentos de la aplicación en la carpeta no sale el desplegable). Abre el cuadro de
poner nombre de siempre (`App.verDocumentos(a, { ponerNombre, propuesta: { fecha, registro: sello }, hito })`),
ya con «Está registrado en Séneca», las cuatro piezas y la fecha del sello, el tipo propuesto, y asociado al
hito en curso (`Hitos.hitoActualDeAsunto`). Al guardar (el suelto ya no está y hay un nombre nuevo):
`Notas.sustituir` «Registrado 26SM0657 el dd/mm/aaaa · <documento>» y la primera tarea sin marcar de acción
`registrar` del hito (si no, `anadir`) queda hecha (`Hitos.marcarGuionPorAccion`). Cerrar sin guardar no cambia
nada. Prueba `pruebas/sello-documento-nuevo.mjs`; demostración: el certificado de Espejo Montes, Carla trae un
PDF sellado suelto.

## El control del registro (fila 259)

`js/control-registro.js` compara los listados de Séneca (el registro de entrada y el de salida) con lo que la aplicación conoce. El código de un apunte sale de `Nombres.codigoRegistro` (`2026/29700692/M000000000427` → `26EM0427`), igual que el de los documentos. Un apunte se empareja con un asunto, por este orden: (1) algún documento lleva su código (`ficha.documentos[n].registros[].codigo` en los abiertos, `registros` del índice del ARCHIVO en los archivados); (2) el número del asunto (`A26-0024`) en el extracto; (3) el extracto es el nombre de la carpeta; (4) decisión a mano. Limitación: de un asunto **abierto**, los documentos de antes de la fila 239 (registro en el nombre del fichero) no se miran, porque habría que recorrer el disco; esos apuntes se emparejan por los caminos 2 a 4. Detalle en `docs/CONTROL-DEL-REGISTRO.md`.

## Quitar un documento de su hito (fila 282, `docs/QUITAR-UN-DOCUMENTO-DE-SU-HITO.md`)

Una sola función para sacar o pasar un documento de hito, `HitosSacarDocumento` (`js/hitos-sacar-documento.js`):
`quitar(a, nombres)` lo deja sin hito en TODOS en los que esté (con sus gemelos de ese hito) y `mover(a, nombres,
destino)` lo deja solo en el destino (o lo asocia si no tenía). La usan la ficha («Asociar a un hito»), el «⋯» de la
mesa («Quitar del hito», «Mover a otro hito» y la barra de marcados), los «⋯» de las filas «De otros hitos» y «sin
hito» y «Apuntar un documento» (los que se desmarcan). **La tarea de reunir que se marcó sola con el documento se
queda marcada** (`Hitos.tareaMarcadaPorDocumento`, en `js/hitos-guion.js`): el aviso verde lo dice y trae
«Desmarcar» (`HitosRequisitos.desmarcarPorDocumento`); nada se deshace sin que se vea. «Mover a otro hito» ya no deja
un documento en dos hitos (sale del hito en el que esté de verdad; «Este hito» es un destino si algún marcado no es
suyo). La función repinta la tarjeta de documentos de la ficha: quien la llama no vuelve a repintarla a la vez.

## La casilla «Es lo que se esperaba» (6-oct-2026, fila 286, `docs/ESPERAS-QUE-SE-CIERRAN.md`)

Al ponerle nombre a un documento que entra en un asunto en espera (desde «Ver todo», «+ Añadir documento» o soltando un fichero), `Esperas.casillaHTML` (llamada por `pintarFormulario`, `js/documentos-formulario.js`) añade encima de los botones una casilla ya marcada que, al guardar (`Esperas.alGuardar`, tras apuntar al hito en `js/documentos-guardar.js`), termina la espera. No sale al renombrar uno que ya estaba, con el PDF sellado de un registro, si el cuadro viene de otro hito, ni en el segundo documento de una tanda.


**Fila 414 (22-oct-2026, `docs/ESPERA-SIN-MARCAR-Y-VARIOS-DOCUMENTOS.md`):** la casilla sale **sin marcar** y solo cierra la espera si se marca a propósito. Si el hito de espera lleva `variosDocumentos`, `casillaHTML` devuelve `''` y `Esperas.alGuardar(a, nombre, opciones)` une el documento al hito (`Hitos.anadirDocumento`) sin cerrarlo ni marcar tareas o requisitos. El dato se pone en el editor de la guía («Recibe varios documentos», `js/guias-paso-bloques.js` / `guias-editor.js`) y en «Hito ▾» (Crear/Cambiar, `js/hitos-desde-el-asunto.js`); no entra en la biblioteca de hitos. Prueba: `pruebas/espera-sin-marcar.mjs`; copia de pruebas: tipo «Elecc. Consejo Escolar».

## Los encargos de los directivos en «Ver todo» (7-oct-2026, fila 289, `docs/ENCARGOS-DE-DIRECTIVOS.md`)

«Ha llegado» de Inicio suma un tercer trozo, «N encargos» (resaltado; solo cuenta los `sin-atender`), que abre «Ver todo» con `App.irVista('clasificar', 'encargos')`: `App.E.soloQueClasificar` admite `'encargos'` (clase `solo-encargos` en `#zona-clasificar`, con su «Ver también los correos y los documentos»). `#zona-encargos` va arriba de la bandeja de correo y la pinta `EncargosLlegada.pintar()` (se llama desde `App.pintarSoloQueClasificar`): una tarjeta por encargo (quién y órgano, cuándo, texto, a quién afecta, para cuándo, documentos que abre el panel de lectura) con tres botones. Los documentos del encargo esperan en `_GESTOR/encargos/<id>/`; al atenderlo se mueven al asunto con `Carpetas.moverFichero` y pasan, uno detrás de otro, por el cuadro de ponerles nombre (mismo `serieAdjuntos` que los adjuntos de un correo, `js/bandeja-guardar.js`); después se borra su carpeta. No cambia nada de los documentos sueltos ni de la bandeja.

## Los PDF sellados de un trabajo en bloque (7-oct-2026, fila 294, `docs/TRABAJO-EN-BLOQUE-PDF-Y-REGISTRO.md`)

`GrupoRegistro` (`js/grupo-registro.js`): solo en un asunto con `ficha.registroPorPersona` (casilla «Estos documentos se
registran en Séneca»; sin tocar, marcada si el hito actual tiene una tarea de registrar). Sobre `RegistroSellado.detectar`:
la referencia `D\d{2}-\d{5}` (sin espacios) se busca en el nombre del fichero y, si no, en el texto de cada página
(`RegistroLector.textoPorPagina`). Una sola que cuadra (documento de este asunto, sin registro, que sigue en la carpeta)
→ `RegistroSellado.asociar` sin preguntar; varias en páginas seguidas → `PdfHerramientas.sacarPaginas` por referencia y el PDF
entero a «Versiones previas»; si no cuadra, «PDF sellados sin colocar» con «¿De quién es?» (nunca se decide solo, ni con una
sola persona pendiente). «No es de este trabajo» (`grupo-no-es:<asunto>` en `Almacen`) lo deja para el aviso ámbar de siempre
(`GrupoRegistro.filtrarAviso` en `js/ficha-sellos.js`). Se mira al pintar la tarjeta y en `GrupoRegistro.pasada` (llamada
desde `HacerEsteHitoSello.alRefrescar`; 15 s entre pasadas; no en solo consulta, ni con guardado en marcha, ni con el
compañero al mando). Con todos los de la última plantilla registrados: `Hitos.marcarGuionPorAccion(a, hito, 'registrar')`
una vez (`ficha.registroPorPersonaMarcado`) y «Los N están registrados.».

## Botón «Ruta» de cada documento (22-oct-2026, fila 423, `docs/RUTA-DE-UN-DOCUMENTO.md`)

Pegado al nombre de cada documento de la ficha, en cada documento de la mesa del hito, en las versiones previas
(ficha y mesa) y en la barra del visor (PDF y Word) hay un botón pequeño «Ruta» que copia la ruta entera del
documento, con su extensión, para pegarla al adjuntarlo en Séneca. Un solo constructor:
`RutaCarpetas.botonDocumento(a, modo, { nombre, subcarpeta })` (`js/copiar-ruta.js`); `de(a, modo, doc)` da la
ruta (carpeta del asunto abierto o archivado + `_Previas`/`Versiones previas` + nombre). Las filas pintadas
como texto (la mesa) llevan un hueco `RutaCarpetas.huecoHTML` que `RutaCarpetas.enganchar` rellena con el mismo
botón. El visor recibe `opts.asunto`, `opts.modo` y `opts.subcarpeta` (`modoDe` lo saca de la ficha a la vista si
quien abre no lo trae); `VersionesPrevias.listar` marca cada fichero con su subcarpeta real (`carpeta`). Si falta
la ruta de Dropbox o la del centro, pide la de la carpeta con el cuadro de siempre y después copia la del
documento. Sale también en solo consulta y para directivos (copiar no escribe). Prueba:
`pruebas/ruta-de-un-documento.mjs`.

## La carpeta de entrada de documentos sueltos (fila 455, `docs/PASAR-A-DRIVE.md`)

«Por clasificar» y `js/documentos-vigilancia.js` leen los sueltos de la carpeta de **entrada** (`js/entrada.js`, handle `entrada` en `Almacen`), no siempre de la raíz de `abiertos`. Tres casos: sin señalar y sin `nube: "drive"` en `_GESTOR/rutas.json` → la raíz de abiertos (lo de siempre); señalada → esa carpeta (si es la misma que abiertos, `isSameEntry`, se trata como abiertos); señalada sin encontrarla, o sin señalar con `nube: "drive"` → «Por clasificar» dice «Los documentos por clasificar solo se ven en el instituto.» (sin error ni aviso en Problemas). Se señala en Ajustes → Mantenimiento (`js/entrada-ajustes.js`). Su permiso se pide como el de las demás carpetas (`js/permisos-carpetas.js`, fila `entrada` de `js/comprobacion-entrada.js`). Clasificar, separar/unir, mandar a la papelera y devolver un suelto usan `Entrada.dir()`; `js/carpetas.js` mueve entre nubes distintas copiando y borrando. `App.E.sueltos` y `App.E.entradaNoEsta` los rellena `App.verAbiertos`. Demostración: `?entrada=1` o `?entrada=falta` (`js/demo/entrada.js`).

## Documentos firmados (5-nov-2026, fila 515, tema 392, `docs/515-DETECTAR-DOCUMENTOS-FIRMADOS.md`)

- Contar firmas: `PdfMargenes.contarFirmas(bytes)` (cada `/ByteRange`; sin ninguno y con `/Type /Sig`, 1). `PareceFirmado` sigue igual para «Preparar el documento» y «Ajustar tamaño». No comprueba validez ni quién firma.
- Dato y marca: `ficha.documentos[<número>].firmas`; `DocumentosDatos.anotar(asunto, número, { firmas: n })` (0 lo quita) o `{ firmasMinimo: n }` (nunca baja: sello y firma, registrado después). `DocumentosDatos.marcaFirmado` pone «Firmado» / «Firmado (N)» el primero de la línea (también con `soloCampos`, la mesa del hito). Los documentos antiguos sin número reciben la nota, no la marca.
- `js/documentos-firmados.js` (`DocumentosFirmados`): `contar`, `contarEn`, `sufijoDelAnterior` (« SIN FIRMAR», « CON n FIRMA(S)»), `alLlegar` (datos + nota `firmaDeDocumento` automática + aviso verde), `anotarJuntoAlSello`.
- «Ruta» (`js/ruta-copia.js`): `queHaLlegado(sello, firmas, previas)` → `registrado` (si trae firma, además se anota), `firmado`, `masFirmas`, `mismasFirmas` (decidido por la sesión: firma pero no más que antes → lo llegado se queda, anterior a previas «ANTERIOR», aviso ámbar), `sinFirmaSobreFirmado`, `sinSello`. Previas = firmas de la copia de `_copia-ruta` y de la ficha, la mayor.
- La pregunta del punto 7: el elemento de `_GESTOR/copias-ruta.json` lleva `duda: { firmas, desde }`; la copia sigue en `_copia-ruta`; la mirada salta esos elementos; hasta contestar se quita la marca del documento (`firmas: 0`). `RutaCopia.dudas(a)` y `RutaCopia.contestar(a, doc, quedarse)`: quedarse → el firmado vuelve (marca recuperada) y lo llegado a previas «DESCARTADO», sin nota; usar el nuevo → el firmado a previas «ANTERIOR» y nota «Sustituido el firmado…».
- Firmado con otro nombre (`js/ficha-firmas.js`, `#ficha-firmas` junto a `#ficha-sellos`): memoria por ordenador `firmas-mirados:<asunto>` (nombre|tamaño → firmas, ignorado); no se mira en asuntos de grupo ni los que traen sello (esos van por el aviso del sello). Salidas: «Es un documento nuevo» (cuadro de siempre), «Elige un documento…» (ocupa su nombre; anterior a previas), «No es de este asunto» (ignorado).
- Demo: cajita «Prueba tema 392 (fuera de la app)» con `&firmas=1` en la dirección de la demo (`js/demo/datos-firmas.js`, `Demo.firmas.simular(caso)`); prueba `pruebas/documentos-firmados.mjs`.

## Fecha de registro (fila 573, `docs/573-FECHA-DE-REGISTRO.md`)

Cada elemento de `documentos[n].registros` lleva `fecha` (AAAA-MM-DD) y `fuente` (`'sello'` o `'listado'`). Nunca se escribe a mano: al registrar con sello la toma de él (`registro.js`, `registro-sellado.js`); `FechaDeRegistro.repasar()` (tras registrar y tras cada `ControlRegistro.subir`) la rellena o corrige con el listado de Séneca, que manda sobre el sello. Se enseña como «Registro 26EM0123 · 03/11/2026» (`FechaDeRegistro.texto`: línea de documentos, mesa del hito). Plantillas: marca `{fecha de registro}`, del mismo documento que `{registro}` (que ahora también encuentra los documentos de nombre nuevo, por la ficha). Plazos: `plazo.base === 'registro'` («desde su registro»; sin `base` = «desde que se hace»): `js/fecha-de-registro-plazos.js`.

## Extracto de cada documento (fila 627, `docs/627-ASUNTO-Y-EXTRACTO.md`)

- Botón «Extracto» (`js/extracto-documento.js`, `ExtractoDocumento`) junto a «Ruta» en «Documentos de la carpeta» (`js/ficha-documentos-fila.js`) y en «Documentos» del hito (`js/hito-mesa-documentos.js`, hueco `.extracto-documento-lugar`). Copia `AsuntoExtracto.extractoDeDocumento(a, nombre)`: el extracto del tipo de documento (`extractosPorTipo`, en `plantillas.json`) o el general, con los datos del asunto y del documento (`Documentos.leerNombre`: tipo, fecha, número), con sus saltos de línea y el número del asunto al final; aviso «Extracto copiado». Sale en todos los documentos, también registrados, y con solo consulta se puede copiar. Un asunto sin número copia el nombre de la carpeta.
- El extracto propio de un tipo se cambia en Ajustes → Tipos de documento → ⋮ «Extracto de este tipo»; la tarjeta dice «Extracto propio» o «Extracto general». Detalle del asunto y del extracto: `docs/contexto/CORREO-Y-SENECA.md`.

## Documentos y tareas: «¿De qué tarea es?» y «sin tarea» (13-nov-2026, fila 638, `docs/638-VISTA-DEL-ASUNTO-HITO-Y-TAREAS.md`)

Todo documento del asunto cuelga de una tarea (`h.guionDocumento`, fila 522). `js/documento-a-tarea.js` (`DocumentoATarea`):
- **«+ Añadir documento»** de «Documentos de la carpeta»: tras la ventana de fichero y tipo, al pulsar «Guardar» y **antes de escribir nada**, la pregunta **«¿De qué tarea es?»** (capa propia `.capa.pt-capa`, encima de la ventana; `DocumentoATarea.preguntar`): el hito actual elegido, sus tareas de «Añadir documento» sin hacer y sin documento, y al final «Tarea nueva: «<tipo>»»; otro hito cambia las tareas; «Cancelar» no añade nada y deja abierta la ventana de fichero y tipo. `Documentos.abrir(a, { preguntarTarea: true })` → `documentos-guardar.js`. «Añadir» crea la tarea nueva (solo aquí, «Añadir un documento», con el nombre del **tipo**, nunca el del fichero) y la deja hecha con el documento colgado (`DocumentoATarea.colgar`: lo apunta al hito, `TareasConDocumento.asignar`, marca la tarea, `HitosRequisitos.marcarPorDocumento` y una línea en el registro con el hito).
- **El botón «Añadir documento» de una tarea** (y soltar un fichero en la zona de la siguiente tarea de añadir) pasa `tarea`: no pregunta, cuelga el documento de esa tarea y la marca.
- **«sin tarea»** (`DocumentoATarea.sinTarea`, se calcula al pintar, sin dato aparte): un documento de la carpeta que ninguna tarea de ningún hito tiene colgado (por clave de gemelo; se cuentan también las versiones en «_Previas») sale con la marca y «Colgar de una tarea» (`ficha-documentos-fila.js`; no en el índice del expediente; apagado si no hay hitos; en un asunto archivado, solo la marca). «Colgar de una tarea» (`DocumentoATarea.colgarDeCarpeta`): con tipo y fecha en el nombre, la pregunta directa (con «Colgar»; si estaba en otro hito pasa al elegido, `HitosSacarDocumento.mover`); sin ellos, antes «Cambiar el nombre» (`Documentos.abrir(a, { ponerNombre, colgar: true })`) y después la pregunta. Al colgar desaparece la marca y se apunta en el registro. Nadie está obligado; lo que entra por la bandeja o «Ver todo» (idea 634) sale «sin tarea».
- **Sin hitos**: «+ Añadir documento» sale apagado, con «Para añadir un documento, crea antes el hito.» (`FichaDocumentos.alCambiarLosHitos` repinta la carpeta cuando cambian los hitos). Ya no hay «Generar documento» en «Documentos de la carpeta» (`js/ficha-generar-documento.js` se quitó).


### Factura repetida (fila 810, 4-dic-2026)

`docs/810-FACTURA-REPETIDA.md`. `LectorDocumentos.analizar` devuelve además `factura: { numero, fecha, nif } | null` (`js/lector-factura.js`: solo si el texto trae «factura» y un NIF de empresa; sin OCR). `FacturasRepetidas.buscar(nif, num, fecha, registro, excepto)` (`js/facturas-repetidas.js`, pura) compara con `ficha.documentos[<nº>].factura` y `ficha.pedido.factura` de todo `App.E.registro.asuntos`; sin fecha en una de las dos, avisa igual («(sin fecha)»). La línea roja (`FacturasRepetidas.aviso`, `.factura-repetida`, el número del asunto abre el asunto) sale en «Por clasificar» (`js/documentos-sueltos-lector.js`), en la bandeja (`js/bandeja-adjuntos-lector.js`), en el cuadro del nombre (`js/documentos-factura.js`: casilla `#doc-factura-num` solo con tipo FACTURA, que se apunta en `datosParaLaFicha` y pasa a `ficha.pedido.factura.num` si estaba vacío) y en «Pedido y factura» (`#mf-repetida`, solo cuentan otros asuntos). El NIF guardado es el del tercero del asunto si lo lleva; si no, el leído del PDF. Pruebas: `factura-repetida.mjs`, `factura-repetida-bandeja.mjs`, `facturas-repetidas-buscar.mjs`, `lector-documentos.mjs`.

### La comunicación de la Ventanilla (fila 826, 4-dic-2026, `docs/826-COMUNICACION-DE-LA-VENTANILLA.md`)

`js/ventanilla-comunicacion.js` (`window.VentanillaComunicacion`). `emparejar(pdfs, ficha, candidatos)` (pura): un PDF con el registro de salida de un documento ya
registrado es la comunicación; dos PDF con el mismo registro de salida: el que más se parece al documento que hicimos (texto y número) es el documento, el otro la
comunicación (sin nada que comparar, el de más páginas). `alDetectar(a, detectados)` lo llaman `js/ficha-sellos.js` y la pasada de `js/hacer-este-hito-sello.js` antes
de preguntar «¿De qué documento es el registro?»; coloca el documento con `RegistroSellado.asociar` y renombra la comunicación a `AAMMDD COMUNICACION VENTANILLA <nº>.pdf`
(`documentos[nº].comunicacion`, línea del Registro con `Notas.sustituir` y botones `abrir`: «Abrir la comunicación», «Es el documento, no la comunicación» →
`cambiar`, que intercambia los nombres sin borrar). Ese nombre queda fuera de las tareas (`js/documento-a-tarea.js`). `asuntoDelRegistro(sello)` y `guardarSuelto`: en
«Por clasificar», un PDF con el registro de salida de un documento de un asunto abierto dice «Es de» su asunto, «por el registro» (`LectorDeSueltos.asuntoPorRegistro`,
`PropuestaDeAsunto.ordenar` con `porRegistro`). Límites: «Añadir documento» y soltar sobre la tarea no pasan por aquí; el cambio es un botón de la línea, no una entrada
del ⋮. Demo: `js/demo/datos-ventanilla-comunicacion.js` (tipo «RECLAMACIÓN VENTANILLA», tres asuntos). Prueba `pruebas/ventanilla-comunicacion.mjs`.

- Las ventanas de plantilla (documento y correo) solo se cierran al guardar: `js/cuadro-no-perder.js` (fila 1051; `faltan` y `alAceptar`, después de `U.preguntar`).
- Si un documento añade a una persona al asunto, la ficha se pone al día con `FichaNucleo.ponerAlDiaRelacionados` (fila 1056).
