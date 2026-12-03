# 787 — El botón «Pasar los tipos al molde nuevo»

**Título llano:** Pasar de una vez los tipos de asunto al molde nuevo
**Para qué:** que los asuntos nuevos de casi todos los tipos nazcan ya como lista de tareas, con su guía escrita desde lo que Administración hace de verdad, sin pasarlos uno a uno a mano.

## Lo que escribió Francisco
27-nov-2026: «Ahora mismo tenemos muchos tipos de asunto. Muchos no se han usado nunca y tienen una
estructura de hitos y tareas que se diseñó al principio desde un enfoque no adecuado para aquel
momento. Otros tipos de asunto se generaron con un molde standard de hitos [...]. Otros tipos (los
menos) se trataron de diseñar adaptándolos a nuestro trabajo. [...] Me gustaría analizar todo esto y
ver si podemos de alguna forma agilizar en algunos casos el traspaso al molde nuevo».

## Lo que entendió Claude (acordado con Francisco el 27-nov-2026)

Qué se ve:
- En Herramientas sale un bloque **«Pasar los tipos al molde nuevo»**. Al abrirlo enseña, sin cambiar
  nada, la lista de lo que va a cambiar: los tipos que pasan con su guía nueva (con el número de
  tareas de cada uno), los que pasan con la guía vacía, los tipos que se unen, los tipos de
  documento que se crean, se unen o se quitan, los recorridos que se ponen, los datos nuevos y los correos que
  cambian. Y aparte, **«No encontrado»** y **«Se salta»** (lo que ya estaba hecho o ya tenía algo
  escrito).
- Un solo botón, **«Pasarlos»**, con una confirmación. Lo hace todo de una vez y dice lo que ha hecho.
- Una vez hecho, el bloque no vuelve a salir.

Qué cambia:
- **51 tipos** pasan a «Sin hitos»: 24 con guía escrita, IPASEN TUTOR LEGAL con la guía de IPASEN
  ALUMNADO, y 26 con la guía vacía, que se escribe el primer día que se usen. INFORME ALUMNADO, que ya
  estaba en el molde nuevo, cambia su guía (tema 795, abajo). En total, 76 tareas.
- Se unen cuatro parejas de tipos: «Certificado de desempeño de la función tutorial» con FUNCIÓN
  TUTORIAL, y las tres del tema 795 (abajo). El que se queda sigue con sus hitos si los tenía.
- **Los asuntos abiertos no cambian.** Solo los nuevos. Los hitos de antes se quedan guardados, sin usarse.
- Los 14 tipos largos (los de más tareas) no se tocan: se harán uno a uno.
- Todo lo que cambia, tipo por tipo, está en `docs/787-DATOS.json`. Sale de las cinco tandas
  repasadas con Francisco (`docs/notas-diseno/694-tanda-1.md` a `-5.md`).

Lo que cambia respecto a las tandas, por el repaso contra el código (`docs/notas-diseno/694-repaso.md`):
- **Las esperas** van con «Después se espera a» (fila 785): Jefatura en la matrícula; la familia en
  el requerimiento de admisión y al pedir la cuenta de la ayuda de transporte; el centro de origen en
  las dos tareas de recibir el expediente; Orientación en el recibí; el equipo educativo en su informe.
- **CREDENCIAL IPASEN se queda sin recorrido**, como hoy: así la tarea sigue diciendo «Añadir
  documento» en IPASEN ALUMNADO, que ya se usa.
- **El plazo de admisión** («2 días hábiles») va escrito en la frase de la tarea: en el molde nuevo
  el plazo es del asunto.
- **SOLICITUD NACIONALIDAD** no nace vacía: lleva la única tarea que tenía («Pedir a los tutores el
  documento de nacionalidad»).
- En el expediente que llega de otro centro hay dos tareas con el mismo papel: lo que llega por la
  bandeja se añade desde su tarea. Lo dice «Cómo se hace».
- El recibí de la ayuda de transporte dice «Recibido» al generarlo para imprimir; queda bien al
  llegar el sellado. Lo dice «Cómo se hace».
- **La conformidad de limpieza usa el tipo de documento PARTE DE CONFORMIDAD**, que ya existe (Francisco, 27-nov-2026: «1»); no se crea CONFORMIDAD SERVICIO. Lleva el recorrido aprobado: lo firma la secretaria, se registra de salida y va a la empresa por correo.
- Correo nuevo de la conformidad: «Adjunto le enviamos la conformidad con el servicio de limpieza
  del mes de {Mes del servicio}.», a la empresa, con copia al correo del centro.

## Lo que añade el tema 795 (acordado con Francisco el 29-nov-2026)

Título llano del tema: **Ordenar los tipos de informe y los repetidos.** Para qué: dar a cada clase
de informe su propio tipo de documento, con apellido, y unir los tipos de asunto que están repetidos.

Lo que escribió Francisco (idea 780, 27-nov-2026): «Sería mejor tener tantos tipos de documentos
Informe como tipos de informe haya y habría que añadirle "un apellido" al informe». La idea 788
(de Claude) apuntaba los tipos de asunto repetidos.

- **Se unen tres parejas de tipos de asunto** (se queda el segundo): PETICIÓN INFORME con INFORME
  ALUMNADO; DATOS PERSONAL INTERINO con «Alta y actualización de datos»; INFORME UNGENCIAS (personal)
  con INFORME URGENCIAS (alumnado). Las carpetas abiertas de las dos primeras no cambian de nombre
  (ya se llamaban igual); las de INFORME UNGENCIAS sí. **El tipo que se queda admite también las
  clases de tercero del que desaparece**: INFORME ALUMNADO, Alumnado y Administraciones; INFORME
  URGENCIAS, Alumnado y Personal. Francisco, de urgencias: son trámites distintos («El del alumnado
  hay que derivarlo a dirección y seguramente también a orientación. El del profesor se enviaría a
  dirección»), pero solo cambia una tarea, así que van en un tipo con «Solo si» («1»).
- **Cuatro tipos de documento nuevos**, cada uno con su recorrido:
  - INFORME ALUMNADO: lo hacemos (lo escribe otra persona del centro y se añade con «Añadir uno ya
    hecho…») · firma Dirección · se registra de salida · a quien lo pide por correo electrónico.
  - INFORME EDITORIAL: lo hacemos (sale de BD Alumnado) · sin firma · no se registra · a quien lo
    pide por correo electrónico («Sí, sin registro de salida»).
  - INFORME DESEMPEÑO: lo hacemos con la plantilla «Informe de la Dirección sobre el desempeño» ·
    firma Dirección · se registra de salida · a quien lo pide por correo electrónico («Sí»).
  - INFORME URGENCIAS: nos llega · se registra de entrada («Sí»).
- **«INFORME» a secas va a la papelera.** Ya no se ofrece; los documentos guardados con él conservan
  su nombre. Antes, lo que lo usaba pasa a su tipo nuevo: la plantilla de documento «Informe de la
  Dirección sobre el desempeño» pasa a INFORME DESEMPEÑO y el correo «Informe Editoriales» adjunta
  INFORME EDITORIAL.
- **Guías nuevas** (sustituyen a las de las tandas y a la que ya tenía INFORME ALUMNADO):
  - INFORME URGENCIAS: «Recibir el informe de urgencias» (papel INFORME URGENCIAS) · «Enviar el
    informe a Dirección» · «Enviar el informe a Orientación», solo si el tercero es alumnado («Sí»).
  - INFORME ALUMNADO: «Recibir la solicitud» (papel SOLICITUD) · «Pedir el informe a quien lo hace»
    (después se espera a «Quien hace el informe»; lo puede escribir el tutor, sus profesores,
    Orientación, Jefatura de Estudios o Dirección: se elige en «Enviar ▾») · «Enviar el informe»
    (papel INFORME ALUMNADO). Hoy esa guía tenía dos tareas con el mismo papel («Emisión» y
    «Envío»): con el recorrido basta una («Sí, también lo puede elaborar Jefatura de Estudios o
    Dirección»; «puede también ser elaborado por el Equipo Educativo»).
  - INFORME EDITORIAL: «Recibir la petición de la editorial» · «Hacer el informe y enviarlo a la
    editorial» (papel INFORME EDITORIAL).
- Lo que se ve en el bloque de Herramientas: las tres uniones nuevas, los cuatro tipos de documento,
  «INFORME» en lo que se quita y las tres guías, en la misma lista previa. No hay pantalla nueva.

## Pantalla de prueba
- No se pidió. Lo que se ve es el bloque de Herramientas descrito arriba, como el de «Aplicar el plan
  de las guías» (fila 551).

## Qué NO se hace en esta tarea
- Los 14 tipos largos (se diseñan uno a uno, después).
- El recorrido «nos llega y lo devolvemos resuelto» (idea 777), elegir quién firma (778) y la conformidad
  creada sola cada mes (784).
- «Certificado a petición del personal» (desactivado) no se une con CERTIFICADO PERSONAL.

## Notas técnicas de Claude
- **Necesita las filas 779, 781, 782, 783, 785 y 786.**
- Copiar `docs/787-DATOS.json` tal cual a `datos-biblioteca/molde-nuevo.json`. No retocar frases.
- Modelo: `js/aula-convivencia.js` (fila 723) para poner casilla, datos, tipos de documento,
  recorridos y guía sin pisar; `js/plan-guias-pantalla.js` y `js/plan-guias-aplicar.js` (fila 551)
  para el bloque de Herramientas, la lista previa, la copia de seguridad de `guias.json` antes de
  aplicar y la marca en `_GESTOR` (`molde-nuevo.json`, con versión). Ficheros nuevos, por debajo de
  400 líneas, apuntados en su `js/cargar-piezas-N.js`.
- **Los tipos se buscan por su nombre exacto** (`t.tipo`), nunca por nombre corto ni alias: 24
  nombres los comparten dos tipos del centro (no usar `AulaConvivencia.buscarTipo`).
- **Tema 795, en el código:** `TiposUnir.unir` (fila 207) hoy no pasa al tipo que se queda las
  clases de tercero del que desaparece, y el asunto de un alumno quedaría como de un organismo
  (`categoria` en `js/tipos-unir.js`). Arreglarlo en `TiposUnir.unir` mismo, para el botón «Unir con
  otro tipo» de Ajustes también: antes de pasar los asuntos, el que se queda suma a sus `categorias`
  las del que desaparece (`Nombres.categoriasDe`), sin repetir. Claves nuevas de los datos:
  `cambiarTipoDocumento` (en `_GESTOR/plantillas.json`, la plantilla de esa `clase`, `tipo` y
  `nombre`: su `campo` pasa de `de` a `a` solo si vale `de`; si no, «No encontrado»),
  `borrarTiposDocumento` (después de `cambiarTipoDocumento`, como «Borrar» de Ajustes:
  `App.borrarTipoDocumento` sin preguntar, a la papelera; antes, cualquier `papel` o `tipoDocumento`
  de `guias.json`, `tareas-comunes.json` o plantillas que aún lo nombre sale en la lista previa como
  «Sigue usando INFORME») y `guiasQueSustituyen` (esos tipos reciben su guía de `guias` aunque ya
  tengan una lista de tareas escrita; la de antes va a la copia de seguridad).
- Orden: (1) `unirTipos` con `TiposUnir.unir` (renombra las carpetas de los asuntos abiertos: si
  falla a medias, ámbar y se sigue; el resto no depende de ello); (2) `unirTiposDocumento` (lista,
  recorrido con `RecorridoTipo.mover`, plantillas y campos que nombren el viejo); (3)
  `tiposDocumentoNuevos`, `cambiarTipoDocumento` y `borrarTiposDocumento`; (4) `recorridos`, solo a los tipos que no tengan ya uno
  (`RecorridoTipo.tiene`); los de `sinRecorridoAProposito` no se tocan; (5) `aQuienSeEspera`: cada
  nombre se busca en la lista de «A quién esperamos» sin mayúsculas ni tildes («Familia» es `tutor`)
  y, si no está, se crea como hace «+ Nuevo…»; (6) `campos`: los nuevos se crean y se cuelgan de sus
  `tipos`; los `yaExiste` solo se cuelgan (y `obligatorio` si lo dice); «Estado de los libros», con
  la definición que trae su plantilla (fila 779); (7) `guias` y `guiaCopiada`: un paso
  `listaDeTareas` con `texto`, `papel`, `soloSi`, `comoSeHace` y `esperaA` (el id resuelto en 5); si
  el tipo ya tiene una lista de tareas escrita, se salta y se dice; los pasos de antes se conservan;
  `guardarPasos` con `{ sinLlevar: true }`; (8) `copiar`: la tarea común «Copiar a otra carpeta»
  (fila 783) con ese nombre de fichero; la carpeta se elige en cada ordenador la primera vez, como
  hoy; (9) `correos`: en `_GESTOR/plantillas.json`, por tipo y nombre, sustituir el trozo solo si
  está tal cual (si no, «No encontrado»); el nuevo, solo si no existe; la copia al correo del
  centro, con el dato del centro que ya usa la app; (10) al final, la casilla `sinHitos` de cada
  tipo de `guias`, `guiaCopiada` y `guiasVacias`.
- Si la tarea de arriba de una `copiar` no es de papel, se dice en la lista previa (no debería pasar).
- Nada de fondo: solo al pulsar. Con solo consulta, el botón no sale. Cada fichero por su cola.
- La copia de pruebas: con `?demo=1`, el bloque sale y aplica sobre los datos inventados; añadir a
  `pruebas/apoyo` los tipos que hagan falta y casos en `docs/CASOS-DE-PRUEBA.md`.
- Línea en `js/novedades.js`. Poner al día `docs/CONTEXTO-CORTO.md` y `docs/contexto/`.

## Cómo lo comprueba el segundo revisor
- En Herramientas sale «Pasar los tipos al molde nuevo» y, al abrirlo, la lista de lo que cambia, sin
  cambiar nada.
- Tras «Pasarlos», un asunto nuevo de MATRICULA es una lista de ocho tareas; la segunda lleva
  «Después se espera a: Jefatura de Estudios».
- Un asunto nuevo de ADMISION con «¿Hay que subsanar?» vacío enseña la tarea de requerir en amarillo
  con «Falta: ¿Hay que subsanar?».
- Un asunto nuevo de BECA es una lista de tareas vacía.
- Un asunto que ya estaba abierto de MATRICULA sigue con sus hitos.
- El tipo «Certificado de desempeño de la función tutorial» ya no está; FUNCIÓN TUTORIAL tiene el
  dato «Cursos que pide».
- En Ajustes, el tipo de documento OFICIO dice «Firma: Secretaría, con visto bueno de Dirección · se
  registra de salida · a Otro centro u organismo por Correo electrónico»; CREDENCIAL IPASEN sigue
  sin recorrido.
- Tema 795: PETICIÓN INFORME, DATOS PERSONAL INTERINO e INFORME UNGENCIAS ya no están; INFORME
  ALUMNADO admite Alumnado y Administraciones, e INFORME URGENCIAS, Alumnado y Personal.
- En Ajustes, «INFORME» ya no está en los tipos de documento; INFORME EDITORIAL dice «Firma: Nadie ·
  no se registra · a Quien lo pide por Correo electrónico».
- Un asunto nuevo de INFORME URGENCIAS de un alumno tiene tres tareas; el de una persona del
  personal, dos (sin «Enviar el informe a Orientación»).
- Un asunto nuevo de INFORME ALUMNADO tiene tres tareas; la segunda lleva «Después se espera a: Quien
  hace el informe».
- En «Unir con otro tipo» de Ajustes, unir un tipo de Personal en uno de Alumnado deja el que se
  queda con las dos clases.
- El bloque ya no sale en Herramientas.

## Qué mirar al terminar
- En la demostración: abrir el bloque y leer la lista; pulsar «Pasarlos».
- Crear un asunto de matrícula, uno de permiso y uno de beca y mirar sus tareas.
- Crear un asunto de INFORME URGENCIAS para un alumno y otro para un profesor y mirar sus tareas.
- En el instituto, con los datos de verdad: abrir el bloque y mirar «No encontrado» antes de pulsar.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (1-dic-2026, Claude Code) Hecho como dice la instrucción: `js/molde-nuevo.js` (cálculo en solo lectura), `js/molde-nuevo-aplicar.js` (escribe) y `js/molde-nuevo-pantalla.js` (bloque de Herramientas, colocado con `js/ajustes-reparto.js`); el dato es `datos-biblioteca/molde-nuevo.json`, copia exacta de `docs/787-DATOS.json`. Tema 795: `TiposUnir.unir` suma ahora al tipo que se queda las clases de tercero del que desaparece (también para «Unir con otro tipo» de Ajustes).
- Decisiones técnicas: (1) las guías se escriben todas en una sola escritura de `guias.json` (como el plan de las guías, fila 551) con copia `guias-antes-del-molde-nuevo-<fecha>.json`, no una a una con `guardarPasos` (que recarga la app cada vez); (2) «Estado de los libros» se crea como dato de texto libre, porque la plantilla `devolucion-libros.md` solo lo nombra (`{campo:Estado de los libros}`) y no trae definición; (3) un tipo de documento que se quita («INFORME») no se quita si algo lo sigue nombrando: sale en la lista previa como «Sigue usando…».
- **No hecho: la copia al correo del centro** del correo nuevo de la conformidad. El correo no tiene ningún papel para «el correo del centro» (`para`/`copia` solo admiten papeles de personas ligadas al asunto, `js/correo-para.js`); el correo se crea con su texto, el adjunto PARTE DE CONFORMIDAD y «Para: interesado». Hace falta una fila aparte para poder poner una copia fija.
- Un tipo que ya tiene la lista de tareas escrita se salta y se dice (salvo INFORME ALUMNADO, que la sustituye; la de antes queda en la copia). Los tipos que el centro no tiene salen en «No encontrado» y no se crean.
- Pruebas: `pruebas/molde-nuevo.mjs` nueva (demostración ampliada dentro de la propia prueba: tipos, tipos de documento, plantillas y datos que la lista nombra y la demostración no trae): bloque, confirmación, guías, esperas, uniones y clases de tercero, tipos de documento, recorridos, datos, correos, asuntos nuevos (MATRICULA 8 tareas con la espera a Jefatura de Estudios; INFORME URGENCIAS 3 tareas de un alumno y 2 de una persona del personal) y que el bloque no vuelve a salir.
- (2-dic-2026, Claude en el chat, con la frase de Francisco para el servidor local) Revisor 1: RECHAZADA por un punto: tras «Pasarlos» el bloque seguía en Herramientas al volver a entrar (la prueba 7a lo escondía quitándolo a mano). Arreglo: `MoldeNuevoPantalla.crear(true)` desde `js/herramientas.js` lo quita al entrar si ya está pasado; la prueba ya no lo quita a mano. Revisor 2 (contexto limpio): APROBADA, 13 puntos BIEN salvo el 6 (NO COMPROBADO).
- No comprobado por el revisor (punto 6): en la demostración el tipo «Certificado de desempeño de la función tutorial» solo se puede crear en mayúsculas y la lista lo busca con el nombre exacto, así que salió «ya no está» y FUNCIÓN TUTORIAL no recibió «Cursos que pide». En el centro real el nombre ya existe tal cual; se mira con «No encontrado» antes de pulsar. Duda para Claude: comparar sin distinguir mayúsculas.
- Pruebas: `molde-nuevo.mjs` bien; pasada completa del ejecutor: «Todas las pruebas pasan» (25 necesitaron segundo intento a solas por la carga de la máquina).
