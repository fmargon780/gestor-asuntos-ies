# 895 — Quitar el «de Bachillerato» repetido de las plantillas de anulación

**Título llano:** Quitar el «de Bachillerato» repetido de las plantillas de anulación
**Para qué:** que los documentos de anulación de matrícula no digan «en 1º de Bachillerato de Bachillerato».
Parte del tema «Tanda de arreglos de diciembre» (888). Tarea pequeña.

## Lo que se vio (fila 877)

> Fallo (de la fila 808): las plantillas «Solicitud de anulación de matrícula», «Petición de motivos de la ausencia» y «Resolución de anulación de matrícula de oficio» escriben el curso seguido de «de Bachillerato», y el dato Curso ya dice «1º de Bachillerato»: la resolución sale «en 1º de Bachillerato de Bachillerato».

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)

- Donde la plantilla dice `{campo:Curso} de Bachillerato`, queda solo `{campo:Curso}`. Las frases que dicen «matrícula
  de Bachillerato» sin el curso delante se quedan como están.
- Se arregla en las plantillas de la app y también en las copias que el centro ya tenga cargadas, siempre que nadie
  las haya retocado. Una copia retocada no se toca, y la app no avisa de nada.
- Lo que verá quien use la app: el documento dice «en 1º de Bachillerato», una sola vez.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- No se revisan otras plantillas ni el dato Curso.

## Notas técnicas de Claude

- Cuatro sitios: `plantillas/peticion-motivos-ausencia.md` (línea 22), `plantillas/solicitud-anulacion-matricula.md`
  (línea 41) y `plantillas/resolucion-anulacion-oficio.md` (líneas 24 y 46). Si de esos `.md` sale un `.docx` de la
  biblioteca, rehacerlo como se hizo en la fila 808.
- Las copias del centro: la pasada de `js/anulacion-traslado.js` (fila 808, con `PaqueteDeTipo` de la fila 871) ya
  las habrá copiado. Una pasada más, una sola vez por centro, que cambie el Word del centro solo si es igual al que
  dejó la fila 808 (comparando el contenido; si no se puede saber, no se toca). Sin aviso en pantalla.
- Prueba: ampliar la de la fila 808 (generar la resolución de oficio de un alumno de 1º de Bachillerato de la copia
  de pruebas y mirar que el texto no lleva «Bachillerato de Bachillerato»), y el caso de una copia retocada que no se toca.
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- Claude, en el servidor local con la copia de pruebas: generar los tres documentos para un alumno de Bachillerato y
  leer que el curso sale una sola vez.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
