# 1048 — El envío de absentismo: un PDF y un correo

**Título llano:** Enviar juntos el oficio, el informe y los protocolos
**Para qué:** que lo que se firma y se registra sea un solo PDF y que el correo salga con todo, sin juntar nada a mano.
**Partes (tema 919):** 1) Añadir al asunto los alumnos del informe de absentismo (fila 1046) · 2) Guardar cada protocolo de absentismo con su alumno (fila 1047) · 3) Enviar juntos el oficio, el informe y los protocolos (fila 1048)

## Lo que escribió Francisco

Los dos textos están en `docs/1046-LEER-EL-INFORME-DE-ABSENTISMO.md`.

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)

- Al pulsar «Guardar PDF» en el oficio de absentismo, el PDF lleva el oficio, el listado de contacto y, detrás, **el informe de Séneca**. Se firma y se registra una sola vez. El aviso verde dice que se ha unido.
- Si no hay informe guardado, avisa **antes de generar** («Todavía no has guardado el informe de Jefatura: el PDF saldrá solo con el oficio y el listado.») y se puede seguir.
- Si el informe no se puede unir (protegido, no es PDF o lleva firma electrónica), el PDF se guarda sin él y sale un aviso ámbar con el motivo.
- Si hay protocolos, el oficio dice cuántos: «Se adjunta 1 protocolo de absentismo.» o «Se adjuntan N protocolos de absentismo.». Sin protocolos, esa línea no sale.
- Si después de generar el oficio cambia el número de protocolos o se guarda otro informe, la tarea del oficio lo dice en ámbar («El oficio dice 2 protocolos y ahora hay 3. Genéralo de nuevo.»). Si ya está firmado o registrado, lo dice también, porque habría que repetirlo. No impide enviar.
- «Enviar correo» de esa tarea abre el correo con el PDF registrado **y todos los protocolos** ya marcados. Se puede quitar cualquiera. «Enviar» lo pulsa la persona.
- Al salir el correo, el oficio y los protocolos enviados quedan apuntados como enviados.

## Pantalla de prueba

- No se pidió: aprobado el 22-dic-2026 («1»).

## Qué NO se hace en esta tarea

- Poner en el oficio los nombres de los alumnos con protocolo: solo cuántos.
- Unir los protocolos al PDF del oficio.
- Unir documentos en otros tipos de asunto.

## Notas técnicas de Claude

- **Unir:** en `guardarPdf` de `js/word-visor.js`, entre `hacerPdf()` y la escritura, un punto previsto (`WordVisor.antesDeGuardarPdf`, lista de funciones `(actual, blob) → blob`), no una envoltura. Solo si el Word abierto se generó con la plantilla del oficio de absentismo (`ficha.documentos[…].plantilla`). Pasar también por él `guardarPdfAhora`. Unir con `PdfHerramientas.unir`; comprobado con el informe real y la pdf-lib de la app: 5 páginas, el giro de 90° y el texto se conservan.
- El informe que se une es el INFORME ABSENTISMO más reciente por fecha del documento y, a igualdad, por número.
- `HuecoSelloSolo` mira después el PDF ya unido: el informe lleva el escudo de la Junta arriba a la izquierda, donde cae el sello de salida, así que en esas páginas hará el hueco solo. Comprobar que lo hace bien en una página girada junto a otras sin girar.
- En la ficha del documento del oficio se guarda lo que lleva: `absentismo: { informe: <número>, protocolos: N }`. De ahí sale el aviso de que ya no cuadra; comparar con `AbsentismoProtocolos.de(a)`. Cambiar el informe después solo avisa si el PDF ya se guardó.
- **La frase:** hueco nuevo `{{PROTOCOLOS ABSENTISMO}}`, calculado en `Plantillas.valoresDeAsunto` junto a `AbsentismoMeses.poner`; párrafo propio en `plantillas/oficio-remision-absentismo.md`. Vacío no cuenta como dato que falta, y su párrafo desaparece (`Docx`, fila 83).
- **La plantilla ya está cargada en el centro:** ponerla al día con el mecanismo de huellas de `PaqueteDeTipo` (fila 809), con la huella del `.docx` de hoy, `alLado` para quien la haya cambiado, y el paquete `alumnado-absentista-2` con `version` 3. Si la cambiaron a mano, no se toca.
- **Correo:** en `PapelEnviado.abrirCorreo`, añadir a `extra.adjuntosMarcados` los ficheros de `AbsentismoProtocolos.de(a)` cuando el documento es el oficio de absentismo. Cubrir también la tarea con acción «enviar» (`js/ayudas-tarea-asunto.js`). `PapelEnviado.alEnviar` ya apunta cada adjunto con número.
- Prueba `pruebas/absentismo-envio.mjs`. Línea en `js/novedades.js`. Reglas y contexto al día.

## Cómo lo comprueba el segundo revisor

- «Guardar PDF» da un PDF con el oficio, el listado y las páginas del informe, en ese orden, y el informe se lee derecho.
- Sin informe guardado avisa antes y deja seguir; con uno que no se puede unir, guarda sin él y dice por qué.
- El oficio dice bien 0 (sin línea), 1 y 2 protocolos.
- Añadir un protocolo después de generar hace salir el aviso; al generar de nuevo, desaparece.
- «Enviar correo» abre con el oficio y los protocolos marcados, y el peso total cuenta todos.
- «Guardar PDF» en otro documento cualquiera sigue dando lo de siempre.
- Poner a la firma el PDF unido no estropea ninguna página.

## Qué mirar al terminar

- (Claude, en la dirección de prueba) hacer el recorrido entero con datos inventados: informe, dos protocolos, oficio y correo sin enviar.

## Revisión y respuestas durante el trabajo

- (22-dic-2026) Revisor: APROBADA a la primera.
- «Guardar PDF» da el oficio, el listado y el informe, y el informe se lee derecho: coincide.
- Sin informe avisa antes; con uno que no se puede unir, guarda sin él y dice por qué: coincide.
- El oficio dice bien 0, 1 y 2 protocolos: coincide.
- El aviso al cambiar los protocolos aparece y desaparece al generar de nuevo: coincide.
- «Enviar correo» marca el oficio y los protocolos y el tope de 20 MB cuenta todos: coincide. El PDF registrado y sellado de verdad: no lo he podido ver.
- «Guardar PDF» en otro documento sigue igual: coincide.
- Poner a la firma no estropea ninguna página: coincide. La firma en sí: no lo he podido ver.
