# 811 — Proponer el asunto igual en correos y documentos

**Título llano:** Que la app proponga el asunto igual en correos y documentos
**Para qué:** que todo lo que llega, correo o documento, pase por la misma comprobación, y la tarjeta diga a qué asunto va y por qué.
**Partes del tema 793:** Que la app avise si llega una factura que ya tenemos (fila 810) · Que la app proponga el asunto igual en correos y documentos · Que la app guarde en su sitio lo que devuelve la Ventanilla (fila 826)

## Lo que escribió Francisco

Idea 761 (26-nov-2026): «La detección de datos en correos y documentos: qué busca la app para saber de qué asunto son y qué propone si no son de ninguno».

A la propuesta de Claude (29-nov-2026): «En esta» (sobre la parte de la factura) y, a escribir las instrucciones sin pantalla de prueba, «Sí».

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

**El mismo orden para correos y para documentos de «Por clasificar»:**
1. El número de un asunto (A26-0588). En un correo, en su asunto y, si no está, **también en el cuerpo**. En un documento, en su nombre y en su texto, como hoy.
2. Solo en correos: la respuesta a un correo nuestro, como hoy.
3. Un asunto abierto del **mismo tercero y del mismo tipo** que la app propone.
4. Un asunto del mismo tercero, de otro tipo.
5. Si no hay ninguno, la propuesta de asunto nuevo, como hoy.

**En la tarjeta:**
- Con 1 o 2: «Es de» y el asunto, con sus botones de hoy («Guardar en ese asunto», o «Reabrir y guardar aquí» y «Guardar sin reabrir» si está cerrado).
- Con 3 o 4: hasta tres líneas «Podría ir en» con el asunto y «Guardar aquí». Ahora salen **también en la tarjeta del correo**, no solo dentro de «Elegir asunto».
- Primero los del mismo tipo; los de otro tipo llevan «otro tipo»; los cerrados, «cerrado», como hoy.
- **Junto a cada propuesta, el porqué**, en gris: «por el número», «responde a nuestro correo», «mismo tercero y tipo», «mismo tercero», «su nombre sale en el texto».
- «Crear asunto con él» y «Elegir asunto» (o «Guardar en un asunto») siguen ahí, sin destacar cuando hay propuesta.
- Nunca se guarda nada sin pulsar.
- Si el cuerpo de un correo cita el número de otro asunto, la propuesta será errónea: se ve antes de pulsar y se usa «Elegir asunto».

## Pantalla de prueba
- Sin pantalla: son líneas nuevas en tarjetas que ya existen; lo que se verá está escrito arriba («Sí», 29-nov-2026).

## Qué NO se hace en esta tarea
- La factura repetida es la fila 810.
- No se lee nada que hoy no se lea: los escaneados sin texto solo se reconocen por el nombre.
- No cambia cómo se elige el tercero ni el tipo del asunto nuevo.

## Notas técnicas de Claude
- **Una sola pieza** que ordena las propuestas para los dos sitios, en un fichero nuevo (por ejemplo `js/propuesta-de-asunto.js`, función pura `ordenar(datos, registro, indiceArchivo)`), que devuelve `{ esDe: {nombre, ficha, por} | null, podria: [{nombre, ficha, por, otroTipo, cerrado}] }`. La usan `js/documentos-sueltos-sugerencias.js` (que hoy solo mira el tercero) y la bandeja. La puntuación de «Podrían encajar» de `js/bandeja-enlace.js` pasa a usar esta misma pieza, sin copiarla; el cuadro «Elegir asunto» sigue igual.
- Número: `Bandeja.asuntoPorNumeroEnElTexto` tal cual (fila 760); en el correo se llama con el asunto y, si no da nada, con el texto del cuerpo que ya tiene la bandeja.
- Mismo tercero: por el documento (NIE escolar, final del documento del personal, NIF) o por el correo del remitente, como hoy; por el nombre solo si no hay documento. Mismo tipo: el tipo que propone la app (palabras clave o lo leído).
- Cerrados: solo con el índice guardado del ARCHIVO y solo si no hay ningún abierto, como hoy (fila 88).
- En la tarjeta del correo, «Guardar aquí» lleva al mismo camino que «Elegir asunto» con ese asunto ya elegido (`js/bandeja-enlace.js`), sin cuadro nuevo.
- Demostración: un correo con el número de un asunto solo en el cuerpo; un correo de un tercero con un asunto abierto del mismo tipo y otro de otro tipo; un documento suelto con lo mismo.
- Pruebas nuevas en `pruebas/`: número en el cuerpo; orden mismo tipo antes que otro tipo; porqué en cada línea; tarjeta del correo con «Podría ir en» y «Guardar aquí»; sin propuesta, la tarjeta como hoy. Las pruebas de las filas 88, 627 y 760 siguen en verde.
- Línea en `js/novedades.js`. Al terminar, actualizar `docs/contexto/DOCUMENTOS.md`, `docs/contexto/CORREO-Y-SENECA.md` y `docs/contexto/QUE-ESTA-HECHO.md`.

## Cómo lo comprueba el segundo revisor
- En `?demo=1&auto=1`, bandeja: el correo con el número solo en el cuerpo dice «Es de» y ese asunto, con «por el número».
- El correo del tercero con asuntos abiertos enseña «Podría ir en» en la tarjeta: primero el del mismo tipo con «mismo tercero y tipo», después el otro con «otro tipo» y «mismo tercero».
- «Guardar aquí» de la tarjeta del correo lleva a guardarlo en ese asunto, igual que «Elegir asunto».
- «Por clasificar»: el documento del mismo tercero ordena igual, con el porqué.
- Un correo y un documento sin nada que reconocer se ven como antes.
- Nada se guarda sin pulsar.

## Qué mirar al terminar
- En demostración, la bandeja: el correo con el número en el cuerpo dice «Es de» y «por el número».
- La tarjeta de un correo enseña «Podría ir en» con su porqué, el del mismo tipo primero.
- «Por clasificar» ordena igual.
- Con correos reales del instituto, que las propuestas acierten (solo Francisco, con correos reales).

## Revisión y respuestas durante el trabajo
- (4-dic-2026, revisor aparte en local, APROBADA a la primera) 1 coincide (correo con el número solo en el cuerpo: «Es de» y «por el número») · 2 coincide (tres líneas «Podría ir en», la del mismo tipo primero) · 3 coincide (el correo sale de la bandeja; no abrió la ficha) · 4 coincide (el suelto ordena igual) · 5 coincide · 6 coincide · 7 coincide · 8 coincide («Crear el asunto» baja a discreto con propuesta) · consola, pantallas y crear/archivar un asunto: coincide.
- Avisos del revisor: sin «Mirar ahora», los dos correos nuevos de la demostración no salían (arreglado: la demostración vuelve a mirar la bandeja; la demostración usa ahora los asuntos de Marina en vez de unos nuevos; el revisor vio la versión anterior, el código de la app es el mismo).
- No visto: correos y documentos reales (solo Francisco). La marca «su nombre sale en el texto» solo sale con un tercero reconocido por su nombre, no por su documento ni su correo.
