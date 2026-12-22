# 1047 — Guardar cada protocolo de absentismo con su alumno

**Título llano:** Guardar cada protocolo de absentismo con su alumno
**Para qué:** saber de quién es cada protocolo escaneado y cuáles van en el envío del mes.
**Partes (tema 919):** 1) Añadir al asunto los alumnos del informe de absentismo (fila 1046) · 2) Guardar cada protocolo de absentismo con su alumno (fila 1047) · 3) Enviar juntos el oficio, el informe y los protocolos (fila 1048)

## Lo que escribió Francisco

Los dos textos están en `docs/1046-LEER-EL-INFORME-DE-ABSENTISMO.md`.

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)

- Los protocolos se guardan **en el asunto mensual**; no se abre un asunto por protocolo (Francisco eligió «1»).
- Hay un tipo de documento **PROTOCOLO ABSENTISMO**. Al guardar uno, el cuadro del nombre pregunta **«Alumno o alumna»**, que es obligatorio.
- Ese alumno queda añadido al asunto, aunque no venga en el informe, y por tanto **sale en el listado de contacto**.
- La tarea «Revisar y escanear los protocolos» enseña debajo la lista de los guardados (alumno, unidad y documento, que se abre al pulsarlo) y el botón **«+ Añadir un protocolo»**. La tarea se marca a mano: puede haber meses sin protocolos.
- **Peso:** si el oficio, el informe y los protocolos pasan entre todos de 20 MB, lo dice ahí mismo, en ámbar, al guardar («Gmail no admite más de 20 MB por correo»), con **«Reducir el tamaño»**. Si ni así baja, lo dice.
- Los protocolos no se firman ni se registran.

## Pantalla de prueba

- No se pidió: aprobado el 22-dic-2026 («1»).

## Qué NO se hace en esta tarea

- Asuntos propios por protocolo, ni seguimiento de su trámite.
- Leer de quién es un protocolo escaneado.
- Quitar del asunto al alumno si se borra su protocolo: se quita a mano, como cualquier relacionado.

## Notas técnicas de Claude

- El dato del alumno ya existe como clase «Persona de las listas» de los campos de un tipo de documento (`js/documentos-campos.js`, fila 435): `DocCampos.relacionar` lo añade a los relacionados y la línea de datos lo enseña. No programar otro selector. Aquí no vale lo escrito a mano: si no se eligió de la lista, no se guarda y se dice por qué.
- `PaqueteDeTipo` no sabe poner campos a un tipo de documento: añadir a `tiposDocumento[]` una clave `campos` (solo si el tipo no tiene ya; escribe en `campos.json` › `porTipoDocumento` por el camino de `js/campos-guardar.js`), y documentarla en `docs/contexto/PAQUETES-DE-TIPO.md`. El paquete, `alumnado-absentista-2.json` con `version` 2: PROTOCOLO ABSENTISMO (`recorrido: { entra: true, registro: false }`), y el «Cómo se hace» de la tarea.
- La lista de protocolos se saca de `ficha.documentos` (tipo PROTOCOLO ABSENTISMO y con fichero en la carpeta); no se guarda aparte. Pieza `js/absentismo-protocolos.js` con `AbsentismoProtocolos.de(a)`: la usa la fila 1048.
- «+ Añadir un protocolo»: `Documentos.abrir(a, { irDirectoAAnadir: true, tipoDocumento: 'PROTOCOLO ABSENTISMO' })`.
- Peso con `CorreoAdjuntos.MAXIMO_BYTES`; reducir con `PdfComprimir` sobre los protocolos, guardando el original en versiones previas; nunca un PDF con firma electrónica. No cuenta dos veces el informe si ya va dentro del PDF del oficio.
- Demostración: dos protocolos inventados, uno de un alumno que no está en el informe. Prueba `pruebas/absentismo-protocolos.mjs`. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- Sin elegir alumno no se guarda; con un nombre escrito que no es de la lista, tampoco.
- Al guardarlo aparece bajo la tarea con su alumno y su unidad, y el alumno está en el asunto.
- El oficio generado después lleva a ese alumno en el listado.
- Con ficheros que pasan de 20 MB sale el aviso y «Reducir el tamaño» funciona, o dice que no baja.
- Un protocolo borrado desaparece de la lista de la tarea.
- En otro tipo de asunto no sale nada de esto.

## Qué mirar al terminar

- (Claude, en la dirección de prueba) guardar dos protocolos y ver la lista bajo la tarea.

## Revisión y respuestas durante el trabajo

- (22-dic-2026) Revisor: APROBADA a la primera.
- Sin alumno, o con un nombre escrito que no es de la lista, no se guarda: coincide.
- Aparece bajo la tarea con su alumno y su unidad, y el alumno está en el asunto: coincide (el bloque de relacionados, si está desplegado, no se repinta: fila 1050).
- El oficio generado después lo lleva en el listado: coincide.
- Aviso de 20 MB y «Reducir el tamaño»: coincide. El caso «ni así baja»: no lo he podido ver.
- Un protocolo borrado desaparece de la lista: coincide.
- En otro tipo de asunto no sale nada: coincide.
