# 943 — Cobrar, con la lista de precios del centro

**Título llano:** Cobrar desde una tarea de la guía, con el precio que da la aplicación
**Para qué:** que al cobrar algo la aplicación proponga el precio vigente de ese concepto, calcule el importe por unidades y guarde la historia de cada precio para ver cómo evoluciona.
**Partes (tema 941):** 1) Acciones de botón y ventana, y la palabra «Acción» (fila 942) · 2) Cobrar, con la lista de precios (fila 943) · 3) Rellenar datos del asunto y Comprobar (fila 944)

## Lo que escribió Francisco
Idea 938: «Ayuda nueva «Cobrar o pagar»: apunta el importe.»
Durante el diseño (12-dic-2026): «Cobrar o pagar deben formar parte de una misma Ayuda o sería mejor, dividirla en dos??» (separadas) · «Cuando vayamos a cobrar algo, habría alguna forma de que la app nos diera el precio a cobrar para esa cosa?» · «Creo que el cobro por unidades es importante. También es importante que la lista de precios no sea estática, sino histórica, para saber como evolucionan los precios de un mismo concepto.»

## Lo que entendió Claude (acordado con Francisco el 12-dic-2026)

**La lista de precios del centro.** En Ajustes, con lo que es del centro, una lista nueva «Precios de lo que se cobra».
- Cada línea: un concepto y su precio de hoy (por unidad). Por ejemplo «Seguro escolar · 1,12 €», «Fotocopia · 0,10 €».
- «+ Nuevo concepto» pide el nombre, el precio y la fecha desde la que vale (hoy). Avisa si ya hay uno de nombre parecido.
- Al pulsar un concepto se ve su historia, una línea por precio: «desde el 01-09-2024 · 1,12 €», «desde el 01-09-2026 · 1,20 €». El nombre del concepto se puede cambiar.
- **«Nuevo precio»** añade una línea a la historia con el precio y la fecha desde la que vale. Subir un precio nunca borra el anterior.
- **Corregir un error:** una línea de la historia se puede cambiar o borrar solo mientras ningún cobro la haya usado; si ya la usó alguno, no se puede tocar (lo dice: «Ya se ha cobrado con este precio; añade un precio nuevo con su fecha») y se añade otra.
- **«Ya no se cobra»:** el concepto deja de ofrecerse al elegir, conserva su historia y se puede volver a activar. Borrar el concepto entero solo si ningún cobro lo ha usado.

**La acción «Cobrar»** (en el bloque «Sin documento» de «+ Acción»). Línea: «Propone el precio del concepto y apunta el cobro; se marca al pulsar «Cobrado».»
- Pregunta en la guía **«¿Qué se cobra?»**: el concepto se busca escribiendo entre los de la lista (los que se cobran); lo que no existe se crea ahí mismo con su precio y la fecha desde la que vale, avisando de los parecidos. Última respuesta: «Se elige en cada asunto».
- En el asunto, botón **«Cobrado»**: ventana con
  - **Concepto**: el de la guía; con «Se elige en cada asunto», se busca escribiendo ahí.
  - **Fecha**: hoy, se puede cambiar.
  - **Precio por unidad**: el vigente en la fecha del cobro (la línea de la historia con la fecha «desde» más reciente que no pase de la fecha del cobro). Si se cambia la fecha, se vuelve a proponer.
  - **Unidades**: 1.
  - **Importe**: unidades × precio, calculado al momento; se puede cambiar a mano antes de guardar.
  - **Forma**: Efectivo, Tarjeta, Transferencia. **Nota.**
  - «Guardar y marcar hecha» y «Cancelar». Ningún dato obligatorio: guardar en blanco deja la tarea hecha.
- Si el concepto no tenía precio en esa fecha (es posterior), la ventana lo dice («Sin precio en esa fecha») y deja el precio vacío para escribirlo.
- Al guardar, la tarea queda hecha con su línea verde y su línea en el Registro: «✔ Cobrados 0,30 € en efectivo · Fotocopia, 3 × 0,10 € · 12-dic-2026 · Francisco». Con una unidad: «✔ Cobrados 1,12 € en efectivo · Seguro escolar · …».
- **Lo cobrado no cambia nunca** al cambiar la lista: el cobro guarda en su asunto el concepto, las unidades, el precio por unidad y el importe.
- La casilla, «Falta: …», el resumen con «Guía» encendido y desmarcar a mano, como las demás acciones (fila 942).

## Pantalla de prueba
- No se pidió (Francisco eligió aprobar con la descripción, 12-dic-2026).

## Qué NO se hace en esta tarea
- Un listado o una suma de los cobros de todos los asuntos: no se pidió.
- Precios en Pagar: lo que se paga lo dice la factura; Pagar no usa esta lista.
- IVA en los cobros.

## Notas técnicas de Claude
- Necesita la fila 942: los bloques de «+ Acción», el cambio de palabra, la ventana parametrizada y la línea verde ya están; aquí solo se añade Cobrar.
- Fichero nuevo `_GESTOR/precios.json`: `{ version: 1, conceptos: [{ id, nombre, activo, precios: [{ id, desde (AAAA-MM-DD), precio (número) }] }], borrados: [ids] }`. Guardado por `ColaGuardado` como el resto de `_GESTOR`; una versión anterior de la app no lo toca. Seguir el patrón de `js/sitios.js` / `js/sitios-guardado.js` o del catálogo de material (`js/material-catalogo.js`) para leer, guardar y la ventana. Ajustes: con lo del centro (mirar dónde está «Sitios» o «Campos» en Ajustes › El centro).
- «Ya usado por un cobro»: el cobro guarda `precioId`; para saber si una línea está usada, mirar los asuntos abiertos y `Base.leer` para los cerrados (fila 334), no carpeta a carpeta. Si eso no es fiable, apuntar en la propia línea de precio `usado: true` al guardar el cobro.
- Lo apuntado: `guionHecho[<tarea>].hechoCon = { fecha, concepto, conceptoId, precioId, precio, unidades, importe, forma, nota, texto }`; `ayuda: { tipo: 'cobrar', concepto }` en la guía (conservarlo en `GuiasGuion.limpiarAyuda`).
- Importe: se escribe con coma decimal, se guarda como número, se enseña con dos decimales y «€» (`U` o lo que ya use `js/tarea-hecha.js`).
- Buscador del concepto: como el buscador de datos de `js/asunto-guia-cuando.js` (escribiendo, con aviso de parecidos con `ListaNuevo.parecido`), nunca un desplegable con todos.
- `docs/VOCABULARIO.md`: «Precios de lo que se cobra», «Nuevo precio», «Ya no se cobra», «Cobrado».
- Demostración: tres conceptos (uno con dos precios en la historia y uno usado por un cobro) y una tarea Cobrar; casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. Hijo de `docs/contexto/` al día.

## Cómo lo comprueba el segundo revisor
- En Ajustes está «Precios de lo que se cobra»; «+ Nuevo concepto» crea uno con precio y fecha y avisa de un nombre parecido.
- Al pulsar un concepto se ve su historia; «Nuevo precio» añade una línea sin borrar la anterior.
- Una línea no usada se puede cambiar y borrar; una usada por un cobro no, y lo dice.
- «Ya no se cobra» lo quita de la búsqueda y conserva su historia; se puede volver a activar.
- En «+ Acción», bloque «Sin documento», sale Cobrar con su línea; pregunta «¿Qué se cobra?», se busca escribiendo, se crea uno nuevo ahí mismo y tiene «Se elige en cada asunto».
- En el asunto, «Cobrado» propone el concepto y el precio vigente en la fecha; al cambiar la fecha a una anterior al último precio, propone el anterior.
- Unidades × precio da el importe; el importe se puede cambiar a mano.
- Concepto sin precio en esa fecha: «Sin precio en esa fecha» y precio vacío.
- Guardar en blanco deja la tarea hecha; con datos, la línea verde y el Registro dicen importe, forma, concepto y unidades × precio.
- Cambiar el precio en la lista después no cambia la línea del cobro ya hecho.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Escribir en «Precios de lo que se cobra» los precios reales del instituto.
- En un tipo que cobre algo, poner «Cobrar · <concepto>» a su tarea y apuntar un cobro.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (12-dic-2026, Claude Code) Hecha y publicada; segundo revisor APROBADA a la primera. Arreglado tras su informe: la confirmación de «Borrar el concepto» salía detrás de la ventana. Decide Claude: el aviso de parecidos no ve plurales («Fotocopias») ni palabras partidas; la ventana «Cobrado» deja guardar un concepto escrito que no existe (precio vacío, sin aviso); la lista de precios abierta en los primeros segundos de la demostración sale vacía hasta que cargan los datos.
