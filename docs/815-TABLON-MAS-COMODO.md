# 815 — Tablón más cómodo

**Título llano:** Tablón más cómodo
**Para qué:** que las notas del tablón sean más cómodas de usar: escribirlas, leerlas y que sus avisos con hora no se pasen.

## Lo que escribió Francisco

Aviso de usuario (propuesta de mejora), Inicio, 27-oct-2026 (idea 479, tema 488):

> Revisar la usabilidad de las notas del tablón.

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

Lo que molesta hoy, visto en la dirección de prueba: al escribir, colores, día, hora, «Solo para mí» y «Pegar la nota» salen debajo y empujan la lista de asuntos hacia abajo; esas casillas no tienen nombre; cada nota es un renglón cortado con «…» y el texto entero solo se ve con el ratón encima; pulsar una nota abre su menú, no la nota; no se ve quién la escribió ni cuándo; el aviso con hora solo se ve si se está mirando la app.

**Escribir una nota**
- Se escribe en la línea «Escribir una nota…» de siempre. **Intro la pega**; Mayús+Intro hace un salto de línea; Esc la deja a medias sin pegar.
- Escribir ya no despliega nada debajo: **la lista de asuntos no se mueve**.
- Al final de la línea, un botón **«Más»**. Abre un cuadro que flota por encima de la página (como el de los avisos de Inicio), sin empujar nada, con cada casilla con su nombre:
  - «Día»
  - «Hora» (solo se puede poner con día)
  - «Avisar» (a la hora justa, 15, 30 minutos o 1 hora antes; viene puesto 15 minutos antes; solo con hora)
  - «Solo para mí»
  - «Color» (los cuatro de hoy)
  - y el botón «Pegar la nota».
- El cuadro se cierra al pegar la nota, con Esc o al pulsar fuera; lo elegido en él se guarda con la nota que se está escribiendo.

**Leer las notas**
- Cada nota enseña **hasta tres renglones** de texto; lo que no cabe se corta con «…».
- Debajo del texto, en pequeño y gris, **quién la escribió y cuándo**: «Diego · hoy 9:12», «Francisco · ayer», «Diego · 27/11».
- La marca del día y la hora («Hoy», «Atrasada», «🕘 Hoy 9:30 · pasada») y el candado de «Solo para mí» siguen como hoy.
- **Delante de cada nota, una casilla:** marcarla es «Hecha», con un clic. La nota pasa a «Ver las hechas», como hoy.
- **Pulsar una nota la abre entera** en un cuadro por encima de la página: todo su texto, quién y cuándo, el día y la hora si los tiene, y sus botones a la vista: «Hecha», «Cambiar», «A asunto» y «Borrar». Se cierra con ✕, Esc o pulsando fuera.
- «Cambiar» abre la nota para escribir en ese mismo cuadro, con las casillas de «Más» a la vista y con su nombre.
- **Desaparece el menú ⋮ de cada nota:** lo que tenía está en el cuadro de la nota abierta.
- Lo demás sigue igual: el tablón se pliega a una línea «Tablón (N)», se abre solo con nota para hoy, enseña tres notas y «y N más» / «Ver las hechas».

**Avisos con hora**
- La ventana «Aviso del tablón» de dentro de la app sigue igual (texto, día y hora, «Entendido», «Recordar en 10 minutos», pitido).
- **Además, a la misma hora sale un aviso de Windows** en la esquina de la pantalla, con «Aviso del tablón» y el texto de la nota. Así se ve aunque se esté en Séneca, en otra pestaña o con el navegador minimizado (solo si la app está abierta en alguna pestaña). Pulsarlo lleva a la pestaña de la app, donde espera la ventana de siempre.
- El navegador pide permiso para estos avisos una sola vez por ordenador: al pegar la primera nota con hora. Si se dice que no, o el ordenador lo bloquea, solo sale la ventana de dentro de la app, como hoy, y en el cuadro «Más» pone en gris: «Los avisos de Windows están desactivados en este ordenador».

## Pantalla de prueba

- Sin pantalla: Francisco eligió aprobar lo escrito aquí («2», 29-nov-2026).

## Qué NO se hace en esta tarea

- Avisos con la app cerrada del todo (sin ninguna pestaña abierta): no se pueden dar sin un servicio en internet.
- Que los directivos vean el tablón: siguen sin verlo, como hoy.
- Cambiar qué es una nota «Solo para mí», el «Entendido» de cada persona o la regla de apertura del tablón.

## Notas técnicas de Claude

- Ficheros: `js/tablon-compacto*.js`, `js/tablon-hora.js`, `js/tablon-avisos.js`, `css/tablon.css`. Las notas ya guardan `autor` y `creado` (`normalizar()` de `js/tablon.js`): no hace falta ningún dato nuevo en `tablon.json`.
- El formulario de hoy (`js/tablon-compacto-formulario.js`) deja de desplegarse dentro del tablón: la línea es un `textarea` de un renglón que crece al escribir (Mayús+Intro). El cuadro «Más» cuelga fuera del flujo, con `position: absolute` y por encima, como `.avisos-linea-panel` (`js/avisos-linea.js`, fila 368); se cierra igual (Esc, pulsar fuera, al encogerse la cabecera fija).
- Respetar `docs/TABLON-NO-SE-BORRA.md`: el texto, la hora, la antelación, «Solo para mí» y el color a medio escribir tienen su borrador y no se pierden con los repintados de Inicio ni con la vigilancia de la carpeta. El cuadro «Más» y el de la nota abierta no se destruyen al repintar: cuélgalos fuera de `#pantalla-abiertos`, como la ventana del aviso.
- Tres renglones: `-webkit-line-clamp: 3`. «Quién y cuándo»: `autor` y `creado`; «hoy H:MM», «ayer» o «DD/MM» (con año si no es el actual). Sin `autor` (notas viejas), solo la fecha; sin ninguno de los dos, no sale la línea.
- La casilla de «Hecha» llama a lo mismo que el botón de hoy (`marcarHecha`). En modo solo consulta, apagada como los demás controles.
- El cuadro de la nota abierta reutiliza `papel()` y las acciones de hoy (`marcarHecha`, `Cambiar`, `pasarAAsunto`, `borrarNota`); «Borrar» sigue pidiendo lo mismo que hoy. Quitar `U.menuDeAcciones` de la fila y el `fila.onclick` que abría el menú.
- Aviso de Windows: API `Notification` del navegador. `Notification.requestPermission()` se llama solo tras el gesto de pegar o guardar una nota con hora, y solo si `Notification.permission === 'default'`. En `TablonAvisos`, al sacar la ventana (y al repetirla con «Recordar en 10 minutos»), si `permission === 'granted'`, `new Notification('Aviso del tablón', { body: texto, tag: <id de la nota + momento>, requireInteraction: true })`; `onclick` → `window.focus()` y cerrar la notificación. Con `tag` no se repite el mismo aviso en dos pestañas. «Entendido» en la app cierra la notificación si sigue abierta. Si `Notification` no existe, nada.
- Copia de pruebas (`js/demo/datos.js`, `crearTablon()`): añadir `autor` y `creado` a las notas inventadas (una de hoy, una de ayer, una antigua) y una nota de más de tres renglones.
- Novedades: una línea en `js/novedades.js`.
- Actualizar `docs/contexto/PANTALLA.md` (apartado del tablón).
- Tope de 400 líneas por fichero: si alguno pasa, parte lo nuevo en un fichero propio (por ejemplo `js/tablon-nota-abierta.js`, `js/tablon-mas.js`), apuntado en `js/cargar-piezas-2.js` tras `js/tablon-compacto.js`.

## Cómo lo comprueba el segundo revisor

- Al pulsar en «Escribir una nota…» y escribir, la lista de asuntos no se mueve de sitio.
- Intro pega la nota; Mayús+Intro hace un salto de línea; Esc no la pega.
- «Más» abre un cuadro flotante con «Día», «Hora», «Avisar», «Solo para mí», «Color» y «Pegar la nota», cada casilla con su nombre; la hora solo con día y «Avisar» solo con hora, con «15 minutos antes» puesto.
- El cuadro se cierra con Esc y pulsando fuera, y lo elegido se pega con la nota.
- Una nota larga enseña tres renglones y «…»; debajo, quién la escribió y cuándo.
- La casilla delante de una nota la manda a «Ver las hechas» con un clic.
- Pulsar una nota la abre entera, con quién, cuándo y «Hecha», «Cambiar», «A asunto» y «Borrar» a la vista; ya no hay ⋮ en las notas.
- «Cambiar» deja tocar texto, día, hora, aviso, «Solo para mí» y color.
- Lo que se está escribiendo no se pierde mientras Inicio se repinta (esperar más de 10 segundos con el texto a medias).
- Con `&avisos=1` sale la ventana «Aviso del tablón» como hoy. El aviso de Windows: «no lo he podido ver» (el navegador de las pruebas no lo enseña); comprobar por código que se pide permiso solo al pegar una nota con hora y que se crea la notificación al sacar la ventana.

## Qué mirar al terminar

- En la dirección de prueba (demostración): escribir, «Más», leer, abrir y marcar notas. Lo mira Claude con la extensión de Chrome.
- En el instituto, Francisco: pegar una nota con hora dos o tres minutos más tarde y «a la hora justa», dar permiso cuando lo pida el navegador y pasar a otra ventana (Séneca). Ver: sale el aviso de Windows y, al volver, la ventana de la app con su pitido. Es lo único que solo puede hacer él, porque el permiso y el sonido dependen de ese ordenador.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
