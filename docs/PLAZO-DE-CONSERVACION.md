# Fila 136 — Cuánto tiempo se guarda cada asunto

Sale del análisis crítico del 24-sep-2026 (proyecto de Claude, `Analisis-critico-2026-09-24.md`,
Parte 2, «lo que falta», punto 2). Diseño cerrado con Francisco el 24-sep-2026.

Hoy un asunto archivado se guarda para siempre. La ley de protección de datos pide no guardar
datos personales más de lo necesario. La Junta publica tablas de valoración con los plazos de
conservación de cada serie de documentos. Cada tipo de asunto llevará su plazo, y la aplicación
avisará. **Nunca borra nada sola.**

## Reglas de esta fila

- **No leas el repositorio entero.** Lee `docs/CONTEXTO.md`, el hijo de `docs/contexto/` que se
  cita y los ficheros de la lista. Si con `grep` aparece otro fichero que haga falta tocar, tócalo y
  apúntalo en la documentación.
- **Cambios quirúrgicos.** No reescribas ficheros enteros. Lo nuevo va en ficheros nuevos y
  pequeños (menos de 400 líneas), enganchados por un punto previsto, no envolviendo.
- Sube directamente a `main`, sin pull request (o según la nota de la cola si la sesión no puede).
  Dos subidas como mucho (regla 13 de la cola).
- **Una sola tanda de pruebas al final**, con la batería completa en verde.
- Todo guardado de `_GESTOR` por `ColaGuardado`. Todo fallo accesorio, en ámbar, sin parar lo
  principal.
- Al terminar: `docs/COLA.md`, `docs/CONTEXTO-CORTO.md`, el hijo de `docs/contexto/` que toque,
  `docs/contexto/FICHEROS-DEL-REPOSITORIO.md` y `docs/HISTORIA.md`, sustituyendo lo viejo.

Contexto: `docs/contexto/ASUNTOS-ARCHIVO.md`, `docs/contexto/CAMPOS-Y-TIPOS.md`.

## Ficheros que se tocan

- `js/ajustes-tipo.js` (el campo del tipo)
- `js/archivo-indice.js` (la fecha de archivo en cada entrada)
- `js/ajustes-mantenimiento.js` (el aviso), `js/avisos.js` si los avisos viven ahí
- `js/papelera.js` (mandar un archivado a la papelera, reutilizando lo que ya hay)
- Nuevo `js/conservacion.js`, `index.html`
- Prueba nueva: `pruebas/plazo-de-conservacion.mjs`

## 1. El dato

(Puesto al día en la fila 845, `docs/845-PLAZO-DESDE-EL-FIN-DEL-TRAMITE.md`: las tablas de valoración de la Junta cuentan
desde el **final de la tramitación**, no desde el día en que se pulsa «Cerrar el asunto», y no se puede eliminar nada sin
tabla aprobada ni sin la autorización de la Comisión Andaluza de Valoración de Documentos, Ley 7/2011 art. 18.)

- En `tipos.json`, cada tipo puede llevar `conservarAnios` (entero) y `tablaValoracion` (texto corto, p. ej. «TV 23»).
  **Solo avisan los tipos con años Y con tabla.** Sin tabla de valoración aprobada, los asuntos de ese tipo no se pueden
  eliminar y no avisa nunca.
- En Ajustes de un tipo: «Conservar ___ años desde el fin del trámite» y «Tabla de valoración: ___», con la nota y el
  enlace: «Plazos de referencia: tablas de valoración de la Junta de Andalucía»
  (`https://www.juntadeandalucia.es/organismos/culturapatrimoniohistoricoydeporte/areas/cultura/archivos/cavad/tablas-valoracion.html`).
- Cada asunto cerrado lleva `finTramite` (AAAA-MM-DD) en su ficha y en su entrada del índice (`js/conservacion-fin-tramite.js`):
  el día más reciente de lo enviado (`enviado.cuando`), la fecha de registro y la fecha de sus documentos, sin pasar del
  cierre; sin ninguno, el día del cierre; sin cierre, la fecha del nombre de la carpeta, «aprox.». Se calcula al cerrar,
  se puede corregir con el lápiz de la ficha (`finTramiteAMano: true`: ya no se toca, ni al reabrir y volver a cerrar) y a
  los que ya estaban cerrados se lo pone una pasada de fondo, una sola vez por ordenador
  (`js/conservacion-fin-tramite-pasada.js`, `localStorage` `gestor-fin-tramite-pasada-v1`).
- La ficha del asunto cerrado puede llevar `conservarHasta` (AAAA-MM-DD), que manda sobre el cálculo, y, tras eliminarlo,
  `eliminacionAutorizada: { dia, ref, quien }`.

## 2. El aviso

- Al entrar, una vez al día como mucho, `js/conservacion.js` recorre el índice del ARCHIVO.
- Un asunto ha cumplido su plazo si `finTramite + conservarAnios` (o `conservarHasta`) es anterior a hoy y su tipo tiene tabla.
- Si hay alguno: tarjeta en Ajustes › Problemas, «N asuntos cerrados han cumplido su plazo de conservación», con la
  frase «Para eliminarlos hace falta la autorización de la Comisión Andaluza de Valoración de Documentos».
- Dentro, la lista: nombre, tipo, fin del trámite, tabla y plazo cumplido, con casilla para elegir varios. Dos botones:
  - **«Eliminar con autorización…»** (`js/conservacion-eliminar.js`): pide el día de la autorización y su número o
    referencia (los dos obligatorios; sin ellos no deja aceptar). Manda los elegidos a la papelera con su carpeta, y apunta
    en cada ficha la autorización; la papelera dice «Eliminación autorizada el dd/mm/aaaa · <ref>». (Antes era «Mandar a la
    papelera».)
  - **«Conservar más tiempo…»**: pide cuántos años y apunta `conservarHasta` en su ficha.
- Nunca se borra nada sin pulsar.

## 3. La prueba

Tipo con 4 años, asunto archivado hace 5 → sale en el aviso; con `conservarHasta` en el futuro →
no sale; tipo sin plazo o sin tabla → nunca sale; «Eliminar con autorización…» lo deja en la papelera, no borrado (pruebas `plazo-de-conservacion` y `plazo-fin-tramite`).
