# 824 — Los cambios de los asuntos, para repasarlos en la guía

**Título llano:** Lo que se cambia en un asunto se apunta y se repasa en la guía
**Para qué:** que lo que se cambia en un asunto se quede en ese asunto, que la app apunte la diferencia con su guía, y que esas diferencias se repasen aparte para decidir si pasan a la guía.

Parte del tema 694 («Las guías se cuidan aparte»).

## Lo que escribió Francisco
«Que lo que se cambie en un asunto se quede en ese asunto y la app apunte la diferencia, y que esas diferencias se repasen en un sitio aparte para decidir si pasan a la guía.» (título del tema 694)

Sobre la propuesta de Claude: «Me parece bien». Que entren también los datos y las plantillas: «1». Quitar «¿Dónde se guarda?» y «Pasar al tipo» en los asuntos de lista de tareas: «1». Sin pantalla de prueba: «1».

## Lo que entendió Claude (acordado con Francisco el 30-nov-2026)
- Solo los asuntos de lista de tareas (los de un tipo «sin hitos»). Los asuntos con hitos siguen como hoy.
- La app apunta cada cambio en el momento de hacerlo, con el asunto, quién lo hizo y el día. Cuenta como cambio:
  - una tarea añadida en el asunto (las que llevan «solo aquí»);
  - una tarea de la guía cuya frase se cambió en el asunto (se apunta la frase de la guía y la nueva);
  - una tarea de la guía borrada en el asunto;
  - un dato añadido en el asunto que su tipo no tiene;
  - un papel generado con «Otra plantilla…» (una plantilla que no es de su tipo).
- No cuenta como cambio: una tarea que no sale por su «Solo si», marcar una tarea hecha, sin hacer o «Esperando a…», anotar, rellenar un dato que el tipo ya tiene, ni subir o bajar tareas.
- Los cambios hechos antes de que esto se publique no se apuntan.
- **Ajustes › Tipos de asunto:** la tarjeta de cada tipo con cambios sin repasar dice «N cambios por repasar». Sin cambios, no dice nada. No sale ningún aviso en Inicio.
- **Editor de la guía** (el de toda la pantalla): encima de la lista de tareas, una línea «Cambios hechos en los asuntos (N)», solo si hay alguno. Al pulsarla, la parte de la derecha enseña la lista de cambios en lugar de la tarea elegida.
- En esa lista, los cambios iguales van juntos en una línea con cuántos asuntos: «Tarea añadida: Pedir el informe del orientador · en 3 asuntos». «Frase cambiada: «Pedir el certificado» → «Pedir el certificado de empadronamiento» · en 1 asunto». «Tarea borrada: Comprobar el DNI · en 2 asuntos». «Dato añadido: Fecha de la ausencia · en 2 asuntos». «Plantilla usada: Citación a la familia · en 1 asunto».
- Debajo de cada línea, los asuntos donde pasó, cada uno con su nombre, quién y el día, y un enlace que abre ese asunto.
- Cada línea lleva dos botones:
  - **«Pasar a la guía»**: tarea añadida, la añade a la guía al final; frase cambiada, pone la frase nueva en esa tarea de la guía; tarea borrada, la quita de la guía; dato añadido, el tipo pasa a tener ese dato; plantilla usada, la plantilla queda también en ese tipo. Una tarea añadida o cambiada queda elegida a la derecha para ajustarla ahí mismo (su papel, su «Solo si», su «Cómo se hace»). La línea sale de la lista.
  - **«Dejarlo en su asunto»**: no cambia nada y la línea sale de la lista.
- Lo que se pasa a la guía sigue las reglas de siempre: una tarea añadida a la guía llega también a los asuntos abiertos del tipo; cambiar o quitar una tarea de la guía no los toca.
- **Lo que desaparece**, solo en los asuntos de lista de tareas:
  - «+ Añadir campo» ya no pregunta «¿Dónde se guarda?»: el dato se queda siempre solo en el asunto (con su marca «solo aquí») y va al repaso;
  - el ⋮ de un dato «solo aquí» ya no tiene «Pasar al tipo».
- Se queda como está «⋯» › «Cambiar la guía…» de la cabecera del asunto.

## Pantalla de prueba
- Sin pantalla: es una lista con dos botones dentro de dos pantallas que ya existen; lo que se ve está escrito arriba (Francisco: «1»).

## Qué NO se hace en esta tarea
- Los asuntos con hitos: siguen con su casilla de llevar los cambios a la guía.
- Los 14 tipos largos, uno a uno: idea 825, después de la fila 787.

## Notas técnicas de Claude
- Necesita la fila 787 (regla «una sola cosa abierta» de `docs/PLAN-2026-11.md`).
- Leer antes `docs/701-GUIA-COMO-LISTA-DE-TAREAS.md` y `docs/737-GUIA-A-TODA-LA-PANTALLA.md`.
- Los cambios se apuntan al hacerlos, no se calculan después comparando con la guía (la guía cambia y la comparación mentiría). Un fichero nuevo en `_GESTOR` (nombre y forma, los decide la sesión), guardado siempre por `ColaGuardado.poner`; cada cambio con tipo, clave del asunto, clase de cambio, texto antes y después, `origenGuia` si viene de la guía, quién y día; repasado, con quién, cuándo y qué se eligió (no se borra).
- Dónde se hacen hoy: añadir, cambiar y borrar tarea, `js/hitos-guion-marcar.js` (`anadirGuionPropio`, `cambiarGuionPropioTexto`, `borrarGuionPropio`) llamados desde `js/asunto-sin-hitos.js`; las tareas de la guía llevan `origenGuia` (`js/asunto-sin-hitos-guia.js`). Borrar una tarea «solo aquí» que ya estaba apuntada como añadida no es un cambio nuevo: quita el apuntado si no está repasado. Cambiar dos veces la frase de la misma tarea deja un solo cambio, con la última frase.
- Dato añadido: `js/campo-desde-el-asunto.js` (y `js/donde-se-guarda.js`); en un asunto de lista de tareas se guarda directo en `ficha.camposPropiosDelAsunto` sin el bloque «¿Dónde se guarda?», y sin «Pasar al tipo» en su ⋮ (también el de `js/campos-de-hito.js` si sale en estos asuntos). Asuntos con hitos: sin cambios.
- Plantilla usada: `GenerarEnviarCabecera.otraPlantilla` (`js/generar-enviar-cabecera.js`), también desde la tarea de papel (`js/tarea-papel-pintar.js`). «Pasar a la guía» la cuelga del tipo como se cuelga hoy una plantilla de documento de un tipo (`Plantillas.documentosDeTipo`, una fila en `documentos` por tipo).
- Editor: `js/guia-sin-hitos.js` (lista a la izquierda, tarea a la derecha). Tarjetas de tipos: `App.tarjetaTipoAjustes` (`js/ajustes.js`). Ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; un módulo nuevo se engancha por un punto previsto, no envuelve.
- Juego de datos de demostración: algunos cambios de cada clase en un tipo sin hitos, con dos iguales en asuntos distintos (`docs/CASOS-DE-PRUEBA.md`).

## Cómo lo comprueba el segundo revisor
- En un asunto de lista de tareas, añadir una tarea, cambiar la frase de una de la guía y borrar otra de la guía: en el editor de la guía de su tipo salen las tres líneas.
- La misma tarea añadida en dos asuntos sale en una sola línea con «en 2 asuntos» y los dos asuntos debajo, con quién y el día.
- Marcar una tarea hecha, ponerla «Esperando a…» o anotarla no crea ninguna línea; una tarea que no sale por su «Solo si» tampoco.
- En un asunto de lista de tareas, «+ Añadir campo» no pregunta «¿Dónde se guarda?»; el dato sale con «solo aquí», su ⋮ no tiene «Pasar al tipo» y en el repaso sale «Dato añadido».
- En un asunto con hitos, «+ Añadir campo» abre la ventana de elegir campo con el desplegable «Para» abajo, que ofrece «Solo este asunto» y también «Los siguientes: …», y no se apunta nada.
- Generar un papel con «Otra plantilla…» crea la línea «Plantilla usada».
- La tarjeta del tipo en Ajustes › Tipos de asunto dice «N cambios por repasar» con el número de líneas; un tipo sin cambios no dice nada. Inicio no enseña ningún aviso nuevo.
- La línea «Cambios hechos en los asuntos (N)» del editor solo sale si hay cambios; al pulsarla, la derecha enseña la lista.
- «Pasar a la guía» en cada clase: la tarea entra al final de la guía y queda elegida a la derecha; la frase cambia en la guía; la tarea borrada desaparece de la guía; el dato pasa a ser del tipo; la plantilla sale en «Generar documento ▾» de un asunto nuevo del tipo. En todos, la línea desaparece y el número de la tarjeta baja.
- Una tarea pasada a la guía sale en un asunto abierto del tipo; una frase cambiada o una tarea quitada de la guía no cambian los asuntos abiertos.
- «Dejarlo en su asunto» quita la línea y la guía queda igual.
- El enlace de cada asunto abre ese asunto.

## Qué mirar al terminar
- Claude, con Chrome en la dirección de prueba: en un asunto de lista de tareas, añadir una tarea; después abrir la guía de su tipo y ver la línea del cambio.
- Pasar ese cambio a la guía y ver que la tarea ya está en la guía.

## Revisión y respuestas durante el trabajo
- (3-dic-2026, revisor 1 RECHAZADA) Punto del asunto con hitos: no vio el desplegable «Para» de la ventana de elegir campo; el comportamiento de los asuntos con hitos no ha cambiado (lo comprueba `cambios-asuntos`, punto 25). Se aclara el texto del punto y se llama a un revisor nuevo.
