# Papelera, archivar, atascos, índice del ARCHIVO y fichas huérfanas

Documento hijo de `docs/CONTEXTO.md` (fila 65, `docs/DOCUMENTOS-QUE-QUEPAN.md`, 19-sep-2026),
partido a su vez de `docs/contexto/ASUNTOS.md` en la fila 78 (por pasar de los 40 KB). Actualízalo
al tocar la papelera, archivar/reabrir, el índice del ARCHIVO o las fichas sin carpeta. Crear,
editar, la ficha de un asunto abierto y los duplicados están en `docs/contexto/ASUNTOS.md`. El
índice general, las reglas de código comunes y la tabla de ficheros del repositorio están en el
propio `docs/CONTEXTO.md`.

---

### La papelera

Nada se borra de verdad a la primera: se manda a una papelera compartida, de la que se puede
devolver a su sitio.

- **Dónde hay botón Borrar, y dónde no**: documento dentro de un asunto (ficha y "Gestionar
  documentos"), documento suelto, un asunto **abierto** desde su ficha (nunca desde la tarjeta,
  ni en el ARCHIVO), tipo de asunto, estado, tipo de documento, campo propio, y persona o
  empresa dada de alta a mano (nunca la que viene de Séneca). Botón siempre "Borrar"
  (`.boton-peligro`), el último de su fila.
- **La papelera**: carpeta `_GESTOR/PAPELERA` + índice `_GESTOR/papelera.json` (la más nueva
  arriba). Un fichero o carpeta se mueve a su propia subcarpeta `AAMMDD-HHMM <nombre>`, con
  `Carpetas.trasladar` / `Carpetas.moverFichero` (si la copia no sale completa, no se borra
  nada). Lo que no es fichero (tipo, estado, persona, nota…) no tiene carpeta: su dato se guarda
  entero en la ficha del índice. `papelera.json` se relee antes de escribir y entra en las
  copias de seguridad.
- **Comprobaciones antes de borrar**: un tipo de asunto no se borra si hay asuntos con ese tipo
  (se dice cuántos), y si tiene guía se avisa de que se va con él (se guarda en la papelera para
  poder devolverla junto con el tipo). Un estado no se borra si algún asunto lo tiene puesto. Un
  campo propio no se borra si está asociado a algún tipo (se dice a cuáles). Un tipo de
  documento se borra siempre. Una persona o empresa no se borra si tiene asuntos (se mira con
  `Duplicados.delTercero`), y solo si se dio de alta a mano.
- **Confirmación**: un solo cuadro, "¿Mandar a la papelera?", con el nombre en negrita. Un
  asunto abierto con documentos lleva un segundo cuadro "¿Seguro?" después del primero (nunca
  los dos a la vez).
- **Bloque Papelera de Ajustes** (el último): qué era, nombre, de dónde salía, quién y cuándo
  ("hace N días"), y botones **Devolver a su sitio** / **Borrar del todo** (con su propia
  confirmación). **La papelera se vacía sola** (fila 203, `docs/PAPELERA-SE-VACIA-SOLA.md`,
  `js/papelera-vaciado.js`): a los N días (90; Ajustes › El centro › «Días de aviso», en
  `ajustesAvisos.diasPapelera`), con aviso M días antes (7, `diasAvisoPapelera`). Cada fila dice
  «Se borra el 3-oct» (en rojo dentro del aviso). En Inicio, el trozo «N cosas se borrarán del todo
  el …» abre Herramientas › Papelera filtrada a esas (`Papelera.filtrarPronto`, «Ver toda la
  papelera» vuelve). Vaciado: al entrar y una vez al día (por `Gestor.alRefrescar`, sin guardado en
  marcha), de una en una y releyendo `papelera.json` antes de cada una; si falla (Dropbox lo tiene
  cogido) se deja para el día siguiente, y aviso ámbar a los tres días fallando (`localStorage`).
  Constancia: `_GESTOR/papelera-borrados.json` (`{ borrados: [{ nombre, queEra, deDonde, entroEl,
  borradoEl, como: 'automatico'|'a mano', quien }] }`, sin contenido, con copia de seguridad),
  desplegable «Borrados del todo (N)» con buscador y «Vaciar el registro de antes de <hace 2
  años>». `borrarDelTodo(ficha, como)` ya no traga errores que no sean «no está».
- **Buscador de la papelera** (fila 172, 26-sep-2026, docs/PAPELERA-BUSCADOR.md): caja encima de
  la lista (`#buscar-papelera`), filtra mientras se escribe, sin botón. Palabras sueltas, en
  cualquier orden y sin tildes ni mayúsculas (`U.normalizar`), como el buscador de asuntos: una
  ficha se queda si su texto (nombre, qué era, de dónde salía, quién y la fecha —"hace N días" y
  también `AAMMDD`/`dd/mm/aaaa`, para que "2609" o "26/09" encuentren lo de ese día—) contiene
  TODAS. Contador junto a la caja ("12 de 85"; solo el total sin nada escrito). Vacío el
  filtro: "Nada en la papelera con esas palabras." El aviso ámbar de más de 30 días y su botón
  de borrar todo de golpe siguen actuando sobre la papelera entera, nunca sobre lo filtrado (el
  botón lo deja dicho si hay un filtro puesto). Lo escrito se conserva al repintarse la lista
  (`U.conservandoLoEscrito`, envolviendo todo `#bloque-papelera`). No busca dentro del contenido
  de los documentos borrados, y no toca `_GESTOR/papelera.json`: es solo de pantalla. Vive en
  `js/papelera-ajustes.js`.
- **El mismo aviso, también en "Asuntos abiertos"** (19-sep-2026, fila 68, 3): antes solo se veía
  entrando a propósito en Ajustes. `js/avisos-que-faltan.js` pinta una línea junto a
  `#panel-avisos`/`#panel-frescura` con cuántas cosas son y cuánto ocupan de verdad en disco
  (`Papelera.tamanoDeViejas`, que solo se llama aquí, nunca al pintar la lista entera de la
  papelera). Sin botón para quitarlo sin decidir: lleva a Ajustes → Mantenimiento, al mismo
  bloque de siempre. Se repinta al envolver `App.verAbiertos` (no en cada tecla del buscador,
  que llama a `window.Gestor.alRefrescar` mucho más a menudo y esto cuesta disco).
- **Devolver a su sitio**: si el asunto de un documento ya no existe, se ofrece "Por
  clasificar". Si ya hay algo con ese nombre en el destino, no se pisa nada.
- **El rastro**: al mandar/devolver un documento desde un asunto, se anota una nota
  (`Notas.anadir`). Un asunto entero no tiene dónde apuntarlo: el rastro es la ficha de
  `papelera.json`.
- Vive en `js/papelera.js` (`window.Papelera`), cargado tras `js/dni.js` y antes de
  `js/inicio.js`. Documento suelto y persona dada de alta a mano lo llevan por envoltura
  (`App.tarjetaSuelto`, `App.verFicha`); donde el botón va dentro de una función privada, se ha
  tocado el fichero directamente.

Se comprueba con `pruebas/papelera.mjs` y, el buscador, con `pruebas/papelera-buscador.mjs`.

### Archivar cuando el destino ya existe

Fila 32 de `docs/COLA.md`, 17-sep-2026: le bloqueó un asunto real. `Carpetas.trasladar` crea la
carpeta de destino y copia dentro; si algo falla a mitad (Dropbox sincronizando, un fichero
bloqueado), **ahora limpia esa carpeta a medias** antes de lanzar el error (`try/catch` alrededor
de la creación, la copia y la comprobación de la cuenta) — antes se quedaba tal cual, y el
siguiente intento de archivar ese asunto encontraba "ya hay una carpeta con ese nombre" y no
podía salir de ahí nunca.

Si el destino ya existe **de verdad** (un archivado de antes de este arreglo, que se quedó a
medias), `Carpetas.fusionarEn(padreOrigen, nombre, padreDestino, nombreDestino)` junta las dos
carpetas en vez de fallar: recorre el origen con sus subcarpetas, un fichero que no está en el
destino se copia, uno que está con el mismo tamaño se da por copiado, y uno con distinto tamaño
se copia al lado con `" (2)"`, `" (3)"`… antes de la extensión, sin pisar nunca nada. Solo si al
final cada fichero del origen aparece de verdad en el destino (con su nombre o con el sufijo, y
el mismo tamaño) se borra el origen, con `removeEntry` directo: no se envuelve en `js/papelera.js`
porque viviría en el sentido contrario (`Papelera` ya depende de `Carpetas`) y no hay ahí ninguna
función pública que valga (`mandarAsunto` es del registro de un asunto que se está borrando, no
de un origen ya fusionado). `Carpetas.trasladar`/`mover`/`renombrar` **no cambian**: si el destino
existe, siguen fallando; solo `App.cerrarAsunto` y `App.reabrirAsunto` (`js/asuntos-archivar.js`,
sacado el mismo día de `js/documentos-sueltos.js` por pasar de 400 líneas) miran primero si el
destino ya existe y, si es así, avisan en el propio cuadro de confirmación (mismo botón, sin
preguntar nada más) y usan `fusionarEn`. `js/asuntos-archivar.js` va cargado justo después de
`js/documentos-sueltos.js` y antes de `js/relacionados.js`/`js/hitos-archivo.js`, que envuelven
esas dos funciones.

**`Carpetas.existeFichero`/`Carpetas.nombreLibreConSufijo`** (usadas internamente por
`fusionarEn` desde siempre) se exportan también desde la fila 75
(docs/HUECOS-ENCONTRADOS-FILA-69.md, 1): `js/unir-asuntos.js` las reutiliza para el mismo
renombrado con sufijo cuando un documento choca de nombre al unir dos asuntos (ver "Que no se
dupliquen los asuntos", más arriba), en vez de tener su propia copia de la misma cuenta.

Se comprueba con `pruebas/archivar-fusion.mjs`, sin navegador.

### Los atascos al archivar: mensajes en castellano y carpetas movidas

Fila 45 de `docs/COLA.md`, 17-sep-2026: un asunto real seguía sin poder archivar después de la
fila 32, con "No se ha podido archivar: A requested file or directory could not be found..." — un
`NotFoundError` del navegador, en inglés, porque `App.cerrarAsunto` enseñaba `e.message` sin
traducirlo.

- **`U.mensajeDeError(e)`** (`js/util.js`), un solo sitio para traducir por `e.name`:
  `NotFoundError`, `NotAllowedError`, `NoModificationAllowedError`/`InvalidStateError`,
  `QuotaExceededError` y `AbortError` salen en castellano; cualquier otro (los nuestros) se
  devuelve tal cual. Lo usan `App.cerrarAsunto` y `App.reabrirAsunto` en su `catch`.
- **Los temporales de sincronización no cuentan ni se copian**: `Carpetas.contarFicheros`,
  `copiarDentro` y `fusionarDentro` (`js/carpetas.js`) se saltan todo lo que
  `esCarpetaTemporalDeSincronizacion` reconozca, para que la cuenta de origen y la de destino
  hablen de lo mismo (antes, un `.tmp` o un `desktop.ini` de Dropbox podía descuadrar la
  comprobación "llegados !== esperados" y deshacer un traslado sin motivo real).
- **Un fichero que se esfuma a mitad de copia** (`leerFicheroParaCopiar`, usada por `copiarDentro`
  y por la fusión): si `getFile()` lanza `NotFoundError`, se reintenta una vez tras esperar un
  segundo; si sigue sin estar, el error dice su nombre, en castellano, y no se borra nada.
- **La carpeta ya no está donde se esperaba**: `App.cerrarAsunto` mira primero, dentro del `try`,
  si la carpeta sigue en Asuntos abiertos (`Carpetas.existe`). Si no está, pero sí está en
  `ARCHIVO/categoría/tercero`, es que el archivado ya se hizo: no copia nada, pone la ficha al día
  (estado, categoría, tercero, `cerradoEl` solo si no lo tenía, y los ficheros contados en el
  destino) y avisa en verde. Si no está en ningún sitio, avisa en ámbar pidiendo pulsar Recargar
  (clase CSS nueva `.mensaje.ambar` en `css/estilos.css`, con `--ambar-linea`; antes `U.aviso` solo
  tenía `malo`/`bueno`). `App.reabrirAsunto` hace lo mismo con `a.padre` (el manejador de carpeta
  guardado al pintar ARCHIVO, o al montarlo a mano desde el correo o Por clasificar, que puede
  estar viejo): si `a.padre` no sirve, recalcula con
  `Carpetas.bajar(App.E.archivo, [ficha.categoria, ficha.tercero], false)`; si tampoco aparece ahí
  pero ya está en Asuntos abiertos, se da por reabierto sin copiar nada; si no aparece por ningún
  lado, el mismo aviso ámbar.

Se comprueba con `pruebas/archivar-atascos.mjs`, en navegador de verdad (reutiliza el disco de
mentira de `pruebas/navegador.mjs`), con los seis escenarios del documento.

### Archivar mide antes la ruta y dice dónde falla (fila 265, 5-oct-2026)

`App.cerrarAsunto` (`js/asuntos-archivar.js`), justo antes de preguntar «Archivar el asunto», llama a
`ArchivarCabe.medir` (`js/archivar-cabe.js`): la ruta que tendrá cada documento en
`<Dropbox>/<ARCHIVO>/<categoría>/<tercero>/<asunto>/…` (`Nombres.largoEnArchivo`, tope 259; +7 por fichero, el
temporal `.crswap` de Chrome; los que `Carpetas.noSeCopia` no copia, fuera). Sin ruta de ARCHIVO conocida, o si la
carpeta ya no está en Asuntos abiertos (siguen los avisos de siempre), no mide. Todo cabe: el cuadro de siempre.
Algo no cabe: no se mueve nada y sale **«No cabe en el archivo»** (ancho) con solo esos documentos, cada uno con su
caja (nombre sin extensión), «Sobran N»/«Cabe» y su motivo si no vale (vacío, caracteres de Windows, repetido en la
carpeta, o pierde el número `D26-…`); «Acortar y archivar» se enciende cuando todos caben y valen. Cambia los
nombres de uno en uno con `DocumentoRenombrar.renombrar` (`js/documento-renombrar.js`: fichero + `pendientesRegistro`
+ en `hitos.json` `documentos`, `requisitos[].documento` y `guionHecho[].documento`; los de una subcarpeta, solo
el fichero), vuelve a medir y archiva sin preguntar otra vez. Si ni un documento de 30 caracteres cabe, el cuadro
no tiene cajas y lleva a «Cambiar el asunto» (`App.editarAsunto`). En lote (`App.E.archivarSinPreguntar`: reparto
de un PDF y «Por liquidar») el asunto que no cabe se queda y `ArchivarCabe.avisarLote` da un solo aviso ámbar.

Si archivar o reabrir falla, el aviso rojo dice el paso y el fichero: `js/carpetas.js` cuelga del error `paso`,
`fichero` y `destino` (`Carpetas.marcar`) sin cambiarle el `name`, y `mensajeDeFallo` monta la frase
(«…ha fallado al copiar «X.pdf». …»). `NotFoundError` al crear o escribir en el destino dice «Windows no deja crearlo
ahí…». «No se ha movido nada» solo si es verdad; si la limpieza falla (`limpiezaFallida`) o fue una fusión
(`copiaAMedias`): «Puede haber quedado una copia a medias… al repetir, se juntan.» Pruebas:
`pruebas/archivar-no-cabe.mjs`. La causa del aviso original (`NotFoundError` sin más) sigue sin confirmarse.

### La carpeta archivada, con el nombre más corto (fila 648, 13-nov-2026)

Al archivar un asunto con número, `App.cerrarAsunto` calcula `nombreEnArchivo` (`ArchivoNombreCorto.paraArchivo`): el
nombre sin la persona del final. Lo usa para medir la ruta (`ArchivarCabe.medir` 5.º parámetro), para el cuadro
«Archivar el asunto» (debajo de adónde va, «Allí se llamará:»), para «ya existe / ya archivada» (mira las dos formas) y
para mover la carpeta (`ArchivoNombreCorto.trasladarComo`: copia con el otro nombre; con el mismo nombre es
`Carpetas.mover` de siempre). El índice del ARCHIVO, el índice del expediente y la nota de los relacionados llevan el
nombre corto; la ficha sigue por su clave de siempre (`actualizarIndiceAlArchivar(…, claveFicha)`) y los envoltorios
que buscan la carpeta con esa clave (`hitos-archivo.js`, `ficha-archivo.js`) usan `ArchivoNombreCorto.deArchivo`.
Reabrir: ver `docs/contexto/NOMBRES-FIJOS.md`. «Acortar las carpetas del archivo» (Herramientas,
`js/archivo-acortar.js`) recorre `ARCHIVO/<categoría>/<persona>/`, cuenta las de número con la persona detrás y las
renombra de una en una (`ArchivoNombreCorto.acortarUna`: renombra, cambia la entrada del índice, las notas de los
relacionados, encargos y actividades; las que fallan se quedan como estaban y se dicen al final).

### Archivar desde la ficha, sin avisos de más (fila 90, 21-sep-2026)

`docs/ARCHIVAR-SIN-AVISOS-FALSOS.md`. Al archivar un asunto desde su propia ficha (no desde la
tarjeta de la lista) salían dos avisos rojos sobrantes, aunque el archivado en sí salía bien:

- **"Este asunto ya no está en Asuntos abiertos: puede que se haya archivado o borrado desde el
  otro ordenador."** `App.cerrarAsunto` llama a `App.verAbiertos()` al terminar, que reengancha la
  ficha abierta (`App.reengancharFicha`, `js/ficha-asunto.js`); como el asunto ya no está en la
  lista (lo acaba de archivar este mismo ordenador), confundía su propio archivado con uno ajeno.
  Arreglo: `App.E.recienArchivados` (`js/nucleo.js`), un conjunto en memoria donde
  `App.cerrarAsunto` apunta la clave justo antes de llamar a `App.verAbiertos()`;
  `App.reengancharFicha` lo consulta primero y, si está, vuelve a la lista sin avisar (y borra la
  marca: es de un solo uso).
- **"...pero no he podido guardar su ficha en la carpeta: An operation that depends on state
  cached..."**, en inglés. La envoltura de `App.cerrarAsunto` en `js/ficha-archivo.js` escribe
  `_ficha.json` justo después de mover la carpeta, y Dropbox a veces todavía está sincronizando esa
  misma carpeta en ese instante (`InvalidStateError`/`NoModificationAllowedError`). Dos arreglos:
  - **`Carpetas.escribirTexto`/`escribirBytes`** (`js/carpetas.js`) reintentan solas con
    `Reintentar.escritura` (`js/reintentar-escritura.js`, cargado justo antes): un intento normal
    más hasta tres reintentos, con 0,5 s/1 s/2 s de espera por delante de cada uno, pidiendo de
    nuevo el manejador del fichero en cada intento (nunca reutiliza uno viejo). Cualquier error que
    no sea de sincronización se lanza a la primera. Como `Copias.guardar`, `guardarJson` y
    `_ficha.json` pasan todos por ahí, esto arregla de una vez toda escritura de la aplicación.
    Desde la fila 92 lo llaman a través de `conReintento(intento)`: si `window.Reintentar` no
    está cargado, escriben sin reintento en vez de fallar con «Reintentar is not defined» (que
    dejaba la aplicación sin poder guardar nada). `pruebas/scripts-cargados.mjs` lo comprueba, y
    además que todo `js/*.js` tiene su `<script>` en `index.html`.
  - Si aun así los reintentos se agotan, la envoltura de `js/ficha-archivo.js` distingue ese caso
    (`Reintentar.esErrorDeSincronizacion(e)`) y avisa en **ámbar**, en castellano, diciendo que no
    se ha perdido nada (la clave sigue en `asuntos.json`: el borrado va después de escribir
    `_ficha.json`, así que si la escritura falla no llega a borrarse) y que "Poner en orden las
    fichas del ARCHIVO" (Ajustes → Mantenimiento) la recogerá sola. Cualquier otro error sigue en
    rojo, con `U.mensajeDeError(e)` en vez de `e.message` (también arreglado en la envoltura de
    `App.reabrirAsunto`, aunque ahí no hacía falta el aviso ámbar).

Se comprueba con `pruebas/archivar-sin-avisos-falsos.mjs`, en navegador de verdad: archivar desde
la ficha abierta sin el aviso de "otro ordenador"; Dropbox fallando dos veces y saliendo bien a la
tercera, sin ningún aviso de más; y Dropbox fallando todo el rato, con el aviso ámbar y la ficha
todavía en `asuntos.json`.

### El índice del ARCHIVO

Fila 44 de `docs/COLA.md`, 17-sep-2026, `docs/BUSCADOR-ARCHIVO-INDICE.md`. Antes, `App.verArchivo`
recorría el archivo entero (categoría → tercero → asunto) cada vez que se entraba, y buscaba con
`indexOf` sobre un solo texto. Ahora hay un índice guardado, `_GESTOR/indice-archivo.json` (ver la
tabla de ficheros), y la búsqueda es por palabras sueltas.

- **`js/archivo-indice.js`** (`window.IndiceArchivo`) es el módulo del índice: se lee y se escribe
  **directo con `Carpetas`, nunca con `Copias.guardar`**, igual que `js/presencia.js` — fuera de
  las copias de seguridad, la papelera y la fusión de conflictos, porque se puede rehacer entero en
  cualquier momento.
  - `construir(onProgreso)` recorre el archivo entero una vez y devuelve el índice sin guardarlo
    (`onProgreso(categoria, total)` por categoría, para la línea de estado). De paso detecta los
    asuntos **descolocados**: una carpeta justo debajo de la categoría cuyo nombre parece un asunto
    (`Nombres.leer` le saca fecha y tipo) entra con `tercero: ''` y `sueltoEn: 'bajo la categoría'`;
    una que no parece asunto se mira un nivel más adentro por si esconde uno (cuatro niveles o
    más), con `sueltoEn` a la ruta donde se encontró. No se mueve nada, solo se señala.
  - `guardar(indice)` relee el disco y fusiona por nombre de carpeta antes de escribir, como
    `Grupos.guardar`: lo que hubiera en disco y no esté en lo recién construido (el compañero
    archivó algo desde el otro ordenador mientras tanto) se suma.
  - `anadirEntrada(entrada)`/`quitarEntrada(nombre)` tocan una sola entrada sin reconstruir nada;
    silenciosas si el índice todavía no existe.
  - `recuentoActual()` es el recuento barato del punto 6.2: solo categorías y carpetas de tercero
    (un nivel), para comparar con el `recuento` guardado sin recorrer los asuntos.
  - `textoDeBusqueda(entrada, conNotas)` junta lo del índice (nombre, categoría, tercero, ruta,
    tipo, curso, grupo, documentos, registros de Séneca) con los pocos campos de la ficha que la
    propia entrada ya guarda desde la fila 64 (ver más abajo): situación, vía y su dato, quién lo
    pidió, relacionados y campos propios. Desde la fila 73 (`docs/BUSCAR-EN-LAS-NOTAS.md`,
    19-sep-2026) la entrada también guarda `notas` (el texto de las notas del asunto, recortado a
    2.000 caracteres por `Notas.textoParaBuscar`, ver "Notas" más abajo) y `textoDeBusqueda` lo
    incluye salvo que se llame con `conNotas` a `false` (así `App.pintarArchivo` puede calcular,
    aparte, un texto sin notas para saber si una coincidencia viene de una nota). Ese cambio subió
    `VERSION` de `IndiceArchivo` de 1 a 2, y la fila 74 (`docs/CUENTAS-DE-FIN-DE-CURSO.md`, ver
    "La pantalla Cuentas" en `docs/contexto/HITOS-Y-GUIAS.md`) la subió a 3 al añadir
    `reconocido`, `loPideCategoria`, `loPideRelacion`, `abiertoEl` y `cerradoEl` a cada entrada:
    cada subida de `VERSION` deja sin esos campos a un índice guardado con la versión vieja, que
    se reconstruye solo (mismo aviso "El índice no está hecho" de siempre). Normalizado una vez.
  - Desde la fila 135 la entrada lleva `reservado` solo si la ficha lo trae (`true`/`false`); sin
    él manda el tipo, así que no hizo falta subir `VERSION`. `App.verArchivo` lo pasa a la ficha
    de la tarjeta, y un reservado tapado solo se busca por su nombre (ver «Asuntos reservados» en
    `docs/contexto/ASUNTOS.md`).
  - Desde la fila 136 también `archivadoEl` (AAAA-MM-DD, de `cerradoEl`) y `conservarHasta`, solo
    si la ficha los trae; tampoco subió `VERSION`. Ver «El plazo de conservación», más abajo.
  - `resolverHandle(entrada)` calcula el manejador real de una carpeta a partir de lo que el índice
    sabe (categoría, tercero, ruta, `sueltoEn`): el índice no puede guardar manejadores en un JSON.
- **`App.verArchivo`** (`js/archivo-personas.js`) lee el índice; si no existe, está roto o es de
  otra versión, cae al mismo recorrido de disco de siempre (`IndiceArchivo.construir()`, sin
  guardarlo) y avisa "El índice no está hecho."; si el recuento barato no cuadra con el guardado,
  enseña el índice igual y avisa "El índice puede no estar al día." — nunca se reconstruye sola.
  Desde la fila 175 (`docs/PERSONAS-ARCHIVO-Y-MENU.md`, punto 3) el aviso lleva un botón de verdad
  ("Reconstruir el índice") en vez de solo texto con pinta de botón, y `App.ir` llama a
  `App.verArchivo` solo, sin pulsar nada, la primera vez que se entra en 'archivo' en la sesión
  (`App.E.archivoVisitado`, en `js/nucleo.js`; `App.E.listaArchivo` no sirve de bandera porque nace
  a `[]`). Los botones **"Actualizar"** y **"Reconstruir el índice"** viven ahora en el menú de tres
  puntos (`U.menuDeAcciones`) a la derecha del buscador, con los mismos textos y el mismo
  comportamiento; `App.reconstruirIndiceArchivo(boton)` acepta el botón que lo llamó (el del menú o
  el del aviso) para el "Guardando…" de `U.mientrasGuarda`. Llama a `IndiceArchivo.construir()` +
  `guardar()`; si algo falla a mitad, no se escribe nada a medias.
- **`App.pintarArchivo`** ya no usa `indexOf`: normaliza lo escrito, lo parte en palabras, y un
  asunto sale si tiene TODAS en su `busca` (calculado una vez al cargar el índice, no en cada
  tecleo). Sin resultados: "Ningún asunto archivado tiene todas esas palabras." Desde la fila 73,
  `App.verArchivo` guarda también `buscaSinNotas` (con `textoDeBusqueda(entrada, false)`) y
  `notasTexto`; con eso, `App.pintarArchivo` calcula para cada resultado
  `a._fragmento = App.fragmentoDeNota(a, palabras)`, y `App.tarjetaAsunto` enseña ese trocito de la
  nota (con la palabra buscada resaltada) SOLO cuando la coincidencia venía de una nota y no del
  resto de campos — así se ve "por qué" ha salido ese asunto. Igual en Asuntos abiertos
  (`js/asuntos-lista.js`, `App.verAbiertos`/`App.pintarAbiertos`), que de paso pasó a buscar
  palabra a palabra en cualquier orden (antes comparaba la frase entera con `indexOf`, sin contar
  las notas). La lógica de qué trocito enseñar vive en `js/notas.js`: `textoParaBuscar(ficha)`
  junta y recorta a 2.000 caracteres el texto de las notas de un asunto; `fragmentoDeBusqueda`
  saca la ventana de palabras alrededor de la que coincide; `fragmentoSiSoloEnNota` decide si hace
  falta enseñar fragmento (compara `busca` contra `buscaSinNotas` palabra a palabra). Se comprueba
  sin navegador en `pruebas/buscar-en-notas.mjs`.
- **`js/asuntos-archivar.js`** da de alta y de baja el índice sin reconstruirlo entero:
  `App.cerrarAsunto` añade la entrada (con `actualizarIndiceAlArchivar`) justo después de que el
  traslado haya salido bien, en los dos sitios donde puede acabar archivado (el normal y el "ya
  estaba archivado"); `App.reabrirAsunto` la quita (`actualizarIndiceAlReabrir`) y **ya no llama a
  `App.verArchivo`**: con el índice al día, basta repintar `App.E.listaArchivo` en memoria.
- Las tarjetas del ARCHIVO no traen manejador de carpeta: `js/archivo-personas.js` envuelve
  `App.verDocumentos` para resolverlo con `IndiceArchivo.resolverHandle` justo antes de abrirlo.
  "Reabrir" no hace falta tocarlo: `App.reabrirAsunto` ya sabía recalcular la carpeta cuando
  `a.padre` faltaba o estaba viejo (fila 45, más arriba).

Se comprueba con `pruebas/archivo-indice.mjs`, en navegador de verdad con el disco de mentira de
`pruebas/navegador.mjs`, con los nueve escenarios del documento; la carga sola al entrar, en
`pruebas/personas-archivo-y-menu.mjs` (fila 175, punto 3).

### El índice del ARCHIVO, partido por curso académico (fila 177, 26-sep-2026)

`docs/ARCHIVO-POR-CURSO-Y-RUTAS.md`. Con unos 50 asuntos abiertos y más de 200 archivados en cuatro
días, el archivo crece varios miles por curso: un solo `indice-archivo.json` con todos los asuntos
juntos, reescrito entero cada vez que se archiva algo, acabaría pesando varios megabytes.

- **`_GESTOR/indice-archivo.json`** (`IndiceArchivo.FICHERO_RESUMEN`) es ahora un **resumen
  pequeño**: `{ version, hechoEl, hechoPor, cursos: ['2026-27', '2025-26', …], recuento }`. Es lo
  único que se lee al entrar en el ARCHIVO.
- **`_GESTOR/indice-archivo/<curso>.json`** (`IndiceArchivo.CARPETA`), un fichero por curso
  académico, lleva el índice de verdad de ese curso: `{ version, hechoEl, hechoPor, asuntos }`,
  con la misma estructura de entrada de siempre (ver `entradaDe`, arriba).
- **El curso de un asunto** sale de las seis primeras cifras de su nombre de carpeta (AAMMDD), con
  la misma cuenta de siempre (`U.cursoDeFecha`: 1 de septiembre a 31 de agosto). Sin fecha
  reconocible, el curso actual. `IndiceArchivo._cursoDeNombre` lo calcula (privado, solo para
  `archivo-indice-construir.js` y las pruebas).
- **`leerDisco(opciones)`**: sin argumentos, solo el curso ACTUAL; `leerDisco({ curso: '2025-26'
  })`, uno concreto; `leerDisco({ todos: true })`, todos los cursos juntos (misma forma que antes:
  un solo array `asuntos`, más `cursos` y, si se ha pedido un curso, `curso`). Piden `todos: true`
  a propósito, porque necesitan verlo todo: Cuentas (`js/cuentas.js`, que ya tiene su propio
  selector de curso, sobre lo ya cargado), fichas huérfanas (`js/fichas-huerfanas.js`), las
  sugerencias de "Por clasificar" del mismo tipo (`js/documentos-sueltos-sugerencias.js`), un
  relacionado archivado (`js/relacionados-archivar.js`), quién ya tiene un asunto de un tipo
  (`js/repartir-crear.js`, `App.contarAsuntosConTipo` en `js/ajustes.js`) y el plazo de conservación
  (`js/conservacion.js`). Un curso sin ningún archivado todavía (empieza el curso) no es un índice
  roto: `asuntos` sale vacío.
- **`anadirEntrada`/`quitarEntrada`** escriben SOLO el fichero del curso que les toca (calculado del
  propio nombre): archivar ya no reescribe miles de entradas de otros cursos.
- **`guardar(indice)`** (lo que devuelve `construir()`, todos los cursos juntos) lo parte por curso
  al escribir, releyendo y fusionando cada fichero de curso por separado, igual que antes se hacía
  con el fichero entero.
- **Migración sin manos**: si al leer el resumen resulta que todavía es el formato antiguo (trae
  `asuntos` en vez de `cursos`), `leerDisco` lo parte solo la primera vez que se entra
  (`migrarSiHaceFalta`), dentro de la misma fila de guardado que todo lo demás del índice. El
  fichero viejo se aparta a `_GESTOR/copias/indice-archivo-antiguo-AAMMDD.json` antes de sustituirlo.
  Si el otro ordenador todavía lleva la aplicación vieja y vuelve a escribir el formato antiguo
  encima, la siguiente lectura lo vuelve a partir: no se pierde nada, el índice siempre se puede
  rehacer entero con "Reconstruir el índice".
- **Pantalla ARCHIVO**: un desplegable "Curso: 2026-27 ▾" (`#selector-curso-archivo`, en la cabecera,
  junto al buscador) con los cursos del resumen (más el curso actual, por si aún no tiene nada
  archivado) y una última opción "Todos los cursos". Por defecto, el curso actual
  (`App.E.cursoArchivo`, `undefined` = el actual, `''` = todos). El buscador sigue buscando dentro
  de lo cargado, sin releer nada. La ficha de una persona ("Sus asuntos", fila 175) no pasa por el
  índice: recorre su carpeta directamente y sigue viendo todos sus archivados, de cualquier curso.
- El índice sigue **fuera de los dieciocho** ficheros protegidos, por el mismo motivo de siempre: se
  reconstruye entero cuando haga falta, así que ni la subcarpeta `indice-archivo/` ni el resumen
  necesitan copia de seguridad, papelera ni fusión de conflictos.

Se comprueba sin navegador en `pruebas/archivo-por-curso.mjs` (migración, `anadirEntrada` por
curso, y los topes de `Nombres.topes()`, más abajo); `pruebas/archivo-indice.mjs` y
`pruebas/plazo-de-conservacion.mjs` se actualizaron para el nuevo formato (fechas calculadas desde
`U.cursoActual()`, nunca a mano, y `leerDisco({ todos: true })` donde hace falta ver más de un
curso).

### El tope de largo cuenta la ruta completa (fila 177, 26-sep-2026)

`Nombres.TOPE_ASUNTO` (150) y `Nombres.TOPE_DOCUMENTO` (120) miraban solo el nombre. La ruta real de
un documento archivado es `<Dropbox>/<ruta de ARCHIVO>/<CATEGORÍA>/<tercero>/<asunto>/Versiones
previas/<documento>.pdf`, y puede pasar de los 260 caracteres que Windows deja sincronizar sin
avisar.

- **`Nombres.topes(tercero, categoria)`** (`js/nombres-topes.js`, cargado justo después de
  `js/nombres.js`) calcula el hueco de verdad a partir de: la parte de dentro de Dropbox de la
  carpeta ARCHIVO (`RutaCarpetas.comunConocido('archivo')`, de `_GESTOR/rutas.json`; es la que
  manda, por ser la más larga), dónde está Dropbox en este ordenador (`localStorage`, o 45
  caracteres por defecto), la categoría (la más larga de `Nombres.CATEGORIAS` si no se conoce ya) y
  el tercero, si se conoce. Tope total: 240. **Sin `rutas.json` señalado todavía** (nadie ha abierto
  el botón "Ruta" ni Ajustes → El centro desde que se creó, y ahora también se lee ya de entrada al
  iniciar sesión, `js/nucleo.js`), da los fijos de siempre, tal cual.
- **`Nombres.montarAsunto`/`montarDocumentoAjustado`** usan `Nombres.topes()` en vez de las
  constantes fijas, y devuelven además `noCabe: true` cuando, ni recortando el texto libre por
  completo, el nombre cabe en el tope (nunca se recorta la fecha, el tipo, el año académico, el
  grupo ni el tercero). `Nombres.avisoRecorte(el, recortado, noCabe)` pinta el aviso ámbar de
  siempre, o uno rojo ("El nombre no cabe en la ruta de Dropbox: acorta el texto.") si `noCabe`.
- **Se avisa y no se deja crear**: Nuevo asunto (`js/asuntos-nuevo-crear.js`), editar un asunto
  (`js/asuntos-editar.js`) y poner nombre a un documento (`js/documentos-guardar.js`) apagan su
  botón de guardar y comprueban `noCabe` otra vez justo antes de escribir nada, por si el botón no
  se hubiera apagado a tiempo.

Se comprueba sin navegador en `pruebas/archivo-por-curso.mjs` (sin `rutas.json`: los topes fijos;
con una ruta larga y un tercero largo: el tope baja y el nombre se recorta; con un tercero tan largo
que ni así cabe: `noCabe`).

### Archivar sin preguntar (fila 141)

`App.E.archivarSinPreguntar = true` hace que `App.cerrarAsunto` no pida confirmación: solo lo usa
«Repartir entre terceros» (`js/repartir-crear.js`), que archiva muchos de golpe ya confirmados en su
resumen, y lo vuelve a poner a `false` al terminar cada uno. Todo lo demás del archivado (índice,
ficha a su carpeta, índice del expediente) funciona igual.

### El índice del expediente (25-sep-2026, fila 137, `docs/INDICE-DEL-EXPEDIENTE.md`)

`js/indice-expediente.js` (`IndiceExpediente`) hace `000 ÍNDICE DEL EXPEDIENTE.pdf` dentro de la
carpeta del asunto, con pdf-lib (`PdfHerramientas.cargarPdfLib`), A4: el centro, la carpeta, tipo,
tercero, apertura y archivo; tabla Nº · Fecha · Registro · Documento · Páginas (del nombre del
fichero; páginas solo de los PDF), por fecha y nombre; los «SIN SELLAR» marcados; pie con quién y
cuándo, y «Página i de n». Helvetica solo escribe WinAnsi: lo demás sale como «?».

- **Al archivar** (`App.cerrarAsunto`, después de apuntar el cierre): si falla, ámbar y el asunto
  queda archivado. **En el menú de la ficha** (abierto o archivado): «Índice del expediente», que lo
  rehace y lo abre en el visor. Si ya había uno, el viejo va a la papelera
  (`Papelera._interno.mandarFichero`, sin nota en el asunto).
- **No es un documento** (`es(nombre)`, `fuera(lista)`): se ve en la lista de la ficha
  (`.ficha-documento-indice`) pero no cuenta en su círculo ni en el resumen, no lleva «Registrar»,
  no se asocia a hitos (`js/hitos-documentos.js`, `js/hitos-documento-menu.js`), no entra en los
  `documentos` del índice del ARCHIVO ni en la lectura de sellos (`js/registro-sellado.js`).

### El plazo de conservación (25-sep-2026, fila 136, `docs/PLAZO-DE-CONSERVACION.md`; fila 845)

Cada tipo puede llevar `conservarAnios` (entero) y `tablaValoracion` (texto): solo avisan los tipos con las dos cosas, puestas
en «Datos del tipo» («Conservar ___ años desde el fin del trámite», «Tabla de valoración: ___»). `js/conservacion.js`
(`Conservacion`) recorre el índice del ARCHIVO: un cerrado ha cumplido si `finTramite + conservarAnios` (o su
`conservarHasta`, que manda) es anterior a hoy. `finTramite` (`js/conservacion-fin-tramite.js`, `FinTramite`) es el día más
reciente de lo enviado, registrado o fechado en sus documentos, sin pasar del cierre; sin documentos con fecha, el cierre;
sin cierre, la fecha del nombre (aprox.). Se apunta al cerrar (`asuntos-archivar.js`), se corrige con el lápiz de la ficha del
asunto cerrado (`finTramiteAMano`) y a los de antes se lo pone `FinTramitePasada` una sola vez. **Nunca borra nada sola.**

- Al entrar, una vez al día como mucho (`localStorage` `gestor-conservacion-revisado`), un aviso ámbar si hay alguno.
- Ajustes › Problemas, tarjeta «N asuntos cerrados han cumplido su plazo de conservación», con lista de casillas y dos
  botones: **«Eliminar con autorización…»** (`ConservacionEliminar`: día y referencia obligatorios; `Papelera.mandarArchivado
  (entrada, autorizacion)`: la carpeta entera, con su `_ficha.json` que lleva `eliminacionAutorizada`, clase `archivado`, y
  fuera del índice; «Devolver» la lleva a su sitio) y **«Conservar más tiempo…»** (años desde hoy → `conservarHasta`).

### La ficha de un asunto archivado, en su propia carpeta

Fila 64, 19-sep-2026, `docs/FICHA-DEL-ARCHIVO-EN-SU-CARPETA.md`. Antes, `asuntos.json` guardaba
también la ficha de los archivados y se reescribía entero 50-150 veces al día: a los cinco cursos,
más de 17 MB. Se copia el patrón de `js/hitos-archivo.js` con el historial de hitos.

- **`js/ficha-archivo.js`** (`window.FichaArchivo`) envuelve `App.cerrarAsunto`/`App.reabrirAsunto`
  por fuera de todo (después de `js/hitos-archivo.js`): al archivar, baja la ficha a `_ficha.json`
  dentro de la propia carpeta (el guion bajo, para que no cuente como documento) y borra la clave de
  `asuntos.json`; al reabrir, la lee de vuelta, la funde con lo que ponga `App.anotar` y borra el
  fichero. Un archivado de antes de esta fila, sin `_ficha.json`, se reabre con ficha vacía.
  `FichaArchivo.completar(a)` resuelve el manejador y sustituye `a.ficha` por la de verdad: lo usan
  `js/otros-del-tercero.js` y el clic de una tarjeta del ARCHIVO en `js/ficha-asunto.js`.
- El índice (`entradaDe`, arriba) guarda ya los pocos campos de ficha que hacen falta para pintar y
  buscar, sin `asuntos.json`. `js/fichas-huerfanas.js` ya no cuenta un archivado como "sin ficha".
  Renombrar un estado y contar asuntos de un tipo miran los abiertos en memoria más el índice.
- **"Poner en orden las fichas del ARCHIVO"** (Ajustes → Mantenimiento) mueve a su carpeta la ficha
  de cada archivado que siga en `asuntos.json`, de antes de esta fila. No se hace sola al arrancar.

Prueba: `pruebas/ficha-del-archivo.mjs`, sin navegador, con `js/asuntos-archivar.js` y
`js/ficha-archivo.js` de verdad en un `vm`.

### Asuntos perdidos cuya carpeta existe (fila 303, 8-oct-2026)

`docs/CARPETAS-PERDIDAS-QUE-ESTAN-ARCHIVADAS.md`. Antes, «Buscar su carpeta» solo ofrecía carpetas de asuntos
abiertos sin asunto. Ahora:

- **Candidatas** (`js/carpetas-perdidas-buscar.js`, sin pantalla ni escritura): todas las carpetas de asuntos abiertos,
  las del índice del ARCHIVO (`IndiceArchivo.leerDisco({ todos: true })`) y, aunque el índice exista, la carpeta de esa
  persona en el ARCHIVO leída directamente (`ARCHIVO/<categoría>/<tercero>`). Se lee solo con «Problemas» a la vista
  (`FichasHuerfanas._buscarSiToca`, como mucho cada 10 minutos mientras los perdidos sean los mismos, nunca con un
  guardado en marcha); el número de la tarjeta, el de Inicio y el del menú siguen saliendo del cálculo barato.
- **Encaja** (`ParecidoDeCarpetas.encaja/encajes`, `js/parecido-de-carpetas.js`): el mismo número; o la misma fecha, el
  mismo tercero y un tipo que no es otro distinto (el mismo, nombre corto o antiguo, o uno abreviado del otro palabra a
  palabra: `TRAS. MATR. VIVA` ≈ `TRASLADO MATR VIVA`). Solo se propone si es la única, y una carpeta no se propone a dos
  asuntos.
- **El bloque** «La app ha encontrado la carpeta de N de ellos» (`bloque` en `js/problemas.js`): una fila marcada por
  asunto y un botón «Enlazar los N». El cuadro de «Buscar su carpeta» lleva una caja «Buscar entre todas las carpetas…»,
  máximo 30 resultados, «Unir y enlazar» si la carpeta ya tiene asunto, y la línea «El ARCHIVO no está leído entero…» con
  «Reconstruir el índice» si el índice no está hecho.
- **Enlazar** (`js/carpetas-perdidas-enlazar.js`): (a) carpeta abierta sin asunto → `AsuntoRenombrar.mover`; (b) abierta
  con asunto → se unen en uno (ficha: manda la de la carpeta, lo vacío se rellena, las listas se funden por identidad;
  hitos por título, `AsuntoRenombrar.pasarHitos`); (c) carpeta del ARCHIVO → el asunto termina archivado: `_ficha.json` de
  la carpeta (`estado: 'cerrado'`), hitos al «HISTORIAL DE TRAMITACION.txt», clave fuera de `asuntos.json` y `hitos.json`
  con su lápida (`'archivado'`), entrada al día en el índice. La carpeta ni se mueve ni cambia de nombre. «Deshacer» devuelve
  todo (foto de antes en memoria; vale mientras el aviso está en pantalla).
- **La causa** (apartado 7): `App.renombrarTipo` (`js/tipos-nombre.js`) renombraba las carpetas abiertas del tipo y copiaba
  la ficha al nombre nuevo con `App.anotar`, pero **dejaba la del nombre viejo** en `asuntos.json` (y sus hitos): sin carpeta,
  un asunto perdido; si luego se archivaba, la carpeta del ARCHIVO llevaba el tipo con el nombre nuevo. Ahora usa
  `AsuntoRenombrar.mover` (la ficha, los hitos y la presencia se mudan) y no toca la clave si su carpeta ya no existe con el
  nombre viejo. Prueba: `pruebas/carpetas-perdidas.mjs`, sección 9. Los 21 del centro no se arreglan solos: son los que
  enlaza el bloque nuevo.

### Fichas sin carpeta (huérfanas), y su aviso en la pantalla principal

19-sep-2026, fila 68, `docs/AVISOS-QUE-FALTAN.md`, 1. `window.FichasHuerfanas.calcular()`
ya no fuerza un recorrido entero del ARCHIVO cuando no se ha leído esta sesión
(`App.verArchivo()`, como hacía hasta esta fila): usa el índice guardado
(`IndiceArchivo.leerDisco({ todos: true })`, fila 177: de cualquier curso) si existe, o el ARCHIVO
si ya se ha leído por otro motivo; sin
ninguna de las dos cosas, un **cerrado** no se comprueba y no se acusa de huérfano por error (un
**abierto** sin carpeta sí, siempre). `js/avisos-que-faltan.js` pinta con este mismo cálculo una
línea junto a `#panel-avisos`/`#panel-frescura` en "Asuntos abiertos" que lleva al bloque de
siempre en Ajustes → Mantenimiento; antes solo se veía entrando a propósito ahí. Se repinta al
envolver `App.verAbiertos`, no en cada tecla del buscador.

**Se puede callar 7 días** (20-sep-2026, fila 86,
`docs/PULSAR-PARA-ABRIR-Y-AVISO-OCULTABLE.md`). A la derecha del botón "Verlas", una ✕ con
`title` "Ocultar este aviso durante 7 días". Al pulsarla se guarda en `localStorage` (nunca en
`_GESTOR`: es del ordenador, no del centro), clave `aviso-huerfanas-callado`, un JSON
`{hasta, n}` con el momento hasta el que calla y cuántas fichas había. La decisión de pintar o no
vive en una función sin pantalla, `sePintaHuerfanas(nAhora, guardado)`
(`window.AvisosQueFaltan._sePintaHuerfanas`, para las pruebas): sin nada guardado, o corrupto,
sale; si `nAhora` es mayor que lo guardado (han aparecido más fichas), sale igual aunque no hayan
pasado los 7 días; si no, sale solo cuando `Date.now()` ya ha pasado de `hasta`. Como cualquier
`localStorage` de esta aplicación, dentro de `try/catch`: si el navegador no deja, el aviso sale
siempre. **El aviso de la papelera vieja se queda sin ✕**: la única salida de ahí sigue siendo
decidir, porque son datos de menores. Prueba: `pruebas/avisos-que-faltan.mjs`.

---

---

### Las tablas para informes (fila 334, 11-oct-2026, `docs/DATOS-2-TABLAS-PARA-INFORMES.md`)

Cada asunto archivado queda además apuntado en cuatro tablas (asuntos, hitos, personas de cada asunto y documentos), en
`_GESTOR/base/`. Las carpetas y los ficheros de siempre no cambian: las tablas son un duplicado ordenado que se rehace
entero desde ellos. En pantalla no cambia nada salvo la tarjeta «Tablas para informes» de Herramientas → Puesta a punto.

- **Dónde**: `base/<curso>/<AAAA-MM>-<ordenador>.jsonl` (un fichero por curso, mes y ordenador; `<curso>` es el del índice del
  ARCHIVO; `<ordenador>` es `U.ordenador()`). Texto, una línea por apunte. **Cada ordenador escribe solo sus ficheros y solo
  añadiendo al final**: no hay copias en conflicto. `base/personas-<ordenador>.jsonl` lleva el diccionario de códigos
  (`{ v, cuando, codigo, categoria, nombre, clase }`) y las líneas `equivale`. `base/poniendo-al-dia-<ordenador>.json` marca la
  pasada completa en marcha (si hay uno de otro ordenador de menos de 30 minutos, la completa no arranca).
- **Tres clases de línea**: `alta` (`clave` = nombre de la carpeta, `marca` = `cerradoEl|tercero`, y `asunto`, `hitos`,
  `personas`, `documentos`), `baja` y `equivale` (código viejo → nuevo). Al leer gana la línea más reciente de cada `clave`;
  una `baja` más reciente quita; una línea rota se salta.
- **Quién**: `js/base-filas.js` (`BaseFilas`: SHA-256 propio y síncrono, `codigoDe`, `filasDe`, funciones puras),
  `js/base.js` (`Base`: escribir añadiendo, `cargar`, `leer`, `avisar`, `avisarTercero`), `js/base-poner-al-dia.js`
  (`BasePonerAlDia`: la única manera de apuntar) y `js/base-pantalla.js` (la tarjeta).
- **El código de una persona**: `P-` y 12 cifras hexadecimales del SHA-256 de `categoria|clase|valor`; la clase y el valor son el
  Nº escolar (alumnado), el NIF (empresas), el código (Administraciones), el nombre reducido con `U.hueso` más los cuatro
  caracteres del documento (personal y demás) o, sin nada de eso, el nombre reducido. Los dos ordenadores calculan el mismo. No es
  un secreto: solo evita que el DNI o el Nº escolar aparezcan en las tablas. Si cambia el identificador o el nombre del tercero
  (`IndiceArchivo.cambiarTercero`), se añade una línea `equivale` y al leer los códigos viejos pasan al nuevo.
- **Poner al día** (`BasePonerAlDia.ponerAlDia({ claves })`): compara el índice del ARCHIVO con lo apuntado; para cada asunto sin
  apunte o con la `marca` distinta lee su `_ficha.json` y los hitos del final de su historial y añade el `alta` (sin alguno de los
  dos, `incompleto: true`); para cada apunte que ya no está en el índice, una `baja`. Tandas de 50, cede el paso y espera a un
  guardado en marcha; se puede cortar y repetir. Nunca en «solo consultar» ni con perfil directivo. `Base.avisar(clave)` (una línea
  al final de `anadirEntradaYa`, `quitarEntradaYa` y `cambiarTerceroYa` de `js/archivo-indice.js`) junta claves y cinco segundos
  después las pone al día, suelto y sin esperar. Una vez al día en cada ordenador, 90 s después de entrar, la pasada completa.
- **Leer**: `Base.leer({ cursos, conAbiertos })` → `{ asuntos, hitos, personas, documentos, gente }`; con `conAbiertos` suma los
  abiertos montados con la misma función (`BaseFilas.filasDe`) y `abierto: true`. Para una estadística o un cruce de archivados se
  usa `Base.leer`, no se abre carpeta por carpeta.
- **Medidas** (fila 332): la pasada completa apunta `base.poner-al-dia` y deja en la foto del día `apuntados`, `archivados` e `incompletos`.
- Prueba: `pruebas/base.mjs`.

### Archivar sin esperar (fila 398, 21-oct-2026, `docs/GUARDAR-SIN-PERDER-Y-ARCHIVAR-RAPIDO.md`, parte 2)

Los botones «Archivar» (tabla de Inicio, ficha, mesa del hito, Por liquidar) llaman a
`ArchivarFondo.archivar(a)` (`js/archivar-fondo.js`), que lanza `App.cerrarAsunto` sin esperarlo. Las preguntas
salen igual, antes; en el punto donde `App.cerrarAsunto` ya no pregunta nada (tras la confirmación) llama a
`ArchivarFondo.empieza`: el asunto sale de la lista (`App.E.listaAbiertos` y `ArchivarFondo.oculta` en
`App.verAbiertos`), quien pulsó recupera la pantalla y se escribe en su ficha la marca
`archivandose: { equipo, por, desde, categoria, tercero }`. El traslado y las demás envolturas de
`App.cerrarAsunto` siguen por detrás; arriba sale `#archivando-fondo` («Archivando…», con los números si hay
más de uno) hasta que acaba toda la cadena. Otro ordenador ve la marca (menos de una hora) como
«Archivándose en otro ordenador…» con la tarjeta/fila apagada (`ArchivarFondo.enOtroOrdenador`); la de más de
una hora se da por abandonada. El equipo se identifica con un número al azar en `localStorage`
(`gestor-equipo-archivar`). Si falla el traslado de la carpeta (`ArchivarFondo.fallo`): aviso rojo con cierre
(`GuardadoPendiente.avisoConCierre(texto, detalle)`, el detalle en letra pequeña), el asunto vuelve a la lista y
se quita la marca; si quedó copia a medias el texto lo dice. Si se cierra la pestaña con algo en marcha, el
navegador avisa (`beforeunload`); al volver, la primera vez que se pinta la lista, `alPintarLista` termina de
uno en uno lo que este ordenador dejó marcado (con `App.E.archivarSinPreguntar` mientras dura cada uno). Los
archivados por lotes (`App.E.archivarSinPreguntar`) y quien llama a `App.cerrarAsunto` directamente siguen
esperando. Los guardados de datos que fallan van por el guardado pendiente de la parte 1. Se comprueba con
`pruebas/archivar-sin-esperar.mjs`; las pruebas que archivan por pantalla esperan a
`ArchivarFondo.hayEnMarcha()`.

### La entrada del índice lleva los hilos (fila 869, 5-dic-2026)

`IndiceArchivo.entradaDe` guarda además `hilos: [{ id, matriculas }]` (solo esos dos campos de cada hilo de la ficha; sin hilos, sin el dato). Sirve para reconocer la respuesta a un correo de un asunto ya cerrado aunque cambien el asunto del correo (`CerradosReconocer.delHilo` y `deLaMatricula`, `js/asuntos-cerrados-reconocer.js`). Los asuntos archivados antes de esta fila no lo tienen hasta que se reconstruya el índice (se reconocen solo por número y nombre). Al reabrir, la ficha vuelve con sus hilos como siempre.
