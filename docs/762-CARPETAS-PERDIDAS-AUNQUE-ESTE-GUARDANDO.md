# 762 — Las carpetas perdidas se buscan aunque la app esté guardando

**Título llano:** Que salga siempre «La app ha encontrado la carpeta de…» en Problemas
**Para qué:** que el recuadro con las carpetas encontradas no falte cuando la app estaba guardando algo al abrir la pestaña, y que la prueba de las carpetas perdidas deje de fallar a ratos.

## Lo que escribió Francisco
Arreglar la prueba carpetas-perdidas (de la fila 752): falla a solas también en `main`, sin esa fila; se queda esperando `#problema-carpetas-enlazar-todos` en el paso «3. deshacer (en una copia nueva de la demostración)». Mirar si depende de la fecha o de algo cambiado en la demostración.

(Idea apuntada como tropiezo por Claude Code el 26-nov-2026.)

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- La prueba no falla por la fecha ni por la demostración: destapa un fallo real de la app.
- En Ajustes › Problemas, la app busca sola la carpeta de los asuntos que han perdido la suya. Si en ese momento está guardando algo, se salta la búsqueda y no vuelve a intentarlo: el recuadro «La app ha encontrado la carpeta de N de ellos» no sale.
- Lo que verá la usuaria: el recuadro sale siempre; si la app estaba guardando, unos segundos después, cuando termina de guardar. Mientras tanto la tarjeta sigue como hoy.
- Comprobado por Claude en el chat: sin el arreglo, 6 pasadas a la vez de la prueba dieron 2 fallos (en los pasos 6 y 8, siempre esperando el recuadro o lo que viene detrás); con el arreglo de abajo, 12 de 12 bien.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada más.

## Notas técnicas de Claude
- `js/fichas-huerfanas.js`, `buscarSiToca`: hoy `if (window.ColaGuardado && ColaGuardado.hayGuardado()) return;` abandona la búsqueda sin volver a intentarla. Hay que reintentar al acabar el guardado. Lo probado en el chat (y que bastó): sustituir ese `return` por un reintento a los 500 ms, `setTimeout(function () { buscarSiToca(forzar); }, 500); return;`. Que no se acumulen reintentos (uno pendiente a la vez) y que se pare si «Problemas» deja de estar a la vista (lo hace ya la comprobación `problemasALaVista()` del principio).
- Mira si otros sitios con el mismo patrón (`hayGuardado()` y `return` sin reintento) tienen el mismo fallo; no los toques en esta fila: si hay alguno, apúntalo como IDEA en la cola.
- Prueba: en `pruebas/carpetas-perdidas.mjs`, añade un caso que abra «Problemas» con un guardado en marcha (por ejemplo, haciendo que `ColaGuardado.hayGuardado` devuelva `true` unos segundos) y compruebe que el recuadro sale al terminar. Sin pausas fijas: esperar a la condición.
- Para dar la prueba por arreglada, pásala varias veces a la vez (por ejemplo, 6 a la vez, dos tandas), no solo una.
- `js/novedades.js`: una línea llana («En Problemas, la lista de carpetas encontradas ya no falta si la app estaba guardando»).

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Que `carpetas-perdidas` pase en la pasada completa y en varias pasadas a la vez (lo mira Claude en la nota de la fila).
- Nada que mirar en la app para Francisco.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
