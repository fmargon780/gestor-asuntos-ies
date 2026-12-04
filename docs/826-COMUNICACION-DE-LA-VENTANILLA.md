# 826 — La comunicación de la Ventanilla

**Título llano:** Que la app guarde en su sitio lo que devuelve la Ventanilla
**Para qué:** que al enviar un papel por la Ventanilla Electrónica, la comunicación y el documento, con el mismo registro, queden cada uno en su sitio sin preguntar y sin que uno tape al otro.
**Partes del tema 793:** Que la app avise si llega una factura que ya tenemos (fila 810) · Que la app proponga el asunto igual en correos y documentos (fila 811) · Que la app guarde en su sitio lo que devuelve la Ventanilla

## Lo que escribió Francisco

Idea 800, 29-nov-2026 (de la fila 782): al firmar Dirección, la Ventanilla envía y registra de salida; Administración no recibe aviso, mira si está firmado y descarga dos PDF con el mismo número de registro: la comunicación («es el correo») y el documento («el adjunto»). Los dos se guardan en el asunto.

A la propuesta de Claude (1-dic-2026): «Adelante, me parece bien».

## Lo que entendió Claude (acordado con Francisco el 1-dic-2026)

**Cómo sabe la app que son del mismo envío:** por el número de registro de su sello. Dos PDF con el mismo registro de salida, o un PDF con el mismo registro que un documento ya registrado del asunto, son del mismo envío.

**Cuál es cuál:**
- El PDF guardado encima de la «Ruta» del documento es el documento, como hoy.
- Si no, la app compara cada PDF con el documento que hicimos: el que se le parece es el documento; el otro es la comunicación.

**El documento** va a su tarea como hoy: queda registrado y, por la Ventanilla, enviado (fila 782).

**La comunicación:**
- Se guarda en el asunto sola, sin preguntar, con el nombre `AAMMDD COMUNICACION VENTANILLA <número del documento>.pdf` (fecha del sello).
- Va al Registro del asunto, como el PDF de un correo (fila 661): una línea «Comunicación de la Ventanilla del <nombre del documento> · registro <código>» que abre el PDF.
- No se vincula a ninguna tarea y no cuenta como documento por registrar.
- En la tarea del documento, el paso «Enviado» lleva al lado «Ver la comunicación», que abre el PDF.
- La app avisa en verde: «Guardada la comunicación de la Ventanilla del <nombre del documento>».

**Por donde llegue:**
- En la carpeta del asunto (con otro nombre): ya no sale el aviso «¿De qué documento es el registro?» para ese PDF; la app lo coloca sola.
- En «Por clasificar»: la tarjeta dice «Es de» el asunto que tiene un documento con ese registro, «por el registro», con «Guardar en ese asunto» (en el orden de la fila 811, justo detrás del número del asunto). Al pulsarlo, cada PDF va a su sitio como arriba.
- Soltado sobre la tarea del papel o con «Añadir documento»: igual.

**Si la app se equivoca:** en el «⋮» de la comunicación en el Registro, «Es el documento, no la comunicación» los cambia de sitio (el documento a la tarea, el otro a comunicación). Nunca se borra ninguno de los dos.

**Lo que no cambia:** un PDF sellado cuyo registro no tiene ningún documento del asunto sigue preguntando «¿De qué documento es el registro?», como hoy.

## Pantalla de prueba
- Sin pantalla: son líneas nuevas en la tarea, el Registro y las tarjetas que ya existen; lo que se verá está escrito arriba (de acuerdo, 1-dic-2026).

## Qué NO se hace en esta tarea
- Leer lo que dice la comunicación por dentro (destinatario, fecha de entrega): no sabemos cómo es.
- Avisar cuando Dirección firma en la Ventanilla: la app no ve Séneca.
- La factura repetida (fila 810) y el orden de las propuestas (fila 811).

## Notas técnicas de Claude
- **Necesita la fila 811:** usa su pieza de propuestas (`js/propuesta-de-asunto.js` o la que haya hecho) para añadir el paso «por el registro».
- **Reconocer el envío:** función pura nueva (fichero nuevo, por ejemplo `js/ventanilla-comunicacion.js`), `emparejar(pdfs, ficha)` → `{ documento, comunicacion, numeroDoc } | null`, con el sello que ya lee `RegistroLector.leerSello` y los `registros` de `ficha.documentos[*]` (fila 573). Solo registros de salida.
- **Cuál es cuál:** primero el nombre (el que lleva el nombre de la aplicación del documento es el documento). Si no, parecido de texto con la versión anterior del documento (la que se guarda en versiones previas al registrar, o el PDF firmado): `RegistroLector.textoDe` para los PDF y lo que ya use la app para leer un Word; una medida sencilla (palabras en común sobre el total), y gana el más parecido. Si los dos se parecen igual, o no hay original con que comparar, el de más páginas es el documento.
- **Carpeta del asunto:** en `js/ficha-sellos.js`, antes de pintar el aviso, pasar `detectados` por la pieza nueva (como hacen `HacerEsteHitoSello.alDetectar` y `GrupoRegistro.filtrarAviso`): lo que reconoce lo coloca y lo quita del aviso.
- **Guardar la comunicación:** renombrar sin pisar (`RegistroSellado.nombreLibreEntre`), apuntar en `ficha.documentos[numeroDoc].comunicacion = <nombre del fichero>` por `App.guardarRegistroFresco`, y la línea del Registro con `abrir` como la del PDF del correo (`js/registro-abrir-pdf.js`). Que `js/documento-a-tarea.js` deje fuera `COMUNICACION VENTANILLA` igual que `CORREO` y `HILO`, y que no salga en «sin tarea» ni en lo que falta por registrar.
- **Tarea:** `js/tarea-papel-pintar.js`, junto al paso «Enviado», el enlace «Ver la comunicación» si el documento tiene `comunicacion`.
- **Deshacer el emparejado:** el «⋮» de la línea del Registro; cambia los dos ficheros de nombre (sin pisar) y los datos del documento; queda en el Registro.
- **Demostración:** un asunto con un papel por la Ventanilla ya registrado y su comunicación guardada; otro con el papel firmado y, en «Por clasificar», los dos PDF inventados con el mismo sello de salida, para verlo en `?demo=1&auto=1`.
- **Pruebas** nuevas en `pruebas/`: emparejar por nombre, por parecido y por páginas; un PDF solo con el registro de un documento ya registrado; sello de entrada no empareja; registro de otro asunto no empareja; el aviso de la ficha no sale para el emparejado y sí para uno sin pareja; «Es el documento, no la comunicación».
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- En la demostración, el asunto con el papel por la Ventanilla enseña «Enviado» con «Ver la comunicación», y el enlace abre el PDF.
- El Registro de ese asunto tiene la línea «Comunicación de la Ventanilla del …» que abre el PDF.
- En «Por clasificar», los dos PDF del mismo sello dicen «Es de» su asunto, «por el registro».
- Al pulsar «Guardar en ese asunto», el documento queda en su tarea (registrado y enviado) y la comunicación en el Registro, sin ninguna pregunta.
- En el asunto no sale el aviso «¿De qué documento es el registro?» para la comunicación.
- «Es el documento, no la comunicación» los cambia de sitio y no borra nada.
- Un PDF sellado sin documento con ese registro sigue preguntando como antes.

## Qué mirar al terminar
- En la demostración, la tarea del papel por la Ventanilla con «Ver la comunicación».
- En «Por clasificar», la propuesta «por el registro» y el guardado sin preguntas.
- Con un envío real por la Ventanilla, que la app distinga la comunicación del documento (solo Francisco, con los PDF reales).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Hecho: `js/ventanilla-comunicacion.js` (emparejar por sello de salida; colocar sin preguntar desde la ficha y la pasada del hito; «Por clasificar» «por el registro»; «Ver la comunicación»; «Es el documento, no la comunicación»). Prueba `pruebas/ventanilla-comunicacion.mjs`; demo `js/demo/datos-ventanilla-comunicacion.js`.
- Apartado de la instrucción que no se ha cubierto: el cambio de sitio es un botón en la línea del Registro, no una entrada del ⋮; «Añadir documento» y soltar sobre la tarea no pasan por la nueva pieza (siguen preguntando como siempre).
