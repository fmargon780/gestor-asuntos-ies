# 1055 — «Al tercero», no «a el tercero»

**Título llano:** Corregir la frase del correo que dice esperando a el tercero
**Para qué:** que los botones y las notas de los asuntos estén bien escritos.
**Partes:** No perder lo escrito en una plantilla si falta un dato · Decir dónde se hace una tarea también desde Ajustes · Que la app diga la verdad sobre las plantillas en PDF · Que se vean todos los botones de la lista de personas de un grupo · Corregir la frase del correo que dice esperando a el tercero · Que la persona de un documento salga en el asunto nada más guardarlo

## Lo que escribió Francisco
No lo escribió él. De la idea 1044, vista por el segundo revisor de la fila 1042:
> tras enviar un correo, un botón dice «Dejar el asunto esperando a el tercero»

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)
- El botón dirá «Dejar el asunto esperando al tercero» y, una vez pulsado, «Hecho: esperando al tercero».
- Lo mismo en las notas que la app escribe en el asunto cuando no sabe el nombre: «Comunicado al tercero por…», «Correo enviado al tercero» y «Mensaje por Séneca al tercero».
- Con «la familia» o con un nombre, todo sigue igual.
- Las notas ya escritas en los asuntos no se cambian.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Cambiar la palabra «tercero» por otra.

## Notas técnicas de Claude
- Todo en `js/correo-rastro.js`: `textoDeComunicarHito`, `textoDeLaNota` (tres sitios) y `pintarRastro` (dos). Una función pequeña que junte «a» con lo que siga, convirtiendo «a el tercero» en «al tercero». **Solo para ese texto propio**: un nombre que empiece por «El» («El Corte Inglés») no se contrae.
- `quienHaRecibidoElEnvio` también lo usa `PapelEnviado.alEnviar`, que ya contrae por su cuenta (`js/papel-enviado.js`): no cambiar lo que devuelve.
- `pruebas/comunicar-desde-hito.mjs` (hacia la línea 190) prueba el caso sin nombre: ponerla al día. Añadir «El Corte Inglés».

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración: enviar un correo desde un asunto con hitos que no sea de alumnado y leer el botón y la nota.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (22-dic-2026, Claude Code; tarea pequeña, comparado por la sesión)
- El botón «Dejar el asunto esperando al tercero» y «Hecho: esperando al tercero»: coincide (leído en el código; no lo he pulsado en la demostración).
- Las tres notas («Comunicado al tercero por…», «Correo enviado al tercero», «Mensaje por Séneca al tercero»): coincide (la primera, comprobada en la prueba).
- «La familia» y los nombres, igual («El Corte Inglés» no se contrae): coincide.
- Las notas ya escritas no se tocan: coincide.
