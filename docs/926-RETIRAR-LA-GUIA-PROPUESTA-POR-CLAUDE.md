# 926 — Retirar la guía propuesta por Claude

**Título llano:** Quitar la ventana «Guía propuesta por Claude»
**Para qué:** que no quede en la aplicación una forma de crear guías que ya no se usa.
**Partes (tema 921):** 1) El interruptor «Guía» en el asunto (fila 922) · 2) La tarea con su ayuda (fila 923) · 3) «Cuándo se hace» desde el asunto, con buscador de datos (fila 924) · 4) El mapa de la guía (fila 925) · 5) Retirar la guía propuesta por Claude (fila 926)

## Lo que escribió Francisco
«Sinceramente no veo que este método de creación de guías me vaya a ser útil.» «Quiero que el asistente en la creación y/o edición de guías no dependa de conectar con una IA.»
(Todo lo que dijo, en `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`.)

## Lo que entendió Claude (acordado con Francisco el 11-dic-2026)
- Desaparece de la tarjeta del tipo y del editor de la guía el aviso de «Guía propuesta por Claude» y su ventana («Ponerla», «Descartarla», los pasos y «Todo lo que cambia» de una guía).
- La propuesta de CERT. MATRICULA que estaba sin poner deja de verse. Las guías de COMPRA y EXPULSIÓN DEL CENTRO, ya puestas, siguen como están.
- Ajustes › «Preparado por Claude» (los encargos de la fila 901) se queda.

## Pantalla de prueba
- Aprobada el 11-dic-2026: `docs/pantallas/921.html` · https://claude.ai/artifact/DbSrt4h6Po3iPMBUyjeBPc
- Esta fila no tiene parte en la pantalla de prueba.

## Casos
- Un tipo con propuesta sin poner (CERT. MATRICULA): su tarjeta ya no la anuncia.

## Qué NO se hace en esta tarea
- Quitar los encargos de Claude (fila 901) ni «Aplicar un paquete» (fila 871), que usan otras cosas.

## Notas técnicas de Claude
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md` entero y las zonas `docs/reglas-negocio/guias.md` y `tareas-del-asunto.md`.
- Lo nuevo se añade, no sustituye: un asunto con hitos, y un asunto de lista de tareas con el interruptor apagado, se ven y funcionan como hoy. Las tareas con papel y recorrido siguen igual.
- Cambios quirúrgicos; ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; una sola tanda de pruebas al final. Colores, letras y botones, los de la app: la pantalla de prueba solo dice qué hay y dónde va.
- Tarea pequeña. Ficheros `js/guia-propuesta*.js` y `datos-biblioteca/guias-propuestas.json` (y los de la demostración): dejar de cargarlos y de pintarlos; lo que compartan con `js/encargos-claude*.js` o con `PaqueteDeTipo` se queda. Quitar sus pruebas o adaptarlas.
- Demostración y `docs/CASOS-DE-PRUEBA.md`: añadir lo necesario para ver cada caso. Línea en `js/novedades.js`. Poner al día el hijo de `docs/contexto/` que toque.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La sesión comprueba que la tarjeta de un tipo y el editor de la guía no anuncian ninguna propuesta y que «Preparado por Claude» sigue.
- Un asunto con hitos, y uno de lista de tareas con «Guía» apagado, están como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Ajustes › Tipos de asunto › CERT. MATRICULA: no hay propuesta.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 12-dic-2026, la sesión (tarea pequeña, sin segundo revisor): coincide. Ajustes › Tipos de asunto: ninguna de las 56 tarjetas lleva «Guía propuesta por Claude»; «Preparado por Claude» sigue y lista solo los cinco encargos. No visto: la franja del editor de la guía (el código de la franja está quitado; el cuadro del editor no se pudo abrir en el guion de comprobación). La prueba `encargos.mjs` ahora comprueba que no sale ninguna «Guía propuesta para…». Los tipos y plantillas inventados de la demostración se quedan: los usan los encargos.
