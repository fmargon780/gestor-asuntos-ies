# 1036 — Leer los alumnos del aula de convivencia, se redacte como se redacte

**Título llano:** Reconocer a los alumnos del aula de convivencia aunque cambie la redacción
**Para qué:** que los asuntos de los alumnos expulsados se creen de una vez, sin depender de cómo escriba Jefatura el mensaje, y que ningún alumno se quede fuera sin que nadie lo note.
**Partes (tema 1030):** 1) Reconocer a los alumnos del aula de convivencia aunque cambie la redacción (fila 1036) · 2) Crear los asuntos desde el propio correo de Jefatura (fila 1037)

## Lo que escribió Francisco

Idea 1026: «En el tipo de asunto de Expulsión al Aula de Convivencia montamos en su día un sistema que leía los alumnos expulsados pegando un mensaje de la intranet, pero ahora Jefatura ha cambiado el método y nos envía un correo que no cuadra con el anterior y la lectura no funciona correctamente. Tenemos que buscar un método mejor para este tipo de acciones.»

21-dic-2026, al enseñar el último correo: «no puedo asegurar que el siguiente tenga la misma estructura».

La forma de ese correo, con todos los nombres inventados (**los reales no se escriben nunca en el repositorio**), asunto «ALUMNADO PARA EL AULA DE CONVIVENCIA»:

```
Buenas tardes,
Soy Ana Pérez Gil, sustituta de Rosa Luna.

Para la semana que viene, tendremos tres alumnos para el aula de convivencia:
Lucas Vera Montes de 1º ESO F estará 2 días lectivos; el 21 y 22 de diciembre.
Noa Sanz Rey de 1º ESO G estará 2 días lectivos; el 21 y 22 de diciembre.
Hugo Pérez Gil de 2º ESO D estará 2 días lectivos; el 21 y el 22 diciembre.

Agradecería que se avisara a las familias y se pidiera tarea a los profesores.
```

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)

La aplicación no aprende una redacción: busca en el texto al alumnado que ya conoce y lee las fechas que acompañan a cada nombre.

- En «Nuevo asunto», con el tipo «EXPULSIÓN AULA CONVIVENCIA», «Crear varios desde una lista» sigue donde está: se pega el texto (correo o aviso de la intranet) y se pulsa «Leer».
- La pantalla pasa a ocupar **todo el ancho**, con dos columnas: a la izquierda **el texto entero**, con los nombres reconocidos señalados; a la derecha, **una fila por alumno**.
- Cada fila enseña: casilla, nombre, grupo, «Primer día», «Días lectivos» (los dos se pueden cambiar) y, debajo, **la frase del texto de la que sale todo**. La frase se enseña siempre, porque la aplicación no entiende el sentido («al final no irá»): lo ve la persona y desmarca.
- Encima de las filas: «Alumnos encontrados: 3». Si el texto dice cuántos son («tres alumnos», «3 alumnos») y no coincide, sale en ámbar «Alumnos encontrados: 2 de los 3 que dice el texto».
- **Vale cualquier orden y forma:** «Vera Montes, Lucas» o «Lucas Vera Montes»; «del 21 al 22», «el 21 y 22», «21/12», un solo día; una fecha común dicha una sola vez vale para todos los que no tengan la suya.
- **Amarillo y sin marcar**, con su motivo:
  - nombre incompleto o mal escrito: ofrece los más parecidos, con preferencia por los del grupo escrito («¿Es Pérez Gil, Hugo · 2º ESO D?» · «Es él» · «Buscar a otro alumno»);
  - una línea que parece hablar de un alumno y en la que no se reconoce a nadie: «Aquí puede faltar un alumno», con «Buscar a otro alumno»;
  - dos alumnos posibles: se elige; el grupo escrito decide si basta;
  - el grupo escrito no es el del alumno (como hoy);
  - las fechas y los días no cuadran, o el día de la semana no es el de la fecha (como hoy);
  - faltan el primer día o los días;
  - los días no son seguidos («el 21 y el 23»): «Los días no son seguidos. La nota solo dirá el primer día y cuántos son: complétala a mano.» Se acepta con «Entendido»;
  - el primer día no es lectivo;
  - **ya tiene otro asunto de este tipo con el primer día a 14 días o menos**, abierto o cerrado: «Ya tiene un asunto con primer día <fecha>», con «Cambiar sus fechas» (solo si está abierto) y «Crear otro».
- **Gris, «Ya existe»**, si ya tiene uno con el mismo primer día, abierto o cerrado.
- «Cambiar sus fechas» pone el primer día y los días de la fila en el asunto que ya existe. Si su nota ya está generada, avisa: «La nota de este asunto lleva las fechas antiguas», con lo que ya hace la aplicación al cambiar un dato («Volver a generar», o su aviso si ya está firmada, registrada o enviada). La fila queda hecha: «Fechas cambiadas».
- «+ Añadir un alumno» añade una fila vacía con su buscador.
- «Crear N asuntos» crea uno por fila marcada, como hoy. **Si alguno falla, la pantalla no se cierra:** las creadas dicen «Creado», la que falla dice por qué, y se puede repetir solo esa.
- Las personas que no son alumnado (quien firma, a quien sustituye) se ignoran.
- El año no se pide: es el de la fecha más cercana al día del texto («Enviado el …», si lo trae) o a hoy.
- Lo que desaparece: la lectura que exigía una forma fija, y pedir el año.

## Casos (paso 2 del diseño)

Redacción distinta · nombre incompleto o mal escrito · línea sin alumno reconocido · fechas que no cuadran o días sueltos · otras personas nombradas · un alumno nombrado para otra cosa.

## Pantalla de prueba

- No se pidió (Francisco, 21-dic-2026: «1», sin pantalla de prueba). Boceto aprobado:

```
EL TEXTO                           | ALUMNOS ENCONTRADOS: 2 de los 3 que dice el texto
tendremos tres alumnos:            | [x] Vera Montes, Lucas · 1º ESO F
«Lucas Vera Montes» de 1º ESO F    |     Primer día [21/12/2026]   Días lectivos [2]
estará 2 días lectivos; …          |     «Lucas Vera Montes de 1º ESO F estará 2 días…»
«Noa Sanz Rey» de 1º ESO G …       | [ ] Sanz Rey, Noa · 1º ESO G            AMARILLO
                                   |     Ya tiene un asunto con primer día 14 de dic.
                                   |     [Cambiar sus fechas]  [Crear otro]
Hugo Peres de 2º ESO D …           | [ ] Aquí puede faltar un alumno         AMARILLO
                                   |     ¿Es Pérez Gil, Hugo · 2º ESO D?  [Es él]
                                   |     [Buscar a otro alumno]
                                     [+ Añadir un alumno]  [Cancelar]  [Crear 1 asunto]
```

## Qué NO se hace en esta tarea

- El botón en el correo de «Ha llegado»: fila 1037.
- Leer adjuntos, fotos o documentos. Usar inteligencia artificial.
- Otros trámites o tipos de asunto.
- Pedir tarea a los profesores: Francisco puede ponerlo en la guía con la acción «Avisar».
- Cambiar la nota a la familia para que diga días sueltos.

## Notas técnicas de Claude

- Hoy: `js/aula-aviso-leer.js` (forma fija) y `js/aula-aviso-pantalla.js`. Lectura en piezas puras, sin pantalla, para la prueba. Ficheros por debajo de 400 líneas, en su `js/cargar-piezas-N.js`.
- **La entrada de la pantalla se hace reutilizable** (`abrir({ texto, fecha, origen })` o parecido, y un aviso al terminar con las filas creadas, las cambiadas y las pendientes, y la frase de cada una): la usa la fila 1037.
- Alumnado: solo `matriculado` (la lista trae antiguos y solicitantes). Índice por palabras normalizadas, hecho una vez. Reconocer con seguridad exige el nombre de pila y al menos un apellido seguidos en el texto (en cualquiera de los dos órdenes, con o sin coma) y que solo encaje un alumno; con el segundo apellido o el segundo nombre ausentes, seguro solo si es único y el grupo coincide. Cuidado con partículas, nombres compuestos y apellidos de una o de tres palabras.
- Un nombre reconocido sin grupo, ni fecha, ni días en su frase, y sin una fecha común en el texto, no se marca: amarillo.
- Parecidos: distancia de edición por palabras, primero dentro del grupo escrito. «Puede faltar un alumno»: una frase con un grupo, o con días o fecha y dos palabras seguidas con mayúscula, que no sea la frase general ni la firma.
- La frase de un alumno va de su nombre hasta el siguiente alumno, punto o salto de línea; si hay varios alumnos en una frase con una sola fecha al final, vale para todos.
- Fechas: «21 y 22 de diciembre», «21 y el 22 diciembre» (sin «de»), «del 30 de noviembre al 2 de diciembre», `21/12`, `21/12/2026`, `21-12`, con o sin día de la semana, y meses cortos. Solo días de la semana sin número: no se inventa, falta el primer día. De diciembre a enero, el año siguiente. Fechas sin número de días: los lectivos entre ellas.
- `claveGrupo` devuelve solo «1» con «1F» y «1ESOF»: arreglarlo (1º ESO F, 1ºF, 1 F, 1ESOF, 1º Bach. A).
- Lectivos: `lectivosEntre`, que descuenta festivos y no lectivos de Ajustes.
- «Ya existe» y «otro asunto cercano»: releer el registro antes de pintar y antes de cada creación (dos personas a la vez). Los cerrados, por el índice del ARCHIVO o `Base.leer`, nunca carpeta a carpeta.
- «Cambiar sus fechas»: `DatosDelAsunto.guardar` y lo de `js/cambiar-dato.js` (fila 837).
- Crear: hoy el éxito se mide contando asuntos y el panel se cierra si alguno sale bien. Comprobar cada asunto por su nombre. Si se creó la carpeta y falló la ficha, repetir no crea otra carpeta con otro número: reutilizarla o decirlo con su nombre.
- `App.E.pendiente` (un documento de «Por clasificar» a la espera de asunto) y el correo pendiente de la bandeja se apartan antes de crear en serie y se devuelven al terminar: hoy el documento entraría en la carpeta del primer alumno.
- El texto pegado se pinta siempre escapado. Respeta `SoloConsulta.activo()`.
- Demostración (`?demo=1&auto=1&aula=1`): alumnos inventados con apellidos compuestos, partículas, nombres árabes inventados, dos con el mismo nombre en grupos distintos, y un asunto cercano abierto y otro cerrado. `docs/CASOS-DE-PRUEBA.md`, `js/novedades.js`, `docs/contexto/` y `docs/VOCABULARIO.md` al día. Los dos avisos de la fila 724 se siguen leyendo: `pruebas/aula-aviso.mjs` se adapta, no se borra.
- La prueba nueva lleva al menos ocho redacciones distintas de los mismos tres alumnos y comprueba el mismo resultado en todas.

## Cómo lo comprueba el segundo revisor

- El correo de arriba (con alumnos de la demostración) da tres filas marcadas, con primer día 21 de diciembre y 2 días, sin las dos profesoras.
- Con apellidos delante, «del 21 al 22», «21/12 y 22/12» y una sola fecha para todos, el mismo resultado. Una redacción que se invente el revisor, también.
- Los dos avisos de la intranet de `docs/724-CREAR-VARIOS-DESDE-EL-AVISO.md` se siguen leyendo.
- Un apellido con una errata: amarillo, con el alumno correcto propuesto; «Es él» marca la fila.
- Un nombre que no existe con su grupo: «Aquí puede faltar un alumno».
- «tres alumnos» con dos reconocidos: aviso ámbar «2 de los 3».
- «el 21 y el 23»: amarillo con el texto de días no seguidos.
- Un alumno con otro asunto a 14 días o menos: amarillo; «Cambiar sus fechas» cambia los dos datos de ese asunto, avisa de la nota ya generada y no crea ninguno; «Crear otro» deja marcarlo. Con el mismo primer día: gris, también si está cerrado.
- El texto entero se ve al lado, con los nombres señalados, a todo el ancho y sin columna estrecha.
- Con un fallo provocado en el segundo de tres: el primero y el tercero «Creado», el segundo con su motivo, la pantalla abierta, y repetir crea solo ese.
- Un documento de «Por clasificar» pendiente no entra en el primer asunto.
- Con otro tipo, el botón no está. «Nuevo asunto» normal, igual que antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar

- Pegar el texto de un correo de Jefatura en «Crear varios desde una lista» y ver las filas junto al texto.
- Cambiar a mano una fecha y crear los asuntos.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (21-dic-2026) Revisor aparte, APROBADA a la primera. Coincide: los 12 puntos de la lista (tres filas del correo; apellidos delante, «del 21 al 22», «21/12 y 22/12» y fecha común; los dos avisos de la forma antigua; errata con «Es él»; «Aquí puede faltar un alumno»; «2 de los 3»; días no seguidos con «Entendido»; asunto cercano con «Cambiar sus fechas» / «Crear otro» y gris «Ya existe» también si está cerrado; pantalla a todo el ancho con el texto señalado; fallo en el segundo de tres y repetir; documento suelto que no entra; otro tipo sin botón), consola sin errores, pantallas principales y crear/cerrar un asunto bien, vocabulario bien.
- No lo he podido ver: el aviso «La nota de este asunto lleva las fechas antiguas» (en la demostración la nota se quedó en «Guardando…»); copiado a `docs/COMPROBAR-A-MANO.md`.
- Lo que hace de más (el revisor lo da por aceptable): «Cambiar el texto», «+ Añadir un alumno» y «Buscar a otro alumno» (están en la instrucción) y la anotación en el Registro al cambiar fechas (como el resto de cambios de un dato).
- Detalles que dijo el revisor y no son de esta fila: el hueco «COMENZARÁN» de la ficha y la franja de «Copia de pruebas» sobre el título al hacer scroll.
- Demostración: las pruebas nuevas usan `&aviso=1` (alumnado y asuntos cercanos) aparte de `aula=1`, para no cambiar las otras 29 pruebas del aula.
