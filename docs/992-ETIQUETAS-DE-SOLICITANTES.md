# 992 — Etiquetas de los solicitantes de plaza

**Título llano:** Etiquetas de los solicitantes de plaza
**Para qué:** que en Etiquetas se pueda elegir a los solicitantes de plaza que no llegaron a matricularse (uno a uno o todos los de un curso a la vez) e imprimir su etiqueta para la carpeta donde se archiva su solicitud; y que el buscador encuentre siempre a todo el alumnado, diciendo de cada uno en qué situación está.

**Tamaño:** mediana (prueba de diseño, versión corta). Sin pantalla de prueba. Pasa el revisor de `CLAUDE.md` («El revisor»), porque cambia lo que encuentra el buscador y añade un criterio al filtro. Urgente por decisión de Francisco (lo escribe en su aviso).

## Lo que escribió Francisco
- Aviso de usuario (idea 992, 16-dic-2026 09:51, pantalla Herramientas, perfil Administración), tal cual: «Sería muy conveniente y urgente poder imprimir etiquetas de solicitantes de plaza que no han sido finalmente admitidos en el centro para poder crear la carpeta para archivar su solicitud.»
- 16-dic-2026, a la propuesta de una casilla «Incluir solicitantes»: «Y si en vez de incluir un nuevo check, hacemos que la herramienta haga una busqueda (al menos entre el alumnado (matriculado, antiguo y solicitante) y que nos muestra su status? ¿Qué inconveniente tendría esto?»
- 16-dic-2026: eligió la opción **1** (buscador con todo el alumnado y su situación, más el criterio «Solicitantes de plaza para el curso» en el filtro, sin casilla nueva) y la opción **2** (la etiqueta del solicitante sale con el diseño «Alumno» que ya existe; ningún diseño nuevo). Aprobó las tres líneas de lo que cambia con «Sí».

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)
Un solicitante es la persona dada de alta a mano con «Alta de solicitante». Cuando se matricula y aparece en el listado de Séneca, la app deja de tratarla como solicitante; así que quien sigue como solicitante no ha llegado a matricularse. La app no guarda si se le denegó la plaza. Hoy Etiquetas no deja elegir a ningún solicitante, ni con «Incluir antiguos» (regla de la fila 974).

Después de esta tarea, en Etiquetas › A quién (pestañas «Alumnado» y «Tutores legales», que comparten selección):

- **El buscador «Buscar a una persona…» encuentra siempre a todo el alumnado**: matriculado, antiguo y solicitante, **sin marcar ninguna casilla**. Busca como hoy (apellidos, nombre o Nº de identificación escolar, desde 3 letras, hasta 10 resultados).
- **Cada resultado lleva su situación en gris**, con una sola cosa por nota:
  - matriculado: su unidad, como hoy («1º ESO A»);
  - antiguo: como hoy, «antiguo · última matrícula 2024-25 · 4º ESO B», con «(trasladada)» o «(anulada)» cuando toque;
  - solicitante: «solicitante · plaza para 2026-2027 · pide 1º ESO» (sin «· pide …» si no tiene curso solicitado; sin «· plaza para …» si no tiene curso de la plaza ni de alta).
- **Orden de los resultados:** primero los matriculados, después los solicitantes y al final los antiguos; dentro de cada grupo, por apellidos, como hoy. Así lo de cada día sigue saliendo arriba.
- Quien se elige con el buscador **entra en la lista y en la hoja aunque «Incluir antiguos» esté sin marcar** (un antiguo elegido así no desaparece de la lista, ni del contador, por tener la casilla sin marcar).
- **«Pegar una lista»** reconoce también a los solicitantes (por nombre o por Nº de identificación escolar), siempre, sin casilla. A los antiguos, como hoy: solo con «Incluir antiguos» marcada.
- **Criterio nuevo en el filtro: «Solicitantes de plaza para el curso».** Está siempre disponible en Etiquetas (no depende de ninguna casilla). Se escribe y se elige de la lista de cursos que tienen solicitantes, escritos con los años enteros («2026-2027»). Elegido, mete a la vez a todos los solicitantes de ese curso que no se han matriculado. Después se pueden desmarcar en la lista como a cualquiera. Un solicitante sin «Plaza para el curso» (dado de alta antes de la fila 868) cuenta en el curso de su «Curso de alta».
- **«Incluir antiguos» se queda como está**, y solo afecta al filtro y a la lista pegada: que un filtro como «1º ESO A» no mezcle a alumnado de cursos pasados.
- **La etiqueta del solicitante** sale con los diseños de siempre. Con el diseño «Alumno» lleva sus apellidos y nombre y su Nº de identificación escolar; el renglón de la unidad sale en blanco, y si no tiene Nº de identificación escolar, también ese renglón. **No hay diseño nuevo.**
- Un solicitante no tiene dirección ni tutores en la app: con «Sobre» sale el aviso de siempre de quien no tiene dirección, y en «Tutores legales» sale con el aviso «Sin tutores», como cualquier alumno sin tutores.
- El contador «N personas · N etiquetas» cuenta también a los solicitantes elegidos. «Empezar de cero» los quita, como a cualquiera, y quita el criterio nuevo. Al volver a abrir Etiquetas, el criterio nuevo y los solicitantes elegidos se recuerdan como el resto del trabajo a medias.
- **No desaparece nada** de la pantalla.

## Pantalla de prueba
- Sin pantalla: no cambia de sitio nada; se añade un criterio al filtro y cambia lo que encuentra el buscador. Lo que verá Francisco está escrito arriba y es lo que aprobó.

## Qué NO se hace en esta tarea
- Ningún diseño de etiqueta nuevo (Francisco eligió el diseño «Alumno»).
- Ninguna casilla nueva («Incluir solicitantes» se descartó al proponer Francisco el buscador).
- Ningún dato nuevo en «Alta de solicitante» (dirección, tutores, si se le denegó la plaza).
- Ningún cambio en el reparto entre terceros, en «Añadir varios relacionados» ni en «Nuevo asunto»: el criterio nuevo y el buscador ampliado son solo de Etiquetas.
- Ningún cambio en cómo se calcula quién es solicitante o antiguo (`js/datos-alumnado.js`).

## Notas técnicas de Claude
- `js/etiquetas-pantalla.js`, `cargarDatos` (~línea 173): hoy guarda `E.matriculados` y `E.antiguos` (antiguos = `!p.matriculado && !p.solicitante`, fila 974). Añadir `E.solicitantes = lista.filter(p => p.solicitante)` (ya los marca `anadirSolicitantes` de `js/datos-alumnado.js`, con `solicitante: true` y sus `campos`), como copias solo de Etiquetas si hace falta una marca o la nota (igual que `I.paraEtiquetas` para los antiguos; no tocar el objeto de `Datos`).
- `js/etiquetas-pantalla-calculo.js`, `buscarPersonas` (~línea 196): el pajar del alumnado pasa a ser `E.matriculados ∪ E.solicitantes ∪ E.antiguos`, sin mirar `conAntiguos()`. Orden: grupo (0 matriculado, 1 solicitante, 2 antiguo) y después por nombre normalizado; recortar a 10 tras ordenar. La nota del solicitante, en una función como `notaAntiguo` (`notaSolicitante`): curso de la plaza con `AltaSolicitante.textoDeCurso(campos['Plaza para el curso'] || campos['Curso de alta'])` (de `js/alta-solicitante-reglas.js`; mirar que esté exportada; si no, exportarla sin cambiar lo demás) y `campos['Curso solicitado']`.
- `candidatas()` y `visible(p)` (~líneas 73 y 103): lo añadido con el buscador (`E.anadidas`) tiene que verse siempre, aunque sea antiguo y la casilla esté sin marcar. Hoy `visible` lo ocultaría: limitar ese filtro a lo que viene del filtro o de la lista pegada.
- Lista pegada de Etiquetas (`hacerPegado`, `js/etiquetas-pantalla-vista.js` ~línea 212, llamada con `E.base || I.alumnadoElegible()`): pasarle también `E.solicitantes` siempre. Si `js/lista-pegada.js` manda hoy al solicitante a «dudosas» («ya no matriculado este curso», ~línea 150), en Etiquetas debe tratarlo como encontrado y con su nota de solicitante; en las demás pantallas, igual que hoy.
- Filtro (`js/repartir-filtro.js`, `crear(…, { sinLista: true, antiguos: E.antiguos })`): opción nueva `solicitantes: E.solicitantes` que solo pasa Etiquetas; añade el criterio de tipo `plaza` («Solicitantes de plaza para el curso», `CajaConSugerencias` como `rf-curso`, con los cursos que existan entre los solicitantes, en orden). `f.universo()` incluye a los solicitantes solo cuando hay un criterio `plaza`; un criterio `plaza` solo lo cumplen solicitantes con ese curso; combinado con unidad, nivel o enseñanza, nadie (todos los criterios deben cumplirse). La pastilla del criterio sigue `textoCond`. Sin la opción (reparto), nada cambia.
- Trabajo recordado (`restaurar`, `js/etiquetas-pantalla.js` ~línea 113): hoy se filtran las condiciones de tipo `curso` si no está la casilla de antiguos; las de tipo `plaza` se conservan siempre. Las claves de persona de los solicitantes (`clave(p)`: Nº de identificación escolar o nombre normalizado) tienen que poder restaurarse: incluir `E.solicitantes` en el índice que usa `restaurar` (~líneas 105 y 123).
- `EtiquetasDatos.valores(p, 'alumnado')` con un solicitante: `unidad` vacía y `escolar` = `p.id`. Comprobar que no rompe con `campos` sin columnas del RegAlum (dirección, tutores): debe dar vacío, no fallar.
- `PersonasFamilias.indice` y `EtiquetasTutores.indice`: no hace falta meter a los solicitantes (no tienen tutores ni dirección); comprobar que un solicitante elegido no rompe `familias` ni la pestaña «Tutores legales» (sale «Sin tutores»).
- Tope de 400 líneas por fichero: `js/etiquetas-pantalla-calculo.js` tiene 294 y `js/repartir-filtro.js` 281. Si alguno se acerca al tope, lo nuevo va en un fichero nuevo (por ejemplo `js/etiquetas-solicitantes.js`, apuntado en su `js/cargar-piezas-N.js`).
- Datos de la copia de pruebas (`js/demo/datos-ficheros.js` ~línea 98): hoy hay un solo solicitante («Aspirante Escrito, Paula», con «1º ESO» en «Curso de alta», de antes de la fila 868). Añadir la cabecera completa (`Plaza para el curso`, `Curso solicitado`) y al menos: dos solicitantes con plaza para el curso de hoy (uno con Nº de identificación escolar y otro sin él), uno con plaza para el curso siguiente, y uno que comparta apellido con un matriculado y con un antiguo (para el orden del buscador). Si el juego grande (`?grande=1`) lleva solicitantes, igual; apuntar los casos en `docs/CASOS-DE-PRUEBA.md`.
- Pruebas existentes a pasar: `npm test -- etiquetas repartir lista-pegada solicitante`. Prueba nueva `pruebas/etiquetas-solicitantes.mjs`, con datos inventados: buscador sin casilla (salen los tres tipos, con su nota y en su orden), elegir un antiguo sin casilla y que siga en la lista, lista pegada con un solicitante, criterio «Solicitantes de plaza para el curso», etiqueta «Alumno» de un solicitante con y sin Nº, trabajo recordado y «Empezar de cero».
- Reglas de negocio: ya están puestas en `docs/reglas-negocio/inicio-tablon-etiquetas.md` (la del alumnado antiguo cambió en el buscador). Novedades visibles: línea al principio de `js/novedades.js`. Contexto: poner al día `docs/contexto/ETIQUETAS.md` (sustituyendo la línea de la fila 950 sobre el buscador) y la línea de Etiquetas de `docs/contexto/QUE-ESTA-HECHO.md` si la hay.

## Casos
- Francisco escribe «Gar» con la casilla de antiguos sin marcar: salen primero los García matriculados, después una García solicitante («solicitante · plaza para 2026-2027 · pide 1º ESO») y al final un García antiguo («antiguo · última matrícula 2024-25 · 4º ESO B»).
- Elige en el filtro «Solicitantes de plaza para el curso» › «2026-2027»: entran los solicitantes de ese curso; desmarca a una que sabe que sí fue admitida (su matrícula aún no ha llegado del listado de Séneca); imprime con «Alumno».
- Un solicitante sin Nº de identificación escolar: la etiqueta «Alumno» lleva solo su nombre.
- Un solicitante dado de alta antes de diciembre, sin «Plaza para el curso»: sale en el criterio bajo el curso de su «Curso de alta».
- Una solicitante que se matricula: al llegar en el listado de Séneca deja de salir como solicitante y sale como matriculada, con su unidad.
- Con el criterio de solicitantes y además «Toda una unidad»: no sale nadie (un solicitante no tiene unidad).

## Cómo lo comprueba el segundo revisor
- Con «Incluir antiguos» sin marcar, el buscador encuentra a un matriculado, a un solicitante y a un antiguo que comparten apellido, en ese orden, cada uno con su nota gris.
- La nota del solicitante dice «solicitante · plaza para 2026-2027 · pide 1º ESO» (o lo que traigan sus datos).
- Un antiguo elegido con el buscador, con la casilla sin marcar, se queda en la lista y cuenta en el contador.
- «Pegar una lista» con el nombre de un solicitante lo reconoce, sin casilla.
- El filtro ofrece «Solicitantes de plaza para el curso» sin marcar nada; con «2026-2027» salen solo los solicitantes de ese curso; los de otro curso, no.
- Con la casilla de antiguos sin marcar, «Toda una unidad» sigue sin traer antiguos (no cambia).
- La etiqueta «Alumno» de un solicitante lleva su nombre y su Nº de identificación escolar, con el renglón de la unidad en blanco; sin Nº, solo el nombre.
- En «Tutores legales», un solicitante elegido sale con «Sin tutores»; con «Sobre», con el aviso de sin dirección. Nada se rompe.
- Cerrar y volver a abrir Etiquetas conserva el criterio y los solicitantes elegidos; «Empezar de cero» los quita.
- El reparto entre terceros (Nuevo asunto, Añadir varios relacionados) sigue igual: sin criterio nuevo y sin solicitantes en su filtro.
- La app no hace nada que el texto no pida (ningún diseño nuevo, ninguna casilla nueva).

## Qué mirar al terminar
- En Etiquetas, escribe tres letras del apellido de un solicitante real y mira que sale con «solicitante · plaza para …» en gris.
- En el filtro, elige «Solicitantes de plaza para el curso» con el curso que quieras archivar y mira que salen todos los que no se matricularon.
- Imprime una hoja con el diseño «Alumno» en las hojas de etiquetas del instituto [solo en: instituto].

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Revisor (16-dic-2026): APROBADA, los 11 puntos y las tres fijas BIEN. No lo ha podido ver: el reparto de un PDF en trozos. Observación suya: en «Añadir varios» de Nuevo asunto, la lista pegada manda al solicitante a «ya no matriculado este curso»; no es parte de esta fila (`js/lista-pegada.js` no se ha tocado).
- «Plaza para el curso» vacía cuenta por «Curso de alta». La copia de pruebas tiene además a «Quintana Vega, Elena» (de `datos-problemas.js`) como solicitante sin plaza.
