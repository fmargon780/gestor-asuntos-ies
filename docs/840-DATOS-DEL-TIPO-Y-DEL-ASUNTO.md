# 840 — El tipo y el asunto ven solos los datos de sus plantillas

**Título llano:** El tipo y el asunto ven solos los datos de sus plantillas
**Para qué:** que al poner un campo en una plantilla no haya que añadirlo a mano en ningún otro sitio: el tipo y sus asuntos lo cuentan solos, y en el asunto se ve enseguida qué falta por escribir.
**Partes:** tercera de tres del tema «Los campos de las plantillas, fáciles de usar». Necesita la fila 838.

## Lo que escribió Francisco
Aviso de soporte del 1-dic-2026 (fila 821): ver `docs/838-VENTANA-DE-ELEGIR-CAMPO.md`.

En el diseño, el 3-dic-2026:

> ¿Qué pasa si elijo un nuevo campo en una plantilla? ¿Tengo que añadir ese dato también en el asunto y/o tipo de asunto o el sistema lo detecta solo?

(Acordado: lo detecta solo.)

Idea de Claude Code (3-dic-2026, de la fila 837), unida aquí el 4-dic-2026 (era la fila 847): un campo propio nuevo que aún no tiene valor no se puede rellenar desde la ficha del asunto (solo desde el menú ⋮).

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)

**En el tipo de asunto** (Ajustes › Tipos de asunto › un tipo):
- Un bloque nuevo, **«Datos del asunto»**, sustituye a los bloques «Campos» (con su catálogo «De la ficha», «Míos», «Calculados») y «Datos de siempre que pide al crear el asunto». Debajo del título: «Los que usan las plantillas de este tipo salen solos. Debajo, los que añadas para consultar o sumar.»
- **«Los que usan sus plantillas»:** una tabla con Dato, De dónde sale, Lo usa (el nombre de cada plantilla de Word, de correo o de Séneca del tipo que lo usa, y «La guía» si lo mira un «Solo si») y **Pedir al crear el asunto**. La casilla sale solo en los datos que se escriben en el asunto; los que vienen solos (Centro de datos, el asunto, Ajustes del centro, calculados) dicen «viene solo». Esta tabla no se edita: cambia sola al cambiar las plantillas o la guía.
- **«Añadidos a mano»:** los datos que el tipo quiere aunque no salgan en ninguna plantilla (para consultar, sumar o exportar), con Dato, De dónde sale, «Pedir al crear el asunto» y una ✕ para quitarlo (aviso verde: «Quitado del tipo. Los asuntos que ya lo tienen lo conservan.»). Botón **«+ Añadir dato»**, que abre la ventana de elegir (fila 838). Si el dato ya está en el tipo, aviso ámbar y no se repite.
- Nota al pie: «Un dato que viene solo (de Séneca, del centro o de la propia app) no se pide: se rellena solo.»
- **Lo que ya hay pasa solo:** los campos que hoy tiene puestos el tipo y no usa ninguna plantilla van a «Añadidos a mano»; los cinco «Datos de siempre» marcados (Año académico, Descripción corta, Fecha límite, Quién lo pide, Por qué vía) van a «Añadidos a mano» con la casilla marcada. Un campo que hoy pide al crear sigue pidiéndose.
- **Desaparece la casilla «Obligatorio»:** lo que se pide al crear se puede dejar vacío y escribirse después («se avisa, no se impide»). El formulario de «Nuevo asunto» pide los datos marcados en el orden de las dos tablas.
- En un tipo con hitos, un dato que hoy está puesto en un hito sigue en su hito y lo dice en su línea («en el hito <nombre>»); no se pueden poner datos nuevos en un hito.

**En el asunto** (bloque «Datos», «Campos de este asunto»):
- Salen solos los datos del tipo (de las dos tablas de arriba), aunque estén vacíos.
- Un dato vacío que se escribe en el asunto sale en amarillo con su casilla ahí mismo («Falta: escríbelo aquí»). Al terminar de escribir se guarda en el asunto (aviso verde «Guardado en el asunto.») y el registro del asunto lo apunta. Una lista cerrada, con su desplegable; una fecha, con su calendario.
- Un dato que viene solo enseña su valor y «· viene solo».
- **También los «solo aquí»** (unido el 4-dic-2026 desde la fila 847, con el «sí» de Francisco): un campo propio vacío añadido solo a este asunto sale igual, en amarillo con su casilla, y conserva su ⋮ («Pasar al tipo», «Quitar»). No llevan casilla los campos de un hito (se rellenan en su hito), los calculados, los de «Una persona del asunto», ni nada en solo consulta o en el archivo. El rodeo por «+ Añadir campo» › «Rellenar» se queda como está. El botón «Rellenar» de la fila 847 no se hace.
- **«+ Añadir dato»** abre la ventana de elegir (fila 838). En un asunto de lista de tareas queda apuntado para repasarlo en la guía, como ya hace la fila 824 (aviso verde: «Añadido a este asunto. Queda apuntado para repasarlo en la guía.»).
- Al generar un documento o enviar un correo con datos que faltan, la ventana «Faltan datos» sigue como hoy y guarda en el asunto, pero **pierde «Pedirlo antes»**: para pedirlo al crear, la casilla del tipo.
- En los asuntos con hitos, la tarjeta «Campos de este hito» y «Pasar al tipo» siguen como hoy hasta que el tipo pase al molde nuevo.

## Pantalla de prueba
- Aprobada el 3-dic-2026: `docs/pantallas/822.html` · https://claude.ai/artifact/W2UTFG2DTbAo1RBPfMnycn (pestañas «2 · En el tipo de asunto» y «3 · En el asunto»).

## Qué NO se hace en esta tarea
- La ventana de elegir: fila 838. Poner campos en el Word con un clic: fila 839.
- Quitar del todo los campos de hito: desaparecerán cuando los tipos largos pasen al molde nuevo (fila 825).

## Notas técnicas de Claude
- Tipo: `js/ajustes-tipo.js` (529 líneas: lo nuevo en fichero aparte; bloques `Campos` y `pintarDatosAlCrear`/`guardarDatosAlCrear`) y `js/campos-catalogo.js` (517 líneas; deja de usarse aquí). Datos en `campos.json` → `porTipo[<tipo>]` (`origen`, `id`/`columna`, `obligatorio`, `sinPedirAlCrear`, `hito`, `enNombre`) y `datosAlCrear`.
- «Pedir al crear» = entrada en `porTipo` sin `sinPedirAlCrear`. Un dato de plantilla con la casilla marcada se guarda como entrada de `porTipo` con una marca de que viene de plantilla (para no enseñarlo dos veces); quitar la marca no borra nada que use una plantilla. Los cinco de `datosAlCrear` pasan a filas de `porTipo` con el `id` de su campo en la lista única (fila 629); conservar `datosAlCrear` leído mientras haya asuntos que lo miren. `obligatorio` y `enNombre` se conservan en el fichero aunque no se enseñen.
- Qué datos usan las plantillas del tipo: `DatosDePlantilla` (Word) y los huecos de las plantillas de correo y Séneca; los «Solo si» de la guía (`js/solo-si.js`). Una sola función que devuelva la lista, con su prueba; la usan el tipo y el asunto.
- Asunto: `js/ficha-bloques.js` (`filasDeCampos`, 422 líneas: lo nuevo aparte), `js/ficha-datos-bloque.js`, `js/asunto-sin-hitos-falta.js`, guardado con `DatosDelAsunto.guardar`; fecha con `U.alTerminarFecha`; repintado con `U.conservandoLoEscrito`. Apunte de cambio de la fila 824: `js/cambios-asuntos*.js`.
- «Pedirlo antes»: `js/campo-colocar.js` y `js/datos-del-asunto-vista.js`.
- `Nuevo asunto`: `js/asuntos-nuevo-campos.js`.
- Guardar `campos.json` siempre por su cola; nunca reescribirlo de golpe sin conservar lo que no se conoce. Copia previa de `campos.json` antes del primer cambio de forma.
- Demostración: un tipo con plantilla que usa un dato manual vacío, un dato añadido a mano y un asunto de ese tipo.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Ajustes › un tipo con plantillas: sale «Datos del asunto» con «Los que usan sus plantillas» y «Añadidos a mano»; ya no están «Campos» ni «Datos de siempre que pide al crear el asunto».
- En «Los que usan sus plantillas», cada fila dice qué plantilla lo usa; los datos que vienen solos dicen «viene solo» y no tienen casilla.
- Poner en una plantilla de ese tipo un campo nuevo (fila 839 o el editor de correo): al volver al tipo, sale en «Los que usan sus plantillas» sin hacer nada más.
- «+ Añadir dato» añade un dato a «Añadidos a mano»; añadir uno que ya está da el aviso ámbar; la ✕ lo quita con el aviso verde.
- Marcar «Pedir al crear el asunto» en un dato: «Nuevo asunto» de ese tipo lo pide; se puede crear el asunto dejándolo vacío.
- Un tipo que antes pedía «Fecha límite» al crear la tiene en «Añadidos a mano» con la casilla marcada, y «Nuevo asunto» la sigue pidiendo.
- En un asunto de ese tipo, «Datos» enseña el dato de la plantilla vacío en amarillo con su casilla; al escribirlo sale «Guardado en el asunto.» y el registro lo apunta.
- Generar el documento con un dato vacío: «Faltan datos» lo pide, sin «Pedirlo antes», y después sale relleno en «Datos».
- Un campo propio de fecha añadido «solo aquí» y dejado vacío sale en amarillo con su casilla (con calendario) y su ⋮; al escribirlo se guarda y el registro lo apunta. En un asunto del archivo no sale ninguna casilla.
- «+ Añadir dato» en un asunto de lista de tareas: sale en «Datos» y en el editor de la guía como cambio por repasar.
- En un asunto con hitos, «Campos de este hito» sigue como antes.

## Qué mirar al terminar
- Poner un campo nuevo en una plantilla y verlo en el tipo y en un asunto de ese tipo sin añadirlo a mano.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
