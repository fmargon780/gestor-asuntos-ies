# 860 — Poner en orden los campos que ya hay

**Título llano:** Poner en orden los campos que ya hay
**Para qué:** que todos los campos estén en su grupo y su materia, digan qué son y no haya dos para lo mismo.
**Partes:** segunda de dos del tema «Arreglar los campos que ya hay». Necesita la fila 859.

## Lo que escribió Francisco
Idea de la fila 841 (3-dic-2026): poner en orden los campos que ya hay (los de la app y los 56 propios de `_GESTOR/campos.json`), con su grupo nuevo, su materia de «Del trámite», su «Qué es» y los repetidos unidos (por ejemplo «Datos solicitante plaza - Tutor contacto», dos veces; «Kilómetros reconocidos» y «AITE - Kms reconocidos»; «Horario de atención al público», que ya viene del Centro de datos).

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- **Claude prepara la lista** en su propia conversación: cada campo con su grupo, su materia (si es «Del trámite»), su «Qué es» y, si está repetido, con cuál se une y cuál se queda. Francisco la aprueba (fila 862, «paso de Francisco»). Mientras no esté aprobada, esta fila no se programa: queda «ESPERA A LA IDEA 862».
- La lista aprobada queda en `docs/860-DATOS.json`.
- **Los campos que trae la app** (Centro de datos, ficha, centro, firmantes): su «Qué es», grupo y materia van en la tabla del código (fila 838). Nada que pulsar.
- **Los campos creados por el centro:** un botón en Herramientas, «Poner en orden los campos», de un solo uso. Antes de hacer nada enseña lo que cambia: cuántos campos cambian de grupo, cuántos reciben su «Qué es», qué materias se crean y qué parejas se unen (con cuál se queda). Botones «Ponerlos en orden» y «Cancelar». Las uniones se hacen como «Unir con otro campo…» (fila 859): plantillas, valores y tipos pasan al que se queda.
- Un campo de la lista que ya no existe, o que alguien ya ha cambiado a mano, se salta y sale en el resumen final («No he tocado: …»).
- Hecho, el botón ya no sale en Herramientas.

## Pantalla de prueba
- Sin pantalla: es un botón con un resumen antes de aplicar, como el de pasar los tipos al molde nuevo (fila 787).

## Qué NO se hace en esta tarea
- Cambiar o unir campos uno a uno: fila 859.

## Notas técnicas de Claude
- Datos: `docs/860-DATOS.json` (lo escribe Claude en el chat; la fila no se empieza sin él). Para los campos de la app, la tabla de la fila 838 en el código.
- Las uniones, con la misma función de la fila 859; el botón, como el de `js/molde-nuevo*.js` (fila 787): un solo uso, resumen antes, `campos.json` por su cola.
- Demostración: los campos propios de la demo, con su lista de prueba en el mismo formato.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- En la demostración, Herramientas tiene «Poner en orden los campos»; al pulsarlo sale el resumen y no cambia nada hasta pulsar «Ponerlos en orden».
- Después, en Ajustes › El centro › Campos, los campos de la lista de prueba están en su grupo y materia y enseñan su «Qué es».
- Una pareja de la lista queda unida: el que desaparece ya no está y su plantilla usa el que se queda.
- Un campo de la lista cambiado a mano antes de pulsar sale en «No he tocado».
- El botón ya no sale en Herramientas.

## Qué mirar al terminar
- Pulsar «Poner en orden los campos» en la app de verdad y leer el resumen antes de aplicarlo (te pido: pulsarlo tú; solo en la app de verdad).

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude)
- 5-dic-2026, segundo revisor (agente aparte, sin ver el código): APROBADA.
  1. Herramientas tiene «Poner en orden los campos»; el resumen sale al abrirlo y no cambia nada hasta «Ponerlos en orden» — coincide.
  2. Después, los campos están en su grupo y materia y enseñan su «Qué es» — coincide (comprobó 3 de los 4 a mano).
  3. La pareja unida: el que desaparece ya no está y la plantilla usa el que se queda (también con el campo de la app) — coincide.
  4. «No he tocado» dice el campo cambiado a mano y el que ya no existe — coincide.
  5. El botón ya no sale al volver a Herramientas (en el momento de aplicar sigue el «Hecho: …», como el del molde nuevo) — coincide.
  6. Los campos de la app enseñan su «Qué es» y su grupo — coincide. Nada de más.
- Se ajustaron cinco pruebas viejas a la tabla del código ya rellena (campos-ventana-elegir, lista-de-campos, ajustes-cuatro-pestanas, campos-cambiar-y-unir) y «Formularios oficiales» pasó a «Impresos» (vocabulario).
- Lo que no hace esta fila: los campos nuevos que la app trae después de la lista aprobada (meses, organismo, tablas del grupo y del absentismo…) siguen sin «Qué es» hasta una fila nueva.
