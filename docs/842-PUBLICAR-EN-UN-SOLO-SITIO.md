# 842 — Publicar en un solo sitio y que quien comprueba, publique

**Título llano:** Que cada tarea tarde menos: se publica en un solo sitio y quien la comprueba la publica
**Para qué:** que una tarea grande se haga en dos conversaciones como mucho (programar y comprobar), sin esperas de publicación repetidas, y que quede apuntado en qué se le fue el tiempo.

## Lo que escribió Francisco
(3-dic-2026) «Ultimamente las conversaciones en Claude Code para desarrollar las filas tardan muchísimo. ¿A qué se debe?»

A la pregunta «¿Alguien abre todavía `asuntos.fmargon.com`, tú o Diego?»: «1» (No, ya solo usamos la dirección de GitHub).

A «¿Escribo la instrucción y la dejo en la cola lista para lanzar?»: «1» (Sí).

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- **La app se publica solo en `https://gestor-asuntos-ies.github.io`.** Claude Code deja de publicar en Vercel y de esperar a que conteste.
- **La dirección antigua solo dice que la app se ha mudado** (es la idea 732, parte 3 del tema 718; Francisco dijo el 3-dic-2026 que ya nadie la usa). Quien abra `https://asuntos.fmargon.com` o `https://gestor-de-asuntos.vercel.app`, en cualquier ruta, ve una página con:
  - el título «El Gestor de asuntos se ha mudado»;
  - la frase «Ahora se abre en esta dirección:» y debajo la dirección `https://gestor-asuntos-ies.github.io`, como enlace;
  - un botón «Ir a la dirección nueva».
  No carga la app ni redirige sola.
- **Quien comprueba, publica.** Tras el vistazo en la dirección de prueba, la misma conversación que la ha mirado pasa la fila a `main` y la deja HECHA (ya lo dice el método, `metodo/DESPUES.md`, desde el 27-nov-2026). Ya no hace falta otro lanzamiento de Claude Code para publicar.
- **Los minutos, en la nota.** Cada fila que programe Claude Code lleva al final de su nota cuánto tardó cada fase.
- El vistazo antes de producción en las filas grandes **no cambia** (fila 710).
- La copia sin internet **no cambia**.
- Para Francisco no cambia nada de lo que hace: lanza la fila, pulsa «Comprobar con Claude» y ahí termina.
- Lo que se pierde: si un día falla la publicación en GitHub, no hay una segunda dirección al día; queda la copia sin internet.

## Pantalla de prueba
- Sin pantalla: en la app no cambia ninguna pantalla. Lo único nuevo que se ve es la página de la dirección antigua, y sus textos están arriba.

## Qué NO se hace en esta tarea
- Quitar el vistazo en la dirección de prueba, o ponerlo en las filas pequeñas.
- Tocar la copia sin internet ni su acción `copia-publica.yml`.
- Borrar el proyecto de Vercel o el dominio `fmargon.com` (lo usan otras apps).
- Cambiar `METODO-COMUN.md` (las reglas comunes): todo lo de aquí va en `CLAUDE.md` de esta app.
- Acortar la conversación de programar: se decidirá con los minutos que deje apuntados esta fila.

## Notas técnicas de Claude
**Orden de trabajo (importa):** primero la página de la mudanza y su única publicación en Vercel; después lo demás.

1. **La página de la mudanza.** Fichero nuevo `mudada.html` en la raíz: estático, sin scripts, con los textos de arriba y los estilos dentro (no carga `css/` ni `js/`). En `vercel.json`, una regla `rewrites` que sirva `/mudada.html` en todas las rutas (`/(.*)`), para que también `index.html` y las piezas den la página y un navegador con la app vieja en caché no la arranque a medias. Comprobar que la `Content-Security-Policy` de `vercel.json` la deja ver. `mudada.html` se deja fuera de las dos acciones de Pages (lista de `--exclude` de `pruebas-pages.yml` y `publicar-github.yml`) y de la copia sin internet (`scripts/copia-local.mjs`, `copia-publica.yml`) si la cogieran.
2. **La última publicación en Vercel.** Con eso en `main`, un solo `create_deployment` como hasta ahora (`CLAUDE.md` actual) y comprobar con `curl` que `https://gestor-de-asuntos.vercel.app/` y una ruta cualquiera (`/js/version.js`) devuelven la página de la mudanza. Si Vercel responde 402 no se reintenta: la fila queda SIN PUBLICACIÓN COMPROBADA con «falta la última publicación en Vercel» y lo demás se hace igual.
3. **`publicar-github.yml` se lanza sola.** Además de `workflow_dispatch`, se dispara con cada subida a `main` que toque la app: `on: push: branches: [main]` con `paths-ignore` de `docs/**`, `pruebas/**`, `.github/**` (menos este mismo fichero), `apps-script/**`, `herramientas/**`, `scripts/**` que no entren en la app, `CLAUDE.md`, `README.md`, `.claude/**`, `vercel.json`, `.vercelignore`, `mudada.html`. La regla es: lo que la acción no copia a la dirección nueva no la dispara. Mantener `concurrency` como está. `pruebas-pages.yml` sigue a mano.
4. **Cuándo es HECHA.** Las dos cosas pasan a ser: (a) el commit de la fila está en `main` (`git merge-base --is-ancestor`), y (b) la dirección nueva tiene esa versión. Para (b), por el primer camino que funcione: `curl` a `https://gestor-asuntos-ies.github.io/js/version.js?v=<algo>`; o, si desde la sesión no se llega a esa dirección (pasó en la fila 820), que la ejecución de `publicar-github.yml` de ese commit terminó bien **y** que `js/version.js` de la rama `main` de `gestor-asuntos-ies/gestor-asuntos-ies.github.io` (leído con `git` o con `raw.githubusercontent.com`) lleva la `App.VERSION` de la fila. Una sola comprobación, no en bucle; si la acción falla en Pages, relanzarla una vez (cola, «Lo que queda por hablar», 25-nov-2026).
5. **`CLAUDE.md`** (si el entorno niega editarlo: `docs/METODO-COMUN.md` 3.C). Reescribir, sustituyendo y sin dejar restos de lo antiguo:
   - «Vercel no publica nada solo» y «También en la dirección nueva» pasan a un solo apartado «Cómo se publica»: fusionar en `main` publica (la acción se lanza sola); no hay `create_deployment` ni tope de 100 al día; Vercel ya no se toca.
   - «El revisor», fila grande: el camino queda revisor → dirección de prueba → `ESPERA TU VISTAZO` → Claude en el chat (o Francisco) la mira → **esa misma conversación** fusiona la rama `fila-<nº>` en `main` (petición de cambios fusionada al momento; si `main` ha cambiado y hay conflicto, o toca los mismos ficheros, la deja `PENDIENTE` con «vista (fecha, por Claude · <commit>)» y la fusiona Claude Code repitiendo las pruebas de lo tocado, como hoy), comprueba la publicación como en el punto 4 y la marca HECHA. El estado `PENDIENTE` con «vista (» queda solo para ese caso.
   - «Cómo se publica y se comprueba aquí»: los puntos 1 a 3 con la dirección nueva en lugar de Vercel (punto 4 de estas notas). «Al empezar cualquier sesión: comprobar la última publicación» se hace contra la dirección nueva.
   - Apartado nuevo, corto, **«Los minutos de cada fila»**: Claude Code apunta la hora (`date`) al empezar la fila, al terminar de programar, al terminar las pruebas, al tener la respuesta del revisor (si lo hay) y al quedar comprobada la publicación o la dirección de prueba; y añade al final de la nota de la fila, sin barras: «minutos: programar N · pruebas N · revisor N · publicar N · total N». Si una fase se repite (revisor rechazado), suma y pone «(2 vueltas)». No son estimaciones: solo lo que tardó.
6. **Lo demás que nombra a Vercel o a la dirección antigua:** `docs/CONTEXTO-CORTO.md` (apartados 1 y 6: una sola dirección publicada, sin las reglas de Vercel), `docs/CONTEXTO.md` o su hijo, `.claude/settings.json` (quitar lo que ya no haga falta, sin quitar permisos que usen otras cosas), `js/pasar-a-direccion-nueva.js` (ya no se verá nunca en las direcciones viejas: quitar la pieza y su prueba `pruebas/pasar-a-direccion-nueva.mjs` solo la parte del botón; la lista «Carpetas por señalar» de la dirección nueva se queda), `js/version.js` y `scripts/version-al-publicar.mjs` (comentarios), y las pruebas `sin-publicacion-automatica.mjs`, `version-al-publicar.mjs` y `publicar-en-github.mjs`, que pasan a comprobar lo nuevo (la acción se dispara con `push` y con los `paths-ignore`; `vercel.json` lleva la regla de la mudanza y sigue con `git.deploymentEnabled: false`).
7. **`docs/REGLAS-NEGOCIO.md`:** añadir al final, tal cual: «- (3-dic-2026, fila 842) **La app se abre solo en `https://gestor-asuntos-ies.github.io`.** Francisco, a «¿Alguien abre todavía `asuntos.fmargon.com`, tú o Diego?»: «No, ya solo usamos la dirección de GitHub». La dirección antigua solo dice que la app se ha mudado, con el enlace; ya no se publica en ella. La copia sin internet se queda como plan B.» Y en las tres líneas del 20-nov-2026 (tema 718) que dicen que se publica a la vez en las dos, sustituir lo que ya no es verdad.
8. `docs/HISTORIA.md`: una entrada con la fecha. Línea en `js/novedades.js`: **no** (en la dirección nueva no cambia nada que se vea).
9. Esta fila lleva ya sus propios minutos en la nota.

## Cómo lo comprueba el segundo revisor
- Sin segundo revisor: no cambia ninguna pantalla de la app. La página de la mudanza la comprueba la propia sesión con `curl` (punto 2) y Claude con Chrome.

## Qué mirar al terminar
(Lo mira todo Claude; nada es solo de Francisco.)
- `https://asuntos.fmargon.com` y `https://asuntos.fmargon.com/index.html`: sale «El Gestor de asuntos se ha mudado», con el enlace y el botón, y los dos llevan a `https://gestor-asuntos-ies.github.io`.
- `https://gestor-asuntos-ies.github.io`: la app abre como antes, con la `App.VERSION` de esta fila, y no enseña el botón «Pasar a la dirección nueva».
- `CLAUDE.md` no nombra `create_deployment` ni el tope de Vercel, y dice que quien mira la fila la publica.
- La nota de esta fila termina con «minutos: …».
- En la siguiente fila con código: al fusionar en `main`, la dirección nueva tiene la versión sin que nadie lance la acción.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)

- Fila 962 (14-dic-2026): tras esperar la versión, la acción comprueba con `scripts/comprobar-ficheros-servidos.sh` que cada fichero de la copia llega entero a la dirección (mismos bytes, sin vacíos); si alguno falla, republica una vez y, si sigue, falla en rojo. El registro dice «Comprobados N ficheros.»
