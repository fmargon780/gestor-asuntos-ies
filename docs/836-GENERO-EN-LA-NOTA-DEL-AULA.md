# 836 — Masculino o femenino sin fallos en las plantillas

**Título llano:** La nota del aula de convivencia, bien en masculino o femenino
**Para qué:** que la nota a la familia (y cualquier plantilla) no diga «el alumna» ni deje «derivarlo/la», y que la parte que firma la familia hable del padre o la madre que firma, no del alumno.
**Partes:** segunda de tres del tema «Arreglos del aula de convivencia».

## Lo que escribió Francisco
La nota a la familia del aula de convivencia sale con fallos de género en una alumna: «el alumna no realiza… expulsada» y «derivarlo/la» sin resolver, aunque «hijo/a» sí pasa a «hija». Revisar cómo la plantilla pasa «alumno/a», «el alumno/a» y «derivarlo/la» al género del alumno o alumna (de la fila 723). (idea 727, 20-nov-2026)

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)
- **En todas las plantillas**, la palabra de delante de una forma doble cambia con ella: con una alumna, «el alumno/a» pasa a «la alumna», «del alumno/a» a «de la alumna», «al alumno/a» a «a la alumna», «un alumno/a» a «una alumna», «los alumnos/as» a «las alumnas». Con un alumno queda «el alumno». Sin saber el sexo, se queda como está escrito.
  Arregla también, sin tocarlas: la resolución de baja por traslado al extranjero, los dos anexos del traslado, el justificante de asistencia de la familia y la ficha de entrega de libros.
- **En todas las plantillas**, «derivarlo/la» (un verbo con «lo/la» pegado) pasa a «derivarla» o «derivarlo».
- **En la nota del aula de convivencia**:
  - La parte «PARA DEVOLVER FIRMADO» sigue al **tutor legal 1** (quien firma): «D./Dña.», «padre/madre», «tutor/a legal» y «enterado/a». Con una alumna cuyo tutor 1 es el padre: «D. Juan… como padre o tutor legal de María… quedo enterado de los procedimientos… con mi hija».
  - En el compromiso, «(o tutor/a legal)» pasa a «(o tutores legales)», porque firman dos.
  - «Concertar entrevistas con el tutor/a de nuestro hijo/a» pasa a «con el tutor o la tutora de nuestro hijo/a»: habla del tutor del grupo, que no es la persona del asunto.
  - «Señalar aquellas medidas que se comprometen a trabajar con sus hijos/as» pasa a «con su hijo/a».
  - El resto del texto, igual.
- La plantilla de la nota que ya tiene el centro se pone al día sola, una vez, si nadie la ha cambiado. Si alguien la cambió, no se toca y sale un aviso ámbar: «La nota del aula de convivencia la has cambiado tú: no la he puesto al día. Revisa “el tutor/a” y la parte para devolver firmada.»

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada más del género: otras palabras que hoy no se reconocen se apuntan como IDEA si salen.

## Notas técnicas de Claude
- `js/genero.js`, `resolver`: tras encontrar las formas dobles, si una que **no** es un par conocido (terminación «/a», «/as», o la nueva «lo/la») tiene justo delante, separada solo por espacios, una palabra sin barra de esta lista: el→la, del→de la, al→a la, un→una, los→las, unos→unas, este→esta, ese→esa, aquel→aquella, estos→estas, esos→esas; esa palabra va con la misma persona (`quien`) y, si la elegida es la femenina, se cambia también, conservando la mayúscula. Masculino o sin sexo: no se toca.
- Formas nuevas: `[letras]{3,}lo/la` → [raíz+«lo», raíz+«la»] (y `los/las` pegado igual). Cuidar que el `RE` no las coja ya como otra cosa y que no cambie nada de las pruebas de `pruebas/genero*.mjs`.
- `convertir-en-plantilla-propuestas.js` usa `Genero.resolver`: comprobar que sigue proponiendo lo mismo.
- `plantillas/nota-aula-convivencia.md`: «D./Dña.:tutor1», «padre/madre:tutor1», «tutor/a:tutor1 legal», «enterado/a:tutor1»; los cambios de texto de arriba. Rehacer el `.docx` con `scripts/hacer-plantillas.mjs`.
- `js/aula-convivencia.js`: `VERSION` 2. La pasada pone al día en el centro **solo** la plantilla `pd-aula-nota` (su texto y su Word), y solo si su contenido es aún el de la versión 1 (guardar en `datos-biblioteca/` la huella del texto viejo para compararla). Si no es igual: no la toca y da el aviso ámbar de arriba (`U.accesorio` no: es un `U.aviso` ámbar, una sola vez). El resto de la pasada, como en la versión 1 (fusiona y no pisa).
- Pruebas: casos de `resolver` con alumna, alumno y sin sexo para cada palabra de la lista y para «derivarlo/la»; la nota rellenada con una alumna y su tutor 1 hombre, y con un alumno y su tutora 1 mujer.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- En la demostración, un asunto del aula de convivencia de una alumna: «Ver» la nota dice «la alumna», «expulsada», «derivarla», y la parte para devolver firmada va en masculino o femenino según el tutor legal 1.
- La resolución de baja por traslado al extranjero de una alumna dice «la alumna» y «de la alumna».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
