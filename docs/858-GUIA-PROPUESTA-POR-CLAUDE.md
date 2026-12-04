# 858 — La guía propuesta por Claude

**Título llano:** Claude prepara la guía de un tipo y se pone con un botón
**Para qué:** crear la guía de un tipo de asunto sin contarle el proceso por escrito a Claude ni teclearla en la app: Claude la prepara, Francisco la lee en el editor de la guía y la pone, la descarta o pide cambios.

Parte del tema 849 («Un ayudante para escribir las guías»).

## Lo que escribió Francisco
Tema 849: «Un ayudante para escribir las guías. Para qué: crear la guía de un tipo de asunto de forma más fácil que contándole el proceso por escrito a Claude.» (Idea 735: «una herramienta o ayudante que haga más fácil crear las guías de los tipos sin hitos, más sencillo que describir el proceso por escrito a Claude».)

Dato de partida (guía de IPASEN ALUMNADO, 20-nov-2026, `docs/notas-diseno/734.md`): meterla en la app le llevó unos 10 minutos; lo costoso fue redactar los textos, no meterlos.

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)

Cómo se trabaja (no es parte de la app; lo hace Claude en el chat):
- Francisco le pide a Claude «la guía de <tipo>». No cuenta el trámite.
- Claude prepara el borrador entero con lo que ya hay: la guía vieja de hitos del tipo, sus plantillas, los tipos de documento con su recorrido, la normativa del centro y las guías ya escritas de trámites parecidos. Cada tarea con su frase, su papel, su «Cómo se hace», su «Solo si» y su espera, si los lleva.
- Claude le pregunta solo lo que no puede saber, una cosa cada vez y con un caso.
- Claude deja la propuesta en la app (fichero de abajo). Unos minutos después, Francisco la ve.
- Correcciones: si son pequeñas, Francisco pulsa «Ponerla» y las retoca en el editor. Si son grandes (falta una tarea, sobra un paso, el orden está mal), se las dice a Claude en el chat y sale una propuesta nueva en lugar de la anterior.

Qué se ve en la app:
- **Ajustes › Tipos de asunto:** la tarjeta de un tipo con una propuesta sin decidir dice «Guía propuesta por Claude», junto a «N cambios por repasar» si lo hay. Pulsarla abre la propuesta. Sin propuesta, no dice nada. Nada en Inicio.
- **El editor de la guía** (el de toda la pantalla), de un tipo con propuesta sin decidir, enseña arriba una franja: «Guía propuesta por Claude · <fecha>», con un enlace «Verla». Vale también para un tipo que aún tiene hitos: «Cambiar la guía» de ese tipo enseña la misma franja.
- **La propuesta se ve igual que una guía:** la lista de tareas a la izquierda, con sus rótulos, y la tarea elegida en grande a la derecha (frase, papel con su recorrido, «Cómo se hace», «Cuándo se hace», «Después se espera a»). No se puede cambiar nada en ella. «Ver la guía para» funciona igual, para ver qué tareas saldrían en cada caso.
- Si la propuesta trae algo más que tareas, lo dice debajo de la lista, una línea por cosa: «Dato nuevo: <nombre> (<valores>)», «Tipo de documento nuevo: <nombre>», «Recorrido nuevo: <tipo de documento>».
- Si el tipo ya tiene guía, una línea dice «Sustituye a la guía que tiene ahora (N tareas)». Si el tipo tiene hitos, «Los asuntos nuevos de este tipo serán una lista de tareas».
- Abajo, dos botones:
  - **«Ponerla»:** con una confirmación. La guía del tipo pasa a ser la propuesta; el tipo queda «Sin hitos» si no lo estaba; se crean los datos, tipos de documento y recorridos que trae. Se cierra la vista de la propuesta y queda abierto el editor con la guía nueva, para retocarla. Los asuntos abiertos no cambian, solo los nuevos.
  - **«Descartarla»:** con una confirmación. No cambia nada y la propuesta deja de salir.
- Una propuesta puesta o descartada no vuelve a salir. Una propuesta nueva del mismo tipo (con fecha posterior) sale otra vez, aunque la anterior se pusiera o se descartara.
- Lo de antes no se pierde: al poner una propuesta, se guarda una copia de la guía que tenía el tipo.

Lo que desaparece: nada.

## Pantalla de prueba
- Sin pantalla: es una vista de solo lectura del editor de la guía que ya existe, con una franja y dos botones; lo que se ve está escrito arriba.

## Qué NO se hace en esta tarea
- Que la propia app redacte la guía sola: no tiene con qué (no se paga ninguna inteligencia artificial).
- Cambiar «Cambios hechos en los asuntos» (fila 824): sigue igual.
- Los 14 tipos largos: se harán uno a uno con este camino (idea 825), cuando esta fila esté hecha.

## Notas técnicas de Claude
- Necesita la fila 787 (ya hecha) y la 824 (ya hecha).
- **Dónde deja Claude la propuesta:** `datos-biblioteca/guias-propuestas.json` del repositorio, que se publica con la app y se lee con `App.leerFicheroDeLaApp` (como `molde-nuevo.json`). Claude (chat) lo escribe con `git` en `main`; la acción `publicar-github.yml` lo publica sola. Claude Code crea el fichero con `{"version":1,"propuestas":[]}`.
- Forma: `{"version":1,"propuestas":[{"id":"<tipo>-<AAAA-MM-DD-HHMM>","tipo":"<nombre exacto del tipo>","fecha":"<ISO>","guia":[<tareas>],"campos":[...],"tiposDocumentoNuevos":[...],"recorridos":{...}}]}`. Cada tarea, la misma forma que `guias` de `molde-nuevo.json` (`texto`, `papel`, `comoSeHace`, `esperaA`, `soloSi: {campo, valores}`), más `{"rotulo": true, "texto": …}` para un rótulo. `campos`, `tiposDocumentoNuevos` y `recorridos`, la misma forma que en `molde-nuevo.json`. Reutilizar la conversión de `js/molde-nuevo-aplicar.js` (sacarla a una función común si hace falta, sin envolver).
- Si hay varias propuestas del mismo tipo, vale la de fecha más reciente.
- Lo decidido (puesta o descartada, con quién y cuándo) se guarda en `_GESTOR` (nombre y forma, los decide la sesión), por `ColaGuardado`; cada `id` decidido no vuelve a salir. La copia de la guía anterior, como hace `molde-nuevo-aplicar.js`.
- Un tipo que no existe en el centro (nombre que no casa): la propuesta no sale en ninguna tarjeta, y Herramientas no dice nada; Claude lo comprueba antes de dejarla.
- Un «Solo si» sobre un dato que ni existe en el tipo ni viene en `campos`: la tarea sale con la marca «Falta el dato <nombre>» en la vista y «Ponerla» no deja seguir hasta que Claude lo arregle (aviso: «Esta propuesta tiene un fallo: díselo a Claude»).
- Editor: `js/guia-sin-hitos.js` (y `js/guia-sin-hitos-mapa.js` para «Ver la guía para»); tarjetas: `App.tarjetaTipoAjustes` (`js/ajustes.js`); el editor de los tipos con hitos se abre desde `js/guias-editor-abrir.js`. Ficheros nuevos por debajo de 400 líneas, apuntados en su `js/cargar-piezas-N.js`; un módulo nuevo se engancha por un punto previsto, no envuelve.
- Demostración: una propuesta de ejemplo para un tipo de la demo con la guía vacía y otra para un tipo con hitos, con un rótulo, un papel, un «Solo si» con dato nuevo y un tipo de documento nuevo (`docs/CASOS-DE-PRUEBA.md`). En demostración no se lee el fichero real.
- `docs/contexto/` y `docs/CONTEXTO-CORTO.md` (sección 5): una línea con el fichero y su forma, para que Claude (chat) sepa dónde dejar las propuestas.

- **Pieza común (fila 871, 4-dic-2026):** «Ponerla» aplica la propuesta con la pieza de la fila 871; la forma de la propuesta es la de su paquete. Lo propio de esta fila es dónde se lee la propuesta, las tarjetas, la vista y el botón.

## Cómo lo comprueba el segundo revisor
- En Ajustes › Tipos de asunto, la tarjeta del tipo con propuesta dice «Guía propuesta por Claude»; un tipo sin propuesta no dice nada; Inicio no enseña nada nuevo.
- Al pulsarla se abre la propuesta: lista a la izquierda con su rótulo, tarea elegida a la derecha con frase, papel y su recorrido, «Cómo se hace», «Cuándo se hace» y «Después se espera a». No se puede escribir ni arrastrar nada.
- «Ver la guía para» tacha las tareas que no saldrían en el caso elegido.
- Debajo de la lista salen las líneas «Dato nuevo…», «Tipo de documento nuevo…» y, si toca, «Sustituye a la guía que tiene ahora (N tareas)» y «Los asuntos nuevos de este tipo serán una lista de tareas».
- El editor de la guía de ese tipo enseña la franja «Guía propuesta por Claude · <fecha>» con «Verla»; también en el tipo con hitos.
- «Ponerla», tras confirmar: el editor queda abierto con la guía nueva; el dato y el tipo de documento nuevos existen; el tipo con hitos queda «Sin hitos»; un asunto nuevo del tipo sale con esas tareas; un asunto abierto antes no cambia; la tarjeta ya no dice «Guía propuesta por Claude».
- «Descartarla», tras confirmar: la guía no cambia y la propuesta no vuelve a salir al recargar.
- Una propuesta con un «Solo si» sobre un dato que no existe enseña «Falta el dato …» y no deja ponerla.

## Qué mirar al terminar
- Claude, con Chrome en la dirección de prueba: abrir la propuesta de ejemplo, ponerla y crear un asunto nuevo de ese tipo.
- Claude, en el chat: dejar la primera propuesta real para Francisco (el tipo que él elija) y comprobar que sale en su tarjeta.
- Francisco, en la app real: leer esa primera propuesta y ponerla, descartarla o pedir cambios.

## Revisión y respuestas durante el trabajo
