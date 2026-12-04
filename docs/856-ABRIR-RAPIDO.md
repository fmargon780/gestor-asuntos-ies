# 856 — Abrir la app rápido y decir qué hace mientras abre

**Título llano:** Que la app abra rápido y diga si se está poniendo una versión nueva
**Para qué:** que abrir el Gestor no tarde minutos, y que mientras abre se vea qué está haciendo.
**Partes:** Que la app abra rápido (esta) · Botón «Refrescar» (fila 857)

## Lo que escribió Francisco

Aviso del botón de soporte, 2-dic-2026 10:48, pantalla «Ficha de un asunto» (fila 829):

> «Analizar porqué tarda tanto la aplicación en cargar cuando se quiere entrar en ella.»

Idea 767 (26-nov-2026, de la fila 740): que «Entrar» avise también cuando la app se está actualizando.

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)

- Lo medido el 4-dic-2026: la app son unos 760 ficheros (unos 680 de código y 83 de estilos) que el navegador pide uno detrás de otro. Con una versión recién publicada, abrir `https://gestor-asuntos-ies.github.io` en un Chrome de Windows tardó más de dos minutos. «Entrar» en sí tarda medio segundo (medidas del buzón, 1 a 4-dic-2026). Lo lento es abrir la página.
- Al publicar, la app se junta en **un solo fichero de código y uno de estilos**. Con versión nueva, abrir tarda unos segundos; sin versión nueva, casi al momento. Quien la usa no nota ningún otro cambio.
- Mientras abre, en la caja de entrada, debajo del lema, sale una línea: **«Abriendo el Gestor…»**. Si es la primera vez que este navegador abre esta versión (y ya había abierto otra antes), dice **«Hay una versión nueva: poniéndola…»**.
- Mientras sale esa línea, «Entrar» está apagado: no se puede pulsar sin que la app esté lista. Al terminar de abrir, la línea desaparece y «Entrar» se enciende.
- Si en 60 segundos no ha terminado de abrir, la línea añade «Está tardando más de lo normal. Si no termina, recarga la página.» Si falla la carga, sale en rojo y fija lo que diga el navegador.
- La línea de la fila 740 (lo que hace «Entrar» paso a paso) no cambia.

## Pantalla de prueba

- No se pidió.

## Qué NO se hace en esta tarea

- El botón «Refrescar»: fila 857.
- La copia sin internet sigue con sus ficheros sueltos.
- No se cambia nada de lo que hace «Entrar» después de pulsarlo.

## Notas técnicas de Claude

- El repositorio sigue con sus piezas sueltas y `js/cargar-piezas-N.js` (las pruebas, la copia sin internet y el servidor local no cambian). Lo de juntar se hace **solo en la copia que se publica**, en `scripts/versionar-copia.mjs` (o un programa nuevo al lado, `scripts/juntar-piezas.mjs`), llamado desde `publicar-github.yml` **y** desde `pruebas-pages.yml`, para que la dirección de prueba enseñe lo mismo que producción.
- Código: concatenar, en el orden exacto de `js/pagina-*.js` y las tres listas `js/cargar-piezas-N.js`, cada fichero seguido de `\n;\n`, en `js/app-<marca de versión>.js`. Estilos: las hojas de `index.html` en su orden, en `css/app-<marca>.css` (ninguna usa `url()` ni `@import`: comprobarlo y, si alguna lo usa, ajustar la ruta). En la copia, `index.html` queda con esas dos etiquetas en lugar de las 82 hojas y los `<script>`; `cargar-piezas-N.js` no se cargan. El nombre con la marca de versión hace que un `index.html` viejo nunca cargue un fichero nuevo, ni al revés.
- Antes de juntar, comprobar que ningún fichero de la lista usa `document.currentScript` ni depende de su propia dirección; si alguno lo hace, se deja suelto, cargado antes que el fichero junto, y se dice en la nota.
- La línea «Abriendo el Gestor…»: un `<p>` fijo en `index.html` dentro de `#arranque`, y un fichero pequeño `js/abriendo.js` que se carga el primero y suelto (no va en el junto). Compara la versión de esta copia (la escribe el programa de publicar en `js/abriendo.js` o en un atributo de `index.html`) con la última abierta en este navegador (`localStorage`, clave nueva). La aplicación quita la línea y enciende «Entrar» cuando ha cargado la última pieza (un punto previsto al final de la carga, sin envolver nada). En el repositorio sin juntar hace lo mismo.
- La CSP de `versionar-copia.mjs` (`script-src 'self'`) se queda: nada en línea dentro de `index.html`.
- Prueba nueva en `pruebas/`: monta la copia juntada con el programa, la sirve en local y comprueba que la app abre en demostración, que entra con `?demo=1&auto=1` y que la consola no da errores; y que con una versión distinta en `localStorage` sale «Hay una versión nueva: poniéndola…».
- Medir en la nota: cuántos ficheros pide la página publicada antes y después, y cuánto tarda en abrir la dirección de prueba con la caché vacía.
- Línea nueva al principio de `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- Sobre la copia juntada servida en local: la app abre, entra con `?demo=1&auto=1` y la consola no tiene errores.
- La página pide como mucho una decena de ficheros propios al abrir (en vez de unos 760).
- Recorrer Inicio, un asunto, Ajustes y Herramientas: todo se pinta igual que en la copia sin juntar.
- Mientras abre sale «Abriendo el Gestor…» y «Entrar» está apagado; al terminar, la línea desaparece y «Entrar» se enciende.
- Con otra versión apuntada en el navegador sale «Hay una versión nueva: poniéndola…».

## Qué mirar al terminar

- Claude, con Chrome, en la dirección de prueba: cuánto tarda en abrir con la caché vacía y que entra en demostración.
- Claude, con Chrome, en `https://gestor-asuntos-ies.github.io` tras publicar: cuánto tarda en abrir la primera vez y la segunda.
- Francisco, en el instituto: abrir el Gestor a primera hora y ver si tarda (`[solo en: instituto]`).

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 4-dic-2026, Claude Code: hecho. `scripts/juntar-piezas.mjs` junta, solo en la copia publicada (`publicar-github.yml` y `pruebas-pages.yml`), las 632 piezas de las tres listas en `js/app-<marca>.js` y las 82 hojas en `css/app-<marca>.css`; la página pide 8 ficheros propios (antes unos 760). Quedan sueltas `js/abriendo.js` y las tres `js/pagina-*.js` (escriben las ventanas con `document.write` en su sitio; juntarlas cambiaría el orden de la página). La versión de la copia va en `data-version` de `#arranque`; `js/abriendo-fin.js` es la última pieza de la lista 3. «Entrar» apagado: `App.revisarArranque` mira `window.GestorAbriendo.activo`. Prueba nueva `abrir-rapido`.
- Revisor aparte (contexto limpio, copia juntada en local): APROBADA. Sin ver: «Entrar» encendiéndose con carpetas reales (Chromium sin interfaz no las señala; lo cubre la prueba con carpetas de mentira). Detalle menor: el aviso de fallo de carga sale en caja roja pero con la letra gris.
- Pruebas: pasada completa lanzada, se cortó por tiempo cerca del final (451 de 458 ficheros ya corridos); fallan solo `fecha-de-registro` (ya fallaba en `main`: fila 855) y dos que pasaron al repetirlas a solas (`crear-hitos-y-tareas`, `relacionados`).
- Sin vistazo previo en la dirección de prueba: el entorno `github-pages` solo deja lanzar `pruebas-pages.yml` desde `main`, que aún no sabía juntar; la acción lanzada desde la rama falló antes de empezar. La dirección de prueba enseña lo de siempre hasta la próxima vez.
- Publicación: la primera vez `rsync` no actualizó `js/version.js` (mismo tamaño y mismo segundo) y la acción esperó 20 minutos en vano; arreglado con `rsync --checksum` (PR 440) y servida la `4-dic-2026 · 12:53`.
- Para medir al abrir con la caché vacía: queda para la fila de Francisco («abrir el Gestor a primera hora»).
