# 901 — Encargos de Claude con un clic

**Título llano:** Encargos de Claude: cambios de ajustes que Claude deja preparados y se hacen con un clic
**Para qué:** que los cambios de ajustes ya decididos con Francisco (unir dos tipos, cambiar lo que adjunta un correo, desactivar un tipo, poner un dato en un asunto) los deje preparados Claude y Francisco solo los revise y pulse «Hacerlo», con todo a la vista, como una guía propuesta.
**Partes (tema 889):** 1) Revisar la guía paso a paso (fila 899) · 2) Ver las guías de Claude en la demostración (fila 900) · 3) esta

## Lo que escribió Francisco
- Fila 884 (5-dic-2026, al unir PEDIDO en COMPRA: «¿por qué no haces tú ese tipo de trabajos?»): encargos de Claude que la app hace con un clic; igual que la guía propuesta, Claude deja en `datos-biblioteca/` cambios de ajustes ya decididos con Francisco (unir dos tipos de asunto, cambiar lo que adjunta una plantilla de correo, desactivar un tipo, poner un dato en un asunto…) y la app los enseña con «Hacerlo» o «Descartarlo».

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)
- En **Ajustes** sale «**Preparado por Claude**» cuando hay algo por decidir: una línea por cada guía propuesta y por cada encargo, con su título llano («Unir PEDIDO en COMPRA»). No sale nada en Inicio.
- Cada encargo se abre en una ventana como la de la guía propuesta: arriba, qué es y por qué (lo escribe Claude); en medio, **«Todo lo que cambia»**, una línea por cada cosa que hará la app, con lo de antes y lo de después; abajo, «**Hacerlo**» y «**Descartarlo**», cada uno con su confirmación en la misma ventana. Si no está en la lista, no se hace.
- Clases de encargo (una lista fija; una nueva es trabajo de programación): **unir dos tipos** (el mismo trabajo de «Unir con otro tipo», con lo que pasa con su guía, datos, plantillas y asuntos abiertos), **cambiar a qué tipo de documento adjunta una plantilla de correo**, **desactivar un tipo** y **poner un dato en un asunto** (qué asunto, qué dato, valor de antes y de después).
- Si algo de un encargo ya no casa (el tipo no existe, el valor de antes ya no es el que era), sale en rojo «Falta» o «Ha cambiado» y «Hacerlo» no deja: «Este encargo ya no casa con lo que hay: díselo a Claude.».
- Lo hecho o descartado no vuelve a salir; queda apuntado quién y cuándo.
- Desaparece: nada.

## Pantalla de prueba
- Sin pantalla: misma ventana y misma lista que la fila 899.

## Qué NO se hace en esta tarea
- Encargos de otras clases (cada una nueva, cuando haga falta, como fila aparte).

## Notas técnicas de Claude
- Necesita la fila 899: usa su pieza de «Todo lo que cambia» (no se programa otra).
- Fichero nuevo `datos-biblioteca/encargos.json` (y `encargos-demo.json`), leído como `guias-propuestas.json` (tope de un minuto): `{ "version": 1, "encargos": [ { "id", "fecha", "titulo", "porque", "que": "unirTipos"|"adjuntarCorreo"|"desactivarTipo"|"datoEnAsunto", ... } ] }`. Campos por clase: `unirTipos` `{ desaparece, queda }`; `adjuntarCorreo` `{ tipo, plantilla, de, a }`; `desactivarTipo` `{ tipo }`; `datoEnAsunto` `{ asunto (clave o número A26-…), dato, de, a }`. Apuntar la forma en `docs/contexto/PAQUETES-DE-TIPO.md` (apartado nuevo) para que Claude (chat) la use.
- Hacerlo reutiliza lo que ya existe: `js/tipos-unir.js` (sin su ventana de elegir), `js/tipos-desactivar.js` (sin su pregunta), el `adjuntar` del paquete de la fila 899, y para el dato, la escritura del dato en la ficha que ya usa el asunto (por `ColaGuardado`). Nada con solo consulta. Lo decidido en `_GESTOR/encargos-decididos.json` (como `guias-propuestas-decididas.json`).
- Ajustes: bloque nuevo en `js/ajustes.js` (o fichero propio), junto a «N cambios por repasar». Las guías propuestas pendientes también salen ahí (`GuiaPropuesta.pendiente` por tipo) y abren su ventana de siempre.
- Demostración: dos encargos inventados (unir dos tipos inventados y cambiar el adjunto de un correo) y uno que ya no casa. Caso en `docs/CASOS-DE-PRUEBA.md`. Prueba nueva `pruebas/encargos.mjs`. `js/novedades.js`: una línea.

## Cómo lo comprueba el segundo revisor
- En la demostración, Ajustes enseña «Preparado por Claude» con las guías propuestas y los encargos; Inicio no enseña nada de esto.
- Abrir «Unir …»: arriba qué es y por qué; «Todo lo que cambia» con antes y después; «Hacerlo» pide confirmar en la misma ventana y, al confirmar, los tipos quedan unidos y el encargo deja de salir.
- El encargo de cambiar el adjunto: al hacerlo, el correo adjunta el tipo de documento nuevo.
- El encargo que ya no casa sale en rojo y «Hacerlo» no deja, con su aviso.
- «Descartarlo» pide confirmar y el encargo deja de salir sin cambiar nada.

## Qué mirar al terminar
- Lo mira Claude en la demostración. Francisco, la primera vez que Claude le deje un encargo real.

## Revisión y respuestas durante el trabajo
- (7-dic-2026) Segundo revisor: APROBADA a la primera. Los cinco puntos y las tres fijas, BIEN (Ajustes enseña 6 guías propuestas y 5 encargos; Inicio nada; unir, adjuntar, el que ya no casa en rojo con «Hacerlo» sin dejar, y «Descartarlo» con su confirmación). No he visto a fondo el dato «Proveedor» tras descartar; lo cubre `pruebas/encargos.mjs`.
