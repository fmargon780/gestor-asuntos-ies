# 966 — Las tareas de un asunto de grupo, persona a persona

**Título llano:** Que las tareas de un asunto de grupo cuenten persona a persona
**Para qué:** que en un asunto para muchas personas (el abono de la ayuda de transporte, la entrega de libros de una unidad) cada tarea diga cuántas personas lleva hechas, trabaje solo con las que faltan y quede hecha cuando estén todas.
**Partes (tema 946):** 1) Avisar por correo desde una tarea (fila 963) · 2) Abrir el asunto que viene después, ya unido (fila 964) · 3) Llevar a la página donde se hace la tarea (fila 965) · 4) Las tareas de un asunto de grupo, persona a persona (fila 966)

## Lo que escribió Francisco
Tema 946 (reflexión del 13-dic-2026): «… y repetir un trámite para cada persona de un grupo. [… al diseñarlo se partirá en varias partes y la de los grupos irá la última]».
Idea 939 (prevista por Claude el 11-dic-2026 a petición de Francisco): «Ayuda nueva "Repetir para cada persona de un grupo", para los trámites de una unidad entera.» El 13-dic-2026 Francisco decidió abordarla sin esperar a un caso real.

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
- Solo en los asuntos de grupo (un solo asunto y una sola carpeta para muchas personas, con la tarjeta «Personas del grupo»).
- **Cuentan por persona** las tareas con estas acciones: generar, registrar, enviar, avisar por correo, entregar, recoger, cobrar y abrir otro asunto. **Una sola vez para el grupo:** recibir, añadir documento, poner a la firma, llamar, grabar o cambiar datos, rellenar datos del asunto, comprobar, publicar, pagar, archivar y copiar a otra carpeta.
- Bajo la frase de una tarea que cuenta por persona, la cuenta **«N de M ▾»**. Al pulsarla se despliega: **«Faltan»**, una línea por persona (con «sin dirección» si es un envío y no tiene correo, y entonces «Escribir su correo», que abre su ficha), cada una con **«No le toca»**; y **«No le toca»**, las personas sacadas, cada una con su nota. Pulsar una persona sacada la devuelve a «Faltan».
- «No le toca» pide una nota opcional y saca a esa persona de la cuenta **de esa tarea** (no del grupo).
- La tarea queda hecha cuando todas las que cuentan están hechas. Si se añade una persona al grupo, la tarea vuelve a sin hacer («25 de 26»); si se quita, deja de contar y lo hecho con ella sigue en el Registro.
- Los botones trabajan **solo con las que faltan**: «Generar» usa «Generar para todos» de la tarjeta; «Enviar» usa «Enviar…»; **«Avisar»** abre **«Enviar un aviso…»** de la tarjeta con la plantilla de la tarea puesta; «Entregar», «Recoger» y «Cobrar» abren su ventana de apuntar con la lista de las que faltan y una casilla por persona (una, varias o todas); «Registrar», solo si la tarjeta tiene marcada «Estos documentos se registran en Séneca» (si no, «Falta: marcar que se registran por persona»).
- Un aviso mandado desde «Enviar un aviso…» de la tarjeta, sin pasar por la tarea, cuenta igual para la tarea de su plantilla.
- Las personas sin dirección siguen pendientes hasta que se escribe su correo o se pulsa «No le toca»; no salen solas.
- **Poner a la firma, una sola vez para el grupo:** se pone a la firma una vez y queda esperando; mientras, «llegados N de M»; se marca cuando vuelven firmados todos los documentos de ese tipo del grupo.
- **Esperas:** una tarea con «Después se espera respuesta: Sí» deja una sola espera para el grupo, con la lista de quién ha contestado, y cuenta como una en Inicio.
- **«Abrir el asunto» desde un asunto de grupo** enseña antes la lista: quién ya tiene un asunto abierto de ese tipo (para unirlo, sin crear) y quién no (para crearlo). Después crea uno por persona, cada uno unido con «Viene de» al de grupo, con barra de avance. Si el programa de Google deja de dar números a mitad, se quedan los creados, sale el aviso rojo, la cuenta dice cuántos faltan y el botón pasa a «Seguir creando».
- Si se añade una persona a un asunto que estaba en «Por liquidar», el asunto vuelve a «En Administración».
- Francisco y Diego pueden apuntar a la vez en el mismo asunto de grupo desde dos ordenadores: no se pierde nada de lo que apunta cada uno.

## Casos (del tema 946)
- Caso a cámara lenta: abono de la ayuda de transporte a 25 alumnos (lista pegada de la Delegación); «Avisar a la familia de la transferencia» → «Avisar» → 23 correos, «23 de 25»; dos sin dirección: una avisada por teléfono («No le toca», nota «avisada por teléfono») y otra ya no matriculada («No le toca») → hecha. «Recoger el recibí firmado»: Diego apunta cada recibí cuando llega; «8 de 25» … «25 de 25».
- Sin dirección; quitar o añadir a alguien; grupo de 150 (barra; «Seguir enviando» si Gmail corta, fila 295); abrir un asunto por persona con corte a mitad; registrar sin la casilla: como arriba.

## Pantalla de prueba
- No se pidió: bocetos en texto aprobados el 14-dic-2026 (boceto 5, la cuenta desplegada con «Faltan» y «No le toca»).

## Qué NO se hace en esta tarea
- Cambiar la tarjeta «Personas del grupo», sus botones o su tabla, más allá de que trabajen solo con las que faltan cuando se llaman desde la tarea.
- Contar por persona las acciones de «una sola vez».
- Firma persona a persona: decidido que no (una sola vez para el grupo).

## Notas técnicas de Claude
- **Necesita las filas 963 y 964** (avisar y abrir otro asunto, que aquí se hacen por persona; y el dato «con qué plantilla salió» de la 963). No repetir sus piezas: usarlas.
- Leer antes `docs/contexto/PERSONAS.md` («Asunto de grupo»), `docs/TRABAJO-EN-BLOQUE*.md`, `docs/reglas-negocio/tramites.md` (grupos) y `tareas-del-asunto.md`.
- Grupo: `AsuntoDeGrupo.esGrupo(a)` (`js/asunto-de-grupo.js`); personas en `ficha.relacionados`; estado por persona `PersonasDelGrupo.estado(a, ficheros)` (`js/personas-del-grupo.js`: generado, registrado, enviado); envíos `ficha.enviosPorPersona` (`js/grupo-enviar.js`); avisos `ficha.avisosEnBloque` y `GrupoAvisos.abrir` (`js/grupo-avisos.js`), que deben apuntar la plantilla con la que salen (pieza de la fila 963); generar `GenerarParaRelacionados.generar`; registro `ficha.registroPorPersona` (`js/grupo-registro.js`).
- **Cada marca por persona es un apunte suelto** con su propio id, fecha y quién (entregado, recogido, cobrado, «No le toca», deshacer), en una lista de la ficha fundida por elemento con `App.anotarLista`, nunca reescrita entera: así lo de dos ordenadores se suma (`Conflictos.unirPorId` se queda con uno por id). Lo que ya cuenta la tarjeta (generado, registrado, enviado) se lee de ella, no se copia.
- Abrir un asunto por persona: el camino de la fila 964 sin ventana por persona (tipo, persona y datos comunes; sin el ámbar), uno detrás de otro, con barra; la unión por número.
- «Por liquidar» → «En Administración» al añadir persona: por el mismo camino del estado automático.
- Ficheros nuevos por debajo de 400 líneas. Demostración (`?demo=1&auto=1&grande=1`) y `docs/CASOS-DE-PRUEBA.md`: un asunto de grupo con personas sin dirección y tareas con estas acciones. Línea en `js/novedades.js`. Poner al día `docs/contexto/`.

## Cómo lo comprueba el segundo revisor
- En un asunto de grupo, una tarea de Generar, Enviar, Avisar, Entregar, Recoger o Cobrar enseña «N de M ▾»; una de Comprobar o Poner a la firma, no.
- Al desplegar: «Faltan» con «sin dirección» donde toca y «No le toca»; «No le toca» con nota pasa la persona abajo y la cuenta cambia; pulsarla la devuelve.
- Los botones trabajan solo con las que faltan («Avisar» abre «Enviar un aviso…» con la plantilla puesta; «Recoger» abre la lista de las que faltan con casillas).
- La tarea queda hecha al completar la cuenta; añadir una persona la deja sin hacer; quitar una la deja de contar.
- Un aviso desde la tarjeta con la plantilla de la tarea cuenta para la tarea.
- Poner a la firma: una sola espera, «llegados N de M», hecha al volver todos.
- «Después se espera respuesta: Sí»: una sola espera para el grupo.
- «Abrir el asunto» enseña antes quién ya tiene uno abierto; crea los demás unidos con «Viene de»; con un corte, «Seguir creando».
- Registrar sin la casilla del registro por persona: «Falta: marcar que se registran por persona».
- Añadir una persona a un asunto en «Por liquidar» lo vuelve a «En Administración».
- Un asunto que no es de grupo, como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En el próximo asunto de grupo real (abono de transporte, entrega de libros), poner las acciones a sus tareas y ver la cuenta.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (14-dic-2026, Claude Code) Hecho: la cuenta «N de M ▾» (Faltan / No le toca), botones con solo las que faltan (generar, enviar, avisar con su plantilla, entregar/recoger/cobrar con casillas, abrir un asunto por persona con «Seguir creando»), tarea hecha o sin hacer según la cuenta, una sola espera, aviso desde la tarjeta que cuenta, «Por liquidar» → «En Administración» al añadir persona, marcas sueltas fundidas entre ordenadores. NO hecho: «Poner a la firma» con «llegados N de M» (sigue siendo una sola vez, sin la cuenta de llegados): queda como IDEA en `docs/COLA.md`. Cobrar usa la ventana de casillas y no la lista de precios de Ajustes. Registrar no lanza el robot por persona: lleva a la tarjeta.
