# 837 — Cambiar un dato ya escrito en un asunto

**Título llano:** Corregir los datos de un asunto después de crearlo
**Para qué:** poder cambiar una fecha, un número o un texto ya escrito en un asunto (como «Primer día» y «Días lectivos» del aula de convivencia), y rehacer el documento que se hizo con el dato viejo.
**Partes:** tercera de tres del tema «Arreglos del aula de convivencia».

## Lo que escribió Francisco
«Días lectivos» y «Primer día» del aula de convivencia no se pueden cambiar después de crear el asunto, porque su fila en «Campos de este asunto» no tiene el menú ⋮ que sí tienen otros campos. Hacer que se puedan corregir desde el propio asunto, y que la nota se vuelva a generar con el valor nuevo (de la fila 723). (idea 728, 20-nov-2026)

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- Vale para **todos los datos de todos los tipos**, no solo el aula de convivencia.
- En «Campos de este asunto» de un asunto abierto, cada dato con valor de fecha, número, importe o texto lleva «Cambiar», como ya lo llevan los datos de lista. No lo llevan: los que vienen de la ficha de la persona (Centro de datos), los calculados, ni nada en solo consulta o en el archivo.
- «Cambiar» abre una ventana pequeña con el dato y su casilla (con calendario si es fecha), con el valor de ahora. «Guardar» se apaga si la casilla está vacía.
- Al guardar: la ficha se repinta, la lista de tareas se recalcula y el registro del asunto apunta «<dato>: de <antes> a <ahora>».
- Si el asunto tiene un documento hecho con una plantilla que usa ese dato, y aún no está registrado ni firmado, el aviso verde trae el botón «Volver a generar «<nombre del documento>»». Su Word y su PDF van a la papelera y se hace de nuevo con el dato nuevo, en la misma tarea.
- Si ese documento ya está registrado, firmado o enviado, sale un aviso ámbar: «<nombre del documento> ya salió con el dato anterior. Si hace falta, haz otro con “Generar documento”.» No se toca.
- En el aula de convivencia, «Primer día» y «Días lectivos» cuentan como datos que usa la nota (aunque la nota diga «lunes 9 de noviembre» o «3 días lectivos»).

## Pantalla de prueba
- Sin pantalla: es el mismo «Cambiar» que ya tienen los datos de lista, y la ventana es la de siempre.

## Qué NO se hace en esta tarea
- Vaciar un dato (quitarlo): no se pidió.
- Cambiar datos de la ficha de la persona: descartado (tema 503).

## Notas técnicas de Claude
- `js/ficha-bloques.js`, `filasDeCampos`: hoy solo lista (fila 738) y persona (fila 747) con valor llevan «Cambiar» (`FichaCamposListaVacia.fila`). Añadir la fila con «Cambiar» para clase fecha, número, importe y texto de origen `propio` (también de hito y «solo aquí»: en los «solo aquí» el «Cambiar» va además del «⋮» que ya tienen). Fichero nuevo si `ficha-campos-lista-vacia.js` pasaría de 400 líneas.
- El control, con `CamposClases.htmlControl`; la fecha guarda con `U.alTerminarFecha`; se guarda con `DatosDelAsunto.guardar`, como la fila 738, y la línea del registro como en la 738.
- Qué documentos usan el dato: `DatosDePlantilla` de la plantilla de cada documento generado del asunto. Para los huecos calculados del aula (`primer día`, `duración`, `comenzarán`, de `js/aula-convivencia-texto.js`), declarar de qué datos salen para que cuenten.
- «Volver a generar»: reutilizar lo de `js/grupo-generar.js` (`volverAGenerar`, fila 294) para un asunto suelto, sin copiarlo.
- «Registrado, firmado o enviado»: con el recorrido del documento (fila 698) y la marca «Firmado» (fila 515).
- Línea en `js/novedades.js`. Caso nuevo en `docs/CASOS-DE-PRUEBA.md` y en la demostración grande si hace falta.

## Cómo lo comprueba el segundo revisor
- En la demostración, un asunto del aula de convivencia con la nota generada y sin registrar: «Días lectivos» y «Primer día» llevan «Cambiar» en «Campos de este asunto».
- Cambiar «Días lectivos» de 3 a 1: la ficha enseña 1 y el registro del asunto dice «Días lectivos: de 3 a 1».
- El aviso verde trae «Volver a generar «…»»; al pulsarlo, la nota nueva dice «1 día lectivo que comenzará».
- «Primer día» se cambia con el calendario y la nota rehecha lleva el día nuevo.
- Con «Guardar» y la casilla vacía, el botón no se puede pulsar.
- En un asunto con la nota ya registrada, cambiar un día da el aviso ámbar y la nota no cambia.
- Un dato de texto de otro tipo de asunto se cambia igual.
- Un dato que viene de la ficha de la persona no lleva «Cambiar».
- En un asunto del archivo no sale ningún «Cambiar».

## Qué mirar al terminar
- En la demostración: cambiar «Días lectivos» de un asunto del aula y volver a generar la nota.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
