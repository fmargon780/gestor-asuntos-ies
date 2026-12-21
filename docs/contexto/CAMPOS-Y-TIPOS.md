# Los campos propios y calculados de cada tipo de asunto, y la pantalla de Ajustes de un tipo

Documento hijo de `docs/CONTEXTO.md` (fila 65, `docs/DOCUMENTOS-QUE-QUEPAN.md`, 19-sep-2026). Actualízalo al tocar los campos de un tipo, o la pantalla propia de un tipo en Ajustes. El índice general, las reglas de código comunes y la tabla de ficheros del repositorio están en el propio `docs/CONTEXTO.md`.

---

### Los campos de cada tipo de asunto

**`iban` (fila 1032, `docs/1032-DATO-CUENTA-BANCARIA.md`)**: `CamposClases.motivoIban(texto)` (pura; '' si está bien, o «No es un IBAN completo» /
«Un IBAN español tiene 24 caracteres; este tiene N» / «Cuenta mal copiada: no cuadran sus dígitos de control»; la reutilizan las filas 1033 y 1034),
`ibanLimpio` (se guarda sin espacios y en mayúsculas) e `ibanEnGrupos` (se ve de cuatro en cuatro). `avisoDeAmbar(clase, texto)` lleva ese motivo. El
Registro no copia la cuenta («Cuenta bancaria cambiada»), no entra en el buscador del archivo (`camposTexto`) ni en las tablas de `base/`. «AITE - Cuenta bancaria»
pasa sola a esta clase una vez por centro (`js/cuenta-bancaria-clase.js`, marca `cuenta-bancaria-iban.json`).

**El listado para el pago de la AITE (fila 1033, `docs/1033-LISTADO-PARA-EL-PAGO-AITE.md`)**: el tipo colectivo lleva en `tipos.json`
`listadoPago: { tipoBeneficiario, curso, cuenta, importe, km, fecha, tareaPasar }` (los datos, por id de campo propio; nunca por el nombre).
`ListadoPagoDatos` (`js/listado-pago-datos.js`: `construir` pura → `filas`/`todos`, `situacion`, `contar`, `repetidos`; `leer(clave)`, `contarDe(clave)`)
decide quién entra; **«ya está en un listado» se decide siempre mirando `listadosPago` de la ficha de los asuntos colectivos del curso** (por nº escolar y curso;
por nº de asunto si falta), nunca por una marca en la ficha del alumno. `ListadoPagoTabla` (la tabla, `DatosDelAsunto.guardar` al escribir cuenta o importe),
`ListadoPagoHacer` (hacer: relee el DISCO, PDF → documento apuntado → ficha del colectivo → marca de cada alumno; `enviar`/`alEnviar`; `anular`;
`sincronizarTareas`), `ListadoPagoPdf` (A4 apaisado, tipo de documento LISTADO DE PAGO, solo en la carpeta del colectivo), `ListadoPagoTarea` (las acciones
`listadoPago` y `enviarListado` de `js/ayudas-tarea.js`, solo en un tipo con `listadoPago`: `AyudasTarea.disponibles(a)`), `ListadoPagoProtege` (no deja quitar los
datos que usa —`CamposLista` añade el uso «Listado para el pago»—, ni borrar o unir un colectivo con listados; `Papelera.mandarDocumentoDeAsunto` no deja borrar su PDF)
y `ListadoPagoLlegada` (la pasada, una vez, marca `listado-pago.json`: renombra el tipo con `App.aplicarNombreDeTipo`, guarda aparte la guía buena y borra las viejas con
`GuiasDelCentro._guardarTipo(viejo, [])`, añade «Pago» y «Justificación» a la guía y las dos tareas a los asuntos abiertos). Un asunto reservado sale tapado en la tabla
(`Reservados.tapar`) y con su nombre en el PDF. El correo de «Enviar» usa `extra.avisoListadoPago` (js/correo.js → js/correo-cuadro.js). Demostración: `?pago=1`
(`js/demo/datos-listado-pago.js`).
**Apuntar la transferencia (fila 1034, `docs/1034-APUNTAR-LA-TRANSFERENCIA-AITE.md`)**: cada fila de un listado lleva `pagadoEl` (la fecha), o `noPagado: 'no-se-pudo' | 'devuelto'`
(+ `noPagadoEl`, y `pagadoAntes` en la devuelta); sin ninguno, «Todavía no» (la fila espera y nadie la mete en otro listado). **Una fila con `noPagado` ya no cuenta como
«en el listado»** (`enListadoDe` la salta; `r.fallo` dice qué pasó y la tabla lo enseña sin marcar; `repetidos` también). `ListadoPagoTransferencia`
(`js/listado-pago-transferencia.js`: `apuntar`, `devolver`, `reintentar`): primero la ficha del colectivo (releyendo el disco), después la fecha en «AITE - Fecha Transferencia»
del asunto de cada alumno con `DatosDelAsunto.guardar` (la fecha va en ISO, la clase `fecha`; un asunto cerrado no se toca) y `desmarcarAlumno`; `escrito` y `desmarcado` de la
fila apuntan lo ya hecho y `reintentar` repite lo que falló al abrir la ventana (`ListadoPagoTransferenciaVentana`, `js/listado-pago-transferencia-ventana.js`). La acción
`apuntarTransferencia` (`js/ayudas-tarea.js`, solo con `listadoPago`) se pone al día con `sincronizarTareas` (`ListadoPagoDatos.pagos` → `pagados`, `esperan`, `apuntados`).
`ListadoPagoLlegada` (VERSION 2) da la tercera tarea a un centro que ya tenía las dos primeras con `AsuntoGuiaEncendida.ponerAlDia`. Demostración con transferencias: `?pago=2`.

**Clases de un campo propio (fila 244, `docs/CAMPOS-IMPORTE-NUMERO-FECHA.md`, `js/campos-clases.js`,
`CamposClases`, funciones puras)**: `texto`, `lista`, `importe`, `numero`, `fecha`, `iban` (fila 1032; `Campos.normalizarPropio` las
acepta). `leer(clase, texto)` → `{ ok, valor }` (importe `1234.50`, número `1234.5`, fecha `AAAA-MM-DD`; coma o
punto decimal, `1.200` = mil doscientos, negativos); `mostrar` → `1.234,50 €` / `1.234,5` / `01/10/2026` (lo que
no encaja, tal cual: va en ámbar, `noEncaja`). Todo lo que enseña un valor pasa por ahí: la ficha
(`filasDeCampos`, con `.ficha-dato-ambar`), los huecos de plantilla (`camposDelAsuntoDe`), el nombre
(`valoresGuardadosParaNombre` y la vista previa de Nuevo asunto), «Cambiar el asunto», el paso del valor de la
fila 245 y la exportación (`claseDeclarada`: importe → número con ` €` y suma, sin lo que está en ámbar; fecha →
fecha). `htmlControl`/`leerControl`/`engancharControl` pintan y leen el control (lista, calendario, caja con
`inputmode="decimal"`, ámbar con «Escribe solo la cifra, por ejemplo 125,50»); un valor que no se entiende no se
guarda hasta corregirlo. **Cambiar la clase** de un campo ya creado (`CamposCatalogo.cambiarClase`): una pregunta
con cuántos valores pasan y cuántos no se entienden; convierte los de los asuntos **abiertos** (una sola
escritura); el ARCHIVO no se toca, porque lo guardado allí se lee igual por la clase al enseñarlo.

**La ventana de elegir campo (fila 254)** es ancha (`.cuadro-campos`, `min(1400px, 94vw)`): una franja fija con pestañas, buscador y «Volver», y debajo una rejilla de una línea por campo (`.campos-catalogo-rejilla`, 3+ columnas a 1280 px, 1 bajo 700 px) que es lo único que se desplaza; en Ajustes es el mismo panel.

**«Rellenar» y el motivo a la vista (fila 276, `docs/RELLENAR-CAMPO-QUE-YA-ESTA.md`)**: en el panel `CamposCatalogo`, una fila cuyo
campo ya está puesto lleva «Añadir» apagado y su motivo entero en una línea propia (`opciones.textoYaPuesto`: «ya está en este tipo» en
Ajustes, «ya está en este asunto» desde un asunto). Desde la ficha del asunto (sin hito), `CampoDesdeElAsunto` pasa además los campos
del asunto con valor vacío (`sinRellenar`): arriba de «De la ficha» el grupo «Ya están en este asunto, sin rellenar» (botón «Rellenar») y
en «Míos»/«Calculados» el botón «Rellenar» encendido («en este asunto, sin rellenar»). «Rellenar» abre el cuadro del valor sin «¿Dónde se
guarda?» y escribe solo el valor en la ficha (`escribirEnAsunto(a, clave, { valor })`): no toca `campos.json`. Desde la mesa de un hito no
hay «Rellenar». Los `.boton:disabled` se ven grises en toda la app (`css/estilos.css`; el principal, como antes).

**Desde un asunto abierto (fila 245, `docs/CAMPO-DESDE-EL-ASUNTO.md`)**: en la tarjeta «Campos del asunto» de la
ficha (antes «Datos del trámite»; en un asunto abierto sale siempre; fila 254), «+ Añadir campo», siempre a la vista en su título (`js/campo-desde-el-asunto.js`, `botonTituloHtml`), abre el
panel de `js/campos-catalogo.js` (con `textoVolver`, sin los campos que el asunto ya tiene), pide el
valor y el bloque «¿Dónde se guarda?» de `js/donde-se-guarda.js` (`opcionTipo`, `vacio`). «En el tipo»
añade la entrada a `porTipo` (al final, sin Obligatorio) y el valor a
`ficha.campos`; todo el camino va protegido (aviso rojo si falla, ámbar si tarda más de 6 s o falla solo el repintado; `vigilar`) y el panel avisa si no puede pintarse; «Solo en este asunto» guarda además la entrada en `ficha.camposPropiosDelAsunto`.
`Campos.camposDeAsunto(listaDelTipo, ficha)` (pura) da los del tipo más los «solo aquí» (`soloAqui:
true`; sin Obligatorio; si el tipo ya tiene el mismo, vale el del tipo): la usan la
ficha, «Cambiar el asunto» y `js/plantillas-valores.js`. Un «solo aquí» lleva «⋮» → «Pasar al tipo» /
«Quitar». El aviso de después lleva «Deshacer» (no pisa un tipo que haya cambiado). Sin tipo se guarda
«solo aquí» sin preguntar; en el ARCHIVO y en modo consulta no sale el botón.

Cada tipo de asunto puede llevar sus propios campos: datos ya presentes en los ficheros (unidad,
modalidad, puesto, NIF...) o creados a mano, que salen solos y ya rellenos al crear el asunto.

- **Catálogo por categoría** (`js/campos.js`, `Campos.catalogoDeCategoria`):
  - **De fichero**: la cabecera del CSV de la categoría (no `p.campos`, que solo trae columnas
    con datos). `Datos.cargarLista` (`js/datos.js`) devuelve `.cabecera` para las cuatro
    categorías.
  - **Calculados**: por ahora uno, Curso (`Campos.calcularCurso`), la unidad sin su última letra
    ni el espacio que deja al quitarla (`1ºA`→`1º`, `1ºBachA`→`1ºBach`, `2ºFPB B`→`2ºFPB`),
    aplicado sobre la forma compacta del grupo (`Nombres.grupoCompacto`).
  - **Propios**: creados en Ajustes (texto libre o lista cerrada), válidos para cualquier
    categoría; pasan por la guardia de duplicados (quinta puerta).
- **Se guarda** en `_GESTOR/campos.json`: `propios` (con su clase y valores) y `porTipo`
  (indexado como `tipos.json`), que solo guarda `origen`, `columna` o `id`, `obligatorio` y
  `enNombre` — **no** copia clase ni valores de un campo propio: quien lo pinta
  (`js/asuntos-nuevo.js`, `js/asuntos-editar.js`) lo busca en `propios` con `Campos.propioDe`,
  así un cambio en los valores se ve en todos los tipos que lo usan. Desde la fila 96 lleva
  también `porTipoDocumento` (solo si hay alguno): los campos de un tipo de DOCUMENTO para el
  nombre del fichero, otra cosa distinta (ver `docs/contexto/DOCUMENTOS.md`).
- **Configurar los campos de un tipo**: pulsando su tarjeta en Ajustes se abre su pantalla
  propia, con la sección "Campos" ya desplegada (17-sep-2026, fila 39; antes era un botón
  "Campos" que abría un cuadro aparte, `App.abrirCamposDeTipo`, retirado). Los ya puestos
  arriba (flechas para ordenar, casilla Obligatorio, con un aviso ámbar si
  un campo propio también lo usan otros tipos), el catálogo abajo con buscador
  (`App.construirSeccionCampos` en `js/ajustes-tipo.js`). Desde la fila 198 (27-sep-2026,
  `docs/AJUSTES-DEL-TIPO-Y-HERRAMIENTAS.md`, apartado 2) **no hay botón "Guardar campos"**: cada
  casilla, flecha o "Quitar" llama sola a `Campos.guardarConfigDeTipo` al tocarla, con el mismo
  aviso verde de siempre; solo se queda "+ Añadir campo", que abre el catálogo. Un campo nuevo
  del catálogo nace con las dos casillas sin marcar y ya guardado. **"Campos propios" es ahora un
  único enlace**, en la pestaña "El centro" (`js/ajustes-centro.js`, `#campos-propios-enlace`):
  "Se configuran dentro de cada tipo: abre un tipo de asunto y usa '+ Añadir campo' › 'Míos'."
  (fila 198, apartado 5: un solo sitio para crearlos, cambiarlos y borrarlos —
  `js/campos-catalogo.js`, pestaña "Míos"— en vez de un formulario aparte en "El centro"; al
  borrar uno en uso, avisa y dice en qué tipos está, `Campos.tiposQueUsanPropio`).
- **Al crear un asunto**: bloque "Datos del asunto" con los campos del tipo ya rellenos
  (`Campos.valorInicial`); un dato vacío no es un error, sale en blanco y se puede escribir a
  mano. Obligatorio bloquea hasta rellenar. La vista previa del nombre se actualiza al escribir.
- **Al editar** (`App.pintarCamposEditar`): mismos campos con lo guardado; si cambia algo que va
  al nombre, la carpeta se renombra. El cuadro lleva la clase `cuadro-alto` (scroll interno).
- **En la ficha del asunto**: los campos con valor salen entre la descripción y el estado.
- Un tipo sin campos configurados se comporta igual que antes de esto; los asuntos creados antes
  se quedan sin campos.
- La clave de un campo es `fichero:<columna>` o `<origen>:<id>` (`Campos.claveDeCampo`).

Se comprueba con `pruebas/campos.mjs` (ocho escenarios más la edición).

### Ajustes: tres pestañas, y la pantalla propia de un tipo (17-sep-2026, fila 39,
### docs/AJUSTES-POR-TIPO.md)

Ajustes creció hasta ser inmanejable: seis cosas colgaban de un tipo de asunto (campos, pasos,
plantillas de correo, plantillas de Word, plazo, recurrencia) y cada una vivía en un bloque
distinto de una pantalla larguísima. Ahora Ajustes tiene **tres pestañas** arriba y el tipo de
asunto tiene **pantalla propia**.

**`js/ajustes.js` (marco, ~500 líneas)** se quedó solo con: las tres pestañas, la lista de tipos
de la primera y el buscador cruzado. Lo demás se repartió a tres ficheros nuevos, sin reescribir
ninguna lógica, solo moviéndola:

- **`js/ajustes-tipo.js`** — la pantalla de un tipo de asunto.
- **`js/ajustes-centro.js`** — la pestaña "El centro".
- **`js/ajustes-mantenimiento.js`** — la pestaña "Mantenimiento".

**Pestaña 1, "Tipos de asunto"** (`#ajustes-tab-tipos`): es justo lo que había antes (docs/
AJUSTES-AGIL.md, más abajo), con una sola diferencia: **pulsar la tarjeta de un tipo abre su
pantalla entera** (`App.abrirTipoDeAsunto(tipo)`), no un cuadro. La tarjeta lleva la clase
`.tarjeta-tipo-pulsable`; el clic se ignora si viene de un `input`, un `button` o el menú de los
tres puntos, que se queda solo con Cambiar el nombre y Quitar (la entrada "Campos" desapareció,
porque los campos ya viven dentro de la pantalla del tipo). El plazo, debajo del nombre, es desde
la fila 198 de solo lectura (ver el punto 6 de la lista de secciones, más abajo): ya no hace falta
dejarlo fuera del guardia de clic.

**La pantalla de un tipo** (`#pantalla-tipo-asunto`, registrada en `App.PANTALLAS` igual que
"asunto" o "que-me-toca": botón "← Volver" y Escape los pone solos `js/usabilidad.js`, porque su
`<header class="cabecera"><h2>` tiene la misma forma que las demás pantallas). Justo debajo de la
cabecera, **la lista de comprobación** (27-sep-2026, fila 198, apartado 1,
`docs/AJUSTES-DEL-TIPO-Y-HERRAMIENTAS.md`; `#tipo-asunto-comprobacion`,
`js/ajustes-tipo-comprobacion.js`, `window.ListaComprobacionTipo`): una línea por cada cosa que
conviene rellenar (Nombre corto —siempre marcado—, Quién lo encarga, Guía, Plantilla de documento
y Plantilla de correo —estas dos solo si algún hito de la guía las necesita, o si "Al cerrar el
asunto, avisar a quien lo pide" está activo sin su plantilla—, Plazo, Palabras clave y Plazo de
conservación), cada una un botón que llama a `AjustesPlegado.abrirSeccionTipo(id)` (abre y
despliega esa sección). Con todo lo aplicable marcado, la lista se pliega en una línea verde
"Este tipo está completo" (`.aviso-bueno`). Se recalcula llamando a `ListaComprobacionTipo.pintar
(tipo)` desde `AjustesPlegado.resumirTipo()` (al pintar la pantalla y, por el mismo mecanismo de
"Ajustes plegado", tras cualquier cambio o guardado); solo reescribe el contenedor si la lista
calculada cambia de verdad (una "firma" en `cont.dataset.firma`), para no entrar en bucle con el
`MutationObserver` que llama a `resumirTipo()`. Se comprueba con
`pruebas/lista-comprobacion-tipo.mjs`.

Debajo, dos columnas (`#tipo-asunto-col-1`/`-2`, CSS `grid-template-columns: 1fr 1fr`, una sola
por debajo de 1000px), con nueve secciones **plegadas** (fila 105: cada una es un `<details
class="bloque-ajustes">` con un resumen en el título, ver "Ajustes plegado" más abajo),
construidas enteras por `App.pintarTipoDeAsunto()`. Desde la fila 198 (apartado 2), **todo se
guarda al cambiar**: ninguna sección de esta pantalla tiene ya un botón "Guardar" propio (ni
Campos ni Palabras clave; los cuadros de crear —plantilla, recurrente, campo calculado, campo
propio— conservan su botón de alta, porque son altas, no guardados de lo ya puesto).

**Al terminar el asunto** (fila 274, `docs/AL-TERMINAR-EL-ASUNTO.md`, `js/ajustes-tipo-al-terminar.js`): apartado
`al-terminar`, entre «Guía» y «Plazo». Su título dice sin abrirlo «se archiva» o «pasa a Por liquidar» (más « · avisa
a quien lo pide»). Lleva la casilla de liquidar («Al terminar, pasa a «Por liquidar» en vez de archivarse»,
`tipo.liquidar`) y «Al cerrar el asunto, avisar a quien lo pide» (con su plantilla), que ya no están en «Datos del
tipo». La línea de la lista de comprobación «Falta la plantilla del aviso al cerrar» abre este apartado.

1. **Datos del tipo** — nombre, categoría, alias si los tiene, botón "Cambiar el nombre" que
   llama a `App.renombrarTipo` (la misma función de siempre) y repinta la pantalla si el tipo
   abierto es el que cambió. Junto a él, **"Unir con otro tipo"** (27-sep-2026, fila 207,
   `docs/UNIR-DOS-TIPOS.md`, `js/tipos-unir.js`): un `U.preguntar` con buscador para elegir el
   tipo que se queda; el tipo abierto desaparece. `TiposUnir.unir` mueve guía (se queda la del
   tipo elegido, salvo que esté vacía o sea la mínima), campos (se suman por nombre, sin
   comparar tamaño — regla distinta de `App.renombrarTipo`), plantillas, recurrentes,
   `repartirTipo`, palabras clave y alias, y pone la lápida de borrado al tipo que desaparece.
   Los asuntos abiertos del tipo que desaparece pasan al que se queda con su carpeta renombrada
   (mismo camino que "Cambiar" un asunto), marcados `tipoUnidoDe` en su ficha para que
   `js/hitos-sincronizar.js` no les lleve los pasos nuevos de la guía del tipo que se queda. El
   ARCHIVO no se toca. **Crear un tipo o cambiarle el nombre pregunta antes** (fila 279, `docs/AVISAR-ANTES-DE-CREAR-UN-TIPO-REPETIDO.md`): `TiposParecidos.paraNombreNuevo(nombre, salvo)` clasifica los tipos relacionados en igual (mismo nombre o nombre corto: no se crea), antiguo (`alias`) y parecido; `confirmarNombre` abre `BuscarOCrear.confirmarTipo` (botón por fila: «Usar este» / «Verlo» / «Unir con él»); `App.crearTipo({..., parecidos})` y `App.renombrarTipo` sacan el nombre del `alias` y apuntan «No son el mismo». **La app se da cuenta sola de los tipos repetidos** (fila 277,
   `docs/TIPOS-QUE-SON-EL-MISMO.md`, `js/tipos-parecidos.js` y `js/tipos-parecidos-cuadro.js`): al entrar y cuando cambia
   la lista de tipos (firma de nombres y alias, en segundo plano, nunca con un guardado en marcha ni en solo consulta),
   un tipo A que es el nombre antiguo de un solo B (`B.alias`) y no tiene nada propio (guía de verdad, campos,
   plantillas, recurrentes, impresos, palabras clave, ni «reservado»/«liquidar» que B no lleve) se une solo con
   `TiposUnir.unir(A, B)`, con aviso verde. Lo demás —nombre antiguo con algo propio, y los que `seParecen` (mismas
   palabras, principio con una palabra de 4 letras, una letra de diferencia, nombre corto)— sale en el trozo
   `tipos-parecidos` del aviso de Inicio y en su cuadro, con «Unir» («¿Con cuál te quedas?» en la misma fila) y
   «No son el mismo» (`_GESTOR/tipos-distintos.json`, y quita el alias si era el nombre antiguo). Lo común de después
   de unir (`despuesDeUnir`, `avisarUnidos`, `textoResumen`) vive en `js/tipos-unir.js`. Debajo, el **nombre corto** (20-sep-2026, fila 79, apartado 4.9,
   `Nombres.tipoParaCarpeta`): lo que entra en el nombre de la carpeta de los asuntos nuevos en
   vez del nombre de arriba; vacío, se comporta como hoy. Aviso ámbar si pasa de 16 caracteres,
   rojo si otro tipo ya lo usa (`U.parecidos`). Cambiarlo no toca ninguna carpeta ya creada.
2. **Campos** — es la lógica que antes vivía en `App.pintarCuadroDeCampos`, dentro de un
   `U.preguntar`; ahora se pinta en `App.construirSeccionCampos` con el `$` global sombreado por
   uno que busca dentro de su propio `cuerpo` (la sección se pinta ANTES de colgarse del
   documento, y `document.getElementById` no ve nada suelto). El "Aceptar" del cuadro se
   sustituye por un botón propio, "Guardar campos" (`#campos-guardar`), que llama a
   `Campos.guardarConfigDeTipo`. Lo que se comparte, avisa: cada fila de un campo `propio` mira
   `Campos.tiposQueUsanPropio` y, si lo usan otros tipos, saca una línea ámbar
   (`.aviso-compartido`) con cuántos y cuáles, sin bloquear nada.
3. **Pasos del trámite** — vista de solo lectura con `Guias.vista(GuiasDelCentro.pasosDe(tipo),
   [], false)` y un botón "Escribir la guía"/"Cambiar la guía" que llama a
   `GuiasDelCentro.escribir(tipo.tipo)` (ya existía, sin tocar `js/guias-enganche.js`); al
   resolver, se repinta solo esta sección. (Los avisos ámbar «ha cambiado en la biblioteca · Ver el
   cambio» de la fila 79 desaparecieron en la fila 417: ver `docs/contexto/HITOS-Y-GUIAS.md`.)
4. **Plantillas de correo y de Séneca** — `PlantillasAjustes.pintarDeTipo(contenedor, tipo)`
   (nueva en `js/plantillas-ajustes.js`): tarjetas filtradas por `p.tipo === tipo.tipo` y un
   botón "+ Nueva plantilla" (`#tipo-plantillas-nueva`) que abre el mismo cuadro de siempre
   (`abrirCuadroDePlantilla`), con el tipo ya preseleccionado.
5. **Plantilla de documento de Word** — igual, `PlantillasDocumento.pintarDeTipo` (nueva en
   `js/plantillas-documento.js`), con el catálogo de huecos (`Plantillas.HUECOS`, botón Copiar)
   debajo de las tarjetas.
6. **Plazo** — `App.construirCasillaPlazo(tipo)`. Desde la fila 198 (apartado 3) es **el único
   sitio donde se edita**: la tarjeta de la rejilla de tipos solo lo enseña, de solo lectura (un
   `<span>`, "N días de plazo" o "Sin plazo"), en `App.tarjetaTipoAjustes` (`js/ajustes.js`).
7. **Palabras clave** (17-sep-2026, fila 41, docs/LEER-DOCUMENTOS-POR-CLASIFICAR.md) —
   `PalabrasClaveTipo.pintarDeTipo(contenedor, tipo)`, en `js/ajustes-tipo-palabras-clave.js`,
   sacada aparte del mismo modo que Plantillas o Se repite, para no engordar `js/ajustes-tipo.js`.
   Una sola casilla de texto (`palabrasClave` en `tipos.json`, lista de textos, vacía en los tipos
   que ya existían), palabras separadas por comas; desde la fila 198 (apartado 2) se guarda sola
   al cambiar (`onchange`, `App.guardarTipos`), sin botón "Guardar palabras clave". La usa
   `js/lector-documentos.js` al proponer el tipo de un documento suelto.
8. **Se repite** — `Recurrentes.pintarEnContenedor(contenedor, tipo.tipo)` (nueva en
   `js/recurrentes.js`): solo las filas de ESE tipo, más "+ Añadir uno" que abre `alta(tipoPreset,
   alGuardar)`, con el tipo ya puesto. `filaDeRecurrente` se sacó a función propia, compartida con
   la tabla vieja (que ya no tiene sitio en el HTML, pero sigue funcionando si algo la llama).

El fichero `campos.json`/`App.E.campos` se relee justo al abrir la pantalla del tipo
(`App.abrirTipoDeAsunto`), igual que hacía el cuadro viejo.

**Pestaña 2, "El centro"** (`#ajustes-tab-centro`, `js/ajustes-centro.js`): Estados del asunto,
Tipos de documento, Campos propios (desde la fila 198, un `<details>` con una sola línea y un
enlace: ver más arriba), Grupos de personas, Ficheros de datos, Cómo se abrevia cada
grupo (los seis, `<details class="bloque-ajustes">` movidos tal cual desde la vieja pantalla
plana) y Datos del centro y firma (campos estáticos en `index.html`, rellenados y guardados por
`PlantillasAjustes.pintarFirmaYCentro`, que ya no construye su propio HTML). El bloque "Hitos"
(responsables y días no lectivos, `js/hitos-ajustes.js`) se cuelga aquí solo, sin tocarlo por
dentro: cambia únicamente el contenedor al que apunta (`#ajustes-tab-centro` en vez de
`#pantalla-ajustes`).

**Pestaña 3, "Mantenimiento"** (`#ajustes-tab-mantenimiento`, `js/ajustes-mantenimiento.js`):
Avisos de vencimiento, Carpetas de este ordenador, Copias de seguridad, Papelera (estáticos,
movidos tal cual) y los que se enganchan solos sin tocarlos por dentro (cambia solo el
contenedor): carpeta de la bandeja de correo (`js/bandeja-correos.js`), aviso de RegAlum.csv
viejo (`js/frescura.js`), conflictos de Dropbox (`js/conflictos.js`), duplicados descartados
(`js/unir-asuntos.js`) y fichas sin carpeta (`js/fichas-huerfanas.js`).

**Lo que ya no está**: el bloque "Guías de los tipos de asunto" (tabla `#tabla-guias`) y el
bloque "Asuntos que se repiten" (tabla `#tabla-recurrentes`) desaparecieron de Ajustes: viven
enteros dentro de la pantalla de cada tipo. `js/guias-enganche.js` y `js/recurrentes.js` siguen
teniendo esas funciones (`pintarTabla`), que ahora no encuentran su contenedor y no hacen nada
— no hacía falta tocarlas para esto.

**Las tres pestañas se recuerdan** en `localStorage` (`gestor-ajustes-pestana`,
`App.E.pestanaAjustes`, `App.cambiarPestanaAjustes(cual)`), igual que la categoría de tipos
(`gestor-ajustes-categoria`). Entrar y salir de la pantalla de un tipo no toca ninguna de las
dos: se vuelve a la lista con la misma categoría y el mismo texto de búsqueda que había.

#### Ajustes ágiles (11-sep-2026, docs/AJUSTES-AGIL.md): tipos, estados y tipos de documento

**Bloque "Tipos de asunto"** (ahora en la pestaña 1, `js/ajustes.js`, `css/ajustes.css`):

- **Una sola categoría a la vez.** `#tabla-tipos` obedece a la pestaña elegida, que se
  recuerda en `localStorage` (`gestor-ajustes-categoria`). Estado en `App.E.categoriaAjustes`,
  se cambia con `App.cambiarCategoriaAjustes(cat)`.
- **Cuatro pestañas** (`App.pintarPestanasTipos`): ALUMNADO · PERSONAL · EMPRESAS · OTROS, con
  su cuenta.
- **Buscador cruzado** (`#buscar-tipos`): con dos letras o más, `App.pintarTiposAjustes` mira
  las cuatro categorías a la vez, cada resultado con su etiqueta (`.marca-categoria`). Mientras
  se busca, las pestañas se apagan (`.apagadas`) y sale "Buscando en todas las categorías · N
  resultados" (`#tipos-buscando-info`).
- **Una sola caja «Buscar o crear»** (fila 250, `js/buscar-o-crear.js`, `BuscarOCrear`): ya no
  hay «TIPO NUEVO», desplegable de categoría ni «Añadir». `#buscar-tipos` filtra la rejilla
  (`BuscarOCrear.coincidencias`: subcadena, todas las palabras en cualquier orden, o parecido de
  `U.parecidos`). Debajo de la rejilla, `#crear-tipo-zona` lleva, solo con texto, el botón
  «Ninguno es el que busco: crear «…»» (`[data-bc="crear"]`), o, si el nombre ya existe,
  «Ya existe: X, en CATEGORIA» con «Verlo» (`App.verTipoEnAjustes`). Al crear
  (`App.crearTipoDesdeCaja`): con parecidos, «¿Seguro que no es ninguno de estos?» (pulsable cada
  uno) y «Crearlo igualmente»; después, el cuadro «¿En qué categoría?» (`#bc-categoria`, la de la
  pestaña marcada). Guarda con `App.crearTipo`. Igual en tipos de documento (`#buscar-tipos-doc`,
  `#crear-tipo-doc-zona`, `App.crearTipoDocumentoDesdeCaja`), sin categoría.
- **Rejilla de tarjetas**, no filas: `#tabla-tipos`, `#tabla-estados` y `#tabla-tipos-documento`
  son `.rejilla-tipos` de tarjetas `.tarjeta-tipo` (`grid-template-columns:
  repeat(auto-fill,minmax(300px,1fr))`), cada una con un menú de tres puntos
  (`App.botonMenuTarjeta`): Cambiar el nombre / Quitar (tipos y estados, que conservan sus
  flechas de orden fuera del menú), Quitar (tipos de documento). Quitar siempre pide
  confirmación.
- Ajustes sube su tope a 1600px (`#pantalla-ajustes`, `#pantalla-tipo-asunto`, `css/vista.css`);
  Nuevo asunto conserva 940px. Los párrafos de explicación no pasan de 90 caracteres
  (`max-width: 90ch`).

**Llegar a Ajustes sin bajar la página**: la barra lateral queda fija (`position:fixed`, con su
propio `overflow-y:auto`); Ajustes va en la lista de pestañas, tras "Personas y empresas",
separado por `.separador-lateral`; con la barra plegada, el icono de rueda dentada
(`#btn-barra-ajustes`, `js/barra.js`) lleva directo a Ajustes.

Se comprueba con `pruebas/ajustes-agil.mjs` (las tres pestañas, a 1905 píxeles),
`pruebas/ajustes-por-tipo.mjs` (la pantalla de un tipo: las nueve secciones, cambiar Plazo y
Campos, volver sin perder categoría ni buscador, Escape) y `pruebas/lista-comprobacion-tipo.mjs`
(la lista de comprobación).

### Quién encarga cada tipo (25-sep-2026, fila 134, `docs/QUIEN-ENCARGA-CADA-TIPO.md`)

Cada tipo de `tipos.json` lleva `organo`: `SECRETARIA`, `DIRECCION`, `JEFATURA`, `VARIOS` o nada
(«Sin asignar»; un valor raro se lee igual). Viaja con el tipo, así que se fusiona como el resto
de `tipos.json`. Todo vive en `js/tipos-organo.js` (`TiposOrgano`), y cada sitio llama a una
función, sin envolver nada:

- **Pantalla de un tipo**: desplegable «Quién lo encarga» en «Datos del tipo», junto a la
  categoría (`filaDeTipo`). Se guarda al cambiarlo.
- **«+ Crear tipo nuevo»** (`js/tipo-al-vuelo.js`): cuarto dato, opcional; `App.crearTipo` lo
  guarda si viene.
- **Ajustes › Tipos de asunto › «Quién encarga cada tipo»**: bloque plegado debajo de la rejilla
  (`pintarAjustes`, llamado desde `App.pintarAjustes`), una fila por tipo con su desplegable, que
  se guarda al cambiar; casilla «Solo los sin asignar»; resumen «N sin asignar».
- Cada guardado va por `App.enFila(App.FICHERO_TIPOS, App.guardarTipos)` y sobre el tipo que haya
  en memoria con ese nombre en ese momento.
- **Nuevo asunto**: la parrilla de una categoría se agrupa por órgano, con un rótulo por grupo
  (`agruparParrilla`, al final de `aplicar()` de `js/tipos-buscador.js`), sin cambiar el orden por
  uso dentro de cada uno. Si todos los de la categoría son del mismo órgano, sin rótulos.
- **Asuntos abiertos**: filtro «Lo encarga» (`#filtro-organo`, «Sin asignar» = `SIN`), con su
  etiqueta en la barra de filtros (`js/usabilidad.js`) y su marca en el botón «Filtros»
  (`js/vista.js`). **Cuentas**: ver `docs/contexto/HITOS-Y-GUIAS.md`.

### Tipos reservados (25-sep-2026, fila 135)

Un tipo puede llevar `reservado: true` en `tipos.json`: sus asuntos salen tapados en las listas, el
buscador y «Qué me toca». La casilla vive en «Datos del tipo», debajo de «Quién lo encarga»
(`Reservados.filaDeTipo`, `js/reservados.js`). Todo lo demás, en «Asuntos reservados» de
`docs/contexto/ASUNTOS.md`.

### Plazo de conservación del tipo (25-sep-2026, fila 136)

«Conservar ___ años después de archivar» (`conservarAnios` en `tipos.json`), en «Datos del tipo»,
debajo de «Reservado» (`Conservacion.filaDeTipo`, `js/conservacion.js`), con el enlace a las
tablas de valoración de la Junta. El aviso, en «El plazo de conservación» de
`docs/contexto/ASUNTOS-ARCHIVO.md`.

### Ajustes plegado (24-sep-2026, fila 105, docs/AJUSTES-PLEGADO.md)

Todo lo nuevo vive en `js/ajustes-plegado.js` (`AjustesPlegado`); `js/ajustes-tipo.js` solo llama
a `AjustesPlegado.seccion(id, titulo, pie)` desde `seccionDeTipo` y a `resumirTipo()` al terminar de
pintar y al guardar los campos; `js/ajustes-centro.js` y `js/ajustes-mantenimiento.js`, una línea
al final de su orquestador (`ordenarCentro`, `ordenarMantenimiento`).

- **Todo nace plegado**, con `<details class="bloque-ajustes">` en las tres zonas. El resumen va
  en `<span class="bloque-resumen">` detrás del título; en ámbar (`.bloque-resumen-ambar`) si hay
  un aviso dentro, para que un problema no quede escondido.
- **Se recuerda lo abierto** en `localStorage`, clave `gestor-ajustes-plegado`, `{ id: true }`. En
  un tipo, por sección (`tipo:datos`, `tipo:campos`, `tipo:pasos`, `tipo:correo`, `tipo:word`,
  `tipo:plazo`, `tipo:palabras`, `tipo:repite`), no por tipo; en las pestañas, `centro:<id>` y
  `mantenimiento:<id>`. La primera vez, todo plegado.
- **Los resúmenes** salen de lo guardado (`App.E`, `GuiasDelCentro.pasosDe`) o, si el dato vive en
  otro módulo, de lo que ese módulo pinta en el cuerpo (plantillas, recurrentes, papelera, grupos).
  Se ponen al día con un `MutationObserver` sobre los cuerpos (nunca sobre el título) y tras
  cualquier `change`/clic en la pantalla (a los 250 ms y a los 1,5 s). Los pasos desactualizados
  de la biblioteca ponen "⚠ N pasos desactualizados" en ámbar. Un bloque sin forma sencilla de
  contarse se queda solo con el título.
- **"El centro"**, en este orden: Estados, Tipos de documento, Grupos de personas, Hitos, Datos
  del centro y firma ("faltan N datos" en ámbar), Cómo se abrevia cada grupo, Ficheros de datos;
  el resto detrás, como estaban. Cada bloque se reconoce por lo que lleva dentro (`#tabla-estados`…),
  sin ids nuevos en `index.html`. "Campos propios" ya no lleva una tabla que contar (fila 198,
  apartado 5: se queda con un enlace fijo), así que salió de esta lista de reordenados y se queda
  donde estuviera en el documento.
- **"Mantenimiento"**: conflictos de Dropbox, fichas sin carpeta, hitos huérfanos y envolturas sin
  aplicar **solo se ven con fallo** (mirando si su módulo ha pintado algo), y entonces arriba del
  todo, desplegados y en ámbar (`.bloque-con-fallo`). **Decisión**: el bloque del RegAlum.csv viejo
  (`js/frescura.js`) es también donde se configuran las épocas, así que no se esconde nunca; con
  aviso sube arriba y se abre. Para saberlo, `js/frescura.js` deja una línea: `data-aviso` en su
  bloque. Los botones sueltos (biblioteca, plantillas del centro, fichas del ARCHIVO, contacto de
  los abiertos, catálogo de formularios) van dentro de **"Herramientas"**, al final.
  `App.E.ultimaCopia` (lo apunta `App.pintarCopias`) da la fecha del resumen de Copias.

Se comprueba con `pruebas/ajustes-plegado.mjs`. Las pruebas que trabajan dentro de la pantalla de
un tipo abren antes sus secciones con esa misma clave de `localStorage`.

### Un tipo que cambia de nombre se lleva todo lo suyo (24-sep-2026, fila 126, `docs/TIPO-QUE-CAMBIA-DE-NOMBRE.md`)

`js/tipos-nombre.js` (`window.TiposNombre`). Lo que en `_GESTOR` se guarda por el NOMBRE del tipo:
la guía (`guias.json`, clave), sus campos (`campos.json` → `porTipo`), las plantillas de correo y de
documento (`plantillas.json`, `p.tipo`) y los recurrentes (`recurrentes.json`, `r.tipo`). Formularios,
palabras, plazo y estado de partida van dentro del propio tipo y viajan solos; los hitos casan con la
guía por el `id` del paso (`origenGuia`), que se conserva.

- `TiposNombre.mover(viejo, nuevo)`: lo pasa todo, cada fichero por su cola (`App.enFila`), releyendo
  antes. Si el nombre nuevo ya tiene guía o campos: vacío, se sustituye; con contenido, se queda el
  que más tenga y el otro va a la papelera (clases `guia` y `campos-de-tipo`, que la papelera no sabe
  devolver sola). Lo usan `App.renombrarTipo` (que vive ahora en este fichero, sacado de
  `js/ajustes.js`) y `fusionarTipos` de `js/cargar-biblioteca.js` (el tipo renombrado al nombre largo).
- `TiposNombre.arreglar()`: una vez al entrar (`Gestor.alRefrescar`), junta con su tipo lo que siga
  guardado bajo su `nombreCorto` o un `alias` (salvo que otro tipo se llame así de verdad), con aviso
  verde «He juntado con su tipo la guía de "…"»; y quita las plantillas de documento repetidas (mismo
  nombre y fichero; se queda la unida a un paso de guía, la otra a la papelera, clase
  `plantilla-documento`).
- `TiposNombre.nombresDe(tipo)`: el nombre, el corto y los alias, normalizados.
  `Plantillas.deTipo` y `Plantillas.documentosDeTipo` casan por cualquiera de ellos.
- «Cargar las plantillas del centro» (ahora en `js/plantillas-centro.js`, sacado de
  `js/plantillas-documento.js`): una del índice que ya esté (mismo nombre y fichero) colgada de otro
  tipo no se duplica: se le pone el tipo del índice, salvo que sea el mismo tipo con otro nombre.
  Después quita las repetidas.

Se comprueba con `pruebas/tipos-nombre.mjs`.

**Los campos no entran en ningún nombre (fila 251).** No hay casilla «Añadir al nombre» (Ajustes de un
tipo, Nuevo asunto, Cambiar el asunto) ni interruptor «Añadir el grupo al nombre». `enNombre` sigue en los
datos guardados por compatibilidad: al crear siempre es `false`; en «Cambiar el asunto», la marca guardada
de un asunto de antes se conserva y el nombre se rehace con los valores guardados (editar un campo no
renombra la carpeta). El texto adicional de un documento va a la ficha del documento, no a su nombre.

**Campos de un hito (fila 255, `docs/CAMPOS-DE-UN-HITO.md`, `js/campos-de-hito.js`)**: un campo de un hito es
un campo del asunto con la marca `hito` (el id del paso de la guía, o el del hito si es «solo de este
asunto») en su entrada de `porTipo` o de `ficha.camposPropiosDelAsunto`; el valor sigue en `ficha.campos`
(uno solo por asunto). `Campos.camposDeAsunto` deja que la ficha ponga o quite (`hito: ''`) la marca de un
campo del tipo solo en ese asunto. `CamposDeHito.repartir` (pura) separa sin hito / por hito; con la marca
rota, con valor se ve con los del asunto y sin valor no se ve. La mesa lleva la tarjeta «Campos de este
hito» (rellenar en el sitio, «⋮» «Quitar de este hito», «+ Añadir campo» que abre `CampoDesdeElAsunto.abrir(a, hito)`
con «Ya están en este asunto» arriba y la frase «El hito «…» lo tendrá en N asuntos…»). La ficha pone el
título del hito sobre sus campos con valor; Nuevo asunto no los pide (guarda solo su valor de partida);
Ajustes → Campos tiene el desplegable «Hito» (sin «Obligatorio» si hay hito); al guardarse la guía
(`guardarPasos`), los campos de un paso borrado pasan a ser del asunto (`limpiarMarcas`).

### Desactivar un tipo (22-oct-2026, fila 422, `docs/DESACTIVAR-UN-TIPO.md`, `js/tipos-desactivar.js`)

Un tipo apagado lleva `desactivado: true` en `tipos.json` (sin el dato está activo; al activar se borra la clave). Sigue entero y sus asuntos
no cambian, pero **no se ofrece** para asuntos nuevos o cambiados: todos los sitios donde se elige un tipo piden la lista a
`App.tiposParaElegir()` (`js/nucleo.js`; `App.tipoDesactivado(t)`). Ya la usan la parrilla y los contadores de Nuevo asunto
(`js/asuntos-nuevo.js`), el buscador de «Cambiar el asunto» y de la línea del tipo (`TipoEnLinea.buscar`), la propuesta de la bandeja
(`js/bandeja-propuesta.js`), el lector de documentos (`ContextoDocumentos.delCentro`: lo desactivado «no se reconoce»), el reparto
(`js/repartir-pantalla.js`, `js/repartir-ficheros.js`) y el alta de un asunto que se repite (`Recurrentes.alta`, salvo el tipo que llega ya elegido
desde su pantalla). Siguen viendo todos los tipos: Ajustes, la lista y los filtros de asuntos, «Unir» (el que se queda conserva su estado),
`TiposParecidos` y la línea de un asunto que ya tiene ese tipo (sale con «Desactivado»).

- **Ajustes › Tipos de asunto**: botón «Desactivar» / «Activar» junto a «Cambiar el nombre» (y en el menú ⋮ de la tarjeta). «Desactivar»
  pregunta antes (cuántos asuntos abiertos, que siguen igual, y cuántos que se repiten se paran); «Activar» no pregunta. Usa el mismo camino de
  escritura que «Borrar», así que en modo consulta sale el aviso ámbar de siempre. La tarjeta sale en gris, **al final de su categoría**
  (también en la búsqueda), con la marca «Desactivado»; el contador de la categoría cuenta todos.
- **Recurrencia** (`js/recurrentes.js`): `pendientes()` salta los de un tipo desactivado; su botón «Activo / Parado» no se toca. Al activar el tipo,
  `Recurrentes.alActivarTipo` apunta `noAntesDe: <hoy>` en cada uno y `proxima()` no devuelve fecha igual o anterior a ese día (no se crea ninguno ese
  día ni los atrasados). La sección «Se repite» del tipo dice «Parado porque el tipo está desactivado» mientras lo esté.
- **Mismo nombre que un tipo desactivado**: «Buscar o crear» de Ajustes (`BuscarOCrear.pintarZona`), «+ Crear tipo nuevo» (`js/tipo-al-vuelo.js`) y los
  cuadros de parecidos avisan «Ya existe y está desactivado» y ofrecen «Activarlo» (o «Activarlo y usarlo»); no se crea uno repetido.

- **La ventana de elegir un campo y los campos propios** (fila 838, `docs/838-VENTANA-DE-ELEGIR-CAMPO.md`): `CamposLista.GRUPOS` son nueve (De este tipo, Persona, Tutores, Asunto, Documento, Fechas, Centro, Firmantes, Del trámite);
  `GRUPOS_GUARDABLES` los ocho que se guardan (`CamposNucleo.GRUPOS_GUARDABLES` en `campos-normalizar.js`). «De este tipo» no se guarda: `CamposDeEsteTipo` (`js/campos-de-este-tipo.js`) lo saca de los textos de las
  plantillas del tipo (correo, Séneca y el texto del Word, con `{x}`, `{{X Y}}` y `{campo:X}` iguales que al rellenar). En `campos.json`, cada propio y calculado puede llevar `que` («Qué es», una línea) y `materia`
  (solo en «Del trámite»), y el fichero `materias` (lista; sin ella valen las cinco de partida, `CamposMaterias.de`). `CamposNucleo.normalizar` conserva las claves que no conoce, arriba y dentro de un campo.
  Los campos del código (huecos, Centro de datos, tablas) toman `que`, grupo y materia de `CamposDelCodigo.TABLA` (vacía hasta la fila 841). Crear un campo: `CamposCrearPasos` (`js/campos-crear-pasos.js`: palabra
  genérica sola, `CamposParecidos.parecidos`, formulario `CamposManualNuevo`), igual en la ventana y en Ajustes; siempre por `App.enFila('campos.json', …)`. Ajustes › Campos: detalle en `CamposListaDetalle`
  (`js/campos-lista-detalle.js`), que acepta bloques con `alAnadir` (cambiar «Qué es», grupo y materia: `campos-lista-editar.js`; «Materias de Del trámite»: `campos-materias-panel.js`). Ya no hay «Crear a partir de otros»
  ni «+ Campo manual nuevo» en la ventana; «Crear a partir de otros» sigue en Ajustes.

### Cambiar y unir campos del centro (4-dic-2026, fila 859, `docs/859-CAMBIAR-Y-UNIR-CAMPOS.md`)

En Ajustes › El centro › Campos, un campo del centro (manual o hecho a partir de otros) tiene «Cambiar» y «Unir con otro campo…»
(`js/campos-lista-editar.js`); uno de la app, solo un texto de solo lectura. Piezas, todas en `js/cargar-piezas-3.js`:
- Puras: `CamposCambioMarcas` (cambia `{campo:}`, `{{campo:}}` y `{si:Campo=Valor}` en un texto y en el XML de Word con `DocxParrafo.sustituir`,
  y el `soloSi` de guías e hitos; un plan es `{de, a, marca?, hermanos?, opciones:[{de,a}]}`), `CamposCambiarPlan` (opciones, valores que no
  encajan en la clase nueva, quién tiene elegida una opción), `CamposUnirPlan` (resumen, unir en la ficha y en `campos.json`; el que se queda
  puede ser un campo de la app, para la fila 860), `CamposCambiarResumen` (el HTML de lo que se dice antes de guardar).
- Con disco: `CamposCambiarTextos` (`usos(plan)` para «Se cambiará en N plantillas»; `aplicar(plan)` cambia `plantillas.json`,
  `textoPorTipoDocumento`, guías, biblioteca de hitos y los .docx con `DocxSustituir.reescribir`; un Word que no se escribe queda en `pendientes`),
  `CamposCambiarAplicar` (`cambiar`, `unir`; guarda por `App.enFila('campos.json')` y, en los asuntos abiertos, por `App.guardarRegistroFresco`;
  los cerrados no se tocan).
- Pantalla: `CamposCambiarPanel` (nombre, «Qué es», grupo, materia, clase, opciones una a una; el aviso ámbar con «Reintentar») y `CamposUnirPanel`.
- Una opción que algún asunto tiene elegida no se quita («La tienen elegida N asuntos»). Al cambiar la clase, los valores que no encajan
  no se tocan y salen en amarillo en «Campos de este asunto» (también en listas: `ficha-bloques.js`).
- Al unir con los dos rellenos, el valor del que desaparece queda en `ficha.notas` («Al unir los campos, «X» tenía: V»). No se unen campos si
  un calculado parte del que desaparece. Límites: los `soloSi` de los hitos ya copiados en asuntos abiertos (`hitos.json`) y las cabeceras
  de Word no se reescriben.
- Demostración: `js/demo/datos-cambiar-campos.js` (sin asuntos nuevos).

### Datos del asunto: el tipo y el asunto ven solos los datos de sus plantillas (5-dic-2026, fila 840, `docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md`)

Pantalla aprobada: `docs/pantallas/822.html` (pestañas «2 · En el tipo de asunto» y «3 · En el asunto»). Piezas, todas en `js/cargar-piezas-3.js`:
- Puras: `DatosDelTipo` (`js/datos-del-tipo.js`): los cinco datos de siempre (`CINCO`: curso, descripción, límite, quién lo pide, vía; viven en `datosAlCrear`
  y `datosAnadidos` del tipo, no en `porTipo`), `clasificar` (las dos tablas), `migrar`, `ponerPide`, `anadir`, `quitar`, `filasDeAsunto`.
- Con disco: `DatosDelTipoLeer` (qué datos usan las plantillas y la guía del tipo; los datos de un asunto con su valor o «falta») y `DatosDelTipoGuardar`
  (`cambiar(tipo, mutar)` por `App.enFila('campos.json')` y `Campos.guardarDatosDelTipo`: una sola escritura de `porTipo`, `datosAlCrear` y `datosAnadidos`;
  copia previa `campos-antes-de-datos-del-tipo.json`, una sola vez; `migrar`).
- Pantallas: `AjustesTipoDatos` (el bloque «Datos del asunto» de Ajustes › tipo, que sustituye a «Campos» y a «Datos de siempre»; la sección sigue con el id
  `campos`) y `AsuntoDatosFilas` (en «Datos» de la ficha: los datos de las plantillas salen solos, lo vacío en amarillo con su casilla «Falta: escríbelo aquí»,
  al escribirlo `DatosDelAsunto.guardar` + «Guardado en el asunto.» + nota automática; lo que viene solo, «· viene solo»; también los «solo aquí» vacíos, con su ⋮).
- Una entrada de `porTipo` lleva `aMano: true` (añadida con «+ Añadir dato») o `dePlantilla: true` (viene de una plantilla; no se enseña dos veces); «Pedir al
  crear» es no llevar `sinPedirAlCrear`. «Obligatorio» ya no se enseña ni se exige (se conserva en el fichero). La migración deja pedido lo que ya se pedía.
- «Pedirlo antes» desaparece de «Faltan datos» (`DatosDelAsuntoVista`); «+ Añadir campo» de la ficha pasa a «+ Añadir dato» (misma ventana de elegir).
- Pruebas: `pruebas/datos-del-tipo.mjs` (puras) y `pruebas/datos-del-tipo-pantalla.mjs` (Chromium, demostración de la fila 859: FACTURA).
