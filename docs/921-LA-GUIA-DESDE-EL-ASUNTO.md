# 921 — La guía se escribe desde el asunto, con ayudas (documento del tema)

**Título llano:** Montar la guía de un tipo desde los casos reales, tarea a tarea
**Para qué:** que ante un caso real se pueda escribir una lista de comprobación en texto y, poco a poco, dar a cada tarea una ayuda de la aplicación, sin depender de ninguna IA y sin un modelo que haya que estudiar.
**Partes:** 1) El interruptor «Guía» en el asunto (fila 922) · 2) La tarea con su ayuda (fila 923) · 3) «Cuándo se hace» desde el asunto, con buscador de datos (fila 924) · 4) El mapa de la guía (fila 925) · 5) Retirar la guía propuesta por Claude (fila 926)

Este documento lo leen las cinco filas antes de su instrucción. Lo que cada una programa está solo en su instrucción.

## Lo que escribió Francisco (11-dic-2026)
- De la idea: «una forma profesional de crear las guías de los tipos de asunto, en la que yo entienda cada detalle y lo configure». «Recibo una guía cerrada, con palabras de la app, y no veo qué opciones había ni puedo decidir cada parte.»
- «Quiero que el asistente en la creación y/o edición de guías no dependa de conectar con una IA. Tiene que ser un asistente de la propia app, que muestre todas las posibilidades lógicas en cada uno de los ítems.» «No es necesario montar casos de prueba, porque en el mejor sitio que voy a probar los procesos es con los casos reales del día a día.» «Lo que necesito es que cuando yo me enfrente a un caso real tenga una herramienta lo suficientemente completa y flexible para ir, si no completa sí parcialmente, montando y mejorando la guía de ese tipo de asunto.»
- Su caso: una madre pide por teléfono el certificado de matrícula de su hijo. Apunta la llamada sin asunto y crea el asunto desde ella. «La guía está en blanco y decido escribir las siguientes tareas: a) Solicitud. b) Emisión del certificado. c) Firma del certificado. d) Registro de salida del documento. e) Envío del documento.» «Las tareas, que son solo texto, me valdrían ahora mismo como check list, que podría ir marcando, para no olvidarme.» «Lo que necesitaría es, en ese momento que trato el asunto si no es urgente, o en un momento de reflexión posterior, poder ir añadiendo las distintas opciones que ya tenemos programadas (generación de documentos a través de plantillas, añadir documentos, registrar, enviar, etc.) y otras futuras que programaríamos si lo vemos necesario, de una manera sencilla.»
- «No podemos diseñar un modelo de guía basándonos en las herramientas de ahora.» «No quiero tener un modelo complejo que para ponerlo en práctica tenga que hacer un gran esfuerzo de comprensión del mismo, sino uno que poco a poco convierta el proceso administrativo en algo fluido y natural.»
- «Una cosa esencial es la opción de tener unas tareas u otras dependiendo del campo Cuándo se usa.»
- Del mapa: «para configurar es más sencillo, para visualizar no. […] que a medida que se vayan configurando las tareas se vaya viendo su mapa».
- Del dato de «Solo si»: «pueden ser cientos los tipos de datos que terminemos teniendo. Si me muestras un desplegable con todos, será realmente difícil acertar».
- De las ayudas: «si las ayudas tienen elementos que sean configurables, sería mejor hacerlo de modo que se puedan configurar en el proceso de creación de cada guía, así nos ahorraríamos mucha programación en el futuro». «Ahora no es el momento de afinar más. Eso lo darán los casos reales.»

## Lo acordado (decisiones de Francisco, todas del 11-dic-2026)
- Firma, registro y envío se deciden en la tarea de la guía; lo del tipo de documento es solo el punto de partida.
- Al guardar la guía entrando desde un asunto, ese asunto se pone al día con ella en sus tareas sin hacer. Los demás asuntos abiertos no cambian.
  - Desde el 18-dic-2026 (fila 1018) hay un botón que los pone al día a petición; ver `docs/1018-LLEVAR-LA-GUIA-A-LOS-ASUNTOS-ABIERTOS.md`.
- Una tarea es una frase y, si se quiere, **una ayuda**: una de las cosas que la aplicación sabe hacer. Sin ayuda se marca a mano. Con ayuda ofrece su botón y se marca sola.
- La guía se escribe **en el propio asunto**, con el interruptor «Guía»: apagado, lo que se añade es de ese asunto; encendido, se ve la guía entera y todo lo que se escribe es guía. Un tipo sin guía abre sus asuntos con el interruptor encendido.
- «Cuándo se hace» va en cada tarea; la tarea escrita entre dos con la misma condición la hereda; la escrita al final nace en «Siempre». El rótulo sigue solo nombrando.
- El dato de «Solo si» se busca escribiendo, nunca en un desplegable con todos.
- Con «Guía» encendido, a la derecha se dibuja el mapa de la guía, que cambia al escribir.
- Las guías las monta Francisco; Claude deja de prepararlas. Sin «probar la guía» con casos inventados.
- **Todo lo configurable de una ayuda se contesta en la guía.** En el programa no queda fijo nada del centro (cargos, plantillas, tipos de documento, vías, datos, textos). Las preguntas de una ayuda son pocas y de respuesta cerrada; si una ayuda necesitara fórmulas o condiciones dentro de sus preguntas, se dice que no.
- **Criterio:** lo que varía igual en todos los trámites va dentro de una ayuda; lo que varía solo en ese trámite va en la guía, con «Solo si».
- La ayuda «Verificar la identidad de quien lo pide» va aparte (fila 927).

## Reglas que esto sustituye (lo vigente está en `docs/reglas-negocio/`)
«La tarea con papel es el papel entero» y «desaparecen las acciones de la tarea» (17-nov-2026), para las tareas nuevas; «Solo si se escribe solo en la guía, nunca desde el asunto» (17-nov-2026); «Trabajar y diseñar, separados» (17-nov-2026); «Lo que se cambia en un asunto se queda en ese asunto» (30-nov-2026), que ahora vale solo con el interruptor apagado; «Un solo editor de la guía» (25-oct-2026); las reglas de la guía propuesta por Claude (4 y 7-dic-2026). Lo que ya existe sigue: las guías con papel y recorrido funcionan igual.

## Casos (del diseño; cada fila coge los suyos)
1. Certificado normal y con horario: siete tareas; «Emisión en Séneca» y «Firma de Dirección» solo si «Qué certificado pide: Normal»; «Emisión con plantilla» y «Firma de Secretaría con visto bueno de Dirección» solo si «Con horario»; «Solicitud», «Registro de salida» y «Envío» siempre. Un asunto «Normal» enseña cinco, numeradas del 1 al 5.
2. Este caso fue raro (se entregó en mano y lo normal es iPasen): la respuesta «Se elige en cada asunto» en «¿Por dónde?».
3. Dos documentos del mismo tipo en un asunto (dos citaciones, al padre y a la madre): la tarea pregunta cuál una vez y lo recuerda.
4. Diego tiene abierto otro asunto del mismo tipo mientras Francisco escribe la guía desde el suyo: el de Diego no cambia.
5. Diego genera el certificado con «Generar documento ▾» de la cabecera: la tarea que espera ese documento se marca.
6. Una ayuda con una pregunta sin contestar: la tarea lo dice con «Falta: …» y no ofrece su botón.
7. El dato de «Solo si» sin rellenar en el asunto: las tareas que dependen de él, en amarillo, como hoy.
8. Un trámite que depende de dos datos (COMPRA: «Pedido nuestro» y «La factura»): el mapa abre columnas por el primero y escribe la segunda condición dentro de la caja.

## De dónde sale (contraste con fuera, 11-dic-2026)
Trew@ y Model@ de la Junta de Andalucía (la tarea se coloca en su fase con orden, perfil, plazo y obligatoria; firmantes y plantilla en el tipo de documento; módulos reutilizables); Gestiona (el circuito de cada documento se decide al tramitarlo); Pega (etapas, procesos y pasos; pasos de persona y pasos automáticos); CMMN (tareas, tareas opcionales, hitos, condiciones de entrada); Process Street (lista de tareas primero; después responsable, instrucciones, datos, condiciones que enseñan u ocultan tareas). No se vieron las pantallas de Model@ ni de Gestiona, solo manuales.

## Lo visto en el código (11-dic-2026, para las notas técnicas)
- `js/tarea-papel.js`: los pasos de un papel se marcan solos mirando la ficha del documento (`firmas`, registro, `enviado`) y los que llegan por otro camino se unen en `sincronizar`. Las ayudas sobre un documento reutilizan esas pruebas.
- `js/solo-si.js`: mira campos de lista del tipo, `Clase del tercero` y `Enseñanza del alumno`. «Por qué vía» está en la ficha (`ficha.via`, `js/ficha-bloques.js`) y hoy no se ofrece.
- `js/campos-elegir.js`: la ventana «Campo variable», con buscador y nueve grupos, y «+ Crear «…»» por `js/campos-crear-pasos.js`.
- `js/guia-sin-hitos-mapa.js`: «Ver la guía para» y el recorrido bajo el papel del editor a toda pantalla.
- `js/asunto-sin-hitos.js` tiene 371 líneas: lo nuevo va en ficheros nuevos.
