# 1015 — Que no quede la carpeta vieja vacía al unir o al pasar una ficha

**Título llano:** Que no quede la carpeta vieja vacía en el ARCHIVO al unir una ficha o pasarla a Administraciones
**Para qué:** que, después de unir dos fichas o de pasar una a Administraciones, en el ARCHIVO solo quede la carpeta buena, y que la app avise si no ha podido quitar la vieja.
**Partes del tema 1013, «Tanda de arreglos de diciembre»:** 1. Que no quede la carpeta vieja vacía al unir o al pasar una ficha (esta) · 2. Que tras pasar o unir una ficha se vea enseguida la ficha buena y su aviso · 3. Lo mismo al pasar empresas a Administraciones desde Mantenimiento

## Lo que escribió Francisco
Fila 1010: «Fallo (de la fila 1007): al unir la ficha hecha a mano de «Blázquez Somorierra, Paula 642D» con la de Séneca, su asunto cerrado pasó bien a la carpeta «Blázquez Somosierra, Paula 642D» del ARCHIVO, pero la carpeta vieja de la ficha a mano se quedó en el ARCHIVO, vacía, cuando lo acordado es que desaparezca. La app no avisó de nada.»

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)
- Lo acordado en las filas 1007 y 1008 era que la carpeta vieja del tercero desaparezca del ARCHIVO. Hoy la app lo intenta una sola vez y, si no puede, se calla.
- Una carpeta que solo tenga dentro ficheros ocultos del sistema o de la sincronización (los de Windows y de Drive, que la app ya sabe reconocer al copiar) cuenta como vacía y se quita con ellos dentro.
- Si la carpeta está ocupada en ese momento, la app vuelve a intentarlo varias veces durante unos segundos.
- Si aun así no puede quitarla, sale un aviso ámbar: «La carpeta «<nombre>» del ARCHIVO se ha quedado vacía y no he podido quitarla.» El traslado de los asuntos no se deshace por eso.
- Si la carpeta vieja tiene algo de verdad dentro (un fichero o una carpeta que no son de sincronización), no se toca, y el aviso ámbar lo dice: «La carpeta «<nombre>» del ARCHIVO no se ha quitado porque aún tiene cosas dentro.»
- Vale para «Es la misma persona que…» (unir) y para «Pasar a Administraciones…» de la ficha del Personal.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Las dos carpetas vacías que ya existen en el ARCHIVO (la de Paula y la de «DTMa EDU-SG RRHH»): las quita Claude desde Drive, con permiso de Francisco, cuando esto esté publicado.
- La herramienta de Mantenimiento: es la parte 3 (fila 1017).

## Notas técnicas de Claude
- Hoy: `js/personal-unir.js` líneas 84-86 y `js/personal-a-administraciones.js` líneas 93-95 (`removeEntry` sin `recursive` tras `Carpetas.contenido`, y el `catch` «una carpeta vacía de más no estorba»).
- Pieza común nueva (la usa también la fila 1017): una función, por ejemplo `Carpetas.quitarSiVacia(dirPadre, nombre)`, en un fichero de carpetas que no pase de 400 líneas (o uno nuevo, apuntado en su `js/cargar-piezas-N.js`). Mira el contenido; si todo lo que queda cumple `Carpetas.noSeCopia(nombre, h)`, hace `removeEntry(nombre, { recursive: true })`; si falla, reintenta (por ejemplo 4 veces, con 1, 2, 3 y 4 segundos de espera); devuelve `{ quitada: true }`, `{ quitada: false, motivo: 'ocupada' }` o `{ quitada: false, motivo: 'tiene cosas' }`. Nunca borra con `recursive` si hay algo que no sea de sincronización.
- El resultado va en lo que devuelven `PersonalUnir.unir` y `PersonalAAdministraciones.pasar` (por ejemplo `res.carpetaVieja`), y la ventana pone el aviso ámbar con `U.accesorio`, sin quitar el verde de lo principal (regla de principal y accesorio de `docs/CONTEXTO-CORTO.md` 6).
- Los reintentos van **después** de que la fila 1016 enseñe la ficha y el aviso: no deben retrasar lo principal. Esta fila va antes en la cola; si al programarla la espera retrasa el aviso, se acepta hasta que la 1016 lo ordene.
- En la copia de demostración, añade al caso de `?pasar=1` una carpeta vieja con un fichero oculto de sincronización (uno que `noSeCopia` reconozca) y otro caso con un fichero normal, para las pruebas. Pruebas: amplía `pruebas/pasar-a-administraciones.mjs` y `pruebas/unir-ficha-a-mano.mjs`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: unir dos fichas y pasar una a Administraciones; en el ARCHIVO no queda la carpeta vieja, tampoco si llevaba un fichero oculto de sincronización.
- Lo mira Claude: con una carpeta vieja que tiene un fichero normal, la carpeta se queda y sale el aviso ámbar con su nombre.
- Francisco, la próxima vez que una o pase una ficha en el instituto: que en ARCHIVO › Personal no quede la carpeta vieja. [solo en: el instituto]

## Revisión y respuestas durante el trabajo
Tarea pequeña, sin segundo revisor: la sesión compara lo hecho con la instrucción (18-dic-2026).
- Una carpeta que solo tiene ficheros o carpetas de sincronización cuenta como vacía y se quita con ellos: coincide (`Carpetas.quitarSiVacia`; pruebas `quitar-carpeta-si-vacia` 2, y `unir-ficha-a-mano` / `pasar-a-administraciones` con un `desktop.ini` dentro).
- Si está ocupada, reintenta varias veces durante unos segundos (1, 2, 3 y 4 s): coincide (prueba 4a y 4b).
- Si no puede quitarla, aviso ámbar «La carpeta «<nombre>» del ARCHIVO se ha quedado vacía y no he podido quitarla.», sin deshacer el traslado ni quitar el verde: coincide (`CarpetaVieja`; el caso «ocupada» está probado en la pieza, no en la pantalla: el disco de mentira no se ocupa).
- Si tiene algo de verdad dentro, no se toca y el aviso lo dice: coincide (prueba 4e y 4f de `pasar-a-administraciones`; 3b y 3c de la pieza).
- Vale para «Es la misma persona que…» y para «Pasar a Administraciones…»: coincide.
- No lo he podido ver: el aviso ámbar de la carpeta ocupada en un Drive de verdad, y que los reintentos no retrasen la ficha (aún no hay ficha nueva enseguida: es la fila 1016; hoy la espera, si la hubiera, es de hasta 10 s tras el traslado).
- Qué hace la app que el texto no pide: nada. Las dos carpetas vacías que ya hay en el ARCHIVO no se tocan.
