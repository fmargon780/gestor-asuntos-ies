# Historia de las reglas de negocio del Gestor

Texto entero de `docs/REGLAS-NEGOCIO.md` tal como estaba el 4-dic-2026, antes de partirlo por zonas
(fila 85 de `fmargon780/metodo-apps`). Aquí quedan las reglas sustituidas y las frases literales de
Francisco que las zonas ya no copian. No se lee al diseñar: las reglas vigentes están en las zonas.
Lo que se sustituya a partir de ahora se añade al final, con su fecha.

---

# Reglas del negocio del Gestor de Asuntos

Decisiones de Francisco ya tomadas, para que ninguna conversación nueva las contradiga.
Cada una con su fecha y de dónde sale.

## Guías

- (25-oct-2026, tema 448) Hay **un solo editor de la guía** en toda la app: también «Abrir en la
  guía» desde un asunto lleva a él, con la tarea abierta.
- (25-oct-2026, tema 448) Hay **un solo editor de plantillas**: desde la guía se abre ese mismo
  («Ver y cambiar el texto»), no uno propio.
- (25-oct-2026, tema 448) Se quedan **las dos maneras de mandar un correo** desde una guía: la tarea
  «Comunicar» (a quien se elija, durante el hito) y el aviso «Al terminar este hito, avisar a quien
  lo pide» (a quien encargó el asunto, al marcar el hito hecho). No se juntan.
- (25-oct-2026, tema 448) Los hitos y tareas que dividen el trámite en caminos según una respuesta se
  siguen llamando **«pregunta»**. Cambiar el nombre sería una idea aparte.

- (5-nov-2026, tema 516) Cada tarea de generar, firmar o registrar lleva **colgado su documento** («poder ver colgado de la tarea del hito el documento involucrado»), y solo se marca sola con él. El documento es del asunto, no de la guía.
- (5-nov-2026, tema 516) Una tarea hecha muestra **la versión con la que quedó** el documento, porque «ya no es igual al de la tarea anterior».
- (5-nov-2026, tema 516) Una tarea creada en el hito se configura **igual que en la guía** («Qué se hace»): «es fundamental poder crear desde un asunto concreto la guía de ese tipo de asuntos para el futuro, así como modificarlo».
- (5-nov-2026, tema 516) **Se avisa, no se impide:** al marcar el hito, archivar o enviar, sale lo que falta por firmar o registrar y se puede seguir. Solo cuenta lo que hay que firmar o registrar.
- (5-nov-2026, tema 516) **El hito no se cierra solo:** con todo hecho se resalta «Marcar como hecho».
- (5-nov-2026, tema 516) Una tarea de firmar puede pedir **varias firmas**, y se marca al llegar a ese número.
- (16-nov-2026, idea 680) **Por ahora, un documento no necesita hito ni tarea:** se puede guardar y añadir sin ellos, también en un asunto sin hitos; «Hay que registrarlo» se guarda sin hito; la tarea «Registrar» se marca con cualquier documento del hito cuando ninguna tiene el suyo. «Por ahora todas» (las cinco condiciones del listado), mientras Francisco depura el sistema nuevo. Sustituye en esto a lo de 5-nov (tema 516) y a las filas 661 y 667.

- (10-nov-2026, idea 576) Hitos y tareas se condicionan con **«Solo si» un campo de lista del asunto**, no con hitos-pregunta: «lo veo mucho más natural». Todos los hitos en una sola lista que se ordena con las flechas.
- (10-nov-2026, idea 576) Con el campo vacío salen todos en amarillo con «Falta: <campo>», como los textos condicionales; lo ya hecho no desaparece al cambiar el campo («me encaja mucho»).
- (10-nov-2026, idea 576) Las guías con preguntas las pasa la app sola: cada pregunta a campo de lista y sus hitos con «Solo si»; en los asuntos abiertos el campo queda con la respuesta elegida («me encaja»).

- (24-nov-2026, fila 737) **La guía se edita a toda la pantalla:** a la izquierda la lista entera, una línea por tarea, que se escribe con Intro y se ordena arrastrando; a la derecha la tarea elegida en grande («Me parece bien tu propuesta»; «Sí, es mucho más cómodo»). Sin botón de quitar en cada línea: se quita desde la derecha («Ok. Estupendo.»).
- (24-nov-2026, fila 737) En el editor de la guía, **«Ver la guía para»** tacha en gris las tareas que no saldrían en el caso elegido, para ver el mapa del proceso con sus «Solo si»; y bajo el papel sale **su recorrido** («lo veo bien»).

## Plantillas

- (4-nov-2026, fila 510) Las variantes de un documento se resuelven con **textos condicionales**
  (párrafos que salen o no según un campo de lista del asunto), no con campos cuyas opciones son
  frases enteras. Valen para Word y para correo.
- (4-nov-2026, fila 510) Con el campo vacío salen **todos** los textos condicionales que dependen
  de él, en amarillo, para que nadie firme sin elegir.
- (4-nov-2026, fila 510) Nombres en toda la app («cuida la coherencia en la nomenclatura»):
  **campo variable** (antes «hueco»), **texto condicional** y **campo del asunto**. Los botones van
  en un recuadro **«Insertar»** con «Campo variable» y «Texto condicional».

## Campos, tareas e hitos

- (5-nov-2026, tema 518) Hay **una sola lista de campos** para todo: «un sistema para manejar todos los campos posibles [...] y usarlos allá donde nos haga falta».
- (5-nov-2026, tema 518) De cada campo se ve **su tabla y su columna de origen**: «es fundamental saber la tabla de origen del dato».
- (5-nov-2026, tema 518) **El grupo dice de qué trata el dato; el origen, cómo llega.** No hay grupos de calculados ni de manuales.
- (5-nov-2026, tema 518) **Cuándo se pide un dato no se decide en el campo:** se decide «en ese momento y lugar donde tenemos la necesidad del campo», desde el asunto, para este asunto o para los siguientes.
- (5-nov-2026, tema 518) **Un asunto es un solo hecho:** «Se hace un asunto por cada expulsión. Y esta es la norma general». Cada dato tiene un valor por asunto; lo escrito al generar se guarda en el asunto.
- (5-nov-2026, idea 525) **El campo Grupo sale de la unidad del alumno** si el asunto no trae grupo propio; de baja, su última unidad. Aceptado por Francisco: «Adelante».
- (5-nov-2026, tema 518) Un campo de la parte general para los siguientes asuntos **se elige si se pide al crear** o no (opción 2).
- (5-nov-2026, tema 518) Las **tareas** salen de una lista común, o se crean ahí mismo con su plantilla. Una tarea es **una sola y cada guía la usa**: si se cambia, cambia en todas («1, claramente»), avisando antes.
- (5-nov-2026, tema 518) Los **hitos** se comparten **enteros**, con sus tareas (opción 1). El plazo y el lugar en la guía son de cada guía. Los otros asuntos abiertos no cambian.
- (5-nov-2026, tema 518) Lo que hace una tarea sale de una lista fija; un comportamiento nuevo es trabajo de programación.
- (5-nov-2026, tema 518) Las guías actuales se pasan **con Claude**: «preferiría hacer esto ayudado por tí».
- (6-nov-2026, idea 538) **Al pasar las guías (fila 532) se quita también la caja «Nueva tarea…» del asunto**: queda solo «+ Añadir tarea». Hasta entonces conviven.
- (6-nov-2026, idea 538) **«Cambiar la tarea» va en el ⋮** de la tarea, no como botón visible, aunque la pantalla aprobada lo traía visible.
- (6-nov-2026, idea 538) **Añadir no es cambiar:** un hito nuevo en la guía llega también a los asuntos abiertos de ese tipo; cambiar una tarea o un hito no les llega.
- (6-nov-2026, idea 538) **Lo creado «solo este asunto» no entra en la lista común** («Lo cambiamos así», fila 539).
- (6-nov-2026, tema 540) **Las guías generales no sirven a Administración:** «casi todas esas guías no nos están sirviendo para nada más que confundirnos». Los tipos sin usar se desactivan con su guía, y solo se pasan a las listas las guías que quedan.
- (6-nov-2026, tema 540) **La pantalla «Tipos y su uso» es temporal:** «Esto es solo para el proceso de "limpieza"». Se quita al terminar.
- (6-nov-2026, tema 540) Al desactivar un tipo que se repite solo, **la app solo avisa** («Me parece bien»).
- (6-nov-2026, tema 550) **Al unir tareas no se pierde nada:** las explicaciones y normativas distintas se juntan; las de plantilla distinta quedan separadas. Las tareas de las preguntas y la guía de un tipo que se active después pasan a las listas con las mismas reglas («Adelante según tus propuestas»).
- (6-nov-2026, tema 550) **La carpeta de destino es una tarea, no un ajuste del tipo:** «Copiar a otra carpeta» copia sola el registrado, con nombre de campos; sin permiso, avisa y pide permiso; nunca pisa un fichero, añade « (2)».

- (6-nov-2026, idea 553) Las tareas de un asunto se pueden **subir y bajar**, «con la opción de guardar ese cambio en la guía». Guardarlo en la guía no cambia los asuntos abiertos.
- (6-nov-2026, idea 553) «Cambiar la tarea» deja cambiar también **«Qué se hace»**, en todas las guías que la usan; los asuntos abiertos siguen como estaban.
- (6-nov-2026, idea 553) **Los hitos se añaden desde la tira de hitos**, no desde las tareas, y la ventana pregunta dónde situarlo, «con al final por defecto». «Hito ▾» ya no tiene «Crear».
- (13-nov-2026, tema 630; sustituye a la del 6-nov-2026, idea 553, de los cuatro recuadros) El hito ya no lleva los recuadros Tareas, Campos, Documentos y Registro: queda solo con sus tareas. Ver «Vista del asunto».

- (11-nov-2026, tema 582) En los desplegables de hitos y tareas que son listas del centro (Responsable, «Esperamos a…», Tipo de documento, «Cuándo se hace» y Plantilla), **lo que falta se crea ahí mismo con «+ Nuevo…»** y queda en su lista para todos: «Debería poder crear ese valor desde el mismo proceso de trabajo». La plantilla nueva también («1»).
- (11-nov-2026, tema 582) **«Sus profesores» es un responsable fijo**, como «El tutor del alumnado», en vez de escribir «Equipo educativo» como un nombre más («1»).
- (11-nov-2026, tema 582) Al crear con «+ Nuevo…», **el aviso de parecidos solo mira la lista de ese desplegable**; que busque en todo lo que la app conoce queda como idea 616 («No lo termino de ver claro»; eligió la 1).

## Correo

- (27-oct-2026, tema 469) La actualización del script de Gmail la hace **solo Francisco**: los
  avisos sobre el script pueden ser cortos.
- (27-oct-2026, tema 469) El enlace al código del script en GitHub **se copia, no se abre**: la app
  se usa con cuentas g.educaand.es y el repositorio es de su cuenta personal de gmail.com; él lo
  pega en el Chrome de esa cuenta.
- (27-oct-2026, tema 469) El enlace al proyecto de Google es la **lista de proyectos** de
  script.google.com (con la cuenta de Administración); no se guarda en Ajustes la dirección exacta
  del proyecto.

- (28-oct-2026, idea 480) Gmail refleja lo que pasa en la app: el correo que llega se queda en
  recibidos **sin leer** y sale en «Ha llegado»; al meterlo en un asunto se marca **leído** y sigue en
  recibidos; al **archivar el asunto** se archivan en Gmail sus correos. Vale para correos nuevos y
  respuestas.
- (28-oct-2026, idea 480) Las respuestas a un correo que ya está en un asunto también pasan por
  «Ha llegado» hasta que alguien las mete en su asunto.
- (28-oct-2026, idea 480) Descartar un correo lo marca **leído y lo archiva** en Gmail.
- (28-oct-2026, idea 480) Meter una respuesta en un asunto archivado **lo reabre**, y sus correos
  vuelven a recibidos.
- (28-oct-2026, idea 480) La etiqueta de Gmail de lo recogido se llama **«En la app»** (antes
  `GESTOR/Hecho`).

- (6-nov-2026, tema 487) **Un correo solo va a gente ligada al asunto:** el interesado, sus tutores legales, su tutor de grupo, sus profesores, quien lo pide, los relacionados y las listas del personal. «Si necesitara enviar la comunicación a Servicios Sociales, tendría que relacionar a ese tercero con el asunto, si no no debería dejarme.»
- (9-nov-2026, idea 562) Sigue sin poderse escribir a una dirección suelta: cuando no se encuentra a nadie, el aviso lleva el botón para **relacionarlo con el asunto** (y darlo de alta si hace falta) sin salir del correo.
- (9-nov-2026, tema 564) **«Sus profesores» son solo los de las materias del alumno**, no todos los del grupo; en un asunto de grupo salen todos los del grupo (opción 1, «en esta idea»). El papel de la plantilla se llama «Sus profesores».
- (10-nov-2026, fila 578) **Los correos van a los tutores legales**, no solo a quien tiene la custodia: «el envío debe enviarse a los tutores con la patria potestad».
- (10-nov-2026, fila 578) **Quién tiene la custodia se ve junto al tutor** en toda la app, sacado de la columna «Custodia» del listado de Séneca: «al ver o elegir un tutor legal de un alumno se pudiera ver quien tiene la custodia». La ven también los directivos («No es necesario no mostrar a los directivos quien tiene la custodia»). Elegirla a mano en el asunto queda solo para cuando Séneca no la dice.
- (6-nov-2026, tema 487) **Los destinatarios se buscan escribiendo** en Para, Copia y Copia oculta, no en una lista a la vista: «prefiero un sistema en el que el usuario toma la iniciativa de buscar lo que necesita».
- (6-nov-2026, tema 487) Los dos tutores legales salen siempre, con **«tiene la custodia»** junto al que la tiene; quien escribe elige uno o los dos.
- (6-nov-2026, tema 487) Se puede escribir **otro correo de una persona solo para un envío** (opción 2); el guardado no cambia.
- (6-nov-2026, tema 487) **Los destinatarios propuestos van en la plantilla** (Para, Copia y Copia oculta, por papeles); la tarea de la guía solo elige plantilla (opción 1). Se pueden cambiar en cada envío.
- (6-nov-2026, tema 487) Las listas del personal (Ajustes › Grupos) **pueden ir en Para, Copia o Copia oculta**, cada una por separado. Salen solo las que tienen solo personal del centro.
- (6-nov-2026, tema 487) **En un asunto de grupo, las familias van siempre a Copia oculta** (opción 1).
- (6-nov-2026, tema 487) La plantilla de correo lleva **su saludo y su firma**; vacíos, salen el de siempre y la firma de Ajustes.
- (6-nov-2026, tema 487) Las plantillas viejas **se pasan solas**, sin lista de revisión (opción 1). «Comunicar ▾» del hito **pierde las casillas** de destinatarios (opción 1).
- (12-nov-2026, idea 618) Cuando no llegan correos, el aviso manda **primero a comprobar la carpeta de correos** de ese ordenador y después al script: «El arreglo está hecho y ha funcionado. Ese era el problema» (Drive había cambiado de sitio y la app miraba la carpeta de antes).

- (12-nov-2026, tema 623) **El asunto de correos y mensajes de Séneca lo compone la app**, ya no es el nombre de la carpeta (sustituye a la fila 55): hay un asunto general del centro y cada plantilla puede llevar el suyo («Me parece buena idea tener un asunto general que pueda ser personalizable para las plantillas de correo y de Séneca»). Se sigue pudiendo retocar antes de enviar.
- (12-nov-2026, tema 623) **El número del asunto va siempre** en el asunto y en el extracto; si el modelo no lo lleva, la app lo añade al final (elegido «al final en los dos», sabiendo que en un asunto largo puede quedar cortado a la vista). Los asuntos de antes, sin número, siguen con el nombre de la carpeta.
- (26-nov-2026, tema 759) **Un documento de «Por clasificar» con el número de un asunto**, en el nombre o en su texto, propone guardarse en ese asunto («El correo recibido dice el número de asunto, sin embargo la aplicación no propone guardarlo en el de mismo número»). Nunca se guarda sin pulsar.
- (4-dic-2026, tema 853) **Un correo o un documento de un asunto ya cerrado se reconoce igual** (por su número, su nombre o el hilo del correo) y propone «Reabrir y guardar aquí»: «Debería también ver en los cerrados y proponer su reapertura». Si encaja un abierto, manda el abierto. Nunca se guarda sin pulsar.

## Registro de Séneca

- (27-oct-2026, tema 477) El registrado se guarda **con el «Ruta» de siempre** del documento, sin
  botón nuevo: la copia del original se hace por dentro al pulsarlo.
- (27-oct-2026, tema 477) Cuando llega el registrado encima, la app **lo resuelve sola y avisa**, sin
  preguntar.
- (27-oct-2026, tema 477) Si lo que llega encima **no trae sello, se deja** y el original pasa a
  versiones previas: la app nunca deshace lo que se guardó (por ejemplo, un firmado).
- (27-oct-2026, tema 477) Lo que llega **ya registrado por la bandeja electrónica** sigue entrando
  por la carpeta y «Es un documento nuevo».
- (12-nov-2026, tema 623) **El extracto del registro lo compone la app** y es distinto del asunto: puede tener varias líneas y hay uno general y **uno por tipo de documento** («El extracto de una factura de proveedor no puede ser el mismo que el de un certificado de matrícula»). No se personaliza por plantilla. Se copia con el botón «Extracto» de cada documento y se pega en Séneca a mano.

## Documentos firmados

- (5-nov-2026, tema 392) La app **reconoce la firma y cuenta las firmas**, sin comprobar si es válida ni quién firma. Un documento con dos pone «Firmado (2)» (Francisco eligió tratarlo en esta idea).
- (5-nov-2026, tema 392) Un firmado guardado encima se reconoce **solo y avisa**, igual que un registrado; un firmado con otro nombre pregunta de qué documento es.
- (5-nov-2026, tema 392) Si llega algo sin firma encima de un firmado, **la app pregunta** con qué se queda («No me convence este comportamiento»; eligió la opción 2): nunca se cambia un firmado sin que alguien lo diga.
- (5-nov-2026, tema 392) Se hace en dos partes: primero reconocer la firma; la tarea «firmar» en las guías va aparte (idea 513).

## Nuevo asunto y altas de personas

- (29-oct-2026, tema 486) En «Nuevo asunto», al elegir un tipo o una persona, el cursor salta solo al
  **siguiente hueco que falte** (persona, tipo, datos del asunto, «Crear el asunto»), en los dos
  caminos, y ese hueco se ilumina un instante. Nunca se mueve mientras se escribe.
- (29-oct-2026, tema 486) Las personas de **Alumnado y Personal** se dan de alta y se cambian con dos
  casillas, **«Apellidos» y «Nombre»**; la app pone la coma. Lo guardado sigue siendo
  «Apellidos, Nombre» en una sola línea. Empresas, Otros y Administraciones siguen con su casilla.
- (12-nov-2026, tema 602) En «Nuevo asunto» quedan **fijos solo la fecha de inicio, el tipo y el tercero**. Año académico, descripción corta, fecha límite, quién lo pide y por qué vía son campos de la lista única, y cada tipo elige si los pide al crear. **El día del cambio no los pide ningún tipo** (eligió «1», sabiendo que los asuntos nacen sin plazo ni «quién lo pide» hasta marcarlo tipo a tipo).
- (12-nov-2026, tema 602) Disposición de «Nuevo asunto»: fecha, tipo y tercero **en una sola fila**, cada uno en su recuadro, la fecha estrecha a la izquierda («Yo pondría la fecha arriba a la izquierda»; «pondría alguna línea para separar o un relieve»; de la fila de tres: «Así me convence más»). Las clases de tercero, en botones pequeños («En esta idea»).
- (12-nov-2026, tema 602) En «Nuevo asunto» los tipos salen **sin rótulos de departamento** y **sin desplegable de unidad**: «Quitalos. También la unidad»; «Lo de la unidad de antes no hace falta porque ya tenemos la opción de que es para un grupo de personas».
- (12-nov-2026, tema 602) **La vista del asunto se rehace en su propio diseño** (idea 622), no quitando repeticiones: «Tremendamente recargado. No invita a pensar y veo difícil encontrar nada si no te conoces el asunto de memoria. Tampoco veo un flujo de trabajo claro». Lo ya decidido para ese diseño, en `docs/notas-diseno/622.md`.

## Tipos de asunto y clases de tercero

- (30-oct-2026, tema 492) Un tipo de asunto admite **una o varias clases de tercero**, marcadas en
  sus Ajustes («Yo prefiero la 2»: no se duplica el tipo por clase). Al crear un asunto, el tercero
  se elige **solo entre las clases permitidas** del tipo.
- (30-oct-2026, tema 492) En «Nuevo asunto» **no hay pastilla «Todas»**: sin ninguna pulsada salen
  las clases permitidas; una pastilla se fija pulsándola y se suelta pulsándola otra vez.
- (10-nov-2026, tema 502) En «Cambiar el asunto», el aviso ámbar de tercero de otra clase sale
  solo si la clase del tercero no es **ninguna** de las clases permitidas del tipo («Estoy de acuerdo»).
- (10-nov-2026, tema 490) Al cambiar el nombre de un tipo de asunto que tiene nombre corto, el mismo cuadro deja cambiar o vaciar el nombre corto, y las carpetas abiertas de ese tipo pasan a llevar el que le toque; si no tiene nombre corto, no se le ofrece ponerle uno ahí («Ok. Me parece bien»). El arreglo de las carpetas que se recortaban mal va en la misma tarea (elegido por Francisco).

## Libros de texto

- (4-nov-2026, tema 363) La ficha de entrega lleva **las asignaturas de la matrícula de cada alumno**, cruzadas con el listado de libros, no una lista fija por nivel.
- (4-nov-2026, tema 363) **Ningún tutor sale impreso** en la ficha: «no sabemos quien de los dos tutores va a firmarlo». Lleva una tabla en blanco de dos líneas y «Basta con la firma de uno de ellos.»
- (4-nov-2026, tema 363) Si se pierde la ficha se genera un **duplicado por extravío**: dice la fecha de la entrega original y se firma con la de hoy.
- (4-nov-2026, tema 363) Si una asignatura de la matrícula no está en el listado, la ficha de ese alumno **no se genera** («Debería impedirlo»). En un grupo salen las demás.
- (4-nov-2026, tema 363) **En Bachillerato no hay ficha:** «el centro no entrega los libros, los compra el alumnado directamente».
- (4-nov-2026, tema 363) La entrega de septiembre va en asuntos de grupo, por unidad o por nivel, según se elija cada vez.

## Centro de mando

- (4-nov-2026, tema 504) Las filas DEVUELTA cuentan en «En cola». Llegan arriba, pero llevan flechas: Francisco decide el orden completo y puede poner una PENDIENTE delante («siempre podemos cambiar el orden de las filas en la cola con los botones»).
- (4-nov-2026, tema 504) En la tabla de entrada, el número de devueltas va «en rojo y entre paréntesis» junto al de «En cola», con una leyenda abajo que lo explica.

## Tamaño de los ficheros

- (5-nov-2026, tema 534) No se parten todos los ficheros largos a la vez: se parten los 10 de más de 600 líneas y `js/hitos-guion.js`, en dos tareas; los demás de más de 400, cuando se toquen («Hagámoslo como tú propones»). Si al empezar la 536 hay otro de más de 600, se parte también («Añádela»).

## Registro de documentos

- (9-nov-2026, fila 566) Tras registrar, el documento registrado se queda siempre en la carpeta del asunto, con su «Ruta»; a versiones previas solo va el original sin sellar, si es otro fichero («Estoy de acuerdo»).

- (9-nov-2026, tema 517) Cada documento registrado guarda **su fecha de registro**, aparte de la suya: del sello al registrar o, sin sello, del listado de Séneca; si no coinciden, manda el listado. **Nunca se escribe a mano** («Vale, de acuerdo. Juntamos las dos»).
- (9-nov-2026, tema 517) La fecha de registro va en las plantillas (marca «fecha de registro») y los plazos de la guía eligen «desde que se hace» o «desde su registro»; las guías de antes siguen «desde que se hace» (eligió tratarlo en esta idea, opción 1; «Me parecen bien tus propuesta»).

## Elecciones al Consejo Escolar

- (9-nov-2026, tema 570) Las papeletas salen de la tarjeta «Candidaturas» del asunto de las elecciones, no de la pantalla de Etiquetas, con las candidaturas admitidas de los cuatro sectores («1»: también madres y padres y PAS).
- (9-nov-2026, tema 570) Un PDF por sector; hasta 8 candidatos, 10 papeletas por hoja, y con más, 8, sin poder cambiarlo («Prefiero la 1, el problema del corte se soluciona sacando un pdf por cada sector y cortandolos por grupo»).
- (9-nov-2026, tema 570) Las cruces las pone la app por la norma, tantas como puestos a cubrir, y una casilla dice si la AMPA ha designado representante («Si podemos evitar que el usuario tenga que contestar a esa pregunta, pues mejor»; «Hazlo así»).
- (9-nov-2026, tema 570) La candidatura presentada por la AMPA lleva su nombre al lado en la papeleta, sin cruz puesta (Orden de 7-oct-2010, art. 9.1.c); el representante designado por la AMPA no sale en la papeleta.
- (10-nov-2026, fila 575) Este año la persona designada por la AMPA sale en la papeleta de madres y padres con la cruz ya puesta y «Marca hasta N cruces más», como en años anteriores, aunque la norma no lo pide («Yo este año soy un recién aterrizado y no quiero cambiar demasiadas cosas. Elijo la opción 1. Dentro de dos años […] propondré hacerlo conforme al estricto cumplimiento de la norma»). Sustituye, solo para la persona designada, a la regla anterior de la candidatura de la AMPA sin cruz.

## Bajas del alumnado

- (10-nov-2026, tema 519) El tipo «BAJA» pasa a llamarse **BAJA MATRICULA**, para no confundirlo con otras bajas; es distinto de la anulación de matrícula, que tiene su tipo («Pues me parece bien tu idea si en vez de Baja lo llamamos BAJA MATRICULA»).
- (10-nov-2026, tema 519) Un solo tipo para todas las bajas de matrícula, con el dato «Motivo de la baja» y los pasos de cada motivo con «Solo si»; el primero, «Traslado al extranjero» (ESO). Los demás supuestos en que un alumno deja el centro durante el curso se diseñan uno a uno (filas 586 a 591) («debemos diseñar todos los supuestos en los que un alumno deja de ser alumno del centro durante el curso»).
- (10-nov-2026, tema 519) La guía cubre solo la parte de Administración: recibir el encargo de Dirección, preparar la resolución, firma de Dirección, registro de salida, baja en Séneca y comunicar (familia y, si se inició el protocolo de absentismo, Servicios Sociales) («Solo nuestra parte»).
- (10-nov-2026, tema 519) Los anexos I y II son plantillas del tipo para sacarlas cuando Dirección las pida, no pasos de la guía; lo que rellena la familia va como líneas en blanco.
- (29-nov-2026, tema 598) **BAJA MATRICULA pasa al molde nuevo** con un segundo motivo, **«A petición del alumno»**, que vale para ESO (desde los 16 años) y para Bachillerato (sin norma propia: mismo camino, avisando de que la anulación no gasta el año). La solicitud y la aceptación de Dirección son un solo papel (SOLICITUD-RESOLUCIÓN); se añade el certificado de devolución de libros en ESO. Francisco: «Me parece bien»; a la instrucción (fila 807): «Está bien».
- (29-nov-2026, tema 598) **La resolución de baja es del tipo de documento RESOLUCIÓN BAJA** (lo hacemos · firma Dirección · registro de salida · a la familia por correo), porque RESOLUCION es un papel que nos llega.
- (29-nov-2026, tema 599) **La anulación de matrícula tiene dos caminos**, con el dato «Cómo empieza la anulación»: a petición del alumno (solicitud y resolución en un solo papel, hasta fin de abril) y de oficio (petición de motivos con diez días hábiles para explicarse y resolución motivada con recurso de alzada, tipo de documento RESOLUCIÓN ANULACIÓN). Sin certificado de devolución de libros: en Bachillerato no hay libros de gratuidad. Francisco, a la propuesta y a la instrucción (fila 808): «Ok»; «Está bien».
- (29-nov-2026, tema 599) **El traslado de Bachillerato a otro centro lo autoriza la dirección del centro al que se va** en el primer trimestre (en el segundo, la Delegación o la Dirección General): nosotros solo recibimos la autorización, antes de confirmar el traslado en Séneca. En ESO no hay autorización. La norma no dice qué centro; Francisco eligió «1».

- (29-nov-2026, tema 600) **El expediente de cambio de centro es el tipo CAMBIO CENTRO, que se enciende en el molde nuevo** con una guía de 11 tareas en tres rótulos (Inicio, Instrucción, Resolución), solo con la parte de Administración: acuerdo de iniciación, alegaciones, aviso a la Inspección, medida provisional, vista del expediente, propuesta del instructor, resolución, aviso a la Inspección, Séneca y abrir el traslado. Los papeles al alumno y a la familia se entregan en mano con recibí; la vista la firma el instructor. Francisco, a la guía: «1»; a la instrucción (fila 809): «1».
- (29-nov-2026, tema 600) **El traslado al centro nuevo va en su propio asunto TRAS. MATR. VIVA.** Quién busca el centro nuevo no se sabe (Francisco: «3»): la última tarea se hace cuando Dirección lo diga.
- (3-dic-2026, tema 601) **El fallecimiento de un alumno es el tercer motivo de BAJA MATRICULA, «Fallecimiento»**, no un tipo nuevo, y va sin papeles: ni solicitud, ni resolución, ni firma, ni envío a la familia. Administración solo da la baja en Séneca con la fecha del fallecimiento, cierra los demás asuntos abiertos del alumno y, si había protocolo de absentismo, avisa a Servicios Sociales; la noticia la da Dirección y el duelo lo lleva Orientación. El certificado para el seguro escolar, si lo pide la familia, es un asunto de certificado normal. Francisco, a la propuesta: «Sí»; a la instrucción (fila 844): «Está bien».

## Carpetas en Google Drive

- (11-nov-2026, tema 607) **Todo el Gestor pasa a Google Drive** (asuntos vivos, ARCHIVO, `_GESTOR` y la copia sin internet), nada se queda repartido: «no veo bien tener unas cosas en un lugar y otras en otro». No se comprime el ARCHIVO (ahorraría un 13 %).
- (11-nov-2026, tema 607) En los ordenadores del instituto, Drive va en **«Replicar archivos» con la carpeta en `C:\Google Drive`**, la misma en los dos, para tener un solo marcador. El modo «Ver archivos sin descargarlos» se descartó: más lento.
- (11-nov-2026, tema 607) **Cuando falte espacio** en la cuenta común (50 GB), que lo amplíe la Junta o, si no, el centro.
- (3-dic-2026, tema 668) **La app se usa también desde la cuenta del centro de Francisco**, con las carpetas de «Mi unidad» de la cuenta común compartidas con ella; no se programa nada. No se pasa a una unidad compartida: en los ordenadores del instituto Drive no puede replicarla, solo bajar cada fichero al abrirlo (lo descartado en el tema 607). Lo que se crea desde su cuenta queda a su nombre; si esa cuenta va a cerrarse, antes se pasa su propiedad a la cuenta común. Francisco: «Sí».
- (16-nov-2026, idea 677) Un documento que se guarda en la carpeta de un asunto vivo, o que llega a «Por clasificar», tiene que salir en la app tan deprisa como antes del traslado a Drive: «Antes era casi inmediato.»

## Vista del asunto

- (13-nov-2026, tema 630) La vista del asunto se rehace entera: estaba «tremendamente recargado. No invita a pensar y veo difícil encontrar nada si no te conoces el asunto de memoria. Tampoco veo un flujo de trabajo claro».
- (13-nov-2026, tema 630) **Todo documento y toda comunicación salen de una tarea**; en el hito no quedan botones sueltos («el hito pasaría a ser una mera estructura a la que colgar tareas»; «tarea y acción son casi sinónimos»). También desaparece «Hacer este hito».
- (13-nov-2026, tema 630) El documento se ve colgado de su tarea: «en la tarea es necesario para poder usarlos en las acciones que esas tareas conlleven».
- (13-nov-2026, tema 630) Al añadir una tarea, queda en la lista y no se abre ninguna ventana; después se pulsa su botón (cuesta una pulsación más).
- (13-nov-2026, tema 630) El responsable no se enseña en la vista del asunto cuando el hito es de Administración, ni se distingue entre Francisco y Diego; si es de otro, «Le toca a: …». En el resto de la app sigue.
- (13-nov-2026, tema 630) Del menú del hito se quitan «Dejarlo solo informativo» (sigue en la guía) y «Enviar estado»: «No recuerdo haberlos usado nunca».
- (13-nov-2026, tema 630) Cabecera de una línea con tipo, número y tercero; el nombre de la carpeta deja de ser el título. Fuera las seis pestañas: cinco bloques plegados a la derecha. «Datos» (nombre elegido por Francisco) junta datos y contacto, campos del asunto y «El encargo»; «Quién lo pide» y «Por qué vía» salen con los campos, solo si están rellenos o el tipo los pide.
- (13-nov-2026, tema 630) **Para añadir un documento hace falta hito y tarea**: «Yo obligaría a crear el hito y la tarea también para poder añadir un documento al asunto». La app pregunta «¿De qué tarea es?» y ofrece crear una tarea nueva con el nombre del tipo de documento.
- (13-nov-2026, tema 630) Los ficheros que llegan solos a la carpeta y los documentos de antes salen «sin tarea», con «Colgar de una tarea»; nadie está obligado a colgarlos. Francisco sabe que así la regla anterior no se cumple del todo («Ahora lo entiendo. Me parece bien tu idea»).
- (13-nov-2026, tema 630) Una tarea nueva nunca toma el nombre de un fichero: «Crear una tarea nueva, sí. Que le ponga ese nombre, no». Un fichero sin tipo pasa antes por «Cambiar el nombre».
- (13-nov-2026, tema 630) Aparte, como ideas: elegir hito y tarea al clasificar desde la bandeja (634), una marca única para llevar o no los cambios a la guía (635) y ordenar con buscador la lista de acciones (636).

## Llamadas de teléfono

- (13-nov-2026, tema 565) «Llamar por teléfono» es una tarea más de «Qué se hace», con sus llamadas apuntadas debajo (intentos, si se habló y comentario). Se marca sola con la primera llamada hablada y se puede desmarcar («Tus ideas me parecen bien»).
- (13-nov-2026, tema 565) También se apuntan llamadas que no salen de una tarea, «emitidas, y sobre todo, recibidas, no ligadas a una tarea», siempre dentro de un asunto. Apuntarlas sin asunto, desde Inicio, queda como idea 640 (eligió la 2 y dejarla aparte).
- (13-nov-2026, tema 565) El botón de apuntar es un icono de teléfono a la vista, en la cabecera del asunto y en la tarea, no dentro del Registro: «Hay que acordarse de que está ahí. Creo más útil que esté fuera, como otro botón con un símbolo».
- (13-nov-2026, tema 565) Desde la cabecera la app pregunta si la llamada es de una tarea, y vale cualquier tarea, no solo las de llamar: «me llaman para preguntarme por ella o para aportarme alguna información que necesito para esa tarea». Solo las de llamar se marcan solas.
- (13-nov-2026, tema 565) Para elegir la tarea salen primero los hitos, y al pulsar uno, sus tareas: «aparecen los hitos en negrita, sin mostrar sus tareas».
- (13-nov-2026, tema 565) Las llamadas de una tarea salen plegadas en una línea con su cuenta: «puede salir plegada por defecto y no ocuparía tanto espacio».
- (13-nov-2026, tema 565) El día y la hora de la llamada se pueden cambiar al apuntarla («estaría bien poder cambiarla»); quién la apunta, no.
- (13-nov-2026, tema 565) Una llamada apuntada se puede corregir, «quedando registrada la modificación»: el Registro guarda cómo estaba antes. No se borra.

## Nombre de las carpetas de asunto

- (13-nov-2026, tema 631) La carpeta de un asunto con número **pierde el nombre de la persona solo al archivar**, cuando entra en la carpeta de esa persona, y lo recupera al reabrir. Abierta se llama como siempre, porque en Asuntos abiertos no hay carpeta de persona y el nombre es lo único que dice de quién es («Adelante con tu forma mejor»; él había pedido quitarlo de todas para acortar las rutas).
- (13-nov-2026, tema 631) **Las carpetas ya archivadas con número se acortan** con un botón de Herramientas, que se pulsa con la otra persona fuera de la app (eligió «2», sabiendo que Drive sincroniza de nuevo cada carpeta en los dos ordenadores). Para ellas deja de valer «lo que ya existe no se renombra» (fila 239). Las carpetas sin número no se tocan.

## Crear tareas e hitos (tema 650)

- (14-nov-2026, tema 650) Crear ante una situación nueva todo lo necesario, de manera fluida, es «fundamental para el futuro de la app», sobre todo en la atención en ventanilla; las plantillas con campos pueden llevar más tiempo.
- (14-nov-2026, tema 650) Hitos y tareas no se crean ni se buscan solo por el nombre: «puede ser muy arriesgado», «me temo que crearíamos muchos hitos para lo mismo». Se eligen por lo que hacen: la tarea, por su acción y sobre qué; el hito, por su fase.
- (14-nov-2026, tema 650) Las fases de los hitos son una lista fija del centro; las nuevas se crean solo en Ajustes, no al crear un asunto: «para frenar un poco a ese nivel».
- (14-nov-2026, tema 650) El tema va en cuatro partes y en este orden: acciones que faltan, repaso de una vez de la lista común, crear tareas e hitos en el asunto y bandeja con hito y tarea (eligió la opción 1, sabiendo que el tema crece).
- (14-nov-2026, fila 651) Las cinco acciones nuevas («En Séneca», «Entregar o recoger en mano», «Publicar», «Cobrar o pagar», «Comprobar») por ahora solo clasifican y se marcan a mano; que hagan algo propio queda como ideas 652 a 656 (eligió la opción 3). «Sin acción» pasa a llamarse «Otra cosa».
- (14-nov-2026) Claude lee `guias.json`, `tareas-comunes.json`, `hitos-comunes.json` y `tipos.json` de `_GESTOR` porque están compartidos, solo como lector, con el Gmail personal de Francisco. Nada con datos de personas se comparte fuera de la cuenta del centro.
- (14-nov-2026, fila 657) Las fases son once y dicen lo que hace quien usa la app, no el trámite jurídico: recibir, pedir, comprobar, elaborar el documento, poner a la firma, publicar, enviar o entregar, hacer en Séneca, cobrar o pagar, esperar, archivar. «Los administrativos no resolvemos, como mucho generamos la propuesta de resolución, el director la comprueba y la firma y nos la da para dar registro de salida y enviar»: no hay «resolver», «audiencia» ni «registrar» (el registro de entrada va en recibir y el de salida en enviar).
- (14-nov-2026, fila 657) Un hito común es una fase con su juego de tareas; puede haber varios por fase y se unen los que tienen la misma fase y las mismas tareas. En cada guía, los hitos seguidos de la misma fase van juntos en uno («Hagamos como tú propones»).
- (14-nov-2026, fila 657) «Tramitar» se queda, con la fase «recibir», en las guías que no tienen más que «Tramitar · Esperar respuesta», hasta que se llenen con el uso: es el hito donde nos toca (eligió la opción 2).
- (14-nov-2026, tema 650) El tema pasa a cinco partes: acciones que faltan (651), repaso de la lista común (657), el «dónde» y los nombres (659), crear hitos y tareas desde el asunto (660) y la bandeja.
- (14-nov-2026, fila 659) «Una cosa es qué hacer y otra dónde se hace»: cada tarea lleva «Dónde se hace», aparte de «Qué se hace». El fin es «un sistema de trabajo lo más completo posible y que sirva de guía incluso a personas no expertas».
- (14-nov-2026, fila 659) Nombres: «que no haya conceptos ambiguos y/o repetidos en las distintas zonas o elementos. Cada uno tiene que tener una nomenclatura clara». El qué va sin sitio ni vía; el sitio, solo en «Dónde se hace»; una palabra, un solo significado. «Generar documento» es el verbo de la acción y de la fase («Me convence»).
- (14-nov-2026, fila 659) No hay «Otro sitio»: los sitios se crean y cambian en una ventana que enseña antes «un buen mapa de lo existente». Las zonas de Séneca de partida las corrige Francisco en la app («empezamos así»).
- (14-nov-2026, fila 659) «Archivar» es para el papel (expediente del alumno o archivo del centro) y es una acción de «Qué se hace»; el asunto se «cierra» (idea 658). Los hitos «Archivar» vacíos se quitan de las guías: cerrar el asunto es el botón.
- (14-nov-2026, fila 659) La tarea de llamar lleva «A quién», y las de registrar, poner a la firma y añadir documento, «Qué documento» (eligió la opción 2 en los dos casos).
- (14-nov-2026, fila 660) Una sola marca dice si los cambios en hitos y tareas van también a la guía; añadir, cambiar, borrar, subir y bajar la obedecen. Se pierde «Pasar a la guía».
- (14-nov-2026, fila 660) Primero el hito y después la tarea. La ventana de añadir hito va paso a paso: enseñar todo a la vez «no te permite enfocarte y concentrarte en la acción del momento».
- (14-nov-2026, fila 660) Lo que se elige entre muchos (plantilla, sitio, qué se hace) va en casillas que se buscan escribiendo: un desplegable «puede dar problemas en el futuro, si hay muchas plantillas».
- (14-nov-2026, fila 660) La app avisa solo cuando lo nuevo es igual o parecido a algo que existe, también un hito que ya está en el asunto; a veces hace falta repetirlo y se deja.
- (14-nov-2026, fila 660) Un tipo sin guía nace sin ningún hito: «así obligamos a crear los correctos».
- (14-nov-2026, fila 661) El hilo de un correo no cuelga de ningún hito ni tarea: va al Registro del asunto. «El hilo puede tratar sobre distintos hitos y tareas a lo largo del asunto y lo normal es mantener el hilo»; «asociar ese correo a un hito o tarea por defecto es arriesgado».
- (14-nov-2026, fila 661) Un documento de la bandeja o un adjunto entra en un asunto diciendo de qué hito y de qué tarea es. La app solo los propone cuando una tarea espera justo ese tipo de documento; si no, se eligen a mano (eligió la opción 3). Que la app deduzca la tarea del contenido «sería mucho suponer».
- (14-nov-2026, fila 661) Si el asunto no tiene hitos, el hito se crea desde el mismo cuadro (eligió la opción 2); «+ Añadir hito» está siempre en ese cuadro (eligió la opción 1).
- (14-nov-2026, fila 661) El documento entra en el asunto al pulsar «Guardar»; si se deja a medias, sigue en la bandeja. En un correo, el adjunto que no se guarda se queda en la bandeja con el correo («Está bien»).
- (14-nov-2026, tema 650) Qué hacer con la casilla «Pendiente de registro», que se pisa con la tarea «Registrar», queda como idea aparte (662; eligió la opción 2).
- (14-nov-2026, tema 667) La casilla «Pendiente de registro» desaparece: lo que falta por registrar es siempre una tarea «Registrar» con su documento. En el cuadro donde se guarda un documento, «Hay que registrarlo» crea esa tarea (o usa la que ya lo espera) al guardar; «Está registrado en Séneca» se queda, y el número escrito a mano marca la tarea («Me parece bien tu plan»).
- (15-nov-2026, tema 665) «Grabar o cambiar datos», «Entregar», «Recoger», «Comprobar», «Publicar», «Cobrar o pagar» y «Archivar» no tienen casilla: se marcan con su botón, que pide los datos de la acción, o con «No aplica» (eligió la opción 2). Todos los datos son opcionales, para que no haya «situaciones de bloqueo en los que no se pueda seguir porque no se tenga el dato». Lo apuntado va a la tarea y al Registro; «Deshacer» en el menú ⋮.
- (15-nov-2026, tema 665) Cualquier tarea puede llevar «Cómo se hace» (pasos escritos); la ruta de Séneca va ahí. «Comprobar» tiene «Está bien» y «Falta algo»; con «Falta algo» la tarea sigue sin hacer, con la nota a la vista.
- (15-nov-2026, tema 665) «Archivar» entra en el tema (eligió la opción 1) y pide dónde queda el papel: una zona de «Sitios» más un detalle libre. Las zonas del archivo las pone el centro: «los distintos lugares del archivo documental los podremos poner a nuestro gusto».

## Cerrar un asunto

- (15-nov-2026, tema 666) En la app un asunto **se cierra**, no se archiva: «archivar» queda para el
  papel —el expediente del alumno y el archivo documental del centro—, que es la acción «Archivar» de
  una tarea (fila 659). El botón dice «Cerrar el asunto» y la pestaña «Archivo» pasa a llamarse
  **«Asuntos cerrados»** (eligió la opción 2).
- (15-nov-2026, tema 666) **La carpeta ARCHIVO del disco no cambia de nombre**, ni sus rutas ni su
  índice, y los textos que hablan de ella siguen diciendo archivo: lo que hace la app se cierra, el
  sitio donde queda sigue siendo el ARCHIVO. En Gmail, archivar sigue siendo de Gmail.
- (15-nov-2026, tema 666) El botón del asunto dice siempre **«Cerrar el asunto»**, nunca «Cerrar» a
  secas, para no confundirlo con los botones que cierran ventanas.
- (15-nov-2026, tema 666) Cerrar un asunto **no cambia de comportamiento**: sigue moviendo su carpeta
  de «Asuntos abiertos» al ARCHIVO, dentro de la del tercero, como hasta ahora.
- (3-dic-2026, tema 688; sustituye a lo del 15-nov-2026, idea 675) **El plazo de conservación cuenta
  desde el «Fin del trámite»**, no desde el cierre en la app, como las tablas de valoración de la
  Junta («desde el final de la tramitación administrativa»). La app lo pone sola al cerrar (el día
  más reciente de envío, registro o fecha de los documentos del asunto; sin ellos, el del cierre) y
  se corrige a mano en la ficha. Idea de Francisco: «no creo que sea algo oficial el día en que un
  administrativo de un instituto quiera dar a un botón de cierre […]. Así que la fecha de fin de la
  tramitación debe ser otra.» A la propuesta: «Me encaja»; a la instrucción (fila 845): «Está bien».
- (3-dic-2026, tema 688) **La app no deja eliminar un asunto cerrado sin autorización:** sin tabla de
  valoración aprobada para su serie no se puede eliminar (Ley 7/2011, art. 18) y no avisa; con tabla,
  solo con la autorización de la Comisión Andaluza de Valoración de Documentos. Se quita «Mandar a la
  papelera» del aviso y entra «Eliminar con autorización…» (día y referencia). Francisco eligió
  tratarlo en este tema («En este tema») y lo aceptó («Me encaja»). Preparar desde la app la lista
  para pedir la autorización queda fuera.

## Subir un documento

- (16-nov-2026, fila 678) Al subir un documento, la ventana de Windows para elegirlo se abre siempre. Si no puede abrirse en la carpeta del asunto, se abre en otro sitio y sale el aviso «No he podido abrir la carpeta del asunto; elige el archivo.» Si no puede abrirse de ninguna forma, sale un aviso rojo con el motivo: nunca se queda en silencio. Francisco aceptó el aviso: «1».
- (16-nov-2026, tema 683) «Añadir documento» abre directamente la ventana de Windows, sin preguntar de dónde viene y sin el aviso naranja; si no se abre de ninguna forma, sigue el aviso rojo. Sustituye en esto a la regla de la fila 678. Francisco: «Creo que lo correcto sería que al dar a añadir documento al asunto nos preguntara si queremos añadirlo de la carpeta del asunto, desde el explorador de Windows. También estaría bien hacer un drag and drop.» No habrá lista propia de la carpeta del asunto (fila 677).
- (16-nov-2026, tema 683) Se puede arrastrar y soltar un fichero en cualquier sitio del cuadro de Documentos y encima de cualquier tarea; entra siempre sin hito ni tarea y sin preguntar la tarea (eligió la opción 2, también encima de una tarea). Soltar ya no marca solo la tarea «Añadir documento». «Sí, escríbela» y «1» a la instrucción de la fila 686.

## Generar y enviar sin tarea

- (17-nov-2026, fila 695) Generar un documento y enviar un correo o un mensaje de Séneca no exigen crear ni elegir una tarea: hay dos botones siempre a la vista en la cabecera del asunto, y usarlos no marca nada solo. Las tareas siguen, pero no son la puerta obligada. Es un paso atrás a propósito sobre el tema 650, mientras el sistema se asienta. Francisco: «Eso de que le pide crear una tarea es lo que más le está molestando y que creo que es lo que más obstaculiza.» «Sí, por favor. Hagámoslo así.»
- (17-nov-2026, fila 697) «Generar documento ▾» nunca se queda sin salida: tras las plantillas del tipo ofrece siempre «Otra plantilla…» (todas las del centro) y «+ Nueva plantilla…». Dicho por Francisco: «si al mostrar todas las plantillas del centro y no hay ninguna que se adecúe a la que necesito, puedo crear una plantilla nueva?». Usar una plantilla de otro tipo no la asocia al tipo del asunto.

## Estructura del asunto: el molde nuevo (tema 692, acordado el 17-nov-2026; sin construir)

Detalle y pantalla aprobada: `docs/notas-diseno/692.md`, `docs/pantallas/692.html`. Instrucciones: `docs/698-…` a `docs/706-…`.

- (17-nov-2026, tema 692) «En las tareas se "hacen" cosas, en los hitos se informa de cosas.» El hito deja de ser una caja de tareas: pasa a ser un panel del asunto donde la app informa de por dónde va, mirando las tareas. La explicación de cómo se hace va en la tarea.
- (17-nov-2026, tema 692) **Un solo molde:** un asunto es una lista de tareas y un panel. Corto y largo son lo mismo, con o sin rótulos. Un tipo de asunto se marca «sin hitos» y solo cambian sus asuntos nuevos; lo demás sigue como hoy.
- (17-nov-2026, tema 692) En lo largo las tareas se agrupan con rótulos descriptivos, «para quitar la carga cognitiva de tener 30 tareas seguidas». El rótulo solo nombra: sin plazo, responsable ni marca de hecho. Si los lleva, vuelve a ser un hito: Claude tiene que decir que no.
- (17-nov-2026, tema 692) Lo que es de una tarea cuelga de la tarea; lo general, del asunto. Lo que comparten varias tareas sin ser de todas es del asunto.
- (17-nov-2026, tema 692) **Una guía por tipo de asunto, y nada más.** Las variantes, con «Solo si» en las tareas que cambian; si cambian más de la mitad, son dos tipos. Lo que hoy cuelga de los hitos no se muda: se escribe de nuevo, corto, cuando toque ese trámite («vamos a complicarnos»).
- (17-nov-2026, tema 692) **El plazo es del asunto**, no de la tarea: una sola fecha límite (eligió «1»).
- (17-nov-2026, tema 692) **Trabajar y diseñar, separados:** en un asunto sin hitos no hay casilla de llevar los cambios a la guía; lo que se añade o se cambia en el asunto se queda en el asunto («hemos dicho que se quitaría para no mezclar trabajo y diseño»). «Cambiar la guía…» va en el menú «⋯» de la cabecera (eligió «2»).
- (17-nov-2026, tema 692) **Qué es una tarea:** una frase, un estado (por hacer, esperando, hecha) y, solo si trata de uno, un papel («Me parece muy buena tu propuesta»). Sin papel se marca a mano. Desaparecen de la tarea las diecisiete acciones, «Dónde se hace», «A quién» y «Qué documento». «+ Añadir tarea» es una línea: una frase y, como mucho, un papel («Sí, me vale»).
- (17-nov-2026, tema 692) **La espera no es una tarea aparte:** es el estado de la tarea nuestra que la provoca, con a quién se espera y qué día volver a mirarlo. Ese día el asunto vuelve solo a «En Administración», y en Inicio dice «Reclamar a X · espera desde el …».
- (17-nov-2026, tema 692) **Aviso de Inicio «N esperas por reclamar»** (idea de Francisco): uno solo, con su cuenta, donde hoy sale «N listos para enviar»; al pulsarlo, Inicio enseña solo esos asuntos. Sin ventana que salte ni sonido.
- (17-nov-2026, tema 692) **El papel lleva su recorrido** y entra ya en el molde («Sinceramente pienso que debe ser la 2. Estoy dispuesto a hacer el trabajo en esa dirección que sea necesario»). El recorrido se escribe una vez, en el tipo de documento (Ajustes › El centro › Tipos de documento › ⋮ › «Recorrido»): lo hacemos o nos llega, quién firma, si se registra, y a quién y por dónde se envía («Lo veo completo»).
- (17-nov-2026, tema 692) Con papel, la tarea es el papel entero: una sola línea que enseña por dónde va (generado, firmado, registrado, enviado), avanza sola con cada prueba y ofrece el botón del paso siguiente. **«Marcar el paso a mano»** está en el ⋮ («Así no hay bloqueos»).
- (17-nov-2026, tema 692) El papel que llega: «Recibido › Registrado de entrada»; si el tipo no se registra, solo «Recibido» (eligió «1»).
- (17-nov-2026, tema 692) **Lo que solo se mira no es un papel:** una comprobación visual del DNI es una tarea sin papel, marcada a mano. Hay papel solo si algo se guarda en la carpeta.
- (17-nov-2026, tema 692) **El día de volver a mirar una firma lo propone la app:** un solo número para todo el centro, en Ajustes, que nace en 1, en días hábiles; en cada espera se puede cambiar el día. No hay un plazo por tipo de documento ni por quién firma.
- (17-nov-2026, tema 692) Registrar: mientras falta el PDF sellado, el asunto sigue en «En Administración» («Falta el sellado»); no pasa a «En espera».
- (17-nov-2026, tema 692) **Los tipos de documento se ponen de acuerdo** (eligió «1»): RESOLUCIÓN se une con RESOLUCION y CERTIFICACION con CERTIFICADO; ACUERDO, DILIGENCIA, CITACION, AUTORIZACION, RENUNCIA y FICHA ENTREGA LIBROS los añade la app sola a la lista del centro.
- (17-nov-2026, tema 692) **Si la plantilla de documento dice una firma distinta de la de su tipo, manda la plantilla de documento** (eligió «1»); si no dice nada, vale la del tipo. La plantilla de correo no entra en esto.
- (17-nov-2026, tema 692) **«Enviado» sin prueba:** por correo electrónico lo apunta la app sola. En mano, postal, tablón e iPasen, el botón dice «Marcar enviado»: apunta quién, el día de hoy y la vía del recorrido, sin ventana; el día y la vía se corrigen desde el ⋮; queda en el Registro (eligió «1»).
- (17-nov-2026, fila 701) **El «Solo si» del molde nuevo** se escribe solo en la guía, nunca desde el asunto. Mira un dato de lista del asunto o la clase del tercero (para cumplir «la clase de tercero no da otra guía»). Con el dato vacío salen en amarillo todas las tareas que dependen de él, y el dato se rellena pulsando el aviso «Falta: …», ahí mismo. Las tareas que no salen no cuentan. Una tarea suelta que sobra en un asunto se borra en ese asunto («Era esto. Es que no lo habíamos hablado. Me parecen bien tus propuestas»).
- (17-nov-2026, fila 707) **«Cómo se hace» va dentro de la tarea y entra en el molde** (eligió «2»): un texto libre, opcional, que se escribe en la guía bajo la frase; la ruta de Séneca y la norma van dentro. En el asunto sale plegado, tras una marca junto a la frase. Una tarea añadida en el asunto no lo lleva: para eso está «Anotar» («vale»).
- (17-nov-2026, plan) Mientras el molde no esté construido, no se añade nada a hitos, fases ni hitos comunes. Lo nuevo se añade, no sustituye: Diego tiene que poder seguir trabajando igual (`docs/PLAN-2026-11.md`).

## Pruebas antes de producción (tema 470, 19-nov-2026)

- (19-nov-2026, tema 470) **Las pruebas se hacen solo con datos inventados y casos inventados**, no con una copia de los datos reales con los nombres cambiados: «Yo no necesito que tú veas datos reales. ¿Podemos hacerlo todo con datos inventados y casos inventados?» Claude no ve nunca datos reales. Descarta la idea 496. La demostración crece (fila 711).
- (19-nov-2026, tema 470) **Se prueba antes de pasar a producción:** «Lo que sí creo que es interesante es probar antes de pasar a la versión de producción.» Cada fila grande se publica en una dirección de prueba y espera la mirada de Claude con la extensión de Chrome (eligió «1», solo las filas grandes); las pequeñas siguen como hoy (fila 710). Es un paso atrás sobre lo del 1-oct-2026 (nada espera a su visto bueno), a propósito y solo para las filas grandes.
- (19-nov-2026, tema 470) En la dirección de prueba la app **solo entra en demostración**: no ofrece señalar carpetas de verdad, para que una versión sin aprobar no pueda escribir en los datos reales.

## Coger de «Por clasificar» desde la tarea (fila 646, 20-nov-2026)

- (20-nov-2026, fila 646) En una tarea de añadir documento, además de soltar el PDF, se puede **coger un documento suelto de «Por clasificar»**: «Debería dejarme también coger el documento de la bandeja Por Clasificar.» (aviso de Francisco, 13-nov-2026). Entra en el asunto al pulsar «Guardar», como en la fila 661.

## Etiquetas para los tutores legales (tema 624, 20-nov-2026)

- (20-nov-2026, tema 624) En Etiquetas, «A quién» tiene una pestaña **«Tutores legales»** entre Alumnado y Personal: se elige al alumnado como siempre y la etiqueta va a sus tutores, **una por familia** (los hermanos con los mismos tutores y dirección, juntos), con los nombres de los dos tutores, «Tutores de…» y la dirección de casa del alumno. Origen: aviso de Diego del 11-nov-2026 («añadir en A quien los tutores o representantes legales del alumno o alumna»). Francisco: «Sí, está bien.»
- (20-nov-2026, fila 721) Salen siempre los dos tutores, tenga o no la custodia; sin tutores, la etiqueta sale con el aviso «Sin tutores»; no hay un sobre aparte para cada tutor. Francisco, a la instrucción: «Está bien».
- (4-dic-2026, tema 852, fila 870) En la pestaña «Tutores legales» el buscador encuentra también a cada tutor por su nombre; elegido así, sale su propia etiqueta solo con su nombre, «Tutor de …» y la dirección de casa del alumno (por ejemplo, para los padres elegidos al Consejo Escolar). Elegir alumnado sigue dando la etiqueta de la familia con los dos tutores. Francisco: «me parece bien»; a la instrucción: «Está bien».

## Documentos y correos para varias personas (tema 393, 20-nov-2026)

- (20-nov-2026, tema 393) Un asunto de grupo hace, para cada persona, **su documento (plantilla de documento) y su correo (plantilla de correo) con ese documento adjunto**, y vale para cualquier tipo de asunto, no solo para uno. Francisco: «no quisiera desarrollar algo concreto, útil solo para estos casos, si no algo general».
- (20-nov-2026, fila 722) **Un dato distinto para cada persona viene de las columnas de la lista que se pega para formar el grupo** (con cabecera en la primera línea); se guardan en el asunto y se usan como cualquier otro dato en el documento y en el correo. Francisco: «Es posible que esos datos estuvieran en algún listado relativo al asunto que podríamos incorporar»; eligió hacerlo en este tema («1»). «Un valor por dato y asunto» sigue valiendo; en un asunto de grupo se añade un valor por persona.

## Aula de convivencia (tema 581, 20-nov-2026)

- (20-nov-2026, tema 581) **La nota a la familia del aula de convivencia la prepara Administración con la app** (nota y compromiso en un Word); la firma el Jefe de Estudios, se registra de salida y se envía por correo a los tutores legales. La parte de abajo y el compromiso vuelven firmados a Jefatura de Estudios.
- (20-nov-2026, tema 581) **Cada alumno expulsado al aula de convivencia tiene su propio asunto** (no un asunto de grupo), creados todos de una vez pegando el aviso de la intranet. Los alumnos y las fechas salen del aviso de la intranet, no del correo que avisa.
- (20-nov-2026, tema 581) **Grabar la medida en Séneca** es una tarea de la guía, a mano; Francisco averiguará qué hay que grabar.

- (3-dic-2026, tema 823) **El tipo se llama «EXPULSIÓN AULA CONVIVENCIA»**; «EXPULSIÓN AULA CONVICENCIA» y «EXPULSIÓN CASA» quedan como nombres antiguos del mismo tipo. Francisco (idea 725): «Corregir el nombre sin perder los asuntos viejos ni el alias»; a la instrucción (fila 835): «Está bien».
- (3-dic-2026, tema 823) **En la nota, la parte para devolver firmada va en masculino o femenino según el tutor legal 1**, que es quien firma; el resto, según el alumno o la alumna. A la propuesta: «1»; a la instrucción (fila 836): «Está bien».
- (4-dic-2026, idea 846) **Con una alumna, «nuestro», «vuestro» y «aquellos» delante de una forma doble pasan a femenino** («nuestra hija»), en todas las plantillas; con un alumno o sin saber el sexo, el texto queda como está. A la propuesta: «1. Sí»; a la instrucción (fila 846): «Está bien».

## Abrir la app desde la web de GitHub (tema 718, 20-nov-2026)

- (20-nov-2026, tema 718) **La app de verdad se abre también en `https://gestor-asuntos-ies.github.io`**, una dirección de GitHub que abre en la red del instituto (comprobado por Francisco el 20-nov-2026). (Desde la fila 842, 3-dic-2026, ya no se publica en `asuntos.fmargon.com`: ver la última línea de este apartado.)
- (20-nov-2026, tema 718) **En cada ordenador hay que señalar las carpetas de nuevo** en la dirección nueva (el navegador guarda los permisos por dirección). La app lo guía, carpeta por carpeta y por su nombre, desde la lista «Carpetas por señalar» de la dirección nueva.
- (20-nov-2026, tema 718) **Orden de la mudanza:** un ordenador del instituto con Edge; después los demás; Diego el último. Al final `asuntos.fmargon.com` solo dice que la app se ha mudado (hecho en la fila 842). La copia sin internet se queda como plan B.
- (20-nov-2026, tema 718) **La dirección de prueba no cambia** y sigue en demostración: no comparte permisos con la de verdad.

## Campo «Una persona del asunto» (tema 745, 25-nov-2026)

- (25-nov-2026, tema 745) **Una plantilla puede preguntar «¿Quién?» entre las personas que ya están en el asunto** (tercero, quien lo pide, terceros relacionados y, si el tercero es alumno, sus tutores), sin reglas de edad, de padre o madre ni de tutor. Se elige a quien se quiera y se corrige con «Cambiar». Francisco: «¿No sería más completo que… te deje elegir una de las personas relacionadas en el asunto, sin entrar a ver si es mayor o menor de edad, padre o madre, tutor o lo que sea?»

- (26-nov-2026, tema 765) **La persona elegida sirve también por partes:** una plantilla que solo lleva `(nombre)`, `(DNI)`, `(teléfono)`, `(correo)` o `(en calidad de)` de una persona del asunto pregunta «¿Quién?» igual que con el campo entero.
- (26-nov-2026, tema 765) **«En calidad de» lo pone la app y se puede cambiar:** un tutor es «padre» o «madre» según su sexo en Séneca («Si es hombre convendremos que es el padre, si mujer, la madre. Existe la posibilidad de que no fuera (cambio de género o tutoría legal). Por este motivo, sería un valor por defecto que se debería poder cambiar»); quien lo pide, su relación; el resto, su clase. Se cambia en «Campos de este asunto».

## Descargar el Word de una plantilla (idea 748, 25-nov-2026)

- (25-nov-2026, idea 748) **Las plantillas de Word se pueden descargar** desde Herramientas → Plantillas («⋮» › «Descargar el Word»), para cambiarles el formato en Word y devolverlas con «Sustituir el fichero…». Francisco: «Lo que busco con esto es poder hacer cambios de formato en los documentos que no puedo hacer en la app.» Las plantillas de correo no se descargan: el correo es solo texto (idea 749 para darle formato).

## Compras de material de oficina (tema 583, 25-nov-2026)

- (25-nov-2026, tema 583) **Material de oficina dentro del Gestor:** catálogo por categorías con sus características, lista común de lo que falta, precios por proveedor, pedidos y cotejo de pedido, albarán y factura. Francisco: «es importante tener bien categorizado el material, ya que a veces lo que cambian son formatos, medidas, gramages». Sin existencias, inventario ni presupuesto por departamento.
- (25-nov-2026, tema 583) **Cada característica tiene su lista de valores** («+ Nuevo valor…»), para que lo mismo se escriba siempre igual.
- (25-nov-2026, tema 583) **Se pide a quien conviene, no siempre al más barato:** «a veces hay que hacer pedidos a proveedores para que los gastos de transporte sean gratis. O por diversificar y que nos puedan mantener descuentos.» Cada línea se asigna a un proveedor y una línea se puede partir entre dos.
- (25-nov-2026, tema 583) **Cada pedido es un asunto COMPRA nuevo** con su documento de pedido; un pedido ya enviado no se amplía. Una factura puede juntar varios pedidos del mismo proveedor.
- (25-nov-2026, tema 583) **Precios sin IVA; IVA al 21 %.** Tope del contrato menor de suministros que vigila la app: 15.000 € sin IVA por proveedor y año natural (aviso desde el 80 %).
- (25-nov-2026, tema 583) La factura se sigue metiendo en Séneca: la app no lo sustituye.
- (29-nov-2026, tema 792) **El catálogo se corrige sin perder historia:** el nombre de una categoría y los datos de un artículo se pueden cambiar (los pedidos ya hechos conservan su nombre); un artículo que deja de comprarse se marca «ya no se compra» y conserva sus precios y pedidos; borrar solo vale para errores: un artículo sin precios, peticiones ni pedidos, o una categoría vacía. Avisos de Diego («debería poderse editar el nombre de las categorías») y de Francisco («que los productos del catalogo se puedan editar, borrar (si nos equivocamos) y descatalogar»).

## La app desde un Chromebook (tema 757, 26-nov-2026)

- (26-nov-2026, tema 757) **Solo en un Chromebook,** «Ruta» copia solo el nombre de la carpeta o del documento, para pegarlo en la lupa de la ventana «Abrir archivo» (Francisco comprobó que esa lupa encuentra las carpetas de Drive por su número de asunto). En la ficha del asunto hay un botón nuevo, «Abrir en Drive», que busca la carpeta en otra pestaña con la cuenta común. En «Comprobación al entrar» no sale la línea «Ruta de la nube en este ordenador». En Windows no cambia nada. Francisco: «Está bien así».

## Correos con formato (tema 758, 26-nov-2026)

- (26-nov-2026, tema 758) **La plantilla de correo se escribe como un correo nuevo:** ventana a toda la pantalla, el correo a la izquierda en el orden en que se lee y «Así le llega» a la derecha. Francisco (aviso del 25-nov-2026): «Mejorar la usabilidad de esta pantalla de creación de plantillas de correo.» A la propuesta: «Me vale. Adelante.»
- (26-nov-2026, tema 758) **El texto del correo admite negrita, cursiva, subrayado, listas y tablas**, en la plantilla y al enviar; pegar desde Word conserva solo eso. Sustituye a «el correo es solo texto» de la idea 748; las plantillas de correo siguen sin descargarse. Francisco (idea 749): «poder dar formato (negrita, tablas) al cuerpo de los correos que manda la app».
- (26-nov-2026, tema 758) **Séneca sigue en texto sencillo:** la app quita el formato y cada fila de una tabla va en una línea. Saludo y firma, sin formato.
- (26-nov-2026, tema 758) **Sin el script de Gmail actualizado, el correo sale sin formato** y la app lo avisa en ámbar; el envío nunca falla por eso.

## Quitar lo que estorba (tema 691, 26-nov-2026)

- (26-nov-2026, tema 691) **Solo se limpia lo que se queda:** el asunto «lista de tareas» y lo que comparten los dos moldes. Lo que solo tienen los asuntos con hitos no se cambia de sitio: desaparecerá cuando lo largo pase al molde nuevo (Francisco: «Creo que este diseño habría que analizar como "casa" con el nuevo molde»; «Me parece bien»).
- (26-nov-2026, tema 691) **Un documento se «vincula» a una tarea**, no se «cuelga». En un asunto «lista de tareas», un papel entra en su tarea desde los botones de la tarea; no hay «Vincular a una tarea» en la carpeta.
- (26-nov-2026, tema 691) **Sin fecha límite, la cabecera del asunto no enseña nada;** el plazo se pone desde «⋯» › «Poner plazo…».

## Hecho, una sola regla (tema 693, 27-nov-2026)

- (27-nov-2026, tema 693) **El tema queda cerrado con lo que ya hay:** el molde nuevo marca solo lo que se hace con la app y con un gesto lo que no ve, y el papel suelto se queda sin marca en los dos moldes (fila 775). Cerrar el hito sigue siendo a mano hasta que se retiren los hitos: no se añade nada sobre ellos. El interruptor para volver a hacer obligatorio vincular (682) se descarta. Francisco: «Está bien».

## Pasar los tipos al molde nuevo (tema 694, 27-nov-2026)

- (27-nov-2026, tema 694) **El certificado de que el alumno ha devuelto los libros no es la ficha de entrega de libros** (la ficha dice que la familia los recibe). Anulación de matrícula y traslado de matrícula viva usan **una sola plantilla**, «Devolución de libros de gratuidad», con un texto que vale para los dos (eligió «1»).
- (27-nov-2026, tema 694) **«Solo si» puede mirar la enseñanza del alumno** (E.S.O., Bachillerato, Formación Profesional), sacada de su unidad; la Diversificación cuenta como E.S.O. Francisco: «Sí». Fila 781.
- (27-nov-2026, tema 694) **Un papel puede ir a «Otro centro u organismo» por la Ventanilla Electrónica**; por esa vía, «Enviado» se marca solo al llegar el registro de salida, porque la Ventanilla envía al firmar. Fila 782.
- (27-nov-2026, tema 694) **«Copiar a otra carpeta» funciona también en los asuntos de lista de tareas**: copia el papel de la tarea de justo encima cuando queda registrado («1»). Fila 783.
- (27-nov-2026, tema 694) **Los tipos se pasan al molde nuevo de una vez**, con un botón de un solo uso que enseña antes lo que cambia; los asuntos abiertos no cambian («Sí»). Su instrucción se repasa antes con Fable.
- (27-nov-2026, tema 694) **La guía dice a quién se espera después de una tarea** («Después se espera a»): al hacerla, la app la deja esperando sola, con el día que propone; no se pone a mano en cada asunto (eligió «1» dos veces: la idea y la instrucción). Una tarea sin papel o de un papel que enviamos queda esperando al hacerse y se da por hecha con «Ya ha llegado»; la de un papel que tiene que llegar espera al terminar la tarea de encima y acaba sola al llegar el documento. Fila 785.
- (27-nov-2026, tema 694) **Pasan al molde nuevo 54 tipos de una vez** con el botón de Herramientas (fila 787, datos en `docs/787-DATOS.json`): 23 con guía escrita, IPASEN TUTOR LEGAL con la de IPASEN ALUMNADO y 30 con la guía vacía; «Certificado de desempeño de la función tutorial» se une con FUNCIÓN TUTORIAL. Los 14 tipos largos, uno a uno, después. Francisco leyó la instrucción: «1».
- (27-nov-2026, tema 694) **La conformidad mensual de limpieza es el tipo de documento PARTE DE CONFORMIDAD**, que ya existía; no se crea otro («1»).
- (27-nov-2026, tema 694) **CREDENCIAL IPASEN no lleva recorrido**: sale de Séneca y la tarea tiene que seguir diciendo «Añadir documento».
- (27-nov-2026, tema 694) **En la tarea de un papel que hacemos nosotros se puede «Añadir uno ya hecho…»** (los que salen de Séneca o escribe otra persona del centro). Propuesta de Claude, aceptada («1»). Fila 786.
- (27-nov-2026, tema 694) Un plazo que era de un hito va **escrito en la frase de la tarea** (admisión: «en 2 días hábiles»): el plazo sigue siendo del asunto.
- (30-nov-2026, tema 694) **Lo que se cambia en un asunto de lista de tareas se queda en ese asunto**, y la app lo apunta (tarea añadida, frase cambiada, tarea de la guía borrada, dato añadido, plantilla usada con «Otra plantilla…») con el asunto, quién y el día. Se repasa en el editor de la guía de su tipo, «Cambios hechos en los asuntos», con «Pasar a la guía» o «Dejarlo en su asunto»; Ajustes dice «N cambios por repasar»; nada en Inicio. Los asuntos con hitos siguen con su casilla. A la propuesta: «Me parece bien»; datos y plantillas dentro: «1»; en estos asuntos desaparecen «¿Dónde se guarda?» al añadir un dato y «Pasar al tipo»: «1»; sin pantalla de prueba: «1»; a la instrucción (fila 824, 1-dic-2026): «Está bien».

## Tipos de informe y tipos repetidos (tema 795, 29-nov-2026)

- (29-nov-2026, tema 795) **Cada clase de informe tiene su tipo de documento, con apellido**: INFORME ALUMNADO, INFORME EDITORIAL, INFORME DESEMPEÑO e INFORME URGENCIAS, junto a los que ya había (INFORME VALORACIÓN, INFORME FINAL ETAPA, INFORME PERSONAL TRASLADO). «INFORME» a secas se quita; lo guardado con él conserva su nombre. Francisco (idea 780): «Sería mejor tener tantos tipos de documentos Informe como tipos de informe haya y habría que añadirle "un apellido" al informe».
- (29-nov-2026, tema 795) **Los tipos de asunto repetidos se unen:** PETICIÓN INFORME en INFORME ALUMNADO, DATOS PERSONAL INTERINO en «Alta y actualización de datos» e INFORME UNGENCIAS en INFORME URGENCIAS. **Al unir, el tipo que se queda admite también las clases de tercero del que desaparece.** Se hace con el botón de la fila 787.
- (29-nov-2026, tema 795) **El informe de urgencias del alumnado y el del personal son un solo tipo:** los dos se pasan a Dirección; el del alumno, además, a Orientación, con «Solo si» el tercero es alumnado («El del alumnado hay que derivarlo a dirección y seguramente también a orientación. El del profesor se enviaría a dirección»; eligió «1»).
- (29-nov-2026, tema 795) **El informe sobre un alumno lo puede escribir** el tutor, sus profesores, Orientación, Jefatura de Estudios o Dirección; Administración se lo pide, lo firma Dirección, se registra de salida y se envía a quien lo pide («Sí, también lo puede elaborar Jefatura de Estudios o Dirección»; «puede también ser elaborado por el Equipo Educativo»).
- (29-nov-2026, tema 795) **El informe para las editoriales no se firma ni se registra de salida:** sale de BD Alumnado y va por correo a la editorial («Sí, sin registro de salida»). El informe de la Dirección sobre el desempeño lo firma Dirección, se registra de salida y va a quien lo pide («Sí»).

## El papel, segunda vuelta (tema 794, 29-nov-2026)

- (29-nov-2026, tema 794) **Un tipo de documento puede ser «Nos llega y lo devolvemos resuelto»**, además de «Lo hacemos nosotros» y «Nos llega»: llega, se registra de entrada, se firma, se registra de salida y se envía, y la tarea avanza sola en esos pasos. La firma cuenta solo si el PDF trae una más de las que traía al llegar. SOLICITUD-RESOLUCIÓN pasa a ese recorrido (firma Dirección, a quien lo pide por correo electrónico) y la anulación de matrícula queda con una sola tarea, «Recibir y resolver la solicitud». Francisco (idea 777): «un tercer recorrido de tipo de documento, "Nos llega y lo devolvemos resuelto"»; a la propuesta: «Me parece bien»; a la instrucción: «Ok». Fila 802.
- (29-nov-2026, tema 794) **Quién firma se elige al poner el papel a la firma:** la app pregunta «¿Quién lo firma?» con lo de la plantilla o el tipo ya marcado, y lo elegido decide a quién se espera, a quién se reclama y cuántas firmas hacen falta. El pie de firma del Word lo sigue diciendo la plantilla. Sustituye a lo de la fila 704 (17-nov-2026) de que en una firma no se puede cambiar a quién se espera. Francisco (idea 778) y, a la propuesta, «Me parece bien». Fila 803.

## Ver un documento sin tapar los datos (tema 796, 29-nov-2026)

- (29-nov-2026, tema 796) **Con un documento abierto, la vista del asunto tiene tres columnas:** las tareas a la izquierda, más estrechas; el documento en el centro, la más ancha; y los bloques de siempre a la derecha, con «Datos» abierto. «← Carpeta» pasa a «Cerrar el documento»; «Solo el documento» deja el documento a todo el ancho. En pantalla estrecha las tareas se pliegan en una tira «Tareas». Francisco: «Me parece bien»; a la instrucción (fila 804): «Ok. Está bien».

## Horarios del centro (tema 797, 29-nov-2026)

- (29-nov-2026, tema 797) **El horario de atención al público y el horario lectivo son datos del centro:** se escriben una vez en la configuración del centro del Centro de datos y salen solos en los documentos y correos que los piden; si están vacíos, la app pregunta al generar, como antes.

## Relación del grupo para firmar (tema 533, 29-nov-2026)

- (29-nov-2026, tema 533) **La relación para firmar es un documento del asunto de grupo**, no una exportación: una plantilla de Word con el campo variable «Tabla de las personas del grupo», cuyas columnas de datos se rellenan solas y las demás («Sí», «No», «Firma») salen en blanco; una página por unidad y un solo Word para todo el grupo. Origen: aviso de Diego (idea 527), «Relación de alumno por unidad desde 3º de la ESO en adelante, con la firma de si/no participa». Francisco: «Me parece bien tu propuesta»; a la instrucción (fila 806): «Está bien».
- (29-nov-2026, tema 533) **La app trae hecha la plantilla «Relación del grupo para firmar»** (Apellidos y nombre, Sí, No, Firma), propuesta de Claude aceptada («Sí»). «Exportar la lista» del filtro del alumnado no cambia.

## Documentos del centro tal como son (tema 395, 29-nov-2026)

- (29-nov-2026, tema 395) **Al convertir en plantilla un PDF sin su Word, sus tablas y recuadros pasan al Word** a partir de las líneas dibujadas en el PDF; lo que parece tabla sin líneas sigue saliendo como renglones, con aviso. Sustituye a lo de la fila 281 de que las tablas de un PDF no se copian. Francisco (aviso del 21-oct-2026): «montar tablas y cuadros para que el resultado sea un espejo del documento original»; a la propuesta: «Sí». Fila 812.
- (29-nov-2026, tema 395) **Un documento hecho por el centro es una plantilla, no un impreso:** «Impresos» queda solo para los de la Junta con casillas, y no hay lista aparte de impresos «del centro» (idea 474). Propuesta de Claude, aceptada («Sí»).
- (29-nov-2026, tema 395) **Las actas de la mesa electoral salen de «Actas», junto a «Papeletas»**, un Word por sector: candidaturas admitidas y puestos los pone la app; día, hora y miembros de la mesa se escriben en la ventana; votos en blanco. **La norma del punto 7 se escribe en cada convocatoria** y sin ella no se hacen las actas, para que nunca salga la de otro año. Francisco (idea 685): «para que el año que viene salgan solas»; a la propuesta y a las instrucciones: «Sí». Fila 813.

## Nombre fijo de cada usuario (tema 625, 29-nov-2026)

- (29-nov-2026, tema 625) **Al entrar, el nombre se elige de la lista de «Quién usa la aplicación»**, sin «Otro…» ni casilla para escribirlo (salvo con la lista vacía); a una persona nueva la da de alta Administración en Ajustes. Francisco (aviso del 11-nov-2026): «El nombre de los usuarios del programa al inicio no debería estar sujeto al capricho de cómo escribe cada uno su nombre ese día»; a la instrucción (fila 814): «Está bien».
- (29-nov-2026, tema 625) **Los nombres repetidos se unen en Ajustes** con «Es la misma persona que…»: la app reconoce a la persona en sus encargos, notas privadas del tablón, «Entendido» y columnas de Inicio; lo ya escrito sigue con el nombre de entonces (eligió «1»: en esta idea).

## Tablón más cómodo (tema 488, 29-nov-2026)

- (29-nov-2026, tema 488) **Escribir una nota no mueve la página:** se escribe en una línea y se pega con Intro; día, hora, aviso, «Solo para mí» y color van en un cuadro flotante «Más», cada casilla con su nombre. Cada nota enseña hasta tres renglones y quién la escribió y cuándo; una casilla la marca hecha y, al pulsarla, se abre entera con sus botones a la vista (desaparece el ⋮). Origen: aviso de Francisco del 27-oct-2026 («Revisar la usabilidad de las notas del tablón»); a la propuesta: «Todo bien. Adelante»; sin pantalla de prueba («2»); a la instrucción (fila 815): «Adelante».
- (29-nov-2026, tema 488) **El aviso con hora sale también como aviso de Windows**, si el ordenador da permiso; si no, solo la ventana de la app, como hasta ahora. Solo con la app abierta en alguna pestaña.

## El Word en la app, como en Word (filas 817 y 818, 30-nov-2026)

- (30-nov-2026, filas 817 y 818) **Lo que enseña la app de un Word, y el PDF que guarda, tienen las mismas páginas que el Word:** un salto de sección continuo no parte la hoja, el texto se parte en hojas según lo que cabe, con encabezado, pie y «Página X de Y» en cada una, y los tabuladores con sus puntos. Algún corte puede caer una o dos líneas antes o después que en Word. Se hace en dos pasos del mismo asunto: Francisco, «Prefiero meterlo todo junto para no tener siempre cosas pendiente de un mismo asunto»; aceptó los dos pasos («Ok. Como tu digas»).
- (30-nov-2026, fila 818) Los campos que Word calcula solo, como la fecha, enseñan lo que guardó el Word: no se arreglan.

## Reconocer lo que llega (tema 793, 29-nov y 1-dic-2026)

- (29-nov-2026, tema 793) **La app avisa si llega una factura que ya tenemos:** mismo proveedor (NIF), mismo número y mismo año de la fecha de la factura. Se avisa en rojo, no se impide. Cuentan las guardadas desde el cambio y las escritas en «Pedido y factura». El número leído pasa solo al bloque «Pedido y factura» si estaba vacío («En esta»). Francisco (aviso del 26-nov-2026): «Debemos tener un control que nos avise si llega una factura del mismo proveedor y mismo número del mismo año»; a la instrucción (fila 810, 1-dic-2026): «Está bien».
- (29-nov-2026, tema 793) **Correos y documentos de «Por clasificar» siguen el mismo orden** para proponer su asunto: número del asunto (en un correo, también en el cuerpo), respuesta a un correo nuestro, mismo tercero y tipo, mismo tercero, asunto nuevo; cada propuesta dice su porqué. Nunca se guarda sin pulsar. A la instrucción (fila 811, 1-dic-2026): «Está bien».
- (1-dic-2026, tema 793) **Lo que devuelve la Ventanilla se coloca solo:** la comunicación y el documento se reconocen por su mismo registro de salida; el que se parece al documento que hicimos es el documento y va a su tarea; la otra es la comunicación y va al Registro del asunto, unida al documento. Con el registro de un documento del asunto, un PDF sellado ya no pregunta «¿De qué documento es el registro?» (cambia, solo en este caso, la regla del 5-nov-2026, tema 392). Francisco (idea 800, 29-nov-2026): la comunicación «es el correo» y el documento «el adjunto»; a la propuesta: «Adelante, me parece bien»; a la instrucción (fila 826): «Está bien».

## Masculino o femenino y cambiar datos (tema 823, 3-dic-2026)

- (3-dic-2026, tema 823) **En todas las plantillas, la palabra de delante de una forma doble cambia con ella** («el alumno/a» → «la alumna»), y «derivarlo/la» se resuelve igual. Sin saber el sexo, queda como está escrito. A la propuesta, con esto como añadido no pedido: «1».
- (3-dic-2026, tema 823) **Un dato de fecha, número, importe o texto ya escrito en un asunto abierto se puede cambiar** desde «Campos de este asunto», en todos los tipos; el cambio queda en el registro del asunto. Si un documento hecho con ese dato aún no está registrado ni firmado, se ofrece volver a generarlo; si ya salió, solo se avisa. Los datos de la ficha de la persona no se cambian aquí (tema 503). Francisco (idea 728): «que se puedan corregir desde el propio asunto, y que la nota se vuelva a generar»; a la instrucción (fila 837): «Está bien».

## Los campos de las plantillas, fáciles de usar (tema 822, 3-dic-2026)

- (3-dic-2026, tema 822) **Una sola ventana para elegir o crear un campo**, desde la plantilla, el tipo y el asunto; crear un campo a partir de otros queda solo en Ajustes › El centro › Campos. Desaparecen la lista de campos del tipo («De la ficha», «Míos», «Calculados»), la de copiar y pegar entre llaves, «Esto se pregunta cada vez» y «Pedirlo antes». Francisco (aviso del 1-dic-2026): «El sistema de asignación y creación y/o uso de campos es un verdadero galimatías»; a la propuesta: «Me encaja».
- (3-dic-2026, tema 822) **En el Word, un campo se pone pulsando en el sitio**, también en una línea vacía, o señalando un texto para sustituirlo. Francisco: «¿Se podría instertar un campo en un espacio vacio en el que no haya un texto previo?».
- (3-dic-2026, tema 822) **El tipo y el asunto ven solos los datos de sus plantillas**: no hay que añadirlos a mano en ningún otro sitio. El tipo los enseña con «Pedir al crear el asunto» y deja añadir a mano los que no salen en ninguna plantilla; el asunto enseña en amarillo los que faltan, para escribirlos ahí mismo. Desaparece la casilla «Obligatorio»: lo pedido al crear se puede dejar vacío. A la pantalla de prueba: «Me parece bien».
- (3-dic-2026, tema 822) **Para no repetir campos:** los grupos pasan a De este tipo, Persona, Tutores, Asunto, Documento, Fechas, Centro, Firmantes y Del trámite (por materias, que se crean solo en Ajustes); cada campo lleva «Qué es» (obligatorio al crearlo, y el buscador busca en él); antes de crear, la app enseña «¿Es alguno de estos?» y no admite un nombre de una sola palabra genérica. Francisco: «¿Hay algún sistema para que podamos localizar y comprender los que ya existen, evitando así posibles duplicados para lo mismo?»; a la propuesta: «Sí»; a las instrucciones (filas 838 a 840): «Están bien».
- (3-dic-2026, fila 842) **La app se abre solo en `https://gestor-asuntos-ies.github.io`.** Francisco, a «¿Alguien abre todavía `asuntos.fmargon.com`, tú o Diego?»: «No, ya solo usamos la dirección de GitHub». La dirección antigua solo dice que la app se ha mudado, con el enlace; ya no se publica en ella. La copia sin internet se queda como plan B.

## Llamadas sin asunto (tema 644, 3-dic-2026)

- (3-dic-2026, tema 644) **Una llamada se puede apuntar desde Inicio sin asunto**, con el botón del teléfono junto al tablón; «¿De qué asunto es?» se puede dejar vacío. Sin asunto queda «por clasificar», con su trozo en «Ha llegado», y desde ahí se lleva a un asunto o se deja suelta; las sueltas quedan en «Llamadas sueltas», con buscador, y se pueden llevar a un asunto después. Solo Administración. Ninguna se borra. Francisco (idea 640): «apuntar una llamada sin asunto, con un botón en Inicio […], eligiendo después el asunto o dejándola suelta»; a la propuesta: «Me encaja»; sin pantalla de prueba: «1»; a la instrucción (fila 843): «Está bien».

## Abrir rápido y refrescar (tema 848, 4-dic-2026)

- (4-dic-2026, tema 848) **La app publicada va junta en un fichero de código y uno de estilos**, para que abrirla no tarde minutos (medido ese día: más de dos minutos con una versión recién publicada; «Entrar» en sí, medio segundo). Mientras abre dice «Abriendo el Gestor…» o, con versión nueva, «Hay una versión nueva: poniéndola…», con «Entrar» apagado hasta que esté lista. Francisco (aviso del 2-dic-2026): «Analizar porqué tarda tanto la aplicación en cargar cuando se quiere entrar en ella»; a la propuesta: «Me parece bien»; a la instrucción (fila 856): «Está bien».
- (4-dic-2026, tema 848) **Botón «Refrescar» al final del menú de la izquierda:** vuelve a leer los datos y repinta la pantalla en la que se está, sin volver a la pantalla de entrar ni perder lo escrito; no pone la versión nueva (para eso sigue la marca de siempre). Francisco (aviso del 2-dic-2026): «Tener un botón de actualizar que refresque pantallas y datos, pero que no nos saque fuera de la aplicación»; a la instrucción (fila 857): «Está bien».

## Guía propuesta por Claude (tema 849, 4-dic-2026)

- (4-dic-2026, tema 849) **Francisco no cuenta el trámite:** pide «la guía de <tipo>» y Claude la prepara con lo que ya hay (guía vieja, plantillas, recorridos, normativa, guías parecidas); solo pregunta lo que no puede saber, una cosa cada vez y con un caso.
- (4-dic-2026, tema 849) **La propuesta se lee en la app, no en el chat:** sale en la tarjeta del tipo y en el editor de la guía, se ve como una guía y se pone o se descarta con un botón; lo pequeño se retoca después en el editor y lo grande se le pide a Claude, que deja una propuesta nueva en lugar de la anterior (Francisco: «Me parece bien»). Al ponerla, el tipo con hitos pasa a lista de tareas y los asuntos abiertos no cambian (fila 858: «Está bien»).

## Arreglar los campos que ya hay (tema 850, 4-dic-2026)

- (4-dic-2026, tema 850) **Un campo creado por el centro se cambia sin borrarlo**, en Ajustes › El centro › Campos: nombre, «Qué es», grupo, materia, clase y opciones (o cómo se calcula). Al cambiar el nombre, la app lo cambia sola en todas las plantillas, textos condicionales y «Solo si» que lo usan; los valores de los asuntos se conservan y los documentos ya hechos no se tocan. Una opción de lista elegida en algún asunto no se quita; un valor que no encaja en la clase nueva se queda como está, en amarillo. Francisco (aviso del 2-dic-2026): «Propongo poder editar los campos creados, ahora tenemos que eliminar uno y crear uno nuevo completamente»; a la propuesta: «Me encaja»; sin pantalla de prueba: «1»; a la instrucción (fila 859): «Está bien».
- (4-dic-2026, tema 850) **Los repetidos se unen con «Unir con otro campo…»**: plantillas, valores y tipos pasan al que se queda; si un asunto tenía los dos, se queda el valor del que sigue y el otro queda en su registro. Con clases distintas manda la del que se queda; en listas, se suman las opciones que faltan. Los campos que trae la app no se cambian ni se unen: solo su «Qué es», grupo y materia.
- (4-dic-2026, tema 850) **Los campos que ya hay se ponen en orden con una lista que prepara Claude y aprueba Francisco**, aplicada con un botón de un solo uso en Herramientas que enseña antes lo que cambia (fila 860). A la instrucción: «Está bien».

## Lo importante del asunto (tema 854, 4-dic-2026)

- (4-dic-2026, tema 854) **Lo excepcional de un asunto se fija arriba:** cualquier nota del diario del asunto se puede «Fijar arriba» y sale en una franja amarilla «Importante» bajo la cabecera, siempre a la vista, en los dos moldes; «Quitar de arriba» la saca de la franja pero la deja en el diario. No hay un sitio nuevo para escribir notas. Origen: aviso de Francisco del 2-dic-2026 («Crear un tablón para el asunto concreto para anotar cosas excepcionales»); a la propuesta: «Está bien»; sin pantalla de prueba; a la instrucción (fila 867): «Está bien».
- (4-dic-2026, tema 854) **La franja sale también arriba en la ventana de enviar** un correo o un mensaje de Séneca desde el asunto, para que lo excepcional (por ejemplo, otro correo pedido por el solicitante) se vea al enviar. Añadido no pedido, propuesto por Claude: «En este».

## Alta de solicitante más segura (tema 851, 4-dic-2026)

- (4-dic-2026, tema 851) **Al dar de alta o cambiar un solicitante, la app comprueba los datos:** no deja guardar un DNI o NIE con la letra mal (otro documento, como un pasaporte, solo avisa), ni un Nº de identificación escolar o un DNI que ya son de otro alumno o solicitante, y ofrece «Es esa persona: elegirla». La fecha de nacimiento va con calendario y avisa, sin impedir, del curso que le toca por edad. Francisco (aviso del 2-dic-2026, idea 827): «Comprobación de DNI correcto», «Comprobación de que el Número de identificación escolar no pertenece a un alumno de la base de datos»; el DNI repetido, añadido no pedido: «1».
- (4-dic-2026, tema 851) **«Curso solicitado» se elige de una lista** con los cursos como los escribe Séneca; **«Curso de alta» deja de verse** (es el año del alta y lo pone la app). Francisco: «que sea un desplegable que nos permita elegir el curso exacto para evitar diferencias tipográficas».
- (4-dic-2026, tema 851) **«Plaza para el curso» distingue el procedimiento:** el curso actual (extraordinario) o el siguiente (ordinario); de marzo a agosto hay que elegirlo, porque los dos conviven. Francisco: «¿Como diferenciamos el alumno que pide la plaza a partir de marzo que lo hace para el curso actual (anexo IX procedimiento extraordinario) del que lo pide también en marzo para el curso siguiente (procedimiento ordinario)?»; a la propuesta y a la instrucción (fila 868): «1».

## Por liquidar en los asuntos de lista de tareas (fila 708, 4-dic-2026)

- (4-dic-2026, fila 708) **Un asunto de lista de tareas de un tipo que se liquida pasa solo a «Por liquidar» al marcar su última tarea**, con «Deshacer», igual que al marcar el último hito; y **un asunto en «Por liquidar» lo dice en su estado** («Por liquidar»), le queden o no tareas o hitos sin hacer. Francisco, a la propuesta: «Sí».

## Borrar un documento que está en una tarea (fila 832, 4-dic-2026)

- (4-dic-2026, fila 832) **Al borrar a mano un documento del asunto que está colgado de una tarea, se avisa antes y la tarea se queda sin documento** (o con su gemelo, Word o PDF, si queda); la tarea no cambia de hecha a no hecha y recuperarlo de la papelera no lo vuelve a colgar. Francisco, en su aviso: «al intentar eliminarlo, nos avise de que también está asociado a una tarea y, si se elimina del asunto, que desaparezca la referencia en la tarea»; a la propuesta: «Sí».

## Sustituido el 11-dic-2026 (tema 921, la guía desde el asunto)

- (guias.md) **Trabajar y diseñar, separados:** en un asunto sin hitos no hay casilla de llevar los cambios a la guía; «Cambiar la guía…» va en el menú «⋯» de la cabecera (17-nov-2026, tema 692).
- (guias.md) Hay **un solo editor de la guía** en toda la app: «Abrir en la guía» desde un asunto lleva a él, con la tarea abierta (25-oct-2026, tema 448).
- (guias.md) En el editor, **«Ver la guía para»** tacha en gris las tareas que no saldrían en el caso elegido, y bajo el papel sale **su recorrido** (24-nov-2026, fila 737).
- (guias.md) **En el molde nuevo, «Solo si»** se escribe solo en la guía, nunca desde el asunto. Mira un dato de lista del asunto o la clase del tercero (la clase de tercero no da otra guía). Con el dato vacío salen en amarillo las tareas que dependen de él y el dato se rellena pulsando «Falta: …» ahí mismo. Las tareas que no salen no cuentan. Una tarea suelta que sobra en un asunto se borra en ese asunto (17-nov-2026, fila 701).
- (guias.md) **Lo que se cambia en un asunto de lista de tareas se queda en ese asunto**, y la app lo apunta (tarea añadida, frase cambiada, tarea de la guía borrada, dato añadido, plantilla usada con «Otra plantilla…») con el asunto, quién y el día. Se repasa en el editor de la guía de su tipo, «Cambios hechos en los asuntos», con «Pasar a la guía» o «Dejarlo en su asunto»; Ajustes dice «N cambios por repasar»; nada en Inicio. En estos asuntos desaparecen «¿Dónde se guarda?» al añadir un dato y «Pasar al tipo». Los asuntos con hitos siguen con su casilla (30-nov-2026, tema 694, fila 824).
- (guias.md) **Francisco no cuenta el trámite:** pide «la guía de <tipo>» y Claude la prepara con lo que ya hay (guía vieja, plantillas, recorridos, normativa, guías parecidas); solo pregunta lo que no puede saber, una cosa cada vez y con un caso (4-dic-2026, tema 849).
- (guias.md) **La propuesta se lee en la app, no en el chat:** sale en la tarjeta del tipo y en el editor de la guía, se ve como una guía y se pone o se descarta con un botón; lo pequeño se retoca en el editor y lo grande se le pide a Claude, que deja una propuesta nueva en lugar de la anterior. Al ponerla, el tipo con hitos pasa a lista de tareas y los asuntos abiertos no cambian (4-dic-2026, tema 849, fila 858).
- (guias.md) **Antes de poner una guía de Claude se ve todo lo que hará:** cada tarea enseña sus pasos (generar con qué plantilla y quién firma, poner a la firma, registrar, enviar a quién, por qué vía y con qué correo), cada uno marcado «Ya está», «Lo pone esta propuesta», «Cambia» o «Falta»; con algo que falta no se puede poner. Debajo, «Todo lo que cambia»: lo que no está en esa lista no se hace. La propuesta puede traer plantillas (dar de alta las de la biblioteca, cambiar lo que adjunta un correo) (7-dic-2026, tema 889, fila 899).
- (guias.md) **Claude revisa su propuesta en la demostración antes de avisar:** a Francisco solo le llega lo que Claude ya ha visto en pantalla (7-dic-2026, tema 889, fila 900).
- (tareas-del-asunto.md) **Qué es una tarea:** una frase, un estado (por hacer, esperando, hecha) y, solo si trata de uno, un papel. Sin papel se marca a mano. Desaparecen de la tarea las diecisiete acciones, «Dónde se hace», «A quién» y «Qué documento». «+ Añadir tarea» es una línea: una frase y, como mucho, un papel (17-nov-2026, tema 692).
- (documentos.md) **El papel lleva su recorrido**, escrito una vez en el tipo de documento (Ajustes › El centro › Tipos de documento › ⋮ › «Recorrido»): lo hacemos, nos llega o nos llega y lo devolvemos resuelto; quién firma, si se registra, y a quién y por dónde se envía (17-nov-2026, tema 692; 29-nov-2026, tema 794).
- (documentos.md) **Generar un documento y enviar un correo o un mensaje de Séneca no exigen tarea:** hay dos botones siempre a la vista en la cabecera del asunto, y usarlos no marca nada solo. Las tareas siguen, pero no son la puerta obligada (paso atrás a propósito sobre el tema 650) (17-nov-2026, fila 695).
- (documentos.md, sustituida el 14-dic-2026) **El robot de Séneca rellena el asiento, pero «Guardar» lo pulsa siempre una persona;** el PDF se adjunta después, porque Séneca no deja adjuntar antes de guardar. La clase de Séneca se elige en el recorrido de cada tipo de documento; destino, destinatario y modo de envío salen del tercero y de la vía; lo dudoso se deja vacío. Con el robot en ese Chrome, todos los «Registrar» (tarea de papel, tarea de una guía antigua y documento) mandan el asiento al robot; el libro sale del sentido de la tarea o del recorrido del tipo, y si no se sabe se pregunta «¿Entrada o salida?». Sin la extensión, la tarea de papel copia la ruta y los demás abren el cuadro de siempre (7-dic-2026, tema 890, fila 903; 10-dic-2026, fila 910).
- (tareas-del-asunto.md, sustituida el 15-dic-2026) **Avisar por correo es una acción sin documento:** la guía dice con qué plantilla de correo (sin documento adjunto, o «Se elige en cada asunto»); la tarea se marca al salir el correo, venga de donde venga. Todo correo guarda con qué plantilla salió; un correo marca solo la primera tarea sin hacer de su plantilla, y una tarea con «Se elige en cada asunto», solo con el correo de su propio botón. El mensaje de Séneca no es vía de esta acción (idea 967) (14-dic-2026, tema 946).
- (tareas-del-asunto.md, sustituida el 15-dic-2026) **En un asunto de grupo, las tareas cuentan persona a persona** las acciones generar, registrar, enviar, avisar, entregar, recoger, cobrar y abrir otro asunto («N de M»; el botón trabaja con las que faltan; «No le toca» saca a una persona de la cuenta de esa tarea y se deshace). Las demás, también poner a la firma, se hacen una vez para el grupo. Las personas sin dirección siguen pendientes hasta escribir su correo o «No le toca». Una sola espera por tarea para el grupo (14-dic-2026, tema 946).
- (inicio-tablon-etiquetas.md, sustituida el 16-dic-2026) **Alumnado antiguo en Etiquetas:** con la casilla «Incluir antiguos» marcada, entra en el buscador, la lista pegada y el filtro todo el alumnado del listado de Séneca que no está matriculado este curso, sea cual sea el estado de sus matrículas (también si se trasladó o se le anuló la matrícula; los aspirantes dados de alta a mano no cuentan). Su «última matrícula» es la más reciente del listado, sea cual sea su estado: de ella salen la unidad, el nivel, la enseñanza y el curso, y la nota gris añade «(trasladada)» o «(anulada)» cuando toca; la etiqueta no lleva el estado. El criterio «Curso de su última matrícula» solo sale con la casilla marcada. Su dirección y sus tutores son los de esa matrícula y pueden estar desfasados. Francisco: «Sí, lo necesito» y opción 1 (14-dic-2026, fila 950, parte del tema 918); trasladadas y anuladas, opción 1 (15-dic-2026, fila 974).
- (16-dic-2026, fila 995) **«Plaza para el curso» deja de nombrar el procedimiento:** los botones pasan a «este curso» y «curso siguiente». Francisco: «Una cosa es qué año académico corresponde y otra el procedimiento de admisión».
- (tramites.md, sustituida el 21-dic-2026, tema 1030) **Cada alumno expulsado al aula de convivencia tiene su propio asunto** (no un asunto de grupo), creados todos de una vez pegando el aviso de la intranet. Los alumnos y las fechas salen del aviso de la intranet, no del correo que avisa (20-nov-2026, tema 581).
