# 1037 — Crear los asuntos del aula de convivencia desde el correo

**Título llano:** Crear los asuntos desde el propio correo de Jefatura
**Para qué:** no copiar ni pegar nada, saber que ese correo ya está atendido y que el expediente de un alumno no lleve los nombres de los demás.
**Partes (tema 1030):** 1) Reconocer a los alumnos del aula de convivencia aunque cambie la redacción (fila 1036) · 2) Crear los asuntos desde el propio correo de Jefatura (fila 1037)

## Lo que escribió Francisco

El texto de la idea 1026 y el correo de ejemplo están en `docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md`.

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)

- En «Ha llegado», la tarjeta de un correo que habla del aula de convivencia y en el que se reconoce a algún alumno lleva el botón **«Crear los asuntos del aula (3)»**, con el número de alumnos, en lugar de «Crear el asunto». Lo demás de la tarjeta sigue igual.
- El botón abre la pantalla de la fila 1036, con el correo a la izquierda («El correo») y las filas a la derecha. El año sale de la fecha del correo.
- **Después de crear**, en cada asunto queda anotado en su Registro: «Lo comunicó <remitente> el <fecha>», **solo la frase de ese alumno** y «Abrir en Gmail».
- **El PDF del correo no se copia en la carpeta de ningún alumno**, porque nombra a los demás (Francisco eligió esta opción frente a copiarlo entero).
- **La aplicación recuerda que ese correo se repartió entre varios asuntos.** No pertenece a ninguno en particular.
- Si se han creado todos, el correo sale de «Ha llegado» y queda leído en Gmail, en recibidos. Si queda alguna fila sin crear, la tarjeta sigue, con «Ya creados 2 asuntos por Francisco»; se termina con el mismo botón o se quita con «Descartar».
- **Si el mismo correo le llega al compañero**, su tarjeta dice «Ya creados 3 asuntos por Francisco», con «Quitar de mi bandeja».
- **Si Jefatura responde en ese correo**, la tarjeta de la respuesta no propone el asunto de ningún alumno por ser el mismo hilo: dice de qué asuntos se creó y la persona elige con «Guardar en un asunto». Si la respuesta nombra a alumnos, lleva también el botón del aula, y las correcciones salen como dice la fila 1036.
- Nada se crea ni se guarda sin pulsar.

## Casos (paso 2 del diseño)

El mismo correo en los dos buzones · se crean dos de tres · una respuesta con un cambio de fechas · una respuesta que solo dice «gracias» · un correo del aula con un documento adjunto.

## Pantalla de prueba

- No se pidió (Francisco, 21-dic-2026: «1»). Boceto aprobado de la tarjeta:

```
ALUMNADO PARA EL AULA DE CONVIVENCIA
Jefatura de Estudios · 18 de diciembre
[Crear los asuntos del aula (3)]  [Guardar en un asunto]  [Leer el correo]  [⋮]
```

## Qué NO se hace en esta tarea

- Leer los adjuntos del correo.
- Repartir otros correos entre varios asuntos: solo los del aula de convivencia.
- Cambiar el script de Gmail: no hace falta pegar nada.

## Notas técnicas de Claude

- Necesita la fila 1036: la lectura y la pantalla ya están, con su entrada reutilizable. Aquí no se programa otra lectura.
- **Texto:** la ficha del correo trae `texto` (último mensaje, hasta 6.000 letras, con la cita incluida) y `fechaUltimo` (la del último mensaje; `fecha` es la del primero). Leer solo lo nuevo, con el mismo corte que `soloLoNuevo` de `apps-script/gestor-correos.gs`, sin perder el texto de un reenvío. Si `texto` llega al tope, aviso ámbar «El correo es muy largo y puede faltar texto: míralo en Gmail».
- **Velocidad:** la bandeja se repinta entera y se mira cada 90 segundos. Primero filtrar por «aula de convivencia» en el asunto o el texto (y que el centro tenga el tipo); solo entonces buscar alumnos, con el índice hecho una vez y el resultado recordado por correo. Lo que tarde se pinta después, como la propuesta.
- **Correo repartido:** `apuntarHuella` (`js/bandeja-huella.js`) quita el hilo a los demás asuntos, así que no sirve. Un registro propio en `_GESTOR` (por `ColaGuardado`): id del hilo, matrículas, mensajes vistos, asuntos creados por su número, quién y cuándo. Se consulta antes que la huella, por hilo y por matrículas. `escribirSeguidos` incluye estos hilos. Si un asunto se renombra o se cierra, el registro lo sigue encontrando por su número.
- **Una respuesta guardada en un asunto:** se copia solo el mensaje nuevo, nunca el hilo entero, y no se llama a `apuntarHuella` (el hilo sigue siendo repartido).
- **Gmail** (`js/correo-gmail.js`): al crear, `leido`. Se archiva cuando esté cerrado el último de sus asuntos, y vuelve a recibidos si se reabre uno. «Descartar», como hoy.
- **Adjuntos:** si el correo trae alguno, la tarjeta sigue hasta que se guarde o se descarte (hoy `borrarDeLaBandeja` los borraría); la tarjeta dice «Queda 1 documento por guardar».
- La anotación, con `Notas.anadirAuto` y su enlace a Gmail; que el buscador y la propuesta de asunto no saquen de ella a otras personas. Principal (crear) y accesorio (anotar, Gmail, quitar la tarjeta) por separado: rojo y ámbar.
- `js/bandeja-pantalla.js` tiene 391 líneas y `js/bandeja-guardar.js` 431: lo nuevo va en ficheros propios. Respeta `SoloConsulta.activo()`.
- Demostración (`?demo=1&auto=1&aula=1`): el correo de ejemplo con alumnos inventados, su respuesta con un cambio de fecha, uno ya repartido por el compañero y uno con adjunto. `docs/CASOS-DE-PRUEBA.md`, `js/novedades.js`, `docs/contexto/CORREO-Y-SENECA.md` y `docs/CONTEXTO-CORTO.md` al día.

## Cómo lo comprueba el segundo revisor

- La tarjeta del correo de ejemplo lleva «Crear los asuntos del aula (3)»; un correo que no habla del aula, «Crear el asunto», como siempre.
- Al crear los tres: tres asuntos con sus datos y tareas; en cada Registro, el remitente, la fecha, solo su frase y «Abrir en Gmail»; **en ninguna carpeta hay un PDF del correo ni aparece el nombre de otro de los alumnos**.
- La tarjeta desaparece y se pide a Gmail «leído», no «archivar».
- Creando dos de tres, la tarjeta sigue con «Ya creados 2 asuntos por …»; al volver a entrar, esos dos salen en gris.
- El mismo correo en el buzón del compañero (otro identificador de hilo, misma matrícula) dice «Ya creados 3 asuntos por …».
- Una respuesta con el día cambiado: no propone el asunto de un alumno por el hilo; con el botón, la fila sale en amarillo con «Cambiar sus fechas».
- Una respuesta que solo dice «Gracias», con la cita debajo, no ofrece crear asuntos.
- Una respuesta guardada en un asunto no copia el hilo entero.
- Al cerrar uno de los tres asuntos no se archiva el correo en Gmail; al cerrar el último, sí.
- Un correo con adjunto no pierde el adjunto.
- Un correo normal guardado en su asunto se sigue comportando igual (PDF, huella, Gmail).
- Qué hace la app que este texto no pide.

## Qué mirar al terminar

- El próximo correo de Jefatura en «Ha llegado»: ver el botón, comprobar las filas y crear los asuntos.
- Abrir uno de los asuntos y ver en su Registro solo la frase de ese alumno.

## Revisión y respuestas durante el trabajo

- (21-dic-2026, Claude Code) Hecho: `js/bandeja-aula.js` y `js/bandeja-aula-registro.js` (+ ganchos en `bandeja-pantalla.js`, `bandeja-guardar.js`, `bandeja-huella.js`, `asuntos-archivar.js`), demo en `js/demo/datos-aula-correos.js` (`&aula=1&aviso=1&latido=hoy`), prueba `pruebas/bandeja-aula.mjs`. Revisor: APROBADA (11 puntos BIEN).
- No he podido ver: lo de Gmail (leído / archivar al cerrar el último / volver a recibidos al reabrir) solo está comprobado con la prueba automática (Gmail no se ve en la copia de pruebas); la respuesta «Gracias» y guardar una respuesta en un asunto, también solo por la prueba. Van a `docs/COMPROBAR-A-MANO.md`.
- Dudas: durante unos 3 segundos tras abrir, un correo ya repartido por un compañero se ve como tarjeta normal hasta que se lee el registro de `_GESTOR`. `docs/CONTEXTO-CORTO.md` no se ha tocado (sin sitio: 154 líneas / 19.984 bytes).
