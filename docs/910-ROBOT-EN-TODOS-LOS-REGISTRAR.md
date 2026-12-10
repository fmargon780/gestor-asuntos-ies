# 910 — El robot de Séneca en todos los «Registrar»

**Título llano:** Que el robot de Séneca entre desde cualquier «Registrar», no solo desde la tarea de papel
**Para qué:** poder usar el robot en todos los asuntos, también en los tipos que aún tienen la guía antigua (la mayoría), y hacer por fin el primer registro de verdad con él.

## Lo que escribió Francisco
10-dic-2026, en el instituto, al pulsar «Registrar» en la tarea del Recibí D26-00734 del asunto A26-0593 (PAGO AYUDA TRANSPORTE): «Al pulsar registrar lo que me pide es señalar el documento. El robot no hace nada».
Eligió hacerlo ya, como urgente (10-dic-2026).

De dónde viene: la instrucción de la fila 903 pedía el robot en «Registrar» «en la tarea del papel y en el documento»; Claude Code lo puso solo en la tarea del papel (lo dice su «Revisión y respuestas»). Es un fallo de la fila 903.

## Lo que entendió Claude (acordado con Francisco el 10-dic-2026)
- **Un «Registrar» hace lo mismo esté donde esté.** Además de la tarea de papel (ya hecho en la fila 903), el robot entra desde:
  - la tarea «Registrar» de una guía antigua (la mesa del hito: botón de la tarea y su receta);
  - «Registrar» de un documento, en la lista de documentos de la ficha y en el menú «⋯» del documento en la mesa del hito.
- **Con el robot en ese Chrome** (la app lo detecta como ya hace la tarea de papel): no se abre la ventana de Windows de elegir el registrado ni el cuadro de año, entrada o salida, serie y número. La app manda el asiento y el PDF al robot y avisa: «He mandado el asiento al robot de Séneca. Ábrelo en Séneca: Libro de salida» (o «Libro de entrada»). Antes, como ya hace hoy, deja el hueco para el sello si hace falta (fila 902).
- **Libro de entrada o de salida:**
  1. en una tarea de la guía que tenga elegido su sentido (Entrada o Salida), ese;
  2. si no, el recorrido guardado del tipo de documento: papel que nos llega → Libro de entrada; papel que hacemos → Libro de salida; «nos llega y lo devolvemos» → entrada si aún no tiene registro de entrada, salida si ya lo tiene;
  3. si no se puede saber (el tipo de documento no tiene recorrido guardado, o el documento no tiene tipo reconocible), una sola pregunta antes de mandarlo: «¿Entrada o salida?», con dos botones «Entrada» y «Salida» y «Cancelar». Cancelar no hace nada. Es lo único nuevo que se ve.
- **Los datos del asiento**, igual que en la tarea de papel (fila 903): clase de Séneca del recorrido del tipo, destino o procedencia y tipo de destinatario del tercero del asunto, extracto del documento, modo de envío de la vía. Lo que no se sepa, vacío. Nunca se inventa.
- **Al llegar el sellado:** como en la tarea de papel: se guarda encima del documento, el original sin sellar va a versiones previas, se anota el registro con su número y fecha leídos del sello, y la tarea «Registrar» de la guía queda marcada (como hoy al guardar el registrado encima con «Ruta»). Aviso: «He traído el sellado de Séneca.»
- **Sin el robot en ese Chrome** (otro ordenador, otro perfil, o en «solo consultar»): todo como hoy. La tarea de la guía y el documento abren la ventana de elegir el registrado y el cuadro de siempre.
- **Registrar a mano en un Chrome con el robot:** se guarda el sellado encima del documento con su «Ruta», como ya permite la app (la reconoce sola). No hay botón nuevo para el cuadro antiguo.
- Si algo falla a mitad, el aviso ámbar de siempre del robot y se sigue a mano con «Ruta».

## Pantalla de prueba
- Sin pantalla: lo único nuevo a la vista es la pregunta «¿Entrada o salida?», descrita arriba.

## Qué NO se hace en esta tarea
- Cambiar el robot (la extensión `extension-seneca/`) ni lo que rellena: solo se llama desde más sitios.
- Pasar tipos al molde nuevo (fila 825).
- La firma de un profesor tras el registro de salida (fila 904).

## Notas técnicas de Claude
- **Fallo de la fila 903** (apartado 3.D de `docs/METODO-COMUN.md`).
- Los tres sitios que hoy llaman a `Registro.abrirCuadro`: `js/hitos-documento-menu.js` (`accionRegistrar`, que usa también `js/hito-mesa-recetas.js` › `registrarPaso`) y `js/ficha-documentos-fila.js` (línea del «Registrar» de la ficha). Una sola función común (por ejemplo en `js/robot-seneca.js`, o un fichero nuevo pequeño apuntado en su `js/cargar-piezas-N.js`) que: comprueba `RobotSeneca.hayExtension()` y que no esté en «solo consultar»; decide el sentido; hace `RutaCopia.alCopiarRuta` (la copia que necesita el sellado al llegar, como en `js/tarea-papel-pintar.js`); y llama a `RobotSeneca.registrar`. Si devuelve `false`, quien llama hace lo de siempre (`Registro.abrirCuadro`). Que la tarea de papel use la misma función si cabe, sin cambiar lo que hace.
- `RobotSeneca.registrar(a, nombre, rec, paso, alTerminar)` hoy recibe el recorrido de la tarea de papel. Para un documento: `rec` = `RecorridoTipo.de(tipo)` del tipo leído del nombre (`Documentos.leerNombre`); el sentido decidido arriba se le pasa sin depender de `rec.entra` (ampliar `sentidoDe` o pasar el sentido ya decidido). Ojo: `RecorridoTipo.de` devuelve `{ entra: true }` cuando el tipo no tiene recorrido guardado: eso cuenta como «no se sabe» (pregunta), no como entrada.
- Sentido de la tarea de la guía: `receta.sentido` (lo pone `js/anadir-tarea.js`, `.guion-receta-sentido`).
- Al llegar el sellado: `alTerminar` repinta el hito y la ficha (`HitosPanel.programarRepintado`, `FichaDocumentos.pintar`). Marcar la tarea de la guía: comprobar que `RutaCopia.mirar` → `RegistroSellado.asociar` ya la marca (como con «Ruta»); si no, `Hitos.marcarGuionPorAccion(a, hito.id, 'registrar', nombre)` como hace hoy `accionRegistrar`.
- La pregunta «¿Entrada o salida?» con la ventana de preguntas de siempre de la app (`U.preguntar` u otra que ya exista con botones), no una nueva.
- Pruebas: ampliar la del robot de la fila 903 (extensión simulada `pruebas/apoyo/chrome-falso.js` y copia local de Séneca `pruebas/apoyo/seneca-falso/`) con los tres sitios nuevos y la pregunta.
- Línea en `js/novedades.js`. Grande: segundo revisor.

## Cómo lo comprueba el segundo revisor
1. Con la extensión simulada y la copia local de Séneca: «Registrar» de una tarea «Registrar» de una guía antigua no abre la ventana de elegir fichero; sale «He mandado el asiento al robot de Séneca. Ábrelo en Séneca: …» y el asiento del libro que toca se rellena.
2. Lo mismo desde «Registrar» de un documento en la lista de documentos de la ficha y desde el «⋯» del documento en la mesa del hito.
3. Tarea de la guía con sentido Salida → Libro de salida; con Entrada → Libro de entrada.
4. Documento cuyo tipo tiene recorrido «lo hacemos» → Libro de salida; «nos llega» → Libro de entrada.
5. Documento cuyo tipo no tiene recorrido guardado: sale «¿Entrada o salida?»; «Cancelar» no hace nada; «Salida» manda al Libro de salida.
6. Tras guardar en la copia local, llega el sellado: aviso «He traído el sellado de Séneca.», el documento queda registrado (número y fecha del sello), el original en versiones previas y la tarea de la guía marcada.
7. Sin la extensión, los tres sitios abren la ventana de elegir el registrado y el cuadro de siempre, como hoy.
8. La tarea de papel sigue igual que en la fila 903.
9. La extensión nunca pulsa «Aceptar» del asiento.

## Qué mirar al terminar
- [SOLO FRANCISCO] En el instituto, en el Chrome «Centro educativo» con el robot: «Registrar» de un papel real (de una guía antigua o de un documento), repasar el asiento, pulsar «Aceptar» y ver que el sellado llega solo al asunto. Es el primer registro de verdad que quedaba de la fila 903.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
