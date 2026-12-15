# 986 — Un PDF firmado y sellado se coloca en su persona del grupo (de la fila 972)

**Título llano:** Que en un asunto de grupo un PDF firmado y sellado a la vez se coloque en su persona y sume a «llegados N de M»
**Para qué:** que lo que vuelve de la bandeja de firmas de Séneca ya registrado se coloque solo en su persona, aunque el asunto no tenga marcada la casilla «Estos documentos se registran en Séneca», sin preguntar documento por documento.
**Partes (tema 983, «Tanda de arreglos de diciembre»):** 1) La lista de acciones se cierra y deja cambiar de acción (fila 985) · 2) Un PDF firmado y sellado se coloca en su persona del grupo (fila 986)

## Lo que escribió Francisco
Fila 973 (fallo de la fila 972, visto por Claude el 15-dic-2026 con datos inventados en la copia de pruebas, asunto «GRUPO Entrega de libros»): «En un asunto de grupo que no tiene marcada la casilla «Estos documentos se registran en Séneca» (sale marcada sola solo si la lista de tareas tiene una tarea de registrar), un PDF que vuelve de la bandeja de firmas de Séneca firmado y sellado a la vez no se coloca en su persona ni sube «llegados N de M» de «Poner a la firma»: se queda en la carpeta con su nombre de descarga y la ficha enseña el aviso ámbar «Este papel trae el sello de registro… ¿De qué documento es el registro?», que habría que contestar documento por documento. El mismo PDF firmado sin sello sí se coloca solo.»
La fila 972 decía ya: «Un PDF firmado y registrado a la vez (bandeja de firmas de Séneca) hace avanzar la tarea de firma y la de registrar de esa persona.»

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)
- Solo en los asuntos de grupo (un asunto y una carpeta para muchas personas, con la tarjeta «Personas del grupo»).
- **Un PDF con sello de registro que trae escrita la referencia de un documento de una persona del grupo («Ref. D26-…») se coloca siempre, esté o no marcada la casilla:** ocupa el nombre de ese documento, apunta su registro y, si trae firmas, las apunta también, así que sube «llegados N de M» de «Poner a la firma». Es lo mismo que hace hoy con la casilla marcada; también si trae varias referencias (se parte por persona, como hoy).
- **Si no trae referencia, o no cuadra con ningún documento del grupo, no cambia nada:** con la casilla marcada, va a «PDF sellados sin colocar» de la tarjeta; sin la casilla, sale el aviso ámbar de la ficha «Este papel trae el sello de registro… ¿De qué documento es el registro?».
- La casilla queda para lo que decide de verdad: si la aplicación espera un registro por cada persona (la lista «PDF sellados sin colocar» y la cuenta de la tarea de registrar). Su comportamiento con la casilla marcada no cambia.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Marcar sola la casilla «Estos documentos se registran en Séneca» al colocar un sellado: no se toca cuándo sale marcada.
- Ningún cambio en los asuntos que no son de grupo ni en los PDF firmados sin sello (ya se colocan).
- La lista de acciones de la guía: fila 985.

## Notas técnicas de Claude
- Causa: `js/grupo-firmas.js` (~línea 71) salta los PDF con sello («con sello entra por js/grupo-registro.js»), y `js/grupo-registro.js` solo los coloca si `activo(a)` (la casilla): `PersonasDelGrupo.pintar` llama a `GrupoRegistro.revisar` solo con `conRegistro`, la `pasada` de fondo salta los asuntos sin `activo`, y `filtrarAviso` devuelve todos los detectados sin la casilla, así que van al aviso ámbar de `js/ficha-sellos.js`.
- Arreglo: en un asunto de grupo (`AsuntoDeGrupo.esGrupo`), colocar por referencia (`planDe` → `una` o `varias`, con `anotarJuntoAlSello` de las firmas, como hoy) también sin la casilla, al abrir la ficha y en la pasada de fondo (con las mismas condiciones de hoy: `puedeEscribir`, sin dos a la vez). Sin la casilla, lo que no se coloca no va a la lista de la tarjeta: `filtrarAviso` deja pasar al aviso ámbar justo esos (y los de «No es de este trabajo», como hoy). Con la casilla, nada cambia.
- `marcarSiTodos` (marcar la tarea de registrar cuando todos tienen registro) sigue solo con la casilla, como hoy.
- Ojo con el orden en `js/ficha-sellos.js`: `GrupoRegistro.filtrarAviso` va después de `VentanillaComunicacion` y `HacerEsteHitoSello`; no cambiarlo.
- Demostración y `docs/CASOS-DE-PRUEBA.md`: un asunto de grupo sin la casilla, con «Poner a la firma» esperando y un PDF firmado y sellado con la referencia de una persona (el caso de la fila 973), más uno sellado sin referencia.
- Pruebas: `npm test -- grupo-registro grupo-firmas firmas-de-un-grupo ficha-sellos` (las que haya con esas palabras) y una nueva `pruebas/grupo-sellado-sin-casilla.mjs`: sin la casilla, el firmado y sellado con referencia se coloca, sube «llegados N de M» y apunta el registro, sin aviso ámbar; el sellado sin referencia sigue dando el aviso ámbar y no sale en la tarjeta; con la casilla, todo como antes.
- Ficheros de código por debajo de 400 líneas. Línea al principio de `js/novedades.js`, por ejemplo: «Asuntos de grupo: un PDF que vuelve de Séneca firmado y sellado se coloca solo en su persona, aunque no esté marcada "Estos documentos se registran en Séneca"».
- Regla de negocio: ya puesta por Claude en `docs/reglas-negocio/documentos.md` al aprobarse; no hay que tocarla.

## Cómo lo comprueba el segundo revisor
Tarea pequeña: sin segundo revisor; el revisor de `CLAUDE.md` pasa esta lista en la demostración:
- En el asunto de grupo sin la casilla, el PDF firmado y sellado con referencia queda con el nombre del documento de su persona, con su registro, y «Poner a la firma» sube «llegados N de M».
- No sale el aviso ámbar «Este papel trae el sello de registro…» por ese PDF.
- Un PDF sellado sin referencia en ese asunto sigue dando el aviso ámbar y no sale en la tarjeta.
- En un asunto de grupo con la casilla marcada, todo sigue como antes (lo que no cuadra va a «PDF sellados sin colocar»).
- La app no hace nada que el texto no pida.

## Qué mirar al terminar
- Nada en la copia de pruebas: lo mira Claude. Cuando te llegue de Séneca un PDF real firmado y sellado de un asunto de grupo, guárdalo en el asunto y mira que se coloca en su persona y sube «llegados N de M». Si no, abre una fila «Fallo (de la fila 986)».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Revisor (local, contexto limpio): APROBADA, los 5 puntos y las 3 fijas BIEN. Justo tras reabrir la ficha el contador tardó unos segundos en pasar a «llegados 2 de 4». Se cambió la prueba de grupo-registro que esperaba «sin casilla no se coloca nada» (ahora sí se coloca lo que trae referencia).
