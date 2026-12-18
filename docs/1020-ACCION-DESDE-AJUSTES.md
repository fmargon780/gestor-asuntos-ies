# 1020 — Las acciones de la tarea, también desde la guía de Ajustes

**Título llano:** Poner acciones a las tareas desde la guía de Ajustes, igual que desde el asunto
**Para qué:** que la guía de un tipo se pueda completar entera desde Ajustes, con las mismas acciones y de la misma forma que dentro de un asunto con «Guía» encendida, y llevarla desde ahí a los asuntos abiertos del tipo.

## Lo que escribió Francisco
Aviso de soporte del 18-dic-2026, 14:03, pantalla «Ajustes de un tipo de asunto» (fila 1019; aviso: https://drive.google.com/file/d/1BeQBNfk6mDisKNfBtoqJOMM_FjHos2HW/view?usp=drivesdk; captura: https://drive.google.com/file/d/17Spkhh8ZfsReNuK8LHZwVvYsVxEZMg5O/view?usp=drivesdk, la guía de «AITE - PAGO AL BENEFICIARIO» abierta desde Ajustes, con la tarea 1 elegida y sin «+ Acción»):

> «¿Cómo puedo añadir en la guía una acción si he accedido desde los tipos de asuntos. Desde un asunto vivo si me da la opción, pero desde aquí no.»

En la conversación, al saber que la pantalla grande se dejó sin acciones a propósito (fila 923, «Qué NO se hace»): «Opto por [diseñarlo ahora] y porque las cosas iguales se hagan iguales aunque se acceda de distinto lugar.» Después eligió la opción 1: con el botón para llevar la guía a los asuntos abiertos desde Ajustes.

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- **Un solo modo de poner una acción, en los dos sitios.** La pantalla grande de la guía de un tipo «sin hitos» (Ajustes del tipo, y «⋯» › «Cambiar la guía…») ofrece en cada tarea lo mismo que el asunto con «Guía» encendida: «+ Acción», con el mismo panel, las mismas acciones, las mismas preguntas y las mismas respuestas.
- **Dónde sale.** A la derecha, en la tarea elegida, en el sitio donde hoy está «Papel». Una tarea **sin acción ni papel** enseña el botón «+ Acción». Al pulsarlo sale el panel «¿Qué acción lleva esta tarea?», con los dos bloques «Con un documento» y «Sin documento» y la línea «No encuentro la acción que necesito» (que avisa por «Soporte» igual que en el asunto). Elegida una, salen su nombre, su línea y sus preguntas con todas sus respuestas, y los botones «Cambiar de acción» y «Quitar la acción».
- **Una tarea que ya lleva acción** (puesta desde un asunto o desde aquí) la enseña a la derecha con sus respuestas, y se cambia ahí mismo. En la lista de la izquierda lleva una marca con el nombre de la acción y, si la tiene, su documento: por ejemplo «Registrar · CERTIFICADO», como hoy la marca 📄 del papel.
- **Desaparecen para las tareas nuevas el desplegable «Papel» y la casilla «Copia a otra carpeta el papel de la tarea de encima».** Las acciones hacen lo mismo («Añadir documento», «Generar», «Poner a la firma», «Registrar», «Enviar», «Copiar a otra carpeta»…), como en el asunto. Una tarea que **ya tiene** papel o la casilla marcada los sigue enseñando y funcionando igual que hoy (por ejemplo «Guardar el recibí firmado» con «AITE-RECIBÍ GENÉRICO»); en ella no sale «+ Acción», igual que en el asunto. Si en esa tarea se quita el papel (se elige el vacío del desplegable) o se desmarca la casilla, el desplegable y la casilla desaparecen y sale «+ Acción».
- **Todo lo demás de la tarea sigue igual:** frase, «Cuándo se hace», «Después se espera a», «Cómo se hace», subir, bajar, quitar, rótulos y el mapa.
- **Se guarda como todo lo de esta pantalla:** lo elegido en el panel se apunta en la guía de la pantalla al momento (el mapa y la marca de la izquierda cambian enseguida), pero llega a la guía del tipo solo al pulsar «Guardar». «Cancelar» lo descarta. «Guardar» hace lo mismo que hoy con los asuntos abiertos (las tareas añadidas les llegan; lo cambiado, también la acción, no les llega).
- **El botón para llevar la guía a los asuntos abiertos.** En la cabecera, junto a «Guardar», sale **«Guardar y llevar a los asuntos abiertos»**. Como «Guardar» cierra la pantalla, este botón guarda y lleva en un solo paso. Antes, una ventana de confirmación: «Se guardará la guía y se pondrán al día los <N> asuntos abiertos de <TIPO>: sus tareas sin hacer con la guía de ahora (la frase, la acción, el «Cuándo se hace» y el orden). Las tareas ya hechas no se tocan, ni las que son «solo aquí» de cada asunto. Se añaden las tareas que les falten.», con los botones **«Guardar y llevar»** y **«Ahora no»** («Ahora no» vuelve a la pantalla sin guardar nada). Al terminar se cierra la pantalla y sale el mismo aviso que en la fila 1018: verde «La guía ha llegado a <N> asuntos abiertos.», con «En <M> ya estaba al día.» si hace falta, o ámbar con el nombre de los que no se han podido poner al día. Si no hay asuntos abiertos del tipo, el botón sale apagado con la nota «No hay asuntos abiertos de este tipo». En «solo consultar» y para un directivo, no sale (como el de la 1018).
- **Lo que se pone al día en cada asunto es exactamente lo de la fila 1018**, con la misma pieza: aquí se usa, no se programa otra.

## Pantalla de prueba
- Sin pantalla: el panel de la acción es el mismo que ya existe en el asunto, y lo nuevo de la pantalla grande está descrito arriba.

## Qué NO se hace en esta tarea
- Poner en el asunto con «Guía» encendida lo que hoy solo tiene la pantalla grande («Cómo se hace», «Después se espera a», rótulos).
- Igualar la regla de qué llega solo a los asuntos abiertos al pulsar «Guardar» (en la pantalla grande llegan las tareas añadidas; desde el asunto, nada).
- Convertir en acciones los papeles y las casillas de copiar que ya existen en las guías.
- Cambiar nada de las guías con hitos ni de su editor.

## Notas técnicas de Claude
- Necesita la fila 1018 publicada: su función para llevar la guía a los asuntos abiertos (`llevarALosAbiertos` o como haya quedado) es la pieza que usa el botón nuevo. Si esa función recibe el asunto actual para excluirlo, hacerla aceptar «ninguno» en vez de copiarla.
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`, `docs/923-LA-TAREA-CON-SU-AYUDA.md`, `docs/942-ACCIONES-DE-BOTON-Y-VENTANA.md`, `docs/1018-LLEVAR-LA-GUIA-A-LOS-ASUNTOS-ABIERTOS.md` y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- El editor de la pantalla grande es `js/guia-sin-hitos.js` (276 líneas; lo nuevo va en un fichero nuevo apuntado en su `js/cargar-piezas-N.js` si no cabe por debajo de 400). Hoy `pintarDetalle` pinta el desplegable de papel (`TareaPapelPintar.selectorHTML`) y la casilla de copiar (`gsh-d-copiar`); `limpias` ya conserva `ayuda` al guardar; `marcasHTML` no pinta la acción.
- El panel es el de `js/ayudas-tarea-editor.js` (`panelHTML`, `enganchar`, `ponerAyuda`, `guardarCampo`, `quitarAyuda`). Hoy guarda al momento con `AsuntoGuiaEncendida.cambiarGuia(a, mutar)` y repinta con `AsuntoSinHitos.repintar()`. Hacer que reciba de quien lo usa cómo se cambia la tarea y cómo se repinta (en la pantalla grande: cambiar el objeto de `tareas` en memoria y `pintarTodo`), sin copiar el panel ni sus preguntas. El asunto tiene que seguir igual que hoy.
- Las preguntas usan `a` para el tipo (`tipoDe(a)`), las plantillas (`AyudasTarea.plantillasDe(a, doc)`), `AccionesDatosEditor.preguntaHTML`, `AvisarPorCorreo.preguntaHTML` y el aviso de «No encuentro…». En la pantalla grande no hay asunto: pasar uno mínimo con el tipo (`{ ficha: { tipo } }`) y comprobar en cada una que no necesita más del asunto; si alguna lo necesita, que enseñe todas sus respuestas, sin las que dependan de un asunto concreto.
- Los ids de las tareas de la pantalla grande son los de la guía (`GuiasGuion.nuevoId`), los mismos que usa el asunto: un panel abierto (`abiertas[gid]`) en un sitio no debe abrirse solo en el otro; vaciar ese estado al abrir y cerrar la pantalla grande.
- El botón de la cabecera: `U.preguntar` se cierra con «Guardar» (`cuadro-aceptar`). Para «Guardar y llevar», resolver con un valor que diga que hay que llevarla, y que quien llama a `GuiaSinHitos.editar` (Ajustes del tipo y «Cambiar la guía…») guarde como hoy y después llame a la pieza de la 1018 con la ventana de trabajando (`CuadroTrabajando`).
- Demostración y `docs/CASOS-DE-PRUEBA.md`: un tipo «sin hitos» con al menos tres asuntos abiertos, una tarea sin acción, una con acción y una con papel antiguo.
- Pruebas: abrir la guía desde Ajustes; poner «Registrar» con su documento y su libro a una tarea sin acción; guardar; la guía del tipo la lleva y un asunto abierto del tipo no la tiene; con «Guardar y llevar» la tienen todos los abiertos, una tarea hecha no cambia y un asunto cerrado no cambia; la tarea con papel antiguo sigue con su papel y sin «+ Acción»; una tarea nueva no ofrece «Papel» ni la casilla de copiar; «Cancelar» no guarda la acción; el panel del asunto con «Guía» encendida sigue funcionando como antes. Línea en `js/novedades.js`.
- **Reglas de negocio que esta fila deja puestas al día en el mismo commit:** en `docs/reglas-negocio/guias.md`, «El editor», la línea «La guía se cambia en dos sitios» ya dice lo de esta fila (lo subió Claude con la fila PENDIENTE); comprobar que sigue siendo verdad al terminar. En `docs/923-LA-TAREA-CON-SU-AYUDA.md`, «Qué NO se hace», debajo de «Poner la ayuda desde la pantalla grande de la guía: no se toca», añadir «Desde el 18-dic-2026 (fila 1020) sí se pone; ver `docs/1020-ACCION-DESDE-AJUSTES.md`». `docs/CONTEXTO-CORTO.md` y `docs/contexto/HITOS-Y-GUIAS.md`, solo si hablan de esto.

## Cómo lo comprueba el segundo revisor
- En `?demo=1&auto=1`, Ajustes del tipo «sin hitos» de la demostración → su guía a toda la pantalla: la tarea elegida sin acción ni papel enseña «+ Acción» y no enseña «Papel» ni «Copia a otra carpeta el papel de la tarea de encima».
- «+ Acción» abre «¿Qué acción lleva esta tarea?» con los bloques «Con un documento» y «Sin documento» y «No encuentro la acción que necesito».
- Elegir «Registrar»: salen sus preguntas; al contestarlas, la tarea de la izquierda lleva la marca con la acción y el documento, y el mapa se vuelve a dibujar.
- «Cambiar de acción» enseña otra vez la lista; «Quitar la acción» la quita y vuelve «+ Acción».
- Una tarea con papel antiguo sigue enseñando su papel y su recorrido, sin «+ Acción».
- «Cancelar» y volver a abrir: la acción no está. Ponerla otra vez y «Guardar»: al volver a abrir, está.
- Abrir un asunto abierto de ese tipo: esa tarea no tiene la acción. Volver a la guía de Ajustes y pulsar «Guardar y llevar a los asuntos abiertos»: la ventana dice cuántos asuntos; «Ahora no» no guarda nada; «Guardar y llevar» cierra la pantalla y da el aviso verde; el asunto ya tiene la acción en esa tarea, y una tarea hecha sigue como estaba.
- En un asunto con «Guía» encendida, «+ Acción» sigue funcionando como antes.
- Con «solo consultar», el botón «Guardar y llevar a los asuntos abiertos» no sale.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: lo de la lista del revisor.
- Francisco, en el instituto: abrir desde Ajustes la guía de «AITE - PAGO AL BENEFICIARIO», poner una acción a «Pedir a la familia el número de cuenta» y pulsar «Guardar y llevar a los asuntos abiertos». Lo hace él cuando le venga bien; no bloquea la fila.

## Revisión y respuestas durante el trabajo
(Lo escribe la sesión que programe la fila.)
- 18-dic-2026, revisor independiente en local (`?demo=1&auto=1&aula=1`): APROBADA a la primera. Puntos 1 a 8 y las tres fijas: coincide. Punto 9 («solo consultar» sin el botón): no lo he podido ver (con la casilla de Ajustes la demostración se recarga en blanco; lo cubre la prueba `accion-desde-ajustes`, que fuerza «solo consultar»).
- Decisión técnica: la pantalla grande es una ventana; abrir otra encima la cierra y se perdería lo escrito. Por eso la confirmación de «Guardar y llevar» es una capa dentro de la propia pantalla, y en la pantalla grande crear un dato nuevo o un concepto de precios que no existe da un aviso ámbar («créalo desde un asunto con «Guía» encendida»). Nada de eso lo pedía el texto: si Francisco lo quiere de otra forma, es una idea nueva.
- Diferencias vistas: la cabecera enseña el aviso amarillo «Cambios hechos en los asuntos» (ya existía, fila 824). Soto Lara de la demostración es un asunto con hitos y no entra en la cuenta.

