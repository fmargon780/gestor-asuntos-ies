# Reglas de negocio · Tareas del asunto

Cubre: el molde nuevo (lista de tareas), los hitos y tareas de los asuntos con hitos, las esperas,
«hecho» y «Por liquidar». Índice: `docs/REGLAS-NEGOCIO.md`. Lo sustituido: `HISTORIA.md`.

Conviven dos moldes: los asuntos con hitos y los de lista de tareas. Lo que solo tienen los asuntos
con hitos no se cambia de sitio: desaparecerá cuando lo largo pase al molde nuevo (26-nov-2026, tema 691).

## El molde nuevo (lista de tareas)

- «En las tareas se "hacen" cosas, en los hitos se informa de cosas.» El hito deja de ser una caja de tareas: pasa a ser un panel del asunto que informa de por dónde va, mirando las tareas. La explicación de cómo se hace va en la tarea (17-nov-2026, tema 692).
- **Un solo molde:** un asunto es una lista de tareas y un panel. Corto y largo son lo mismo, con o sin rótulos. Un tipo se marca «sin hitos» y solo cambian sus asuntos nuevos. **Un tipo nuevo nace «sin hitos»**; se puede desmarcar (17-nov-2026, tema 692; 14-dic-2026, tema 918).
- En lo largo las tareas se agrupan con rótulos descriptivos. El rótulo solo nombra: sin plazo, responsable ni marca de hecho. Si los lleva, vuelve a ser un hito: Claude tiene que decir que no (17-nov-2026, tema 692).
- Lo que es de una tarea cuelga de la tarea; lo general, del asunto. Lo que comparten varias tareas sin ser de todas es del asunto (17-nov-2026, tema 692).
- **El plazo es del asunto**, no de la tarea: una sola fecha límite (17-nov-2026, tema 692).
- **Qué es una tarea:** una frase, un estado (por hacer, esperando, hecha) y, si se quiere, **una acción**: lo que la aplicación hace o apunta para cumplirla. «Acción», no «ayuda»: la tarea es lo que hay que hacer, la acción lo que hace la aplicación; «ayuda» queda para «Cómo se hace» y los textos al pasar el ratón (12-dic-2026, tema 941). Las acciones van en dos bloques: **«Con un documento»** (recibir, generar con plantilla, añadir uno hecho fuera, poner a la firma, registrar, enviar, copiar a otra carpeta) y **«Sin documento»** (llamar, grabar o cambiar datos, rellenar datos del asunto, comprobar, entregar, recoger, publicar, cobrar, pagar, archivar), y las que se programen. Sin acción se marca a mano; con acción ofrece su botón y se marca sola cuando ocurre lo que espera, venga por donde venga; la casilla sigue para marcar y desmarcar a mano. Generar, firmar, registrar y enviar son tareas separadas. Las tareas con papel y recorrido ya hechas siguen igual; una tarea lleva acción o papel, no las dos. «+ Añadir tarea» es una línea (17-nov-2026, tema 692; 11-dic-2026, tema 921; 12-dic-2026, tema 941).
- **Cada pregunta de una acción enseña todas sus respuestas**, con una línea de lo que provoca cada una, y donde tiene sentido la respuesta «Se elige en cada asunto» (11-dic-2026, tema 921).
- **Una acción dice de qué documento trata por su tipo** («el CERTIFICADO de este asunto»); si hay dos, la app pregunta cuál una vez y lo recuerda. Las tareas seguidas del mismo documento se dibujan agrupadas (11-dic-2026, tema 921).
- **Una tarea a la que le falta algo para funcionar lo dice en su línea, «Falta: …»**, y no ofrece su botón; se puede marcar a mano (11-dic-2026, tema 921).
- **Esperar respuesta es una pregunta de la acción** (enviar, llamar), no una acción suelta (11-dic-2026, tema 921).
- **Si no hay acción para algo, se pide con «No encuentro la acción que necesito»**, que avisa por «Soporte»; una acción nueva es trabajo de programación (11-dic-2026, tema 921).
- **La lista de acciones se abre y se cierra con «+ Acción»**, con «Cerrar» en su cabecera; una acción elegida se cambia con «Cambiar de acción»: la nueva sustituye a la anterior y las respuestas de la anterior se borran (15-dic-2026, tema 983).
- **Las acciones sin documento apuntan lo que se hizo:** su botón abre una ventana pequeña sin ningún dato obligatorio (guardar en blanco deja la tarea hecha); lo apuntado sale en verde bajo la tarea, con fecha y quién, y en el Registro. Marcar la casilla a mano la deja hecha sin datos; desmarcarla quita lo apuntado (12-dic-2026, tema 941).
- **Cobrar y pagar son dos acciones:** en un trámite siempre se sabe de antemano si entra o sale dinero («¿Cobro o pago?» no aporta nada) (12-dic-2026, tema 941).
- **Lo que se cobra tiene precio en una lista del centro** («Precios de lo que se cobra», en Ajustes), no en cada guía: un concepto se cobra en varios trámites y su precio se cambia una sola vez. La lista es **histórica**: un precio nuevo se añade con la fecha desde la que vale, sin borrar el anterior, para ver cómo evoluciona; un precio ya usado por un cobro no se corrige ni se borra. Al cobrar se aplica el precio vigente en la fecha del cobro, **por unidades** (unidades × precio, el importe se puede cambiar), y el cobro guarda en su asunto concepto, unidades, precio e importe: cambiar la lista no toca lo cobrado. **Un cobro con concepto lleva uno de la lista:** el que no está se crea en el momento, desde la misma ventana, con su precio y la fecha desde la que vale; sin concepto también se puede guardar. Pagar no usa la lista: lo dice la factura (12-dic-2026, tema 941; 14-dic-2026, tema 918).
- **Rellenar datos del asunto** es una sola acción para preguntar y para rellenar: los datos con respuestas fijas salen como botones y lo contestado es el dato del asunto (el que usan los «Solo si»); se marca sola cuando todos tienen valor (12-dic-2026, tema 941).
- **Comprobar enseña los datos que se eligen en la guía** con su valor, para compararlos con el papel, con «Está bien» y «Falta algo»; solo se enseñan, no se corrigen ahí (12-dic-2026, tema 941).
- **Avisar es una acción sin documento:** la guía dice con qué plantilla de correo (sin documento adjunto, o «Se elige en cada asunto») y por dónde (por correo, por Séneca o se elige en cada asunto), que solo decide qué ventana abre el botón. Un aviso cuenta salga por la vía que salga: un correo enviado, o un mensaje de Séneca confirmado con «Ya lo he enviado en Séneca», marca solo la primera tarea de aviso sin hacer de su plantilla; una tarea con la plantilla «Se elige en cada asunto», solo con el aviso de su propio botón. Como la app no ve Séneca, el mensaje de Séneca se da por enviado con ese gesto, y copiar el texto no marca nada. El robot que escriba el mensaje es la idea 970 (14-dic-2026, tema 946; 15-dic-2026, tema 969).
- **Abrir otro asunto es una acción sin documento:** abre «Nuevo asunto» con el tipo que dice la guía y la misma persona; los datos con el mismo nombre en los dos tipos pasan escritos, en ámbar («Viene de…: revísalo») hasta confirmarlos. Los dos asuntos quedan unidos («Sigue en» / «Viene de»), por número, también archivados; con un asunto abierto igual, «Unir con ese» (14-dic-2026, tema 946).
- **«Dónde se hace» no es una acción:** cualquier tarea de la guía puede llevar una pantalla de Séneca (la ruta del menú, que recorre el robot) o una página de internet, con su botón junto a la frase. Abrir no marca la tarea (14-dic-2026, tema 946).
- **En un asunto de grupo, las tareas cuentan persona a persona** las acciones generar, registrar, enviar, avisar, entregar, recoger, cobrar y abrir otro asunto («N de M»; el botón trabaja con las que faltan; «No le toca» saca a una persona de la cuenta de esa tarea y se deshace). Las demás, también poner a la firma, se hacen una vez para el grupo. Las personas sin dirección siguen pendientes hasta escribir su correo o «No le toca». Una sola espera por tarea para el grupo. Por Séneca se avisa a varias a la vez: cuentan las que se dejan marcadas al confirmar, también las que no tienen correo. **Poner a la firma, una vez para el grupo, espera todos los documentos de su plantilla:** «llegados N de M», cuenta como llegado el que trae las firmas que pide y se hace al llegar todos; si aparece uno nuevo, vuelve a esperar (14-dic-2026, tema 946; 15-dic-2026, tema 969).
- **La espera no es una tarea aparte:** es el estado de la tarea nuestra que la provoca, con a quién se espera y qué día volver a mirarlo. Ese día el asunto vuelve solo a «En Administración», y en Inicio dice «Reclamar a X · espera desde el …» (17-nov-2026, tema 692).
- **Aviso de Inicio «N esperas por reclamar»:** uno solo, con su cuenta, donde hoy sale «N listos para enviar»; al pulsarlo, Inicio enseña solo esos asuntos. Sin ventana que salte ni sonido (17-nov-2026, tema 692).
- **El día de volver a mirar una firma lo propone la app:** un solo número para todo el centro, en Ajustes, que nace en 1, en días hábiles; en cada espera se puede cambiar el día. No hay plazo por tipo de documento ni por quién firma (17-nov-2026, tema 692).
- **Lo que solo se mira no es un papel:** una comprobación visual del DNI es una tarea sin papel, marcada a mano. Hay papel solo si algo se guarda en la carpeta (17-nov-2026, tema 692).
- **Hecho:** el molde nuevo marca solo lo que se hace con la app y con un gesto lo que no ve; el papel suelto se queda sin marca en los dos moldes. Cerrar el hito sigue siendo a mano hasta que se retiren los hitos. Volver a hacer obligatorio vincular (idea 682) se descarta (27-nov-2026, tema 693, fila 775).
- **Un documento se «vincula» a una tarea**, no se «cuelga». En un asunto de lista de tareas, un papel entra en su tarea desde los botones de la tarea; no hay «Vincular a una tarea» en la carpeta (26-nov-2026, tema 691).
- **Solo se limpia lo que se queda:** el asunto de lista de tareas y lo que comparten los dos moldes (26-nov-2026, tema 691).
- **Por liquidar:** un asunto de lista de tareas de un tipo que se liquida pasa solo a «Por liquidar» al marcar su última tarea, con «Deshacer», igual que al marcar el último hito; y un asunto en «Por liquidar» lo dice en su estado, le queden o no tareas o hitos sin hacer (4-dic-2026, fila 708).

## Documentos y tareas

- **Por ahora, un documento no necesita hito ni tarea:** se puede guardar y añadir sin ellos, también en un asunto sin hitos; «Hay que registrarlo» se guarda sin hito; la tarea «Registrar» se marca con cualquier documento del hito cuando ninguna tiene el suyo. Vale mientras Francisco depura el sistema nuevo (16-nov-2026, idea 680).
- Cada tarea de generar, firmar o registrar puede llevar **colgado su documento** (el documento es del asunto, no de la guía), y una tarea hecha muestra **la versión con la que quedó** el documento (5-nov-2026, tema 516).
- **Se avisa, no se impide:** al marcar el hito, cerrar el asunto o enviar, sale lo que falta por firmar o registrar y se puede seguir. Solo cuenta lo que hay que firmar o registrar (5-nov-2026, tema 516).
- **El hito no se cierra solo:** con todo hecho se resalta «Marcar como hecho» (5-nov-2026, tema 516).
- Una tarea de firmar puede pedir **varias firmas**, y se marca al llegar a ese número (5-nov-2026, tema 516).
- La casilla «Pendiente de registro» desaparece: lo que falta por registrar es una tarea «Registrar» con su documento. Al guardar un documento, «Hay que registrarlo» crea esa tarea (o usa la que ya lo espera); «Está registrado en Séneca» se queda, y el número escrito a mano marca la tarea (14-nov-2026, tema 667).
- Un documento de la bandeja o un adjunto entra en un asunto con hitos diciendo de qué hito y de qué tarea es. La app solo los propone cuando una tarea espera justo ese tipo de documento; si no, se eligen a mano. Que la app deduzca la tarea del contenido «sería mucho suponer» (14-nov-2026, fila 661).
- Si el asunto no tiene hitos, el hito se crea desde el mismo cuadro; «+ Añadir hito» está siempre en ese cuadro (14-nov-2026, fila 661).
- El documento entra en el asunto al pulsar «Guardar»; si se deja a medias, sigue en la bandeja. En un correo, el adjunto que no se guarda se queda en la bandeja con el correo (14-nov-2026, fila 661).
- El hilo de un correo no cuelga de ningún hito ni tarea: va al Registro del asunto (14-nov-2026, fila 661).

## Hitos y tareas en los asuntos con hitos

- Una tarea creada en el hito se configura **igual que en la guía** («Qué se hace») (5-nov-2026, tema 516).
- Crear ante una situación nueva todo lo necesario, de manera fluida, es «fundamental para el futuro de la app», sobre todo en la atención en ventanilla (14-nov-2026, tema 650).
- Primero el hito y después la tarea. La ventana de añadir hito va paso a paso, para enfocarse en la acción del momento (14-nov-2026, fila 660).
- Una sola marca dice si los cambios en hitos y tareas van también a la guía; añadir, cambiar, borrar, subir y bajar la obedecen (14-nov-2026, fila 660).
- La app avisa solo cuando lo nuevo es igual o parecido a algo que existe, también un hito que ya está en el asunto; a veces hace falta repetirlo y se deja (14-nov-2026, fila 660).
- Las tareas de un asunto se pueden **subir y bajar**, con la opción de guardar ese cambio en la guía; guardarlo en la guía no cambia los asuntos abiertos (6-nov-2026, idea 553).
- «Cambiar la tarea» va en el ⋮ de la tarea y deja cambiar también **«Qué se hace»**, en todas las guías que la usan; los asuntos abiertos siguen como estaban (6-nov-2026, ideas 538 y 553).
- **Añadir no es cambiar:** un hito nuevo en la guía llega también a los asuntos abiertos de ese tipo; cambiar una tarea o un hito no les llega (6-nov-2026, idea 538).
- **Lo creado «solo este asunto» no entra en la lista común** (6-nov-2026, idea 538, fila 539).
- Al pasar las guías (fila 532) se quita la caja «Nueva tarea…» del asunto: queda solo «+ Añadir tarea» (6-nov-2026, idea 538).
- **Los hitos se añaden desde la tira de hitos**, no desde las tareas; la ventana pregunta dónde situarlo, al final por defecto. «Hito ▾» ya no tiene «Crear» (6-nov-2026, idea 553).
- El hito queda solo con sus tareas, sin los recuadros Tareas, Campos, Documentos y Registro (13-nov-2026, tema 630).
- En los desplegables de hitos y tareas que son listas del centro (Responsable, «Esperamos a…», Tipo de documento, «Cuándo se hace» y Plantilla), **lo que falta se crea ahí mismo con «+ Nuevo…»** y queda en su lista para todos; la plantilla nueva también (11-nov-2026, tema 582).
- Al crear con «+ Nuevo…», **el aviso de parecidos solo mira la lista de ese desplegable**; buscar en todo lo que la app conoce queda como idea 616 (11-nov-2026, tema 582).
- **«Sus profesores» es un responsable fijo**, como «El tutor del alumnado» (11-nov-2026, tema 582).
- **«Copiar a otra carpeta» es una tarea, no un ajuste del tipo:** copia sola el registrado, con nombre de campos; sin permiso, avisa y pide permiso; nunca pisa un fichero, añade « (2)» (6-nov-2026, tema 550). Funciona también en los asuntos de lista de tareas: copia el papel de la tarea de justo encima cuando queda registrado (27-nov-2026, tema 694, fila 783).

## Las acciones de las tareas (asuntos con hitos)

- Las acciones «En Séneca», «Entregar o recoger en mano», «Publicar», «Cobrar o pagar» y «Comprobar» por ahora solo clasifican; que hagan algo propio queda como ideas 652 a 656. «Sin acción» se llama «Otra cosa» (14-nov-2026, fila 651).
- «Grabar o cambiar datos», «Entregar», «Recoger», «Comprobar», «Publicar», «Cobrar o pagar» y «Archivar» no tienen casilla: se marcan con su botón, que pide los datos de la acción, o con «No aplica». Todos los datos son opcionales, para que nadie se quede bloqueado por no tener un dato. Lo apuntado va a la tarea y al Registro; «Deshacer» en el ⋮ (15-nov-2026, tema 665).
- «Comprobar» tiene «Está bien» y «Falta algo»; con «Falta algo» la tarea sigue sin hacer, con la nota a la vista (15-nov-2026, tema 665).
- «Archivar» es para el papel (expediente del alumno o archivo del centro) y pide dónde queda: una zona de «Sitios» más un detalle libre; las zonas del archivo las pone el centro (14 y 15-nov-2026, fila 659 y tema 665).
- La tarea de llamar lleva «A quién», y las de registrar, poner a la firma y añadir documento, «Qué documento» (14-nov-2026, fila 659).
