# 867 — Lo importante del asunto, siempre a la vista

**Título llano:** Una nota que se vea siempre en el asunto
**Para qué:** apuntar en el asunto lo excepcional, como que el solicitante pida el documento en otro
correo, y que se vea siempre al abrirlo y al enviar.

## Lo que escribió Francisco

Tema 854: «Una nota que se vea siempre en el asunto. Para qué: apuntar en el asunto lo excepcional,
como que el solicitante pida el documento en otro correo, y que se vea siempre al abrirlo.»

Aviso de soporte del 2-dic-2026 (fila 833, pantalla «Ficha de un asunto»): «Crear un tablón para el
asunto concreto para anotar cosas excepcionales como por ejemplo que el solicante haya pedido enviar
el documneto a otro mail diferente al de la base de datos.»

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)

- No hay un sitio nuevo para escribir notas: se usan las del diario del asunto (las de «Anotar algo
  que ha pasado…», en el Registro). Una nota del diario se puede **fijar arriba**.
- Las notas fijadas salen en una **franja amarilla con el título «Importante»**, justo debajo de la
  cabecera del asunto, siempre a la vista, sin desplegar nada. Vale para los dos moldes: asuntos con
  hitos y asuntos de lista de tareas.
- Cada nota de la franja enseña su texto entero, quién la escribió y cuándo.
- Sin notas fijadas, no hay franja.
- Cada nota del diario lleva **«Fijar arriba»**; la fijada, **«Quitar de arriba»**. Quitarla la
  saca de la franja, pero la nota sigue en el diario. Nada se borra.
- En la franja, **«+ Añadir»** escribe una nota nueva ya fijada. Sin franja, lo mismo está en el
  menú «⋯» de la cabecera: **«Escribir algo importante…»**. Lo escrito así queda también en el
  diario, como cualquier nota.
- Fijar y quitar quedan apuntados en el diario («Fijada arriba por …», «Quitada de arriba por …»).
- La misma franja, con sus notas y sin botones, sale **arriba en la ventana de enviar** un correo o
  un mensaje de Séneca desde el asunto.
- En un asunto cerrado, la franja se ve igual pero sin botones: no se fija, ni se quita, ni se añade.
- Los directivos ven la franja, sin botones.
- Las notas fijadas se ven en los dos ordenadores: Diego las ve al abrir el asunto.

## Pantalla de prueba

- Sin pantalla: Francisco eligió seguir sin ella el 4-dic-2026.

## Qué NO se hace en esta tarea

- Ninguna marca en Inicio ni en la lista de asuntos.
- No se cambia cómo se escribe ni cómo se ve el diario, salvo los dos botones nuevos de cada nota.
- No se guarda en ningún sitio otro correo para la persona: la franja solo lo recuerda.

## Notas técnicas de Claude

- Código nuevo en un fichero aparte (`js/notas-fijadas.js` y lo que haga falta, por debajo de 400
  líneas), apuntado en su `js/cargar-piezas-N.js`. `js/notas.js` pasa de 400 líneas: no se le añade
  nada más que el punto de enganche imprescindible (los dos botones de cada nota); si no cabe sin
  crecer, se engancha desde fuera por un punto previsto.
- Qué notas están fijadas: una lista nueva de la ficha (por ejemplo `fijadas`), con elementos
  `{ nota: <identidad de la nota>, fijada: true|false, por, el }`, fundida por elemento con
  `App.anotarLista` (nunca sustituida entera). La identidad de la nota es la que ya usa `notas.js`
  (`cuando` + `texto`, o la marca de borrador). Quitar es un elemento nuevo con `fijada: false`,
  no un borrado; vale el último por fecha.
- Ojo con las notas escritas como borrador (`sustituirNota` con `campoClave`): su texto cambia
  mientras se escribe. La identidad de una nota fijada no puede perderse por eso.
- «+ Añadir» y «Escribir algo importante…» usan `Notas.anadir` (o la función que ya guarda una
  nota) y después la fijan; las líneas «Fijada arriba por…» y «Quitada de arriba por…», con
  `Notas.anadirAuto` o la que ya apunta líneas automáticas en el diario.
- Directivos: `NotasDirectivos.activa()` → franja sin botones. Asunto cerrado (modo archivo) → sin
  botones.
- La franja se pinta dentro de la ficha, debajo de `header.ficha-cabecera`, y se repinta sola tras
  guardar, con `U.conservandoLoEscrito` y contador de turno.
- Ventana de enviar: `js/correo-cuadro.js` (y la de Séneca, si es otra), solo cuando se abre desde un
  asunto con notas fijadas.
- Demo: añadir a los datos inventados un asunto con dos notas fijadas (una con «pide que se le envíe
  a otro correo») y apuntar el caso en `docs/CASOS-DE-PRUEBA.md`.
- Prueba nueva con `npm test`: fijar, quitar, que la nota siga en el diario, que dos ordenadores
  fijando a la vez no pierdan ninguna, y que un asunto cerrado no deje tocar nada.
- Fila grande: segundo revisor y parada en la dirección de prueba. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- En `?demo=1&auto=1`, abrir el asunto de prueba con notas fijadas: debajo de la cabecera sale la
  franja amarilla «Importante» con sus dos notas, texto entero, quién y cuándo.
- Abrir un asunto sin notas fijadas: no hay franja.
- En el diario de ese asunto, «Fijar arriba» en una nota: sale en la franja sin recargar, y el diario
  apunta «Fijada arriba por …».
- «Quitar de arriba»: desaparece de la franja, la nota sigue en el diario y queda «Quitada de arriba
  por …».
- Con la franja a la vista, «+ Añadir»: escribir y guardar; sale en la franja y en el diario.
- Sin franja, menú «⋯» de la cabecera › «Escribir algo importante…»: sale la franja con la nota.
- Lo mismo en un asunto de lista de tareas y en uno con hitos.
- Abrir la ventana de enviar correo desde el asunto con notas fijadas: la franja sale arriba, sin
  botones.
- En un asunto cerrado con notas fijadas, la franja se ve sin botones.
- Entrar como directivo: la franja se ve sin botones.
- Volver a abrir el asunto: lo fijado sigue fijado.

## Qué mirar al terminar

- Abrir un asunto real, fijar la nota del «otro correo» y ver que sale arriba.
- Pedirle a Diego que abra ese asunto y ver que la ve sin buscarla.
- Abrir la ventana de enviar de ese asunto y ver la franja arriba.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (5-dic-2026, Claude Code) Revisor en local (contexto limpio): **APROBADA** a la primera. Puntos 1 a 9: coincide. Punto 10 (directivo): no lo he podido ver con fijadas en la copia (la Jefa de estudios no tiene asuntos con ellas); sí se vio que no ofrece «Fijar arriba», «Quitar de arriba» ni «Escribir algo importante…»; la prueba `pruebas/notas-fijadas.mjs` (apartado 8) comprueba la franja sin botones. Punto 11 (volver a abrir): lo fijado de partida sigue; lo nuevo no se conserva en la demostración («nada se guarda»); la prueba lo comprueba contra el fichero compartido simulado (apartado 5). Lo que hace la app sin pedirlo: la nota fijada nueva sale al final de la franja (orden de fijado); las líneas «Fijada arriba por…» / «Quitada de arriba por…» son del diario (pedido). Dudas del revisor fuera de esta fila: una vez se perdió el modo directivo al reabrir (no repetido); «Siguiente paso» en un asunto de lista de tareas (vocabulario, ya existía).
- Pruebas: `npm test` de lo tocado y de búsqueda/Inicio/notas/ficha/correo, en verde; `fecha-de-registro` falla igual en `main` (filas 874 y 875). Sin pasada completa (ya hecha hoy).
