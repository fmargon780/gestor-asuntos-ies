# 792 — Corregir el catálogo de material

**Título llano:** Corregir el catálogo de material
**Para qué:** poder cambiar el nombre de una categoría y cambiar, borrar o dejar de comprar un artículo del catálogo cuando nos equivocamos o deja de comprarse.

## Lo que escribió Francisco

Aviso de soporte de Diego (idea 768, 26-nov-2026, pantalla Material): «En el módulo Material debería poderse editar el nombre de las categorías».

Aviso de soporte de Francisco (idea 791, 27-nov-2026, pantalla Material): «Que los productos del catalogo se puedan editar, borrar (si nos equivocamos) y descatalogar.»

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

**La categoría**
- El botón «Cambiar» que hay junto a las características de la categoría abre el cuadro **«Cambiar la categoría»**, que ahora trae también el **Nombre** (arriba, relleno), además de las características y la casilla «El nombre del artículo empieza por el de la categoría», como hoy.
- Al cambiar el nombre, los nombres de sus artículos cambian solos («Papel A4 80 g Blanco» pasa a «Folios A4 80 g Blanco»). No deja poner el nombre de otra categoría que ya existe («Ya hay una categoría que se llama «…».»).
- **Borrar una categoría vacía:** en ese mismo cuadro, abajo a la izquierda, «Borrar la categoría». Solo sale si la categoría no tiene ningún artículo (ni los que ya no se compran). Pide confirmación: «¿Borrar la categoría «…»?».

**El artículo** (en el recuadro de la derecha del «Catálogo», debajo de «Se compra por …»)
- Tres botones: **«Cambiar…»**, **«Dejar de comprarlo»** y **«Borrar»**.
- **«Cambiar…»** abre el mismo cuadro que «+ Nuevo artículo», con el título «Cambiar el artículo» y ya relleno: categoría, cada característica, «Se compra por» y «Se llamará: …». Se puede cambiar todo, también la categoría. Conserva sus precios. No deja guardar un artículo igual a otro que ya existe («Ese artículo ya existe: …»). Debajo, una línea: «Los pedidos ya hechos conservan el nombre que tenían.»
- Lo apuntado en «Lo que falta» con ese artículo pasa a enseñar el nombre nuevo.
- **«Dejar de comprarlo»** pide confirmación («¿Dejar de comprar «…»? Ya no saldrá al apuntar lo que falta. Sus precios y pedidos se conservan.»). Después:
  - No sale en el buscador de «Lo que falta» ni en la tabla del catálogo, ni cuenta en el número de la categoría ni en el de la pestaña «Catálogo».
  - Debajo de la tabla de la categoría sale «Ver también los que ya no se compran (N)». Al pulsarlo, salen en la tabla, en gris y con «ya no se compra» junto al nombre; el enlace pasa a «Ocultar los que ya no se compran».
  - Elegido uno de ellos, el recuadro de la derecha dice «Ya no se compra.» y en vez de «Dejar de comprarlo» tiene **«Volver a comprarlo»**.
  - Si estaba apuntado en «Lo que falta», ahí se queda, con «ya no se compra» junto al nombre, hasta que se pida o se quite.
- **«Borrar»** es para los errores de alta:
  - Si el artículo **no tiene** precios, peticiones de precio ni pedidos: pide confirmación («¿Borrar «…»? No se puede deshacer.») y lo borra. Si estaba en «Lo que falta», la confirmación lo dice («También se quitará de «Lo que falta».») y se quita de ahí.
  - Si **tiene** alguno, no se borra: «Ya tiene precios o pedidos: mejor «Dejar de comprarlo», que conserva lo que ya hay.»

## Pantalla de prueba
- Sin pantalla: se acordó el texto de arriba, que es lo que se aprueba.

## Qué NO se hace en esta tarea
- Cambiar o borrar los valores de las listas de cada característica, o los de «Se compra por».
- Cambiar el nombre del artículo en los pedidos ya hechos (su papel ya salió).

## Notas técnicas de Claude
- Todo en `js/material-datos.js` (lógica pura, con su prueba `pruebas/material-datos.mjs`) y `js/material-catalogo.js` (cuadros); si alguno pasa de 400 líneas, lo nuevo va en un fichero aparte (`js/material-catalogo-cambiar.js`) apuntado en su `js/cargar-piezas-N.js`.
- Datos: en `material-catalogo.json`, el artículo lleva `baja: true` cuando ya no se compra (normalizar lo conserva). Borrar categoría y artículo: lápidas en el mismo fichero (`borradas`, `borrados`, como `quitadas` de `material-falta.json`), para que una copia vieja de otro ordenador no los resucite al releer. Siempre por `Material.cambiarCatalogo` (releer antes de escribir).
- Renombrar la categoría: `nombreLibre` sin contar la propia categoría. Cambiar el artículo de categoría: los valores se recogen como en el alta; los nuevos entran en la lista de su característica.
- «Tiene precios, peticiones o pedidos»: `material-precios.json` (`precios` y `peticiones` con `a` igual al artículo) y las fichas de `asuntos.json` con `pedido` cuyas líneas llevan ese `a`. Los pedidos guardan ya su nombre (`n`), así que no cambian.
- Quien ofrece artículos para elegir (`Material.buscar`, el cuadro «Pedir», «Pedir precios») deja fuera los `baja`; `Material.articuloDe` sigue encontrándolos para enseñar su nombre.
- Demostración (`js/demo/datos-material.js`): un artículo que ya no se compra, con precios, y otro sin usar; una categoría vacía. Casos en `docs/CASOS-DE-PRUEBA.md`.
- Novedad en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
(con `?demo=1&auto=1`, en «Material» › «Catálogo»)
- «Cambiar» de una categoría enseña el Nombre relleno; cambiarlo y guardar cambia el nombre en la columna de categorías y en los nombres de sus artículos (catálogo y «Lo que falta»).
- Poner el nombre de otra categoría que ya existe da el aviso y no guarda.
- En una categoría vacía, el cuadro tiene «Borrar la categoría»; confirmar la quita. En una con artículos (aunque solo tenga de los que ya no se compran), no sale.
- «Cambiar…» de un artículo abre el cuadro relleno; cambiar un valor y guardar cambia el nombre y conserva su tabla de precios. Dejarlo igual que otro artículo da «Ese artículo ya existe: …». Cambiarlo de categoría lo pasa a la otra.
- «Dejar de comprarlo», tras confirmar: desaparece de la tabla, baja el número de la categoría y de la pestaña, y no sale en el buscador de «Lo que falta» al escribir su nombre. «Ver también los que ya no se compran (1)» lo enseña en gris con «ya no se compra»; elegido, tiene «Volver a comprarlo», que lo devuelve a la tabla.
- Un artículo apuntado en «Lo que falta» que se deja de comprar sigue en la lista con «ya no se compra».
- «Borrar» un artículo sin precios ni pedidos, tras confirmar, lo quita; si estaba en «Lo que falta», la confirmación lo dice y también se quita de ahí.
- «Borrar» un artículo con precios da el aviso «Ya tiene precios o pedidos…» y no lo borra.
- Un pedido ya hecho conserva el nombre de antes tras cambiar el artículo.

## Qué mirar al terminar
- Con el catálogo real: corregir el nombre de una categoría mal escrita y un artículo dado de alta con un error (te pido: hacerlo con Diego).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
