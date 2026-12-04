# Gestor de asuntos del IES

**Lo primero, antes de leer nada más:** pon al día las reglas comunes con esta orden, desde la raíz
del repositorio:

    curl -fsSL https://raw.githubusercontent.com/fmargon780/metodo-reglas/main/METODO-COMUN.md -o /tmp/METODO-COMUN.md && grep -q '^# Reglas comunes para Claude Code' /tmp/METODO-COMUN.md && cp /tmp/METODO-COMUN.md docs/METODO-COMUN.md

Después lee y sigue `docs/METODO-COMUN.md`: son las reglas comunes a todas las apps y mandan en todo
lo que no sea propio de esta app. Si la orden falla, sigue con la copia que ya hay y dilo en la nota
de la fila.

Lo de abajo son **solo** las reglas propias de esta app.

**Trabajar en la rama de la fila; a `main` solo con el revisor** (30-sep-2026, fila 242,
`docs/REVISOR-EN-LOCAL.md`: sustituye la norma «Trabajar en `pruebas`» del 28-sep-2026; las
sesiones no entran en la dirección de prueba (salvo la publicación a propósito de una fila grande aprobada, filas 710 y 713, apartado «La dirección de prueba»), nivelar
`pruebas` a la fuerza perdió trabajo):

1. Cada fila trabaja en su propia rama `fila-<nº>`, creada desde `main` al empezar (o en la rama
   `claude/...` que el entorno permita). **Nunca se nivela ninguna rama a la fuerza** si tiene
   commits que no están en `main`. La rama de una fila no se borra hasta que su trabajo está en
   `main`. Las subidas que solo tocan `docs/` (EN CURSO, HECHA) van directas a
   `main`: no publican nada (la acción de publicar solo se dispara con lo que toca la app, ver «Cómo se publica» abajo).
2. Nada se sube a la antigua rama `pruebas` (ya no existe) para revisarlo y nada espera a Vercel antes del revisor. Si git rechaza
   la subida a tu rama, vale lo de `docs/METODO-COMUN.md` 5.7 (rama `claude/...` y petición de
   cambios fusionada al momento; nunca código con las herramientas de ficheros de GitHub).
3. No esperes a GitHub Actions ni arregles sus fallos como condición para publicar. Lo que vale es
   `npm test` en tu sesión y la publicación comprobada (apartado «Cómo se publica y se comprueba aquí»). Si Actions falla
   en una prueba que en tu sesión pasa, apúntala en una línea en `docs/COLA.md` («Lo que queda por
   hablar con Francisco») y sigue.
4. Con la aprobación del revisor, la rama de la fila se fusiona en `main` (avance limpio o fusión
   normal; sin `git push`, petición de cambios fusionada al momento) y **fusionar publica**: la acción
   `publicar-github.yml` se lanza sola (apartado «Cómo se publica»). Una fila grande hace antes la parada en la dirección de prueba (apartado «El revisor»). La rama `pruebas` ya no existe ni se nivela.

**Pruebas** (cuándo se pasa cada tanda: `docs/METODO-COMUN.md` 5.1):

1. Solo lo tocado: `npm test -- <palabra> [<palabra>…]` (el ejecutor lanza las que llevan esas
   palabras en el nombre), más las pruebas nuevas de la fila. Pasada completa: `npm test`.
   (13-nov-2026, fila 633) Las pruebas se pasan **siempre con `npm test`** (también una sola:
   `npm test -- <palabra>`), nunca con `node pruebas/<prueba>.mjs` a pelo: `npm test` comprueba
   antes los paquetes y, si falta alguno, los instala con `npm ci`.
2. Si en la pasada falla una prueba:
   - (11-oct-2026, fila 333, `docs/PRUEBAS-SEGUNDO-INTENTO-A-SOLAS.md`) El ejecutor repite solo, una
     vez y a solas, cada prueba que falla en la tanda en paralelo. Si pasa en ese segundo intento,
     la pasada sale en verde y no hay nada que apuntar ni que apartar: **a `EN_SOLITARIO` ya no se
     añade ninguna prueba**.
   - Excepción: si la que ha necesitado segundo intento es una prueba **de tu fila** (nueva, o que
     has tocado), no vale. Arréglala para que espere a una condición y no a una pausa fija.
   - Una prueba que falla **también en el segundo intento**: si es de tu cambio, se arregla. Si
     falla igual en `main` sin tu cambio (fila 584, 10-nov-2026): **no se cierra la fila con una prueba en rojo
     «porque ya fallaba»**. Se abre la fila «Arreglar la prueba <nombre>…» delante de las demás (`docs/METODO-COMUN.md`
     5.1). Solo va a `RETIRADAS` (mismo fichero, con fecha y motivo) una prueba que destapa un **fallo real de la
     app**, y su motivo tiene que nombrar su IDEA en `docs/COLA.md` («idea N»); el ejecutor no arranca sin ella.

**Terminal de la sesión** (fila 466, 27-oct-2026): **nunca `pkill -f` ni `pgrep -f`**: buscan en la línea de órdenes de todos los
procesos, también en la de la terminal de la sesión, y la cierran. Para parar un proceso, guarda su
número (PID) al lanzarlo y usa `kill <PID>`. `npm test` elige solo un puerto libre desde el 8123, así
que pueden correr dos tandas a la vez.

**Tamaño de `docs/COLA.md` y `docs/CONTEXTO-CORTO.md`:** lo manda `docs/METODO-COMUN.md` 5.5
(se miden al marcar cada fila HECHA). Es una subida solo de `docs/`, va directa a `main` y no
publica nada.

**El revisor** (28-sep-2026, `docs/REVISOR-ANTES-DE-PUBLICAR.md`, fila 223): antes de tocar
`main`, con el cambio hecho en la rama de la fila, la propia sesión arranca un servidor local con
ese código y lanza un agente aparte, con contexto limpio (sin ver el código ni el diff), que entra
por Playwright en `http://localhost:<puerto>/?demo=1&auto=1` y pasa la lista «Cómo lo comprueba el
segundo revisor» de la instrucción (en las instrucciones antiguas, «Cómo sabemos que está bien»),
con el guion fijo de `docs/REVISOR-GUION.md` (fila 242). Un punto
que el revisor no puede ver queda «no lo he podido ver» (`docs/METODO-COMUN.md` 6.2), se copia a
`docs/COMPROBAR-A-MANO.md` y se dice en la nota de la fila. Un paso que solo puede
dar Francisco (pegar código, dar un permiso) no va ahí: es una fila «paso de Francisco»
(`docs/METODO-COMUN.md` 9). **APROBADA**: en una fila **pequeña**, se
fusiona en `main` (fusionar publica: apartado «Cómo se publica») y la fila se marca HECHA cuando queda comprobada, sin esperar a nadie. En una fila **grande** (la que lleva segundo revisor) pasa antes por la dirección de prueba (19-nov-2026, fila 710, `docs/710-PROBAR-ANTES-DE-PRODUCCION.md`): con la APROBADA y **antes de fusionar en `main`**, se publica la rama `fila-<nº>` en `https://fmargon780.github.io/gestor-asuntos-ies/` (apartado «La dirección de prueba»), la fila pasa a `ESPERA TU VISTAZO` y su nota lleva la dirección, el número de la fila y la `App.VERSION` publicada. La sesión **no espera** el vistazo: sigue con la serie si la hay (menos otra fila grande) o termina. Una sola fila grande espera a la vez: mientras haya una en `ESPERA TU VISTAZO`, no se empieza otra fila grande (las pequeñas siguen). Claude, desde el chat con la extensión de Chrome, o Francisco, la miran con datos inventados. Falla algo → `DEVUELTA` con lo que falla, y la rama `fila-<nº>` se conserva para retomarla. Está bien → **quien la ha mirado la publica** (fila 842): esa misma conversación fusiona la rama `fila-<nº>` en `main` (petición de cambios fusionada al momento; si `main` ha cambiado y hay conflicto, o toca los mismos ficheros, no la fusiona: pasa la fila a `PENDIENTE` con «vista (fecha, por Claude · <commit visto>)» al principio de la nota, con el commit de la rama que se publicó en la dirección de prueba, y la fusiona Claude Code), comprueba la publicación (apartado «Cómo se publica») y la marca HECHA, con «vista (fecha, por Claude · <commit visto>)» al principio de la nota si el código publicado es el mismo que el visto. «Fila grande» es la que lleva segundo revisor; si una fila aprobada deja de ser grande por decisión de Francisco, sigue el camino de las pequeñas. Para actualizar la rama con `main` se fusiona `main` en ella (nunca a la fuerza). **Una fila `PENDIENTE` cuya nota empieza por «vista (» (solo el caso del conflicto, arriba) no se programa: se fusiona su rama en `main` (si `main` ha cambiado, se actualiza la rama y se repiten las pruebas de lo tocado), con eso se publica, se comprueba y se marca HECHA. Si el código publicado es el mismo que el commit visto (`git diff <commit visto>..<commit publicado> -- . ':!docs'` vacío), la nota conserva «vista (…)» tal cual al principio; si no, se quita y la nota dice por qué.** (1-oct-2026: `docs/VISTO-BUENO-DE-FRANCISCO.md` está ANULADO; el estado EN EL PAQUETE no existe.) **RECHAZADA** la primera vez:
se arregla solo lo que dice el informe, se rearranca el servidor local y se llama a un revisor nuevo
desde cero, sin contarle qué se arregló. **RECHAZADA** la segunda vez: la fila pasa a **BLOQUEADA**
con «ATASCO PARA CLAUDE» y el informe (`docs/METODO-COMUN.md` 6.3; nunca DEVUELTA, que solo lo pone
Francisco), `main` no se toca, y la sesión para. Detalle completo, y los permisos que hacen falta, en `docs/REVISOR-ANTES-DE-PUBLICAR.md`.

**La dirección de prueba** (19-nov-2026, filas 710 y 713). Es `https://fmargon780.github.io/gestor-asuntos-ies/` (GitHub Pages: abre también en la red del instituto; `pruebas.fmargon.com` ya no se usa para esto). Enseña una sola versión a la vez. Para publicar en ella una fila grande aprobada: lanzar la acción `.github/workflows/pruebas-pages.yml` con la rama como dato (`mcp__github__actions_run_trigger`, flujo `pruebas-pages.yml`, `ref` `main`, entrada `rama` = `fila-<nº>`), esperar a que termine (`actions_get`) y comprobar con `curl` que `https://fmargon780.github.io/gestor-asuntos-ies/js/version.js?v=<algo>` sirve la `App.VERSION` de la rama. Publica solo la app (sin `docs/`, `pruebas/`, `.github/`…) . Si la acción falla o Pages no está activado, la fila sigue el camino de siempre (fusionar, que publica) y su nota dice «sin vistazo previo: <motivo>». En esa dirección la app **solo entra en demostración**, sola y sin ofrecer señalar carpetas de verdad (`js/demo/franja.js`); ya no existe la rama `pruebas`.

**Cómo se publica** (fila 842, 3-dic-2026, `docs/842-PUBLICAR-EN-UN-SOLO-SITIO.md`). La app se abre solo en `https://gestor-asuntos-ies.github.io`; **fusionar en `main` publica**. La acción `.github/workflows/publicar-github.yml` se lanza sola con cada subida a `main` que toque algo de lo que se copia a esa dirección (no la disparan `docs/`, `pruebas/`, `.github/` salvo ella misma, `CLAUDE.md`, `vercel.json`, etc.; la lista está en la propia acción), sube la app al repositorio `gestor-asuntos-ies/gestor-asuntos-ies.github.io` con el secreto `PAGES_TOKEN` y comprueba que la dirección sirve la versión nueva; ahí la app **no** entra en demostración. También puede lanzarse a mano (`mcp__github__actions_run_trigger`, flujo `publicar-github.yml`, `ref` `main`). **Vercel ya no se toca.** `asuntos.fmargon.com` y `gestor-de-asuntos.vercel.app` solo enseñan la página de `mudada/index.html` («El Gestor de asuntos se ha mudado», con el enlace a la dirección nueva); `vercel.json` lleva `git.deploymentEnabled: false` y nunca un `ignoreCommand`. Cambiar esa página no es parte de ninguna fila normal: se habla con Francisco.

## Cómo se publica y se comprueba aquí

La regla general está en `docs/METODO-COMUN.md`, apartado 6. Lo propio de esta app:

1. **HECHA** necesita las dos cosas (fila 242, `docs/REVISOR-EN-LOCAL.md`; fila 842): (a) **el commit de
   la fila está en `main`** (`git merge-base --is-ancestor <sha> origin/main`; «la web sirve una versión
   posterior» no lo demuestra); y (b) la dirección nueva sirve esa versión. Para (b), por el primer camino
   que funcione: `curl` a `https://gestor-asuntos-ies.github.io/js/version.js?v=<algo distinto>`: `App.VERSION`
   igual o posterior a la de la fila; o, si desde la sesión no se llega a esa dirección (el proxy lo
   niega, pasó en la fila 820), que la ejecución de `publicar-github.yml` de ese commit terminó bien **y**
   que `js/version.js` de la rama `main` de `gestor-asuntos-ies/gestor-asuntos-ies.github.io` (leído con
   `git` o con `raw.githubusercontent.com`) lleva la `App.VERSION` de la fila. Una sola comprobación,
   no en bucle; si la acción falla en Pages, se relanza una vez (cola, «Lo que queda por hablar», 25-nov-2026).
2. **Al empezar cualquier sesión, lo primero:** comprobar la última publicación contra la dirección nueva
   (la última ejecución de `publicar-github.yml`). Hay dos casos (28-sep-2026, `docs/PUBLICAR-SIN-PARAR.md`):
   - **Rota por nuestro código** (la acción falla por un fichero de la app, la web da error, falta un
     fichero que debería estar): arreglarla es lo único que se hace. Nada nuevo encima de una publicación rota.
   - **GitHub o Pages no publican por una causa ajena** (Pages tarda en reconstruir, la acción no
     arranca, cola de más de 20 minutos): no es una publicación rota. **Se sigue trabajando.**
   Además, las filas SIN PUBLICACIÓN COMPROBADA se comprueban ahora: si la dirección ya sirve una
   `App.VERSION` igual o posterior a la suya **y además el commit de la fila está en `main`**, pasan
   a HECHA en la misma subida que marca la nueva fila EN CURSO.
3. **Si no puedes comprobarlo por una causa ajena:** la fila no se marca HECHA. Se deja como
   **SIN PUBLICACIÓN COMPROBADA**, con el motivo y el SHA de `main` en una línea, y la sesión
   termina con normalidad (para, y el siguiente lanzamiento coge la siguiente PENDIENTE). El mensaje final es el de
   `docs/METODO-COMUN.md` 6.8.

## Los minutos de cada fila

(Fila 842.) Claude Code apunta la hora (`date`) al empezar la fila, al terminar de programar, al terminar
las pruebas, al tener la respuesta del revisor (si lo hay) y al quedar comprobada la publicación o la
dirección de prueba; y añade al final de la nota de la fila, sin barras: «minutos: programar N · pruebas N ·
revisor N · publicar N · total N». Si una fase se repite (revisor rechazado), suma y pone «(2 vueltas)».
No son estimaciones: solo lo que tardó.

## Reglas propias que estaban en la cabecera de `docs/COLA.md` (7-nov-2026)

1. **La tabla de la cola está en orden de trabajo, no de número** (desde el 18-sep-2026): la
   primera PENDIENTE no tiene por qué ser la del número más bajo.
2. **La hora de `App.VERSION` la pone el programa** (`node scripts/poner-version.mjs`, fila 549),
   nunca a mano ni a ojo: el 17-sep-2026 y el 6-nov-2026 salieron versiones con horas por delante
   de la real.
3. **Nunca subas un fichero con un texto de relleno en vez de su contenido.** Si no tienes el
   contenido entero delante, no lo subas: bájalo antes. El 17-sep-2026 `docs/CONTEXTO.md` se quedó
   en `main` con la palabra `PLACEHOLDER_WILL_REPLACE` y nada más. Después de subir, vuelve a bajar
   lo subido y compruébalo.
4. **Si delegas una fila de documentación en una sesión auxiliar**, pídele que lea el fichero
   entero de origen y lo copie tal cual, o que lo suba en trozos verificados. El 19-sep-2026 una
   sesión auxiliar retipeó tres ficheros e introdujo erratas en los tres.
5. **Novedades visibles** (fila 248, `docs/NOVEDADES-AL-RECARGAR.md`). Al terminar una fila que
   cambia algo que se ve en pantalla, añade su línea al principio de `js/novedades.js` en el mismo
   commit del código. Si la fila no cambia nada visible, no se añade.
