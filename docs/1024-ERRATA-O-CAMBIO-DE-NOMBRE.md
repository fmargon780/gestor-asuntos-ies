# 1024 — Errata o cambio de nombre

**Título llano:** Distinguir una errata de un cambio de nombre al buscar los cambios anteriores
**Para qué:** que «Buscar cambios de nombre anteriores» deje poner el nombre de hoy a las carpetas de una persona escrita de otra forma sin dejar en su ficha un cambio de nombre que no ocurrió, y que deje apartar lo que no hay que tocar.

## Lo que escribió Francisco

De la fila 1012 (vista por Claude con Francisco en el Chrome del instituto el 18-dic-2026, al hacer el paso de la fila 999):

> Que «Buscar cambios de nombre anteriores» deje juntar las carpetas sin apuntar un cambio de datos, o quitar de la lista lo que no es un cambio (de la fila 999). En el instituto, el 18-dic-2026, enseña 14 carpetas (11 de alumnado y 3 de personal) y ninguna es un cambio real: son erratas («Carrerras», «Hardaoui»), el mismo nombre escrito de otra forma («Ech-Cheriguy , Fátima», «Juan José Santana Fabra») o carpetas antiguas con algo delante del nombre («ESO E», «Música 1º», «Certificado de tutorías»). Su único botón, «Apuntar el cambio y juntar las carpetas», dejaría en la ficha de cada persona un cambio de nombre que no ocurrió.

Y el tema 1014: «Distinguir una errata de un cambio de nombre. Para qué: que la búsqueda de cambios de nombre anteriores deje juntar las carpetas de una misma persona escrita de otra forma sin dejar en su ficha un cambio de nombre que no ocurrió.»

## Lo que entendió Claude (acordado con Francisco el 18-dic-2026)

En Ajustes › Herramientas › «Buscar cambios de nombre anteriores», cada carpeta encontrada lleva **tres botones** en lugar de uno, en este orden:

1. **«Está mal escrito: poner el nombre de hoy»** (el primero, porque será lo más habitual). Pone a la carpeta el nombre que tiene hoy la persona; si ya tiene otra carpeta en el ARCHIVO, las junta en una, igual que hoy. **No apunta nada en su historia de cambios.** Aviso verde: «Las carpetas de <nombre de hoy> tienen ya el nombre de hoy.»
2. **«Es un cambio de nombre: apuntarlo y poner el nombre de hoy»**: lo mismo que hace hoy «Apuntar el cambio y juntar las carpetas» (línea «antes del <fecha> · nombre: … → … · encontrado en sus carpetas» en su historia, y las carpetas con el nombre de hoy). El aviso verde no cambia. El botón antiguo desaparece: lo sustituye este.
3. **«Dejarla como está»**: no toca la carpeta. La quita de la lista y la aplicación lo recuerda: no vuelve a salir en las búsquedas siguientes, desde ningún ordenador. Aviso verde: «No volverá a salir en esta lista.»

Debajo de la lista, si hay alguna apartada, un enlace **«Ver las que dejé como están (N)»** que despliega esas carpetas, cada una con su nombre, dónde está y un botón **«Volver a enseñarla»**, que la devuelve a la lista de arriba (con sus tres botones) en la próxima búsqueda, que se hace al momento. Si al buscar no hay nada nuevo pero sí apartadas, sale el texto de siempre («No he encontrado ninguna carpeta con un nombre distinto del de hoy.») y debajo el enlace.

**Los asuntos abiertos del formato antiguo dejan de salir.** Un asunto abierto cuyo nombre lleva delante del nombre de la persona el grupo o un texto libre (formato antiguo: `AAMMDD TIPO [AÑO ACADÉMICO] [GRUPO] [campos] [texto libre] Tercero`), por ejemplo «ESO E Pérez García, Juan 1234567», tiene bien el nombre de la persona: lo de delante es parte del nombre del asunto. Si lo que hay en la carpeta, quitado lo de delante, es exactamente el nombre y el número de hoy de la persona, esa carpeta no sale en la lista. Así no se le quita «ESO E» al nombre del asunto (los asuntos de antes conservan su forma de nombrarse). En las carpetas de persona del ARCHIVO, en cambio, eso mismo **sí** sale en la lista (allí está mal puesto y lo normal será «Está mal escrito»).

El texto de arriba de la lista pasa a ser: «Estas carpetas llevan el número de una persona, pero con otro nombre. Di de cada una qué es; nada cambia hasta que pulses.»

En «solo consulta» se ve la lista y el enlace de las apartadas, sin ningún botón (como hoy).

Si se pulsa «Está mal escrito» en algo que sí era un cambio de nombre, se apunta después desde la ficha de la persona con «Apuntar un cambio anterior» (ya existe); no hay deshacer.

## Casos
- «Carrerras Ruiz, Ana 1234567» en ARCHIVO › ALUMNADO y la alumna se llama hoy «Carreras Ruiz, Ana»: «Está mal escrito» → la carpeta se junta con la de «Carreras Ruiz, Ana 1234567» (o toma ese nombre si no había otra); su ficha no tiene ninguna línea nueva.
- «Ech-Cheriguy , Fátima 1234567» (espacio antes de la coma): sale en la lista; «Está mal escrito» lo deja con el nombre de hoy.
- «Santana Fabra, Juan José» escrito «Juan José Santana Fabra»: sale; «Está mal escrito».
- Asunto abierto «250915 CERTIFICADO ESO E Pérez García, Juan 1234567» y el alumno se llama hoy «Pérez García, Juan»: no sale en la lista; el asunto no se toca.
- La misma forma con algo delante, pero como carpeta de persona en ARCHIVO › ALUMNADO («Música 1º Pérez García, Juan 1234567»): sí sale.
- Un alumno que de verdad cambió de nombre (Lucía → Leo): «Es un cambio de nombre…», como hasta hoy.
- Una carpeta de personal cuyos cuatro caracteres coinciden con otra persona que comparte un apellido, y que no es ella: «Dejarla como está». Sale en «Ver las que dejé como están (1)»; «Volver a enseñarla» la devuelve.
- Dos ordenadores: lo apartado en uno no sale en el otro al buscar.

## Pantalla de prueba
- No se pidió. Francisco aprobó el 18-dic-2026 el boceto:

        Carrerras Ruiz, Ana → Carreras Ruiz, Ana
          · ARCHIVO › ALUMNADO › Carrerras Ruiz, Ana 1234567
          [Está mal escrito: poner el nombre de hoy]  [Es un cambio de nombre: apuntarlo y poner el nombre de hoy]  [Dejarla como está]
        …
        Ver las que dejé como están (2)

## Qué NO se hace en esta tarea
- Que la aplicación decida sola qué es una errata: siempre lo dice quien la usa.
- Renombrar asuntos cerrados o documentos ya hechos (regla de la idea 993).
- Deshacer lo hecho con cualquiera de los dos primeros botones.

## Notas técnicas de Claude
- Todo en `js/cambios-anteriores.js` (158 líneas). Si pasa de 400, sacar la pantalla del bloque a un fichero nuevo (`js/cambios-anteriores-lista.js`, apuntado en `js/cargar-piezas-3.js` tras `js/cambios-anteriores.js`).
- «Está mal escrito»: la parte de renombrar de `juntar(f)` sin `CambiosDeDatos.apuntarLinea`. Separar `juntar` en `ponerNombreDeHoy(f)` (solo `TerceroRenombrar`) y `juntar(f)` (línea + `ponerNombreDeHoy`). Ni la de errata deja la persona buscable por el nombre mal escrito.
- Apartadas: nueva lista `noEsCambio` en `_GESTOR/cambios-de-datos.json`, `[{ clave, texto, quien, cuando }]`, donde `texto` es el texto de carpeta (`f.textos`, uno por entrada) y `clave` la de `CambiosDeDatos.claveDe`. Guardar por el mismo camino que el resto del fichero (`ColaGuardado`), fundiendo por elemento y conservando claves que no se conozcan. `CambiosDeDatos.leer` la devuelve vacía si no existe. En `buscar()`, un texto de carpeta apartado para esa clave no se cuenta; una fila sin textos que contar no sale. La lista de apartadas de abajo se arma desde `noEsCambio` (nombre de la persona de hoy por la clave; si ya no existe, el texto tal cual). «Volver a enseñarla» quita la entrada y vuelve a `mirar()`.
- Formato antiguo: en `textosDeCarpetas`, solo para `donde: 'asunto'`, y en `huella` (o junto a ella): si el texto normalizado (con `norm` y la coma tratada como hoy en `mismoNombre`) **termina** en ` ` + el texto de hoy de la persona normalizado (`App.textoTercero`, nombre más número), no es huella. No aplicar a `donde: 'archivo'`.
- `SoloConsulta.activo()` antes de cualquier escritura (también al apartar y al volver a enseñar).
- Demostración (`?cambios=anteriores` y la grande): añadir una carpeta de ARCHIVO con errata del mismo número que una alumna de hoy, un asunto abierto con formato antiguo y «ESO E» delante del nombre de hoy (no debe salir) y una entrada ya apartada en `noEsCambio`. Ponerlo en `docs/CASOS-DE-PRUEBA.md` (fila «Cambios anteriores y documento»). Ampliar `pruebas/cambios-anteriores.mjs`.
- Línea en `js/novedades.js`. `docs/VOCABULARIO.md`: «Está mal escrito: poner el nombre de hoy», «Dejarla como está», «Ver las que dejé como están». Poner al día `docs/contexto/PERSONAS.md`, `docs/contexto/QUE-ESTA-HECHO.md` y, si nombra el botón antiguo, `docs/CONTEXTO-CORTO.md`.

## Cómo lo comprueba el segundo revisor
- Con `?demo=1&auto=1&cambios=anteriores`, en Ajustes › Herramientas › «Buscar cambios de nombre anteriores», cada carpeta tiene los tres botones en este orden: «Está mal escrito: poner el nombre de hoy», «Es un cambio de nombre: apuntarlo y poner el nombre de hoy», «Dejarla como está». El botón «Apuntar el cambio y juntar las carpetas» ya no existe.
- El asunto abierto con «ESO E» delante del nombre de hoy no sale en la lista.
- «Está mal escrito» en la carpeta con errata: aviso verde «Las carpetas de … tienen ya el nombre de hoy.»; la carpeta desaparece de la lista; en la ficha de esa alumna no hay línea nueva en «Cambios de sus datos».
- «Es un cambio de nombre…» en otra: deja la línea «antes del … · nombre: … → … · encontrado en sus carpetas» en su ficha.
- «Dejarla como está»: aviso verde «No volverá a salir en esta lista.»; desaparece; abajo sale «Ver las que dejé como están (N)» con N contando también la ya apartada de la demostración; al desplegarlo, la carpeta con «Volver a enseñarla»; al pulsarlo vuelve a la lista con sus tres botones.
- Cerrar y volver a abrir el bloque: lo apartado sigue sin salir.
- Sin nada nuevo que enseñar y con apartadas: sale «No he encontrado ninguna carpeta con un nombre distinto del de hoy.» y el enlace debajo.
- En «solo consulta»: la lista y el enlace se ven, sin ningún botón (tampoco «Volver a enseñarla»).

## Qué mirar al terminar
- En el instituto, con las 14 carpetas reales del 18-dic-2026: que no salgan las de asuntos abiertos con el grupo delante, y pulsar «Está mal escrito» en las erratas. [solo en: el instituto, con los datos reales]

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
