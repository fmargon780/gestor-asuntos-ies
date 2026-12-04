# 873 — Pieza común: escribir dentro de un párrafo del Word sin romper su formato

**Título llano:** Una sola forma de escribir dentro de un párrafo del Word
**Para qué:** que poner un campo con un clic (839) y cambiar el nombre de un campo en las plantillas (859) usen la misma pieza.
**Tarea pequeña:** no cambia nada de lo que se ve. Sin pantalla de prueba ni segundo revisor.

## Lo que escribió Francisco
Ver `docs/871-PIEZA-APLICAR-UN-PAQUETE.md` («cocinar por lotes», 4-dic-2026). Repaso: `docs/notas-diseno/ingredientes-2026-12-04.md`.

## Lo que entendió Claude
- Leer un párrafo del Word como un texto seguido, sabiendo a qué trozo de formato (carrera) va cada letra.
- Con eso: meter un texto en una posición (principio, mitad, final, párrafo vacío) y sustituir un texto aunque esté partido en varios trozos de formato, sin romper el formato de alrededor.
- Hoy no cambia nada en la app: lo usarán las filas 839 y 859.

## Qué NO se hace en esta tarea
- El menú «Poner un campo aquí…» (839) y el cambio de nombre en las plantillas (859).

## Notas técnicas de Claude
- Junto a `js/docx-sustituir.js` (y lo que ya hace `js/texto-condicional.js` con los párrafos), en un fichero nuevo. Funciones puras sobre el XML del párrafo.
- Pruebas: párrafo vacío; principio, mitad y final; párrafo con varias carreras; texto a sustituir partido en tres carreras; varias apariciones en un párrafo; el `.docx` resultante se abre y conserva el formato.
- Ficheros por debajo de 400 líneas, en su `js/cargar-piezas-N.js`. Sin línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La sesión comprueba las pruebas nuevas y que las sustituciones de hoy siguen igual.

## Qué mirar al terminar
- Nada en pantalla: lo mira Claude en el código.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
