# 1033 — El listado para el pago de la AITE

**Título llano:** Preparar el listado para pagar la ayuda de transporte
**Para qué:** que Secretaría reciba un solo PDF con todos los beneficiarios, su cuenta y su importe, sin copiar nada a mano y sin que nadie se pague dos veces por descuido.
**Partes (tema 1029):** 1) Comprobar que una cuenta bancaria está bien copiada al escribirla (fila 1032) · 2) Preparar el listado para pagar la ayuda de transporte (fila 1033) · 3) Apuntar la transferencia una sola vez para todos (fila 1034)

## Lo que escribió Francisco
Idea 1025: «Sería bueno que desde alguno de los tipos de asunto AITE se pudiera preparar el listado con toda la información de los beneficiarios (incluyendo el número de cuenta) para que Secretaria pueda hacer el pago.»
Durante el diseño (21-dic-2026): «Cuando reclamamos el número de cuenta y nos lo dan, no sabemos quienes son los titulares de las mismas, ni lo vamos a saber. Para nosotros "Quien cobra" en verdad es el beneficiario de la beca, que es el alumno.» · «ocurre si alguién decide quitar el dato de la cuenta bancaria como dato del asunto?»

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)

**El asunto colectivo.**
- «AITE - JUSTIFICACIÓN» vuelve a llamarse **«AITE - PAGO Y JUSTIFICACIÓN»**: un asunto por curso, que se abre al empezar los pagos. Pide «Curso Abono AITE» al crearlo.
- Su lista de tareas queda con dos rótulos. «Pago»: «Preparar el listado para el pago», «Enviar el listado a Secretaría» y (fila 1034) «Apuntar la transferencia». «Justificación»: las cuatro tareas que ya tiene, sin tocarlas.
- Cada alumno sigue teniendo su asunto «AITE - PAGO AL BENEFICIARIO», donde se gestiona lo suyo (correos, recibí, registro).

**La tabla** (botón «Preparar el listado» de la primera tarea, a pantalla ancha).
- Una fila por alumno con asunto «AITE - PAGO AL BENEFICIARIO» abierto y el mismo «Curso Abono AITE», por apellidos: casilla, beneficiario con su unidad, DNI, cuenta, kilómetros, importe y situación.
- **El beneficiario es siempre el alumno.** No se pregunta ni se nombra al titular de la cuenta. El DNI es el del alumno y no se escribe aquí; si no consta, dice «No consta» y no impide nada.
- La cuenta y el importe se pueden escribir en la tabla y se guardan al momento en el asunto del alumno: es el mismo dato visto desde los dos sitios.
- Situación: «Completo», «Falta la cuenta», «Falta el importe», «Falta la cuenta y el importe», los avisos de cuenta mal copiada (fila 1032), «Ya está en el listado del <fecha>».
- Solo se puede marcar a quien está completo y no está ya en un listado. Al abrir salen marcados todos los que se pueden marcar, y quien se completa en la tabla se marca solo. Se puede desmarcar.
- Un asunto de ese curso ya cerrado sin que conste su pago sale también, sin casilla, con «Su asunto está cerrado y no consta el pago», para que nadie se quede olvidado. Si un alumno tiene dos asuntos del mismo curso, los dos lo dicen: «Tiene dos asuntos de este curso» y no se marcan solos.
- Abajo: cuántos marcados y el total. Botón «Hacer el listado con N personas».
- Si hay asuntos «AITE - PAGO AL BENEFICIARIO» abiertos sin curso, una línea lo dice: «N asuntos no tienen curso y no salen aquí», con sus nombres.

**El listado.**
- Un PDF apaisado, con el membrete del centro: título, curso de la ayuda, fecha, número del asunto; tabla con nº, beneficiario, DNI, unidad, cuenta, kilómetros e importe; y el total con el número de transferencias.
- Se guarda **solo en el asunto colectivo**, nunca en la carpeta de un alumno (lleva cuentas de otras familias), y se enseña al hacerlo.
- En el asunto de cada alumno incluido se marca sola «Pasar la documentación recibida a Secretaría para que haga la transferencia», con «en el listado del <fecha>».
- Se pueden hacer varios listados: cada uno con los que falten.
- La tarea dice «N de M alumnos en un listado» y queda hecha al llegar a todos.

**Enviarlo.** «Enviar el listado a Secretaría» abre el correo con el PDF adjunto y se marca al salir. Si después se hace otro listado, vuelve a quedar pendiente con el nuevo: «Sin enviar: el listado del <fecha>».

**Anular un listado** (junto al documento, en la carpeta del asunto): pregunta antes; el PDF va a la papelera, sus alumnos vuelven a la tabla y se desmarca lo que se marcó en sus asuntos. Si ya se había enviado, lo dice en rojo: «Ya se envió a Secretaría: avísales de que no lo paguen». No se puede anular si alguno de sus alumnos tiene ya el pago apuntado (fila 1034). El PDF de un listado no se borra por otro camino: «Borrar» sobre ese documento abre esta misma pregunta.

**El asunto colectivo con algún listado** no se puede borrar ni unir a otro: la app lo dice («Tiene listados de pago»).

**Si la cuenta o el importe cambian** en el asunto de un alumno que ya está en un listado sin pagar: el PDF no cambia, y la tabla avisa en rojo: «La cuenta ha cambiado después del listado del <fecha>» (o «El importe ha cambiado…»; también si se ha borrado).

**Quitar uno de los datos que usa el listado** (curso, cuenta, importe, kilómetros y fecha de la transferencia): la app no deja, ni en los ajustes del tipo ni en la lista de campos del centro, y dice el motivo: «No se puede quitar: lo usa el listado para el pago». Cambiarle el nombre sí se puede y el listado sigue funcionando.

## Pantalla de prueba
- Aprobada el 21-dic-2026: `docs/pantallas/1029.html` · https://claude.ai/artifact/9yfn6C9uMz33TVas36h5w7. Dos cosas acordadas después no se ven en ella y mandan las de arriba: el aviso en rojo de la cuenta cambiada y no dejar quitar los datos. El recuadro de borde discontinuo es solo de la prueba.

## Qué NO se hace en esta tarea
- «Apuntar la transferencia»: fila 1034. Hasta entonces esa tarea no está en la lista.
- Los papeles de la justificación (anexo, recibí colectivo): salen de Séneca (Francisco, 21-dic-2026).
- El recibí y quién lo firma: siguen como hoy, en el asunto de cada alumno.
- Una acción general «hacer un listado» para otros trámites: no se ofrece en «+ Acción» de los demás tipos.

## Notas técnicas de Claude
- Necesita la fila 1032 (la clase `iban` y su función de validar).
- **Llegada al centro**, una sola vez y sola, con el patrón de `js/baja-matricula.js` (marca en `_GESTOR`, nunca en solo consulta): renombrar el tipo (el nombre actual queda de alias; «AITE - PAGO Y JUSTIFICACIÓN» ya es alias suyo: quitarlo de los alias), añadirle el dato «Curso Abono AITE» pidiéndolo al crear, y poner delante de su guía los rótulos y las tareas, sin tocar las cuatro que hay. Si el tipo no existe, no hacer nada. En `guias.json` hay guías viejas con los nombres antiguos («AITE - PAGO Y JUSTIFICACIÓN», «AITE - PAGO BENEFICIARIOS», «PAGO AYUDA TRANSPORTE»): **la buena es la que hoy usa «AITE - JUSTIFICACIÓN»**. Comprobado en el código: `TiposNombre.mover` se quedaría con la vieja y mandaría la buena a la papelera (`tipos-nombre.js` 86-100 cuenta pasos, y una lista de tareas es un solo paso), y `guardarPasos(viejo, [])` no la borra porque `conservarLista` la repone (`guias-enganche.js` ~288). Por eso: guardar aparte la buena, mandar la vieja a la papelera, escribir la buena con el nombre nuevo y borrar las claves viejas sin pasar por `conservarLista`. Prueba con una guía vieja de 1 paso y otra de 4, y otra que entra dos veces en la app y la guía sigue igual.
- Qué usa el listado se guarda por id en la ficha del tipo (`tipos.json`, p. ej. `listadoPago: { tipoBeneficiario, curso, cuenta, importe, km, fecha, tareaPasar }`), nunca por el nombre. Los campos de hoy: «Curso Abono AITE», «AITE - Cuenta bancaria», «AITE - Importe (€)», «AITE - Kms reconocidos», «AITE - Fecha Transferencia». Si un campo se une con otro (`campos-unir-*`), el id se cambia por el que se queda; si se renombra el tipo de los beneficiarios, `tipoBeneficiario` le sigue.
- La acción de la tarea: `ayuda: { tipo: 'listadoPago' }`, registrada en `js/ayudas-tarea.js` y ofrecida en «+ Acción» solo en un tipo con `listadoPago`. Conservarla en `GuiasGuion.limpiarAyuda`.
- **Lo hecho manda, no lo calculado.** Cada listado se guarda en la ficha del asunto colectivo (`listadosPago: [{ id, fecha, numeroDoc, doc, enviadoEl, filas: [{ asunto: 'A26-…', nombre, idEscolar, dni, unidad, cuenta, km, importe, pagadoEl, noPagado }] }]`), con una foto de cada fila: el PDF y las comparaciones salen de ella. **«Ya está en un listado» se decide siempre mirando `listadosPago` de todos los asuntos colectivos, abiertos y cerrados, por nº de identificación escolar y curso** (y por número de asunto si falta), nunca por una marca en la ficha del alumno: esa marca se perdería al unir asuntos (`unir-asuntos-unir.js` 57-63) o al volver de la papelera. En la ficha del alumno solo queda lo que se enseña en su tarea. Impedir borrar o unir un colectivo con `listadosPago`. `M` = asuntos abiertos del curso más los que estén en algún listado (su asunto puede haberse cerrado ya).
- **Dos personas a la vez** (Francisco y Diego): releer el disco no ve lo que el otro ordenador aún no ha sincronizado; al abrir la tabla y antes de enviar, buscar a alguien en dos listados vivos y decirlo en rojo. Además, justo antes de hacer el listado, releer las fichas de disco; si alguien marcado ya está en otro listado o ha cambiado su cuenta o importe, no se hace: se repinta la tabla y se dice.
- Orden al hacerlo: PDF, documento apuntado, ficha del colectivo y, al final, las marcas de los alumnos (accesorio: si falla una, ámbar con el nombre, y se reintenta al abrir la tabla). Todo por los caminos de guardado de siempre.
- La tarea del alumno «Pasar la documentación…» tiene en el asunto un id propio; el de la guía está en `origenGuia` (`asunto-sin-hitos-guia.js` ~44). Camino: `Hitos.hitosDe(nombre)` → `AsuntoSinHitos.hitoDe` → la tarea con ese `origenGuia` → `Hitos.marcarConDatos` → `PorLiquidar.alMarcarTarea`. Si el asunto no está, no lanza error: comprobar el resultado. La línea «en el listado del <fecha>» hay que pintarla: hoy la de `hechoCon` solo sale con ciertas acciones. Si la tarea no está o ya estaba hecha, no se toca ni se avisa. Al anular se desmarca solo la que marcó ese mismo listado, y solo a quien siga en él.
- Escribir en la tabla: `DatosDelAsunto.guardar`; un valor que no encaja se queda en su celda en rojo, sin guardar. Repintar solo la fila, sin perder el foco.
- PDF: `js/material-pedido-crear.js` (pdf-lib, `Membrete.montar`, `Numeros.reservar`, `DocumentosDatos.anotar`), A4 apaisado, con salto de página y cabecera repetida; ojo con los caracteres que Helvetica no sabe escribir. Tipo de documento nuevo «LISTADO DE PAGO», sin firma ni registro.
- Enviar: **no sirve la acción `enviar`** (pide «a quién» de una lista sin Secretaría, con dos documentos del mismo tipo pregunta cuál y luego se queda con el primero). Acción propia `enviarListado`, que abre la ventana de correo de siempre con el PDF del listado sin enviar y «Para» con el correo de quien ocupe el cargo de Secretaría; los cargos no guardan correo (`cargos.js` 39-47): buscarlo en el personal por su nombre y, si no hay, dejarlo vacío. «Enviado» se apunta en el listado (`enviadoEl`) cuando el correo sale de verdad.
- Anular: además de la papelera, quitar el documento de `ficha.documentos` (hoy la papelera no lo quita) y añadir «ANULADO» al nombre, por si alguien lo saca de la papelera.
- Unir o renombrar tipos de asunto conserva `listadoPago`.
- Asuntos reservados: en la tabla, tapados para quien no puede verlos, como en Inicio; en el PDF salen con su nombre, porque sin él no se puede pagar.
- No dejar quitar: tres sitios, `js/ajustes-tipo-datos.js` (la ✕), `CamposLista.sePuedeQuitar` (añadir el uso «Listado para el pago» en `usos`) y `CamposCatalogo.borrarPropio`. En los dos tipos, el de beneficiarios y el colectivo. Tampoco dejar que cambien de clase.
- El PDF y la tabla enseñan cuentas: nada de esto va a «Medidas», ni a «Soporte», ni a la consola.
- Ficheros nuevos por debajo de 400 líneas; repartir en datos (puro, con pruebas), pantalla, PDF y llegada al centro.
- Demostración: el tipo colectivo con un asunto del curso y los 12 casos de la pantalla de prueba, más uno con la cuenta cambiada después del listado, uno sin curso, uno cerrado sin pago y un alumno con dos asuntos del curso; casos en `docs/CASOS-DE-PRUEBA.md`. `docs/VOCABULARIO.md`, `js/novedades.js` y el hijo de `docs/contexto/` que toque.

## Cómo lo comprueba el segundo revisor
- El tipo se llama «AITE - PAGO Y JUSTIFICACIÓN», pide el curso al crear y su lista tiene los dos rótulos; las cuatro tareas de «Justificación» son las de antes.
- La tabla tiene las columnas de la pantalla de prueba, sin «Quién cobra»; salen solo los del curso y se dice cuántos no tienen curso.
- Escribir la cuenta en la tabla la deja en «Datos» del asunto del alumno, y al revés.
- Un asunto del curso cerrado sin pago sale con su aviso; un alumno con dos asuntos del curso, también.
- El asunto colectivo con listados no se puede borrar ni unir; borrar su PDF desde la carpeta abre «Anular».
- Quien no está completo no se puede marcar; al completarlo se marca solo. Un alumno sin DNI entra.
- El PDF lleva los marcados, sus datos y el total correcto; está en la carpeta del asunto colectivo y en ninguna de alumno.
- En el asunto de un alumno incluido, la tarea de pasar la documentación queda hecha y dice en qué listado.
- Al abrir otra vez la tabla, los incluidos salen «Ya está en el listado del…» y no se pueden marcar; se puede hacer otro listado con los demás.
- Enviar abre el correo con el PDF; al hacer otro listado la tarea vuelve a estar pendiente.
- Anular: pregunta, avisa si se envió, PDF a la papelera, alumnos de vuelta y su tarea desmarcada.
- Cambiar o borrar la cuenta de un incluido: aviso en rojo en la tabla y el PDF igual.
- Ninguno de los tres sitios deja quitar los datos que usa el listado y dicen el motivo; cambiar el nombre de «AITE - Cuenta bancaria» no rompe la tabla.
- Los tipos que no son de AITE no tienen nada nuevo en «+ Acción».
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Lo mira Claude en la app real: el nombre del tipo, su lista de tareas y que las cuatro de «Justificación» siguen.
- Francisco: abrir el asunto «AITE - PAGO Y JUSTIFICACIÓN» del curso que se está pagando y mirar en la tabla a los 12 alumnos.

## Revisión y respuestas durante el trabajo
- (21-dic-2026) Revisor, vuelta 1: RECHAZADA (un MAL: al hacer el listado salía «no he podido abrirlo», por un fallo mío al cerrar el cuadro; arreglado y con prueba). Vuelta 2, revisor nuevo: **APROBADA** (14 puntos, 13 BIEN, 1 no comprobado: «+ Acción» en un tipo que no es de AITE; lo cubre `pruebas/listado-pago.mjs` sección 7).
- No lo he podido ver (se queda en `docs/COMPROBAR-A-MANO.md`): el correo de «Enviar» con la dirección real de Secretaría (en la demo sale la del tercero); el PDF en el visor de un Chromium con visor de PDF; la llegada al centro con los datos reales (guías viejas); dos ordenadores a la vez; «unir asuntos» (no hay pantalla en la demo; el aviso lo cubre la prueba).
- Lo que hace la app y el texto no pide, y se deja: «Enviar» guarda también el correo en «Llegados por correo» (como todo correo); el tipo de documento «LISTADO DE PAGO» sale en la lista de tipos; con dos asuntos del mismo alumno, al hacer uno el otro también queda «Ya está en el listado» (lo manda el texto: se decide por nº escolar). El campo de cuenta de la tabla se corta unos dígitos a 1600 px de ancho y los km salen con punto: detalles para una fila de pulido.
- «Unir con otro campo…» sobre un dato del listado: el listado pasa a usar el que se queda (`ListadoPagoProtege.alUnirCampos`), no se bloquea.
