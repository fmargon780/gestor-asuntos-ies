# 872 — Pieza común: tabla con las personas del asunto en un Word

**Título llano:** Una sola forma de poner en un Word la tabla de las personas del asunto
**Para qué:** que la relación del grupo para firmar (806) y el listado del alumnado absentista (864) usen la misma pieza.
**Tarea pequeña:** no cambia nada de lo que se ve. Sin pantalla de prueba ni segundo revisor.

## Lo que escribió Francisco
Ver `docs/871-PIEZA-APLICAR-UN-PAQUETE.md` («cocinar por lotes», 4-dic-2026). Repaso: `docs/notas-diseno/ingredientes-2026-12-04.md`.

## Lo que entendió Claude
- Un hueco de tabla, `{{TABLA PERSONAS DEL ASUNTO: columna | columna …}}`, cuyas filas son los relacionados del asunto, con los datos que ya busca la app para un relacionado (Apellidos y nombre, Nº escolar, Unidad, teléfono…). Una columna que no es de datos sale vacía (para «Sí», «No», «Firma»). Columnas comparadas sin tildes ni mayúsculas.
- Opción de cortar por unidad: una tabla por unidad, con su título y salto de página entre ellas, y la fila de títulos repetida en cada página.
- Hoy no cambia nada en la app: ninguna plantilla lo usa todavía y no se ofrece en la ventana de elegir campo (lo pondrán las filas 806 y 864, con su nombre y su grupo).

## Qué NO se hace en esta tarea
- La plantilla «Relación del grupo para firmar» (806) y el listado del absentismo (864).

## Notas técnicas de Claude
- `js/tablas-datos.js` (`prepararDocumento`) y `js/docx-tabla.js` (`Docx.ponerTabla`, hoy una sola tabla: añadir varias con título y salto de página sin romper los usos de hoy; `w:tblHeader`). Personas: `AsuntoDeGrupo.personasDe` y lo que usan `js/libros-ficha.js` (`personaDeAsunto`) y `js/plantillas-valores.js`.
- Pruebas: tabla de tres personas; corte por tres unidades y una persona sin unidad; columna que no es de datos; las tablas de hoy siguen igual.
- Ficheros por debajo de 400 líneas, en su `js/cargar-piezas-N.js`. Sin línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La sesión comprueba las pruebas nuevas y que una plantilla con una tabla de hoy se genera igual.

## Qué mirar al terminar
- Nada en pantalla: lo mira Claude en el código.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
