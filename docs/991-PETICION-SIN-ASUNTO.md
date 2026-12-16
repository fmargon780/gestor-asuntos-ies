# 991 — Petición de palabra desde Inicio, sin asunto

**Título llano:** Apuntar una petición de palabra desde Inicio, sin asunto
**Para qué:** que lo que alguien pide en persona en el mostrador se apunte al momento aunque no haya asunto, espere en «Por clasificar» y después se lleve a su asunto o quede suelto, sin perderse.
**Partes:** 1) Apuntar una petición de palabra desde la cabecera de cualquier asunto (fila 990). 2) Apuntar una petición de palabra desde Inicio, sin asunto (esta fila).

## Lo que escribió Francisco

Idea 989 (15-dic-2026): «Apuntar una petición de palabra desde la cabecera del asunto y desde Inicio sin asunto, como las llamadas».

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)

Todo funciona como las llamadas sin asunto de la fila 843 (`docs/843-LLAMADA-SIN-ASUNTO.md`), con estas diferencias, que mandan:

El botón en Inicio:
- Junto al teléfono de Inicio (junto al tablón), a su derecha, el mismo bocadillo 💬 de la fila 990, sin texto; al pasar el ratón, «Apuntar petición de palabra». Solo Administración (los directivos no lo ven, como el teléfono de Inicio). En «solo consulta» no apunta nada.

La ventana desde Inicio:
- Título «Petición de palabra». De arriba abajo: «¿De qué asunto es?», «¿Es de una tarea?», «Quién vino», «Día y hora», «Qué pidió». Botones «Cancelar» y «Apuntar».
- «¿De qué asunto es?»: como en las llamadas sin asunto (casilla que se busca escribiendo entre los asuntos abiertos; con una persona elegida, primero sus asuntos abiertos sin escribir nada; vacía, «Ninguno todavía»). Se puede dejar vacía.
- «¿Es de una tarea?»: solo con un asunto elegido que tenga tareas, igual que en la fila 990.
- «Quién vino»: casilla que se busca escribiendo entre **todas** las personas y empresas que la app conoce (alumnado, tutores legales, personal, empresas, administraciones y otros), **tengan teléfono o no**, **una sola línea por persona**: «Ruiz Pérez, Ana · madre de Gómez Ruiz, Lucía», «García López, Pedro · Personal», «Empresa…». Debajo, «Otra persona», con su casilla para escribir el nombre (escribir en ella suelta a la persona elegida). Sin teléfonos ni botón de copiar.
- «Día y hora» con el momento actual (se puede cambiar) y «Qué pidió». Ningún dato es obligatorio.

Al pulsar «Apuntar»:
- Con asunto: queda exactamente como si se hubiera apuntado desde la cabecera de ese asunto (fila 990).
- Sin asunto: queda «por clasificar». Aviso verde: «Petición de palabra apuntada. Está en Por clasificar.»

«Ha llegado» y «Por clasificar»:
- En la línea «Ha llegado» de Inicio, un trozo más: «N peticiones de palabra por clasificar» («1 petición de palabra por clasificar»), con el mismo aspecto que los de llamadas, correos y documentos. Sin ninguna, no sale. Al pulsarlo, «Por clasificar» enseña solo las peticiones de palabra.
- En «Por clasificar», un bloque propio, debajo del de las llamadas: «Peticiones de palabra por clasificar (N)», plegable como el de las llamadas. Las llamadas siguen en su bloque, sin mezclarse.
- Cada petición es una línea: día y hora, quién vino (con lo que es), lo que pidió y quién la apuntó. La más reciente arriba. Dos botones a la vista, «Llevar a un asunto» y «Dejarla suelta», y «⋮» › «Corregir».

«Llevar a un asunto», «Dejarla suelta», sueltas y «Corregir»: como en las llamadas de la fila 843, con estos textos:
- «Llevar a un asunto»: ventana con «¿De qué asunto es?» (los de esa persona primero), «¿Es de una tarea?» y «Nuevo asunto» (abre «Nuevo asunto» con la persona puesta como tercero si la app la conoce; al crearlo, la petición entra sola). Al llevarla, queda en el asunto como si se hubiera apuntado desde su cabecera (fila 990), **con su día y hora de entonces y quien la apuntó entonces**; si se elige una tarea de «Recibir una petición de palabra», se marca. Aviso verde con el número del asunto. Solo asuntos abiertos.
- «Dejarla suelta»: pasa a «Peticiones de palabra sueltas» sin preguntar; aviso verde.
- Al final del bloque, el enlace «Peticiones de palabra sueltas (N)»: ventana ancha con todas, la más reciente arriba, y un buscador que busca en quién vino y en lo que pidió. Cada una con «Llevar a un asunto» y «⋮» › «Corregir».
- «Corregir» (por clasificar o suelta): la misma ventana con todo relleno y sin «¿De qué asunto es?». Al guardar, marca «corregida»; al llevarla a un asunto, su Registro recibe también «Petición de palabra del <día y hora> corregida. Antes: <cómo estaba>», con quién y cuándo se corrigió.
- Ninguna se borra nunca. Ya llevada a un asunto, no cambia de asunto ni se corrige.
- Si el asunto elegido se ha cerrado mientras la ventana estaba abierta: aviso rojo «Este asunto ya está cerrado. No he apuntado la petición.», nada guardado, la ventana sigue abierta.

Lo que no cambia: las llamadas (botón, ventana, bloque, sueltas y su buscador de personas con teléfono) siguen exactamente igual.

## Pantalla de prueba
- Sin pantalla: copia la ventana de la fila 988 y la lista de las llamadas sin asunto. Francisco aprobó el boceto del 16-dic-2026 («1»).

## Qué NO se hace en esta tarea
- Ningún papel firmado por quien vino.
- Agrupar las sueltas por curso escolar.
- Aviso o sonido por las peticiones por clasificar: solo el trozo de «Ha llegado».
- Los directivos no ven ni apuntan peticiones sin asunto.

## Notas técnicas de Claude
- Necesita la fila 990: usa su botón, su opción de ventana y su camino para escribir en el Registro con `cuando` y `quien` originales; no los vuelve a programar.
- Leer antes `docs/843-LLAMADA-SIN-ASUNTO.md` y `js/llamadas-sin-asunto*.js`, `js/llamadas-inicio.js`. Lo nuevo en ficheros propios (`js/peticiones-sin-asunto*.js`), cada uno por debajo de 400 líneas, en su `js/cargar-piezas-N.js`. Los de las llamadas no deben cambiar de comportamiento ni pasar de 400 líneas; si hace falta compartir, un punto de enganche nuevo, nunca `U.envolver`.
- **Buscador de personas propio:** `js/llamadas-sin-asunto-personas.js` monta una línea por teléfono y descarta a quien no tiene; no sirve tal cual. Hacer uno para peticiones que use las mismas fuentes (`Datos` para alumnado y tutores, `cargarPersonal`, terceros de los CSV) con una línea por persona, sin exigir teléfono, juntando las dos entradas de un mismo tutor. La lista se carga al abrir la ventana, no en cada tecla.
- Dónde se guarda: `_GESTOR/peticiones.json` (fichero propio; así las llamadas no se tocan y la lectura periódica de `llamadas.json` no crece): `{ id, estado: 'clasificar'|'suelta', cuando, quien, peticion: { persona, categoria, fecha, hora, nota }, correcciones: [{ cuando, quien, antes }] }`. Todo por `ColaGuardado`, fundiendo por `id`. Llevar a un asunto: primero se escribe en el asunto; solo si sale bien se quita de la lista; si falla lo segundo, `U.accesorio` y al repetir no se duplica (mirar el `id`).
- «Ha llegado»: trozo con `trozoHaLlegado` de `js/inicio.js`; abre `App.irVista('clasificar', 'peticiones')`. Bloque plegable como el de las llamadas.
- Perfil directivo: ni botón, ni trozo, ni bloque. «Solo consulta»: nada escribe.
- Demostración (también la grande): unas peticiones por clasificar, unas sueltas y una corregida, y personas sin teléfono; casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. `docs/VOCABULARIO.md`: «Peticiones de palabra por clasificar», «Peticiones de palabra sueltas». Poner al día `docs/contexto/QUE-ESTA-HECHO.md`, el hijo de `docs/contexto/` que toque y `docs/CONTEXTO-CORTO.md`.
- Grande: segundo revisor.

## Casos
- La madre de una alumna pide cambiar dirección y teléfono por mudanza, sin asunto abierto: por clasificar; después «Llevar a un asunto» › «Nuevo asunto» con la alumna puesta; la petición entra con su hora de entonces.
- Alguien que la app no conoce (un vecino): «Otra persona» con su nombre; al llevarla a un asunto nuevo, el tercero no sale puesto.
- Una madre sin teléfono en la app sale en «Quién vino»; un tutor con dos teléfonos sale una sola vez.
- Dos ordenadores apuntan a la vez dos peticiones sin asunto: quedan las dos.
- Una por clasificar corregida y llevada a un asunto: el Registro tiene la línea de la corrección.
- Llevada eligiendo la tarea «Recibir la petición»: la tarea queda hecha.
- El asunto elegido se cierra con la ventana abierta: aviso rojo, nada guardado.

## Cómo lo comprueba el segundo revisor
- En Inicio, a la derecha del teléfono, hay un bocadillo; al pasar el ratón dice «Apuntar petición de palabra». Con el perfil directivo no hay bocadillo, ni trozo de peticiones en «Ha llegado».
- La ventana enseña «¿De qué asunto es?» con «Ninguno todavía», «Quién vino», «Día y hora» con el momento actual, «Qué pidió», «Cancelar» y «Apuntar».
- En «Quién vino» salen personas y empresas de varias clases, una línea por persona con lo que es, también alguna sin teléfono; no salen teléfonos.
- Al elegir una persona, «¿De qué asunto es?» enseña primero sus asuntos abiertos; con un asunto con tareas aparece «¿Es de una tarea?».
- Apuntada con asunto: está en su Registro y no en «Por clasificar».
- Apuntada sin asunto: aviso «Petición de palabra apuntada. Está en Por clasificar.» y en «Ha llegado» sale «1 petición de palabra por clasificar».
- Al pulsar el trozo, «Por clasificar» enseña solo el bloque «Peticiones de palabra por clasificar (N)», que se pliega y despliega; las llamadas siguen en su bloque.
- Cada línea enseña día y hora, quién vino, lo pedido y quién la apuntó, con «Llevar a un asunto», «Dejarla suelta» y «⋮» › «Corregir».
- «Llevar a un asunto» con un asunto: sale de la lista; aviso con el número; en el Registro con su hora de entonces y quien la apuntó entonces.
- «Llevar a un asunto» › «Nuevo asunto»: sale con la persona puesta; al crearlo, la petición está en su Registro.
- «Dejarla suelta»: «Peticiones de palabra sueltas (N)» sube en uno; su ventana la enseña y el buscador la encuentra por persona y por lo pedido.
- «Corregir»: sin «¿De qué asunto es?»; marca «corregida»; al llevarla, el Registro tiene la línea «… corregida. Antes: …».
- No hay ningún «Borrar».
- Las llamadas sin asunto funcionan igual que antes (apuntar, bloque, sueltas, buscador con teléfonos).
- Ningún texto nuevo dice «petición» sola.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- La próxima vez que alguien te pida algo en el mostrador sin asunto abierto, apúntalo con el bocadillo de Inicio sin asunto, mira «Ha llegado» y llévalo después a su asunto.

(Lo demás lo comprueba Claude con datos inventados.)

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (16-dic-2026) Revisor, vuelta 1: RECHAZADA por un solo fallo: con la lista de asuntos abierta, el primer clic en una persona de «Quién vino» se perdía (la lista se cerraba al pulsar y movía la ventana). Arreglado (la lista se cierra al soltar el clic) con prueba nueva a 1280x560. Vuelta 2 con revisor nuevo: APROBADA (96 de 96 clics bien).
- No he podido ver: el perfil directivo (el revisor no sabe cambiar de perfil en la demostración; lo cubre la prueba 14).
- Observaciones del revisor sin tocar: con una persona elegida, pulsar «¿De qué asunto es?» no abre la lista hasta escribir (en «Apuntar llamada» sí); el «⋮» de una línea puede cerrarse solo justo tras apuntar una petición (refresco de datos); en la ficha a 1400 px la cabecera va apretada.
