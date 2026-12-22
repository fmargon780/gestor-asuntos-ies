# 1056 — La persona añadida por un documento se ve al guardarlo

**Título llano:** Que la persona de un documento salga en el asunto nada más guardarlo
**Para qué:** no creer que falta alguien que sí está guardado en el asunto.
**Partes:** No perder lo escrito en una plantilla si falta un dato · Decir dónde se hace una tarea también desde Ajustes · Que la app diga la verdad sobre las plantillas en PDF · Que se vean todos los botones de la lista de personas de un grupo · Corregir la frase del correo que dice esperando a el tercero · Que la persona de un documento salga en el asunto nada más guardarlo

## Lo que escribió Francisco
No lo escribió él. Es la idea 1050, vista por el segundo revisor de la fila 1047; Francisco aceptó que entrara en esta tanda («1»):
> Fallo (de la fila 1047): al guardar un protocolo con el bloque «Personas y entidades relacionadas» desplegado, el bloque no se repinta y sigue sin enseñar a la persona hasta plegarlo y abrirlo

## Lo que entendió Claude (acordado con Francisco el 22-dic-2026)
- Al guardar un documento que añade a una persona al asunto, esa persona sale en «Personas y entidades relacionadas» en ese momento, sin plegar ni abrir el bloque. Si es un asunto de grupo, sale en «Personas del grupo».
- Vale para el protocolo de absentismo y para cualquier otro documento que añada a una persona, porque lo hace la misma parte de la app.
- El bloque se queda como estaba, abierto o plegado, y el número de personas de su título también se pone al día.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Cambiar a quién añade cada documento.

## Notas técnicas de Claude
- Claude no lo ha reproducido en pantalla: reproducirlo antes de tocar nada y apuntar la causa.
- La persona la añade `DocCampos.relacionar` (`js/documentos-campos.js`), llamada desde `js/documentos-guardar.js` (hacia la línea 227), que guarda con `App.anotarLista` y no avisa a la ficha. El bloque lo pinta `pintarRelacionados` de `js/ficha-bloques.js`.
- Repintar solo si se ha añadido a alguien y el asunto de la ficha a la vista es ese mismo; con la ficha ya leída de nuevo, no con la copia vieja. Contador de turno y `U.conservandoLoEscrito`, como los demás repintados. Si el repintado falla, el documento está guardado: `U.accesorio`.
- No repintar «Personas del grupo» durante un envío en marcha (`PersonasDelGrupo.repintar` ya lo mira).
- Prueba: con el bloque abierto y con el bloque plegado, y con un documento que no añade a nadie. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar
- Claude, en la demostración: en un asunto de alumnado absentista, con el bloque desplegado, guardar un protocolo de alguien que no estaba y verlo aparecer.
- Francisco: nada.

## Revisión y respuestas durante el trabajo
- (22-dic-2026, Claude Code; tarea pequeña, comparado por la sesión en la demostración)
- Reproducido antes de tocar nada: con el bloque abierto, tras guardar un protocolo la persona no salía. Causa: el documento la guarda en el asunto, pero nadie volvía a pintar el bloque.
- Sale al guardar, con el número del título al día: coincide. Con el bloque plegado, sigue plegado y queda al día: coincide. Un documento que no añade a nadie no cambia nada: coincide.
- En un asunto de grupo va por «Personas del grupo»: no lo he podido ver con un documento (es la misma llamada; la prueba de esa tarjeta sigue en verde).
