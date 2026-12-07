# 899 — Revisar la guía de Claude paso a paso

**Título llano:** Ver cada tarea de la guía de Claude paso a paso, con sus plantillas y correos, antes de ponerla
**Para qué:** que quien pone una guía preparada por Claude vea de antemano todo lo que hará la app con cada tarea (qué plantilla genera, quién firma, si se registra, a quién se envía y con qué correo) y la lista completa de lo que cambiará, y que la propuesta pueda traer también plantillas.
**Partes (tema 889):** 1) esta · 2) Ver las guías de Claude en la demostración (fila 900) · 3) Encargos de Claude con un clic (fila 901)

## Lo que escribió Francisco
- Fila 887 (7-dic-2026, al poner la guía de EXPULSIÓN DEL CENTRO): «esta manera de comprobar la propuesta de la guía es deficitaria»: no le enseña qué acciones se van a realizar ni cómo están configuradas, ni los documentos y sus plantillas. Quiere un proceso más exhaustivo, en el que el validador vea a priori todos y cada uno de los aspectos involucrados.
- Fila 882: que una propuesta de guía de Claude lleve también plantillas: dar de alta las de la biblioteca y cambiar a qué tipo de documento adjunta un correo del tipo.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)
- La ventana «Guía propuesta por Claude» (fila 858) se queda como está (lista a la izquierda, tarea elegida a la derecha, «Ver la guía para», «Ponerla» y «Descartarla»), y se le añade lo de abajo.
- **A la derecha, cada tarea con papel enseña sus pasos, uno debajo de otro, en el orden en que pasarán** (los del recorrido de su tipo de documento, el que valdrá al ponerla):
  - **Generar:** con qué plantilla de Word del tipo de asunto (su nombre y quién la firma, según la plantilla) y un botón «Ver el texto» que abre esa plantilla para leerla (el editor de plantillas de siempre, sin poder cambiarla). Si hay varias, salen todas («Al generar elegirás entre…»).
  - **Poner a la firma:** de quién (lo que dice la plantilla o, si no, el recorrido).
  - **Registrar:** de entrada o de salida.
  - **Enviar:** a quién y por qué vía (el recorrido); si es por correo, con qué plantilla de correo del tipo (las que adjuntan ese tipo de documento): su nombre, a quién va (Para, Copia, Copia oculta, con los nombres de siempre: «Tutores legales», «Tutor/a del grupo»…), el asunto del correo y «Así le llega» (el texto como lo verá quien lo reciba, con el botón que ya existe en el editor de plantillas de correo).
  - Un papel que nos llega enseña «Llega» y, si se registra, «Registrar de entrada».
- **Cada paso lleva una marca:** «Ya está en el centro», «Lo pone esta propuesta», «Cambia» (con lo de antes y lo de después) o, en rojo, «Falta» (por ejemplo, «Falta: ninguna plantilla de correo de este tipo adjunta NOTIFICACIÓN SANCIÓN»; «Falta: ninguna plantilla de Word de este tipo genera ese documento»). Con algún «Falta», «Ponerla» no deja, igual que hoy con un dato que falta, y el aviso dice «Esta propuesta tiene un fallo: díselo a Claude.».
- Debajo de la lista de tareas, donde hoy está la lista de lo que añade, sale **«Todo lo que cambia»**: una línea por cada cosa que hará «Ponerla», y nada más se hace: datos nuevos y valores añadidos, tipos de documento nuevos con su recorrido, plantillas que se dan de alta, plantillas de correo que pasan a adjuntar otro tipo de documento (de → a), plantillas de Word que cambian de tipo de documento, que los asuntos nuevos serán lista de tareas y la guía a la que sustituye. Pulsar una línea que tiene que ver con tareas marca en la lista las tareas que la usan.
- **La propuesta puede traer plantillas** (fila 882): dar de alta las de la biblioteca de un índice y cambiar a qué tipo de documento adjunta una plantilla de correo del tipo. Salen en «Todo lo que cambia» y en los pasos de las tareas como «Lo pone esta propuesta» o «Cambia».
- Desaparece: nada.

## Pantalla de prueba
- Sin pantalla: la ventana ya existe; lo nuevo va dentro con las piezas del editor de la guía. Lo aprobado son las líneas de arriba.

## Qué NO se hace en esta tarea
- Leer las propuestas reales en la demostración: fila 900.
- Encargos de Claude sin guía (unir tipos, desactivar…), y «Preparado por Claude» en Ajustes: fila 901.
- Cambiar nada desde esta ventana: sigue siendo solo para leer.

## Notas técnicas de Claude
- Ficheros: `js/guia-propuesta-vista.js` (185 líneas; los pasos van a un fichero nuevo, por ejemplo `js/guia-propuesta-pasos.js`, y «Todo lo que cambia» a `js/guia-propuesta-cambios.js`; tope de 400 líneas), `js/guia-propuesta.js` (`aniade` pasa a devolver la lista completa de cambios; `aPaquete` pasa también `plantillas`), CSS en `css/guia-sin-hitos.css` o uno propio. Ficheros nuevos, en su `js/cargar-piezas-N.js`.
- Forma nueva en la propuesta (`datos-biblioteca/guias-propuestas.json`), opcional: `"plantillas": { "indice": "<índice de la biblioteca>", "tipoDocumento": [{ nombre, de, a }], "adjuntar": [{ nombre, de, a }] }`. `indice` y `tipoDocumento` ya los entiende `PaqueteDeTipo`. **`adjuntar` es nuevo** en el paquete: cambia el campo `adjuntar` de una plantilla de correo del tipo, solo si hoy es `de` (si es `a`, nada; si es otro, lo cambió alguien: se salta y se dice en `saltado`), igual que `tipoDocumento` en `PaqueteDeTipoCalculo`. Apuntarlo en `docs/contexto/PAQUETES-DE-TIPO.md`.
- Las plantillas del centro: `Plantillas.cargar(App.E.gestor)` y, para ofrecer, `Plantillas.deTipo` / `Plantillas.documentosDeTipo` (regla de `CONTEXTO-CORTO.md` 6). Las de Word del paso «Generar»: las del tipo con `tipoDocumento` igual al papel (como `PlantillasDocumento.plantillasDelAsunto` en `js/tarea-papel-pintar.js`). Las de correo del paso «Enviar»: las del tipo con `adjuntar` igual al papel (como `plantillasDe` en `js/papel-enviado.js`). Las que la propuesta da de alta (`indice`) se leen de la biblioteca (`plantillas/*.md`, la misma lectura que usa `PlantillasCentro`), sin escribir nada. Los cambios `adjuntar`/`tipoDocumento` se aplican en memoria para pintar los pasos.
- Firma: `TareaPapel.firmasDePlantilla` y `firmante`/`vistoBueno` de la plantilla; si no dice nada, el recorrido (`RecorridoTipo.limpiar`, con el de la propuesta si el tipo aún no tiene).
- «Ver el texto» y «Así le llega»: reutilizar las vistas que ya existen (un solo cuadro a la vez: `U.preguntar`; la ventana de la propuesta se vuelve a abrir al cerrar la de la plantilla, en la misma tarea).
- Un «Falta» cuenta como `datosQueFaltan` para «Ponerla» (`GuiaPropuesta.poner` también lo comprueba).
- Demostración: añadir a `guias-propuestas-demo.json` y a `js/demo/datos-guia-propuesta.js` lo necesario para ver cada caso: una tarea con plantilla de Word con firmante, una que envía por correo con plantilla que ya adjunta, una con `adjuntar` que cambia, una con plantillas de un índice de la biblioteca y una con «Falta». Casos en `docs/CASOS-DE-PRUEBA.md`. Prueba en `pruebas/guia-propuesta.mjs` (o una nueva) para `adjuntar` y la lista de cambios.
- `js/novedades.js`: una línea.

## Cómo lo comprueba el segundo revisor
- En la demostración, abrir la guía propuesta desde la tarjeta del tipo: la ventana es la de siempre, con la lista a la izquierda.
- Elegir una tarea con papel que se genera, se firma, se registra y se envía: a la derecha salen los cuatro pasos en ese orden, cada uno con su marca.
- «Generar» dice el nombre de la plantilla y quién la firma; «Ver el texto» la abre para leer, sin poder cambiarla, y al cerrarla se vuelve a la propuesta en la misma tarea.
- «Enviar» dice a quién y por qué vía, la plantilla de correo, Para/Copia/Copia oculta, el asunto y «Así le llega».
- Una tarea cuyo correo cambia de adjunto sale con «Cambia» (de → a); una plantilla de la biblioteca, con «Lo pone esta propuesta».
- Una tarea con «Falta» sale en rojo; «Ponerla» no deja y avisa «Esta propuesta tiene un fallo: díselo a Claude.».
- «Todo lo que cambia» tiene una línea por cada cambio; pulsar una línea de un tipo de documento marca las tareas que lo usan.
- Poner una propuesta sin fallos: después, las plantillas dadas de alta están en el tipo y el correo adjunta el tipo de documento nuevo; nada más ha cambiado.

## Qué mirar al terminar
- Lo mira Claude en la demostración. Francisco, solo al poner la próxima guía real: que cada tarea enseña sus pasos con la plantilla y el correo que él conoce.

## Revisión y respuestas durante el trabajo
- (7-dic-2026) Revisor local, APROBADA a la primera: los 8 puntos y las tres fijas BIEN. No visto: que el correo «Recordatorio de la reunión» adjunte «NOTA AULA CONVIVENCIA» tras ponerla (la pantalla no lo enseña; lo cubre la prueba); no probó las propuestas de AUSENCIA JUSTIFICADA ni CERTIFICADO DE CONVIVENCIA más allá de abrirlas. De más: «Ver el texto» enseña la plantilla en bruto (con {{MEMBRETE}} y campos); la línea «Copia oculta» no sale si está vacía.
