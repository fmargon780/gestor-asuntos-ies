# 972 — Esperar las firmas de un grupo

**Título llano:** Que la firma de un asunto de grupo espere a todos los documentos y cuente los que vuelven firmados
**Para qué:** que en un asunto de grupo la tarea «Poner a la firma» se haga una sola vez para todos, diga cuántos documentos han vuelto firmados y quede hecha al volver todos, sin marcarse con el primero.
**Partes (tema 969, «Avisar por Séneca y esperar las firmas de un grupo»):** 1) Avisar por Séneca desde una tarea (fila 971) · 2) Esperar las firmas de un grupo (fila 972)

## Lo que escribió Francisco
Tema 969 (reflexión del 15-dic-2026): «… y que en un asunto de grupo la tarea de poner a la firma diga cuántos documentos han vuelto firmados y quede hecha al volver todos.»
Idea 968: «Poner a la firma en un asunto de grupo: una sola vez para el grupo, con "llegados N de M" hasta que vuelvan firmados todos los documentos (de la fila 966).» Estaba acordado en el tema 946 y Claude Code no lo programó en la fila 966.

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)
- Solo en los asuntos de grupo (un asunto y una carpeta para muchas personas, con la tarjeta «Personas del grupo»). En los demás asuntos, «Poner a la firma» no cambia.
- La tarea «Poner a la firma» se hace **una sola vez para el grupo** y trata **todos los documentos de su plantilla** que hay en el grupo: el botón «Poner a la firma» ya no pregunta cuál.
- Al pulsarlo, bajo la tarea: **«Esperando a <quien firma> · llegados N de M ▾»**. El asunto queda esperando, con una sola espera y su día de volver a mirar (el de Ajustes, como cualquier firma). Ese día, en Inicio, un solo «Reclamar a <quien firma>» para el grupo.
- Al pulsar la flecha se despliega **«Faltan»**: una línea por persona cuyo documento no ha vuelto firmado; si ha vuelto con menos firmas de las que pide la tarea, «falta 1 de 2 firmas».
- **M** son los documentos de la plantilla de la tarea que existen en el grupo (el último de cada persona). Si se generan más, M sube; una persona con «No le toca» en la tarea de generar no tiene documento y no cuenta; un documento mandado a la papelera deja de contar. Un documento cuenta como **llegado** cuando trae las firmas que pide la tarea («¿Quién lo firma?»: una o dos).
- **Los PDF que vuelven de Séneca suben la cuenta solos:** al guardar en el asunto los PDF firmados (con sello de registro o sin él), la aplicación los coloca en su persona y cuenta sus firmas. Un PDF firmado y registrado a la vez (bandeja de firmas de Séneca) hace avanzar la tarea de firma y la de registrar de esa persona.
- La tarea queda **hecha** cuando han llegado todos, y el asunto deja de esperar.
- Si, con la tarea hecha, aparece un documento nuevo de esa plantilla (una persona añadida al grupo, o un documento corregido y generado otra vez, que ya no está firmado), la tarea **vuelve a sin hacer**: «llegados 25 de 26», el asunto vuelve a esperar y sale en verde **«Ha aparecido <un documento nuevo> de <persona>: la firma vuelve a esperar»**.
- La casilla se puede marcar y desmarcar a mano, como en todas las tareas; desmarcada a mano no se vuelve a marcar sola hasta que llegue otro firmado.

## Casos (del paso 2 del tema 969)
- Caso a cámara lenta: entrega de libros de 2.º ESO B, 25 alumnos. «Generar el certificado de entrega» en «25 de 25». Diego pulsa «Poner a la firma» en «Poner a la firma de Dirección»: no pregunta cuál; «Esperando a Dirección · llegados 0 de 25 ▾». Sube los 25 a la bandeja de firmas de Séneca; Dirección firma; Diego guarda los primeros 18 PDF firmados: «llegados 18 de 25», y «Faltan» enseña a los 7. Llegan los 7: «25 de 25», tarea hecha, el asunto deja de esperar.
- Certificado con dos firmas (Secretaría con visto bueno de Dirección): vuelve con una, sigue en «Faltan» con «falta 1 de 2 firmas».
- Se pone a la firma con 23 generados (dos alumnos sin un dato): «de 23»; al generar los otros dos, «de 25».
- Una persona con «No le toca» en generar: no cuenta.
- Un certificado sobra (baja del alumno) y va a la papelera: «de 24»; si los demás habían llegado, la tarea queda hecha.
- Firmado y registrado a la vez: avanzan la firma y el registro de esa persona.
- Llega el día de volver a mirar con 7 pendientes: un solo «Reclamar a Dirección» en Inicio.
- Alumno añadido con la tarea hecha y su certificado generado: «llegados 25 de 26», aviso verde, el asunto vuelve a esperar.
- Duda sin resolver: si Séneca deja descargar de una vez todos los firmados o uno a uno; no cambia lo que hace la app.

## Pantalla de prueba
- No se pidió: boceto en texto aprobado el 15-dic-2026 (boceto 4, la tarea de firma en un asunto de grupo).

## Qué NO se hace en esta tarea
- La firma persona a persona (decidido que no: una sola vez para el grupo).
- Avisar por Séneca: fila 971.
- Cambiar la tarjeta «Personas del grupo» más allá de contar las firmas de lo que llega.

## Notas técnicas de Claude
- Leer antes `docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md`, `docs/515-DETECTAR-DOCUMENTOS-FIRMADOS.md`, `docs/contexto/PERSONAS.md` («Asunto de grupo») y las zonas `docs/reglas-negocio/tareas-del-asunto.md` y `documentos.md`.
- Hoy la acción `firma` (`js/ayudas-tarea-asunto.js` › `TareaPapel.ponerAFirma`) trabaja con un solo documento (`papelDoc`, que pregunta cuál si hay varios). En un grupo (`AsuntoDeGrupo.esGrupo`), que trabaje con todos los documentos de su plantilla, sin preguntar.
- **Contar las firmas de lo que llega a un grupo (hoy no se hace):** `js/ficha-firmas.js`, `sueltos`, devuelve `[]` cuando `GrupoRegistro.activo(a)`; y `js/grupo-registro.js` coloca los sellados con `RegistroSellado.asociar(…, { noMarcar: true })` sin llamar a `DocumentosFirmados.anotarJuntoAlSello`. Al colocar un PDF de grupo por su referencia («Ref. D26-…»), anotar también sus firmas; y aceptar por esa misma referencia un PDF firmado sin sello. Con eso, la marca de la tarea de firma y la de registrar de esa persona.
- La cuenta compara por la **plantilla exacta** del documento, no por el tipo: hoy `delTipo` (`js/tarea-de-grupo.js`) compara con `indexOf` en las dos direcciones y «CERTIFICADO» encaja con «CERTIFICADO DE NOTAS».
- Una sola espera para el grupo (`EsperaDespues` / `js/tarea-espera.js`), como en la fila 966.
- La vuelta a sin hacer y el aviso verde por el mismo camino que la fila 966 usa al añadir una persona (`TareaGrupo.sincronizar`), con la protección de «no volver a marcar sola» tras desmarcar a mano (la añade la fila 971; usarla).
- **Necesita la fila 971** (la protección de `TareaGrupo.sincronizar`).
- Ficheros nuevos por debajo de 400 líneas. Demostración (`?demo=1&auto=1&grande=1`) y `docs/CASOS-DE-PRUEBA.md`: un asunto de grupo con certificados generados, algunos firmados (con una y con dos firmas), uno en la papelera y una persona con «No le toca». Línea en `js/novedades.js`. Poner al día `docs/contexto/`.

## Cómo lo comprueba el segundo revisor
- En un asunto de grupo con varios documentos de la plantilla, «Poner a la firma» no pregunta cuál y deja «Esperando a … · llegados N de M ▾».
- El desplegable «Faltan» enseña a quién falta y «falta 1 de 2 firmas» donde toca.
- Guardar PDF firmados (con sello y sin sello) sube la cuenta; uno firmado y sellado avanza también el registro de esa persona.
- Generar más documentos sube M; mandar uno a la papelera la baja; «No le toca» en generar no cuenta.
- Un documento de otra plantilla con nombre parecido no cuenta.
- Al llegar todos, la tarea queda hecha y el asunto deja de esperar.
- Con la tarea hecha, un documento nuevo la vuelve a sin hacer con el aviso verde.
- Una sola espera y un solo «Reclamar» en Inicio para el grupo.
- Desmarcar a mano funciona y no se vuelve a marcar sola.
- Un asunto que no es de grupo, como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En el próximo asunto de grupo real con documentos para firmar (certificados de entrega de libros), ponerlos a la firma y guardar los PDF firmados que vuelven de Séneca: ver que la cuenta sube sola (solo en el instituto, con el Séneca real).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 15-dic-2026: hecho en la rama `fila-972`. Piezas nuevas: `js/tarea-de-grupo-firma.js` (la cuenta, el botón y hecha/vuelve a esperar) y `js/grupo-firmas.js` (coloca los PDF firmados sin sello por su «Ref.»); con sello, `js/grupo-registro.js` anota las firmas junto al registro. `TareaGrupo.delTipo` compara ya el documento exacto.
- Decisiones mías: el texto bajo la tarea es «llegados N de M» (también antes de pulsar el botón); la espera dice «A la firma de X» (el texto que ya usaba la app); no se pone el hueco del sello por persona al poner a la firma en un grupo; un PDF firmado que trae varias «Ref.» no se parte (sigue el aviso de siempre).
- Revisor (agente aparte, servidor local): APROBADA a la primera. No lo pudo ver: un PDF firmado Y sellado de Séneca (copiado a `docs/COMPROBAR-A-MANO.md`; la prueba automática cubre el camino sin sello) y el botón «Reclamar» de Inicio (no sale con estos datos; sí una sola espera). Observaciones menores sin tocar: el desplegable dice «Faltan Nadie.No le toca (1)» sin separación (viene de la fila 966); tras colocarse un firmado con «Ref.», el aviso ámbar «Este papel lleva firma digital» puede seguir ofreciéndose para ese fichero si llegó antes de que la app lo mirase.
