# 962 — Que la publicación no deje ficheros vacíos

**Título llano:** Que la publicación compruebe que ninguna pieza de la app llega vacía
**Para qué:** que no vuelva a pasar que la app no abra por la mañana porque una pieza se publicó vacía.
**Partes:** cuarta parte del tema «Tanda de arreglos de diciembre» (918).

## Lo que escribió Francisco

Idea apuntada el 14-dic-2026 tras su aviso de la fila 947 («error en Inicio»); al proponerla para esta tanda, eligió incluirla (opción 1, 14-dic-2026).

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)

- El 13-dic-2026 la dirección de la app sirvió vacíos `js/pagina-herramientas-y-ajustes.js` y `favicon.svg`, que en el repositorio estaban enteros, y la app no abrió hasta que se volvió a publicar la mañana siguiente.
- Desde ahora, al publicar se comprueba que ningún fichero de la app llega vacío a https://gestor-asuntos-ies.github.io. Si alguno llega vacío, se publica otra vez, una sola vez; si sigue vacío, la publicación falla en rojo (y ninguna fila se da por HECHA con ella).
- En la app no cambia nada que se vea.

## Pantalla de prueba
- Sin pantalla: no cambia nada que se vea.

## Qué NO se hace en esta tarea
- No se cambia cómo se publica ni dónde.

## Notas técnicas de Claude
- `.github/workflows/publicar-github.yml`: hoy solo compara `App.VERSION` de `js/version.js` servido. Añadir, después de esa espera, un paso que recorra los ficheros de `_sitio/` que no deben estar vacíos (todos los que en `_sitio` tienen más de 0 bytes) y pida cada uno a la dirección con `?v=<aleatorio>` comparando su longitud (o suma) con la de `_sitio`. Si alguno no coincide: volver a subir (commit vacío o `--allow-empty` al repositorio de Pages para forzar la reconstrucción), esperar de nuevo y repetir la comprobación una vez; si sigue, `exit 1`.
- Mirar que el número de peticiones no se dispare (más de 600 piezas): en paralelo con `xargs -P`, con tiempo máximo.
- Comprobar que también falle en rojo si la dirección sirve un fichero de 0 bytes (prueba en `pruebas/` sobre el programa de comprobación, si se saca a `scripts/`).
- No cambia nada visible: sin línea en `js/novedades.js`. Al terminar, `docs/842-PUBLICAR-EN-UN-SOLO-SITIO.md` (una línea) y `docs/CONTEXTO-CORTO.md` sección 1 si hace falta.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- La ejecución de `publicar-github.yml` de esta fila termina en verde y su registro dice cuántos ficheros comprobó.
- Nada que mirar en la app.

## Revisión y respuestas durante el trabajo
