# 869 — Correos y documentos de asuntos cerrados

**Título llano:** Que la app reconozca los correos y documentos de un asunto ya cerrado
**Para qué:** que un correo o un documento de uno de nuestros asuntos se reconozca aunque el asunto esté archivado, y que la app proponga reabrirlo.

## Lo que escribió Francisco

Aviso de soporte (fila 834, 3-dic-2026, pantalla «Inicio»):

> Sería bueno que si un correo tiene por asunto el mismo que uno de nuestros asuntos, aunque esté archivado, el sistema lo detecte y proponga guardarlo en él. Ahora lo hace solo con los asuntos vivos. Debería también ver en los cerrados y proponer su reapertura.

A la propuesta de Claude (4-dic-2026), con las dos cosas que no había pedido (los documentos de «Por clasificar» y el hilo del correo): «1» (todo junto).

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)

**Por qué pasa hoy.** Desde la fila 64 (sep-2026), al archivar un asunto su ficha sale de `_GESTOR/asuntos.json` y baja a `_ficha.json` de su carpeta. La bandeja y «Por clasificar» solo buscan en `asuntos.json`, así que no encuentran ningún asunto cerrado después de esa fila. Las tarjetas ya saben qué ofrecer con un asunto cerrado; solo no llegan a encontrarlo. Es un arreglo.

**Qué verá la usuaria:**
- Un correo cuyo asunto lleva el número (A26-0137) o el nombre de un asunto cerrado: la tarjeta dice «Respuesta de» (o «Es de», tras la fila 811) con ese asunto y «asunto cerrado», como hoy con los archivados antiguos.
- Sus botones, los de hoy: «Reabrir y guardar aquí» (el principal) y «Guardar sin reabrir».
- Lo mismo con la respuesta a un correo de un asunto cerrado aunque quien contesta haya cambiado el asunto del correo: se reconoce por el hilo de la conversación. Solo con los asuntos que se archiven desde ahora; los archivados antes, solo por número y nombre.
- En «Por clasificar», un documento cuyo nombre o texto lleva el número de un asunto cerrado: «Es de» con ese asunto, con «Reabrir y guardar aquí» y «Guardar sin reabrir» (lo que ya prometía la fila 760).
- Si un abierto y un cerrado encajan a la vez, manda el abierto.
- Nada se guarda sin pulsar. «Elegir asunto» y «Crear asunto con él» siguen ahí por si la propuesta se equivoca.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- No se busca en el ARCHIVO por tercero ni por tipo: eso ya lo ordena la fila 811 («Podría ir en»).
- No se recorren las carpetas del ARCHIVO: solo el índice guardado.
- Los asuntos archivados antes de esta fila no ganan su hilo de correo (no se reconstruye).
- No cambia qué hace Gmail con los correos de un asunto archivado (fila 480).

## Notas técnicas de Claude
- **Va detrás de la fila 811** (`docs/811-RECONOCER-EL-ASUNTO.md`): úsese su pieza única de propuestas (`js/propuesta-de-asunto.js` o como se haya llamado), no una copia aparte. Si la 811 no está HECHA, esta fila no se empieza.
- **Número y nombre:** `Bandeja.asuntoPorNumeroEnElTexto` y `asuntoQueYaExiste` (`js/bandeja-huella.js`) buscan hoy solo en `App.E.registro.asuntos`. Que, si no encuentran un abierto, busquen en el índice del ARCHIVO (`IndiceArchivo.leerDisco({ todos: true })`, todos los cursos), por `numero` y por `nombre` de cada entrada (el nombre archivado puede ir sin el tercero, fila 648: comparar también con el nombre que tenía abierto si el índice lo guarda, o solo por número). Devolver `{ nombre, ficha }` con una ficha que `Bandeja.estaArchivado` dé por cerrada (`estado: 'cerrado'`) y con `categoria` y `tercero`, que es lo que necesita `Bandeja.reabrirYGuardar` (`js/bandeja-guardar.js`) y `App.meterSueltoEnAsuntoElegido(…, 'reabrir')` (`js/documentos-sueltos-numero.js`).
- El índice se lee del disco: que no se lea una vez por tarjeta. Una sola lectura por pintada de la bandeja o de «Por clasificar» (o la copia que ya tenga la app en memoria), y la búsqueda síncrona sobre ella.
- **El hilo:** al archivar (`js/asuntos-archivar.js` / `js/archivo-indice-construir.js`, `entradaDe`), la entrada del índice guarda las huellas de sus hilos: solo `id` y `matriculas` de `ficha.hilos`. `asuntoDelHilo` y `asuntoDeLaMatricula` miran también esas huellas del índice si no hay un abierto. Al reabrir, la ficha vuelve con sus hilos como hoy.
- Si un número o un nombre encaja en un abierto y en un cerrado, gana el abierto (los números son anuales y únicos: no debería pasar con el número).
- Demostración (`js/demo/`): un asunto archivado con número; un correo en la bandeja con ese número en el asunto; otro que responde a un hilo suyo con el asunto cambiado; un documento suelto con ese número en el nombre.
- Pruebas nuevas en `pruebas/`: número de un archivado en el asunto del correo; hilo de un archivado; documento suelto con el número de un archivado; abierto y cerrado a la vez, gana el abierto; sin nada, la tarjeta como hoy. Las pruebas de las filas 64, 88, 627, 760 y 811 siguen en verde.
- Línea en `js/novedades.js`. Al terminar, actualizar `docs/contexto/CORREO-Y-SENECA.md`, `docs/contexto/DOCUMENTOS.md`, `docs/contexto/ASUNTOS-ARCHIVO.md` (la entrada del índice lleva los hilos) y `docs/contexto/QUE-ESTA-HECHO.md`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En demostración, la bandeja: el correo con el número del asunto archivado dice ese asunto y «asunto cerrado», con «Reabrir y guardar aquí».
- «Reabrir y guardar aquí» reabre el asunto y guarda el correo dentro.
- La respuesta con el asunto cambiado también lo reconoce.
- «Por clasificar»: el documento con el número del archivado dice «Es de» y ofrece reabrir.
- Con un correo real a un asunto ya cerrado, que la tarjeta lo reconozca (solo Francisco, en la app real).

## Revisión y respuestas durante el trabajo
- Tarea pequeña: sin segundo revisor; la sesión compara lo hecho con la instrucción (5-dic-2026, copia de pruebas en local, `pruebas/asuntos-cerrados-reconocer.mjs`, que sin el cambio falla):
  - coincide: un correo con el número de un asunto cerrado dice «Es de» ese asunto, «asunto cerrado» y «por el número», con «Reabrir y guardar aquí» (principal) y «Guardar sin reabrir» (en la demostración, el certificado archivado de Sara Ibarra).
  - coincide: la respuesta con el asunto cambiado se reconoce por el hilo («responde a nuestro correo»); solo con los asuntos que se archiven (o se reconstruya el índice) desde ahora, los de antes solo por número y nombre.
  - coincide: en «Por clasificar», un PDF con el número del cerrado en el nombre dice «Es de» con «asunto cerrado», «Reabrir y guardar aquí» y «Guardar sin reabrir»; «Crear asunto con él» y «Guardar en un asunto» siguen ahí sin destacar. El lector del texto del PDF espera a que el índice esté leído.
  - coincide: si encajan un abierto y un cerrado, manda el abierto (en cualquier orden); sin nada que lo nombre, la tarjeta es la de siempre; el número tiene que ir suelto y entero.
  - coincide: nada se guarda sin pulsar; el índice se lee una sola vez por pintada (`CerradosReconocer`, js/asuntos-cerrados-reconocer.js) y se vuelve a leer solo cuando cambia.
  - lo que la instrucción no decía y hubo que hacer: «Guardar sin reabrir» sobre un cerrado cuya ficha ya vive en su carpeta dejaba en `asuntos.json` una ficha suelta (solo con notas e hilos); ahora la nota del correo y el hilo se escriben en la `_ficha.json` de su carpeta y en el índice (`js/bandeja-guardar-archivado.js`). Esto arregla también el mismo caso desde «Elegir asunto».
  - no lo he podido ver: un correo real a un asunto cerrado (solo Francisco, en la app real); por nombre, solo encaja si el asunto del correo lleva el nombre de la carpeta archivada (la fila 648 quita a la persona del nombre al archivar), por número siempre.
  - la demostración trae ahora `demo-correo-6` y `demo-correo-7` y un PDF suelto más; `pruebas/bandeja-latido.mjs` esperaba solo cinco correos y se ha actualizado.
