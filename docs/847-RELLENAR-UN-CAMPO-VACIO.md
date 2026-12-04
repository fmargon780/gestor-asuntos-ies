# 847 — Rellenar un campo vacío desde la ficha

**Título llano:** Rellenar desde la ficha un campo del asunto que está vacío
**Para qué:** que un campo propio que se dejó vacío al añadirlo se pueda rellenar con un botón en «Campos de este asunto», sin dar el rodeo por «+ Añadir campo».

## Lo que escribió Francisco
Idea de Claude Code (3-dic-2026, de la fila 837): un campo propio nuevo que aún no tiene valor no se puede rellenar desde la ficha del asunto (solo desde el menú ⋮).

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- Hoy un campo propio vacío «solo aquí» sale como «sin valor» con su ⋮, que solo ofrece «Pasar al tipo» y «Quitar». Uno vacío guardado «en el tipo» no sale en «Campos de este asunto». Para rellenarlos hay que ir a «+ Añadir campo» › «Ya están en este asunto, sin rellenar» › «Rellenar».
- En «Campos de este asunto» de un asunto abierto, cada campo propio vacío de fecha, número, importe o texto sale como «sin valor» con un botón «Rellenar» al lado. Vale para los «solo aquí» (que siguen con su ⋮) y para los del tipo (decidido el 4-dic-2026: van en esta idea).
- «Rellenar» abre la misma ventana pequeña que «Cambiar» (fila 837), con el título «Rellenar «<dato>»», la casilla vacía (con calendario si es fecha) y «Guardar» apagado mientras la casilla esté vacía.
- Al guardar, como «Cambiar»: la ficha se repinta, la lista de tareas se recalcula y el registro del asunto apunta «<dato>: <valor>». El campo pasa a enseñar su valor con «Cambiar».
- No llevan «Rellenar»: los campos de un hito (siguen rellenándose en su hito, como ahora), los que vienen de la ficha de la persona, los calculados, los de lista (ya salen con su desplegable, fila 592), los de «Una persona del asunto», ni nada en solo consulta o en el archivo.
- El rodeo por «+ Añadir campo» › «Rellenar» se queda como está.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Vaciar un campo que ya tiene valor: no se pidió.

## Notas técnicas de Claude
- `js/ficha-bloques.js`, `filasDeCampos`: hoy un campo del tipo sin valor solo sale si es de lista (`FichaCamposListaVacia.fila`). Añadir la fila «sin valor» con marca de rellenar para los de origen `propio` y clase fecha, número, importe o texto (`CambiarDato.aplica`). Los de hito ya quedan fuera porque `conRotulosDeHito` no enseña los vacíos de un hito: comprobarlo, no cambiarlo. En los «solo aquí» vacíos, la marca va en su fila de siempre (hoy `cambiarDato` solo se pone con valor).
- El botón y la ventana, en `js/cambiar-dato.js` (mismo `preguntar` con otro título y casilla vacía; el mismo guardado con `DatosDelAsunto.guardar` y la misma línea del registro, sin «de … a»). Sin documentos que rehacer: un campo vacío no ha salido en ningún documento, así que no hay aviso de «Volver a generar». Si `cambiar-dato.js` pasara de 400 líneas, fichero nuevo.
- Pintado: `js/ficha-asunto.js`, `filasHtml` (la rama normal y la de «solo aquí»), «sin valor» en suave como en las demás filas.
- Línea en `js/novedades.js`. Caso en `docs/CASOS-DE-PRUEBA.md` y en la demostración si no hay ya un asunto con un campo propio vacío del tipo y otro «solo aquí».

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En la demostración, en un asunto abierto: «+ Añadir campo», un campo propio de fecha dejado vacío «solo aquí»; sale «sin valor» con «Rellenar» y su ⋮.
- «Rellenar» abre la ventana con calendario; «Guardar» apagado con la casilla vacía; al guardar, el campo enseña la fecha con «Cambiar» y el registro del asunto lo apunta.
- Lo mismo con un campo de texto añadido «en el tipo» y dejado vacío: ahora sale en la ficha con «Rellenar».
- Un campo vacío de un hito no sale en «Campos de este asunto»; en un asunto del archivo no sale ningún «Rellenar».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
