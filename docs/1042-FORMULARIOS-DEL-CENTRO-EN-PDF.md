# 1042 — Formularios del centro en PDF, tal cual

**Título llano:** Tener a mano los formularios del centro en PDF para imprimirlos o enviarlos
**Para qué:** usar desde ya, en los asuntos de su tipo, los formularios que el centro tiene en PDF (muchos escaneados), mientras se van convirtiendo en plantillas de Word.

## Lo que escribió Francisco
> ¿Cómo puedo hacer en nuestra app para que un formulario del centro esté diponible para enviarlo o para imprimirlo cuando cree un asunto del tipo al que yo asocie ese formulario?

> Tu propuesta es válida, pero mientras configuramos esos formularios del centro como plantillas en word, yo quiero poder disponer de los pdf que ya tenemos (muchos escaneados), para poder imprimir o enviar por correo. ¿Qué haría falta o cómo me sugieres hacerlo?

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)

**Las plantillas**
- Una plantilla de documento puede ser un Word o un PDF. El PDF se entrega tal cual: sin campos, sin membrete, sin preguntar datos. Vale también el escaneado.
- Herramientas → Plantillas: la pestaña «Word» pasa a llamarse «Documentos». Una plantilla en PDF lleva la marca «PDF» junto al nombre.
- «+ Nueva plantilla» (también desde el tipo, la guía y el asunto): «Traer un fichero del ordenador…» admite Word o PDF. Con un PDF elegido se esconden «Quien firma», «Visto bueno» y «Con el logo del centro». Siguen siendo obligatorios tipo de asunto, nombre y tipo de documento.
- En la lista, una plantilla en PDF tiene «Ver», «Cambiar» y, en «⋮», «Descargar el PDF», «Sustituir el fichero…», «Dejar fuera de uso…» y «Borrar». No tiene «Retocar».
- «Sustituir el fichero…» cambia un PDF por un Word, un Word por un PDF o uno por otro de su clase. La plantilla es la misma: conserva nombre, tipo y las tareas de guía que la usan.
- Botón «Traer varios PDF…» junto a «+ Nueva plantilla»: se eligen varios a la vez y sale una tabla con una línea por fichero: fichero, tipo de asunto (se busca escribiendo), nombre (propuesto con el del fichero) y tipo de documento (se busca escribiendo). «Guardar» da de alta las líneas completas; las incompletas se quedan en la tabla diciendo qué falta. Una línea se puede quitar.

**En el asunto**
- Sale en «Generar documento ▾» (y en «Otra plantilla…») con la marca «PDF». Al elegirla no se guarda nada: se abre el PDF en grande con «Imprimir», «Enviar por correo» y «Cerrar».
- **«Imprimir»** abre la ventana de imprimir del navegador y deja una línea en el registro del asunto: «Impreso el formulario «<nombre>»». No guarda copia ni gasta número de documento (Francisco, 21-dic-2026: «1», solo una anotación). La línea se apunta al pulsar: la aplicación no puede saber si después se canceló la impresión. Pulsarlo varias veces sin cerrar deja una sola línea.
- **«Enviar por correo»** abre el cuadro de Correo de siempre con el PDF ya marcado. Al salir el correo, queda en el asunto una copia con su número, su nombre normal y su tipo de documento. Si se cierra sin enviar, no queda nada.
- Desde una tarea de generar con una plantilla en PDF se abre la misma ventana. La tarea se marca hecha al imprimir o al salir el correo.

## Pantalla de prueba
- No se pidió.

## Qué NO se hace en esta tarea
- Rellenar datos en un PDF, ni crear casillas en él.
- Mandarlo por Séneca desde esa ventana: los adjuntos de Séneca se ponen a mano, como hoy.
- Generarlo para cada persona de un grupo o para cada relacionado: ahí las plantillas en PDF no se ofrecen.
- Cambiar «Impresos» (modelos de la Junta). Sigue la regla del 29-nov-2026: un documento del centro es una plantilla, no un impreso.

## Notas técnicas de Claude
- Leído en `main` el 21-dic-2026 (8f321b7).
- La clase se saca de la extensión de `fichero` en `plantillas.json`, sin clave nueva: una sola función `Plantillas.esPdf(p)`. Los PDF, en `_GESTOR/PLANTILLAS`, como los .docx.
- `js/plantillas-fichero.js`: `ficheroLibre`, `baseDe`, `elegirWord`, `comprobarWord`, `traerWord` y `sustituir` dan por hecho .docx. Un PDF se comprueba por su cabecera `%PDF-`. Avisar al traer uno de más de 20 MB: no se podrá enviar por correo (`CorreoAdjuntos.MAXIMO_BYTES`).
- `ficherosDeWordDisponibles` (`js/plantillas-documento-ajustes.js`) lista también los .pdf. Al guardar un PDF no se borran `firmante`, `vistoBueno` ni `conLogoCentro` que ya hubiera: volverán a valer con el Word.
- La bifurcación va al principio de `generarDocumento` (`js/plantillas-documento.js`), por donde pasan la cabecera, las tareas (`ayudas-tarea-asunto.js`, `tarea-papel-pintar.js`, `hito-mesa-recetas.js`), `hitos-generar.js` y `hacer-este-hito.js`. Con PDF devuelve `undefined` (no hay `numero`): comprobar que cada llamador lo admite. Pieza nueva `js/plantilla-pdf.js` (ventana, imprimir, enviar), apuntada en su `js/cargar-piezas-N.js`.
- Quien abre el Word de una plantilla tiene que saltarse los PDF: `datos-de-plantilla.js` (y `datos-del-tipo-leer.js`, `campos-de-este-tipo.js`, `campos-lista-datos.js`), `campos-cambiar-textos.js`, `relacion-grupo.js`, `plantilla-retocar*.js`, `plantilla-sitio-membrete.js`, `cambiar-dato.js`, `generar-para-relacionados.js`, la generación en grupo y `plantillas-descargar.js` (texto propio).
- Imprimir: el PDF en un `iframe` y `contentWindow.print()`, no `window.print()` (el visor de Word). Mirarlo en Chrome y en Edge: Diego usa Edge. No lo he probado; si el visor de PDF no lo permite, dejar los botones propios del visor del navegador y decirlo en la nota.
- Línea del registro con `Notas.anadirAuto`; si viene de un hito, `Hitos.anadirNota`, nunca las dos.
- Enviar: `CorreoAdjuntos.pintarBloque` y `confirmarEnvio` (`js/correo-cuadro.js`) solo leen ficheros de `a.handle`. Hace falta un adjunto «aún sin guardar»: sale marcado en la lista, cuenta en `totalBytesDe`, y al confirmar se reserva su número una sola vez, se manda con su nombre definitivo y, solo tras `respuesta.ok`, se escribe en la carpeta y se anota con `DocumentosDatos.anotar` (`plantilla: p.id`). Un reintento usa el mismo número. Con `sinSaber` (no se sabe si salió) también se guarda. Si salió y la copia falla, `U.accesorio`. `CorreoEnviadoPdf.alEnviar` y el rastro reciben ese mismo nombre.
- Tarea de generar: con el correo la marca el documento del tipo; al imprimir no hay documento, así que `Hitos.marcarGuion(..., { hecho: true })`. Ver que `TareaPapel.sincronizar` no la desmarque después.
- Con `SoloConsulta` o un directivo: «Ver» sí; imprimir sin apuntar nada; enviar, no.
- `docs/VOCABULARIO.md`: «formulario» vale para la línea del registro de una plantilla en PDF. Textos que dicen «plantilla de Word»: repasarlos donde ya valga también un PDF.
- Demostración: dos plantillas en PDF inventadas, una escaneada, y sus casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Alta de un PDF y de varios a la vez, con una línea incompleta.
- «Generar documento ▾» → PDF → «Imprimir»: una línea en el registro, ningún fichero nuevo y el contador de documentos igual.
- «Enviar por correo» y cerrar sin enviar: nada en la carpeta. Enviar: una sola copia, con el nombre que salió adjunto. Envío que falla y se repite: una sola copia y un solo número.
- Tarea de generar con PDF: se marca al imprimir y sigue marcada al volver a abrir el asunto.
- Sustituir el PDF por un Word: la guía sigue encontrando la plantilla y genera el Word.
- Pantallas de campos, «Datos del asunto» del tipo y asuntos de grupo con una plantilla en PDF: sin errores.

## Qué mirar al terminar
- Claude, en la demostración: todo lo anterior, salvo la impresión en papel y el envío real.
- Francisco, en el instituto: imprimir en papel un formulario escaneado y ver que sale entero.

## Revisión y respuestas durante el trabajo
- Revisor, 1.ª y 2.ª vuelta (Claude Code): RECHAZADA. 1.ª: textos que decían solo «Word» (arreglado). 2.ª: la tabla de «Traer varios PDF…» quedaba cortada por la derecha.
- 21-dic-2026, Claude: resuelto el atasco. El cuadro usa `cuadro-ancho`, la tabla reparte sus columnas y lo que falta sale debajo del nombre del fichero (en una pantalla estrecha, cada fichero en vertical). Se mantiene la tabla que aprobó Francisco, no tarjetas. `pruebas/formularios-pdf.mjs` mide que nada se salga a 1920, 1400, 1000 y 700 px.
- El recuento viejo del bloque «Plantillas» solo sale al entrar en Herramientas mientras la demostración se está cargando (comprobado): no es un fallo de la app. La marca «PDF» al elegir la plantilla de una tarea no está en lo acordado: no se añade.
- Revisor, 3.ª vuelta (agente nuevo, solo la pantalla): APROBADA.
  - 1. Alta de uno y de varios, con línea incompleta: coincide.
  - 2. Imprimir: coincide (tres pulsaciones, una línea, ningún fichero, contador igual; la ventana del navegador en sí no se ve en las pruebas).
  - 3. Cerrar sin enviar y enviar: coincide (envío simulado). Envío que falla y se repite: no lo he podido ver, la demostración no lo deja simular; lo cubre `pruebas/formularios-pdf.mjs`.
  - 4. Tarea de generar: coincide. 5. Sustituir por un Word: coincide. 6. Campos, datos del tipo y grupo: coincide.
  - 7. Impresión en papel de un escaneado: no lo he podido ver.
  - Consola, pantallas principales y crear, abrir y archivar un asunto: bien.
