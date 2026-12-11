# 924 — «Cuándo se hace» desde el asunto

**Título llano:** Decir desde el asunto en qué casos sale cada tarea, buscando el dato
**Para qué:** que un trámite con variantes se monte desde el caso real, y que elegir el dato sea fácil aunque el centro tenga cientos.
**Partes (tema 921):** 1) El interruptor «Guía» en el asunto (fila 922) · 2) La tarea con su ayuda (fila 923) · 3) «Cuándo se hace» desde el asunto, con buscador de datos (fila 924) · 4) El mapa de la guía (fila 925) · 5) Retirar la guía propuesta por Claude (fila 926)

## Lo que escribió Francisco
«Una cosa esencial es la opción de tener unas tareas u otras dependiendo del campo Cuándo se usa.»
«Pueden ser cientos los tipos de datos que terminemos teniendo. Si me muestras un desplegable con todos, será realmente difícil acertar.»
Eligió «1» a que la condición vaya en cada tarea, heredada de la de encima.
(Todo lo que dijo, en `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`.)

## Lo que entendió Claude (acordado con Francisco el 11-dic-2026)
- Con «Guía» encendido (fila 922), cada tarea de la guía lleva bajo la frase un botón con su condición: **«Siempre»** o **«Solo si <dato>: <valores>»**. Con «Guía» apagado se ve la condición, sin botón, solo si no es «Siempre».
- Al pulsarlo se abre, debajo de la tarea y sin ventana, «¿Cuándo se hace esta tarea?»: «Siempre — sale en todos los asuntos de este tipo.» y «Solo si… — sale solo cuando un dato del asunto vale lo que marques; con el dato sin rellenar sale en amarillo.»
- Con «Solo si…», **el dato se busca escribiendo**. Antes de escribir se ofrecen solo: «De este tipo de asunto» (los datos de lista que ya usa el tipo) y «Siempre disponibles» («Por qué vía», «Clase del tercero» y «Enseñanza del alumno»), con la línea «Los demás datos del centro salen al escribir.» Al escribir salen además los «Otros datos de lista del centro» que coinciden. Cada dato enseña sus valores entre paréntesis.
- Solo se ofrecen datos que son una lista cerrada de valores.
- Si lo escrito no existe, la última línea es **«+ Crear el dato «…»»**, con el aviso «Mira antes si alguno de los de arriba ya sirve.» cuando hay parecidos; crearlo pide sus valores y lo deja como dato de lista del tipo.
- Elegido el dato, se ve su nombre con «Cambiar» y sus valores como casillas.
- **«Por qué vía»** es nuevo en «Solo si»: mira la vía apuntada en «Lo pide» del asunto.
- **Herencia:** la tarea que se escribe entre dos que tienen la misma condición nace con esa condición; la que se añade al final nace en «Siempre».
- En el asunto todo sigue como hoy: la tarea sale o no según el dato, no cuenta si no sale, y con el dato vacío sale en amarillo con «Falta: <dato>», que se rellena pulsando ahí.

## Pantalla de prueba
- Aprobada el 11-dic-2026: `docs/pantallas/921.html` · https://claude.ai/artifact/DbSrt4h6Po3iPMBUyjeBPc
- De la pantalla, esta fila hace el botón de la condición, sus dos respuestas y el buscador de datos. En la pantalla el dato del asunto se rellena en una línea «Datos del asunto» que es solo de la maqueta: en la app se rellena donde hoy.

## Casos
- Casos 1 y 7 del tema.
- Escribir «baja» en el buscador enseña «Motivo de la baja» con sus valores; sin escribir, no sale.
- Crear «Qué certificado pide» con «Normal, Con horario» desde la tarea «Emisión del certificado» y marcar «Normal».
- Una tarea de «Solo si Por qué vía: Teléfono» en un asunto que llegó en persona: no sale.

## Qué NO se hace en esta tarea
- Condiciones sobre dos datos a la vez desde el asunto: las que ya existan se respetan y se enseñan; ponerlas sigue en la pantalla grande.
- Condición en el rótulo: el rótulo solo nombra.
- El mapa: fila 925.

## Notas técnicas de Claude
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md` entero y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- Lo nuevo se añade, no sustituye: un asunto con hitos, y un asunto de lista de tareas con el interruptor apagado, se ven y funcionan como hoy. Las tareas con papel y recorrido siguen igual.
- Cambios quirúrgicos; ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; una sola tanda de pruebas al final. Colores, letras y botones, los de la app: la pantalla de prueba solo dice qué hay y dónde va.
- Depende de la fila 922.
- Reutilizar la ventana de elegir campo no vale tal cual (es una ventana y aquí va debajo de la tarea), pero sí su buscador y su «+ Crear» (`js/campos-elegir.js`, `js/campos-crear-pasos.js`): un solo buscador de campos en la app, con un modo «solo de lista». Los campos de lista, de `TextoCondicional.camposDeLista` como en `js/guias-cuando.js`.
- «Por qué vía»: en `js/solo-si.js`, un dato fijo más (como `CAMPO_TERCERO` y `CAMPO_ENSENANZA`), con las vías que ofrece «Lo pide» (`js/ficha-bloques.js`) y el valor de `ficha.via`. Ofrecerlo también en `js/guias-cuando.js` para la pantalla grande.
- Insertar una tarea entre dos: el «+» que ya tiene el editor a toda pantalla (fila 737), llevado a la lista del asunto con «Guía» encendido.
- Demostración y `docs/CASOS-DE-PRUEBA.md`: añadir lo necesario para ver cada caso. Línea en `js/novedades.js`. Poner al día el hijo de `docs/contexto/` que toque.

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido, cada tarea de la guía enseña «Siempre» o su «Solo si…» como botón.
- El buscador, sin escribir, enseña solo los datos del tipo y los tres de siempre; al escribir, los del centro que coinciden, con sus valores.
- No sale ningún dato que no sea de lista.
- «+ Crear el dato «…»» pide valores y lo deja elegido; con parecidos a la vista, avisa.
- Elegido el dato, salen sus casillas y «Cambiar».
- «Por qué vía» funciona: la tarea sale o no según la vía del asunto.
- Una tarea escrita entre dos con la misma condición la hereda; una al final nace en «Siempre».
- Con el dato vacío, las tareas salen en amarillo y se rellena desde «Falta: …».
- Un asunto con hitos, y uno de lista de tareas con «Guía» apagado, están como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En CERT. MATRICULA, poner «Solo si Qué certificado pide: Normal» a la emisión en Séneca y escribir debajo la emisión con plantilla.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (11-dic-2026) Segundo revisor en local, a la primera: APROBADA. Coincide: botón «Siempre» / «Solo si…» bajo cada tarea; el panel sin ventana con sus dos textos; el buscador (sin escribir, «Siempre disponibles» y la línea de los demás; al escribir, los del centro con sus valores); nunca un dato que no sea lista; «+ Crear el dato» con el aviso de parecidos, valores y casillas; «Por qué vía» (gris en «En persona», amarillo «Falta: Por qué vía» si está sin apuntar, normal en «Teléfono»); herencia con «＋» y «Siempre» al final; «Falta: …» se rellena ahí mismo y baja el contador; guía apagada con la condición sin botón; el otro asunto del tipo no cambia; asuntos con hitos y de lista con guía apagada como antes; consola sin errores; pantallas y crear/cerrar un asunto bien.
- No lo he podido ver (revisor): cambiar la vía desde «Lo pide» en la ficha (en el asunto de prueba el tipo no tiene «Lo pide»; la vía se apuntó desde «Falta: Por qué vía»); la prueba propia lo simula guardando la vía y repintando.
- El revisor anota (no es de esta fila): «Siguiente paso:» dice «paso» (palabra de «No usar»); el título de una tarea con «Falta: …» se corta por la etiqueta; con la guía encendida en otro asunto abierto, sus tareas no se ponen amarillas hasta que el asunto se ponga al día (es lo acordado: los demás no cambian).
