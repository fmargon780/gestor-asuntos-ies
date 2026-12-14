# 959 — Los asuntos cerrados al guardar un correo o un documento

**Título llano:** Que al guardar un correo o un documento aparezcan también los asuntos cerrados
**Para qué:** que un correo o un documento de un asunto ya archivado se pueda guardar en él sin buscarlo a mano por las carpetas, y que la tarjeta lo reconozca por su número aunque el asunto se cerrara antes del 7-dic-2026.
**Partes:** es la primera parte del tema «Tanda de arreglos de diciembre» (918).

## Lo que escribió Francisco

Aviso de soporte (fila 909, 10-dic-2026 08:24, pantalla «Inicio», versión 07-dic-2026 · 15:48):

> Pensé que la app iba a buscar el posible asunto al que podía corresponder un nuevo correo o un nuevo documento de entre los asuntos cerrados, pero no veo basándome en el ejemplo del que he añadido pantallazo, que no es así.
> Creo recordar que ya habíamos hecho un desarrollo a este respecto, pero es posible que no abarcara todas las opciones posibles y necesarias.

Captura: https://drive.google.com/file/d/1kV0JBqpZZQhKCtQieRU_KYYV-ZRDdT9C/view (en la misma carpeta que el aviso). Se ve: el correo «MATRICULA Jovino De Castro, Rebecca · A26-0749» en la bandeja, con la línea «Propuesta · Aranda Hurtado, Javier 353S» (no «Es de»); la ventana «Guardar este correo en un asunto» con «Podrían encajar» y «Todos los asuntos» buscando «Jovino»: solo sale `261201 A26-0756 TRANSPORTE Jovino De Castro, Rebecca · Abierto`.

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)

- El asunto A26-0749 (`261130 A26-0749 MATRICULA`, alumna Jovino De Castro, Rebecca) se archivó el 3-dic-2026, antes de la fila 869 (7-dic-2026). Su `_ficha.json` en la carpeta del ARCHIVO lleva `"numero":"A26-0749"` y `"estado":"cerrado"`. El correo acabó guardado en esa carpeta el 10-dic-2026 (los PDF `261202 HILO …` y `261202 CORREO …`).
- Hay dos fallos distintos, y esta tarea arregla los dos.
- **La ventana «Guardar este correo en un asunto»** (y la misma ventana desde «Por clasificar») solo lista los asuntos de `asuntos.json`, así que no ve ningún asunto archivado después de la fila 64. Desde ahora:
  - En «Todos los asuntos», debajo de los abiertos, salen también los asuntos cerrados del ARCHIVO, de todos los cursos, cada uno con su marca «Cerrado».
  - El buscador encuentra un cerrado por su nombre, por su número y por la persona, aunque el nombre de su carpeta ya no lleve a la persona (fila 648). Con «Jovino», en el caso de la captura, salen el TRANSPORTE abierto y, debajo, la MATRICULA cerrada A26-0749.
  - En «Podrían encajar» también pueden salir cerrados, siempre detrás de los abiertos que encajen igual.
  - Al elegir uno cerrado, la ventana de siempre: «Reabrir y guardar aquí» (principal) y «Guardar sin reabrir».
- **La tarjeta del correo no reconoció el número A26-0749** aunque lo lleva el asunto del correo. La causa no se ha podido ver desde el chat (el índice del ARCHIVO no es visible para Claude). La tarjeta tiene que decir «Es de 261130 A26-0749 MATRICULA · asunto cerrado · por el número», con «Reabrir y guardar aquí» y «Guardar sin reabrir», también con los asuntos archivados antes del 7-dic-2026.
- Nada se guarda sin pulsar. Si encajan un abierto y un cerrado, manda el abierto (regla de la fila 869, sigue igual).

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- No se recorren las carpetas del ARCHIVO una a una: se usa el índice (y se reconstruye si le falta lo que ya está en disco).
- No cambia qué hace Gmail con los correos de un asunto cerrado.

## Notas técnicas de Claude
- **La ventana:** `js/elegir-asunto.js`, `todosLosAsuntos()` solo usa `App.E.registro.asuntos`. Añadir detrás las entradas de `CerradosReconocer.porNombre()` (`js/asuntos-cerrados-reconocer.js`), sin repetir las que ya estén en el registro, con la ficha mínima que ya da `fichaDe` (`estado: 'cerrado'`, `categoria`, `tercero`, `tipo`, `numero`). Llamar a `CerradosReconocer.asegurar(repintar)` al abrir la ventana para que, si el índice aún no está leído, la lista se repinte al llegar (una sola lectura; usar `U.conservandoLoEscrito` para no perder lo escrito en el buscador).
- El buscador tiene que mirar también `ficha.tercero` y `ficha.numero`, no solo el nombre: el nombre archivado con número va sin la persona.
- La puntuación de «Podrían encajar» (`js/bandeja-enlace.js`, `js/documentos-sueltos.js`) ya resta a los archivados (`if (!estaArchivado) puntos += 15`): que siga así.
- Al elegir un cerrado, el camino de hoy: `ElegirAsunto` → cuadro de reabrir → `Bandeja.reabrirYGuardar` o «Guardar sin reabrir» (`js/bandeja-guardar-archivado.js`, que escribe en la `_ficha.json` de su carpeta y en el índice) y, desde «Por clasificar», `App.meterSueltoEnAsuntoElegido(…, 'reabrir')`. `carpetaDelAsunto` tiene que encontrar la carpeta del cerrado por la `ruta` de su entrada del índice.
- **La tarjeta:** buscar la causa con un asunto archivado antes del 7-dic-2026. Mirar, por este orden: que la entrada esté en el índice de su curso (`indice-archivo/<curso>.json`) y que `indice-archivo.json` la nombre en `cursos`; que `leerDisco({ todos: true })` no devuelva `no-existe` en una carpeta pasada a Drive (12-nov-2026); que `numeroDe(e)` saque `A26-0749` de una entrada sin `numero` (el nombre archivado es `261130 A26-0749 MATRICULA`); que la tarjeta se repinte cuando llega el índice (`CerradosReconocer.asegurar(pintar)` en `js/bandeja-pantalla.js`). Si el índice no tiene la entrada, que la app la recupere sola (la reconstrucción del índice ya existe) sin que nadie tenga que pulsar nada. Lo que se encuentre, en la nota de la fila.
- Demostración: un asunto archivado con número cuya entrada del índice no lleve `numero` ni hilos (como uno archivado antes de la fila 869) y otro abierto de la misma persona; un correo con el número del archivado en el asunto.
- Pruebas: la ventana lista el cerrado detrás de los abiertos con «Cerrado»; el buscador lo encuentra por la persona y por el número; elegirlo y «Guardar sin reabrir» lo guarda en su carpeta; la tarjeta reconoce el número de un archivado antiguo. Las de las filas 811 y 869 siguen en verde.
- Línea en `js/novedades.js`. Al terminar, `docs/contexto/CORREO-Y-SENECA.md` y `docs/contexto/DOCUMENTOS.md`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En demostración, «Correos sin clasificar» → «Elegir asunto» en un correo: escribir el nombre de la persona del asunto archivado; sale el abierto y debajo el cerrado con «Cerrado».
- Elegir el cerrado: salen «Reabrir y guardar aquí» y «Guardar sin reabrir».
- El correo con el número de un asunto archivado antiguo dice «Es de … · asunto cerrado».
- Lo mismo desde «Por clasificar» → «Meter en un asunto».
- Con un correo real de un asunto cerrado, en la app real (solo Francisco).

## Revisión y respuestas durante el trabajo
