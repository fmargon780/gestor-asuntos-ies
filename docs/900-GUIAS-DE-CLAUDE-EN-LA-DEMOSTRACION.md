# 900 — Ver las guías de Claude en la demostración

**Título llano:** Ver las guías de Claude en la demostración antes de avisar a Francisco
**Para qué:** que Claude (y el revisor) abran en la demostración la guía real que Claude acaba de preparar y la revisen en pantalla, paso a paso, sin entrar en la app real; a Francisco solo le llega lo que Claude ya ha visto bien.
**Partes (tema 889):** 1) Revisar la guía paso a paso (fila 899) · 2) esta · 3) Encargos de Claude con un clic (fila 901)

## Lo que escribió Francisco
- Fila 883: ver una propuesta de guía de Claude en la demostración antes de ponerla (cómo quedan sus tareas, «Cuándo se hace» y los pasos de cada papel), para que Claude y el revisor la vean en pantalla sin entrar en la app real.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)
- En la demostración salen, además de las inventadas, **las propuestas reales** de `datos-biblioteca/guias-propuestas.json` que estén por decidir, cada una en la tarjeta de su tipo y en el editor de su guía, con la ventana de la fila 899.
- Si la demostración no tiene ese tipo de asunto, lo crea (solo en la demostración, con el mismo nombre y sin guía), con los datos, tipos de documento y plantillas de Word y de correo que la propuesta nombra y que la demostración no tenga, para que los pasos salgan como en el centro. Lo que se crea así lleva un aviso en la ventana: «En la demostración: plantillas y datos inventados para poder verla».
- En la demostración, «Ponerla» funciona como siempre (no se guarda nada fuera de la demostración).
- En la app real no cambia nada.

## Pantalla de prueba
- Sin pantalla: no cambia nada de lo que ve Francisco en la app real.

## Qué NO se hace en esta tarea
- Encargos de Claude: fila 901.

## Notas técnicas de Claude
- `GuiaPropuesta.propuestas` (`js/guia-propuesta.js`): en demostración lee `guias-propuestas-demo.json` y también `guias-propuestas.json`, y las junta.
- `js/demo/datos-guia-propuesta.js`: tras construir los dos tipos inventados, por cada propuesta real crea el tipo si falta (`crearTipoConGuia(nombre, clase, [], null)`, con la clase de tercero que diga la propuesta si la trae —campo nuevo opcional `"clase"`— o ALUMNADO) y lo que nombran sus pasos y no exista: plantillas de Word con ese `tipoDocumento` y de correo con ese `adjuntar`, con un texto corto inventado. Marcar lo inventado para el aviso.
- Si `guias-propuestas.json` no se puede leer, la demostración arranca igual, sin ellas.
- Caso en `docs/CASOS-DE-PRUEBA.md`. `js/novedades.js`: no hace falta (la app real no cambia).
- Necesita la fila 899 (la ventana con los pasos).

## Cómo lo comprueba el segundo revisor
- En la demostración, la tarjeta de COMPRA y la de EXPULSIÓN DEL CENTRO (propuestas reales del fichero) dicen que tienen una guía propuesta por Claude.
- Al abrirla salen sus tareas reales, con sus pasos y el aviso de lo inventado para la demostración.
- Las dos propuestas inventadas de antes siguen saliendo igual.

## Qué mirar al terminar
- Nada para Francisco: lo usa Claude.

## Revisión y respuestas durante el trabajo
