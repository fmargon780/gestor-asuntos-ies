# 922 — El interruptor «Guía» en el asunto

**Título llano:** Escribir la guía de un tipo sin salir del asunto
**Para qué:** que la guía se pueda montar y corregir con el caso real delante, sin cambiar de pantalla y sin tocarla sin querer.
**Partes (tema 921):** 1) El interruptor «Guía» en el asunto (fila 922) · 2) La tarea con su ayuda (fila 923) · 3) «Cuándo se hace» desde el asunto, con buscador de datos (fila 924) · 4) El mapa de la guía (fila 925) · 5) Retirar la guía propuesta por Claude (fila 926)

## Lo que escribió Francisco
«La guía está en blanco y decido escribir las siguientes tareas: a) Solicitud. b) Emisión del certificado. c) Firma del certificado. d) Registro de salida del documento. e) Envío del documento.»
Eligió «1» a que la guía se escriba en el propio asunto, «1» a que ese asunto se ponga al día al guardar, «1» al interruptor que enseña toda la guía y «1» a que sea el interruptor quien decide si lo escrito es del asunto o de la guía.
(Todo lo que dijo, en `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`.)

## Lo que entendió Claude (acordado con Francisco el 11-dic-2026)
- En un asunto de lista de tareas, en la franja del panel («Ahora toca…»), a la derecha, hay un interruptor **«Guía»**.
- **Apagado**, el asunto es el de hoy: enseña solo sus tareas; «+ Añadir tarea» añade una tarea «solo aquí»; nada de lo que se haga cambia la guía. Debajo del panel, la línea «Guía apagada: ves solo las tareas de este asunto. Lo que añadas se queda en este asunto («solo aquí»).»
- **Encendido**, la lista enseña la guía entera del tipo, en su orden y con su número de guía: las tareas que le tocan a este asunto, normales y marcables; las de otros casos (su «Solo si» no se cumple), en gris, sin poder marcarse. Debajo del panel: «Guía encendida: ves la guía entera de <TIPO> y lo que escribas vale para este asunto y para los que nazcan después. Las tareas de otros casos salen en gris.»
- Con «Guía» encendido, en cada tarea de la guía: la frase se cambia escribiendo en ella; a la derecha, «↑» y «↓» para moverla y «✕» para quitarla de la guía. «+ Añadir tarea» añade la tarea a la guía, al final, y el pie dice «Con la guía encendida, la tarea nueva va a la guía y nace en «Siempre».» Las tareas «solo aquí» del asunto siguen saliendo, con su marca, y no se pueden mover.
- Lo que se escribe con «Guía» encendido se guarda en la guía del tipo **y en este asunto** (en sus tareas sin hacer, también lo cambiado y lo quitado; una tarea ya hecha no se toca). **Los demás asuntos abiertos del tipo no cambian en nada**, tampoco reciben las tareas añadidas. Los asuntos que nazcan después nacen con la guía nueva.
  - Desde el 18-dic-2026 (fila 1018) hay un botón que los pone al día a petición; ver `docs/1018-LLEVAR-LA-GUIA-A-LOS-ASUNTOS-ABIERTOS.md`.
- Un asunto de un tipo **sin guía** (lista vacía) se abre con «Guía» encendido. En los demás se abre apagado, y se apaga solo al salir del asunto.
- En «solo consultar» y para un directivo, el interruptor no sale.
- La pantalla grande de la guía (Ajustes › tipo › «Cambiar la guía» y «⋯» › «Cambiar la guía…») sigue como está.

## Pantalla de prueba
- Aprobada el 11-dic-2026: `docs/pantallas/921.html` · https://claude.ai/artifact/DbSrt4h6Po3iPMBUyjeBPc
- De la pantalla, esta fila hace el interruptor, las dos líneas de aviso, la lista con las tareas en gris, escribir la frase, mover, quitar y añadir. No hace «+ Ayuda», «Cuándo se hace» ni el mapa (con «Guía» encendido, los cinco bloques de la derecha siguen saliendo hasta la fila 925). En la app se arrastra o se usan las flechas, lo que ya use la guía.

## Casos
- Caso 4 del tema: con dos asuntos abiertos del mismo tipo, escribir la guía desde uno no cambia el otro.
- Tipo sin guía: el asunto se abre con «Guía» encendido; al escribir cinco tareas y crear otro asunto del tipo, el nuevo nace con las cinco.
- Una tarea hecha en este asunto cuya frase se cambia en la guía: en el asunto conserva la frase con la que se hizo.

## Qué NO se hace en esta tarea
- La ayuda de la tarea: fila 923.
- «Cuándo se hace» desde el asunto: fila 924. Las condiciones que ya tenga la guía se respetan (gris o amarillo), sin poder cambiarlas aquí.
- El mapa: fila 925.
- Cambiar el papel, «Cómo se hace» o «Después se espera a» desde el asunto: se siguen cambiando en la pantalla grande.
- El repaso «Cambios hechos en los asuntos» (fila 824) no cambia: sigue recogiendo lo hecho con «Guía» apagado.

## Notas técnicas de Claude
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md` entero y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- Lo nuevo se añade, no sustituye: un asunto con hitos, y un asunto de lista de tareas con el interruptor apagado, se ven y funcionan como hoy. Las tareas con papel y recorrido siguen igual.
- Cambios quirúrgicos; ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; una sola tanda de pruebas al final. Colores, letras y botones, los de la app: la pantalla de prueba solo dice qué hay y dónde va.
- Pantalla: `js/asunto-sin-hitos.js` (panel y lista) y `js/asunto-sin-hitos-guia.js`; lo nuevo, en un fichero nuevo (por ejemplo `js/asunto-guia-encendida.js`). La guía se lee y se guarda como hace `js/guia-sin-hitos.js` (misma forma de tarea: `texto`, `rotulo`, `papel`, `comoSeHace`, `soloSi`, `id`), por `ColaGuardado`.
- Poner al día este asunto: como el nacimiento (copia de la guía) pero conservando lo hecho; mirar `js/hitos-sincronizar.js`. Ojo: hoy una tarea añadida a la guía llega a todos los abiertos (`Hitos.llevarGuiaAAbiertos`); **cuando el cambio viene de este interruptor no se llama**. Desde la pantalla grande sigue como hoy.
- El estado del interruptor no se guarda: vive mientras el asunto está abierto.
- Dos personas con «Guía» encendido en dos asuntos del mismo tipo: gana el último guardado por tarea, sin perder las tareas del otro (fundir por `id`).
- Demostración y `docs/CASOS-DE-PRUEBA.md`: añadir lo necesario para ver cada caso. Línea en `js/novedades.js`. Poner al día el hijo de `docs/contexto/` que toque.

## Cómo lo comprueba el segundo revisor
- En un asunto de lista de tareas sale el interruptor «Guía» en la franja del panel; apagado, todo es como antes y sale su línea de aviso.
- Encendido, sale la guía entera con las tareas de otros casos en gris y sin poder marcarse, y la otra línea de aviso.
- Encendido: cambiar una frase, mover con ↑ y ↓, quitar con ✕ y añadir una tarea cambian la guía del tipo (se ve en Ajustes › tipo › Guía) y este asunto.
- Otro asunto abierto del mismo tipo no ha cambiado; uno nuevo nace con la guía nueva.
- Apagado, «+ Añadir tarea» añade una tarea «solo aquí» que no está en la guía.
- Un asunto de un tipo sin guía se abre con «Guía» encendido; al salir y volver a un asunto con guía, está apagado.
- En «solo consultar» no sale el interruptor.
- Un asunto con hitos, y uno de lista de tareas con «Guía» apagado, están como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Crear un asunto de un tipo sin guía, escribir tres tareas y crear otro asunto del mismo tipo.
- En un asunto con guía, encender «Guía», cambiar una frase y mirar otro asunto abierto del tipo.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 11-dic-2026, revisor APROBADA: coincide el interruptor y su línea de apagado y de encendido, la lista con la guía entera y lo de otros casos en gris sin casilla (con su motivo «Otro caso: …»), cambiar la frase, ↑, ↓, ✕ y «+ Añadir tarea» (va a la guía, al final), que el otro asunto no cambia y el nuevo nace con la guía nueva, «solo aquí», lo hecho conserva su frase, tipo sin guía abre encendido y se apaga al salir, asuntos con hitos como antes. No lo he podido ver (revisor): «solo consultar» (en la prueba `pruebas/guia-encendida-en-el-asunto.mjs` sí).
- Añadido que el texto no pide pero sale en la pantalla de prueba: el motivo en gris («Otro caso: Solo si …» o «No está en este asunto») y el pie de la guía apagada. Las tareas de papel llevan su frase en una línea aparte, bajo su recorrido.
