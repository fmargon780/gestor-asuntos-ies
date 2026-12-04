# 871 — Pieza común: aplicar un paquete de cambios a un tipo de asunto

**Título llano:** Una sola forma de poner al día un tipo de asunto
**Para qué:** que las filas que añaden tareas, datos, tipos de documento y plantillas a un tipo (807, 808, 809, 844 y 858) usen una sola pieza, en vez de programar cada una la suya.
**Tarea pequeña:** no cambia nada de lo que se ve. Sin pantalla de prueba ni segundo revisor.

## Lo que escribió Francisco
4-dic-2026, en el proyecto del método: «Si tengo que hacer todas las comidas de la semana y veo en mis recetas que necesito arroz cocido en 4 de ellas, sumo las cantidades de las 4 y lo cuezo todo de una vez. Luego hago lo mismo con otros ingredientes y después uno cada cosa en su lugar. ¿Podemos hacer algo parecido con la programación?» Aprobó apuntar este ingrediente («Sí»). Repaso: `docs/notas-diseno/ingredientes-2026-12-04.md`.

## Lo que entendió Claude
- Una función que recibe un **paquete** (un JSON) y lo aplica a un tipo de asunto del centro.
- El paquete puede traer: tareas de la guía (añadir detrás de una tarea, cambiar su «Solo si» o su «Cómo se hace», quitar), datos nuevos o valores nuevos de una lista, tipos de documento con su recorrido, plantillas que pasan al tipo o se le añaden, y marcas del tipo («Sin hitos», categorías, quitar «desactivado»).
- Reglas, las mismas para todos: una sola vez por centro (marca de hecho en `_GESTOR`); todo por `ColaGuardado`; nada con `SoloConsulta.activo()`; fusiona y no pisa; las tareas se buscan por su texto y, si alguien las cambió, esa parte no se toca; si el paquete dice que necesita otro antes (una fila o una marca), no hace nada y lo vuelve a mirar al entrar; lo hecho y lo saltado, en el registro de la pasada.
- Hoy no cambia nada en la app: ninguna fila la usa todavía.

## Qué NO se hace en esta tarea
- Los paquetes de las filas 807, 808, 809 y 844, y el botón de la 858: los hace cada fila.

## Notas técnicas de Claude
- Partir de `js/molde-nuevo-aplicar.js` (fila 787), que ya aplica guías con la forma de `guias` de `docs/787-DATOS.json` (`texto`, `papel`, `soloSi`, `comoSeHace`, `esperaA`), y de las pasadas de `js/baja-matricula.js` y `js/aula-convivencia.js`. El botón de la 787 tiene que seguir igual: que use la pieza nueva o se quede como está, sin cambiar lo que hace.
- Paquetes en `datos-biblioteca/<nombre>.json`, leídos con `App.leerFicheroDeLaApp`. La forma la decide la sesión y la deja escrita en `docs/contexto/` con un ejemplo, para que las filas 807, 808, 809, 844 y 858 la usen.
- Funciones puras para calcular los cambios (guía, datos, tipos de documento) y una sola que escribe. Pruebas de cada caso: tarea añadida detrás de otra, tarea que no está (no se toca), tipo ya al día (nada), falta lo previo (espera), solo consulta (nada).
- Ficheros por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`. Sin línea en `js/novedades.js`: no cambia lo que se ve.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La sesión comprueba que las pruebas nuevas pasan y que el botón de la fila 787 hace lo mismo que antes.

## Qué mirar al terminar
- Nada en pantalla: lo mira Claude en el código.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
- Sin segundo revisor (tarea pequeña): la sesión comparó lo hecho con la instrucción. Coincide: una función que recibe un paquete y lo aplica (`PaqueteDeTipo.aplicar`, con el cálculo puro aparte); el paquete trae tareas de la guía (añadir detrás de otra, cambiar «Solo si» y «Cómo se hace», quitar), datos y valores nuevos de una lista, tipos de documento con su recorrido, plantillas y marcas («Sin hitos», activar); una sola vez por centro (`paquete-<id>.json`); todo por la cola de cada fichero (`App.enFila`, `ColaGuardado`, `GuiasDelCentro.cambiarPasos`); nada con solo consulta ni con guardado en marcha; fusiona y no pisa (las tareas se buscan por su texto y, si alguien las cambió, esa parte no se toca); si falta una marca previa, no hace nada y no pone marca (se vuelve a mirar); lo hecho y lo saltado, en el resultado. Ninguna fila la usa todavía y no cambia nada visible.
- El botón de la fila 787 se queda como estaba, sin tocar (`pruebas/molde-nuevo.mjs` en verde). La forma del paquete y un ejemplo: `docs/contexto/PAQUETES-DE-TIPO.md`. Pruebas nuevas: `pruebas/paquete-de-tipo.mjs` (tarea añadida detrás de otra, tarea que no está, tipo ya al día, falta lo previo, solo consulta, «lo cambió alguien», datos y valores, tipo de documento y recorrido, una sola vez).
- Matiz para las filas que la usen: «registro de la pasada» es el resultado `{ estado, hecho, saltado }` que devuelve `aplicar`; quien la llama (807, 808, 809, 844, 858) decide cuándo la lanza y qué enseña. La tarea se construye con `MoldeNuevoAplicar._tareaDe`, así que `esperaA` que no exista en «A quién esperamos» se omite sin aviso.
