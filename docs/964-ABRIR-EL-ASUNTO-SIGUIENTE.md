# 964 — Abrir el asunto que viene después, ya unido

**Título llano:** Abrir desde una tarea el asunto que viene después, unido al primero
**Para qué:** que al acabar un trámite que da paso a otro (la admisión da paso a la matrícula) el asunto siguiente se abra con una pulsación, con la misma persona y los datos ya escritos, y que cada asunto lleve al otro.
**Partes (tema 946):** 1) Avisar por correo desde una tarea (fila 963) · 2) Abrir el asunto que viene después, ya unido (fila 964) · 3) Llevar a la página donde se hace la tarea (fila 965) · 4) Las tareas de un asunto de grupo, persona a persona (fila 966)

## Lo que escribió Francisco
Tema 946 (reflexión del 13-dic-2026): «… abrir el asunto que viene después ya enlazado …».
Idea 937 (prevista por Claude el 11-dic-2026 a petición de Francisco): «Ayuda nueva "Abrir otro asunto relacionado": crea el asunto que suele venir detrás, ya enlazado.» El 13-dic-2026 Francisco decidió abordarla sin esperar a un caso real.

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
- Acción nueva **«Abrir otro asunto»**, bloque «Sin documento», con su línea: «Abre el asunto siguiente con la misma persona y deja los dos unidos». Una pregunta en la guía: **«¿De qué tipo es el asunto nuevo?»** (se busca escribiendo, entre los tipos en uso).
- En el asunto, la tarea sin hacer ofrece **«Abrir el asunto»**: abre «Nuevo asunto» con la fecha de hoy, ese tipo y la misma persona ya puestos. Si el tipo no admite la clase de la persona, sale con el tipo y sin persona, ofreciendo solo las clases del tipo.
- **Los datos del asunto que los dos tipos tienen con el mismo nombre salen ya escritos** con el valor del primero, cada uno con un aviso ámbar «Viene de <TIPO> <nº>: revísalo» y un botón «Está bien». El ámbar desaparece al pulsar «Está bien» o al cambiar el dato. Los datos que solo tiene el tipo nuevo salen vacíos, como siempre.
- Al pulsar «Crear el asunto», los dos quedan **unidos**: bajo la cabecera del primero, la línea **«Sigue en: <TIPO> <nº>»**; bajo la del nuevo, **«Viene de: <TIPO> <nº>»**. Cada línea se pulsa y lleva al otro asunto (al archivado, si ya está archivado, en solo consulta). Un asunto puede tener varios «Sigue en».
- La tarea queda hecha sola al crearse el asunto, con la línea verde «Abierto <TIPO> <nº> · fecha · quién», y la creación se apunta en el Registro del primero. La casilla se puede marcar y desmarcar a mano.
- **Si la persona ya tiene un asunto abierto de ese tipo**, el recuadro de «Nuevo asunto» que hoy lo enseña en rojo lleva, cuando se viene de esta tarea, el botón **«Unir con ese»**: no crea nada, une los dos asuntos («Sigue en» / «Viene de») y marca la tarea.
- Si la ventana se cierra sin crear, la tarea sigue sin hacer.
- Si el asunto nuevo va a la papelera, «Sigue en» desaparece y la tarea vuelve a sin hacer. Si se une con otro, la línea pasa al asunto que se queda. Cambiar el nombre de un asunto o archivarlo no rompe las líneas.
- Si el programa de Google no da el número del asunto nuevo, sale el aviso rojo de siempre, no se crea nada y la tarea sigue sin hacer.
- En un asunto de grupo, en esta fila la tarea no ofrece el botón y dice «Para un grupo, en una próxima versión»; se marca a mano. Abrir un asunto por persona es la fila 966.

## Casos (del tema 946)
- Caso a cámara lenta: admisión de un alumno admitido en 1.º de Bachillerato; tras «Avisar a la familia…», la tarea «Abrir la matrícula» → «Abrir el asunto» → «Nuevo asunto» con MATRICULA y el alumno, «Curso solicitado» en ámbar → «Crear el asunto» → el asunto nuevo dice «Viene de: ADMISION A26-…», la admisión «Sigue en: MATRICULA A26-…» y la tarea está marcada.
- Tipo nuevo que no admite la clase de la persona: sin persona, con las clases del tipo.
- Ya hay un asunto abierto igual: «Unir con ese».
- Se cierra la ventana: sin hacer.
- El nuevo a la papelera o unido: como arriba.
- El primero archivado: «Viene de» lleva al archivado.
- Sin número: rojo, nada creado.
- Datos de otro curso copiados: el ámbar obliga a revisarlos.

## Pantalla de prueba
- No se pidió: bocetos en texto aprobados el 14-dic-2026 (boceto 2, el botón; boceto 3, las líneas de la cabecera; boceto 4, «Nuevo asunto» con los datos en ámbar y «Unir con ese»).

## Qué NO se hace en esta tarea
- Abrir un asunto por cada persona de un grupo: fila 966.
- Unir a mano dos asuntos ya existentes sin pasar por la tarea, o quitar la unión: no se pidió.
- Copiar documentos o tareas del primer asunto al nuevo.

## Notas técnicas de Claude
- Leer antes `docs/923-LA-TAREA-CON-SU-AYUDA.md`, `docs/942-ACCIONES-DE-BOTON-Y-VENTANA.md`, `docs/contexto/ASUNTOS.md` y las zonas `tareas-del-asunto.md` y `nuevo-asunto-personas-tipos.md`.
- La acción, en `AYUDAS` de `js/ayudas-tarea.js` (`id: 'abrirAsunto'`), con una pregunta `tipoNuevo` (se busca escribiendo, tipos activos). Guardar el tipo por su identidad estable, como lo guarda hoy la app.
- «Nuevo asunto» se abre por los caminos que ya existen (`App.nuevoAsuntoCon`, `js/asuntos-nuevo.js`; `App.nuevoEnBlanco`), con un origen `{ asunto, tarea }` que se lleva hasta `App.crearAsuntoDelFormulario` (`js/asuntos-nuevo-crear.js`). El recuadro de abiertos del mismo tipo es `js/duplicados-aviso.js`: el botón «Unir con ese» solo cuando hay origen.
- **La unión se guarda por número de asunto** (`A26-0137`), no por nombre de carpeta: `ficha.sigueEn: [numero]` y `ficha.vieneDe: numero`, fundidos con `App.anotarLista` donde sea lista. Las líneas buscan el asunto por número (abiertos y el índice del ARCHIVO, `Base.leer`). Así renombrar (`AsuntoRenombrar`), unir o archivar no las rompen. Un asunto antiguo sin número: la unión guarda su nombre y `AsuntoRenombrar` la pone al día.
- Datos copiados: por nombre de dato del tipo (`CamposLista`), solo con valor; el ámbar es solo de la ventana y no se guarda.
- La marca: hecha cuando existe el asunto unido desde esa tarea; se deshace si ese asunto ya no está (papelera). El Registro, como las demás acciones.
- Ficheros nuevos por debajo de 400 líneas. Demostración y `docs/CASOS-DE-PRUEBA.md`: dos tipos con un dato común y la acción puesta, y un asunto abierto igual. Línea en `js/novedades.js`. Poner al día `docs/contexto/`.

## Cómo lo comprueba el segundo revisor
- «+ Acción» enseña «Abrir otro asunto» con su línea; su pregunta busca el tipo escribiendo.
- Sin tipo contestado: «Falta: de qué tipo es el asunto nuevo», sin botón.
- «Abrir el asunto» abre «Nuevo asunto» con fecha de hoy, tipo y persona; los datos comunes salen escritos en ámbar con «Viene de…: revísalo» y «Está bien»; el ámbar se va al confirmar o al cambiar.
- Al crear: «Sigue en» en el primero, «Viene de» en el nuevo, y las dos se pulsan y llevan al otro; la tarea queda hecha con su línea verde y el Registro lo apunta.
- Con un asunto abierto igual, «Unir con ese» une sin crear y marca la tarea.
- Tipo que no admite la clase de la persona: sale sin persona.
- Cerrar la ventana: la tarea sigue sin hacer.
- El nuevo a la papelera: desaparece «Sigue en» y la tarea vuelve a sin hacer.
- Cambiar el nombre del primero (por «Cambiar el asunto») no rompe las líneas.
- En un asunto de grupo, la tarea no ofrece el botón.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En la próxima admisión real, poner a la tarea de la matrícula la acción «Abrir otro asunto» con MATRICULA y abrirla desde ahí.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (14-dic-2026) Revisor APROBADA a la primera. No visto: asunto de grupo (anotado en `docs/COMPROBAR-A-MANO.md`). Observaciones del revisor, no son fallos: los títulos largos de tarea se cortan junto a los controles con «Guía» encendido; al cerrar la admisión no se pregunta nada sobre la matrícula unida; al ir a la papelera, la admisión no avisa de que el vínculo se ha quitado; «Viene de» de un asunto cerrado lleva a «Asuntos cerrados» filtrado por número, no a su ficha (si no se encuentra la carpeta).
