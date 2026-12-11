# 923 — La tarea con su ayuda

**Título llano:** Dar a cada tarea una ayuda de la aplicación
**Para qué:** que una tarea escrita como texto pase, cuando se quiera, a ofrecer su botón y marcarse sola, eligiendo entre todo lo que la aplicación sabe hacer.
**Partes (tema 921):** 1) El interruptor «Guía» en el asunto (fila 922) · 2) La tarea con su ayuda (fila 923) · 3) «Cuándo se hace» desde el asunto, con buscador de datos (fila 924) · 4) El mapa de la guía (fila 925) · 5) Retirar la guía propuesta por Claude (fila 926)

## Lo que escribió Francisco
«Poder ir añadiendo las distintas opciones que ya tenemos programadas (generación de documentos a través de plantillas, añadir documentos, registrar, enviar, etc.) y otras futuras que programaríamos si lo vemos necesario, de una manera sencilla.»
«Si las ayudas tienen elementos que sean configurables, sería mejor hacerlo de modo que se puedan configurar en el proceso de creación de cada guía.»
Eligió «1» a que firma, registro y envío se decidan en la guía.
(Todo lo que dijo, en `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`.)

## Lo que entendió Claude (acordado con Francisco el 11-dic-2026)
- Con «Guía» encendido (fila 922), cada tarea de la guía sin ayuda lleva bajo la frase el botón **«+ Ayuda»**. Al pulsarlo se abre, debajo de la tarea y sin ventana, «¿Qué ayuda le pones a esta tarea?», con todas las ayudas a la vista, cada una con su nombre y una línea de lo que hace: Recibir un documento · Generar un documento con una plantilla · Añadir un documento hecho fuera · Poner a la firma · Registrar en Séneca · Enviar · Llamar por teléfono · Copiar a otra carpeta. La última es «No encuentro lo que necesito».
- Elegida la ayuda, salen sus preguntas, **cada una con todas sus respuestas a la vista** y, junto a cada respuesta, una línea de lo que provocará en el asunto (los textos, los de la pantalla de prueba). Las preguntas: recibir, generar y añadir, «¿Qué documento?» (el tipo de documento, en casilla que se busca escribiendo); generar, además, «¿Con qué plantilla?» (las del tipo de asunto para ese documento); firmar, registrar, enviar y copiar, «¿De qué documento?» (el de ese tipo que haya en el asunto); firmar, «¿Quién lo firma?» (los cargos de siempre); registrar, «¿En qué libro?» (Entrada o Salida); enviar y llamar, «¿A quién?»; enviar, «¿Por dónde?»; enviar y llamar, «¿Después se espera respuesta?» (No o Sí).
- Donde tiene sentido (plantilla, quién firma, a quién, por dónde) la última respuesta es **«Se elige en cada asunto»**: la guía no lo fija y, al pulsar el botón de la tarea en un asunto, la aplicación lo pregunta ahí mismo, en una línea bajo la tarea.
- Debajo, «Hecho» y «Quitar la ayuda». La tarea con ayuda enseña bajo la frase su resumen («Registrar en Séneca · CERTIFICADO · Salida»); pulsarlo, con «Guía» encendido, vuelve a abrir sus preguntas.
- **En el asunto** (con «Guía» apagado o encendido), una tarea con ayuda que le toca y está sin hacer ofrece a su derecha el botón de su ayuda («Generar», «Añadir uno ya hecho», «Poner a la firma», «Registrar», «Enviar», «Apuntar la llamada», «Copiar», «Añadir el que ha llegado»), que hace lo mismo que ya hace hoy esa acción en la aplicación.
- **Se marca sola** cuando ocurre lo que espera, venga por donde venga: el documento de ese tipo entra en el asunto (también con «Generar documento ▾» de la cabecera, la bandeja o la carpeta), vuelve firmado con las firmas que hacen falta, llega su registro, sale el correo o se pulsa «Marcar enviado», se apunta la llamada. La casilla sigue ahí: se puede marcar y desmarcar a mano.
- Con «¿Después se espera respuesta? Sí», al hacerse la tarea queda «Esperando a…» como hoy con «Después se espera a».
- Si a una ayuda le falta una respuesta, o lo que necesita no existe (ninguna plantilla de ese documento en el tipo, ningún correo del tipo que adjunte ese documento), la tarea lo dice en rojo, «Falta: …», y no ofrece su botón; se sigue pudiendo marcar a mano.
- Si en el asunto hay **dos documentos del tipo** que pide la tarea, la aplicación pregunta cuál una vez y lo recuerda para esa tarea.
- Las tareas seguidas cuya ayuda trata del mismo documento se dibujan agrupadas con una raya a la izquierda y el nombre del documento sobre la primera («📄 CERTIFICADO»); cada una conserva su casilla.
- «No encuentro lo que necesito» manda por el botón «Soporte» un aviso de mejora con la frase de la tarea y el tipo de asunto.
- Una tarea lleva ayuda **o** papel, no las dos cosas: en una tarea que ya tiene papel no sale «+ Ayuda».

## Pantalla de prueba
- Aprobada el 11-dic-2026: `docs/pantallas/921.html` · https://claude.ai/artifact/DbSrt4h6Po3iPMBUyjeBPc
- De la pantalla, esta fila hace «+ Ayuda», la lista de ayudas, las preguntas con sus respuestas, el resumen, el botón de la tarea, «Falta: …» y la agrupación por documento.

## Casos
- Casos 2, 3, 5 y 6 del tema.
- Las cinco tareas de Francisco con sus ayudas: Solicitud (Llamar por teléfono), Emisión (Añadir un documento hecho fuera · CERTIFICADO), Firma (Poner a la firma · CERTIFICADO · Dirección), Registro (Registrar en Séneca · CERTIFICADO · Salida), Envío (Enviar · CERTIFICADO · Quien lo pide · se elige en cada asunto).
- SOLICITUD-RESOLUCIÓN: el mismo documento se registra de entrada y de salida; dos tareas «Registrar», cada una con su libro, y cada una se marca con su registro.

## Qué NO se hace en esta tarea
- La ayuda «Verificar la identidad de quien lo pide»: fila 927. Las demás ayudas previstas: filas 928 a 939.
- Poner la ayuda desde la pantalla grande de la guía: no se toca; allí una tarea con ayuda sale solo con su frase.
- Cambiar el recorrido de los tipos de documento o las tareas con papel que ya existen.
- Preguntas con fórmulas o condiciones dentro de una ayuda.

## Notas técnicas de Claude
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md` entero y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- Lo nuevo se añade, no sustituye: un asunto con hitos, y un asunto de lista de tareas con el interruptor apagado, se ven y funcionan como hoy. Las tareas con papel y recorrido siguen igual.
- Cambios quirúrgicos; ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; una sola tanda de pruebas al final. Colores, letras y botones, los de la app: la pantalla de prueba solo dice qué hay y dónde va.
- Depende de la fila 922 (el interruptor y el guardado de la guía desde el asunto).
- La tarea guarda `ayuda: { tipo, doc, plantilla, quien, sentido, aquien, via, espera }` en la guía y, copiada, en el asunto. Las ayudas van en **un registro** (un fichero por ayuda o una tabla): nombre, línea de lo que hace, preguntas, texto del botón, qué hace el botón y qué prueba la marca. Una ayuda nueva tiene que poder añadirse sin tocar la pantalla. Nada del centro en el código: cargos de `RecorridoTipo.FIRMAS`, vías de `js/sitios.js`, plantillas de `Plantillas.deTipo` / `documentosDeTipo`, tipos de documento de la lista del centro.
- Marcarse sola: reutilizar las pruebas de `js/tarea-papel.js` (documento presente, `firmas`, registro, `enviado`) y su `sincronizar`, buscando el documento por tipo en la ficha; el elegido cuando hay dos se guarda en la tarea del asunto. Firmar: `js/tarea-papel-firmante.js`. Registrar: el camino del robot de la fila 910, con el libro de la respuesta. Enviar: `js/papel-enviado.js`. Llamar: `js/llamadas*.js`. Copiar: `js/tarea-copiar*.js` (hoy copia «el papel de la tarea de encima»: aquí, el documento de la pregunta).
- «Soporte»: `js/soporte-cargar.js`, sin tocar `fmargon780/soporte-apps`.
- El «Deshacer» y lo apuntado en el Registro, como hoy en cada acción.
- Demostración y `docs/CASOS-DE-PRUEBA.md`: añadir lo necesario para ver cada caso. Línea en `js/novedades.js`. Poner al día el hijo de `docs/contexto/` que toque.

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido, una tarea sin ayuda ni papel lleva «+ Ayuda»; al pulsarlo salen las ocho ayudas y «No encuentro lo que necesito», cada una con su línea.
- Cada ayuda enseña sus preguntas con todas las respuestas y su línea de consecuencia; «Se elige en cada asunto» está en plantilla, quién firma, a quién y por dónde.
- La tarea enseña el resumen de su ayuda; «Quitar la ayuda» la deja en texto.
- En el asunto, el botón de la ayuda hace su acción y la tarea queda marcada sola; generar el documento desde la cabecera también la marca.
- Con «Se elige en cada asunto», el botón pregunta en una línea y sigue.
- Con una respuesta sin contestar sale «Falta: …» y no hay botón.
- Con dos documentos del mismo tipo, pregunta cuál una vez.
- Tareas seguidas del mismo documento salen agrupadas con su nombre.
- «Después se espera respuesta: Sí» deja la tarea esperando.
- «No encuentro lo que necesito» deja un aviso de mejora con la frase y el tipo.
- Un asunto con hitos, y uno de lista de tareas con «Guía» apagado, están como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En un asunto de CERT. MATRICULA, poner a «Emisión del certificado» la ayuda «Añadir un documento hecho fuera» y añadir un certificado.
- Poner «Registrar en Séneca · Salida» a la tarea de registro y registrar con el robot.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 11-dic-2026, 1ª vuelta del revisor: RECHAZADA. Nombres «Llamar por teléfono», «Registrar en Séneca», «Añadir un documento hecho fuera» (no son los de la fila 659); el texto «He avisado por «Soporte»» era falso en la copia; poner una ayuda cerraba la tarea en silencio si el asunto ya tenía el documento. Arreglado: nombres «Llamar», «Registrar», «Añadir documento»; texto «Lo que has pedido…»; la ayuda de recibir/generar apunta cuántos documentos había y lo que ya estaba no la marca.
- 11-dic-2026, 2ª vuelta (revisor nuevo): RECHAZADA. (1) La pregunta «¿Qué documento?» llega rellena sola con CERTIFICADO (viene de la ayuda de documento más cercana de arriba o del único documento del asunto) y «Archivar la solicitud en papel» se marca sola nada más poner Recibir, Añadir o Generar; no sale «Falta: qué documento». (2) Con el documento ya en el asunto, la casilla no se deja desmarcar a mano: el Registro apunta «Tarea sin hacer» y enseguida «Tarea hecha». (3) Llamar con «Después se espera respuesta: Sí» deja la tarea hecha y no «Esperando a…» (como ya hace Enviar). (4) «asiento» en la línea de «Registrar»: debe ser «apunte». No visto: Registrar con el robot, generar desde la cabecera marcando la tarea, dos documentos del mismo tipo, el aviso real a «Soporte». Sin visto bueno: la fila queda BLOQUEADA, `main` sin tocar, rama `fila-923`.
- Pasada diaria del 11-dic-2026: ver `docs/PASADA-DIARIA.md`.
