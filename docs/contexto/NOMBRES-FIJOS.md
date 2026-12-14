# Nombres fijos con número de asunto y de documento (fila 239)

Diseño: `docs/NOMBRES-FIJOS-CON-NUMERO.md`. Sustituye a los nombres de largo libre y al recorte
silencioso de la fila 130/177. Solo lo creado desde esta versión lleva número y estructura fija;
**lo que ya existe no se renombra** y se sigue leyendo igual (salvo las carpetas ya ARCHIVADAS con número, que
el botón de Herramientas «Acortar las carpetas del archivo» deja sin el nombre de la persona: fila 648, abajo).

## Los números (`js/numeros.js`, `Numeros`)

- Asunto `A26-0137` (A, año natural de dos cifras, cuatro cifras); documento `D26-01234` (cinco
  cifras). El año es el de la creación real (hoy), no el de la fecha del asunto. Vuelven a 1 cada año.
- Contador en `_GESTOR/numeros.json` (`{ asuntos: { "26": 137 }, documentos: { "26": 1234 } }`, por
  `Copias.guardar`, dentro de `App.enFila`). Antes de dar uno se relee el disco y se mira lo ocupado: la
  ficha (`numero`, o las claves de `documentos`) de todos los asuntos (abiertos y archivados) y el
  índice del ARCHIVO. Si está ocupado se salta al siguiente libre; un número dado no se reutiliza nunca.
- **Un solo repartidor (fila 949):** el número lo da el programa de Google de la cuenta común (`apps-script/gestor-correos.gs`,
  `doPost` con `accion: 'numero'`, `clase`, `ano`, `minimo`; `darNumero`, con el candado del script y el contador en
  `PropertiesService`, `numero:<clase>:<ano>`). `Numeros.reservar` pide `minimo` = lo más alto que conoce este ordenador y
  usa lo que devuelva; `numeros.json` queda de historia y respaldo. Sin dirección o sin respuesta: `Error` con `sinNumero`
  (y `accion` que lleva a Ajustes → Enviar correo), `U.fallo` enseña su frase entera y nada se guarda. Programa anterior a
  la fila 949 (versión conocida vieja, o responde «No hay ningún destinatario»): número como antes y tarjeta ámbar de
  Problemas. Demostración: marcas `gestor-demo-script-al-dia` y `gestor-demo-numeros` (`sin-respuesta`, `sin-direccion`).
  Pruebas: `pruebas/navegador.mjs` trae el programa de mentira (`window.__programaNumeros`).
- `Numeros.proximo(clase, fecha)` lo calcula SIN gastarlo (la vista previa); `Numeros.reservar(clase,
  esperado)` lo gasta y dice `{ numero, cambio }` (`cambio` si otro ordenador se quedó el esperado: fila 275,
  quien llama sigue adelante con el número nuevo, recalcula el nombre y lo dice en el aviso verde final).
- Mismo fichero, mismo número: `Numeros.deOrigen`/`recordarOrigen` (en este ordenador, por nombre +
  tamaño + fecha del fichero de origen) para guardar el mismo documento en dos asuntos. Repartir entre
  terceros da UN número de documento a todas sus copias.

## Los nombres (`js/nombres.js`)

- Carpeta con `datos.numero`: `AAMMDD A26-0137 TIPO Tercero`, sin recorte; año académico, grupo,
  campos y texto libre siguen en la ficha. Sin `numero` (asuntos de antes), la estructura de siempre.
  `Nombres.leer` saca `numero` si viene justo detrás de la fecha.
- Documento con `datos.numeroDoc`: `AAMMDD TIPO D26-01234.ext` (tipo por su nombre corto,
  `Nombres.cortoDeTipoDocumento`). Sin él, la de siempre (`AAMMDD [REGISTRO] TIPO [CAMPOS] [TEXTO]`).
  `Documentos.leerNombre` reconoce las dos y saca `numero`; con número, el registro, los campos y el
  texto salen de la ficha (`DocumentosDatos.enriquecer`).
- Quién da número: Nuevo asunto, recurrentes, repartir (asuntos nuevos); añadir un documento desde el
  ordenador, traerlo de «Por clasificar» (si su nombre no sigue la norma), generar un Word/impreso,
  separar/unir/sacar páginas, repartir (documentos). «Cambiar el nombre» a un documento que ya sigue la
  norma de antes, «Cambiar el asunto» de uno antiguo y unir/cambiar tipos: conservan su estructura.
- Un asunto con número lo conserva siempre (cambiar tipo, tercero o fecha, archivar, reabrir, unir).
- **Carpeta archivada con número, sin la persona (fila 648, 13-nov-2026, `docs/648-CARPETAS-ARCHIVADAS-MAS-CORTAS.md`).** Al
  archivar, la carpeta entra en `ARCHIVO/<categoría>/<persona>/` como `AAMMDD A26-0137 TIPO` (sin el tercero del final); al
  reabrir recupera el nombre entero. Los asuntos sin número no cambian. Funciones puras en `js/nombres-terceros.js`:
  `Nombres.nombreEnArchivo(nombre, [terceros])` (quita el tercero del final si lo lleva, por forma larga o corta),
  `Nombres.nombreAbierto(corto, tercero)` (lo contrario), `Nombres.esNombreCorto`, `Nombres.tieneNumeroEnElNombre`;
  `Nombres.leer(nombre, tipos, terceroDeFuera)` reconoce el tipo aunque sea lo último del nombre y, si se le pasa la
  carpeta de la persona, la devuelve en `resto` (así `leido.resto` sigue diciendo quién es en archivadas: lo pasan el
  índice del ARCHIVO, la pantalla de la persona y «Otros asuntos de este tercero»). `js/archivo-nombre-corto.js`
  (`ArchivoNombreCorto`): `paraArchivo`, `paraAbrir`, `apuntar`/`deArchivo` (el nombre con que quedó en el archivo un
  asunto recién archivado, para hitos-archivo, ficha-archivo y las notas de relacionados, que lo buscan por su clave de
  siempre), `acortarUna` y `pendientes` (el botón, `js/archivo-acortar.js`), y la única envoltura nueva
  (`App.reabrirAsunto`, apuntada en `js/envolturas-esperadas.js`): tras reabrir con el nombre corto, renombra la carpeta
  en Asuntos abiertos y mueve ficha, hitos y presencia con `AsuntoRenombrar.mover` (antes revive la lápida del nombre
  entero) y deja `a.nombre` con el nombre entero; quien llama a reabrir y sigue usando el nombre (bandeja, por clasificar,
  encargos) lo lee de ese mismo objeto. La clave de la ficha, de los hitos y de los encargos sigue siendo el nombre
  entero mientras el asunto está abierto; al archivar, encargos y actividades pasan al nombre corto
  (`moverLoDeFuera`) y la ficha/hitos viven dentro de la carpeta. La ruta se mide con el nombre corto
  (`ArchivarCabe.medir(…, nombreEnArchivo)`, `Nombres.cabeEnRuta` desde `montarAsunto`, `Nombres.medidor`). Si en el
  archivo ya hay una carpeta con el nombre entero (intento de antes), se junta con ella y conserva su nombre. Pruebas:
  `pruebas/carpetas-archivadas-cortas.mjs`.

## Datos del documento (`js/documentos-datos.js`, `DocumentosDatos`)

`ficha.documentos[<número>] = { tipo, fecha, registros: [{ ano, sentido, modo, numero, codigo }], campos:
[valores], valores: {mapa}, texto, hito, generadoDe }`. Se escribe con `DocumentosDatos.anotar` (dentro de
`App.guardarRegistroFresco`; `anadirRegistro` suma un registro sin repetir). El registro de Séneca de un
documento con número se apunta en la ficha (puede haber varios); el índice del ARCHIVO lo suma a los que
salen de los nombres. La fila del documento enseña la línea de datos (ver abajo).

Forma de `valores` (mapa id del campo → valor): texto para los campos de texto, lista y fecha; para un campo de
clase «Persona de las listas» (fila 435) un objeto: `{ categoria, nombre (App.textoTercero), visible ("Apellidos,
Nombre") }` si se eligió de las listas, o `{ visible, manual: true }` si se escribió a mano. `campos` (los valores en
orden) lleva siempre solo texto (`visible`). `DocCampos.textoDe(valor)` da el texto de cualquiera de los dos.

**La línea de datos (fila 436).** `DocumentosDatos.linea(a, nombreFichero, { soloCampos })` / `lineaHTML(...)` es la
única función que pinta la línea bajo el nombre de un documento: «Registro … · Candidato: … · Nombre del campo:
valor · texto». El nombre del campo sale de `DocCampos.campos(d.tipo)` por su id (campo ya borrado: solo el valor);
«Candidato: <visible>» sale de `ficha.candidaturas` si el fichero está en sus `documentos`. `soloCampos` quita el
registro y el texto. Clase `.doc-datos` (una línea, «…» al cortar, `title` con el texto entero). La usan la carpeta
(`ficha-documentos.js`, también en «Trabajo»), los documentos del hito (`hito-mesa-documentos.js`, con `soloCampos`),
«Apuntar un documento» (`hitos-documentos.js`) y los adjuntos de un correo (`correo-adjuntos.js`).

## «_Previas» (`js/versiones-previas.js`)

Lo nuevo va a `_Previas`; una «Versiones previas» que ya exista se sigue leyendo, y si el asunto ya la
tiene, lo nuevo va a esa misma. Registrar un documento con número: el original pasa a `… SIN SELLAR` en
previas y el sellado se queda con el mismo nombre y número (`Registro.guardar`, `RegistroSellado.asociar`).

## Nombres cortos (`js/tipos-cortos.js`)

Tope 25 caracteres (casilla con contador en Ajustes y en «+ Crear tipo nuevo»). Los tipos de documento
no tenían dónde apuntarlo: `TiposDocumentoCortos` (`_GESTOR/tipos-documento-cortos.json`, menú ⋮
«Nombre corto»). Los que ya pasan de 25 no se bloquean: `TiposLargos.lista()` los cuenta en la
comprobación al entrar («Nombres cortos de los tipos») y «Arreglarlo» abre UNA lista con casilla y
contador por tipo, que guarda al salir de cada casilla. Acortar no renombra nada.

## Largo de las rutas (`js/nombres-topes.js`, `js/largo-de-rutas.js`)

`Nombres.topes()` queda solo para nombres de antes. `Nombres.cabeEnRuta(nombre, tercero, categoria)`
cuenta `<Dropbox>/<ARCHIVO>/<CATEGORÍA>/<tercero>/<asunto>/_Previas/<peor documento>` contra **259**, con
Dropbox donde está de verdad en este ordenador (`RutaCarpetas.dropboxDeEsteOrdenador`, su largo + 1; 45 solo si no
se sabe nada). Si no cabe, `montarAsunto` devuelve `noCabe`, y en «Nuevo asunto» y «Cambiar el asunto» sale una
línea **ámbar** (`Nombres.avisoRecorte(el, recortado, noCabe, 'nuevo'|'cambio')`) que nunca impide crear ni guardar
(fila 263); los documentos siguen con su aviso rojo. Los avisos de la vista previa viven en `js/nombres-topes.js`. Sin
`rutas.json` señalado no hay con qué calcular y se da por bueno. `Nombres.medidor()` calcula el peor caso
de todo el centro (categoría, tercero y tipos más largos) y lo enseña Ajustes → El centro → «Largo de las
rutas» (verde; ámbar por debajo de 20; rojo si no cabe, y entonces entra en la comprobación al entrar
con lo que más ocupa).

Fila 265: `Nombres.largoEnArchivo(categoría, tercero, asunto, rutaRelativa)` da el largo de la ruta de lo que queda
dentro de un asunto archivado (`null` sin `rutas.json`) y `Nombres.TOPE_TOTAL_RUTA` (259) está a la vista; las usa
`js/archivar-cabe.js` al archivar.

Pruebas: `pruebas/nombres-fijos-con-numero.mjs`, `pruebas/ruta-larga-avisa.mjs`, `pruebas/archivar-no-cabe.mjs`.

## Nombres de pila largos (fila 247)

`Nombres.acortarNombrePila(tercero)` (pura): si «Apellidos, Nombres» (sin el número ni los 4 caracteres) pasa
de 40, deja el primer nombre entero y los demás en inicial con punto (`García López, María C. J. R. 1234567`);
quita partículas (`de`, `del`, `la`, `las`, `los`, `y`). Sin coma (empresas) no toca nada. Se usa SOLO al
componer nombres de carpeta: `montarAsunto` y la carpeta del tercero al archivar (`App.cerrarAsunto`).
`ficha.tercero`, buscadores y documentos siguen con el nombre completo mientras el asunto está abierto; al
archivar, `ficha.tercero` pasa a ser el nombre de la carpeta. `Nombres.claveDeTercero` (número + apellidos sin
tildes) reconoce a la misma persona en forma larga o corta, y `Nombres.carpetaDeTercero(tercero, existentes)`
devuelve la carpeta que ya exista de esa persona o, si no, la corta. No se renombra nada existente. El medidor
calcula con el nombre ya acortado. Pruebas: `pruebas/nombres-de-pila-largos.mjs`.
