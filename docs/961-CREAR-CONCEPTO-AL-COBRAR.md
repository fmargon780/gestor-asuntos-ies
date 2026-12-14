# 961 — Crear el concepto al cobrar

**Título llano:** Crear en el momento un concepto que aún no está en la lista de precios, desde la ventana «Cobrado»
**Para qué:** que todo lo que se cobra quede con un concepto de la lista y su precio, sin salir a Ajustes, y que se puedan meter con Diego los precios reales.
**Partes:** tercera parte del tema «Tanda de arreglos de diciembre» (918).

## Lo que escribió Francisco

Dicho el 12-dic-2026 (fila 945):

> cuando elijamos la acción cobrar la app nos ofrezca la posibilidad de elegir uno de los conceptos creados y/o la de crearlo en el momento

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)

- Hoy, en «Cobrado», un concepto escrito que no está en la lista se guarda como texto, con el precio vacío y sin aviso.
- Desde ahora, al escribir un concepto que no está en la lista (por ejemplo «Fotocopia compulsada»), debajo de la casilla sale «"Fotocopia compulsada" no está en la lista de precios» y el botón «Crearlo».
- «Crearlo» abre la ventana «Nuevo concepto» (la de Ajustes) con el nombre ya escrito y «Vale desde» con la fecha del cobro; avisa si hay uno parecido, como hoy.
- Al crearlo, se vuelve a «Cobrado» con ese concepto elegido, su precio puesto y el importe calculado.
- Si se pulsa «Cobrado» con un concepto que no existe, no se guarda nada: la frase se pone en rojo y pide elegir uno de la lista o crearlo.
- Un cobro sin concepto se sigue pudiendo guardar: ningún dato del cobro es obligatorio.
- Después de esta tarea, Francisco y Diego meten los precios reales (paso aplazado de la fila 943).

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- No cambia la pregunta «¿Qué se cobra?» de la guía (ya deja crear).
- No se toca el aviso de parecidos (plurales y palabras partidas, observación del revisor de la fila 943).

## Notas técnicas de Claude
- `js/cobrar-ventana.js`: en `proponerPrecio` (oninput/onchange de `#cv-concepto`), si el texto no está vacío y `conceptoElegido()` es null, pintar la línea y el botón; al pulsarlo, `PreciosVentana.nuevoConcepto({ nombre: texto, desde: fecha del cobro })` (añadir la opción `desde` a `nuevoConcepto`, que hoy pone siempre hoy); con el concepto devuelto, refrescar el `datalist`, poner su nombre en la casilla y llamar a `proponerPrecio`.
- La ventana «Nuevo concepto» tiene que salir por encima de «Cobrado» y devolver el foco (en la fila 943 una confirmación salió detrás de la ventana de precios).
- `aceptar()`: con texto y sin concepto de la lista, no cerrar; línea en rojo.
- Fichero por debajo de 400 líneas; si no cabe, pieza nueva `js/cobrar-concepto-nuevo.js` apuntada en su `js/cargar-piezas-N.js`.
- Prueba en `pruebas/cobrar-con-precios.mjs` (o nueva): concepto que no existe → línea y «Crearlo»; crearlo con precio → vuelve elegido con precio e importe; «Cobrado» con uno que no existe no guarda; sin concepto sí guarda.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En demostración, una tarea «Cobrar»: escribir un concepto nuevo; sale «no está en la lista de precios» con «Crearlo».
- Crearlo con un precio: vuelve a «Cobrado» con el precio y el importe puestos, y el concepto ya está en Ajustes → Precios de lo que se cobra.
- «Cobrado» con un concepto inventado no guarda.

## Revisión y respuestas durante el trabajo
