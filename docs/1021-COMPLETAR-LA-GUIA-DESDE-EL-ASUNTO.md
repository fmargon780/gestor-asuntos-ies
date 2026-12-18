# 1021 — «Cómo se hace», «Después se espera a» y rótulos, también desde el asunto

**Título llano:** Completar cada tarea de la guía desde el asunto, igual que desde Ajustes
**Para qué:** que, con «Guía» encendida dentro de un asunto, cada tarea se pueda completar con lo mismo que en la guía abierta desde Ajustes («Cómo se hace», «Después se espera a» y los rótulos), sin tener que ir a Ajustes para terminarla.

## Lo que escribió Francisco
18-dic-2026, al diseñar el aviso de la fila 1019 (las acciones desde Ajustes, fila 1020): «que las cosas iguales se hagan iguales aunque se acceda de distinto lugar». Al enseñarle lo que la guía de Ajustes deja hacer y la del asunto no, eligió diseñarlo en esa misma conversación y aprobó la propuesta (opción 1).

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- **Solo con «Guía» encendida.** Con «Guía» apagada, el asunto se ve y funciona como hoy (también la ⓘ de «Cómo se hace», que sigue desplegando el texto sin dejar escribirlo). En «solo consultar», para un directivo y en un asunto cerrado no sale nada de esto, como hoy el interruptor.
- **Dos botones más bajo la frase de cada tarea de la guía**, en la misma línea que el botón de «Cuándo se hace» («Siempre» o «Solo si…») y con su mismo aspecto: **«Cómo se hace»** y **«Después se espera a: <quién>»** («Nadie» si no espera a nadie). Cuando no están vacíos salen resaltados, como hoy el de «Cuándo se hace» cuando no es «Siempre».
- **«Cómo se hace»** abre debajo de la tarea, sin ventana, el mismo cuadro de texto que en Ajustes, con el ejemplo «Explicación, pasos, ruta de Séneca o normativa». Se guarda al salir del cuadro. Dejarlo vacío lo quita. Pulsar otra vez el botón lo cierra.
- **«Después se espera a»** abre debajo de la tarea la misma lista que en Ajustes («Nadie», «Familia», «Tercero», los responsables del centro…). Se guarda al elegir y se cierra.
- **Los rótulos se escriben en su franja:** con «Guía» encendida, la franja del rótulo es un campo de texto que se escribe como la frase de una tarea, con sus flechas para subir y bajar y su cruz para quitarlo. Un rótulo se ve aunque las tareas de su grupo estén en gris (de otros casos). Junto a «+ Añadir tarea» sale **«+ Añadir rótulo»**, que pone uno nuevo, vacío y con el cursor dentro, al final de la lista. Un rótulo que se deja sin texto no se guarda.
- **Todo se guarda al momento**, como lo demás con «Guía» encendida: en la guía del tipo, y este asunto se pone al día. A los demás asuntos abiertos se lleva con el botón de la fila 1018.
- **No se añaden al asunto ni «Papel» ni la casilla «Copia a otra carpeta»:** desde la fila 1020, en los dos sitios el documento de una tarea nueva se pone con una acción.

## Pantalla de prueba
- Sin pantalla: cada pieza ya existe en la guía de Ajustes y se trae al asunto, con el aspecto de los botones que ya hay bajo cada tarea.

## Qué NO se hace en esta tarea
- «Cuándo se hace» con dos datos a la vez: hoy no se puede poner en ningún sitio (solo se enseñan y respetan las que dejaron guías antiguas). No se añade.
- La regla de qué llega solo a los asuntos abiertos al guardar: fila 1022.
- Deshacer el último cambio de la guía: idea 1023.
- Cambiar nada con «Guía» apagada, ni en los asuntos con hitos.

## Notas técnicas de Claude
- Necesita la fila 1018 publicada (toca `js/asunto-guia-encendida.js`, que cambia la 1018, y el texto de arriba nombra su botón).
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`, `docs/922-INTERRUPTOR-GUIA-EN-EL-ASUNTO.md`, `docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md`, `docs/706-ROTULOS.md`, `docs/707-COMO-SE-HACE.md`, `docs/785-DESPUES-SE-ESPERA-A.md` y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- El botón de «Cuándo se hace» bajo la tarea es `AsuntoGuiaCuando.debajoHTML` (`js/asunto-guia-cuando.js`, clase `agc-boton`); los dos nuevos, con el mismo aspecto y en la misma línea, en un fichero nuevo (por ejemplo `js/asunto-guia-mas.js`) apuntado en su `js/cargar-piezas-N.js`; ficheros por debajo de 400 líneas.
- Guardar con `AsuntoGuiaEncendida.cambiarGuia(a, mutar)`, como la frase y la acción. Comprobar que `cambiarGuia` copia a la guía y que `ponerAlDia` lleva al asunto `comoSeHace` y `esperaA` (si no, añadirlos ahí, sin copiar la función).
- «Después se espera a»: reutilizar `GuiaEsperaA` (`opciones`, `selectorHTML`, `limpiar`, `etiqueta`), no hacer otra lista. Lo que hace el asunto con ello (`js/espera-despues.js`) no cambia.
- Rótulos: `lineas(a)` ya trae los rótulos (`rotulo: true`) y `js/asunto-sin-hitos.js` pinta la franja `ash-rotulo` solo delante de la primera tarea a la vista de su grupo. Con «Guía» encendida hay que pintar cada rótulo de la guía en su sitio (también si su grupo está en gris o vacío) como campo editable con ↑, ↓ y ✕, y «+ Añadir rótulo» junto a «+ Añadir tarea». Al mover un rótulo se mueve solo él (las tareas de debajo cambian de grupo, como en Ajustes).
- Un rótulo nuevo que no llega a tener texto no se guarda (`GuiasGuion.normalizar` ya quita lo vacío; comprobarlo).
- Demostración y `docs/CASOS-DE-PRUEBA.md`: un asunto de lista de tareas con una tarea con «Cómo se hace», una con «Después se espera a: Familia» y un rótulo con dos tareas debajo.
- Pruebas: con «Guía» encendida, escribir «Cómo se hace» en una tarea; elegir «Familia» en «Después se espera a» de otra; escribir un rótulo nuevo, subirlo y cambiarle el texto; quitar otro. Todo queda en la guía del tipo (abrirla desde Ajustes y verlo) y en el asunto. Con «Guía» apagada no sale ningún botón nuevo y la ⓘ sigue igual. Un asunto nuevo del tipo nace con todo ello. Hacer la tarea con «Después se espera a: Familia» la deja esperando, como desde Ajustes. Línea en `js/novedades.js`.
- **Reglas de negocio que esta fila deja puestas al día en el mismo commit:** en `docs/reglas-negocio/guias.md`, «El editor», la línea «La guía se cambia en dos sitios» ya lo dice (lo subió Claude con la fila PENDIENTE); en «”Cómo se hace” va dentro de la tarea», la frase «Una tarea añadida en el asunto no lo lleva: para eso está «Anotar»» se refiere a las tareas «solo aquí» y se queda, y comprobar que el resto sigue siendo verdad. En `docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md` y en el comentario de `js/asunto-guia-cuando.js`, la frase «Condiciones con dos datos a la vez: … ponerlas sigue en la pantalla grande de la guía» no es cierta (la pantalla grande tampoco las pone): cambiarla a «ponerlas no se puede en ningún sitio».

## Cómo lo comprueba el segundo revisor
- En `?demo=1&auto=1`, abrir un asunto de lista de tareas y encender «Guía»: bajo cada tarea de la guía, junto a «Siempre» o «Solo si…», salen «Cómo se hace» y «Después se espera a: Nadie» (o el nombre).
- «Cómo se hace» abre un cuadro de texto con el ejemplo «Explicación, pasos, ruta de Séneca o normativa»; escribir y salir: el botón queda resaltado; volver a entrar en el asunto: el texto sigue.
- «Después se espera a» abre la lista con «Nadie» y «Familia» entre otras; elegir «Familia»: el botón dice «Después se espera a: Familia».
- Las franjas de los rótulos se pueden escribir, subir, bajar y quitar; «+ Añadir rótulo» pone uno nuevo al final.
- Abrir la guía de ese tipo desde Ajustes: tiene el «Cómo se hace», el «Después se espera a» y los rótulos puestos desde el asunto.
- Apagar «Guía»: no sale ninguno de los botones nuevos; la ⓘ junto a la frase despliega el «Cómo se hace» sin dejar escribirlo.
- Marcar hecha la tarea con «Después se espera a: Familia»: queda esperando a la familia.
- Con «Guía» encendida, ni bajo las tareas ni junto a «+ Añadir tarea» sale «Papel» ni «Copia a otra carpeta». (Con «Guía» apagada sigue saliendo, junto a «+ Añadir tarea», el desplegable «Sin papel / Papel: …» de la fila 703: es lo de siempre y no se toca.)
- La demostración de esta fila se abre en `?demo=1&auto=1&completar=1` (asunto de lista de tareas).

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: lo de la lista del revisor.
- Francisco: nada obligado; la próxima vez que complete una guía desde un asunto, usarlo.

## Revisión y respuestas durante el trabajo
- 18-dic-2026, Claude (chat), al desatascar: el segundo rechazo del revisor fue solo por «no sale Papel» mirado con «Guía» apagada, donde el desplegable de la fila 703 sale como siempre (`js/asunto-sin-hitos.js`, solo si la guía no está encendida). La línea de la lista no decía «con Guía encendida»; se aclara arriba y se pasa un revisor nuevo, desde cero.
- 18-dic-2026, Claude (chat): pasada completa en verde (537 de 537; cinco al segundo intento, ninguna de esta fila). Revisor nuevo: APROBADA. Vio dos cosas de aspecto fuera de la lista, que no se arreglan en esta fila: el bloque «Dónde se hace» de cada tarea sale con letra grande y sin el estilo del resto, y si la ⓘ estaba desplegada al encender «Guía», el «Cómo se hace» se ve dos veces (en el cuadro y debajo).
