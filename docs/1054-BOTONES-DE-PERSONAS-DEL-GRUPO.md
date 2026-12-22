# 1054 — Los botones de «Personas del grupo» caben siempre

**Título llano:** Que se vean todos los botones de la lista de personas de un grupo
**Para qué:** poder enviar los documentos o un aviso a un grupo en cualquier pantalla.
**Partes:** No perder lo escrito en una plantilla si falta un dato · Decir dónde se hace una tarea también desde Ajustes · Que la app diga la verdad sobre las plantillas en PDF · Que se vean todos los botones de la lista de personas de un grupo · Corregir la frase del correo que dice esperando a el tercero · Que la persona de un documento salga en el asunto nada más guardarlo

## Lo que escribió Francisco
No lo escribió él. De la idea 1044, vista por el segundo revisor de la fila 1042:
> en un asunto de grupo, a 1400 px, en «Personas del grupo» el botón «Enviar… (2)» sale cortado por la derecha y «Enviar un aviso…» no se ve

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)
- Los cinco botones de «Personas del grupo» se ven enteros con cualquier ancho de ventana. Si no caben en un renglón, los que sobran pasan al siguiente.
- Cuando caben en un renglón, todo sigue igual que hoy. No cambian ni sus textos ni su orden.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Quitar, juntar o renombrar botones.

## Notas técnicas de Claude
- Medido el 22-dic-2026 en la demostración, asunto «GRUPO 2ºB», borde derecho de la tarjeta y de «Enviar un aviso…»: 1920 px, 1873 y 1873 (cabe justo); 1500, 1453 y 1656; 1400, 1353 y 1606; 1200, 1153 y 1506; 1000, 953 y 1048.
- `.pg-botones` en `css/relacionados.css` es `inline-flex` sin `flex-wrap`. Añadir el salto de renglón, `min-width: 0` si hace falta, y que el grupo no empuje fuera de `.pg-cabeza`. El menú de «Generar para todos ▾» (`ponerMenu`) se coloca según el botón: comprobar que sigue debajo de él.
- Prueba en `personas-del-grupo`: a 1920, 1500, 1400, 1200, 1000 y 700 px ningún botón pasa del borde de la tarjeta. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración, a 1500, 1400 y 1000 de ancho: los cinco botones enteros y el menú de «Generar para todos ▾» en su sitio.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (22-dic-2026, Claude Code; tarea pequeña, comparado por la sesión en la demostración)
- Los cinco botones enteros a 1920, 1500, 1400, 1200, 1000 y 700 px: coincide (a 1400, «Enviar…» y «Enviar un aviso…» pasan al segundo renglón).
- Cuando caben en un renglón, igual que antes; mismos textos y orden: coincide.
- El menú de «Generar para todos ▾» sigue debajo de su botón a 1500 y 1000 px: coincide.
