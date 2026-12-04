# 708 — Asunto de lista de tareas que hay que liquidar

**Título llano:** El seguro escolar con lista de tareas pasa a «Por liquidar» como los demás
**Para qué:** que un asunto de lista de tareas de un tipo que se liquida se comporte igual que uno
con hitos: al terminar sus tareas pasa solo a «Por liquidar», y donde salga dice que está ahí.

## Lo que escribió Francisco
Tropiezo (de la fila 702): un asunto «lista de tareas» de un tipo que se liquida (SEGURO ESCOLAR)
pasa a «Por liquidar» pero sigue saliendo en «En Administración» como «Tarea 1 de 3», sin el chip
«Por liquidar», y «Liquidar» no hace nada visible; visto por el revisor en la copia de pruebas, sin
ninguna espera de por medio. Mirar cómo se llevan `Por liquidar` y el asunto «lista de tareas».

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
Reproducido por Claude en la copia de pruebas (4-dic-2026), con SEGURO ESCOLAR como tipo «Sin hitos»
y su guía de tres tareas:
- Con las tres tareas hechas, el asunto se queda en «En Administración» como «Listo para cerrar» y
  no pasa solo a «Por liquidar» (con hitos, sí pasa).
- Pasado a mano («Pasar a Por liquidar» de la cabecera), sale bien en la pestaña «Por liquidar», pero
  en «Todos los abiertos» sigue diciendo «Tarea 1 de 3 · …».
- El botón del panel «Listo para cerrar» dice «Cerrar el asunto», pero lo pasa a «Por liquidar».
- «Liquidar» hoy sí funciona (lo cierra y lo lleva al ARCHIVO): no se toca.

Qué verá la usuaria después:
- Al marcar la última tarea de un asunto de lista de tareas de un tipo que se liquida, el asunto pasa
  solo a «Por liquidar», con el aviso verde «Pasa a Por liquidar.» y «Deshacer», como al marcar el
  último hito. «Deshacer» vuelve a dejar esa tarea sin hacer y el asunto en su pestaña.
- Si después se desmarca una tarea (o se añade una), el asunto que entró solo sale de «Por liquidar»
  y vuelve a «En Administración», como ya pasa con los hitos.
- En la columna de estado de Inicio (todas las pestañas donde salga, y en «Todos los abiertos»), un
  asunto que está en «Por liquidar» dice **«Por liquidar»**, le queden o no tareas o hitos sin hacer.
  Vale para los asuntos de lista de tareas y para los de hitos (añadido con el acuerdo de Francisco).
- El botón del panel «Listo para cerrar» dice lo mismo que el botón de la cabecera: «Pasar a Por
  liquidar» o «Ir a Por liquidar» en estos tipos; «Cerrar el asunto» en los demás.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- Nada de «Liquidar» ni del PDF de la liquidación.
- El aviso «Quedan N tareas sin hacer» no se añade a «Pasar a Por liquidar» (tampoco lo tienen los
  asuntos con hitos).

## Notas técnicas de Claude
- La causa de que no pase solo: `PorLiquidar.pasosPorCargar` (`js/por-liquidar.js`) cuenta el paso
  `listaDeTareas` de la guía como un hito por cargar (`Hitos.pasosQueFaltan` lo da como «añadido»), así
  que `sinNadaPorHacer` siempre dice que queda algo. Arreglo: para un asunto de lista de tareas (lleva
  el hito oculto `listaDeTareas`) no hay pasos por cargar; y en general, quitar de `pasos` los que
  llevan `listaDeTareas` antes de comparar (como hace `Hitos.pasosDeLaGuia`, `js/hitos.js`).
- El aviso al marcar la última tarea: en `js/asunto-sin-hitos.js`, tras `Hitos.marcarGuion(…, { hecho })`
  (línea ~249), llamar a un equivalente de `PorLiquidar.alMarcarHecho` / `alDesmarcar` para tareas: si
  `aQuienLeToca(...).listo`, `pasar(a, { auto: true })` con el aviso y un «Deshacer» que desmarca esa
  tarea y quita el «Por liquidar». Al desmarcar, `alDesmarcar(a)`. Un solo sitio en `js/por-liquidar.js`
  (por ejemplo `alMarcarTarea(a, h, g, hecha)`), sin envolturas.
- El texto «Por liquidar»: `js/estado-hito.js` línea ~86 hoy lo pone solo si `l.listo`; ponerlo
  siempre que `PorLiquidar.estaPorLiquidar(a)`.
- El botón del panel (`js/asunto-sin-hitos.js`, ~línea 94): su texto con `PorLiquidar.textoDelBoton(a)`
  cuando `window.PorLiquidar` existe; sigue pulsando el botón de la cabecera.
- Prueba nueva `pruebas/lista-de-tareas-por-liquidar.mjs` con los puntos de abajo (tipo SEGURO ESCOLAR
  puesto «Sin hitos» con guía de tres tareas, como hizo Claude: `GuiasDelCentro.guardarPasos` con un paso
  `listaDeTareas`, y el asunto rehecho con `AsuntoSinHitos.crear(clave, 'SEGURO ESCOLAR')`). Repasar
  `por-liquidar`, `por-liquidar-al-cambiar-tipo`, `asunto-sin-hitos`, `asunto-sin-hitos-en-inicio` y
  `espera-en-la-tarea`.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La comprobación la hace la prueba nueva:
  1. Con las tres tareas sin hacer, el asunto está en «En Administración» como «Tarea 1 de 3 · …».
  2. Marcar las tres: sale «Pasa a Por liquidar.» con «Deshacer»; el asunto está en la pestaña «Por
     liquidar», no en «En Administración», y en «Todos los abiertos» su estado dice «Por liquidar».
  3. «Deshacer»: la tercera tarea vuelve a estar sin hacer y el asunto vuelve a «En Administración».
  4. Volver a marcarla y después desmarcar una: sale de «Por liquidar» y vuelve a «En Administración».
  5. Con tareas sin hacer, «Pasar a Por liquidar» de la cabecera: en «Todos los abiertos» dice «Por
     liquidar» (no «Tarea 1 de 3»). Un asunto con hitos pasado a mano con hitos sin hacer, igual.
  6. Con todas hechas y fuera de «Por liquidar», el botón del panel dice «Pasar a Por liquidar»; en un
     asunto de lista de tareas de un tipo que no se liquida, «Cerrar el asunto».

## Qué mirar al terminar
- Claude, en la app real o en la copia de pruebas con Chrome: los puntos 2, 3 y 5 de arriba.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
