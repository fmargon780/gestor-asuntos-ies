# 881 — «Proveedor» en «A quién» del recorrido

Fila pequeña. Nace el 5-dic-2026 en la conversación de la fila 825 (guía de COMPRA).

## Lo que escribió Francisco

> Los pedidos se enviarán a proveedores, no a otros organismos o administraciones

## Lo que entendió Claude (acordado con Francisco el 5-dic-2026)

- En el recorrido de un tipo de documento, la lista «A quién» gana el valor **«Proveedor»**, al final.
- Así el PEDIDO de la guía de COMPRA puede decir que se envía al proveedor, y no a «Otro centro u organismo».
- Donde la app escribe a quién se envió un papel, dice «el proveedor».
- Nada más cambia: el resto de valores y su orden se quedan igual.

## Pantalla de prueba

- No hace falta: es un valor más en una lista que ya existe.

## Qué NO se hace en esta tarea

- No se cambia solo el recorrido del PEDIDO de la app real. Francisco lo cambia a mano en un momento (ver «Qué mirar al terminar»).
- No se busca el correo del proveedor ni se añade una lista de proveedores.

## Notas técnicas de Claude

- `js/recorrido-tipo.js`, `AQUIEN`: añadir `'Proveedor'` al final.
- `js/papel-enviado.js`, `A_QUIEN`: añadir `'Proveedor': 'el proveedor'`.
- Buscar con `grep -rn "Otro centro u organismo" js` cualquier otro sitio que liste los valores de «A quién» (validación de propuestas de guía en `js/guia-propuesta.js`, molde nuevo, demo) y añadir «Proveedor» donde la lista se compruebe.
- Demo: si hay un PEDIDO en los datos inventados, que su recorrido use «Proveedor».
- Prueba: ampliar `pruebas/recorrido-del-tipo.mjs` (que el valor sale en la lista y se guarda).
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

En `?demo=1&auto=1`, Ajustes › tipos de documento › recorrido de cualquier tipo que se envíe:
- «A quién» ofrece «Proveedor» como último valor.
- Al elegirlo y guardar, el resumen del recorrido dice «a Proveedor».
- Al volver a abrirlo, sigue elegido «Proveedor».

## Qué mirar al terminar

- Claude, en el servidor local: todo lo de arriba.
- Francisco, en la app real: en el recorrido del tipo de documento PEDIDO, cambiar «A quién» de «Otro centro u organismo» a «Proveedor».

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
