# 1004 — Reconocer a la misma persona cuando cambia de documento

**Título llano:** Que la app sepa que es la misma persona cuando pasa de NIE a DNI
**Para qué:** que una persona del personal o un tutor legal que cambia de documento no se convierta en una persona nueva: sus carpetas toman el número nuevo, su historia y su casilla Hombre/Mujer la siguen, y queda apuntado el cambio.
**Partes:** 1) Los cambios de datos de los tutores legales (fila 1003). 2) Reconocer a la misma persona cuando cambia de documento (esta fila).

## Lo que escribió Francisco

Tema 1002 (reflexión del 16-dic-2026):

> 1000 · Reconocer como la misma persona a quien cambia de documento (de NIE a DNI): hoy la app la vería como una persona nueva y su carpeta cambiaría de número

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)

**El problema, con un caso.** María Ruiz Benítez, madre de Ana López Ruiz, figuraba con el NIE Y1234567X; su carpeta del ARCHIVO es «Ruiz Benítez, María 567X». Obtiene la nacionalidad y Séneca la trae con el DNI 45123456K. Hoy la app la ve como una tutora nueva: la carpeta vieja se queda así, un asunto nuevo crearía «Ruiz Benítez, María 456K» aparte, y su casilla Hombre/Mujer y su historia se quedan con el documento viejo. Con el personal pasa igual. Con el alumnado no (su carpeta va por el Nº escolar; su línea de documento la hace la fila 1003).

**Cuándo la app reconoce la pareja sola**, al llegar un listado nuevo de Séneca (por el Centro de datos o subido a mano):
- **Tutores legales:** en el listado de alumnado, un mismo alumno (mismo Nº escolar) tiene en el mismo puesto (tutor 1 o tutor 2) a una persona con el mismo nombre (sin contar mayúsculas, tildes ni espacios) pero otro documento; el documento viejo ya no aparece en el listado y el nuevo no aparecía antes.
- **Personal:** en el listado de personal desaparece una persona y aparece otra con exactamente el mismo nombre (sin contar mayúsculas, tildes ni espacios) y otro documento. Solo si hay una sola así.

**Qué hace con la pareja:**
- **Tutor sin carpetas** (ningún asunto abierto ni carpeta en ARCHIVO › TUTORES LEGALES): la une sola, sin aviso, y apunta la línea «documento: Y1234567X → 45123456K · lo trajo Séneca».
- **Personal (siempre) y tutor con carpetas:** aviso ámbar en Inicio, en los dos ordenadores: «Ha cambiado el documento de Ruiz Benítez, María». Al pulsarlo:

        ¿Es la misma persona?
        ─ Antes:   Ruiz Benítez, María · NIE Y1234567X
        ─ Ahora:   Ruiz Benítez, María · DNI 45123456K
        ─ Carpetas que toman el número nuevo:
                   251020 A25-0412 CONSEJO ESCOLAR Ruiz Benítez, María 567X
                   ARCHIVO › TUTORES LEGALES › Ruiz Benítez, María 567X
        [Es la misma persona]   [Son personas distintas]   [Ahora no]

  - «Es la misma persona»: renombra esas carpetas para que terminen en el número nuevo (como «Adelante» en el cambio de nombre: abiertos y carpeta del ARCHIVO, juntándola si ya existe la nueva; los cerrados de dentro no se tocan), apunta la línea de documento en su ficha y lleva al documento nuevo su casilla Hombre/Mujer y las líneas de su historia. Quita el aviso en los dos ordenadores. Aviso verde al terminar.
  - «Son personas distintas»: quita el aviso, no une nada y no vuelve a proponer esa misma pareja.
  - «Ahora no»: cierra; el aviso sigue.
  - Sin carpetas que cambien (personal sin asuntos), la ventana dice «No tiene carpetas que cambien.» en lugar de la lista.
  - Ocupado, «Lo está aplicando …», «faltan N carpetas» y «solo consulta» (ventana sin botones): igual que el aviso del cambio de nombre.

**A mano.** En la ficha de una persona del personal y en la de un tutor legal, en «Personas y empresas», un botón «Es la misma persona que…» (no sale en «solo consulta»). Abre una casilla que busca escribiendo entre las personas de su misma clase (no sale ella misma). Al elegir una, se abre la misma ventana, con la elegida en «Antes» y la de la ficha en «Ahora», y los botones «Es la misma persona» y «Cancelar». «Es la misma persona» hace lo mismo que en el aviso, con la línea «documento: … → … · unido a mano por <quien>». Sirve para los casos que la app no reconoce sola (por ejemplo, cambia el documento y a la vez la forma de escribir los apellidos).

**Lo que se pierde (aceptado):** un tutor sin carpetas que cambia de documento y de nombre a la vez no se une solo; se puede unir a mano.

## Pantalla de prueba
- No se pidió: Francisco aprobó el 16-dic-2026 el boceto de la ventana de arriba.

## Qué NO se hace en esta tarea
- Detectar cambios de nombre o sexo de los tutores y la línea de documento del alumno (fila 1003).
- Unir personas de categorías distintas (por ejemplo, un tutor que es también del personal).
- Renombrar asuntos cerrados o documentos ya hechos.

## Notas técnicas de Claude
- **Necesita la fila 1003** (la comparación de tutores al llegar el listado y la etiqueta `documento` de `textoDeCambios`): esta fila no las programa otra vez.
- **Emparejar (puro, con prueba sin navegador):** en `js/cambios-de-datos.js` o un fichero nuevo, `parejasDeDocumento(listaAntes, listaDespues, categoria)`:
  - PERSONAL: desaparecidos = números de antes que no están después; aparecidos = al revés; pareja si exactamente un desaparecido y un aparecido tienen el mismo `igual(nombre)`.
  - TUTORES LEGALES: con `Datos.tutoresDe` por alumno (clave Nº escolar) y `numero` del tutor; pareja si mismo alumno y mismo número, `igual(nombre)`, documentos distintos (compactos), el viejo no está en el índice de después y el nuevo no estaba en el de antes. Un mismo tutor visto en varios hermanos da una sola pareja.
  - Se llama desde `CambiosDeDatosDetectar.despues` (ALUMNADO y PERSONAL), después de la comparación de la fila 1003.
- **Guardar:** en `_GESTOR/cambios-de-datos.json` (siempre por `ColaGuardado`), pendientes con `tipo: 'documento'`, `claveAntes`, `claveDespues`, `documentoAntes`, `documentoDespues`, `textoAntes`/`textoDespues` (`App.textoTercero` / `Nombres.terceroTutor`) y lo de siempre (`aplicando`, `faltan`). Nueva lista `distintas: [{ claveA, claveB, quien, cuando }]`: una pareja ahí no se vuelve a proponer. Una pendiente repetida (misma pareja) no se duplica.
- **Unir (una sola función, la usan el aviso, la unión sola del tutor y el botón a mano):** (1) `TerceroRenombrar.preparar`/`aplicar` con `{ categoria, textoAntes, textoDespues }`, como en la fila 998; (2) las líneas de historia con `clave` vieja pasan a la nueva; (3) `Genero.moverClave` de la clave vieja a la nueva (`_GESTOR/sexos.json`; ojo, `Genero.claveDe` usa solo los dígitos del documento); (4) en TUTORES LEGALES, la fila de `_GESTOR/datos/tutores.csv` con el documento viejo pasa al nuevo (por `ColaGuardado`, releyendo dentro, como `TutoresLegales`), sin dejar dos filas; (5) línea `{ dato: 'documento', antes, despues }`, origen `seneca` o `a-mano`. Si el paso (1) se salta carpetas ocupadas, la pendiente queda con `faltan`, como hoy.
- **Aviso y ventana:** en `js/cambios-de-datos-aviso.js` (147 líneas) o un fichero nuevo `js/cambios-de-documento-aviso.js`, con `AvisosLinea.registrar('cambio-doc-<claveDespues>', …)`. Regla común de cuadros (`.capa > .cuadro`). Los tutores sin carpetas se unen al detectar, sin pendiente.
- **Botón a mano:** por `App.trasPintarFicha`, solo en PERSONAL y TUTORES LEGALES, sin envolver; la casilla que busca escribiendo usa `Datos.buscar` sobre la fuente de esa categoría (en tutores, la lista de `TutoresLegales`).
- **Tutor en su asunto:** tras unir, un asunto abierto del tutor debe seguir encontrando a la persona (`Datos.porNumeroDelTexto` de la fila 997 busca por los 4 últimos caracteres: con la carpeta ya renombrada, encaja).
- Ficheros nuevos o tocados por debajo de 400 líneas, en su `js/cargar-piezas-N.js`. Demostración (también la grande): una tutora con asunto abierto y carpeta en el ARCHIVO que pasa de NIE a DNI, un tutor sin carpetas que pasa de NIE a DNI y una persona del personal que pasa de NIE a DNI, más una persona del personal con otro nombre y otro documento para unir a mano; casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. `docs/VOCABULARIO.md`: «Es la misma persona que…». Poner al día `docs/contexto/PERSONAS.md` (o el hijo de tutores), `docs/contexto/QUE-ESTA-HECHO.md`, `docs/CONTEXTO-CORTO.md` y la regla de `docs/reglas-negocio/nuevo-asunto-personas-tipos.md` solo si algo cambia al programar (ya está escrita).

## Cómo lo comprueba el segundo revisor
- En Inicio sale «Ha cambiado el documento de …» para la tutora con carpetas y para la persona del personal; no sale para el tutor sin carpetas.
- La ventana de la tutora enseña «¿Es la misma persona?», Antes con su NIE, Ahora con su DNI, sus dos carpetas (el asunto abierto y la del ARCHIVO) y los tres botones.
- «Es la misma persona»: las dos carpetas terminan en los 4 últimos caracteres del DNI nuevo, el aviso desaparece, sale el aviso verde y la ficha tiene «documento: … → … · lo trajo Séneca».
- En la persona del personal, «Son personas distintas» quita el aviso; volviendo a cargar el mismo listado de prueba, no vuelve a salir.
- «Ahora no» cierra y el aviso sigue.
- El tutor sin carpetas ya tiene en su ficha la línea del documento, sin haber pulsado nada, y en «Personas y empresas» sale una sola vez (no dos tutores).
- Si la persona tenía la casilla Hombre/Mujer marcada o líneas de historia antes, tras unir siguen en su ficha.
- «Es la misma persona que…» en la ficha de la persona del personal de prueba: la casilla busca escribiendo, no ofrece a ella misma, abre la ventana con «Es la misma persona» y «Cancelar»; al unir queda «unido a mano por …».
- En «solo consulta»: no sale el botón «Es la misma persona que…» y la ventana del aviso se abre sin botones.
- No lo puede ver: dos ordenadores a la vez («Lo está aplicando …»); queda en «no lo he podido ver» si no se puede simular con dos pestañas.

## Qué mirar al terminar
- La próxima vez que Séneca traiga a alguien del personal o a un tutor con asuntos con otro documento, el aviso de Inicio y la línea de su ficha.

## Revisión y respuestas durante el trabajo
- (16-dic-2026) Revisor independiente en local: APROBADA, 9 puntos BIEN y 1 NO COMPROBADO (dos ordenadores a la vez, «Lo está aplicando …»). «Son personas distintas» se probó en la misma página, no recargando con el estado guardado (la prueba `documento-nuevo.mjs` sí comprueba que `distintas` impide volver a proponerla).
- Hecho: parejas de personal (nombre exacto, solo si hay una) y de tutores (mismo alumno y puesto), unión sola del tutor sin carpetas, aviso ámbar y ventana con tres botones, botón «Es la misma persona que…» a mano; la unión pasa carpetas, historia, casilla Hombre/Mujer y la fila de `tutores.csv`.
- Dudas para Claude: al unir sale un aviso verde con el recuento de carpetas aunque sea 0 («0 carpetas con el número nuevo» en el personal sin carpetas): no se pedía exactamente. «Tutor/a de Álvaro» en la lista de tutores no es de esta fila.
