# 893 — Que vuelva a pasar la prueba de la plantilla de devolución de libros

**Título llano:** Que vuelva a pasar la prueba de la plantilla de devolución de libros
**Para qué:** que la prueba `tipos-nombre` salga en verde y asegurarse de que la plantilla que ya tenía el centro no se pierde.
Parte del tema «Tanda de arreglos de diciembre» (888). Tarea pequeña.

## Lo que se vio (fila 878)

> Arreglar la prueba `tipos-nombre`: el paso 3b («la de antes (en TRASLADO) es la que pasa a anulación») falla en `main` sin ningún cambio encima.

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)

- La prueba se escribió (fila 779) cuando la plantilla «Devolución de libros de gratuidad» de la biblioteca colgaba
  de dos tipos (anulación y traslado de matrícula viva). Hoy cuelga de tres: también de BAJA MATRICULA, que va la
  primera en `plantillas/indice.json`.
- Lo que hay que mirar antes de tocar la prueba: con la plantilla de antes («… por traslado», en TRASLADO), después
  de «Cargar» la prueba ya no la encuentra por su `id` (`idVieja` sale vacío). Si la app la pierde y crea otra nueva
  en su lugar, es un fallo de la app (el centro perdería sus retoques): se arregla en `js/plantillas-centro.js` para
  que la de antes pase al primero de los tres tipos que tenga el centro, con su mismo `id`. Si no se pierde, se
  pone la prueba al día con los tres tipos.
- Nada cambia para quien usa la app, salvo que no se pierda nunca su plantilla.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- No se cambian las plantillas de la biblioteca ni de qué tipos cuelgan.

## Notas técnicas de Claude

- `pruebas/tipos-nombre.mjs`, bloque «3b» (líneas ~153-180). `js/plantillas-centro.js`, `cargar` (las «compartidas»
  y «reclamadas» de la fila 779, líneas ~38-80).
- Comprobado por Claude el 7-dic-2026: falla solo «3b. la de antes (en TRASLADO) es la que pasa a anulación», con
  `undefined`; «3b. cargar: una en cada tipo» sale bien con las dos de siempre.

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- `npm test -- tipos-nombre` en verde, y en la nota de la fila, cuál de los dos casos era.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
