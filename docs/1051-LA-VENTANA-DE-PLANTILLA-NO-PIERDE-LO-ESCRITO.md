# 1051 — La ventana de plantilla no pierde lo escrito

**Título llano:** No perder lo escrito en una plantilla si falta un dato
**Para qué:** que olvidar un dato, o un fallo al guardar, no obligue a escribir otra vez una plantilla de documento o el texto de un correo.
**Partes:** No perder lo escrito en una plantilla si falta un dato · Decir dónde se hace una tarea también desde Ajustes · Que la app diga la verdad sobre las plantillas en PDF · Que se vean todos los botones de la lista de personas de un grupo · Corregir la frase del correo que dice esperando a el tercero · Que la persona de un documento salga en el asunto nada más guardarlo

## Lo que escribió Francisco
No lo escribió él. De la idea 1044, vista por el segundo revisor de la fila 1042:
> en «+ Nueva plantilla», si falta un dato obligatorio, el cuadro se cierra y se pierde lo escrito

Las plantillas de correo las añadió Claude al diseñar el tema 1045, y Francisco aceptó que entraran («1»).

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)
- Vale para las dos ventanas, la de plantilla de documento y la de plantilla de correo, al crear («Crear») y al cambiar («Guardar»), se abran desde donde se abran.
- Si falta un dato obligatorio al pulsar «Crear» o «Guardar», la ventana **sigue abierta con todo lo escrito** y el aviso dice **qué falta**, solo lo que falta: «Falta el tipo de documento.», «Faltan el nombre y el fichero.». El cursor va al primero que falta.
- Si el guardado falla, la ventana también sigue abierta con lo escrito, y sale el aviso rojo de siempre con el motivo.
- Se cierra solo cuando se ha guardado, o con «Cancelar».
- Los datos obligatorios son los de hoy: nombre, tipo, fichero y tipo de documento en las de documento; nombre, tipo (salvo en las generales) y texto en las de correo.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Otras ventanas de la app que se cierran igual (añadir una persona a un cargo, excluir una candidatura): no se han pedido.

## Notas técnicas de Claude
- Reproducido el 22-dic-2026 en `?demo=1&auto=1&pdf=1`, a 1400 px: en las dos pestañas de «Plantillas», «+ Nueva plantilla», escribir solo el nombre y «Crear»: `#capa` se cierra y sale el aviso.
- Causa: `abrirCuadroDePlantillaDoc` (`js/plantillas-documento-ajustes.js`) y `abrirCuadroDePlantilla` (`js/plantillas-ajustes.js`) esperan a que `U.preguntar` se resuelva, que ya ha cerrado, y luego llaman a `guardar` / `guardarCuadro`, que comprueban y devuelven true o false.
- Pieza común pequeña (no ampliar `js/util.js`, que pasa de 400 líneas): tras `U.preguntar`, sustituir el `onclick` de `#cuadro-aceptar` por uno que apague el botón, llame a guardar y solo si devuelve true ejecute el `onclick` original; si no, vuelva a encender el botón. El botón queda encendido al terminar, porque es el mismo para todos los cuadros. Evita la doble pulsación.
- Ojo con el orden: `alGuardar` se llama hoy dentro de guardar, con el cuadro ya cerrado; ahora correría con el cuadro abierto. Comprobar que ningún `alGuardar` abre otro cuadro ni depende de que esté cerrado (`js/generar-enviar-cabecera.js`, `js/plantillas-pantalla.js`, `js/comunes-ventana-nuevo.js`, `js/comunes-cambiar.js`); si alguno lo necesita, llamarlo tras cerrar.
- `cuadro-pcp` se quita al cerrar de verdad, también con «Cancelar».
- Las funciones de guardar las usa también `js/guias-plantilla-nueva.js`, que ya conserva lo escrito: gana el texto exacto del aviso y no cambia en lo demás. `js/plantillas-ajustes.js` pasa de 400 líneas: no alargarlo.
- Pruebas: caso nuevo para cada ventana (falta un dato; se completa y se guarda una sola vez; falla el guardado; «Cancelar») y pasar `formularios-pdf`, `plantillas-pantalla`, `plantilla-correo-pantalla`, `otra-plantilla-y-nueva`, `editor-de-la-guia-plantilla` y `comunes-ventanas`.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración: en las dos ventanas, escribir el nombre y pulsar «Crear»; comprobar que siguen abiertas, que dicen lo que falta y que al completarlo se guarda una sola plantilla. Lo mismo con «Cambiar».
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (22-dic-2026, Claude Code; tarea pequeña, comparado por la sesión con Chromium en la demostración, a 1400 px)
- Las dos ventanas, al crear y al cambiar: coincide.
- Falta un dato: sigue abierta con lo escrito, dice solo lo que falta y pone el cursor en el primero: coincide.
- Falla el guardado: sigue abierta, con el aviso rojo y el motivo: coincide (fallo provocado en la prueba).
- Se cierra solo al guardar o con «Cancelar»; no hay doble guardado: coincide.
- Los botones «Crear» y «Cancelar» quedan apagados mientras guarda.
