# La bandeja de Gmail, sus adjuntos, las plantillas de correo y el cuadro de Séneca


Documento hijo de `docs/CONTEXTO.md` (fila 65, `docs/DOCUMENTOS-QUE-QUEPAN.md`, 19-sep-2026). Actualízalo al tocar la bandeja de correos, sus plantillas, o el mensaje/ayudante de Séneca. El índice general, las reglas de código comunes y la tabla de ficheros del repositorio están en el propio `docs/CONTEXTO.md`.

---

### Lo que deja un correo dentro del asunto

- La nota de un correo son dos líneas: quién y cuándo, y debajo el asunto del correo. El enlace
  no se escribe en el texto: se guarda aparte (`enlace`, `enlaceTexto`, `correo`) y se enseña
  como botón "Abrir en Gmail" (`Notas.anadir`).
- Un correo no entra dos veces (`Notas.yaTieneCorreo`).
- Los adjuntos (fila 661) ya no entran solos con el correo: cada uno entra al pulsar «Guardar» en su cuadro del nombre, con su hito y su tarea (`js/bandeja-a-asunto.js`, «Correo de X · adjunto 2 de 3»); los que no se guardan siguen en la bandeja con el correo. Entran con el nombre que le toca (`AAMMDD TIPO D26-nnnnn`); `AAMMDD ADJUNTO …` solo se usa para proponer la fecha. El PDF del correo (`CORREO`) y el del hilo (`HILO`) sí entran con el correo, sin hito ni tarea, y el Registro del asunto deja una línea «Correo recibido de <quien>: «<asunto>»» con «Abrir el correo» y «Abrir el hilo» (`js/registro-abrir-pdf.js`).
- Los documentos de la ficha van en dos grupos, "Del expediente" y "Llegados por correo" (los
  rótulos solo salen cuando hay de las dos clases); lo de correo se reconoce por el nombre
  (CORREO, HILO o ADJUNTO).
- Las fechas que trae el correo se recortan a `AAAA-MM-DD` al leer la bandeja.

Se comprueba con `pruebas/correos.mjs`.

### De un correo a un asunto

Desde la fila 440 (23-oct-2026, `docs/TODO-EL-CORREO-ENTRA.md`) **todo correo que recibe la cuenta
común entra solo**, sin etiquetas: un script de Apps Script lo recoge cada minuto y deja su ficha,
el hilo en PDF y los adjuntos en la carpeta `GESTOR-BANDEJA` de Drive. Reglas del script
(`recogerCorreos`/`recogerLoQueLlega`, `apps-script/gestor-correos.gs`): solo entra lo recibido
después de la fecha de arranque (propiedad `arranque-bandeja`, se apunta la primera vez que corre
esta versión y no cambia); quedan fuera el spam, la papelera y lo que envía la propia cuenta («Probar»,
envíos a grupos en copia oculta, borradores); los hilos que ya están en `seguidos.json` (por id o
por matrícula) entran por su asunto y no en «Ha llegado»; lo ya recogido se apunta por hilo
(`recogido:<id>` = fecha del mensaje más nuevo) y solo vuelve a entrar si llega un mensaje recibido
más nuevo (la respuesta a un correo descartado). Al recogerlo el hilo lleva la etiqueta «En la app»
(antes `GESTOR/Hecho`) y SE QUEDA en recibidos, sin leer (fila 480, `docs/CORREO-SE-QUEDA-EN-RECIBIDOS.md`);
la app lo marca leído al meterlo en un asunto, leído y archivado al descartarlo, y archiva/devuelve a recibidos
los hilos del asunto al archivarlo/reabrirlo (`js/correo-gmail.js`, órdenes `doPost` con `accion: 'gmail'`,
pendientes en `_GESTOR/gmail-pendiente/<ordenador>.json`). La etiqueta `GESTOR` queda solo para traer a mano un correo antiguo. Descartar
borra la ficha de la bandeja; el correo sigue en Gmail. Prueba: `pruebas/todo-el-correo-entra.mjs`.
El script lo pega Francisco a mano (`docs/TE-TOCA.md`). La aplicación lee esa carpeta y propone tercero, tipo y fecha.
"Leer el correo" abre el PDF del hilo en el panel de la derecha. **Gmail no se deja meter dentro
de otra página.** Cada usuario tiene su propia bandeja. Desde el 20-sep-2026 (fila 86), si el
correo trae su PDF, pulsar la tarjeta entera hace lo mismo que ese botón (clase
`tarjeta-correo-pulsable`, `css/bandeja.css`, guardia de botones igual que en "Por clasificar":
ver `docs/contexto/DOCUMENTOS.md`). Los adjuntos sueltos del correo no se enseñan por su nombre en
ingún sitio (solo entran, ya leídos, en la línea "Del documento" de la propuesta), así que no
hay nada más que pulsar ahí.

**En pantalla** (desde el 17-sep-2026, fila 27, `docs/CORREOS-DENTRO-DE-POR-CLASIFICAR.md`) vive
dentro de "Por clasificar" (`#zona-clasificar`, encima de `#lista-sueltos`), detrás de una barra
plegable "Correos sin clasificar (N)" (`#btn-correos-sin-clasificar`/`#bandeja-correos`, ambos
nacidos en `index.html`, ya no creados por JavaScript). Se despliega y se pliega al pulsarla, y
**siempre arranca plegada** al entrar en la vista (`App.irVista`, en `js/asuntos-lista.js`; sin
memoria en `localStorage`, a propósito, y sin `<details>`: mismo patrón que el plegado de
"Filtros", `engancharFiltros()` en `js/vista.js`). La lectura de correos (`mirar()`, cada
`SEGUNDOS_ENTRE_MIRADAS`) no sabe nada del plegado y sigue corriendo igual; el número de la barra
se actualiza aunque no se esté mirando esa vista (a propósito, al contrario que `App.pintarSueltos`,
que si sale antes de pintar la lista si la vista no es "clasificar"). La caja de envíos
(`#bandeja-envios`, "Borrador en camino") se queda donde estaba, debajo de las tres tarjetas,
anclada explícitamente a `paneles.nextSibling` (antes se anclaba a `$('bandeja-correos')` si
existía; dejó de tener sentido al dejar `#bandeja-correos` de ser hermana de `.paneles`).

Pintar la bandeja (la barra, la caja, cada tarjeta, la línea de "ya guardado") vive en
`js/bandeja-pantalla.js`, separado de `js/bandeja-correos.js` (1.478 líneas) para no seguir
engordándolo: se habla con `window.Bandeja` (leer los correos, adivinar, guardar, descartar...),
al que se le han añadido las piezas que le faltaban (`correos`, `asuntoDeLaMatricula`,
`asuntoDeEsteCorreo`, `proponer`, `llevarANuevo`, `leerElCorreo`, `enlaceAGmail`, `descartar`,
`borrarDeLaBandeja`, `mirarDeNuevo`, `pedirPermiso`, `soloElDia`, `fechaLegible`,
`fechaHoraLegible`, `sobre`), sin renombrar ni quitar las que ya usaban `js/bandeja-enlace.js` y
`js/correo-adjuntos.js`.

De cada correo, la tarjeta morada mira en este orden (17-sep-2026, fila 18, "Un mismo correo en
dos buzones"):

1. **La huella por identificador de hilo**, el propio o el del hilo al que responde
   (`respuestaDe`). Si el `id` ya está en el `hilos` de algún asunto, la tarjeta dice "Respuesta
   de <asunto>" y su botón principal es "Guardar en ese asunto". El identificador de hilo es de
   cada buzón: solo puede coincidir en el buzón que enganchó el correo.
2. **La huella por matrícula.** El `Message-ID` de un mensaje es el mismo en todos los buzones
   por los que pasa (al contrario que el identificador de hilo), así que es lo único que permite
   al buzón del compañero reconocer un correo que **el otro** ya guardó. Si alguna matrícula del
   correo coincide con alguna matrícula de algún `hilos` y el identificador de hilo **no** ha
   encajado en el paso 1, no es un correo que atender: en vez de tarjeta, sale una **línea
   gris**, aparte, debajo de las tarjetas normales: "Ya está en el asunto «...» · lo metió Juan
   el 17-sep-2026 · 09:14", con "Abrir el asunto" (si sigue abierto) y "Quitar de mi bandeja"
   (borra los ficheros de esta bandeja, nunca por la papelera: el correo de verdad sigue en
   Gmail). Si el correo les ha llegado a los dos y ninguno lo ha guardado todavía, los dos ven su
   tarjeta normal: no hay ninguna coordinación inventada entre buzones.
3. **El texto del asunto.** Si el asunto del correo (sin `Re:`/`RV:`/`Fwd:`) lleva dentro el
   nombre de un asunto de `asuntos.json`, con al menos 12 letras por los dos lados, también se
   ofrece guardarlo ahí.
4. **Nada.** Entonces el botón principal es "Crear el asunto".

En los casos 1, 3 y 4 hay además un botón **"Elegir asunto"** (`js/bandeja-enlace.js`), que abre
el cuadro compartido de `js/elegir-asunto.js` (ver "El cuadro de elegir asunto", más abajo). Si el
elegido está archivado se ofrece "Reabrir y guardar aquí" o "Guardar sin reabrir". **Nunca se
guarda nada solo: siempre hay que pulsar.**

(Fila 811: la tarjeta dice «Es de» —antes «Respuesta de»— con su porqué en gris; el número del asunto también vale en el cuerpo del correo; con el tercero reconocido salen hasta tres líneas «Podría ir en» con «Guardar aquí». Ver `docs/contexto/DOCUMENTOS.md`, «El mismo orden y el porqué».)

(Fila 869 (5-dic-2026, `docs/869-CORREOS-DE-ASUNTOS-CERRADOS.md`): los asuntos cerrados también se reconocen. `js/asuntos-cerrados-reconocer.js` (`window.CerradosReconocer`) guarda en memoria una copia del índice del ARCHIVO (`IndiceArchivo.leerDisco({ todos: true })`, una sola lectura; la olvida cuando el índice cambia: `anadirEntrada`, `quitarEntrada`, `guardar`, `cambiarTercero`) y la busca sin esperar: `porNumero`, `porNombre`, `delHilo`, `deLaMatricula`; `asegurar(alLlegar)` la lee y repinta una vez cuando llega (`BandejaPantalla.pintar`, `App.pintarSueltos`), `cargado()` espera a que esté (el lector de PDF de «Por clasificar»). `js/bandeja-huella.js`: `asuntoPorNumeroEnElTexto`, `asuntoQueYaExiste` (por nombre), `asuntoDelHilo` y `asuntoDeLaMatricula` miran primero los abiertos de `asuntos.json` y, si ninguno encaja, los cerrados (manda el abierto); devuelven `{ nombre, ficha: { estado: 'cerrado', categoria, tercero, tipo, numero } }`, lo que necesitan `Bandeja.reabrirYGuardar` y `App.meterSueltoEnAsuntoElegido`. La entrada del índice lleva `hilos: [{ id, matriculas }]` (`hilosDeFicha` en `js/archivo-indice-construir.js`; solo los asuntos que se archiven o se reconstruyan desde ahora). Por el nombre de un cerrado solo encaja si el asunto del correo lleva el nombre de la carpeta archivada (la fila 648 quita a la persona del nombre al archivar); por número siempre. Demo: el certificado archivado de Sara Ibarra con su hilo en el índice, `demo-correo-6` (número en el asunto), `demo-correo-7` (contesta al hilo con otro asunto) y un PDF suelto con su número (`js/demo/datos-propuesta-de-asunto.js`). «Guardar sin reabrir» en un cerrado que ya no está en `asuntos.json` no deja allí una ficha suelta: `js/bandeja-guardar-archivado.js` (`BandejaArchivado`) escribe la nota del correo y la huella del hilo en la `_ficha.json` de su carpeta del ARCHIVO y la huella en la entrada del índice (`Bandeja.huellaDelCorreo`). Prueba `pruebas/asuntos-cerrados-reconocer.mjs`.)

La puntuación de parecido de un correo suma: +50 si una dirección del correo es la del tercero
del asunto o de uno de sus relacionados, +40 si el nombre del tercero aparece escrito en el
correo, +10 por cada palabra de cuatro letras o más del asunto del correo que esté en el nombre
del asunto, +15 si el asunto está abierto y +10 si se movió en los últimos 30 días. Se enseñan
los que pasen de 40 puntos.

#### `hilos`, en la ficha del asunto

Al guardar un correo en un asunto —por el camino que sea— se apunta la huella en su ficha de
`_GESTOR/asuntos.json`:

    hilos: [ { id: "<id del hilo de Gmail>", asunto: "<asunto limpio, en minúsculas>", visto: 2,
               matriculas: [ "<message-id>", ... ], metidoPor: "<usuario>", metidoEl: "<ISO>" } ]

`visto` es cuántos mensajes tenía el hilo al guardar. `matriculas` son los `Message-ID` del
correo que se guardó (las del correo, no acumuladas de guardados anteriores); `metidoPor` y
`metidoEl` son quién lo guardó y cuándo, para la línea gris. Si el `id` ya estaba, se actualiza la
huella entera en vez de añadir otra entrada. Un asunto puede tener varios hilos; un hilo pertenece
a un solo asunto (al cambiarlo de asunto, el `id` se quita del viejo). `hilos` **es opcional**:
los asuntos de antes del 16-sep-2026 no lo tienen; `matriculas`, `metidoPor` y `metidoEl` también
lo son, para los hilos de antes del 17-sep-2026. Todo sigue funcionando igual sin ellos: no se
saca línea gris, y en la propia línea no sale "lo metió undefined" ni nada por el estilo. Se
escribe con `App.anotar`, que relee el fichero antes y guarda con `Copias.guardar`.

#### `seguidos.json`, para el recolector

Cada vez que cambia una huella, la aplicación reescribe entero `seguidos.json` en la carpeta de
la bandeja: `{ "hilos": [ { "id": ..., "visto": ..., "asunto": ..., "matriculas": [...] } ] }`.
Las matrículas de todas las huellas que compartan identificador de hilo se juntan sin repetir
(`js/bandeja-correos.js`, `escribirSeguidos`). En cada pasada, el script de Apps Script hace lo de
siempre con la etiqueta `GESTOR` y **después** lee ese fichero y, para cada entrada, busca el
hilo: primero por `GmailApp.getThreadById(id)` (el buzón que lo enganchó); si no sale, por
matrícula, de la última a la primera, con `GmailApp.search('rfc822msgid:' + m)` (el buzón del
compañero, que no tiene ese `id`). Si tiene más mensajes que lo visto **en este buzón**, lo
recoge otra vez. Así vuelven a la bandeja las respuestas del tercero y también los correos que
manda Francisco desde Gmail, en cualquiera de los dos buzones. Si el hilo no aparece en ninguno de
los dos sitios, se salta sin ruido; si `seguidos.json` no está o está roto, el script sigue con su
trabajo normal.

**La cuenta de mensajes vistos es de cada buzón**, guardada en el propio proyecto de Apps Script
(`PropertiesService.getScriptProperties()`, clave `'visto:' + <id local>`), nunca comparada
directamente con el `visto` de `seguidos.json`: el mismo hilo puede tener un número de mensajes
distinto en cada buzón (correos internos, borradores, reenvíos que no están en los dos sitios), y
compararlo a ciegas haría que el hilo se recogiera cada minuto para siempre, o que no se recogiera
nunca. Solo la primera vez que se sigue un hilo, sin cuenta propia todavía, se parte del `visto`
compartido (o 1).

Esas fichas traen dos campos más: `respuestaDe` (el `id` del hilo) y `enviado: true` cuando el
último mensaje lo mandó el propio usuario, que es lo que hace que la tarjeta diga "Lo enviaste
tú". Y las matrículas de todos los mensajes del hilo: `matriculas` (sin repetir) y `matricula`
(la del último mensaje, el que acaba de llegar).

#### Qué entra en la carpeta del asunto

- `AAMMDD CORREO <asunto recortado>.pdf` — el mensaje nuevo, él solo (campo `pdfMensaje`).
- `AAMMDD HILO <asunto recortado>.pdf` — el hilo entero (campo `pdf`). **Se sustituye**: el
  anterior del mismo hilo va a la papelera, no se acumulan copias del hilo completo. Del más
  nuevo al más antiguo, y cada mensaje sin el trozo citado de los anteriores (fila 210).
- `AAMMDD ADJUNTO <nombre>` — cada documento adjunto. En un hilo seguido que ya vivía en el
  asunto, solo entran los adjuntos de los mensajes nuevos, no los de los que ya se habían
  guardado (fila 210).

- **Al enviar desde la app** (fila 236, `docs/CORREO-ENVIADO-EN-PDF.md`, `js/correo-enviado-pdf.js`):
  tras un envío con `ok` (y con `yaEnviado` solo si no está ya) se guarda `AAMMDD CORREO <asunto
  recortado>.pdf` con De (si se sabe), Para, Copia oculta, fecha y hora, Asunto, el texto tal como
  salió y «Adjuntos:» con sus nombres (no se copian). Mismo nombre que el de la bandeja; si existe,
  el siguiente libre `(2)`. Si falla, aviso ámbar «El correo ha salido, pero no he podido guardar su
  PDF…». Nunca en «Abrir en Gmail», «Abrir en el correo del ordenador» ni en Séneca.

En un hilo de un solo mensaje no hay `pdf`: ese PDF entra ya como `CORREO`. La ficha del asunto
reconoce los tres por su nombre (`DE_CORREO`, en `js/ficha-asunto.js`) y los enseña en el grupo
"Llegados por correo".

El script vive en `apps-script/gestor-correos.gs`, pero **Apps Script no se despliega desde
aquí**: Francisco lo pega a mano en `script.google.com` (las tres primeras líneas del fichero
dicen cómo).

**"Último correo recogido"**, en el bloque de la bandeja de correos de Ajustes: la fecha del
propio fichero más nuevo que haya en la carpeta (da igual que sea un `.json`, un PDF o un
adjunto), no algo leído de dentro de ningún fichero. Nació el 17-sep-2026 al descubrirse que el
recolector llevaba seis días dejando los correos en una `GESTOR-BANDEJA` distinta de la que leía
la aplicación (el script solo busca en la raíz del Drive; alguien había movido la de verdad
dentro de otra carpeta, y se creó una nueva sin avisar de nada). Con más de 3 días sin moverse,
la línea pasa a avisar. Vive en `js/bandeja-correos.js`, `pintarUltimoCorreoRecogido`.

### El correo y la mensajería de Séneca

Un solo botón "Comunicar" en la cabecera de la ficha (fila 52) abre "Correo electrónico" o
"Mensaje de Séneca" (`js/correo.js`, `abrirCuadro(a, deSeneca)`). El mensaje de Séneca sigue sin
enviarse desde la aplicación: se prepara y se copia. El correo de un asunto sí se envía de
verdad desde el propio cuadro (ver "Mandar los documentos de un asunto por correo", más abajo).
Al copiar el texto o abrir la ventana de redactar se apunta sola una nota (una sola vez por
cuadro).

Los dos cuadros viven cada uno en su propio fichero, sacados de `js/correo.js` (que llegó a pasar
de las 800 líneas) para que se vean enteros: mismo ancho hasta 1100px y dos columnas a partir de
900px. `js/correo.js` se queda solo con lo que comparten los dos —el asunto y el cuerpo con su
plantilla, a quién se escribe en palabras, el rastro que se apunta en las notas— expuesto en
`window.CorreoNucleo`; `abrirCuadro`/`pintarCuadro` deciden cuál tocaba y preparan lo común
(persona, plantillas, valores) antes de llamar al que sea.

- **`js/seneca-cuadro.js`** (fila 53, 18-sep-2026, docs/SENECA-CUADRO-ANCHO.md): izquierda,
  destinatarios (`js/seneca-destinatarios.js`) y el asunto (un `<textarea>` que crece entre 2 y 5
  renglones, con su cuenta de caracteres); derecha, la plantilla y el texto del mensaje. Sin
  campo "Para": en Séneca los destinatarios se marcan en la propia lista de Séneca, y lo que
  ayuda es acordarse de a quién (`CorreoNucleo.aQuien`). Dos botones numerados, cada uno copia
  siempre lo suyo, se pulsen en el orden que se pulsen: "1. Copiar el asunto" y "2. Copiar el
  texto" (recorta a `MAXIMO_LETRAS_SENECA`, 4000, con aviso). El ayudante de instalación
  (`js/seneca-ayudante.js`) sale siempre a la vista; su explicación, plegada en un `<details>`.
- **`js/correo-cuadro.js`** (fila 58, 18-sep-2026, docs/AJUSTES-DE-USO-2026-09-18.md, 5): el
  problema que resolvía era que el cuadro salía muy alto y estrecho, y la lista de "Documentos de
  este asunto" (`js/correo-adjuntos.js`, que ya la pintaba desplegada, con casilla y tamaño) se
  quedaba fuera de la pantalla. Izquierda: "Para" (con casillas, "Otro correo", "Añadir un
  grupo", la copia oculta) y el asunto, y debajo los documentos que se adjuntan; derecha, la
  plantilla y el cuerpo. `.cuadro-correo` (`css/correo.css`) fija la cabecera y la botonera: solo
  `#cuadro-cuerpo` se desplaza (`flex: 1 1 auto; overflow-y: auto`), igual de acotado en alto que
  `.cuadro-ancho`, para que el título y "Abrir en Gmail"/"Abrir en el correo del ordenador" nunca
  se salgan de la pantalla. Este fichero pasa a ser dueño de "Para" (`elegidos`), la copia oculta
  de los grupos (`cco`/`ccoSinCorreo`) y los últimos documentos adjuntados, reiniciados en cada
  `cuerpoHtml()` (mismo patrón que `SenecaCuadro`); `window.CorreoCuadro` expone `paraDelCuadro`,
  `ccoDirecciones` y `documentosAdjuntados` para que `textoDeLaNota` (en `js/correo.js`) arme el
  rastro. Desde la fila 115, además pinta y gobierna el resumen de envío (ver abajo).

Se comprueba con `pruebas/seneca-cuadro-ancho.mjs` (Séneca) y con `pruebas/asunto-sin-eleccion.mjs`,
`pruebas/plantillas.mjs`, `pruebas/envios.mjs` y `pruebas/grupos-navegador.mjs` (Correo: los dos
cuadros comparten los mismos ids de siempre —`#correo-asunto`, `#correo-cuerpo-texto`,
`#correo-plantilla`, `#correo-otro`, `#correo-grupo`, `#correo-cco-caja`, `#adjuntos-lista`—, así
que ninguna de esas pruebas tuvo que cambiar de selectores, solo de disposición).

**El botón «Ruta» en la cabecera de los dos cuadros** (25-sep-2026, fila 152,
docs/RUTA-QUE-NO-VA-A-BING.md, punto 3): arriba del todo, dentro de `#correo-formulario`/
`#seneca-formulario` (`.cuadro-cabecera-ruta`), montado por `RutaCarpetas.montarEnCuadro` — misma
función para los dos cuadros, no duplicada, con el modo (abierto/archivado) sacado de
`CorreoNucleo._interno.modoDelAsunto`. Sale igual abierto desde la ficha o desde «Comunicar ▾» de
la mesa del hito: los dos acaban en `CorreoNucleo.abrirCuadro`. Si le falta algo de la ruta (fila 161), pide la ruta EN
LÍNEA, en un bloque hermano (`#correo-ruta-en-linea`/`#seneca-ruta-en-linea`, nunca un segundo
`U.preguntar`), sin perder «Para» ni lo escrito en el cuerpo. Se comprueba con
`pruebas/copiar-ruta.mjs`.

### Mandar los documentos de un asunto por correo (24-sep-2026, fila 115,
### `docs/ENVIAR-DESDE-EL-ASUNTO.md`)

Gmail no deja que una página web le enganche ficheros, así que el envío pasa por una segunda
aplicación: una aplicación web de Apps Script (`apps-script/gestor-correos.gs`, `doPost`) que el
navegador llama **directamente**, sin carpeta intermedia ni revisión periódica. Sustituye al
"borrador con documentos" de la fila del 16-sep-2026: aquel mecanismo dejaba el encargo en
`GESTOR-BANDEJA` y Apps Script no siempre lo recogía. **Esto cambia una regla de siempre**: desde
esta fila la aplicación sí envía correo de verdad, pero solo tras una confirmación explícita.

**Una sola regla para los destinatarios** (fila 132, `js/destinatarios.js`): qué correos tiene una
persona (por la arroba, en cualquier columna), cuáles van marcados de partida (con «Lo pide» o la
dirección de un hito, solo esa), los de un grupo (en copia oculta) y a quién va el «Comunicar» de un
hito. El cuadro de Correo, «Comunicar» y los destinatarios de Séneca la usan; cada uno pinta su
cuadro como antes.

**Un correo no sale dos veces** (fila 130, `docs/GUARDAR-Y-ENVIAR-SIN-SORPRESAS.md`; memoria
permanente desde la fila 178). Cada cuadro de confirmación lleva su identificador
(`CorreoEnviar.nuevoIdEnvio`, en `js/correo-cuadro.js`; volver a pulsar en el mismo cuadro manda el
mismo). El script (`enviarUnaVez`, `VERSION_SCRIPT`) lo recuerda 6 horas en `CacheService` (rápido) y
además, desde la fila 178, para siempre en `PropertiesService`, agrupado por día de envío
(`enviados-AAMMDD` → lista de identificadores): antes de enviar se mira primero la caché y, si no
está, esos grupos de los últimos 60 días; los de más de 60 días se borran solos en cada pasada del
disparador (`recogerCorreos`, cada minuto). Si llega otra vez el mismo identificador (aunque hayan
pasado horas, no solo las 6 de la caché), no envía y contesta bien con `yaEnviado: true`. Sin
identificador (navegador viejo), como siempre. La petición tiene 90 s de tiempo límite: si vence,
ámbar, «No sé si ha salido. Mira en Enviados de Gmail antes de volver a pulsar.». Hay que pegar el
script nuevo (sirve también para lo de la fila 117 y la comprobación de versión de más abajo).

**La app comprueba la versión del script (fila 178, `docs/CORREO-VERSIONES-Y-LIMPIEZA.md`):** el
script devuelve `version` en cada respuesta desde la fila 130, pero hasta ahora la app no la leía,
así que un script viejo con la app nueva fallaba en silencio. `js/correo-enviar.js` lleva
`SCRIPT_ESPERADO` (el `VERSION_SCRIPT` de esta fila) y, tras cada respuesta real del script
(también la de «Probar»), guarda la que trae en `localStorage` (persiste entre recargas) y compara
por el número de fila (`fila N`, siempre creciente desde que existe `VERSION_SCRIPT`): si la
conocida es de una fila menor —o la respuesta no trae `version`, un script anterior a la 130—, el
script está desactualizado. Mientras lo esté: aviso ámbar persistente en Ajustes → Enviar correo
(bajo el bloque de siempre) y, al abrir el cuadro de Correo o de Séneca, una línea ámbar delante del
formulario («El script de Gmail es más antiguo que la app... Vuelve a pegarlo:
`docs/ENVIO-CUENTA-DEL-SCRIPT.md`»), enganchada envolviendo `CorreoNucleo.abrirCuadro` (sin tocar
`js/correo.js` ni `js/correo-cuadro.js`). Si es igual o más nueva, no se avisa de nada; sin ninguna
respuesta vista todavía, tampoco (no se sabe). El envío nunca se bloquea por esto. «Probar» enseña
la versión del script en su mensaje de resultado.

- **`js/correo-adjuntos.js`** (`window.CorreoAdjuntos`, reducido a unas 100 líneas): pinta el
  bloque "Documentos de este asunto" con una casilla por fichero (desmarcadas de partida), suma
  el tamaño de lo marcado (`totalBytesDe`, `tamanoLegible`) y pasa un fichero a base64
  (`aBase64`, con `FileReader.readAsDataURL`) cuando toca enviar. Ya no copia nada a ninguna
  carpeta ni escribe ningún `.json` de encargo.
- **`js/correo-cuadro.js`**: el cuadro de Correo tiene dos bloques HERMANOS,
  `#correo-formulario` y `#correo-resumen`, que se alternan con la clase `oculto` (nunca un
  segundo `U.preguntar`: solo hay una capa de diálogo en toda la aplicación). El botón
  **"Enviar"** (`alPulsarEnviar`) comprueba que hay destinatario y que lo marcado no pasa de
  **20 MB** (si pasa, aviso y no se hace nada), y pinta el resumen (`pintarResumen`): Para, Copia
  oculta, Asunto, primeras líneas del cuerpo (`primerasLineas`) y los documentos con su tamaño.
  "Volver" no pierde nada de lo escrito a mano. **"Confirmar y enviar"** (`confirmarEnvio`) pasa
  los documentos marcados a base64 y llama a `CorreoEnviar.enviar(...)` con `para`, `cco`,
  `asunto`, `cuerpo`, `hilo` y `adjuntos`.
- **Otra cuenta de Google abierta (fila 217, `docs/CORREO-OTRA-CUENTA-ABIERTA.md`)**: con la
  dirección del script «de dominio» (`/a/g.educaand.es/macros/s/<id>/exec` o
  `/a/macros/g.educaand.es/s/<id>/exec`) y otra cuenta abierta, Google redirige al inicio de sesión
  sin CORS y `fetch` da `TypeError`. `CorreoEnviar.llamar` prueba primero la forma general
  (`formaGeneral`: `/macros/s/<id>/exec` + `?k=`); solo si esa acaba en `TypeError` repite UNA vez
  con la guardada (mismo cuerpo e `idEnvio`; un solo reloj de `LIMITE_MS` para todo). Si la general
  contesta bien, pasa a ser la dirección guardada; si falla y la de dominio sí, se recuerda en
  `localStorage` (`gestor-envio-general-no-vale`). Si fallan las dos, `textoNoHaPasado` (con el
  dominio sacado de la dirección, `dominioDe`); tiempo agotado y errores HTTP no se repiten.
- **`js/correo-enviar.js`** (nuevo, `window.CorreoEnviar`): guarda la dirección de la aplicación
  web **en este navegador** (`localStorage`, nunca en `_GESTOR`: cada persona conecta su propia
  cuenta de Google, igual que `js/copiar-ruta.js` con la ruta de las carpetas) y hace la llamada
  (`fetch`, `POST`, `Content-Type: text/plain` a propósito, para que el navegador la trate como
  petición "simple" y no dispare la consulta previa CORS, que Apps Script no contesta). También
  monta el bloque **Ajustes → Mantenimiento → "Enviar correo"**, con los cinco pasos para
  conectar la cuenta (copiar el script, publicarlo como aplicación web con acceso «Cualquier
  usuario», copiar la URL `/exec` de «Gestionar implementaciones», sacar la clave con
  `prepararEnvio()`, pegar `URL?k=clave` y "Probar"), y el de siempre al pegar código nuevo
  («Gestionar implementaciones» → lápiz → «Nueva versión»: la dirección no cambia). Desde la fila
  117, `CorreoEnviar.problemaDeDireccion(url)` rechaza sin llamar a Google una dirección `/dev`
  (la de pruebas del editor, que solo funciona con la sesión del dueño abierta) o sin `?k=`, con
  aviso rojo, al guardar, al probar y al enviar.
- **La cuenta propia en el script es `miCorreo()`** (fila 117): `Session.getEffectiveUser()` (la
  que ejecuta, «Ejecutar como: Yo»), y solo si viniera vacía, `getActiveUser()`. Con acceso
  «Cualquier usuario», `getActiveUser()` llega vacía y «Probar» decía «No hay ningún
  destinatario». La usan la prueba, el «Para» de un envío solo con copia oculta, `guardarHilo`,
  `direccionesDelHilo`, `enlaceAlHilo`, `enlaceABorradores` y `carpetaBandeja`.
  `prepararEnvio()` ya no da la dirección de `getUrl()` si es `/dev` (lo es siempre ejecutada
  desde el editor): deja la clave sola y dice de dónde copiar la `/exec`.
- **`apps-script/gestor-correos.gs`, `doPost(e)`**: exige la clave (`e.parameter.k` o el cuerpo)
  contra la que guardó `prepararEnvio()` en `PropertiesService`; si no coincide, error. Llama a
  `enviarCorreo(cuerpo)`, que decide el hilo con `hiloParaResponder(hiloId, para, cco)`: **solo
  responde DENTRO de un hilo existente si TODOS los destinatarios pedidos (Para + Copia oculta)
  ya han recibido algún mensaje de ese hilo** (`direccionesDelHilo`); si se añade a alguien
  nuevo, correo nuevo, para no mezclar destinatarios sin que nadie lo haya decidido. Manda con
  `GmailApp.createDraft(...).send()` o `createDraftReply(...).send()`: el correo sale en el
  momento, no queda como borrador.
- El rastro reutiliza `apuntarElRastro` de `js/correo.js`: tras un envío de verdad, la nota dice
  "Correo enviado a…" (no "preparado") y no repite el aviso de guardar el PDF si ya se ha
  enviado (`window.CorreoNucleo.marcarEnvioRealizado`).
- **`js/bandeja-correos.js` ya no vigila nada de esto**: la sección entera de "Borrador en
  camino" (revisión cada 15 segundos, tarjeta, `.listo.json`/`.error.json`) se quitó. Solo queda
  `limpiarEnviosViejos()`, que se ejecuta una vez al arrancar y borra cualquier resto de
  `envios.json`/`.envio.json`/`.listo.json`/`.error.json` de antes de esta fila.
- **"Abrir en Gmail" y "Abrir en el correo del ordenador"** siguen tal cual, como opciones
  secundarias sin adjuntos (para cuando no interesa conectar la aplicación web, o hay que
  adjuntar algo que no está en la carpeta del asunto).

Se comprueba con `pruebas/envios.mjs` (navegador de verdad, `fetch` simulado con
`page.route` de Playwright, nunca una URL real), `pruebas/envio-apps-script.mjs` (la lógica de
`doPost`/`enviarCorreo`/`hiloParaResponder`, con `vm` y `GmailApp`/`PropertiesService` de
mentira) y `pruebas/correo-enviar.mjs` (`leerUrl`/`guardarUrl`/`enviar`/`probar`, con `vm` y
`fetch`/`localStorage` de mentira). Ningún correo real se ha podido mandar en las sesiones que
prepararon esta fila: no hay cuenta de Google en ese entorno; los pasos que Francisco tiene que
comprobar a mano están en `docs/COMPROBAR-A-MANO.md`.

### Avisar a quien lo pide, y «Enviar estado» (27-sep-2026, fila 195,
### docs/AVISOS-A-QUIEN-LO-PIDE.md, apartados 1, 2 y 3)

El resto del centro no entra en el gestor: pide y consulta por correo, y Administración sigue
siendo la única que escribe. `js/avisos-lo-pide.js` (`window.AvisosLoPide`) abre el cuadro de
Correo ya relleno; **nunca envía nada por su cuenta** — sigue mandando `js/correo-cuadro.js`, con
«Enviar».

- **Dos campos por hito** (`avisarLoPide`, `avisarLoPidePlantilla`), como cualquier otro campo del
  paso de la guía (junto a `soloInformativo`, `normativa`…): viven en `js/guias-paso-bloques.js`
  (la casilla «Al terminar este hito, avisar a quien lo pide» y el desplegable «Con la plantilla:»),
  se leen en `js/guias-editor.js` (`recoger`), llegan al hito de un asunto por `js/hitos.js`
  (`normalizarHito`, `pasoAHito`) y entran en `CAMPOS_COMPARABLES` de `js/hitos-biblioteca.js`. Un
  hito de antes de esta fila se comporta como si no avisara.
- **Un campo por tipo** (`avisarLoPideCierre`, `avisarLoPideCierrePlantilla`), en Ajustes › el
  tipo › Datos del tipo (`js/ajustes-tipo.js`): «Al cerrar el asunto, avisar a quien lo pide».
- **Al marcar un hito hecho** con su casilla encendida (`js/hitos-panel-lista.js`,
  `marcarDesdeCasilla`, el único punto por el que pasan la lista, la mesa y el guion completo):
  si el asunto tiene «Lo pide» con correo (`LoPide.correoDe`), se abre el cuadro con la plantilla
  del hito. El botón de cerrar dice **«Esta vez no»** en vez de «Cerrar» mientras no se haya
  enviado (se cambia a «Cerrar» tras un envío real, en `js/correo-cuadro.js`); se cierre como se
  cierre, se marca `avisoLoPideHecho` en el propio hito (`Hitos.cambiar`) y no se vuelve a
  preguntar por ese mismo hito.
- **Al archivar** un asunto de un tipo con su casilla encendida: igual, con «Aviso de cierre»,
  **antes** de mover la carpeta — `js/avisos-lo-pide.js` envuelve `App.cerrarAsunto` por fuera de
  la envoltura de `js/ficha-archivo.js` (cargado después en `index.html`, así queda por fuera y
  se ejecuta primero); se archiva igual, decida lo que decida el cuadro.
- **«Enviar estado»**: el mismo cuadro, con «Aviso de avance» y el hito actual (para
  `{{HITO}}`/`{{HITON}}`/`{{HITOSM}}`), sin marcar nada ni impedir que se vuelva a abrir. Vive
  dentro de «El encargo» de la ficha (`js/ficha-bloques.js`, solo si «Lo pide» tiene correo, para
  no tocar los cinco elementos fijos de `#ficha-acciones`) y en el menú «···» de la mesa del hito
  (`js/hito-mesa.js`, por el mismo motivo: la cabecera de la mesa no tiene margen de sobra —
  fila 50 — y `.mesa-acciones` está fijado a cinco botones — prueba
  `mesa-del-hito-enfocada.mjs`).
- **Las dos plantillas** («Aviso de avance», «Aviso de cierre») se crean solas, la primera vez
  que hacen falta (`AvisosLoPide.asegurarPlantillas`, como «Cargar las plantillas del centro»),
  **sin categoría ni tipo**: `Plantillas.deTipo` (`js/plantillas.js`) trata una plantilla sin
  `categoria` o sin `tipo` como válida para cualquier asunto — ninguna plantilla de antes de esta
  fila se queda nunca sin uno de los dos, así que esto no cambia nada de lo que ya había.
- **Dos huecos nuevos** en el catálogo (`Plantillas.HUECOS`, js/plantillas.js): `{{HITON}}` y
  `{{HITOSM}}` (el número del hito actual y el total, con la misma cuenta que «Hito N de M»),
  resueltos por `Plantillas.valoresDeAsunto(a, { hito })` — `js/correo.js` ahora pasa el hito
  (`I.hitoActual`) a esa llamada, cosa que no hacía hasta esta fila.
- Sin «Lo pide» con correo, no pasa nunca nada: ni al marcar, ni al archivar, ni con «Enviar
  estado» (avisa en rojo y no abre el cuadro). Prueba: `pruebas/avisos-a-quien-lo-pide.mjs`.

### «Preparar informe para dirección» (27-sep-2026, fila 196,
### docs/AVISOS-A-QUIEN-LO-PIDE.md, apartado 4)

Botón en Cuentas (`js/cuentas-informe.js`, `window.CuentasInforme`), junto a «← Volver». Abre el
cuadro de Correo **sin destinatario** (lo elige quien lo manda: `a` es un asunto de mentira,
`{ nombre, ficha: {}, leido: {} }`, así que `CorreoCuadro` no encuentra a nadie de Séneca y deja
«Para» vacío) y **sin ninguna plantilla**: el asunto del correo (`{{ASUNTO}}` sin elección, fila
55) y el cuerpo entero se fijan con `extra.asuntoListo`/`extra.medioListo`, que ya usa el
«Comunicar» de un hito.

Los cinco apartados, todos «con lo que Cuentas ya sabe»:

1. **Por quién lo encarga**: `Cuentas._porOrgano` (ya existía), solo los que tienen algún abierto.
2. **Vencidos**: los asuntos abiertos con `Plazos.de(ficha.limite)` en negativo — el mismo cálculo
   que `js/avisos.js`. Reservados sin el tercero (`Reservados.tapar`).
3. **Esperando a otros más de 15 días**: `QueMeToca.reunir`/`clasificar`/`diasParado`, el mismo
   cálculo que «Esperamos a otros» de Inicio.
4. **Cerrados desde el último informe**: se compara `cerradoEl` de cada archivado
   (`Cuentas.cargar().entradas`) con la fecha guardada en `_GESTOR/informes.json`
   (`{ ultimoEnviado }`); sin fichero (la primera vez), los últimos 30 días.
5. **Tiempo medio de tramitación**: `Cuentas._tiempoDeTramite` del curso actual, si hay algún
   archivado con las dos fechas; si no, esa línea no sale (es la única de las cinco marcada como
   opcional en el propio encargo).

`_GESTOR/informes.json` solo se escribe **si se ha enviado de verdad** (se mira
`CorreoNucleo._interno.envioRealizado` después de que el cuadro se cierre, no solo al abrirlo):
abrir el cuadro y cerrarlo sin mandar nada no adelanta la fecha, así que el próximo informe no
se come de en medio los asuntos que se cerraron mientras tanto. `Cuentas.cargar` (antes privada)
se exporta para no repetir la lógica de juntar abiertos y archivados. Sin recordatorio
automático: solo este botón. Prueba: `pruebas/cuentas-informe.mjs`.

Nota conocida: al enviarlo, `js/correo-rastro.js` intenta apuntar el rastro en «el asunto» de
siempre y no lo encuentra (el informe no es un asunto de verdad): sale un aviso ámbar pequeño,
contenido, dentro del propio cuadro («No he podido apuntarlo en el asunto…»), sin afectar al
envío ni a nada más. No se ha tocado `correo-rastro.js` para evitarlo: es un mensaje de una vez,
sin coste real.

### Plantillas de correo y de mensaje de Séneca

Una plantilla es **solo el cuerpo del medio**: el saludo y la despedida los sigue poniendo
`js/correo.js`, solos. La misma plantilla sirve para el correo y para el mensaje de Séneca; se
crean en Ajustes, pegadas a un tipo de asunto, y se guardan en `_GESTOR/plantillas.json`
(`js/plantillas.js`, `window.Plantillas`), compartido con el compañero.

- **El fichero**: `{ firma, centro, lista: [{ id, tipo, categoria, nombre, texto }] }`. `firma` y
  `centro` sustituyen a lo que hasta el 16-sep-2026 estaba escrito a mano en `js/correo.js` (la
  constante `CENTRO` y el `'Un saludo.'` de `cuerpoDelCorreo`); si el fichero no existe, sale eso
  mismo de partida y se crea de verdad al primer guardado. **Se relee cada vez que se abre el
  cuadro de Correo, sin caché entre aperturas**: es un fichero compartido, y releerlo una vez por
  cuadro no cuesta nada.
- **Los huecos**, entre llaves: `{nombre}` (el tercero sin su número ni su NIF), `{grupo}`,
  `{curso}`, `{tipo}`, `{hoy}`, `{limite}`, `{usuario}` (`App.E.usuario`), `{centro}`, y
  `{campo:LO QUE SEA}` para un campo propio del tipo (por su nombre, buscado con `Campos.
  nombreDeCampo` sobre `App.E.campos.porTipo`). `Plantillas.rellenar(texto, valores)` los
  sustituye: uno sin valor se deja **vacío** (nunca se escribe `{grupo}` en lo que le llega al
  tercero) y se apunta en la lista de "faltan"; uno que no se reconozca se deja tal cual, también
  apuntado, para que un hueco mal escrito no rompa nada. Las llaves se comparan con
  `U.normalizar` (sin mayúsculas ni acentos), nunca al sustituir.
- **En el cuadro de Correo y en el de Séneca** (los dos, `js/correo.js`): un desplegable
  "Plantilla" encima del cuerpo, dentro de `camposComunes`/`interiorDeComunes`, en su propio
  `#correo-comunes` para poder repintarse solo sin tocar el "Para" ni los documentos. Con una
  plantilla, sale puesta; con varias, sale la primera; sin ninguna, el desplegable no se pinta y
  el cuerpo sale como siempre. Encima del cuerpo, si falta algún dato, un aviso ámbar "Faltan
  datos: …". **Cambiar de plantilla con algo escrito a mano pregunta antes de pisarlo — en línea,
  dentro del propio cuadro (`#correo-plantilla-confirmar`), nunca con un segundo `U.preguntar`**:
  solo hay un cuadro de diálogo en toda la aplicación, y este ya está ocupado por el de Correo.
  En Séneca, al copiar el texto (paso 2 de `engancharSeneca`) se recorta a **4.000 letras** si
  hace falta, avisando en una línea.
- **Crear o editar la plantilla desde el propio cuadro** (25-sep-2026, fila 151,
  docs/PLANTILLA-DESDE-EL-CUADRO.md): en el cuadro de Correo y en el de Séneca, junto al
  desplegable «Plantilla». Sin ninguna del tipo, un botón «Crear plantilla»; con alguna, «Editar
  plantilla» (edita la elegida). El editor se abre **dentro del mismo cuadro**, nunca con un
  segundo `U.preguntar`: mismo patrón que `#correo-formulario`/`#correo-resumen`
  (`js/correo-cuadro.js`) — un bloque hermano (`#correo-plantilla-editor` /
  `#seneca-plantilla-editor`) que se enseña y esconde la clase `oculto`, sin perder «Para», el
  asunto ni los documentos marcados. El tipo y la categoría son los del asunto abierto, sin
  preguntarlos. El editor en sí (`PlantillasAjustes.montarEditorEnLinea`, `js/plantillas-ajustes.js`)
  reutiliza `campoDeTextoHTML`/«Insertar hueco» del editor de Ajustes, con la vista previa de los
  datos reales del asunto en el que se está (`Plantillas.valoresDeAsunto`), sin duplicar el editor.
  Al guardar: `Plantillas.guardar` (releyendo, compartido con el compañero),
  `CorreoNucleo.recargarPlantillas` (`js/correo.js`) refresca la caché de plantillas del cuadro, se
  vuelve al formulario con la nueva ya elegida y el cuerpo se rellena con ella — con la misma
  confirmación en línea de siempre (`#correo-plantilla-confirmar`/`#seneca-plantilla-confirmar`) si
  había algo escrito a mano.
  **«Guardar como plantilla nueva»** (fila 270, `js/plantilla-de-lo-escrito.js`, `docs/PLANTILLA-NUEVA-DE-LO-ESCRITO.md`):
  junto a «Cambiar la plantilla» en los dos cuadros (y «Crear plantilla», con la lista vacía, hace lo
  mismo). Abre ese mismo editor con lo escrito: sin el saludo ni la firma (solo si coinciden tal cual
  con `CorreoNucleo.saludoDe(a)`/`firmaDe()`) y con los datos de este asunto cambiados por su hueco
  (`cambiarDatos`, función pura: valores de `CorreoNucleo.valoresDelCuadro()`, de 4 caracteres o más,
  palabra entera, los más largos primero). El editor lista los cambios con «Deshacer». Al guardar, la
  plantilla (para el tipo y la categoría del asunto, sin hito) queda elegida y el texto del mensaje no
  se toca; con nada escrito se comporta como antes. `montarEditorEnLinea` rechaza ya un nombre repetido
  en el mismo tipo. Prueba: `pruebas/plantilla-de-lo-escrito.mjs`. Funciona igual abierto desde la ficha o desde «Comunicar» de la mesa
  del hito: los dos acaban en `CorreoNucleo.abrirCuadro`.
- **En Ajustes**, bloque propio "Plantillas de correo" (vive entero en `js/plantillas.js`, no
  toca `js/ajustes.js`, que ya pasa de 47 KB: se engancha solo con `window.Gestor.alRefrescar`,
  igual que `js/bandeja-correos.js` y `js/unir-asuntos.js`). Lista con buscador cruzado, alta y
  edición en un `U.preguntar` con un botón "Insertar hueco" (ver más abajo) y una vista previa
  en vivo (con el primer asunto abierto de ese tipo, o datos de muestra si no hay ninguno).
  Bloque aparte para la firma y el centro. **El borrado pasa por `Papelera.mandarDato` para dejar
  rastro, pero `js/papelera.js` no sabe devolver la clase `'plantilla'`** (no estaba en la lista
  de ficheros del encargo): cae en su "No sé devolver esto." Si hace falta devolver una borrada,
  hay que copiarla a mano desde el bloque Papelera de Ajustes.

Se comprueba con `pruebas/plantillas.mjs` y, para el editor en línea, `pruebas/plantilla-desde-el-cuadro.mjs`.
El bloque de pantalla vive en `js/plantillas-ajustes.js`
(se sacó de `js/plantillas.js` el 16-sep-2026, al crecer con el motor de las plantillas de
documento, para no pasar de 450 líneas): usa la API pública de `Plantillas` (`cargar`, `guardar`,
`deTipo`, `idNuevo`, `rellenar`, `HUECOS`...), no toca nada privado.

### Las plantillas de correo y de documento del centro, ya escritas (20-sep-2026, fila 83,
docs/PLANTILLAS-DEL-CENTRO.md)

Los textos ya no salen en blanco: el centro tiene sus propias plantillas escritas, en el
repositorio, y se cargan con un botón, sin que Francisco tenga que escribir ni subir nada a
mano.

- **`plantillas/*.md`**: cada plantilla, como texto, con un frontmatter (`nombre`, `tipo`,
  `categoria`; y, solo si es de documento, `tipoDocumento`, `texto`, `firmante`, `vistoBueno` y,
  opcional, `id`). Un `id` fijo (fila 124) pasa a `indice.json` y es el que recibe la plantilla al
  cargarla, si nadie lo usa ya: así un paso de `datos-biblioteca/biblioteca-centro.json` la puede
  citar en `plantillasDocumento` antes de que exista (hoy solo `pd-centro-renuncia-junta-electoral`).
  Un bloque que solo lleva `~` es un párrafo vacío, para dejar aire.
  `scripts/hacer-plantillas.mjs` (se ejecuta a mano, nunca en Vercel ni en las pruebas) convierte
  cada una en su `.docx` (montado a mano, como un ZIP, con lo mínimo que Word necesita) y escribe
  `plantillas/indice.json`, la lista de todas con sus datos.
- **Huecos, con doble llave**: `Plantillas.rellenar` gana un paso previo genérico
  (`resolverHuecosDobles`, fila 81) que resuelve cualquier hueco reconocido escrito `{{ASÍ}}`,
  no solo los de una sola llave: así `{{NOMBRE NATURAL}}` encuentra la clave `nombreNatural` del
  catálogo (la comparación ignora espacios además de mayúsculas y tildes), sin tener que escribir
  el mismo hueco de dos formas. `{{FORMULARIOS}}` (fila 83) es el último: los formularios del tipo
  y de los hitos del asunto (fila 82), uno por línea, con su nombre y su dirección si la tiene.
  **Un párrafo que solo tenía un hueco y se queda vacío al rellenar desaparece del todo**
  (`js/docx.js`, `rellenarXml`), en vez de dejar una línea en blanco suelta en el papel.
- **"Cargar las plantillas del centro"** (Ajustes → Mantenimiento, dentro de
  `js/plantillas-documento.js`, mismo patrón que "Cargar la biblioteca del centro" de la fila 80):
  lee `plantillas/indice.json`, descarga cada `.docx` y lo escribe en `_GESTOR/PLANTILLAS`, y da
  de alta su fila en `plantillas.json` (`documentos` o `lista`, según su `clase`). Fusiona y no
  pisa: una plantilla con el mismo nombre y tipo que una ya existente se deja como está.
- **Las plantillas del compañero** (fila 170, `docs/PLANTILLAS-DEL-COMPANERO.md`): 50 más (34 de
  documento y 16 de correo, `plantillas/correo-*.md`), sacadas de los documentos que emitía el
  compañero, cada una colgada de un tipo que ya existe en la biblioteca (no se crea ninguno).
  Hoy `plantillas/` tiene 64 (44 de documento, 20 de correo). Los cuatro correos de antes ya no
  llevan saludo ni firma (los pone `cuerpoDelMedio`).
- **Texto propio para Séneca** (fila 170): en un `.md` de correo, una línea `=== SÉNECA ===` parte
  el cuerpo: arriba `cuerpo`, abajo `cuerpoSeneca` en `indice.json`. «Cargar las plantillas del
  centro» (`js/plantillas-centro.js`) lo lleva a la fila de `plantillas.json` como `textoSeneca`.
  `CorreoNucleo.cuerpoDelMedio(a, id, paraSeneca)` usa `textoSeneca` si lo hay (solo lo pide
  `js/seneca-cuadro.js`); el correo, siempre `texto`. Los dos editores de plantilla
  (`js/plantillas-ajustes.js`, el de Ajustes y el en línea) llevan un recuadro plegado «Texto para
  Séneca (opcional)» (`campoSenecaHTML`); vacío, no se guarda la clave.

Se comprueba con `pruebas/plantillas-del-centro.mjs`: que `indice.json` cite ficheros que
existen, que cada `.md` traiga su frontmatter completo, que todo hueco usado en los cuerpos esté
en el catálogo (la prueba que de verdad importa: un hueco mal escrito sale tal cual en el papel),
que cada `.docx` se pueda releer, que `{{FORMULARIOS}}` vacío no deje una línea suelta, y que todo
`plantillasDocumento` de la biblioteca del centro cite un `id` de `indice.json` (fila 124), y que
un correo con `=== SÉNECA ===` dé los dos textos sin la marca (fila 170; en el cuadro, con
`pruebas/plantilla-desde-el-cuadro.mjs`, 4b).

**Renuncia a formar parte de la Junta Electoral** (fila 124, `plantillas/renuncia-junta-electoral.md`):
OTROS · ELECCIONES CONSEJO ESCOLAR, tipo de documento RENUNCIA. La app rellena membrete, centro,
curso y lugar y fecha; los datos de quien renuncia van en blanco (el asunto es del centro). La
persona se nombra en neutro («la persona abajo firmante», «designada») para que `js/genero.js` no
la cambie según el tercero; `firmante: direccion` solo sirve para poner en su género el
destinatario («Sr./Sra.:firmante Director/a:firmante…»): la firma del cargo no se pinta. Cabe en una
hoja A4 (comprobado convirtiéndolo a PDF).

#### Insertar un hueco al escribir una plantilla (17-sep-2026, fila 35, docs/HUECOS-INSERTAR.md)

El editor de una plantilla pintaba un botón por cada hueco de `Plantillas.HUECOS` (más de
treinta), un muro que tapaba el resto del formulario. Ahora es un solo botón, "Insertar hueco",
con un cuadro pequeño y flotante: buscador (sin mayúsculas ni tildes), lista navegable con flechas
y Enter, y Escape que cierra sin insertar (con su propio `stopPropagation`, como piden las reglas
de Escape de la sección "La ficha de un asunto").

`js/huecos-buscador.js` (`window.HuecosBuscador`), fichero nuevo cargado antes de
`js/plantillas-ajustes.js`, es la pieza reutilizable: `HuecosBuscador.montar({ boton, campos,
huecos })` no pasa por `U.preguntar` (el editor de la plantilla ya está usando el único cuadro de
diálogo que hay), sino que cuelga el buscador del `<body>` con `position:fixed`, por encima de
`#capa` y por debajo de los mensajes, calculado a partir de dónde esté el botón (mismo patrón de
cierre que `App.botonMenuTarjeta`: mousedown fuera o Escape, los dos en fase de captura). `campos`
es la lista de textarea/input donde puede entrar un hueco, en el orden del formulario; se recuerda
cuál tuvo el foco por última vez (guardando su cursor al perderlo, porque abrir el buscador se lo
quita a todos) y ahí entra el hueco elegido, o al final del último campo de la lista si no se ha
tocado ninguno todavía. Hoy solo se usa con un campo (`#pl-texto`): el editor no tiene ningún campo
de "asunto del correo" con huecos (ese asunto lo monta solo `js/correo.js`), así que la parte de
"recordar cuál de varios campos" queda lista pero sin un segundo campo real que la ejerza.

`js/plantillas-documento.js` tiene su propia lista de huecos (`#pd-huecos`), pero es una tabla de
referencia con botón "Copiar" (el documento se edita en Word, fuera de la aplicación: no hay
ingún cursor de un `<textarea>` donde insertar), en su propio bloque plegado, sin tapar ningún
formulario: no es el mismo muro, y no se ha tocado.

Se comprueba con `pruebas/plantillas-huecos.mjs`, en navegador de verdad.

- (20-nov-2026, fila 723) Huecos nuevos `{{PRIMER DÍA}}`, `{{DURACIÓN}}` y `{{COMENZARÁN}}` (`js/aula-convivencia-texto.js`, llamado desde `valoresDeAsunto`): salen de los datos «Primer día» y «Días lectivos» del tipo «EXPULSIÓN AULA CONVICENCIA» («lunes 23 de noviembre», «3 días lectivos» / «1 día lectivo», «comenzarán» / «comenzará»); sin dato, vacíos y «Faltan datos» los nombra. Una plantilla de correo puede llevar `adjuntar:` (el tipo de documento) en su frontmatter y en `plantillas/indice.json`, y `scripts/hacer-plantillas.mjs` admite `===` solo en un bloque como salto de página.

### Leer los adjuntos de un correo de la bandeja (18-sep-2026, fila 49,
### docs/ADJUNTOS-DE-CORREO-POR-DENTRO.md)

Hermana de la sección de arriba: en vez de un documento suelto, los adjuntos PDF de un correo de la
bandeja. **Manda siempre lo que ya haya adivinado el correo** (`Bandeja.proponer`, sin tocar): el
PDF solo rellena el tercero o el tipo cuando el correo no los encuentra, y aporta el registro de
Séneca y la fecha del propio documento, que el correo nunca trae. Si el PDF encuentra un tercero
distinto del que encontró el correo, gana el del correo sin avisar de nada.

- `js/bandeja-adjuntos-lector.js`, nuevo, hermano de `js/documentos-sueltos-lector.js`: misma cola
  de uno en uno (nunca en paralelo), misma caché en memoria por identificador de correo mientras
  dure la pantalla, mismo `LectorDocumentos.analizar` y el mismo `ContextoDocumentos.delCentro()`
  (ver arriba). Lee como mucho los 3 primeros adjuntos que sean PDF de cada correo (nunca `pdf` ni
  `pdfMensaje`, el PDF del hilo entero: ahí no hay nada que el correo no tenga ya), 5 páginas cada
  uno, con `carpeta.getFileHandle(nombre)` + `.getFile()` + `RegistroLector.textoDe`; si hay
  varios, se juntan los análisis (gana el primero que traiga cada dato). Un adjunto que falle no
  para a los demás: mejor esfuerzo, sin avisar de nada.
- **El gancho, mínimo, dentro de `tarjeta(item)`** (`js/bandeja-pantalla.js`, no está exportada):
  una línea `.tarjeta-adjuntos-correo` más, con `data-adjuntos-de="<id>"`, y una llamada a
  `BandejaAdjuntosLector.pintarEn(item, laLinea, plegado)`. Con la barra plegada no hace nada; al
  desplegarla, si el correo no tiene PDF adjuntos la línea se quita sin más, si no dice "Leyendo
  los documentos…" y encola la lectura. Al terminar: si hay algo nuevo, "Del documento: 26EM0368 ·
  10-sep-2026 · SOLICITUD · García Pérez, Ana" (mismo estilo que la propuesta de arriba); si no hay
  nada que el correo no tuviera ya, la línea se quita entera.
  - **Ojo con la carrera del repintado**: `js/bandeja-pantalla.js` rehace la bandeja entera
    (`c.innerHTML = ''`) en cada `pintar()`, así que la línea recién creada de una tarjeta puede
    todavía no estar enganchada al documento cuando le toca aplicarle un resultado ya en caché
    (`resultados.hasOwnProperty(id)`): buscarla con `document.querySelectorAll` en ese momento no
    la encontraría, y se quedaría con el hueco vacío puesto (aunque oculto por CSS, seguiría
    contando como una fila más). Por eso `pintarEn` aplica el resultado en caché directamente sobre
    el elemento que le pasan (`aplicar(el, r)`), y solo busca por `data-adjuntos-de` en el documento
    (`actualizarLinea`, vía `lineasDe`) cuando termina de leerse de verdad: para entonces la tarjeta
    ya lleva un buen rato montada del todo.
- **Completar la pantalla de "Nuevo asunto"**: se envuelve `window.Bandeja.llevarANuevo` (una
  propiedad del objeto, así que no hace falta tocar `js/bandeja-correos.js`), no la función de
  dentro (que sí se reescribió en la fila 173, docs/NUEVO-ASUNTO-SIN-REPETIR.md, para usar
  `App.nuevoAsuntoCon`: el enganche de esta fila sigue funcionando igual, envolviendo la propiedad).
  Solo se completa si, después de que el correo haya hecho lo suyo, `App.E.nuevo.tercero`,
  `App.E.nuevo.tipo` **y** `App.E.nuevo.terceroPropuesto` (fila 173: el tercero puede estar solo
  "propuesto", esperando el tipo) siguen los tres vacíos: tocar cualquiera de ellos cuando el
  correo ya dejó algo puesto lo borraría. Con eso a medias, el dato del PDF se queda solo en la
  línea de la tarjeta, para que Francisco lo escriba él si hace falta.
- **Fila 174 (26-sep-2026, docs/POR-CLASIFICAR-USA-LO-LEIDO.md, punto 5)**: además del análisis
  mezclado por correo (`resultados[id]`, arriba), se guarda también el de cada fichero por
  separado (`porFichero[id][nombreAdjunto]`), expuesto como
  `BandejaAdjuntosLector.propuestaDeAdjunto(idCorreo, nombreAdjunto)`. `js/bandeja-guardar.js`
  (`engancharCorreo`/`guardarEnAsunto`) lo usa para abrir, al terminar de guardar el correo, el
  cuadro de ponerle nombre al primer adjunto de verdad que haya entrado (nunca el PDF del correo ni
  el del hilo), con lo leído de **ese** fichero; al guardarlo, si queda otro adjunto sin nombrar
  del mismo correo, se abre para él (el enganche vive en
  `Documentos._interno.alTerminarPonerNombre`, ver `docs/contexto/DOCUMENTOS.md`); al cerrar el
  cuadro sin guardar, la serie se acaba sola.
- No se toca `apps-script/gestor-correos.gs`, ni `Bandeja.proponer`.

Se comprueba con `pruebas/bandeja-adjuntos.mjs` (en navegador de verdad, PDF real montado a mano
como en `pruebas/dar-de-alta-desde-documento.mjs`): sin tercero en el correo, el PDF lo completa;
con tercero ya reconocido, el PDF no lo pisa aunque traiga uno distinto; sin tipo, el PDF lo trae
por sus palabras clave; con tipo ya puesto, el PDF no lo pisa; sin adjuntos, sin PDF entre los
adjuntos, y con uno que no se puede leer, la tarjeta se queda exactamente como antes de esta fila.
El paso de los adjuntos por el cuadro de nombre, con `pruebas/por-clasificar-usa-lo-leido.mjs` y la
batería completa.

## Con qué plantilla se abre el cuadro (fila 271)

`plantillaElegida` empieza en `null` (sin decidir) en `correo-cuadro.js` y `seneca-cuadro.js`; `''` es «Sin plantilla» elegida y se respeta en cada repintado. Orden de entrada: la pedida (`plantillaPedida`), si está en la lista; si no, la primera plantilla **propia del tipo** (`CorreoNucleo.plantillaDeEntrada`, en `js/correo.js`); si no hay, «Sin plantilla». «Aviso de avance» y «Aviso de cierre» (sin tipo) nunca salen puestas solas. `abrirCuadro` usa el hito actual del asunto (`Hitos.hitoActualDeAsunto`) si no llega `extra.hito`; `HitosComunicar.comunicar` ya pasa `hito`. Prueba: `pruebas/plantilla-que-no-vuelve.mjs`.

## Enviar a todas las personas del grupo (fila 295)

`js/grupo-enviar.js` (`GrupoEnviar`: `clasificar`, `enviarTanda`, `cerrarTanda`, `idEnvioDe`, `cuerpoPara`), `js/grupo-enviar-pantalla.js` (la pantalla de dos columnas) y `js/grupo-avisos.js`. Sustituye al «Enviar a cada uno» de `GenerarParaRelacionados` (se quitó; el resumen de generar remite a «Enviar…»). Un correo por persona con todas sus direcciones en «Para» (`Destinatarios.correosDe`; con alumnado, «A quién»: el alumno = columnas sin «tutor», su familia = con «tutor», o todas), de uno en uno por `CorreoEnviar.enviar`, con `idEnvio` fijo de asunto + documento (o aviso) + PERSONA. Cada envío bueno va a `ficha.enviosPorPersona` con `persona`, `tanda` y `documento` o `aviso`; se guarda cada diez y al terminar (un solo `guardarRegistroFresco`, sin repetir). Un fallo suelto sigue; el tope de Google («too many times», «demasiadas veces», «limit») o tres seguidos paran la tanda y dejan `ficha.envioPendiente { trabajo, cuantos, cuando }` (aviso «N envíos por terminar» en Inicio, `AvisosLinea` id `envios-pendientes`). Un solo PDF `CORREO` por tanda (`CorreoEnviadoPdf.guardar` con el texto de muestra y la lista) y `ficha.tandasDeEnvio { id, pdf }`. Cuando ya no queda nadie a quien se pueda enviar (y nada falló ni se paró), `Hitos.marcarGuionPorAccion(a, hito, 'comunicar')`. Nota en el asunto: «Enviado a N personas, cada una con su documento.» Un aviso queda en `ficha.avisosEnBloque { id, asunto, cuando, quien, texto }` (el texto, para poder «Seguir enviando» sin escribirlo otra vez). Los fallos de «No ha salido» viven solo en memoria (se pierden al recargar; lo que sigue pendiente se recalcula de `enviosPorPersona`).

## El correo al tutor o tutora del grupo y la plantilla que adjunta sola (fila 299, `docs/CORREO-AL-TUTOR-DEL-GRUPO.md`)

- `TutorDelGrupo.decidir` (pura) y `deAsunto(a)` (`js/tutor-del-grupo.js`): `{ unidad, tutores: [{ nombre, clave, correos, aMano, cuando }], motivo }`. El alumno es el tercero (ALUMNADO, no grupo), su unidad es la de `DatosFavoritos` (`unidad`), y de la tabla TUTORIAS (`TablasDatos`, con caché) valen las filas del curso de hoy, fuera del bloque de Pedagogía Terapéutica, con la unidad igual sin mayúsculas, tildes, espacios, puntos, guiones ni º/ª, en vigor hoy; el correo sale de PERSONAL por el documento (`Destinatarios.direccionesDe`) o, si no, de `_GESTOR/correos-a-mano.json` (`{ _esquema, porClave: { <documento>: { correo, nombre, quien, cuando } } }`, `js/correos-a-mano.js`, por `ColaGuardado`, en `Copias.FICHEROS` y con `fusionarConflicto`). `motivo`: `no-alumnado`, `grupo`, `sin-unidad`, `sin-tabla`, `sin-tutor`.
- Las casillas `tutoria0`… de `HitoMesaComunicar.candidatos` (`tutorDelGrupo: true`); las tareas con `receta.a === 'tutoria'` las eligen en `HitoMesaRecetas.elegidosPara`, y `HitoMesaRecetas.opcionesDePaso` (mesa y «Hacer este hito») arma `{ nombres, correos, plantilla, tutoria }`. Sin tutor conocido, el nombre sigue siendo «la tutoría». `opciones.tutoria` hace que `HitosComunicar.comunicar` (solo en correo) pase por `extra` el `saludo` («Buenas:», `CorreoNucleo.saludoDe` lo devuelve, así que «Guardar como plantilla nueva» lo quita) y `tutorDelGrupo` (`js/correo-tutor.js`: la línea ámbar de arriba, «No tengo el correo de <Nombre>. Escríbelo aquí y lo recordaré.», «Correo de <Nombre>, escrito a mano el dd/mm/aaaa · Cambiar»). Sin correo del tutor, las direcciones de la familia salen sin marcar. Al enviar de verdad (`js/correo-rastro.js`) `CorreoTutor.recordarAlEnviar` guarda la dirección solo si falta el correo de un tutor y hay una dirección nueva en «Otro correo» (`CorreoTutor.aRecordar`).
- Plantilla de correo con `adjuntar` (nombre de un tipo de documento; desplegable «Adjuntar solo» en los dos editores, `js/plantilla-adjuntar.js`): `CorreoAdjuntoPlantilla` (`js/correo-adjunto-plantilla.js`) marca al abrir y al cambiar de plantilla el documento más reciente del tipo (`Documentos.leerNombre`; fecha, número mayor, PDF antes que Word), desmarca el que marcó ella si la persona no lo tocó, y deja una línea ámbar si no hay ninguno. En Séneca señala el documento (`documentoSeneca`) si no venía otro.
- Pruebas: `pruebas/tutor-del-grupo.mjs`, `pruebas/correo-al-tutor.mjs`, `pruebas/informar-al-tutor.mjs`.

- Fila 305: el correo escrito a mano en «El encargo» sale marcado en «Para» (`LoPide.contactoDe(...).correo`), y la línea gris dice «Correo apuntado en «El encargo»: …». «Enviar estado» y los avisos lo usan igual. Huecos nuevos de plantilla: `quienlopidecontacto`, `quienlopidetelefono`, `quienlopidecorreo`.

## Aviso al claustro de una actividad (fila 309)

`js/actividades-informe.js`: `ActividadesInforme.avisar(a, act)` guarda el informe PDF en el asunto y abre `CorreoNucleo.abrirCuadro` con `extra.adjuntosMarcados`, `extra.plantilla` (la plantilla «Aviso de actividad extraescolar», que se crea sola colgada del tipo del asunto), `extra.saludo`, `extra.asuntoListo`, `extra.avisoActividad` y `extra.avisoEnlace` (un enlace al final de `extra.avisoAmbar`). **Fila 352:** los destinatarios ya no son un grupo propio: `ActividadesInforme.docentesDelCentro()` saca de `Datos.cargar(App.E.datos, 'PERSONAL')` a quien tiene `enElCentro` y `tipoPersonal === 'docente'` (quien no trae clase se queda fuera) y los pasa en `extra.personasCopiaOculta` (`[{ nombre, persona }]`, que `js/correo-cuadro.js` mete en la copia oculta con `Destinatarios.delGrupo`, nunca en «Para») y `extra.copiaOcultaDocentes` (la línea de «sin correo» sale en ámbar, «N docentes del centro no tienen correo: …»). Sin ningún docente: `extra.avisoAmbar` «No hay datos del profesorado del centro…» con enlace a «Traer el alumnado». `extra.grupoInicial` sigue existiendo en Correo para otros usos. Al enviarse de verdad, `ActividadesInforme.alEnviar` apunta `ficha.avisosActividad` (`{ cuando, quien, documento, personas }`).  (Hasta la fila 309 el grupo se elegía en Ajustes → El centro, `ajustesAvisos.grupoActividades`; ya no se lee.) Los huecos `{{ACTIVIDAD…}}` los pone `js/plantillas-valores.js` desde `ActividadesInforme.valores`.

## La señal del recolector (fila 336, 13-oct-2026)

`recogerCorreos` (Apps Script) deja al final de cada vuelta `latido.json` en la carpeta de la bandeja (`{ hora, version, cuenta }`, un solo fichero, como mucho cada 10 minutos). `js/bandeja-latido.js` lo lee cada 5 minutos: con más de una hora, o sin fichero, pone el aviso `recogida-correos` en la franja de Inicio (pulsarlo abre los pasos con sus enlaces) y lo quita solo cuando la señal vuelve. Fila 618: el cuadro de pasos pone primero comprobar la carpeta de correos de este ordenador, con el botón «Cambiar la carpeta» (`Bandeja.elegirCarpeta`; al señalar otra se mira la señal en el acto, sin esperar el arranque), y luego los pasos del script. Si la carpeta señalada ya no existe (`NotFoundError`; `Bandeja.carpetaNoEsta()`/`comprobarCarpeta()`), Inicio dice en ámbar «La carpeta de correos ya no está donde estaba. Señálala otra vez.» con ese botón, en vez de pedir permiso, y el latido no añade su aviso. No avisa sin bandeja señalada, a un directivo, ni en los 10 primeros minutos de la aplicación abierta. Demo: `?latido=reciente|viejo|ninguno`. `VERSION_SCRIPT` y `SCRIPT_ESPERADO` están en `27-oct-2026 · fila 471`.

## A quién va cada correo: Para, Copia y Copia oculta (6-nov-2026, fila 555, `docs/555-A-QUIEN-VA-CADA-CORREO.md`)

Sustituye a los «+ Tutor/a de …», al «Va a:» de las plantillas, a la casilla libre «Otro correo», a las casillas marcables de la familia y a «Añadir un grupo» (lo de la fila 348 de abajo queda como historia; el aviso ámbar «Falta el correo de …» con su casilla de la fila 434 sigue en `js/correo-tutor-botones.js`).
- `js/campo-destinatarios.js` (`CampoDestinatarios`): el campo que se rellena escribiendo (pastillas, lista que sale al escribir, flechas e Intro, Retroceso quita la última, «solo esta vez» al pulsar una pastilla). Lo usan el cuadro de Correo y el editor de plantillas.
- `js/correo-para.js` (`CorreoPara`): la lista cerrada del asunto y el estado de los tres campos. `preparar(a, persona, ctx)` (lo llama `pintarCuadro` de `js/correo.js`) arma los candidatos: el interesado (`interesado`), los tutores legales (`legalN`, con `custodia` desde el campo «Tutor con custodia» del asunto; con un solo tutor, ese; los correos de familia sin número se le dan si es el único), el tutor o tutora del grupo (`tutor:<clave>`, de `TutorDelGrupo.paraElCuadro`), quien lo pide (`pide`), los relacionados (`rel:<nombre>`), sus profesores (`profe:<nombre>`, fila 572: `Horario.profesoresDeUnidades(a, { persona, relacionados })` de `js/horario.js`; los de las materias del alumno o, en un asunto de grupo, todos los del grupo, de las fichas `PROFESORADO-*-HECHO <curso>.json`; «Profesor/a de <materia>»; sin correo, aviso «Falta el correo de…» de `js/correo-tutor-botones.js`) y las listas de `Grupos` con todos `PERSONAL` (`grupo:<id>`). Una persona solo en un campo (`poner` la quita de donde estuviera); en un asunto de grupo (o con varios alumnos relacionados) lo marcado `familia` va siempre a `oculta`. `aplicarPapeles` convierte los papeles de una plantilla en personas; `ponerDirecciones` mete direcciones que pone la propia aplicación (avisos a quien lo pidió, el claustro) como pastilla aunque no estén en la lista. Las pastillas con `vez` mandan ese correo solo en ese envío.
- La plantilla de correo guarda `para`, `copia`, `oculta` (papeles: `interesado`, `legales`, `tutor`, `profes`, `pide`, `relac`, `grupo:<id>`), `saludo` y `firma` (`js/plantilla-papeles.js`, `PlantillaPapeles`; los dos editores de `js/plantillas-ajustes.js`). `cuerpoDelMedio` (`js/correo.js`) usa su saludo y su firma con campos variables (vacíos: los de siempre; Séneca no cambia: `saludoEfectivo`/`firmaEfectiva`). «Sin plantilla» deja el correo sin nadie.
- La tarea «Comunicar» de la guía solo elige plantilla y enseña «A quién va (lo dice la plantilla)» (`aQuienVaHTML` en `js/guias-guion.js`; el `receta.a` antiguo se conserva en los datos pero no manda). «Comunicar ▾» de la mesa del hito ya no tiene casillas (`js/hito-mesa-comunicar.js`).
- Paso de lo que existía: `js/plantilla-va-a-revision.js` (`PlantillaVaARevision`, nombre conservado) llama una sola vez a `PlantillaPapeles.migrar` (marca en `_GESTOR/plantillas-papeles.json` y `migradaA555` en cada plantilla): familia → `legales` (alumnado) o `interesado`; tutor → `tutor` con saludo «Buenas:»; quien lo pide → `pide`.
- «Relacionar a alguien con el asunto» (`js/correo-relacionar.js`): cierra el cuadro, abre el de añadir un relacionado y lo reabre con lo que había (`extra.restaurar`).
- Al enviar viaja `cc` aparte (`js/correo-cuadro.js`, `apps-script/gestor-correos.gs`, `VERSION_SCRIPT` «6-nov-2026 · fila 555»): un script anterior no lo conoce y la app avisa en ámbar en el resumen. Sin nadie en «Para» no se envía.
Prueba: `pruebas/a-quien-va-cada-correo.mjs`.

## El tutor o tutora del grupo en el cuadro de Correo y «Va a:» de las plantillas (15-oct-2026, fila 348, `docs/CORREO-AL-TUTOR-DEL-GRUPO.md`)

`TutorDelGrupo.paraElCuadro(a)` (`js/tutor-del-grupo.js`) saca los tutores en vigor de todas las unidades del alumnado **matriculado** del asunto
(el tercero, o los relacionados de un asunto de grupo) con la misma tabla TUTORIAS de la fila 299; `js/correo.js` lo deja en
`CorreoNucleo._interno.tutoresDelAlumno` antes de pintar el cuadro. `js/correo-tutor-botones.js` (`CorreoTutorBotones`) pinta junto a «Para» y a
«Copia oculta» el botón «+ Tutor/a de <unidad>» (con varias unidades, «+ Tutores (N grupos)»): añade los correos a «Otro correo» o a la copia
oculta sin repetir; si falta algún correo, una línea ámbar por tutor sin correo con una casilla y «Guardar» (fila 434: apunta el correo al momento en `_GESTOR/correos-a-mano.json` con `CorreosAMano.guardar`, lo pone en «Otro correo» y quita el aviso; sin tutor en la tabla o sin clave, solo el aviso; ya no hay enlace a Tablas de datos ni la línea «No tengo el correo de…» de `CorreoTutor`), y sin ningún correo el botón sale apagado. No hay
campo «Copia» aparte en el cuadro (nunca lo hubo): solo «Para» y «Copia oculta». El cuadro de Séneca no lleva nada de esto.

Cada plantilla de correo lleva `vaA`: `'familia'`, `'tutor'` o `'quien-lo-pide'` (`js/plantilla-va-a.js`, el desplegable «Va a:» en los dos editores de
`js/plantillas-ajustes.js`). Al abrir el cuadro (y al cambiar de plantilla) `CorreoCuadro.destinoDe` rellena «Para» solo con eso; una plantilla sin
`vaA` se comporta como siempre, y si el cuadro viene de una tarea con «Tutor/a del grupo» (fila 299) manda esa. Una plantilla que va al tutor saluda
«Buenas:» y su texto pierde un saludo inicial (`PlantillaVaA.sinSaludo`, en `cuerpoDelMedio`). La revisión única (`js/plantilla-va-a-revision.js`):
a las plantillas sin `vaA` se les pone el que dice `PlantillaVaA.deducir` (su nombre habla del tutor/a → tutor; sin tipo de asunto → quien lo pide;
el resto → familia), sale el cuadro con la lista y un desplegable por plantilla, y la marca queda en `_GESTOR/plantillas-va-a.json`. No se lanza sola
en la copia de pruebas (`?demo=1`) ni en «solo consultar»; el botón «A quién va cada plantilla» de Herramientas → Plantillas la abre siempre.
Prueba: `pruebas/correo-tutor-botones.mjs`.

## El correo, desde la cuenta común de Administración (fila 411, 21-oct-2026)

`docs/CORREO-DESDE-LA-CUENTA-COMUN.md`. El Gestor recoge (todo el correo de la cuenta común → `GESTOR-BANDEJA`; etiqueta `GESTOR` solo para lo antiguo, fila 440) y envía solo con la cuenta común (29700692.administracion@g.educaand.es); las cuentas personales no se recogen. En Ajustes → El centro (`js/plantillas-ajustes.js`, campos creados desde JS; `plantillas.json`: `remitente` y `cuentaAdministracion`, con valores por defecto en `js/plantillas.js`) están «Nombre del remitente de los correos» («Administración · IES Fuente Lucena») y «Cuenta de correo de Administración». `CorreoEnviar.llamar()` añade `nombreRemitente` a toda petición (envío, grupos, «Probar») y el script lo pasa como opción `name` de Gmail; una petición sin él sale como antes. Cada respuesta del script lleva `cuenta` (`conVersion`), que la app guarda en `localStorage` junto a la versión; con qué cuenta recoge sale de `latido.json` (`BandejaLatido.cuenta()`). La línea «Este ordenador envía y recoge con: …» de Ajustes → Este ordenador → «Enviar correo» (`CorreoEnviar.lineaDeCuenta`, pura) sale en ámbar si alguna cuenta conocida no es la de Administración (sin distinguir mayúsculas; sin saber nada, no es ámbar), y lo mismo hace la tarjeta `cuenta` de «Problemas» (nunca para un directivo). Una respuesta dentro de un hilo guardado desde otro buzón se busca en la cuenta común por `rfc822msgid:` con las `matriculas` que manda `js/correo-cuadro.js` (de la última a la primera); si no aparece, correo nuevo. Un correo enviado deja ahora su matrícula en el hilo del asunto. Prueba: `pruebas/correo-cuenta-comun.mjs`.

## Contestar con el asunto del cuadro (fila 441, 23-oct-2026, `docs/CONTESTAR-CON-NUESTRO-ASUNTO.md`)

`enviarCorreo` (Apps Script) ya no ignora el asunto del cuadro de Correo al responder: si el asunto es el del primer mensaje del hilo (`mismoAsunto`: sin `Re:`/`RV:`/`Fw:`/`Fwd:` repetidos, mayúsculas ni espacios de más) y los destinatarios ya estaban en él, responde dentro (`createDraftReply`); si no, correo nuevo con ese asunto, cuyo hilo devuelve y la app engancha al asunto como cualquier envío. Una app vieja sin asunto responde dentro, como antes. La app no cambia: decide el script. `VERSION_SCRIPT` y `SCRIPT_ESPERADO`: `23-oct-2026 · fila 441` (hace falta pegar el script y «Nueva versión»).

**La versión del script, preguntada sin enviar nada (fila 471, `docs/AVISO-SCRIPT-CORREO-FIABLE.md`).** `apps-script/gestor-correos.gs` tiene `doGet(e)`: con `?k=<clave>` buena contesta `{ ok: true, soloVersion: true, version, cuenta }` y no envía; con clave mala, `{ ok: false, motivo }` sin `version`. `js/correo-version.js` (`CorreoVersion`) hace ese GET a la dirección guardada al abrir la app (una vez por carga) y al entrar en Ajustes → Mantenimiento (como mucho una vez por minuto), y llama a `CorreoEnviar.registrarVersionScript`. Red caída, tiempo agotado (15 s), respuesta que no es JSON (script viejo sin `doGet`) o clave mala: no tocan lo guardado ni la dirección. La tarjeta «El envío de correo está anticuado» trae «Copiar el enlace del código» (copia `https://github.com/fmargon780/gestor-asuntos-ies/blob/main/apps-script/gestor-correos.gs`; no abre nada), «Abrir mis proyectos de Google» (`script.google.com/home?authuser=<cuenta de Administración>`) y «Ver «Enviar correo»», con cuatro pasos. El enlace al código de `js/bandeja-latido.js` es el mismo y también se copia. Demo: la consulta contesta una versión vieja salvo `localStorage` `gestor-demo-script-al-dia` = `'1'`.

## Textos condicionales (fila 510, `docs/510-PARRAFOS-SEGUN-EL-ASUNTO.md`)

Un párrafo de una plantilla de correo (y de Word) puede empezar por `{si:Campo=Valor}`: «Campo» es un
campo de lista del tipo de asunto y «Valor» una de sus opciones. `Plantillas.rellenar` (correos: párrafo =
texto entre dos líneas en blanco) y `Docx.rellenar` (Word: un `<w:p>`, aunque la marca venga partida en
varios `<w:t>`) llaman a `TextoCondicional` (`js/texto-condicional.js`) antes de resolver los campos
variables: la marca nunca sale; el párrafo sale si el campo del asunto (`valores.campos`) tiene ese
valor y desaparece si no. Campo vacío, o campo/valor que el tipo no tiene (`valores.camposLista`, que
pone `valoresDeAsunto`): sale con «[falta: Campo]» delante (amarillo en el Word) y el campo entra en
`faltan`; `WordFaltan` lo pide con un desplegable (las opciones se las anota `TextoCondicional`). El
recuadro «Insertar» (`HuecosBuscador.recuadroInsertarHTML`) lleva «Campo variable» (el antiguo «Insertar
hueco») y, solo en plantillas de correo (también el texto para Séneca), «Texto condicional»
(`js/texto-condicional-cuadro.js`: cuadro flotante con «Campo del asunto» y «Valor», solo campos de lista
del tipo; «Poner la marca» la escribe, o la cambia, al principio del párrafo del cursor). En «Retocar» una
plantilla de Word, «Texto condicional…» es un cambio de tipo `condicion` (`PlantillaRetocar`,
`DocxSustituir.aplicar` con `op.condiciones`) y la marca se enseña en morado (`.cep-condicion`).

## Asunto y extracto compuestos por la app (fila 627, tema 623, `docs/627-ASUNTO-Y-EXTRACTO.md`)

Sustituye a `docs/ASUNTO-SIN-ELECCION.md` (fila 55): el asunto de correos y mensajes de Séneca ya no es el nombre de la carpeta.

- **Dónde vive** (`_GESTOR/plantillas.json`, por `Plantillas.guardar`; `Plantillas.limpio` los conserva): `asuntoGeneral` (una línea), `extractoGeneral` (varias líneas), `extractosPorTipo` (`{ TIPO DE DOCUMENTO: texto }`) y, en cada plantilla de correo o de Séneca, `asunto`. Vacíos: modelos de partida `{tipo} · {nombre}` y `{tipo de documento} · {tipo}` + salto + `{nombre} · {grupo}`.
- **Componer** (`js/asunto-extracto.js`, `AsuntoExtracto`): `componer(modelo, valores, numero, unaLinea)` rellena con `Plantillas.rellenar`, quita separadores « · » sueltos y líneas vacías y añade el número del asunto (`A26-0137`) al final (de la última línea) si el modelo no lo lleva; `asuntoCon`/`extractoCon` (síncronas), `asunto(a, idPlantilla)` y `extractoDeDocumento(a, nombre)` (asíncronas). Sin número del asunto (carpetas de antes de la fila 239), el nombre de la carpeta.
- **Campos nuevos** (`Plantillas.HUECOS`): `{numero del asunto}`, `{tipo de documento}`, `{fecha del documento}`, `{numero del documento}` (los tres últimos solo con `valoresDeAsunto(a, { documento })`; el asunto no los ofrece, `ocultar` de `CamposElegir`).
- **Quién lo usa**: `CorreoNucleo.asuntoDelCorreo(a, idPlantilla)` (cuadros de Correo y de Séneca, que preparan el cuerpo antes que el asunto; al cambiar de plantilla el asunto cambia con ella, salvo al guardar una plantilla nueva desde lo escrito), el envío a varias personas (`js/grupo-enviar-pantalla.js`) y el botón «Asunto» de la ficha. `extra.asuntoListo` (informes, mensaje del hito) sigue mandando.
- **Pantalla**: tarjeta «Asunto y extracto» de Ajustes → El centro y «Extracto de este tipo» (menú ⋮ de Tipos de documento) en `js/asunto-extracto-ajustes.js`; campo con «+ Campo variable» y «Así sale» en `js/asunto-extracto-campo.js` (también el campo «Asunto» de las plantillas, `js/plantillas-ajustes.js` y su editor en línea).
- **Bandeja**: `asuntoQueYaExiste` (`js/bandeja-huella.js`) busca primero el número del asunto dentro del asunto del correo (entero y suelto), luego el nombre de la carpeta como antes; `asuntoDeEsteCorreo` no cambia de orden.
- **Control del registro**: `ControlRegistro.leerCsv` lee los extractos de varias líneas (saltos dentro de comillas) y `clasificar` los une por el número.
- Se comprueba con `pruebas/asunto-y-extracto.mjs` (`pruebas/asunto-sin-eleccion.mjs` sigue valiendo para asuntos sin número).

## La plantilla de correo, como un correo nuevo (fila 771, `docs/758-CORREOS-MAS-COMODOS.md`, parte 1)

- La ventana «Nueva plantilla» / «Cambiar plantilla» de Ajustes (`PlantillasAjustes.abrirCuadroDePlantilla`) y el editor en línea del cuadro de Correo o de Séneca (`montarEditorEnLinea`) ocupan toda la pantalla; el diseño es de `js/plantilla-correo-pantalla.js` (`PlantillaCorreoPantalla.cuerpoHTML` / `enganchar`) y `css/plantilla-correo-pantalla.css`. Los identificadores de los campos son los de siempre (`pl-…` en Ajustes, `pl2-…` en el editor en línea): lo que se guarda en `plantillas.json` no cambia.
- Ajustes sigue siendo un `U.preguntar`, con la clase `cuadro-pcp` en el cuadro: sus botones de siempre (`#cuadro-cancelar`, `#cuadro-aceptar`) suben a la derecha del título. El editor en línea no abre cuadro: su bloque se pone a toda la pantalla con la clase `pcp-pantalla` (por debajo de la franja de la copia de pruebas).
- Disposición: título y botones; una línea con Categoría, Tipo y Nombre; a la izquierda, en el orden en que se lee, Para, Copia, Copia oculta, Asunto, Saludo, Texto y Firma (el Texto crece solo, sin barra), y debajo «Texto para Séneca» plegado y el adjunto; a la derecha, «Así le llega» (asunto, saludo, texto y firma), que se rehace con cada `input`.
- «Así sale» del Asunto y «Así le llega» comparten el asunto de ejemplo (`PlantillaCorreoPantalla.muestra`, a partir de `datosDeMuestra` y `AsuntoExtracto.muestra`); en el editor en línea, los valores reales del asunto (`Plantillas.valoresDeAsunto`). Al cambiar de tipo se rehacen los dos.
- `PlantillaPapeles` reparte ahora `destinatariosHTML` (Para, Copia y Copia oculta) y `firmaHTML`; `despuesDelTextoHTML` los sigue juntando para el editor de la guía (`js/guias-plantilla.js`), que conserva su columna estrecha y su «Vista previa».
- Demo: «Aviso de recogida de libros» (MATRICULA) lleva Para, Copia, saludo, firma, asunto propio y campos variables. Prueba: `pruebas/plantilla-correo-pantalla.mjs`.

## Negrita y tablas en el correo (fila 772, `docs/758-CORREOS-MAS-COMODOS.md`, parte 2)

- **El texto de una plantilla de correo y el cuerpo del cuadro de Correo son un recuadro con formato** (`js/correo-formato-editor.js`, `css/correo-formato.css`): encima una barra con Negrita, Cursiva, Subrayado, Lista con puntos, Lista numerada y Tabla (filas y columnas a elegir; con el cursor dentro de una tabla salen «+ Fila», «− Fila», «+ Columna» y «− Columna»). Es un `contenteditable` con el mismo `id` de siempre (`pl-texto`, `pl2-texto`, `correo-cuerpo-texto`) que, tras `CorreoFormatoEditor.enganchar`, hace de textarea: `.value` (texto sencillo), `.html` (con formato, limpio), `.ponerHtml`, `.insertarTexto`, `.ponerCondicional`, `.reemplazarTexto`, `.seleccionarTexto`. `HuecosBuscador` y `TextoCondicionalCuadro` usan `insertarTexto` / `ponerCondicional` si el campo los tiene. Saludo, Firma y «Texto para Séneca» siguen en texto sencillo.
- **`js/correo-formato.js` (`CorreoFormato`)**: solo se admiten `b, i, u, p, br, ul, ol, li, table, thead, tbody, tr, th, td`, sin atributos (`limpiar`: se aplica al pegar, al guardar y al abrir; Word y Google Docs se leen por su `style`). `aTexto` saca el texto sencillo (cada fila de una tabla en una línea, casillas con « · »; listas con «- » y «1. »), `deTexto` el camino contrario, `htmlDe(plantilla)` el html de una plantilla, `rellenar(html, valores)` pone los campos y las marcas `{si:…}` (al principio de un párrafo, un elemento de lista o una casilla) trozo a trozo, sin que un valor pueda meter etiquetas, y `paraEnviar` añade los estilos en línea (bordes de las tablas) que lleva el correo.
- **Lo guardado**: `plantillas.json` sigue llevando `texto` (sencillo: Séneca y los ordenadores con la versión anterior lo leen) y, solo si hay formato, `html`. Si el `html` ya no dice lo mismo que el `texto` (alguien cambió el texto por otro lado), vale el texto. Una plantilla de antes se abre con su `texto` pasado a HTML, sin perder nada.
- **El cuadro de Correo**: `CorreoNucleo.cuerpoDelMedio` devuelve también `html` (saludo + medio con formato + firma); «lo escrito a mano» se mira sobre el texto sencillo. Al enviar viajan `cuerpo` (texto) y, si hay formato, `cuerpoHtml`. El resumen dice «Lleva formato». «Copiar Cuerpo» copia `text/html` y `text/plain`. «Guardar como plantilla nueva» deja el cuerpo con su formato.
- **El script de Gmail** (`apps-script/gestor-correos.gs`, `VERSION_SCRIPT` y `SCRIPT_ESPERADO` 27-nov-2026 · fila 772): con `cuerpoHtml` manda `htmlBody` y `cuerpo` queda de texto alternativo; contesta `conFormato: true`. Un script anterior ignora `cuerpoHtml` y manda el texto: la app (`CorreoEnviar.salioConFormato`) lo ve y deja la línea ámbar «El correo ha salido sin formato: falta actualizar el script de Gmail.»; el envío no falla por eso. En la demostración el script de mentira solo «sabe» con `localStorage` `gestor-demo-script-al-dia` = `1`.
- **El PDF del correo enviado** (`js/correo-enviado-pdf-formato.js`) lleva la negrita, la cursiva, el subrayado, las listas y las tablas con sus líneas; el ancho se reparte entre las columnas si la tabla no cabe.
- **El envío a todos de un asunto de grupo** (`js/grupo-enviar*.js`): si la plantilla lleva formato y el texto sigue siendo el suyo, sale con ese formato (`cuerpoHtmlPara`); si se cambia el texto a mano, sale sencillo. Los borradores del script (`mandarUnBorrador`) aceptan `cuerpoHtml`.
- Prueba: `pruebas/correo-con-formato.mjs`.

(Fila 826: la Ventanilla Electrónica devuelve dos PDF con el mismo registro de salida; ver `docs/contexto/DOCUMENTOS.md`, «La comunicación de la Ventanilla».)

## El robot de Séneca (filas 903, 910, 953; `docs/903-ROBOT-DE-SENECA.md`, `docs/953-ROBOT-RECORRIDO-ENTERO.md`)

- **Es una extensión de Chrome propia, sin IA** (`extension-seneca/`, versión 2.1.0, sustituida en el ordenador por el paso de la fila 956). `puente.js` (en la app), `seneca-base.js` + `seneca.js` (en Séneca) y `captura.js` (en el mundo de la página, solo para oír el `application/pdf` de «Ver documentación»). Hablan por `chrome.storage.local`: `robot.trabajo`, `robot.pdf`, `robot.estado`, `robot.latido` (Séneca abierto con sesión) y `robot.pulso` (qué página lleva el trabajo).
- **Recorrido entero**: «Registrar» → la pestaña de Séneca va sola al libro (Comunicaciones › Registro electrónico › Libro de entrada/salida), pulsa «Nuevo» y rellena las casillas por su `id` y en su orden (el tipo antes que el número) → **espera sin límite a que la persona pulse «Aceptar»** (el robot nunca guarda; si sale del asiento sin guardar, se cancela solo) → adjunta el PDF → vuelve a la lista → trae el sellado **de la fila con el número recién guardado** (nunca otro; si no lo encuentra, no trae nada y lo dice).
- **La app** (`js/robot-seneca.js`): las reglas de qué va en cada casilla (`contraparteDe`, `modoDe`, `casillasDe`) viven aquí; `consultar()` pregunta versión, si hay Séneca abierto y si hay un registro a medias; `antesDeRegistrar()` da los avisos (robot antiguo → lo de siempre; Séneca cerrado → ámbar y nada; registro a medias → «Seguir con él» / «Cancelarlo y registrar este»). Los tres «Registrar» (tarea de papel, ficha y mesa del hito) pasan por ahí (`js/registrar-con-robot.js`, `js/tarea-papel-pintar.js`).
- **Pruebas**: `robot-seneca` (partes puras y recorrido del tipo), `robot-seneca-registrar` (los tres sitios y el sentido, con una extensión de mentira), `robot-seneca-recorrido` (el robot con la copia local de Séneca, `pruebas/apoyo/seneca-falso/`) y `robot-seneca-extension-real` (la extensión cargada de verdad en Chromium).
- **Quién envía o recibe, modo y extracto (fila 955; `js/robot-seneca-tercero.js`)**: `contraparteDe(categoria, datos)` (alumnado, tutor legal, personal docente o no, empresa/autónomo, organismo, otro centro docente con su código; grupo o sin tercero, vacío), `modoDeRecepcion(deCorreo)` («Correo electrónico» si `DocumentosDatos` lleva `deCorreo`, que se apunta al guardar un adjunto de la bandeja; si no, «Entrega en mano») y `extractoDe` (370). El robot pulsa la lupa tras el número o el código de centro (`lupa`, `siNo`) y, si no trae a nadie, escribe el nombre en `T_DESCRIPCION` y avisa (`noEncuentra`). Pruebas: `robot-seneca-tercero`. **La clase por libro (fila 954)**: `RecorridoTipo.claseDe(tipo, 'E'|'S')`, claves `claseSenecaEntrada`/`claseSenecaSalida`.
- **No visto en el Séneca real** (lo apunta `docs/COMPROBAR-A-MANO.md`): la pantalla tras «Adjuntar», dónde sale el «Nº de registro» y cómo abre el visor «Ver documentación».

## Todo correo guarda con qué plantilla salió (fila 963)

- **Avisar por Séneca** (fila 971, `docs/971-AVISAR-POR-SENECA.md`, `js/avisar-por-seneca.js`, `AvisarPorSeneca`): la ventana del mensaje de Séneca lleva SIEMPRE el tercer botón `#seneca-ya-enviado` («3. Ya lo he enviado en Séneca», con «— marcará "<tarea>"» o «a estas N» en un grupo). **«2. Copiar el texto» ya no llama a `apuntarElRastro`**: lo hace el tercer botón (nota con asunto, `· destinatarios: @…` y `· texto: "…"` en `textoDeLaNota`), y después `AvisarPorCorreo.alEnviar(a, { plantilla, via: 'seneca' }, avisoTarea)` (un aviso marca la primera tarea de aviso sin hacer con esa plantilla salga por la vía que salga; `ficha.plantillasEnviadas[].via`). Si el asunto tiene hitos, el rastro ofrece «Dejar el asunto esperando…» y la ventana no se cierra sola. `js/correo.js` guarda `I.persona` y siembra en la lista de usuarios los de los tutores legales (`IdEA.usuariosDeTutores`) en ALUMNADO. Desde una tarea de grupo (`avisoTarea.grupo`, `faltan`): «A quién se avisa» (`.sg-marca`), `GrupoAvisos.registrar` + un `enviosPorPersona` por marcada (`via: 'seneca'`), aviso ámbar si la plantilla lleva datos de persona y sin la caja de datos que faltan.
- **Firmados de un grupo** (fila 972): `js/grupo-firmas.js` (`GrupoFirmas.revisar`, la llama `TareaGrupo.refrescar` y `FichaFirmas.sueltos`) coloca un PDF firmado SIN sello que trae una sola «Ref. D26-…» de un documento generado del grupo (ocupa su nombre, el original a «Versiones previas» como «… SIN FIRMAR») y anota sus firmas con `DocumentosFirmados.anotarFirmas`; con sello, `GrupoRegistro.trabajar` anota las firmas junto al registro (`anotarJuntoAlSello`). Una sola nota para todos los que llegan.
- Al salir un correo, `js/correo-cuadro.js` llama a `AvisarPorCorreo.alEnviar(a, { plantilla, hilo }, interno.avisoTarea)` (`js/avisar-por-correo.js`): `plantilla` es la elegida en el desplegable al pulsar «Enviar»; se apunta en `ficha.plantillasEnviadas` y marca la tarea «Avisar por correo» que toque. `js/correo.js` guarda `I.avisoTarea` (el botón «Avisar» de una tarea de la guía) y el cuadro lo borra al enviar.
- **Correo repartido entre varios asuntos del aula de convivencia** (fila 1037): la huella del hilo ata un correo a un solo asunto (`apuntarHuella` quita el hilo a los demás), así que estos correos se recuerdan aparte, en `aula-correos.json` de `_GESTOR` (`js/bandeja-aula-registro.js`), que la tarjeta mira antes que la huella y que `escribirSeguidos` suma al fichero de seguidos. Detalle en `docs/contexto/QUE-ESTA-HECHO.md`.
