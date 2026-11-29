# 803 — Elegir quién firma cada papel

**Título llano:** Elegir quién firma cada papel
**Para qué:** que, al poner un papel a la firma, se pueda elegir en ese caso quién lo firma, y la espera y el «Reclamar a…» vayan a esa persona.
**Partes del tema 794:** El papel que nos llega y devolvemos resuelto (fila 802) · Elegir quién firma cada papel

## Lo que escribió Francisco
Idea 778 (27-nov-2026, apartada del tema 694): «elegir en cada caso quién firma un papel. El tipo de documento guarda quién firma normalmente; al pulsar "Poner a la firma", la app pregunta "¿Quién lo firma?" con esa opción ya marcada, y la espera y "Reclamar a…" van a quien se elija. Cambia lo decidido el 17-nov-2026 (fila 704: en una firma no se puede cambiar a quién se espera). El pie de firma del Word lo sigue diciendo la plantilla.» Ejemplo: el oficio de alumnado absentista.

A la propuesta de Claude (29-nov-2026): «Me parece bien.»

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)
- En la tarea de papel de un asunto «lista de tareas», al pulsar **«Poner a la firma»** sale una ventana corta: **«¿Quién lo firma?»**, con la lista de «Quién lo firma» del recorrido (Administración, Secretaría, «Secretaría, con visto bueno de Dirección», Dirección, Jefatura de Estudios) y el botón «Poner a la firma».
- Viene ya marcado lo que vale hoy: lo que dice la plantilla con la que se generó el papel; si no dice nada, lo del tipo de documento. Si la plantilla dice un firmante que no está en la lista, sale el primero, tal como lo dice la plantilla.
- Lo elegido decide:
  - a quién se espera: «A la firma de <quien> desde el …»;
  - a quién se reclama al llegar el día: «Reclamar a <quien>»;
  - cuántas firmas hacen falta para dar el paso por firmado: dos con «Secretaría, con visto bueno de Dirección» (o una plantilla con visto bueno), una con los demás.
- Queda apuntado en el Registro del asunto: «Documento puesto a la firma de <quien>».
- El pie de firma del Word no cambia: lo sigue diciendo la plantilla.
- Vale también para el papel que nos llega y devolvemos resuelto (fila 802).
- Cambia lo decidido el 17-nov-2026 (fila 704): ahora sí se elige a quién se espera en una firma, al ponerla.

## Pantalla de prueba
- Sin pantalla: es una pregunta corta con una lista; lo que se ve está escrito arriba.

## Qué NO se hace en esta tarea
- Cambiar quién firma una vez puesto a la firma: para eso, «Marcar el paso a mano» o esperar al PDF, como hoy.
- Nada en los asuntos con hitos (la tarea «Firmar un documento» sigue igual).

## Notas técnicas de Claude
- Necesita la fila 802 (las dos tocan `js/tarea-papel.js`).
- `js/tarea-papel-pintar.js`, botón `firmar`: antes de `TareaPapel.ponerAFirma`, la ventana con `U.preguntar` y la regla común de cuadros. Si se cierra sin elegir, no se pone a la firma.
- `js/tarea-papel.js` › `ponerAFirma(a, h, g, elegido)`: guardar lo elegido en `papelDoc.firmaElegida` y usarlo en `quienFirma` (delante de `papelDoc.quienFirma` y del recorrido) y en `firmasNecesarias` (visto bueno → 2; lo de la plantilla tal cual → `papelDoc.firmas`; los demás → 1). La espera, como hoy (`paso: 'firmado'`, `nombre`).
- En el papel de la fila 802, las firmas necesarias se suman a las que traía al llegar.
- `SoloConsulta.activo()` antes de escribir.
- Pruebas: las de `tarea-de-papel` y `tarea-espera`; casos nuevos en `docs/CASOS-DE-PRUEBA.md`: un OFICIO con visto bueno puesto a la firma solo de Dirección (se da por firmado con una firma).
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Al pulsar «Poner a la firma» sale «¿Quién lo firma?» con la lista y lo del tipo o la plantilla ya marcado.
- Eligiendo otra persona, la espera dice «A la firma de <esa persona>» y el Registro lo apunta.
- Al llegar el día, el asunto dice «Reclamar a <esa persona>».
- Un OFICIO («Secretaría, con visto bueno de Dirección») puesto a la firma de Dirección se marca firmado con una sola firma; dejado como estaba, sigue pidiendo dos.
- Cerrando la ventana sin elegir, el papel no queda a la firma.
- El Word generado no cambia.

## Qué mirar al terminar
- Generar un OFICIO, pulsar «Poner a la firma», elegir Dirección y mirar la espera de la tarea.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
