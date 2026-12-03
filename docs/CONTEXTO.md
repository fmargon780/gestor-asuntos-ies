# Proyecto: Gestor de Asuntos / Expedientes — IES Fuente Lucena

Documento técnico, **para programar**: solo lo que es verdad hoy, sin fechas ni relatos. Para
decidir, lee primero `docs/CONTEXTO-CORTO.md` (dirección, reglas de nombres, qué está hecho, qué
falta). El porqué de cada decisión y el diario completo están en `docs/HISTORIA.md`.

---

## 0. Documentos por zona (fila 65, 19-sep-2026)

Este documento es el índice y las reglas comunes. El detalle de cada zona vive en su propio
documento hijo, dentro de `docs/contexto/`, por debajo de 40 KB cada uno. Al terminar una
instrucción de la cola que toque una zona, se actualiza su documento hijo, no este índice (salvo
que cambie algo general).

| Documento | Qué lleva |
|---|---|
| `docs/contexto/ASUNTOS.md` | Crear, editar, la ficha, "Lo pide" y duplicados de un asunto |
| `docs/contexto/ASUNTOS-ARCHIVO.md` | Papelera, archivar/reabrir, atascos, índice del ARCHIVO y fichas huérfanas (partido de `ASUNTOS.md` en la fila 78) |
| `docs/contexto/PERSONAS.md` | Terceros, RegAlum, personal, empresas, grupos, DNI y la ficha del tercero |
| `docs/contexto/TUTORES-Y-ADMINISTRACIONES.md` | La lista única de categorías y sus puntos previstos; los tutores legales (fila 166) y las Administraciones (fila 167) como tercero |
| `docs/contexto/DOCUMENTOS.md` | El nombre y el registro de un documento, el código de verificación, "Por clasificar" |
| `docs/contexto/DOCUMENTOS-PDF.md` | Generar el documento de Word, separar/unir un PDF y ajustar su tamaño |
| `docs/contexto/NOMBRES-FIJOS.md` | Los nombres de carpeta y de documento con número único (`A26-0137`, `D26-01234`), los datos del documento en la ficha, `_Previas`, nombres cortos de 25 y el largo de las rutas (fila 239) |
| `docs/contexto/WORD-EN-LA-APP.md` | Lo que falta antes de generar un Word, el Word dentro de la aplicación («Guardar PDF», «Imprimir», fila 155) y la subcarpeta «Versiones previas» (fila 160) |
| `docs/contexto/TABLAS-DE-DATOS.md` | Las tablas de datos (tutorías de Séneca, `datos/Tablas`), sus huecos y el certificado de función tutorial (fila 110) |
| `docs/contexto/CORREO-Y-SENECA.md` | La bandeja de Gmail, sus adjuntos, las plantillas de correo y el cuadro de Séneca |
| `docs/contexto/ETIQUETAS.md` | Imprimir etiquetas: modelos de hoja, diseños, familias, hoja empezada y PDF (fila 344) |
| `docs/contexto/HITOS-Y-GUIAS.md` | Las guías del procedimiento, los hitos de un asunto, "Qué me toca" y "Cuentas" |
| `docs/contexto/ESTADO-DEL-ASUNTO.md` | El estado del asunto es su hito actual: los dos montones, «Esperando a…», «Estamos en este paso», la guía mínima (fila 129) |
| `docs/contexto/HITO-MESA.md` | El hito a pantalla completa (la mesa de trabajo), su guion y "Traer los guiones del instituto" (fila 109) |
| `docs/contexto/CAMPOS-Y-TIPOS.md` | Los campos propios y calculados de cada tipo de asunto, y Ajustes de un tipo |
| `docs/contexto/PANTALLA.md` | La cabecera fija, el refresco, la barra lateral, el tablón, el panel de lectura, la presencia |
| `docs/contexto/FICHEROS-DEL-REPOSITORIO.md` | La tabla de todos los ficheros del repositorio, uno por uno |
| `docs/contexto/QUE-ESTA-HECHO.md` | La lista completa de lo que ya está hecho, una línea por cosa (pasada del resumen en la fila 498) |

**Por qué está partido así** (antes de la fila 65 esto era un único documento de 244 KB): tres
averías de fichero (`docs/HISTORIA.md`) salieron de reescribir ficheros demasiado grandes para
cambiar dos frases. Partir por módulos hace que cada subida solo toque el trozo que de verdad ha
cambiado. Detalle completo en `docs/DOCUMENTOS-QUE-QUEPAN.md` y en `docs/HISTORIA.md`.

## 1. Cómo funciona la aplicación

**(3-dic-2026, fila 842) Hoy la app se abre solo en `https://gestor-asuntos-ies.github.io`**, y fusionar en
`main` la publica (la acción `publicar-github.yml` se lanza sola). Las direcciones de Vercel que se nombran
más abajo ya solo enseñan la página «El Gestor de asuntos se ha mudado» (`mudada/`): lo que este documento
cuenta de publicar en Vercel es historia. Vale `docs/842-PUBLICAR-EN-UN-SOLO-SITIO.md` y `CLAUDE.md`.

Web publicada en Vercel bajo el dominio propio **https://asuntos.fmargon.com** (proyecto
`gestor-de-asuntos`, equipo `team_gnCjBLTS8m8PNTFVUf7ST0uN`), que trabaja sobre la carpeta de
Dropbox del propio ordenador, con el selector de carpetas del navegador (Chrome o Edge). Sin
cuenta de Dropbox, sin servidor y sin base de datos aparte: los datos no salen del ordenador. La
dirección de Vercel, `https://gestor-de-asuntos.vercel.app`, sigue viva y sirve para comprobar lo
publicado con `curl` desde fuera del centro (la red del IES bloquea `vercel.app`).

Las carpetas señaladas y el nombre de usuario se guardan en el navegador (IndexedDB, ver la
sección 6) **atados a la dirección de la web**: si la dirección cambia, hay que volver a
señalarlas.

**Copia de pruebas** (fila 222, 28-sep-2026, `docs/COPIA-DE-PRUEBAS.md`): la rama `pruebas` del
mismo repositorio y del mismo proyecto de Vercel se publica en **https://pruebas.fmargon.com**
(o, mientras no se asigne el dominio a mano, en la dirección automática de su *preview*). Ahí no
se señala ninguna carpeta: «Entrar con datos de demostración» (o `?demo=1&auto=1`) activa, dentro
de la propia aplicación publicada, un disco y un almacén de mentira en memoria (`js/demo/disco.js`,
misma idea que `pruebas/navegador.mjs`) y construye un juego de datos inventados llamando a las
mismas funciones que usan las pantallas (`js/demo/datos.js`: nunca JSON escrito a mano). Nada se
guarda de verdad: recargar, o «Volver a empezar», deja todo como al principio. `js/demo/arrancar.js`
es el único fichero de esa carpeta que se descarga siempre (la Content-Security-Policy no deja
decidirlo con un script en línea); el resto (`disco.js`, `datos.js`, `franja.js`, `css/demo.css`)
solo se pide cuando la visita es de pruebas, así que en `asuntos.fmargon.com` no se descarga nada
de ellos. Es la primera de las dos filas del método «purgar los fallos antes de producción»: la
segunda, `docs/REVISOR-ANTES-DE-PUBLICAR.md` (fila 223), hará que el código se trabaje primero en
esta rama y solo pase a `main` con el visto bueno de un revisor.

Decisiones de diseño:

- Nuevo asunto empieza por la persona (fila 197): un buscador único busca en todas las
  categorías a la vez, y la parrilla de tipos se limita a la suya en cuanto se elige; el camino
  «tipo primero» sigue existiendo, para quien prefiera empezar por ahí.
- Los tipos de asunto se crean en Ajustes o, con nombre, nombre corto y categoría, desde Nuevo
  asunto («+ Crear tipo nuevo», `js/tipo-al-vuelo.js`, fila 128); la guía, los campos y las
  plantillas, siempre en Ajustes. Los de DOCUMENTO sí se crean al vuelo, desde el propio cuadro.
- Se puede ver el archivo completo de un tercero.
- La ficha del alumnado enseña arriba la edad actual, el DNI y el contacto de los tutores.
- Además de arrastrar un documento a la carpeta, se puede elegir desde la app en la carpeta
  donde esté: se guarda una copia ya con el nombre montado, y el original se queda donde estaba.

**Estado del asunto.** Es su hito actual («Hito N de M · título»), y de él sale solo si va en
"Pendiente de Administración" o en "Pendiente de terceros" (fila 129,
`docs/contexto/ESTADO-DEL-ASUNTO.md`). Ya no hay estados escritos a mano: `estados.json` se sigue
leyendo pero no se enseña ni se edita.

**Vía de comunicación preferente.** Es del asunto, no del tercero. `js/via-contacto.js` ofrece
como botones los teléfonos o correos que ya están en el CSV del tercero, tanto en
`App.editarVia` (el cuadro de siempre, que sigue usando la tarjeta de la lista) como, desde el
18-sep-2026 (fila 52), dentro del cuadro "El encargo" de la ficha del asunto
(`LoPide.controles`).

**Fecha límite** (`js/plazos.js`). Opcional, en la ficha de `asuntos.json`, nunca en el nombre.
Los días se cuentan naturales; si hace falta contar días hábiles, se cambia la fecha a mano. Un
plazo vencido, el de hoy o el de mañana salen en rojo o ámbar; el resto, en gris. Los tipos de
asunto pueden llevar unos días de plazo por defecto, en Ajustes.

**Asuntos recurrentes** (`js/recurrentes.js`, `_GESTOR/recurrentes.json`). Se apuntan una vez,
con el tipo, el tercero, cada cuánto y el día (y el mes, si es anual); la aplicación calcula sola
cuándo toca la siguiente a partir de la última vez que se creó. Las carpetas no se crean solas:
sale un aviso y hasta que no se pulsa el botón no se crea nada.

**¿Esto no lo hicimos ya?** (`js/duplicados.js`). Antes de abrir un asunto se mira si ese
tercero ya tuvo otro igual, mirando barato: solo su carpeta del ARCHIVO y los abiertos.

**Buscador de tipos** (`js/tipos-buscador.js`). Con muchos tipos, tres letras filtran la
parrilla y arriba salen los más usados.

**Editar un asunto abierto** (`js/asuntos-editar.js`). Cambiar datos es cambiar el nombre de la
carpeta, y la ficha viaja con ella. **En el ARCHIVO no hay botón Editar**: el nombre de una
carpeta archivada es el rastro de aquel día.

**Copiar el Nº de identificación escolar** (`js/copiar.js`). Solo en la categoría ALUMNADO, para
no confundirlo con los cuatro caracteres del documento del personal ni con el NIF de una
empresa. También se copia el nombre de un documento, sin la extensión.

**Crear el tipo de documento desde el propio cuadro.** La última opción del desplegable abre un
campo para crearlo ahí mismo, sin salir a Ajustes.

**La guardia contra duplicados de nombres** (`js/util.js`, `U.parecidos` / `U.dejaCrear`).
Reduce cada nombre a su hueso: sin mayúsculas, sin tildes, sin espacios, guiones ni puntos, y
sin la S del plural. Si ya está escrito de otra manera, no se crea y se dice cuál es el que hay;
si solo se parece, avisa, enseña los parecidos y deja decidir. Se usa en **cinco puertas**: el
cuadro de documentos, tipos de asunto, estados, tipos de documento y campos propios. Si hace
falta en otro sitio, se llama desde `js/util.js`: no se copia.

Tipos de asunto (fila 279): las puertas que crean un tipo o le cambian el nombre (Nuevo asunto, caja «Buscar o crear»,
«Cambiar el asunto», «Añadir X a la lista» de la ficha, «Cambiar el nombre») ya no usan `U.dejaCrear`: llaman a
`TiposParecidos.confirmarNombre`, que mira también los nombres antiguos (`alias`) y los cortos y abre un solo cuadro,
«¿Es otro tipo de verdad?» (`BuscarOCrear.confirmarTipo`). «Crear de todas formas» saca el nombre del `alias` de quien lo
llevaba y apunta la pareja en `tipos-distintos.json`; un nombre igual (o nombre corto de otro) no se crea, y al cambiar
el nombre a uno que existe se ofrece «Unir con él». La biblioteca del centro y la papelera tratan un nombre antiguo como
ese tipo (papelera: pregunta). Los tipos de documento siguen con `U.dejaCrear`.

**Aviso de que el RegAlum.csv está viejo.** Se mira la fecha del propio fichero en
`_GESTOR/datos`: ámbar al pasarse, rojo al doblar el plazo o si no hay ninguno. Cuántos días es
"viejo" depende de la época del año (día-mes, sin año, pueden dar la vuelta al año), configurable
en Ajustes y guardado en `_GESTOR/frescura.json`. De partida: comienzo de curso (01-09 a 31-10)
cada 7 días; matrícula y verano (01-06 a 31-08) cada 15; escolarización (01-03 a 30-04) cada 15;
el resto del año, cada 30.

**La versión, a la vista** (`App.VERSION`, en `js/version.js`). En la pantalla de entrada y,
dentro, abajo a la izquierda, con fecha y hora de España (`10-sep-2026 · 13:55`). Sirve también
para comprobar que Vercel ha publicado de verdad (ver la sección 8). **Desde la fila 76
(25-sep-2026, `docs/VERSION-AL-PUBLICAR.md`) la web la genera sola al publicar**: el
`buildCommand` de `vercel.json` (`scripts/version-al-publicar.mjs`) escribe la hora de España de
ese momento en la copia que sirve Vercel, sin ningún commit (el fichero de git no cambia; si algo
falla, se queda la escrita). La escrita a mano en `js/version.js` sigue haciendo falta: la usan
la copia sin internet (que se genera del repositorio y solo se actualiza si cambia) y quien abra
`index.html` en local. Así que se sigue poniendo en cada subida de código, **con la hora real**,
sacada del reloj (`TZ='Europe/Madrid' date`), nunca a ojo ni sumando algo a la de antes (aviso de
Francisco del 17-sep-2026; receta exacta en `js/version.js`).

**La versión nueva, sin franja (filas 178 y 325, `docs/VERSION-NUEVA-SIN-FRANJA.md`):** la web
(`js/aviso-version-web.js`, cada 30 minutos y al recuperar el foco, sin guardado en marcha) y la copia
sin internet con la aplicación abierta (`js/actualizar-copia.js`, `comprobar(true)`) ya no pintan la
franja amarilla: `MarcaVersion.poner(versionNueva, alActualizar)` (`js/marca-version.js`) cuelga
«hay versión nueva» junto al número de versión de `#usuario-pie` (un observador la vuelve a colgar si
`js/nucleo.js` o `NovedadesVentana.hacerPulsable` rehacen el pie). Al pulsarla, `U.preguntar`
(«Actualizar el Gestor») y, al aceptar, `alActualizar` en esa misma pulsación. Nada recarga sola. La
copia sin internet se actualiza al abrir si tiene permiso; si no, `ActualizarCopia.pendiente()` guarda la
versión y `ActualizarCopia.alEntrar()` (una línea en `btn-entrar`, tras `PermisosCarpetas.pedirAlEntrar`,
que lanza en su misma tanda la petición del permiso de la carpeta de la copia) la baja y recarga, con
tope de 60 s y espera de 2 s a la comprobación. Quien recarga para actualizar llama a
`EntrarSola.apuntar()` (`js/entrar-sola.js`, `sessionStorage` `gestor-entrar-sola`, 60 s): al cargar,
con permiso sobre las dos carpetas (solo `queryPermission`) y nombre, entra por el botón; si no, «Gestor
actualizado a la versión …. Pulsa «Entrar».». La franja ámbar queda para cuando algo falla (sin carpeta
recordada, carpeta equivocada, actualización fallida, versión que no se puede comprobar). Copia de
pruebas: `versionnueva=1` (`js/demo/version-nueva.js`).


## 2. Cómo trabajamos el código ← LÉELO ANTES DE TOCAR NADA

**El repositorio de GitHub es la versión buena.** Repositorio privado
`fmargon780/gestor-asuntos-ies`, rama `main`.

1. Se escribe el código y se sube al repositorio.
2. Vercel publica solo, en la misma dirección.

**Un solo proyecto de Vercel** (`gestor-de-asuntos`). No crear otro: ver `CONTEXTO-CORTO.md`,
sección 7.

**Nunca editar líneas sueltas con Francisco delante: fichero entero, siempre.**

**La regla que no se puede olvidar** (ver `CONTEXTO-CORTO.md`, sección 0): al terminar
cualquier instrucción de la cola, actualizar este documento y `CONTEXTO-CORTO.md` **sustituyendo
la línea vieja, no añadiendo una debajo**, y anotar en `docs/HISTORIA.md` lo que merezca
recordarse, con su fecha.

**Tope de 400 líneas por fichero de código** (fila 560, 10-nov-2026, `docs/560-PARTIR-FICHEROS-GRANDES.md`; antes 600, fila 133). Uno nuevo nace por debajo; los que ya lo pasan solo se parten en una tarea aparte, por temas, de menos de 400,
moviendo funciones enteras: el estado que comparten va en un objeto interno (`X._interno`, o
`window.XNucleo`), cada trozo se carga justo después de su origen **en su lista `js/cargar-piezas-N.js`** (no en `index.html`), y las pruebas
que cargan el origen suelto (con `vm`) cargan también sus trozos.

**`index.html` ya no lleva las etiquetas `<script>` de las piezas ni el HTML de las ventanas** (fila 560): lo escriben, con `document.write` y en el mismo orden y sitio, `js/cargar-piezas-1.js`, `-2.js` y `-3.js` (la lista de piezas de código: el orden de la lista ES el orden de carga) y `js/pagina-*.js` (las ventanas). Así cargan igual de seguidas también desde el disco (`file://`, copia sin internet). Las pruebas que leen el texto de la página sin navegador usan `pruebas/apoyo/index-entero.mjs`, que lo vuelve a armar. Un fichero de código nuevo: una línea en la lista que toque (nunca en `index.html`).

### Publicar: comprobarlo siempre, no darlo por hecho ← IMPORTANTE

**Subir al repositorio no garantiza que Vercel publique.** Después de subir algo hay que
comprobar qué se está sirviendo:

    curl -s "https://gestor-de-asuntos.vercel.app/js/nucleo.js?v=<algo distinto cada vez>"
    y mirar la línea App.VERSION

El `?v=` es imprescindible: sin él se puede recibir una copia guardada.

- **Comprobar la versión no basta: hay que comprobar cada fichero que se ha cambiado**, con
  `curl` + `grep` de un nombre de función nuevo por cada fichero tocado.
- **Cada commit es una publicación, y van en cola.** Con la cuenta gratuita, varios commits
  seguidos pueden tardar quince o veinte minutos, y mientras tanto la web sirve una mezcla.
  **Conviene agrupar los ficheros en los menos commits posibles** y comprobar al final.
- **Una publicación de Vercel es del árbol entero.** Si la cola se atasca, un commit trivial
  nuevo publica todo lo pendiente.
- `curl -sI` devuelve `x-vercel-cache` y `last-modified`. Si no se mueve en quince minutos, está
  atascado: se fuerza. **Forzar más de dos veces no arregla nada.**
- El panel de Vercel solo lo puede mirar Francisco: hay que decirle exactamente qué mirar.
- **Comprobar que está publicado no es comprobar que funciona.** La comprobación de verdad es la
  prueba en navegador de `pruebas/`.
- **El conector de Vercel no sirve para esto:** da 403 y 404.
- `vercel.json` manda `Cache-Control: public, max-age=0, must-revalidate` para todo, y desde la fila
  132 `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` y `Content-Security-Policy:
  frame-ancestors 'none'; object-src 'none'; base-uri 'self'; script-src 'self' blob:` (desde la
  fila 178: ya no había manejadores en línea que lo impidieran —`grep 'onclick="' index.html` da
  cero—, así que se pudo añadir `script-src`; `blob:` por el trabajador de pdf.js. Sin política de
  conexiones a propósito: la aplicación llama a Apps Script).
- **El plan gratuito (Hobby) solo da 100 publicaciones al día a toda la cuenta** (filas 48 y 331, `docs/PUBLICAR-SOLO-AL-TERMINAR.md`): Vercel no publica nada solo (`vercel.json`: `git.deploymentEnabled: false`, sin `ignoreCommand`, porque las publicaciones canceladas también cuentan). Cada fila con código publica una vez, a propósito, con `create_deployment` tras fusionar en `main`. Prueba: `pruebas/sin-publicacion-automatica.mjs`.

### Ficheros del repositorio

La tabla completa, fichero por fichero, vive en `docs/contexto/FICHEROS-DEL-REPOSITORIO.md` (fila 65, 19-sep-2026: se movió aquí por tamaño). Actualízala al añadir, quitar o mover un fichero.

### Lo que la aplicación guarda en `_GESTOR`

Dentro de la carpeta de asuntos abiertos, y por tanto compartido:

| Fichero | Qué es |
|---|---|
| `tipos.json` | Tipos de asunto y sus clases de tercero (fila 493: `categorias`, lista en el orden de `Nombres.CATEGORIAS`; `categoria` = la primera; sin `categorias` vale `[categoria]`: `Nombres.categoriasDe`). `formularios` (fila 82): claves del catálogo de `datos/formularios.json` que aplican a cualquier asunto de ese tipo, sin depender de ningún paso |
| `tipos-documento.json` | Tipos de documento |
| `estados.json` | Estados de tramitación de antes de la fila 129: ya no se enseñan, ni se editan, ni se cargan al entrar (fila 132: fuera su código); solo los lee una vez el paso único (`js/estado-migracion.js`). No se borra del Dropbox |
| `asuntos.json` | Ficha de cada asunto: quién lo abrió, estado, vía, notas, cierre, pasos, fecha límite, documentos pendientes de registro, relacionados, campos configurados del tipo, hilos de correo enganchados, quién ha pedido la gestión (`loPide`) |
| `guias.json` | Los pasos de cada tipo de asunto, con sus preguntas y opciones |
| `recurrentes.json` | Los asuntos que se repiten y cuándo tocan |
| `frescura.json` | Cada cuántos días avisar de que el RegAlum.csv está viejo |
| `tablon.json` | Las notas rápidas del tablón, con su marca de privada |
| `campos.json` | Los campos propios y los campos configurados de cada tipo de asunto; y, en `porTipoDocumento` (fila 96), los campos de un tipo de documento que entran en el nombre del fichero; y, en `textoPorTipoDocumento` (fila 201), el «Texto por defecto» de un tipo de documento para el texto adicional del nombre (con huecos; `tipos-documento.json` sigue siendo solo una lista de nombres, sin tocar) |
| `papelera.json` | El índice de la papelera: qué se ha borrado, de dónde y cuándo |
| `papelera-borrados.json` | `{ borrados: [...] }`: el rastro de lo borrado del todo de la papelera, sin contenido (fila 203) |
| `no-duplicados.json` | Grupos de posibles duplicados descartados con "No son el mismo", por la firma de sus nombres |
| `envios.json` | **Es una lista, no un objeto.** Los encargos vivos de "mandar documentos por correo": `{ id, asunto, para, creado }` |
| `plantillas.json` | `{ firma, centro, localidad, direccion, codigo, provincia, cargo, consejeria, lista: [{ id, tipo, categoria, nombre, texto, adjuntar? }], documentos: [{ id, tipo, categoria, nombre, fichero, tipoDocumento, texto, firmante, vistoBueno, conLogoCentro }] }`: `lista` para el correo y el mensaje de Séneca, `documentos` para las plantillas de Word. `consejeria` es del membrete (con `centro`; fila 149: lo dibuja la app, `membreteCaja` ya se ignora) y `conLogoCentro` dice si esa plantilla lleva el logo del centro (sin la clave, sí); `firmante`/`vistoBueno` de cada plantilla de documento son el `id` de un cargo de `cargos.json`; `provincia` (fila 84) solo se usa para el hueco `{{PROVINCIA}}` de un impreso oficial |
| `cargos.json` | `{ cargos: [{ id, nombre, orden, tratamiento, ocupantes: [{ id, persona, desde, hasta }] }] }`: los cargos del centro (Dirección, Secretaría…) y quién los ha ocupado, con fechas (`js/cargos.js`, fila 81, docs/FIRMANTES-Y-MEMBRETE.md). Al generar un documento, la firma la pone quien ocupaba el cargo en la fecha del documento |
| `formularios-campos.json` | `{ "<clave del catálogo>": { "<casilla del PDF>": "{{HUECO}}" } }`: qué casilla de cada impreso oficial recibe qué dato del centro (`js/formularios-rellenar.js`, fila 84, docs/FORMULARIOS-CON-LOS-DATOS-DEL-CENTRO.md). Solo siete huecos posibles, ninguno de persona: `{{CENTRO}}`, `{{CODIGO CENTRO}}`, `{{DIRECCION CENTRO}}`, `{{LOCALIDAD}}`, `{{PROVINCIA}}`, `{{CURSO}}`, `{{HOY}}` |
| `hitos.json` | `{ ajustes: { responsables, noLectivos, festivos }, porAsunto: { <clave>: { creados, hitos } } }`: los hitos vivos de cada asunto abierto (ver "Los hitos de un asunto") |
| `grupos.json` | `{ grupos: [{ id, nombre, miembros: [{ categoria, nombre }], creadoPor, creadoEl }] }`: los grupos propios de personas, gestionados en `js/grupos.js` (ver "Grupos de personas") |
| `usuarios.json` | `{ nombres: [...] }`: los nombres ya usados para entrar, para el desplegable de la pantalla de entrada (`js/usuarios.js`, fila 72). Comparación exacta a propósito: "Francisco" y "francisco" quedan como dos nombres |
| `borrados-listas.json` | `{ tipos, estados, tiposDocumento, recurrentes, asuntos }`: cada uno, un array de `{ clave, borradoEl }` con lo borrado de esa lista (`js/borrados-fusion.js`, fila 77). `asuntos` (fila 176, `docs/DATOS-ENTRE-ORDENADORES.md`) son las lápidas de un asunto archivado, mandado a la papelera, unido o renombrado (`{ clave, borradoEl, motivo }`): mientras dure, `App.anotar`/`App.anotarLista` no dejan crear esa clave. No se enseña en ningún sitio salvo Ajustes → Mantenimiento (cuántos hay y quitarlos pasados 90 días) |
| `informes.json` | `{ ultimoEnviado: 'AAAA-MM-DD' }` (fila 196, `docs/AVISOS-A-QUIEN-LO-PIDE.md`): la fecha del último «Preparar informe para dirección» (`js/cuentas-informe.js`) enviado de verdad, para contar solo los asuntos cerrados desde entonces; sin fichero, se cuentan los últimos 30 días |
| `datos/*.csv` | Alumnado (Séneca), personal, empresas y otros; `tutores.csv` (fila 166), los tutores legales que ya son tercero de un asunto |
| `datos/administraciones.json` | Los organismos y centros educativos, su «Depende de» y su árbol de departamentos (fila 167, `docs/contexto/TUTORES-Y-ADMINISTRACIONES.md`). Fuera de los diecinueve: su propia cola y su copia del día |
| `PAPELERA/` | Las carpetas y ficheros borrados, cada uno en su subcarpeta `AAMMDD-HHMM <nombre>` |
| `PLANTILLAS/` | Los `.docx` que Francisco sube a mano, colgados de un tipo desde Ajustes › Plantillas de documento. También `logo-centro.png` (fila 149, el logo opcional del membrete; `membrete.png` de la fila 81 ya no se usa), y los `.docx` del centro que trae solo el botón "Cargar las plantillas del centro" (fila 83, `plantillas/` del repositorio): las dos son las únicas veces que la propia aplicación escribe ahí. No lleva copia de seguridad: no es uno de los diecinueve ficheros compartidos |
| `presencia/<hueso>.json` | `{ usuario, asuntos: { <clave del asunto>: { ultima } } }`: quién tiene abierta la ficha de cada asunto, y desde cuándo. Desde la fila 176 (26-sep-2026, `docs/DATOS-ENTRE-ORDENADORES.md`), un fichero por usuario (`U.hueso`, sin tildes, mayúsculas ni espacios): cada ordenador solo escribe el suyo, así que ya no deja copias en conflicto. **A propósito, fuera de los diecinueve**: no pasa por `Copias.guardar` (nada de copia de seguridad), no entra en `Papelera`. `js/conflictos.js` sí borra sin preguntar cualquier copia en conflicto que quede dentro (dato que caduca solo). El `presencia.json` viejo (de antes de esta fila) se borra solo al entrar. Se escribe y relee directo con `Carpetas` (ver "No pisarse en un mismo asunto") |
| `preferencias/<hueso>.json` | `{ usuario, columnasInicio: [plazo, tercero, tipo, hito, quien, inicio en el orden de esa persona] }` (fila 368, `js/inicio-columnas.js`): el orden de las columnas de Inicio de cada persona. Un fichero por persona (`U.hueso` del nombre, sin nada compartido que pisar en Dropbox); se borra al «Restablecer columnas». Sin él, el orden de siempre. No va en `Copias.guardar` ni lleva copia del día. En «solo consultar» no se escribe aquí: `localStorage` |
| `indice-archivo.json` | `{ version, hechoEl, hechoPor, recuento: { CATEGORIA: nº de carpetas de tercero }, asuntos: [{ nombre, categoria, tercero, ruta, fecha, tipo, curso, grupo, documentos, registros, sueltoEn }] }`: el índice guardado del ARCHIVO (`js/archivo-indice.js`, ver "El índice del ARCHIVO"). **También fuera de los dieciocho**, por el mismo motivo que `presencia.json`: se puede rehacer entero en cualquier momento con "Reconstruir el índice", así que no necesita copia de seguridad, papelera ni fusión de conflictos. Se escribe y relee directo con `Carpetas` |
| `base/` | Las tablas para estadísticas y cruces (fila 334, `docs/DATOS-2-TABLAS-PARA-INFORMES.md`): asuntos, hitos, personas y documentos de lo archivado, en `base/<curso>/<AAAA-MM>-<ordenador>.jsonl` (una línea por apunte; cada ordenador escribe solo los suyos y solo añadiendo al final), y `base/personas-<ordenador>.jsonl` con el diccionario de códigos de persona. **Fuera de los diecinueve: sin copia de seguridad ni fusión, se rehace con «Poner al día»** (`js/base*.js`, ver `docs/contexto/ASUNTOS-ARCHIVO.md`) |
| `control-registro.json` y `control-registro/<año>.json` | Fila 259 (`docs/CONTROL-DEL-REGISTRO.md`, `js/control-registro.js`): el control del registro de entrada y de salida. El pequeño: `{ _esquema, desde, subidas: { E|S: { el, por, hasta } }, decisiones: { <código>: { que: 'no-necesita'\|'asunto', numero, carpeta, por, el } }, clasesSinAsunto: { E, S } }`; los apuntes subidos de los listados CSV de Séneca, uno por código, en un fichero por año de registro (`{ _esquema, apuntes }`), solo con `Fecha de registro` ≥ `desde`. **Fuera de los diecinueve**: directo con `Carpetas` y `ColaGuardado`, releyendo antes de escribir. El emparejado con los asuntos se calcula cada vez, no se guarda |
| `rutas.json` | `{ abiertos, archivo }`: dónde están las dos carpetas DENTRO de Dropbox, con `/`, igual para los dos ordenadores (fila 161, `js/copiar-ruta.js`, botón «Ruta»). Pequeño, como `margenes-pdf.json`: se relee antes de guardar y pasa por `Copias.guardar` |
| `responsable-migrado.json` | La marca de la pasada única de la fila 159 (personas → «Administración» en guías y biblioteca; los dos hitos de firma). **Fuera de los diecinueve**, como `estado-migrado.json` |
| `estado-migrado.json` | `{ hechoEl, hechoPor, creados, enEspera }`: la marca de que el paso único de la fila 129 ya se hizo (`js/estado-migracion.js`). **Fuera de los diecinueve**, como `presencia.json` |
| `correos-a-mano.json` | `{ _esquema, porClave: { <documento de la persona>: { correo, nombre, quien, cuando } } }` (fila 299, `js/correos-a-mano.js`): el correo que alguien escribió a mano al enviar a un tutor o tutora del grupo que no lo tenía en su ficha de PERSONAL. Por `ColaGuardado`, fundido por clave, dentro de las copias diarias |
| `actividades.json` | `{ _esquema, tipoMarcado, actividades: [ { id, asunto: {numero, nombre}\|null, nombre, inicio, fin, salida, regreso, lugar, departamento, horas, unidades: [{unidad, van, de}], alumnado, profesorado: [{nombre, clave, papel: organiza\|acompana}], anulada, enPapelera, antigua, creadaPor/El, cambiadaPor/El } ] }` (fila 306, `js/actividades.js`): las actividades extraescolares; el alumnado que va es `ficha.relacionados` del asunto (`ficha.actividad = { id }`), el profesorado vive aquí. Compartido: se funde por `id` (gana el `cambiadaEl` más reciente) |
| `datos-origen.json` | `{ _esquema: 1, ficheros: { <RegAlum.csv \| ALUMNADO-BD.json \| RelPerCen…csv>: { via, fechaOriginal, nombreOriginal, traidoEl, traidoPor, marca, subidoPor } } }` — por dónde llegó cada fichero de alumnado y personal (fila 319, `js/datos-que-tengo.js`) |
| `copias/*.json` | Copias de seguridad de los diecinueve ficheros de arriba, una por día, 30 como mucho de cada uno |

**Los CSV van en `datos`, no en `_GESTOR`.** `js/rescate-datos.js` los baja solos al entrar.

Cada nota de `asuntos.json` es `{ texto, quien, cuando }`, y las de correo llevan además
`correo`, `enlace` y `enlaceTexto`. La ficha de un asunto guarda también `pasosHechos`,
`pasosElegidos`, `pendientesRegistro` (los nombres de fichero que faltan por registrar) y
`hilos` (los hilos de Gmail enganchados a ese asunto; ver "De un correo a un asunto").

**La carpeta de la bandeja de correos no es de `_GESTOR`**: está en el Drive de cada uno, y ahí
la aplicación escribe `seguidos.json` para el recolector de Apps Script.

**Todo fichero compartido se relee justo antes de escribirlo.** Son dos ordenadores sobre la
misma carpeta: sin releer, el último en guardar borra lo del otro. Lo hacen los diecinueve ficheros de
arriba.

**Y en este ordenador, de uno en uno** (fila 99, 23-sep-2026, `docs/GUARDAR-EN-FILA.md`,
`js/cola-guardado.js`). `ColaGuardado.poner(fichero, fn)` pone cada «leer-cambiar-escribir» detrás
del anterior del MISMO fichero: `App.guardarRegistroFresco` (y con él `App.anotar`), `Hitos.cambiar`
y la fusión de copias en conflicto de `asuntos.json` y `hitos.json`. Desde la fila 130
(`docs/GUARDAR-Y-ENVIAR-SIN-SORPRESAS.md`) también el tablón (sus cambios, su fusión y devolver una
nota de la papelera), los CSV de terceros (`js/datos-listas.js`, releyendo dentro de la cola),
`borrados-listas.json` y `indice-archivo.json`. Nunca se llama a `poner` del
mismo fichero desde dentro de un `fn` que ya está en esa cola (se esperaría a sí mismo). Sin el
módulo, se guarda igual, sin fila (`App.enFila`). `guardarRegistroFresco` trabaja sobre una copia
local y solo la pasa a `App.E.registro` al terminar la escritura. `ColaGuardado.hayGuardado()`
(también cuenta `Copias.guardar` y los traslados de carpeta) hace que presencia, el vistazo a la
carpeta y la búsqueda de conflictos se salten su pasada. Además:

- La copia del día se comprueba con `Carpetas.existeFichero` (antes `existe`, que busca una
  carpeta: rehacía la copia y listaba `copias/` en cada guardado) y se recuerda en memoria.
- Leer también reintenta (`Reintentar.lectura`); `NotReadableError` y `AbortError` cuentan como
  pasajeros, al leer y al escribir.
- Si `asuntos.json` o `hitos.json` llegan vacíos cuando la última lectura tenía datos
  (`App.E.asuntosEnDisco`), se relee dos veces y, si sigue vacío, error `LecturaVacia` sin tocar el
  disco (`App.cargarRegistro` se queda entonces con lo que tenía en memoria).
- Un traslado de carpeta copia las «(conflicted copy)» de Dropbox (el filtro de temporales es para
  carpetas); la fusión de conflictos de `asuntos.json` conserva todo lo de primer nivel.
- `asuntos.json` y `hitos.json` se guardan sin sangría. `recienArchivados` se marca antes de mover.

Se comprueba con `pruebas/guardar-en-fila.mjs`.

### Copias de seguridad y fichero roto

`Carpetas.leerJson` no confunde "no existe" con "no se puede leer": si el fichero existe pero el
JSON está roto, lanza un error `FicheroRoto` en vez de devolver `null` (antes se trataba igual
que si no existiera, y el siguiente guardado lo escribía encima, perdiendo todo).

- `js/copias.js` guarda, antes de escribir cualquiera de los dieciocho ficheros compartidos, una
  copia de cómo estaba justo antes, en `_GESTOR/copias/<nombre>-AAMMDD.json`. Una copia por
  fichero y día; se conservan las últimas 30 de cada uno.
- Todo lo que escribe uno de esos ficheros llama a `Copias.guardar` en vez de a
  `Carpetas.guardarJson` directamente.
- Al pulsar Entrar se comprueban los dieciocho ficheros (`Copias.comprobarTodos`). Si alguno está
  roto, **no se entra**: sale un aviso en rojo con un botón para restaurar la última copia de
  cada uno. El fichero roto se aparta como `<nombre>-roto-AAMMDD-HHMM.json` y no se borra nunca.
- En Ajustes, el bloque **Copias de seguridad** enseña cuántas copias hay de cada fichero y deja
  restaurar cualquiera a mano, por si hiciera falta sin que nada esté roto.
- **`_esquema` (fila 178):** de los dieciocho, los quince cuyo contenido es un objeto de forma fija
  (`tipos.json`, `tipos-documento.json` y `recurrentes.json` son listas, y `guias.json` es un
  diccionario dinámico por tipo: en ninguno de los cuatro cabe una clave de más sin romper algo)
  llevan en su primer nivel `_esquema: Copias.ESQUEMA` (hoy, 1). `Copias.guardar` relee el fichero
  antes de escribir: si en disco hay un `_esquema` **mayor** que el de esta app, no se escribe
  (error `EsquemaMasNuevo`, `U.fallo`: "En el otro ordenador hay una versión más nueva..."). Un
  fichero sin `_esquema` es válido (de antes de esta fila). Cada migración futura que cambie el
  formato de alguno de estos ficheros sube `ESQUEMA`. `App.fusionarConDisco` (solo listas: no le
  afecta) y las fusiones de `js/conflictos.js` conservan el mayor `_esquema` de los dos lados.
- **Copia verificada (fila 178):** tras escribir la copia del día (solo la primera de cada
  fichero), se relee y se le hace `JSON.parse`; si falla, se reintenta una vez; si sigue sin
  poder leerse, no se escribe el original (error `CopiaNoVerificada`, `U.fallo`: "No he podido
  guardar: la copia de seguridad no se ha escrito bien...").

Se comprueba con `pruebas/copias.mjs`.

### Pasar a Drive (fila 458, `docs/PASAR-A-DRIVE.md`)

Ajustes → Mantenimiento → «Carpetas de este ordenador» → «Pasar las carpetas a Google Drive»
(`js/pasar-a-drive-ajustes.js`; el traslado, en `js/pasar-a-drive.js`). Solo Administración y nunca en
«solo consultar». Orden: nadie más dentro (`Presencia.quienesDentro`, señal de 3 minutos; «Seguir de todas
formas»), cerrojo `_GESTOR/traslado-en-marcha.json` en Dropbox (no se copia; otro ordenador que entre queda en
solo consulta con la franja «Se están pasando las carpetas…», `PasarADrive.alEntrar` + `SoloConsulta.cerrojo`;
con más de 12 horas sin moverse, «Quitar el cerrojo»), señalar «Mi unidad» o «My Drive» (solo se comprueba el
nombre), cuenta («Vas a copiar N documentos (X GB)…»), copia, comprobación, cambio y carpeta «NO USAR».

- **Qué se copia:** cada carpeta de asunto de «asuntos vivos», el ARCHIVO, `_GESTOR` (menos `presencia/`, que
  caduca sola, y los ficheros del propio traslado) y la carpeta de la copia sin internet (`copiaCarpeta`). Los
  sueltos de la raíz de «asuntos vivos» se quedan: son la entrada (handle `entrada`, fila 455).
- **Se puede cortar:** `_GESTOR/traslado-avance.json` de Drive apunta las unidades terminadas y
  `fechas-de-dropbox.json` cada fichero copiado (`{f: fecha original, t: tamaño, c: fecha de la copia}`); al
  volver a pulsar, el ordenador que puso el cerrojo (su identificador está en `localStorage`,
  `gestor.traslado.id`) ve «Hay un traslado a medias. Seguir» y no repite lo que está bien.
- **Fechas:** `js/fechas-de-origen.js` envuelve (Proxy) `App.E.abiertos`, `archivo`, `gestor` y `datos` al entrar
  si existe `fechas-de-dropbox.json`: `getFile()` devuelve la fecha original si el tamaño no ha cambiado y la
  fecha sigue siendo la de la copia (±2 s). Claves: `abiertos/<ruta>` (incluye `abiertos/_GESTOR/…`) y `archivo/<ruta>`.
- **Cambio:** `abiertos` y `archivo` recordados pasan a Drive, `entrada` a la «asuntos vivos» de Dropbox,
  `copiaCarpeta` a la copia de Drive; `rutas.json` (el de Drive) dice `nube: "drive"`; `PASADO-A-DRIVE.json`
  (mismo identificador) en la raíz de Dropbox y en el `_GESTOR` de Drive (la fila 459 lo usa). Esa marca no sale
  en «Por clasificar» (`App.FICHEROS_DEL_SISTEMA`). La sesión sigue en la misma página, ya sobre Drive: no recarga.
- **Carpetas viejas:** la app crea «NO USAR – pasado a Drive el <dd-mm-aaaa>» y lista qué arrastrar; «Ya las he
  arrastrado» mira la raíz de Dropbox y que el ARCHIVO y la copia viejos ya no se abran (guardados como
  `traslado-archivo-viejo` y `traslado-copia-vieja`). No borra nada. En la demostración hay un botón
  «(Demostración) Arrastrar las carpetas viejas».
- **Demostración:** segundo disco de mentira, `Mi unidad` (`Demo.disco().drive`, selector `gestor-drive`);
  `?traslado=corta` corta la copia a la mitad una vez. El asunto de las Elecciones tiene diez documentos y
  «Versiones previas».
- **Sin comprobar en ordenadores reales:** que `showDirectoryPicker` sobre «Mi unidad» deje crear y escribir
  en Drive para ordenadores en modo «duplicar archivos», y qué fecha de modificación pone Drive a lo copiado.

### El otro ordenador, casa y la copia sin internet tras pasar a Drive (fila 459, `docs/PASAR-A-DRIVE.md`)

Dónde vive todo después del traslado: «asuntos vivos» (menos los sueltos de su raíz), el ARCHIVO, `_GESTOR` y la
carpeta de la copia sin internet, en la «Mi unidad» de la cuenta común (Drive para ordenadores, «duplicar archivos»,
`C:\Google Drive` en los dos ordenadores del instituto). En Dropbox se queda la raíz de «asuntos vivos» como entrada
de documentos sueltos, con `PASADO-A-DRIVE.json` y «NO USAR – pasado a Drive el <fecha>».

`js/carpetas-en-drive.js` (`CarpetasEnDrive.alEntrar`, llamado desde `js/nucleo.js` al pulsar «Entrar», después de los
permisos y **antes de crear nada**):
- **Otro ordenador del instituto:** si la raíz de «asuntos vivos» guardada lleva `PASADO-A-DRIVE.json`, aún apunta a
  Dropbox: no se crea `_GESTOR` ni nada allí y sale la franja «Las carpetas están ahora en Google Drive. Señálalas para
  seguir.» con un botón que pide, de uno en uno, la «asuntos vivos» de Drive (vale solo si su `_GESTOR/PASADO-A-DRIVE.json`
  lleva el mismo identificador), el ARCHIVO (mismo nombre que el de la marca y no el viejo) y, si la página es la copia sin
  internet (`file://`), la carpeta de la copia (`copiaCarpeta`). Si no, «Esa no es la carpeta que se pasó a Drive…».
  Guarda `abiertos`, `archivo` y `entrada` (la raíz de Dropbox) y entra. `RutaCarpetas.olvidarRutaDeOtraNube('drive')`
  borra la raíz de Dropbox apuntada en ese navegador (si no, «Ruta» seguiría dando rutas de Dropbox).
- **Casa** (Chromebook, versión web, usuario con la cuenta común): se señalan las carpetas de Drive como en cualquier
  instalación nueva; como `rutas.json` dice `nube: "drive"` y no hay `entrada`, «Por clasificar» dice «Los documentos por
  clasificar solo se ven en el instituto.» (fila 455). «Solo consultar», si estaba puesto, no se quita solo.
- **Copia sin internet vieja:** su dirección dice «NO USAR», o dice «Dropbox» y las carpetas ya están en Drive (marca en
  la raíz o `rutas.json` con `nube: "drive"`): «Esta copia es la vieja. Abre la que está en Google Drive.», con la ruta nueva
  (la raíz de Drive apuntada + el nombre de la copia de la marca) y un botón «Copiar la ruta». No deja entrar.
- `App.pintarListaUsuarios` ya no crea `_GESTOR` al arrancar (antes, con permiso ya concedido, lo habría creado en la
  Dropbox del otro ordenador).
- Para las pruebas, `window.__DIRECCION_COPIA__ = { protocolo, ruta }` hace pasar la página por una copia `file://`.
- **Sin comprobar en ordenadores reales:** la apertura de `showDirectoryPicker` sobre carpetas de Drive en ChromeOS (Archivos
  → Google Drive → Mi unidad) y que Chrome conserve los handles de la copia vieja al abrir la nueva desde Drive.

### Copias en conflicto de Dropbox, y releer siempre

Si los dos ordenadores guardan casi a la vez, Dropbox no pisa nada: deja aparte un fichero como
`asuntos (copia en conflicto de PC2 2026-09-11).json`.

- `js/conflictos.js` busca esos ficheros al entrar y cada cinco minutos.
- **Con Google Drive** (fila 457, `docs/PASAR-A-DRIVE.md`): Drive para ordenadores no hace «conflicted copy».
  Lo más probable es que deje la otra versión como `asuntos (1).json` junto a `asuntos.json`. Cuenta
  como copia en conflicto un `<nombre> (N).json` (`.csv` en `_GESTOR/datos`) **solo en la propia carpeta de
  `_GESTOR` y solo si existe también `<nombre>.json`** (`realDeDrive` en `js/conflictos.js`); nunca en
  carpetas de asuntos, donde la app pone ` (2)` a documentos a propósito. Se juntan con las mismas reglas
  y la copia va a `_GESTOR/copias`. «Qué cambia» pone «el otro ordenador» (o quien estaba dentro según
  `Presencia.quienEstabaCerca`). **La forma de Drive NO está comprobada en los ordenadores reales**: si en
  Ajustes → Problemas aparecen ficheros de `_GESTOR` con otro nombre raro, hay que añadir esa forma en
  `realDeDrive`. Todos los guardados de `_GESTOR` releen el fichero antes de escribir (revisado en la
  fila 457); si Drive se queda con el último cambio sin dejar copia, lo cubren eso y `presencia`.
- Los CSV de terceros dados de alta a mano (`solicitantes.csv`, `personal.csv`, `empresas.csv`,
  `otros.csv`, en `_GESTOR/datos`; fila 130) también se fusionan solos: unión de filas, dos iguales
  se quedan en una; con el mismo nombre y datos distintos se queda la del fichero real y la otra
  sale en **Conflictos de Dropbox** para elegir. El real se copia antes a `_GESTOR/copias`
  (`<nombre>-antes-de-unir-AAMMDD-HHMM.csv`) y la copia en conflicto se mueve allí.
- `asuntos.json`, `tablon.json` y `hitos.json` se fusionan solos: se unen los asuntos (o las
  notas del tablón) por su clave, y dentro de cada uno se unen las notas, los pasos hechos y los
  pasos elegidos (`asuntos.json`), o los hitos por su id (`hitos.json`), sin repetir nada. En
  `hitos.json`, dentro de `ajustes` solo se fusionan las altas de `responsables` y `noLectivos`.
- Los demás (`tipos.json`, `estados.json`, `tipos-documento.json`, `guias.json`,
  `recurrentes.json`, `frescura.json`, `campos.json`, `cargos.json`) cambian mucho menos y no se
  fusionan solos: salen en el bloque **Conflictos de Dropbox** de Ajustes, con dos botones para elegir
  con cuál de los dos ordenadores quedarse. El que no se elige no se pierde: los dos se guardan
  en `_GESTOR/copias` antes de decidir.
- **Releer antes de escribir**, en todos los ficheros compartidos: antes de guardar se relee el
  fichero y se suma lo que el otro ordenador haya añadido y nosotros no tengamos
  (`App.fusionarConDisco`). Por sí sola, no detecta los borrados del otro ordenador. Para tipos,
  estados, tipos de documento y recurrentes (fila 77, 20-sep-2026, `js/borrados-fusion.js`) eso ya
  no importa: borrar marca la clave en `_GESTOR/borrados-listas.json` en vez de solo quitarla de
  la lista, y cada `guardarX()` (`App.guardarTipos`, `App.guardarEstados`,
  `App.guardarTiposDocumento`, el `guardar()` de `js/recurrentes.js`) quita de lo fusionado
  cualquier clave que siga marcada, así que el borrado se respeta aunque el otro ordenador todavía
  tenga el elemento en memoria. Dar de alta a mano (o devolver desde la papelera) quita la marca:
  un alta explícita gana siempre a un borrado viejo, sin necesitar saber fechas de alta.

Se comprueba con `pruebas/conflictos.mjs`.

### Pruebas automáticas en cada subida

(Fila 633) Las pruebas se pasan siempre con `npm test` (también una sola: `npm test -- <palabra>`), nunca con `node pruebas/<prueba>.mjs` a pelo: antes de probar, `pruebas/apoyo/paquetes.mjs` comprueba que están los paquetes de `devDependencies` (versión de `package-lock.json`) y, si falta alguno, los instala con `npm ci`; si no puede, para con un solo mensaje.

`package.json` trae `playwright` (versión exacta, la que casa con el Chromium de `/opt/pw-browsers`; fila 466) y `jsdom`; `npm test` (ejecuta `pruebas/ejecutar.mjs`) levanta
el servidor local (en el primer puerto libre desde el 8123, así que pueden correr dos tandas a la vez; si el Chromium de Playwright no está, usa el de `/opt/pw-browsers` poniendo `CHROMIUM_PATH`) y corre las pruebas de `pruebas/` varias a la vez (fila 208, `PRUEBAS_A_LA_VEZ`
o `os.availableParallelism() - 1`, entre 2 y 6), fallando si falla cualquiera; con palabras en la
línea de comandos (`node pruebas/ejecutar.mjs hito mesa`) solo corren las que coinciden en el
nombre, para probar rápido lo que se está tocando mientras se trabaja una fila. Las que necesitan
tiempos finos y no aguantan ir muy cargadas de CPU están en el `EN_SOLITARIO` del propio fichero, y
corren solas, en serie, al final. Desde la fila 333 el ejecutor repite a solas la que falla en paralelo, y a esa lista no se añade ninguna más. `.github/workflows/pruebas.yml` lo lanza en cada subida y en cada
pull request a `main`, con Ubuntu, Node 20 y Chromium instalado por Playwright. Desde la fila 148 no
se lanza si el cambio solo toca `docs/` (`paths-ignore`), y dos subidas seguidas cancelan la primera
(`concurrency`, `cancel-in-progress`).

**Una prueba no se fía de un aviso que ya estaba a la vista** (fila 148): el «Asunto archivado.» del
asunto anterior puede seguir en pantalla; se espera a lo que cambia de verdad (el asunto fuera de
`App.E.listaAbiertos`).

Las pruebas de navegador leen `process.env.CHROMIUM_PATH` (si no está, Playwright usa el suyo),
para funcionar igual en local y en Actions.

**Nada de fechas escritas a mano en una prueba.** Una fecha fija (un cese, un plazo) pone la
prueba en rojo ella sola en cuanto el calendario la alcanza. Se cuentan desde hoy.

### Fichas sin carpeta

La ficha de un asunto se busca por el nombre exacto de la carpeta. Si alguien renombra o mueve
una carpeta a mano, por fuera de la aplicación, la ficha se queda huérfana: sigue en
`asuntos.json` pero no se ve en ningún lado.

- En Ajustes → Problemas, la tarjeta «N asuntos han perdido su carpeta» (`js/fichas-huerfanas.js`) cuenta, sin
  coste, qué claves de `asuntos.json` no tienen carpeta ni en abiertos ni en el archivo.
- Fila 303: con la pestaña «Problemas» a la vista la app **busca sola** la carpeta de cada una (abiertas y ARCHIVO;
  `js/carpetas-perdidas-buscar.js`), enseña el bloque «La app ha encontrado la carpeta de N de ellos» con un solo botón
  **Enlazar los N** y su «Deshacer» (`js/carpetas-perdidas-enlazar.js`), y **Buscar su carpeta** abre un cuadro con
  buscador por palabras entre todas las carpetas. Detalle en `docs/contexto/ASUNTOS-ARCHIVO.md`.
- Cada una lleva también **Quitar la ficha** (con confirmación; guarda copia antes; no va a la papelera).
- Un punto ámbar en el botón de Ajustes de la barra avisa de que hay problemas.

Se comprueba con `pruebas/huerfanas.mjs`.

### Nombres repetidos

`pruebas/nombres-app.mjs`, sin navegador: lee todos los `js/*.js`, busca las líneas `App.algo =
function` y falla si el mismo nombre se define en dos ficheros. Entra en `npm test`.

`App.VERSION` sale de `js/nucleo.js` y vive en `js/version.js`, cargado justo después: así
cambiar la versión (casi todos los commits) no obliga a resubir `nucleo.js` entero.

### Las columnas de cada CSV que mantiene la aplicación

| Fichero | Columnas |
|---|---|
| `solicitantes.csv` | Nombre · **Documento de identidad** · Nº Id. Escolar · Fecha de nacimiento · Teléfono de contacto · Correo de contacto |
| `personal.csv` | Nombre · Documento · Puesto · Teléfono · Correo |
| `empresas.csv` | Razón social · **Nombre comercial** · NIF · Contacto · Teléfono · Correo |
| `otros.csv` | Nombre · Referencia · Teléfono · Correo |
| `tutores.csv` | Nombre · Documento · Teléfono · Teléfono 2 · Correo · Correo 2 · Domicilio · Hijos (lo escribe la aplicación sola, fila 166) |

La primera columna es siempre el nombre, y es la clave con la que se busca al cambiar los
datos. **Las demás se leen por su título, no por su sitio.**

### Las carpetas que se señalan en cada ordenador

En el navegador (IndexedDB), con `Almacen`, y no se comparten entre ordenadores:

| Clave | Qué es |
|---|---|
| `abiertos` | La carpeta de asuntos abiertos |
| `archivo` | La carpeta ARCHIVO |
| `usuario` | El nombre de quien entra. **Es lo que distingue a uno de otro** |
| `bandeja` | La carpeta de Drive con los correos recogidos (opcional) |

**Van atadas a la dirección de la web.** Si la dirección cambia, hay que volver a señalarlas.

Aparte, en `localStorage`: `gestor-barra`, `gestor-filtros`, `gestor-lector-ancho`,
`gestor-ajustes-categoria`, `gestor-ruta-dropbox` (fila 161: dónde está Dropbox en ese ordenador,
para el botón «Ruta»; en la copia sin internet se deduce de su dirección) y, solo para leer,
`gestor-ruta-abiertos`/`gestor-ruta-archivo` (las rutas completas de antes de la fila 161). **El tablón no se recuerda**: nace desplegado siempre, a propósito.

### Avisos técnicos ("ojo con...")

- **Antes de colgar una función nueva de `App`, comprobar que el nombre no está cogido.** Un
  `grep` por todos los `js/` basta; las pruebas de jsdom no cazan esto, hace falta el navegador
  con la aplicación entera.
- **Solo hay un cuadro de diálogo.** `U.preguntar` usa siempre el mismo `#capa`: hay que cerrar
  el primero antes de abrir otro.
- **`p.campos` solo trae las columnas que traen algo.** Para saber si una columna existe hay que
  mirar la cabecera del CSV (`Datos.cargarLista` la expone en `.cabecera`).
- **Ojo con los `MutationObserver` sobre la clase de un elemento que uno mismo cambia.**
- **Toda acción que guarda y repinta debe esperar (`await`) hasta el final antes de repintar.**
  El fallo de siempre no es que falte el repintado, sino que nada avisa de que se está guardando:
  con la carpeta en Dropbox, el guardado tarda, el control sigue pulsable y parece que no ha
  pasado nada hasta salir y volver a entrar (cuando sí se había guardado). La regla:
  `await U.mientrasGuarda(control, function () { return laAccionQueGuarda(); })` antes de repintar
  (`js/util.js`, 17-sep-2026, fila 23 de la cola). Apaga el control y, si es un botón, pone
  "Guardando…", y lo devuelve a como estaba, guarde o falle. Ya se usa en el estado del asunto, la
  vía, el plazo, archivar/reabrir (`js/ficha-asunto.js`, `js/asuntos-lista.js`) y en marcar,
  cambiar de rama, o tocar el responsable/fecha/notas/documentos de un hito
  (`js/hitos-panel-lista.js`). Se comprueba con `pruebas/refresco.mjs`. Desde la fila 100 pone
  `data-guardando` en el control (el modo consulta de la ficha, `aplicarModoConsulta`, ya solo toca
  lo que él mismo apagó y respeta esa marca) y un segundo clic mientras guarda no hace nada. Va
  solo alrededor de la escritura, nunca del cuadro de diálogo (`App.editarPlazo(a, control)`,
  `abrirLoPide(a, control)`; registrar desde su cuadro lo deja abierto en «Guardando…» hasta el
  final).
- **Lo principal y lo accesorio, por separado** (fila 100, 23-sep-2026,
  `docs/AVISOS-QUE-DICEN-LA-VERDAD.md`). Si falla lo principal: `U.fallo('No he podido …', e)`,
  rojo, y la pantalla como estaba. Si sale bien: verde. Si después falla algo accesorio (índice,
  nota, lista, hitos, borrar el original de un traslado): `U.accesorio('Guardado, pero no he
  podido …', e)`, ámbar. Los dos pasan por `U.aviso` y por `U.mensajeDeError` (en castellano:
  ningún aviso lleva ya `e.message` a pelo). Aplicado en marcar un hito (la nota va en la misma
  escritura, `Hitos.marcar(clave, id, estado, nota)`), el estado, archivar, registrar, poner
  nombre, crear, renombrar, meter un papel, la papelera (se apunta ANTES de mover la carpeta) y
  unir (mueve también las subcarpetas). Un traslado con la copia completa pero sin poder borrar el
  original se da por bueno, con ámbar (`Carpetas`, `borrarOrigenYaCopiado`).
- **Un asunto con una acción larga en marcha** (archivar, reabrir, editar, unir, a la papelera)
  queda en `App.E.ocupados` (`App.conOcupado`): una segunda no arranca y su tarjeta sale apagada.
  **Un cuadro sobre otro** da por cancelado el primero (`U.preguntar`). Se comprueba con
  `pruebas/avisos-que-dicen-la-verdad.mjs`.
- **Un bloque que se repinta solo (sin que nadie lo pida) nunca puede tirar lo que se está
  escribiendo, ni el foco, ni el cursor.** Envolver ese repintado en
  `U.conservandoLoEscrito(raiz, fn, clavePara)` (`js/util.js`, 17-sep-2026, filas 33 y 34 de la
  cola): apunta valor, foco y cursor de cada `textarea`/`input` de escribir de `raiz` antes de
  repintar, y se los devuelve a los que vuelvan a salir **vacíos** después (nunca pisa un valor
  que el propio repintado haya traído con contenido). La identidad de un campo es su `id`, un
  `data-clave`, o la que pase quien llama (`clavePara`, para los campos que se repiten uno por
  fila, como la nota de un hito). Usado en `js/ficha-asunto.js` y `js/hitos-panel.js` (fila 34);
  el tablón (`js/tablon.js`, fila 33) resuelve el mismo problema con un mecanismo propio, anterior
  a esta ayuda. Se comprueba con `pruebas/tablon-no-se-borra.mjs` y
  `pruebas/notas-asunto-no-se-borran.mjs`.
- **Ojo con el orden de la lista de piezas (`js/cargar-piezas-N.js`, antes los `<script>` de `index.html`).** `ficha-asunto.js` poda la tarjeta con
  su lista blanca, así que un módulo que quiera poner un botón ahí tiene que cargarse después.
  `lector.js` va antes que `bandeja-correos.js`, y `bandeja-enlace.js` después de los dos.
  `bandeja-pantalla.js` va justo después de `bandeja-correos.js` (necesita `window.Bandeja`) y
  antes de `bandeja-enlace.js` y `correo-adjuntos.js`.
  `dni.js` va casi el último; `inicio.js`, el penúltimo; `envolturas-esperadas.js` (fila 70), el
  último de todos.
- **Un módulo nuevo no envuelve** (regla desde la fila 70, 19-sep-2026,
  `docs/ENVOLTURAS-COMPROBADAS.md`): se engancha por un punto previsto (`window.Gestor.
  alRefrescar` y los que haya) o se le añade uno. Envolver una función que ya existe sigue siendo
  la mejor manera de añadir algo a muchas pantallas a la vez cuando no hay más remedio (42
  envolturas así), pero **con `U.envolver(objeto, nombre, fichero, hacerNueva)`**,
  nunca a mano con `var comoEra = ...`: si la función no existe (orden de `<script>` equivocado),
  `U.envolver` lo apunta como fallo en vez de fallar en silencio, y `js/envolturas-esperadas.js`
  (el último `<script>`) avisa en rojo en la entrada si falta alguna de las esperadas. Toda
  envoltura nueva se apunta también ahí. No siempre compensa: cuando lo que hay que cambiar está
  dentro de una función privada, sale mejor tocar ese fichero directamente.

### Cómo probar

- **La aplicación entera se puede probar en local**, y es lo único que caza los fallos de
  verdad: `python3 -m http.server <puerto libre>` (el 8123 vale si está libre) y las pruebas de `pruebas/`, que traen su disco de
  mentira. En Ajustes los bloques son `<details>` cerrados; hay que abrirlos antes de escribir.
  Para el portapapeles, dar `permissions: ['clipboard-read','clipboard-write']`.
- Para un módulo suelto sale más barato `jsdom` cargando el `index.html` de verdad, con dobles de
  App, Carpetas, Datos, Almacen, Gestor y Notas. **Pero jsdom solo carga el fichero que se
  prueba**, así que no ve los choques de nombres ni el orden de carga; un `DOMContentLoaded` no
  llega a dispararse nunca. El doble de un fichero del disco tiene que traer su `getFile()`.
- **Para lo que se ve, una foto.** Captura con Playwright con el CSS de verdad, a la anchura
  donde el fallo se ve (por ejemplo, 1905px para el monitor del trabajo). Comprobar siempre que
  la prueba **falla** sin el arreglo, antes de darla por buena.
- Un módulo nuevo puede crearse su propio bloque en Ajustes, su propia columna, su propio botón
  en la barra o su propio panel; así solo hace falta apuntar el fichero en su lista `js/cargar-piezas-N.js`. Para
  meter un botón en un panel que se repinta entero, vale un `MutationObserver`.

---

## 3. Descartado, y no proponer otra vez

- **Publicar con el conector de Vercel sobre un proyecto ya existente.** Da 403.
- **Crear un proyecto de Vercel más "por si acaso".** Un repositorio, un proyecto, una dirección.
- **Abrir la carpeta del asunto en el explorador de archivos del ordenador.** Una página web no
  tiene permiso.
- **Una hoja de Google Sheets como interfaz.**
- **Enlazar un correo de Gmail con `#all/<identificador del hilo>`.** Se enlaza por el
  `Message-ID`: `#search/rfc822msgid:<id>`.
- **Meter Gmail dentro de la aplicación, en un marco.** Google no lo permite.
- **Esconder el tablón para dejar sitio.**
- **Sacar el DNI de la columna del tutor.**
- **Poner el nombre comercial en el nombre de la carpeta de un asunto de empresa.**
- **Reescribir la arquitectura de módulos y envolturas.** Funciona; se protege con una prueba de
  nombres repetidos.
- **Meter los campos de cada tipo en el nombre de los documentos.** Son del asunto, no del papel.

---

## 4. Qué falta por hacer

1. **Avisar al compañero de la dirección nueva** (`https://asuntos.fmargon.com`) y de que
   tendrá que volver a señalar las dos carpetas y escribir su nombre.
2. Coordinar con el compañero la **lista de tipos de asunto**. Está aceptado empezar sin ella.
3. **Poner en marcha el script de Gmail** en la cuenta `g.educaand.es`, y señalar la carpeta
   `GESTOR-BANDEJA` en Ajustes. **Pendiente volver a pegar el script**: el del 16-sep-2026 es el
   que sigue los hilos ya enganchados (`seguidos.json`) y el que arregla el enlace a Gmail. Sin
   pegarlo, las respuestas no vuelven a la bandeja.
4. Ver con el uso si la bandeja **acierta con el tipo**. Si falla mucho, palabras clave por tipo.
5. Comprobar, con Séneca delante, si desde el perfil de administrativo la pantalla de
   Comunicaciones es la misma, y si el asunto admite el largo que le estamos dando.
6. Pendiente de decidir: si el aviso de fichero viejo debe vigilar también el `RelPerCen`.
7. **Cuando tengan una cuenta de correo común**, replantear la bandeja: una sola compartida.
8. Descartado por ahora: un filtro de Gmail que etiquete **todo** el correo entrante.
9. Ver con el uso si el panel de la derecha se queda corto para leer: hoy el 46%.
10. Ver con el uso si las tarjetas por tipo se quedan cortas: hoy son solo del tipo.
11. Mirar si el tablón debería ensancharse: hoy son 320 píxeles fijos.
12. Las notas viejas de correo se quedan como están: son el rastro.
13. Si el DNI no sale de nadie, **marcar la columna del documento al generar el RegAlum**.
14. Ver con el uso si el aviso de "falta el DNI" conviene también en la tarjeta del asunto.
15. Ver con el uso si el botón "Cambiar los datos" hace falta también en el buscador de Nuevo
    asunto.
16. Ver con el uso si a las preguntas de la guía les hace falta algo más.
17. **Cuando el uso lo pida**: búsqueda dentro de las notas, cuentas por tipo para la memoria de
    fin de curso, qué hacer con los asuntos vivos al cambiar de curso, y pasar el repositorio y
    Vercel a una cuenta del centro para el relevo.
18. Las copias en conflicto de `guias.json`, `recurrentes.json` y `frescura.json` (las que deja
    Dropbox si los dos ordenadores guardan casi a la vez) no se fusionan solas: avisan en Ajustes
    para elegir con cuál quedarse. Revisar si con el uso hace falta algo más fino. (Los borrados de
    `tipos.json`, `estados.json`, `tipos-documento.json` y `recurrentes.json` sí se fusionan ya,
    desde la fila 77, 20-sep-2026: ver "Copias en conflicto de Dropbox" arriba.)
19. `js/papelera.js` no sabe devolver una plantilla de correo borrada (clase `'plantilla'`, no
    estaba en el encargo de las plantillas): si hace falta, se copia a mano desde el bloque
    Papelera de Ajustes.
