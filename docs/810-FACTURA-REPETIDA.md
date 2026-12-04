# 810 — Aviso de factura repetida

**Título llano:** Que la app avise si llega una factura que ya tenemos
**Para qué:** que no se meta dos veces la misma factura de un proveedor: mismo proveedor, mismo número y mismo año.
**Partes del tema 793:** Que la app avise si llega una factura que ya tenemos · Que la app proponga el asunto igual en correos y documentos (fila 811) · Que la app guarde en su sitio lo que devuelve la Ventanilla (fila 826)

## Lo que escribió Francisco

Aviso de soporte (idea 769), 26-nov-2026, pantalla «Nuevo asunto», perfil Administración:

> Debemos tener un control que nos avise si llega una factura del mismo proveedor y mismo número del mismo año.

A la propuesta de Claude (29-nov-2026), sobre pasar el número leído al bloque «Pedido y factura»: «En esta». A escribir las instrucciones sin pantalla de prueba: «Sí».

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

**Una factura es la misma** si coinciden el proveedor (su NIF), el número de factura y el año de la fecha de la factura. El número se compara sin mayúsculas ni espacios («F 118» y «f118» son el mismo); en pantalla sale como se escribió.

**Al llegar una factura** (documento de «Por clasificar» o PDF adjunto a un correo de la bandeja):
- La app lee del PDF, además de lo que ya lee, el número de factura y su fecha.
- Si ya hay guardada una factura igual, la tarjeta dice en rojo, debajo de lo leído: «Factura repetida: la F-118 de Papelería Sur ya está en A26-0412 (12-nov-2026)». El número del asunto se pulsa y abre ese asunto.
- Si una de las dos no tiene fecha, avisa igual y dice «(sin fecha)» en vez de la fecha.
- Se avisa, no se impide: los botones de la tarjeta siguen igual.

**Al guardar un documento del tipo FACTURA** en un asunto (desde «Por clasificar», desde la bandeja o con «Añadir documento»):
- El cuadro del nombre lleva la casilla **«Nº de factura»**, debajo del tipo de documento, ya rellena con lo leído del PDF. Se puede corregir o dejar vacía.
- Si al escribir o corregir el número coincide con una factura guardada, debajo de la casilla sale la misma línea roja. Se puede guardar igual.
- Con otro tipo de documento la casilla no sale.

**En el bloque «Pedido y factura»** de un asunto COMPRA:
- Al guardar en ese asunto una factura con número, el número pasa solo a «Nº» de la factura del bloque, si estaba vacío. Si ya tenía otro, no se toca.
- Al escribir el «Nº» a mano, si coincide con una factura guardada en otro asunto, debajo sale la misma línea roja.

**Qué cuenta como factura guardada:** las que se guarden desde este cambio con número, y las ya escritas en «Pedido y factura». Las guardadas antes del cambio no cuentan.

## Pantalla de prueba
- Sin pantalla: son líneas nuevas en tarjetas y cuadros que ya existen; lo que se verá está escrito arriba («Sí», 29-nov-2026).

## Qué NO se hace en esta tarea
- No se buscan números en las facturas ya guardadas en las carpetas ni en el ARCHIVO.
- No se impide guardar una factura repetida.
- La fecha leída no pasa al bloque «Pedido y factura»: solo el número.
- Reconocer el asunto igual en correos y documentos es la fila 811.

## Notas técnicas de Claude
- **Leer número y fecha:** función pura nueva en `js/lector-documentos.js` (`analizar` devuelve además `factura: { numero, fecha } | null`), solo cuando el texto parece una factura (la palabra «factura» y un NIF de empresa). Patrones: «Factura nº/n.º/núm./número», «Nº factura», «Número de factura», «Factura:» seguidos del primer trozo con alguna cifra (letras, cifras, «-», «/», «.»); fecha: la que siga a «Fecha factura», «Fecha de factura» o «Fecha de expedición»; si no, la fecha que ya saca `analizar`. Sin OCR: los escaneados sin texto no traen número (la casilla queda vacía).
- **Dónde se guarda:** en el documento, `ficha.documentos[<número>].factura = { num, fecha, nif }` (NIF del proveedor leído o, si no, el del tercero del asunto). El bloque «Pedido y factura» sigue en `ficha.pedido.factura` (fila 754); al pasar el número, `num` solo si estaba vacío, por `App.guardarRegistroFresco`.
- **Buscar repetidas:** función pura `FacturasRepetidas.buscar(nif, num, fecha, registro, excepto)` en un fichero nuevo, que recorre `asuntos.json` (abiertos y cerrados) mirando `ficha.documentos[*].factura` y `ficha.pedido.factura` (con el NIF del proveedor del pedido). Devuelve la primera coincidencia con asunto, número tal cual y fecha. `excepto` para no avisar del propio documento o del propio asunto.
- **Tarjetas:** en «Por clasificar» (`js/documentos-sueltos-lector.js`, junto a lo leído) y en la bandeja (`js/bandeja-adjuntos-lector.js`, por adjunto). Clase de aviso rojo ya usada en la app; el número de asunto, enlace que abre el asunto.
- **Cuadro del nombre:** `js/documentos-guardar.js` / `js/documentos.js`. La casilla sale cuando el tipo de documento elegido es FACTURA. Si el fichero es PDF y no hay lectura en caché, leerlo con `RegistroLector.textoDe` una vez. Comprobar al escribir (con un pequeño retardo, sin bloquear).
- **Demostración:** dos facturas del mismo proveedor de los datos inventados con el mismo número y año (una ya guardada en un asunto COMPRA con pedido, otra en «Por clasificar») y una con el mismo número de otro año, para verlo en `?demo=1&auto=1`.
- **Pruebas** nuevas en `pruebas/`: lectura del número con varios formatos; repetida en tarjeta de «Por clasificar» y de la bandeja; mismo número de otro año sin aviso; casilla en el cuadro (rellena, corregida, con aviso); paso del número al bloque solo si estaba vacío; aviso al escribir en el bloque.
- Línea en `js/novedades.js`. Al terminar, actualizar `docs/contexto/DOCUMENTOS.md` y `docs/contexto/QUE-ESTA-HECHO.md`.

## Cómo lo comprueba el segundo revisor
- En `?demo=1&auto=1`, «Por clasificar»: la factura repetida dice en rojo «Factura repetida: la … de … ya está en A26-… (fecha)», y el número del asunto abre ese asunto.
- La factura con el mismo número de otro año no lleva aviso.
- Sus botones son los de siempre.
- En la bandeja, un correo con esa factura adjunta lleva la misma línea roja.
- Al guardar la factura repetida en un asunto, el cuadro del nombre tiene «Nº de factura» rellena y la línea roja debajo; se puede guardar.
- Cambiando el número en la casilla por uno que no existe, la línea roja desaparece.
- Con otro tipo de documento, la casilla no sale.
- Guardar una factura con número en un asunto COMPRA con pedido y «Nº» vacío: el bloque «Pedido y factura» enseña ese número.
- En el bloque, escribir en «Nº» el número de una factura de otro asunto del mismo proveedor y año: sale la línea roja.

## Qué mirar al terminar
- En demostración, «Por clasificar»: la factura repetida avisa en rojo y la de otro año no.
- Al guardarla, la casilla «Nº de factura» rellena y el aviso debajo.
- El número llega solo al bloque «Pedido y factura».
- Con facturas reales de los proveedores, que lea bien el número (solo Francisco, con sus facturas).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (4-dic-2026, Claude Code) Revisor aparte, contexto limpio, en local: APROBADA. Puntos 1, 2, 3, 5, 6, 7, 8 y 9: coincide. Punto 4 (correo de la bandeja con la factura adjunta): no lo he podido ver en la demostración (la bandeja no se puede señalar); lo cubre la prueba `pruebas/factura-repetida-bandeja.mjs` y queda en `docs/COMPROBAR-A-MANO.md`. Punto 10: solo Francisco, con facturas reales.
- Decisiones técnicas: el NIF que se guarda con el documento es el del tercero del asunto si lo lleva (es el proveedor de verdad) y, si no, el leído del PDF (las notas decían al revés; así un NIF del centro leído por error no falsea el aviso). En «Pedido y factura» no cuentan los documentos del propio asunto. Datos de demostración nuevos: asunto FACTURA de Papelería La Esquina con la F-118 y dos PDF sueltos (`js/demo/datos-factura-repetida.js`).
- Tropiezo arreglado de paso: `pruebas/fecha-de-registro.mjs` fallaba ya en `main` (los documentos de la fila 802 salían antes en la demostración); filtrada para coger uno con fecha de registro distinta.
- Publicada en la dirección de prueba la rama `claude/clever-brown-1o1ck4` (`App.VERSION` `4-dic-2026 · 14:45`).
