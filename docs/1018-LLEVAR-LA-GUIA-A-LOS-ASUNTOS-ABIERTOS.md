# 1018 — Llevar la guía a los demás asuntos abiertos del tipo

**Título llano:** Llevar los cambios de la guía a los asuntos que ya están abiertos
**Para qué:** que, después de cambiar la guía de un tipo desde un asunto (por ejemplo, ponerle una acción a una tarea), se pueda poner al día de una vez el resto de asuntos abiertos de ese tipo, sin entrar en cada uno.

## Lo que escribió Francisco
18-dic-2026: «He creado 12 asuntos del mismo tipo para alumnos diferentes. Tenía creada una guía en la que cada tarea era solo texto. Ahora he cambiado la guía en uno de ellos, poniéndole una acción, pero en el resto de asuntos vivos no se ha cambiado la tarea con ese cambio en la guía. ¿Es que no se puede hacer?»
Después de ver que hoy la app lo hace así a propósito (decisión suya del 11-dic-2026, tema 921), pidió: «Sí, prepara la fila con esa opción de propagación».

## Lo que entendió Claude (por confirmar con Francisco al verlo)
- **Cambia una regla de Francisco del 11-dic-2026.** Hoy: «lo escrito con “Guía” encendido vale para ese asunto y para los que nazcan después; los demás asuntos abiertos no cambian». Ahora: sigue siendo así **por defecto** (guardar un cambio nunca toca otros asuntos), pero hay una **opción aparte, que pulsa la persona**, para llevar la guía a los demás asuntos abiertos del tipo.
- **Dónde está.** En un asunto de lista de tareas con «Guía» encendida, junto a la línea «Guía encendida: ves la guía entera de <TIPO>…», un botón **«Llevar la guía a los demás asuntos abiertos»**. Con «Guía» apagada, el botón no sale. En «solo consultar» y para un directivo, tampoco.
- **No depende de haber cambiado algo hace un momento.** El botón lleva la guía **tal como está guardada ahora**. Así vale también para los 12 asuntos de Francisco, cuya guía ya estaba cambiada antes de que esta opción existiera: entra en uno, enciende «Guía», pulsa el botón.
- **Antes de hacerlo, una ventana de confirmación** que dice cuántos asuntos se van a tocar: «Hay <N> asuntos abiertos de <TIPO> aparte de este. Se pondrán al día sus tareas sin hacer con la guía de ahora (la frase, la acción, el «Cuándo se hace» y el orden). Las tareas ya hechas no se tocan, ni las que son «solo aquí» de cada asunto. Se añaden las tareas que les falten. Con dos botones: **«Llevar la guía»** y **«Ahora no»**. Si no hay otros asuntos abiertos del tipo, el botón sale apagado con la nota «No hay más asuntos abiertos de este tipo».
- **Qué se pone al día en cada asunto: exactamente lo mismo que hoy se le hace al asunto desde el que se guarda** (`ponerAlDia`): cambia la frase, el rótulo, la acción o ayuda, el «Cuándo se hace» y el orden de las tareas **sin hacer**; quita las que ya no están en la guía y no están hechas; añade las que faltan; una tarea que se borró a mano en ese asunto no vuelve (`tareasConocidas`).
- **Una tarea hecha, marcada «No aplica» o «solo aquí» no se toca nunca.** Tampoco los asuntos cerrados ni archivados.
- **Al terminar,** aviso verde: «La guía ha llegado a <N> asuntos abiertos.»; si alguno no se ha podido poner al día, aviso ámbar con su nombre y el resto queda hecho (lo ya hecho no se deshace). Si en alguno no había nada que cambiar, no cuenta como tocado y el aviso lo dice: «En <M> ya estaba al día.»
- **Dos personas a la vez** (por ejemplo Diego trabajando en uno de esos asuntos): gana el último guardado por tarea, sin perder lo que hizo el otro, igual que ya pasa al escribir la guía.

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba. Los textos de arriba son los que se ponen.

## Qué NO se hace en esta tarea
- Llevar los cambios **solos**, sin pulsar: guardar un cambio de la guía sigue tocando solo ese asunto. Si Francisco lo prefiere automático, será otra fila.
- Una casilla «llevar a los demás» en cada guardado (la regla del 11-dic-2026, «no hay casilla de llevar los cambios a la guía», se mantiene).
- Cambiar nada de la pantalla grande de la guía (sigue con «añadir no es cambiar»).
- Elegir a qué asuntos sí y a cuáles no: va a todos los abiertos del tipo.
- Cambiar el comportamiento de los hitos o de los asuntos con hitos.

## Notas técnicas de Claude
- Leer antes `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md`, `docs/922-INTERRUPTOR-GUIA-EN-EL-ASUNTO.md` y las zonas de `docs/reglas-negocio/guias.md` (apartado «Una guía por tipo») y `tareas-del-asunto.md`.
- Hoy: `js/asunto-guia-encendida.js` tiene `ponerAlDia(hh, tareas, a)` (líneas ~124-148) y `cambiarGuia` (~156-179), que guarda con `{ sinLlevar: true }` y pone al día solo este asunto; `claveDeOtros(tipo, propia)` ya da los nombres de los demás asuntos del tipo. Lo nuevo, en una función `llevarALosAbiertos(a)` de ese fichero o, si no cabe en 400 líneas, en un fichero nuevo apuntado en su `js/cargar-piezas-N.js`; **reutilizar `ponerAlDia`, sin copiarla**.
- Leer la guía con `GuiasDelCentro.ponerAlDia()` y `AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipo))`, como `cambiarGuia`. Un solo `Hitos.cambiar` para todos los asuntos (no uno por asunto), y solo los que tengan lista de tareas (`AsuntoSinHitos.hitoDe`). No llamar a `Hitos.llevarGuiaAAbiertos` (es el camino de los hitos y de la pantalla grande).
- Cuidado con el segundo argumento `a` de `ponerAlDia` (`AyudasTarea.anotarBase(a, hh)`, «cuántos documentos había al llegar la ayuda»): para cada otro asunto hay que pasarle **su** asunto, no el actual. Comprobar en `js/ayudas-tarea.js` qué necesita y, si hace falta, buscar el asunto por su nombre en `Gestor.asuntos()`.
- «Asuntos abiertos»: los que da `claveDeOtros` (comprobar que deja fuera los cerrados y archivados; si no, filtrarlos aquí).
- Ventana de confirmación: la de siempre de la app (`U.confirmar` o la que usen las otras ventanas de dos botones), con el trabajando («Poniendo al día…») mientras guarda, como `CuadroTrabajando` de la fila 1016.
- Pruebas (nueva, `pruebas/llevar-guia-a-abiertos.mjs`, o ampliar la de la fila 922): tres asuntos del mismo tipo con tareas de solo texto y uno de otro tipo; en el primero se pone una acción a una tarea con la guía encendida; los otros dos siguen sin ella; se pulsa el botón; **los dos la tienen, el de otro tipo no cambia, una tarea hecha en uno de ellos no cambia, una tarea «solo aquí» no cambia, una borrada a mano no vuelve, un asunto cerrado no cambia**; y una segunda pulsación no cambia nada («ya estaba al día»).
- Demostración y `docs/CASOS-DE-PRUEBA.md`: añadir lo necesario para ver el caso (dos o tres asuntos del mismo tipo). Línea en `js/novedades.js`.
- **Reglas de negocio que esta fila deja puestas al día en el mismo commit:**
  - `docs/reglas-negocio/guias.md`: el apartado «Una guía por tipo»: la línea «No hay casilla de llevar los cambios a la guía» se mantiene; la línea «Lo escrito con “Guía” encendido vale para ese asunto y para los que nazcan después…» pasa a decir que los demás asuntos abiertos no cambian **salvo que la persona pulse «Llevar la guía a los demás asuntos abiertos»**, y que eso toca solo lo sin hacer (18-dic-2026, fila 1018; cambia lo del 11-dic-2026, tema 921). Mirar también «Una tarea suelta que sobra en un asunto se borra en ese asunto».
  - `docs/reglas-negocio/tareas-del-asunto.md` y `docs/contexto/HITOS-Y-GUIAS.md`: si dicen que los demás asuntos abiertos no se tocan, ponerles lo mismo.
  - `docs/921-LA-GUIA-DESDE-EL-ASUNTO.md` («Lo acordado», «Al guardar… Los demás asuntos abiertos no cambian») y `docs/922-INTERRUPTOR-GUIA-EN-EL-ASUNTO.md` («Los demás asuntos abiertos del tipo no cambian en nada»): añadir debajo una línea «Desde el 18-dic-2026 (fila 1018) hay un botón que los pone al día a petición; ver `docs/1018-…`». No borrar lo escrito: es historia.
  - `docs/CONTEXTO-CORTO.md`: solo si habla de esto.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor. La sesión compara lo hecho con esta instrucción y lo escribe abajo.

## Qué mirar al terminar
- Lo mira Claude en la copia de demostración: con tres asuntos del mismo tipo, poner una acción a una tarea desde uno con «Guía» encendida; entrar en otro, ver que sigue sin ella; en el primero pulsar «Llevar la guía a los demás asuntos abiertos» y confirmar; en el otro la tarea ya tiene su acción, y lo que estaba hecho sigue como estaba.
- Francisco, con sus 12 asuntos: entrar en uno, encender «Guía» y pulsar el botón; abrir otro y ver la acción. (Esto lo hace él; no es un paso que bloquee la fila.)

## Revisión y respuestas durante el trabajo
(Lo escribe la sesión que programe la fila.)
