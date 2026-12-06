# 843 — Llamada sin asunto

**Título llano:** Apuntar una llamada desde Inicio, sin asunto
**Para qué:** apuntar una llamada al momento, sin abrir un asunto, y después llevarla a su asunto o dejarla suelta.

Tema 644 (idea 640). Va detrás de la fila 639 (llamar por teléfono), que está HECHA.

## Lo que escribió Francisco

Durante el diseño del tema 565 (13-nov-2026):

> Me gustaría también poder anotar llamadas emitidas, y sobre todo, recibidas, no ligadas a una tarea.

Idea 640 (13-nov-2026), tal como quedó en la cola:

> Apuntar una llamada sin asunto, con un botón en Inicio para apuntarla al momento, eligiendo después el asunto o dejándola suelta.

A la propuesta de Claude (3-dic-2026): «Me encaja.» Sin pantalla de prueba: «1».

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)

Sin pantalla de prueba: lo que verá y hará la usuaria es lo de este apartado.

El botón en Inicio:
- En la cabecera de Inicio, junto al tablón, hay un botón con el mismo icono del teléfono de la fila 639, sin texto. Al pasar el ratón: «Apuntar llamada».
- Solo lo ven los perfiles de Administración (los directivos no ven tablón ni «Ha llegado», y tampoco este botón). En «solo consulta» el botón no apunta nada, como el de la cabecera del asunto.

La ventana «Apuntar llamada» desde Inicio:
- Es la misma ventana de la fila 639, con «Me han llamado» ya elegido. «He llamado yo» se puede elegir igual.
- «Quién ha llamado» (o «A quién»): una casilla que se busca escribiendo entre todas las personas y empresas que la app conoce (alumnado, tutores legales, personal, empresas, administraciones y otros). Cada resultado dice su nombre, qué es (por ejemplo «madre de Ortega Lima, Rosa», «Personal», «Empresa») y su teléfono, con el botón de copiarlo; una línea por teléfono. Solo salen los que tienen teléfono. Se elige uno pulsándolo.
- Debajo sigue «Otra persona o número», como en la fila 639: escribir en ella suelta a la persona elegida.
- «Qué ha pasado» sale solo con «He llamado yo», como hoy.
- Nuevo: «¿De qué asunto es?», que se puede dejar vacío. Es una casilla que se busca escribiendo entre los asuntos abiertos (número, tipo y tercero). Con una persona elegida, salen primero, sin escribir nada, los asuntos abiertos donde está esa persona (como tercero, como tutor legal del tercero, como quien lo pide o como relacionado). Vacía pone «Ninguno todavía».
- Si se elige un asunto que tiene tareas, aparece debajo «¿Es de una tarea?», igual que desde la cabecera del asunto.
- «Comentario», el día y la hora (se pueden cambiar) y quien la apunta, como hoy.
- «Apuntar» pide lo mismo que hoy: persona, «Qué ha pasado» (si he llamado yo) y día y hora. El asunto no es obligatorio.

Al apuntar:
- Con asunto: queda exactamente igual que si se hubiera apuntado desde la cabecera de ese asunto (en su Registro y, si se eligió, bajo su tarea, que se marca sola si es de llamar y se habló).
- Sin asunto: queda «por clasificar». Un aviso verde lo dice: «Llamada apuntada. Está en Por clasificar.»

«Ha llegado» y «Por clasificar»:
- En la línea «Ha llegado» de Inicio se añade un trozo más: «N llamadas por clasificar» («1 llamada por clasificar»), con el mismo aspecto que los de correos y documentos. Sin ninguna, no sale.
- Al pulsarlo se abre «Por clasificar» enseñando solo las llamadas, como hacen hoy los otros dos trozos.
- Dentro de «Por clasificar» hay un bloque más, «Llamadas por clasificar (N)», plegable como el de los correos.
- Cada llamada es una línea: día y hora, «Llamada recibida de …» o «Llamada a …» con el teléfono, «Hablado» o «No contesta», el comentario y quien la apuntó. La más reciente arriba.
- Cada una tiene dos botones a la vista, «Llevar a un asunto» y «Dejarla suelta», y un «⋮» con «Corregir».

«Llevar a un asunto»:
- Abre una ventana con «¿De qué asunto es?» (la misma casilla de arriba, con los asuntos de esa persona primero) y, al elegirlo, «¿Es de una tarea?» si tiene tareas.
- Debajo del buscador, «Nuevo asunto»: abre «Nuevo asunto» con esa persona ya puesta como tercero (si es una persona que la app conoce); al crear el asunto, la llamada entra en él sola.
- Al pulsar «Llevar», la llamada sale de la lista y queda en el asunto como si se hubiera apuntado desde su cabecera, con su día y su hora de entonces y quien la apuntó entonces. Un aviso verde lo dice, con el número del asunto.
- Solo se lleva a asuntos abiertos.

«Dejarla suelta»:
- La llamada sale de la lista sin preguntar y pasa a «Llamadas sueltas». Un aviso verde lo dice.
- Al final del bloque «Llamadas por clasificar» hay un enlace «Llamadas sueltas (N)». Abre una ventana ancha con todas las sueltas, la más reciente arriba, y un buscador que busca en la persona, el teléfono y el comentario.
- Cada suelta tiene «Llevar a un asunto» (igual que arriba) y «⋮» › «Corregir».

Corregir:
- Una llamada por clasificar o suelta se corrige con la misma ventana «Corregir llamada» de la fila 639, con todo relleno. Se puede cambiar todo; la casilla «¿De qué asunto es?» no sale (para eso está «Llevar a un asunto»).
- Al guardar, queda con la marca «corregida», y lo de antes no se pierde: al llevarla a un asunto, su Registro recibe también la línea «Llamada del <día y hora> corregida. Antes: <cómo estaba>», con el día y la hora de la corrección y quién la hizo.
- Una llamada no se borra nunca, tampoco las sueltas.

Lo demás de la fila 639 no cambia: los botones del teléfono de la cabecera del asunto y de la tarea siguen igual.

## Pantalla de prueba

- Sin pantalla: la ventana ya existe (fila 639) y la lista funciona como «Por clasificar». Lo aprobado es este texto (Francisco, 3-dic-2026: «1»).

## Qué NO se hace en esta tarea

- La app no marca números ni abre ningún programa de teléfono.
- No se borra ninguna llamada.
- Una llamada que ya está en un asunto no se cambia de asunto ni de tarea.
- Los directivos no ven ni apuntan llamadas sin asunto.
- No cambia «Qué me toca» ni la tabla de Inicio. No hay aviso ni sonido por las llamadas por clasificar: solo el trozo de «Ha llegado».

## Notas técnicas de Claude

- Leer antes `docs/639-LLAMAR-POR-TELEFONO.md` y los ficheros `js/llamadas*.js` (fila 639): la ventana es `Llamadas.abrir`, las personas de un asunto `js/llamadas-personas.js`, el guardado `Llamadas.apuntar`. Se reutilizan; se añade lo nuevo en ficheros propios (`js/llamadas-sin-asunto*.js`), cada uno por debajo de 400 líneas y apuntado en su `js/cargar-piezas-N.js`. Ninguno de los ficheros de la fila 639 debe pasar de 400 líneas: si hace falta, se engancha por un punto nuevo (por ejemplo, una opción `o.inicio` de `Llamadas.abrir`), nunca con `U.envolver`.
- Dónde se guarda: las llamadas sin asunto (por clasificar y sueltas) en un fichero nuevo `_GESTOR/llamadas.json`, una lista con `{ id, estado: 'clasificar'|'suelta', cuando, quien, llamada: {…como en la fila 639…}, correcciones: [{ cuando, quien, antes }] }`. Todo guardado por `ColaGuardado`, fundiendo por `id` (dos ordenadores pueden apuntar a la vez). Nada se guarda dos veces.
- Llevar a un asunto: primero se escribe en el asunto (por el mismo camino que una llamada desde su cabecera, con `cuando` y `quien` originales, y las líneas de corrección); solo cuando eso ha salido bien se quita de `llamadas.json`. Si falla lo segundo, la llamada sigue en la lista y se avisa en ámbar (`U.accesorio`); al volver a llevarla, no se duplica en el asunto (mirar el `id`).
- «Nuevo asunto» con la persona puesta: por el camino que ya usa «Por clasificar» para crear un asunto con su tercero (`docs/CREAR-ASUNTO-DESDE-POR-CLASIFICAR.md`); al crearse, se lleva la llamada.
- Personas con teléfono de toda la app: de los mismos sitios de donde ya los saca la app (`Datos` para alumnado, tutores legales con su custodia, personal con `cargarPersonal`; terceros de los CSV de la app para empresas, administraciones y otros). La lista se carga al abrir la ventana, no en cada tecla. Lo que se elige entre muchos va en casilla que se busca escribiendo (`docs/REGLAS-NEGOCIO.md`, reglas para toda la app; fila 660).
- Asuntos donde está una persona: tercero, tutor legal del tercero (alumnado), quien lo pide y relacionados, con los datos que ya usa la app para eso.
- «Ha llegado»: el trozo nuevo con `trozoHaLlegado` de `js/inicio.js`; abre `App.irVista('clasificar', 'llamadas')`. El bloque plegable, como `BandejaPantalla`.
- Perfil directivo: ni botón, ni trozo, ni bloque (`docs/PERFIL-DIRECTIVO.md`). «Solo consulta»: los botones no escriben (`SoloConsulta.activo()`).
- Datos inventados: añadir a la demostración (también a la grande) unas llamadas por clasificar y unas sueltas, con una corregida, y apuntar los casos en `docs/CASOS-DE-PRUEBA.md`.
- Línea en `js/novedades.js`. Al terminar, poner al día `docs/contexto/QUE-ESTA-HECHO.md`, `docs/CONTEXTO-CORTO.md`, `docs/VOCABULARIO.md` (palabras nuevas: «¿De qué asunto es?», «Ninguno todavía», «Llamadas por clasificar», «Llevar a un asunto», «Dejarla suelta», «Llamadas sueltas», «Llevar») y el hijo de `docs/contexto/` que toque.
- Fila grande: lleva segundo revisor y la parada en la dirección de prueba.

## Cómo lo comprueba el segundo revisor

- En Inicio, junto al tablón, hay un botón con el icono del teléfono; al pasar el ratón dice «Apuntar llamada».
- Con el perfil directivo, en Inicio no hay botón del teléfono ni trozo de llamadas en «Ha llegado».
- Al pulsarlo sale «Apuntar llamada» con «Me han llamado» elegido y la casilla «¿De qué asunto es?» con «Ninguno todavía».
- Escribiendo en «Quién ha llamado» salen personas y empresas de varias clases, cada una con lo que es y su teléfono; el botón de copiar copia el teléfono.
- Al elegir una persona, «¿De qué asunto es?» enseña primero sus asuntos abiertos.
- Al elegir un asunto con tareas aparece «¿Es de una tarea?»; con uno sin tareas, no.
- «Apuntar» sin persona no apunta y dice qué falta; sin asunto sí apunta.
- Apuntada con asunto y tarea: sale en el Registro de ese asunto y bajo esa tarea, no en «Por clasificar».
- Apuntada sin asunto: aviso «Llamada apuntada. Está en Por clasificar.» y en «Ha llegado» sale «1 llamada por clasificar» (o la cuenta que toque).
- Al pulsar ese trozo se abre «Por clasificar» con solo las llamadas; el bloque «Llamadas por clasificar (N)» se pliega y se despliega.
- Cada línea enseña día y hora, persona y teléfono, «Hablado» o «No contesta», comentario y quién la apuntó, con «Llevar a un asunto», «Dejarla suelta» y «⋮» › «Corregir».
- «Llevar a un asunto» con un asunto: la llamada sale de la lista, el aviso dice el número del asunto y en su Registro está con su hora de entonces.
- «Llevar a un asunto» › «Nuevo asunto»: sale «Nuevo asunto» con la persona puesta; al crearlo, la llamada está en su Registro.
- «Dejarla suelta»: sale de la lista y «Llamadas sueltas (N)» sube en uno; su ventana la enseña y el buscador la encuentra por persona, teléfono y comentario.
- Una suelta se lleva a un asunto desde su ventana.
- «Corregir» de una por clasificar: sale «Corregir llamada» sin «¿De qué asunto es?»; al guardar sale «corregida»; al llevarla a un asunto, su Registro tiene también la línea «Llamada del … corregida. Antes: …».
- No hay ningún «Borrar» en las llamadas.
- Los botones del teléfono de la cabecera del asunto y de la tarea siguen como antes.

## Qué mirar al terminar

- La próxima llamada que recibas sin tener el asunto abierto, apúntala con el teléfono de Inicio, sin asunto.
- Mira «Ha llegado»: sale «1 llamada por clasificar».
- Púlsalo y lleva esa llamada a su asunto; mírala en el Registro del asunto.

(Lo demás lo comprueba Claude en la dirección de prueba con datos inventados.)

## Revisión y respuestas durante el trabajo

- (6-dic-2026) Revisor local: APROBADA a la primera, los 18 puntos y las 3 fijas BIEN. No visto: un perfil directivo real (solo con la clase `perfil-directivo`). Avisos suyos: «Llevar a un asunto» con una llamada de texto libre abre con la lista de asuntos vacía hasta escribir; en A26-0045 la llamada con tarea no sale bajo la fila de la tarea (pasa igual desde la cabecera, fila 639). Decisión de la sesión: «Quién ha llamado» muestra los tutores legales juntando sus dos entradas (RegAlum y datos guardados); sin la relación (madre/padre) dice «tutor/a legal de …».
