# 839 — Poner un campo en el Word con un clic

**Título llano:** Poner un campo en el Word con un clic
**Para qué:** poner un campo en cualquier sitio de una plantilla de Word, también donde no hay texto, sin tener que escribir nada antes para señalarlo.
**Partes:** segunda de tres del tema «Los campos de las plantillas, fáciles de usar». Necesita la fila 838.

## Lo que escribió Francisco
Aviso de soporte del 1-dic-2026 (fila 821): ver `docs/838-VENTANA-DE-ELEGIR-CAMPO.md`.

En el diseño, el 3-dic-2026:

> Dices: Señalas el texto en la plantilla y pulsas «Poner un campo», esto obliga a que haya un texto a seleccionar. ¿Se podría instertar un campo en un espacio vacio en el que no haya un texto previo?

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- Vale en **Retocar** una plantilla de Word y en **Convertir en plantilla** un documento.
- **Pulsar en un sitio sin señalar nada** (entre dos palabras, al final de una línea o en una línea vacía): sale un menú pequeño con una sola opción, «Poner un campo aquí…». Abre la ventana de elegir (fila 838) y el campo entra justo en ese sitio, en amarillo como los demás.
- **Señalar un trozo de texto:** el menú de hoy, con su primera opción renombrada «Poner un campo en su lugar…» (antes «Cambiar por un campo variable…»). El campo sustituye al texto, como hoy.
- **Desaparece «Esto se pregunta cada vez»** del menú, en Retocar y en Convertir en plantilla: un dato nuevo se crea desde la ventana de elegir.
- «Lo que has cambiado» apunta «Campo «<nombre>» puesto» o «“<texto>” → campo «<nombre>»».
- **Desaparece** en Ajustes › Tipo de asunto › «Plantilla de documento de Word» el apartado «Campos variables que se pueden usar en el Word» (la lista para copiar y pegar entre llaves).
- Las plantillas de antes siguen funcionando igual: los campos ya puestos, también los de «Esto se pregunta cada vez», se rellenan como hoy.
- Pulsar sobre un campo ya puesto no abre el menú.

## Pantalla de prueba
- Aprobada el 3-dic-2026: `docs/pantallas/822.html` · https://claude.ai/artifact/W2UTFG2DTbAo1RBPfMnycn (pestaña «1 · En la plantilla»).

## Qué NO se hace en esta tarea
- La ventana de elegir: fila 838.
- Escribir texto nuevo en el Word desde la app (para eso, «Descargar el Word», fila 748).

## Notas técnicas de Claude
- `js/plantilla-retocar-pantalla.js` y `js/plantilla-retocar.js` (cambios `{ tipo, buscar, poner }`, que se aplican sobre el Word original); `js/convertir-en-plantilla-pantalla.js` (434 líneas: lo nuevo, en fichero aparte). Selección: `PlantillaSeleccion`.
- Hoy todo cambio es «buscar un texto y poner otro». Para un punto sin selección hace falta un cambio nuevo, por ejemplo `{ tipo: 'insertar', indice, antes, poner }`: el párrafo (con `indiceDelParrafo`, como el texto condicional) y el texto que va justo delante del punto dentro del párrafo (vacío al principio o en un párrafo vacío). Aplicarlo en el XML del párrafo sin romper el formato de las carreras de texto. Funciones puras, con su prueba (párrafo vacío, principio, mitad, final, párrafo con varias carreras).
- Lo que se ve en pantalla y el Word guardado tienen que coincidir: comprobar con el `.docx` resultante, no solo con la vista.
- `js/plantillas-documento-ajustes.js`: quitar el bloque de «Campos variables que se pueden usar en el Word» (`#tipo-pd-huecos`).
- Línea en `js/novedades.js`.

- **Pieza común (fila 873, 4-dic-2026):** meter el campo en un punto del párrafo, sin romper el formato, lo hace la pieza de la fila 873. Lo propio de esta fila: el menú, la ventana y guardar el cambio.

## Cómo lo comprueba el segundo revisor
- En la demostración, Ajustes › un tipo con plantilla de Word › Retocar: pulsar entre dos palabras sale «Poner un campo aquí…»; elegir un campo: queda en amarillo en ese sitio.
- Pulsar en una línea vacía del documento: el campo entra en esa línea.
- Señalar una palabra: el menú empieza por «Poner un campo en su lugar…» y no tiene «Esto se pregunta cada vez».
- Guardar los cambios, volver a Retocar: los campos siguen en su sitio.
- Generar en un asunto un documento con esa plantilla: el campo sale relleno (o en amarillo si falta) en el sitio donde se puso.
- En «Convertir en plantilla» de un documento: pulsar en un sitio ofrece «Poner un campo aquí…» y no hay «Esto se pregunta cada vez».
- En Ajustes › Tipo › «Plantilla de documento de Word» ya no está «Campos variables que se pueden usar en el Word».
- Una plantilla vieja con un campo «se pregunta cada vez» se genera igual que antes.

## Qué mirar al terminar
- Retocar una plantilla y poner un campo en una línea vacía.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
