# 971 — Avisar por Séneca desde una tarea

**Título llano:** Avisar también por mensaje de Séneca desde la tarea de la guía
**Para qué:** que una tarea de aviso pueda abrir el mensaje de Séneca con su plantilla y quede hecha cuando quien avisa confirma que lo ha enviado; y que el Registro diga solo lo que de verdad salió.
**Partes (tema 969, «Avisar por Séneca y esperar las firmas de un grupo»):** 1) Avisar por Séneca desde una tarea (fila 971) · 2) Esperar las firmas de un grupo (fila 972)

## Lo que escribió Francisco
Tema 969 (reflexión del 15-dic-2026): «Avisar por Séneca y esperar las firmas de un grupo. Para qué: que la tarea de avisar pueda preparar también un mensaje de Séneca con su plantilla, y que en un asunto de grupo la tarea de poner a la firma diga cuántos documentos han vuelto firmados y quede hecha al volver todos.»
Idea 967 (dejada aparte por Francisco al diseñar el tema 946, 14-dic-2026): «Que la acción "Avisar por correo" pueda preparar también un mensaje de Séneca, con la misma plantilla.» Nota de entonces: la app no ve si el mensaje se envía en Séneca, solo cuándo se copia el texto.

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)
- La acción **«Avisar por correo» pasa a llamarse «Avisar»**, en el bloque «Sin documento» de «+ Acción», con la línea: «Abre el correo o el mensaje de Séneca con la plantilla y se marca al salir el aviso».
- Sus preguntas: «¿Con qué plantilla de correo?» (como hoy), **«¿Por dónde?»** (nueva: «Por correo» · «Por Séneca» · «Se elige en cada asunto», cada una con su línea: abre la ventana de correo / abre la ventana de Séneca / el botón ofrece las dos) y «¿Después se espera respuesta?» (como hoy). Las tareas que ya tienen la acción quedan con «Por correo».
- En el asunto, el botón de la tarea es **«Avisar por correo»**, **«Avisar por Séneca»** o **«Avisar ▾»** (despliega «Por correo» y «Por Séneca»).
- «Avisar por Séneca» abre la ventana del mensaje de Séneca de siempre con la plantilla de la tarea puesta: los usuarios que hay que marcar en Séneca, el asunto y el texto con los huecos rellenos. Si la plantilla tiene texto propio para Séneca, se usa ese; si no, el del correo sin formato (como hoy).
- **La lista de usuarios que hay que marcar** enseña el usuario de Séneca de los tutores legales cuando la aplicación lo tiene; debajo, como hoy, las personas sin usuario apuntado.
- La ventana tiene **tres botones**: «1. Copiar el asunto» y «2. Copiar el texto» (como hoy; el recorte a 4.000 letras con su aviso ámbar sigue igual) y el nuevo **«3. Ya lo he enviado en Séneca»**, que sale **siempre**, también cuando la ventana se abre desde «Enviar ▾» › «Séneca» de la cabecera u otro camino.
- **Copiar el texto deja de apuntar nada en el Registro.** La única línea del Registro la escribe el tercer botón: el mensaje, con su asunto, su texto y sus destinatarios.
- **El tercer botón dice lo que va a hacer:** si va a marcar una tarea, «3. Ya lo he enviado en Séneca — marcará "<frase de la tarea>"»; si no marca ninguna, solo «3. Ya lo he enviado en Séneca». Al pulsarlo: escribe la línea del Registro, marca la tarea (o suma a la cuenta, en un grupo) y cierra la ventana. En esa apertura no se puede pulsar dos veces.
- La tarea queda hecha con la línea verde **«Avisado por Séneca · fecha · quién»** (la del correo pasa a decir **«Avisado por correo · fecha · quién»**). Con «¿Después se espera respuesta? Sí», queda «Esperando a…» como hoy.
- **Un aviso cuenta salga por la vía que salga:** un correo enviado, o un mensaje de Séneca confirmado con el tercer botón, con la plantilla de una tarea de aviso marca la primera tarea de aviso sin hacer con esa plantilla, aunque la tarea diga la otra vía y aunque salga desde la cabecera. «¿Por dónde?» solo decide qué ventana abre el botón de la tarea. Una tarea con «Se elige en cada asunto» en la plantilla sigue marcándose solo desde su propio botón (como en la fila 963).
- Se deshace como las demás acciones sin documento: desmarcar la casilla quita lo apuntado en verde, y no se vuelve a marcar sola con el mismo envío.
- **En un asunto de grupo** (la tarea cuenta «N de M» por persona, fila 966), la ventana de Séneca abierta desde la tarea enseña además **«A quién se avisa»**: las personas que faltan por avisar en esa tarea, cada una con su casilla, todas marcadas al abrir. El tercer botón dice cuántas suma: «3. Ya lo he enviado en Séneca a estas 23». Al pulsarlo, cuentan como avisadas las marcadas, también las que no tienen correo (por Séneca les llega).
- En un grupo, si la plantilla lleva datos de cada persona (el nombre del alumno, por ejemplo), sale encima un aviso ámbar: **«Esta plantilla lleva datos de cada persona; en Séneca saldrá el mismo texto para todos»**, y lo que se escriba en la caja de datos que faltan no se guarda en el asunto de grupo.
- En un grupo, desmarcar a mano la tarea pregunta **«¿Quitar también a las N personas avisadas?»**: «Sí» las devuelve a «Faltan»; «No» deja la tarea desmarcada sin tocar la cuenta y no se vuelve a marcar sola hasta que se avise a alguien más.

## Casos (del paso 2 del tema 969)
- Caso a cámara lenta: anulación de matrícula de Lucía Navarro (2.º ESO B), familia sin correo y con Séneca en el móvil. Tarea «Avisar a la familia de la anulación», acción «Avisar», «Por Séneca». Diego pulsa «Avisar por Séneca»; sale la ventana con los dos tutores legales que hay que marcar y el texto relleno; copia el asunto y el texto, los pega en Séneca y envía allí; vuelve y pulsa «3. Ya lo he enviado en Séneca — marcará "Avisar a la familia de la anulación"». La ventana se cierra; la tarea, hecha con «Avisado por Séneca · 15-dic-2026 · Diego»; en el Registro, el mensaje con asunto, texto y destinatarios.
- Copia el texto y cierra sin pulsar el tercer botón: la tarea sigue sin hacer y el Registro no apunta nada. Se puede marcar a mano.
- Pulsa el tercer botón por error: desmarcar la casilla lo deshace.
- La plantilla no tiene texto propio para Séneca: sale el del correo sin formato (sin negrita; cada fila de una tabla en una línea).
- El texto pasa de 4.000 letras: al copiar se recorta y avisa en ámbar, como hoy.
- Un tutor legal sin usuario de Séneca apuntado: la ventana lo nombra como persona sin usuario, como hoy; el tercer botón funciona igual.
- La tarea dice «Por correo», pero la familia no tiene correo y Diego manda la misma plantilla por «Enviar ▾» › «Séneca»: al pulsar el tercer botón, la tarea queda hecha con «Avisado por Séneca».
- La ventana se abre desde la cabecera para mandar otra cosa y la plantilla que sale puesta es la de una tarea de aviso: el tercer botón dice qué tarea marcará; si quien escribe cambia de plantilla, cuenta la plantilla con la que confirma.
- Asunto de grupo, abono de la ayuda de transporte a 25 alumnos, dos familias sin correo: «Avisar por Séneca» enseña «A quién se avisa» con los 25 marcados (o los que falten); «3. Ya lo he enviado en Séneca a estas 25» deja la cuenta en «25 de 25».
- Grupo con una plantilla «Estimada familia de {{ALUMNO}}…»: aviso ámbar de que en Séneca saldrá el mismo texto para todos.

## Pantalla de prueba
- No se pidió: bocetos en texto aprobados el 15-dic-2026 (boceto 1, la acción en la guía; boceto 2, la tarea en el asunto; boceto 3, la ventana de Séneca).

## Qué NO se hace en esta tarea
- Que el robot de Séneca escriba el mensaje y marque solo la tarea: idea 970.
- La firma de los documentos de un grupo: fila 972.
- Cambiar la ventana de correo o las plantillas de correo.

## Notas técnicas de Claude
- Leer antes `docs/963-AVISAR-POR-CORREO.md`, `docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md` y las zonas `docs/reglas-negocio/tareas-del-asunto.md` y `correo-y-seneca.md`.
- Acción: `js/ayudas-tarea.js`, entrada `id: 'avisar'` (nombre y línea nuevos) y pregunta nueva `via` en `PREGUNTAS` (`correo` · `seneca` · `AyudasTarea.CADA`); sin valor = `correo`. Botón según la vía en `js/avisar-por-correo.js` (si pasa de 400 líneas, la parte de Séneca en un fichero nuevo, p. ej. `js/avisar-por-seneca.js`, apuntado en su `js/cargar-piezas-N.js`).
- El botón abre `CorreoNucleo.abrirCuadro(a, true, …)` con la plantilla pedida (`plantillaPedida`) y la identidad de la tarea (como `avisoTarea` en el correo).
- **Registro al copiar:** hoy «2. Copiar el texto» llama a `apuntarElRastro` (`js/correo-rastro.js`) desde `js/seneca-cuadro.js`; quitar esa llamada del botón de copiar de Séneca y hacer que la escriba el tercer botón, con asunto, texto y destinatarios. En los asuntos con hitos, lo que hoy se ofrece al copiar («Dejar el asunto esperando a la familia») pasa también al tercer botón. El cuadro de correo no cambia.
- **Marca:** el tercer botón apunta en `ficha.plantillasEnviadas` `{ plantilla, cuando, quien, via: 'seneca' }` (fundida con `App.anotarLista`) y usa el mismo camino de marca que el correo (`AvisarPorCorreo.alEnviar` o su equivalente), sin mirar la vía de la tarea. La línea verde dice la vía. Protección contra doble pulsación en la apertura.
- **Texto del tercer botón:** calcular antes qué tarea marcaría (la misma regla de «primera sin hacer con esa plantilla») y repintarlo al cambiar de plantilla en la ventana (`plantillaDeEntrada` de `js/correo.js` preselecciona una plantilla al abrir desde la cabecera).
- **Usuarios de Séneca:** `IdEA.usuariosDeGrupo` (`js/idea.js`) solo usa `usuarioDe`; usar también `usuarioDelTutor(persona, 1|2)` para los tutores legales cuando lo haya.
- **Grupo:** la lista «A quién se avisa» son las personas en «Faltan» de esa tarea (`TareaGrupo`); el tercer botón apunta el aviso con `GrupoAvisos.registrar(a, asunto, texto, { plantilla, tarea })` y un envío por persona marcada en `ficha.enviosPorPersona` con `aviso: <id>` y vía Séneca, para que cuente igual que el aviso por correo (`TareaGrupo` lee los avisos de ahí). La ventana de Séneca rellena con `Plantillas.valoresDeAsunto`: detectar si la plantilla usa campos de persona y, en un grupo, poner el aviso ámbar y no guardar en el asunto lo escrito en `DatosDelAsuntoCuadro`.
- **Desmarcar en un grupo:** `TareaGrupo.sincronizar` vuelve a marcar hecha la tarea si la cuenta está completa, sin la protección de «no volver a marcar sola» que tienen las demás acciones: añadírsela, y la pregunta «¿Quitar también a las N personas avisadas?» con una marca nueva por persona (no reescribir la lista; apuntes sueltos como en la fila 966).
- Ficheros nuevos por debajo de 400 líneas. Demostración (`?demo=1&auto=1&grande=1`) y `docs/CASOS-DE-PRUEBA.md`: un tipo con «Avisar» «Por Séneca», una plantilla con texto para Séneca y otra sin él, y un asunto de grupo con familias sin correo. Línea en `js/novedades.js`. Poner al día `docs/contexto/` (tareas y correo).

## Cómo lo comprueba el segundo revisor
- «+ Acción» enseña «Avisar» (ya no «Avisar por correo») con su línea nueva; sus preguntas incluyen «¿Por dónde?» con las tres respuestas y su línea cada una.
- Una tarea que ya tenía la acción sale con «Por correo» y su botón «Avisar por correo», que funciona como antes.
- Con «Por Séneca», «Avisar por Séneca» abre la ventana de Séneca con la plantilla puesta y el texto relleno; con «Se elige en cada asunto», «Avisar ▾» ofrece las dos.
- En la ventana, «2. Copiar el texto» no apunta nada en el Registro.
- El tercer botón sale también al abrir la ventana desde «Enviar ▾» › «Séneca»; dice qué tarea marcará, o nada si no marca ninguna; cambia al cambiar de plantilla.
- Al pulsarlo: línea en el Registro con asunto, texto y destinatarios; tarea hecha con «Avisado por Séneca · fecha · quién»; ventana cerrada.
- Una tarea «Por correo» se marca con un mensaje de Séneca confirmado con su plantilla, y una «Por Séneca» con un correo enviado con su plantilla.
- Desmarcar a mano funciona y no se vuelve a marcar sola.
- La lista de usuarios enseña el de los tutores legales cuando lo hay.
- Grupo: «A quién se avisa» con las que faltan, todas marcadas; «Ya lo he enviado en Séneca a estas N» suma las marcadas a la cuenta, también las sin correo; con una plantilla con datos de persona sale el aviso ámbar.
- Grupo: desmarcar la tarea pregunta «¿Quitar también a las N personas avisadas?»; con «Sí» vuelven a «Faltan»; con «No» la tarea queda desmarcada y no se vuelve a marcar sola.
- Un asunto sin esta acción, y el correo de siempre, como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- La primera vez que haya que avisar a una familia sin correo, poner a esa tarea «Avisar» con «Por Séneca», mandar el mensaje en Séneca y pulsar «3. Ya lo he enviado en Séneca» (solo en el instituto, con Séneca abierto).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 15-dic-2026: hecho en la rama `fila-971`. Revisor (agente aparte, servidor local): APROBADA a la primera, todos los puntos BIEN y consola sin errores.
- Una diferencia con lo acordado: en un asunto con hitos, tras pulsar el tercer botón la ventana **no se cierra sola** si el rastro ofrece «Dejar el asunto esperando a…» (hay que elegir o cerrar); en los demás asuntos se cierra.
- Observaciones del revisor sin consecuencia: en la demostración «Avisar por correo» de la tarea de Jefatura propone como destinatario a una persona sin relación con el asunto (datos de demostración y «Va a: Tutor/a del grupo»); los tipos de demostración «AVISO POR SENECA…» no salen en la lista de tipos de Ajustes (son de prueba).
- No he podido ver: el Séneca real (solo en el instituto), como pide «Qué mirar al terminar».
