# 960 — Los tipos nuevos nacen como lista de tareas

**Título llano:** Que los tipos de asunto nuevos nazcan como lista de tareas
**Para qué:** que todo tipo que se cree desde ahora use el molde nuevo sin tener que acordarse de marcar la casilla.
**Partes:** segunda parte del tema «Tanda de arreglos de diciembre» (918).

## Lo que escribió Francisco

Aviso de soporte (fila 914, 11-dic-2026 08:52, pantalla «Ficha de un asunto»):

> Qué los nuevos tipos de asunto que se creen tenga por defecto el nuevo molde (el que no lleva hitos si no una lista de tareas).

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)

- Un tipo de asunto nuevo nace con la casilla «Sin hitos: el asunto es una lista de tareas» marcada.
- Vale en todos los sitios desde los que una persona crea un tipo: Ajustes («Añadir» y «Buscar o crear»), «+ Crear tipo nuevo» de Nuevo asunto, el tipo en una línea al cambiar el tipo de un asunto y la ficha.
- La casilla se puede desmarcar como hoy: quien quiera un tipo con hitos lo sigue teniendo.
- Los tipos que ya existen no cambian.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Los tipos que la app crea sola para un trámite programado (`js/libros-ficha.js`, `js/actividades-tabla.js`) siguen como estén: si su guía necesita hitos, se les pasa `sinHitos: false` a propósito; si no, nacen también sin hitos. Lo que se decida, en la nota.

## Notas técnicas de Claude
- Todos pasan por `App.crearTipo` (`js/ajustes.js`): poner `sinHitos: true` en el tipo nuevo, salvo `datos.sinHitos === false`.
- Comprobar que el asunto creado con un tipo recién hecho sale como lista de tareas con panel (`js/asunto-sin-hitos.js`) y que la casilla de Ajustes del tipo sale marcada.
- Prueba: crear un tipo desde Ajustes y desde Nuevo asunto; los dos con `sinHitos`; un tipo existente sin la marca sigue sin ella.
- Línea en `js/novedades.js`. Al terminar, `docs/contexto/` del molde nuevo y la regla de `docs/reglas-negocio/guias.md` (la escribe Claude en el chat).

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Ajustes → crear un tipo: la casilla «Sin hitos» sale marcada.
- Nuevo asunto con ese tipo: el asunto es una lista de tareas.

## Revisión y respuestas durante el trabajo
