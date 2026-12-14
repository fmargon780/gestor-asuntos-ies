# Contexto corto — léelo siempre

Se lee en toda conversación y en cada sesión de Claude Code. Es para **decidir**, no para
programar: para eso está `docs/CONTEXTO.md` y sus hijos en `docs/contexto/`. El porqué de las
cosas y el diario están en `docs/HISTORIA.md`. **Máximo 160 líneas y 20 KB** (`docs/METODO-COMUN.md`, 5.5).

## 0. La regla que no se puede olvidar

Al terminar cualquier instrucción de la cola (`docs/COLA.md`):

- Actualizar este documento y `docs/CONTEXTO.md` (o el hijo de `docs/contexto/` que toque)
  **sustituyendo la línea vieja, no añadiendo una debajo**. Si algo deja de ser verdad, se borra.
- Añadir a `docs/HISTORIA.md` lo que merezca recordarse, con su fecha.
- No dejar que este documento pase de 160 líneas ni de 20 KB. La sección 5 es una línea por cosa, sin
  números de fila ni fechas: el detalle vive en `HISTORIA.md` y en el documento de cada fila.

## 1. Lo básico

- Dirección publicada, la única (fila 842, `docs/842-PUBLICAR-EN-UN-SOLO-SITIO.md`): **https://gestor-asuntos-ies.github.io**, abre en el instituto. Fusionar en `main` la publica: la acción `publicar-github.yml` se lanza sola si se toca la app, con cada pieza pedida con `?v=<versión>`. No entra en demostración. Desde un ordenador nuevo, «Carpetas por señalar» (`js/pasar-a-direccion-nueva.js`).
- `asuntos.fmargon.com` y `gestor-de-asuntos.vercel.app` ya solo dicen que la app se ha mudado (`mudada/index.html`). La red del IES las bloquea; de ahí la copia sin internet (`docs/COPIA-SIN-INTERNET.md`), que se queda.
- Repositorio: `fmargon780/gestor-asuntos-ies`, rama `main`, público.
- **Cada dirección es un sitio distinto para el navegador**: al cambiarla hay que volver a
  señalar las carpetas y entrar. Los ajustes del centro viven en `_GESTOR`.
- Dirección de prueba con datos inventados (filas 222, 710 y 713): **https://fmargon780.github.io/gestor-asuntos-ies/** (GitHub Pages; la publica a mano `pruebas-pages.yml`). Solo en demostración; nada se guarda. `?demo=1&auto=1` sigue valiendo en cualquier dirección.

## 2. Francisco y los textos de la app

Francisco no es programador: diseña la app con Claude en el chat. Claude Code no habla con él:
lo que tenga que contarle va en la nota de la fila (`docs/METODO-COMUN.md` 3.A y 6.8).

Auxiliar administrativo del IES Fuente Lucena (Alhaurín el Grande).

- Textos de pantalla en lenguaje llano, sin jerga informática.
- Nada de tareas manuales suyas: si se puede hacer desde la app, se hace desde la app.
- Trabaja en un Chromebook Plus, en el navegador. En el trabajo tiene un monitor ancho.
- No trabaja solo: su compañero administrativo también usa la aplicación.
- Textos de pantalla: siempre con las palabras de `docs/VOCABULARIO.md`.

## 3. Qué es esto, y qué no

Es **el gestor de asuntos del centro**: crea, nombra y archiva las carpetas de cada gestión
administrativa, en el Drive de la cuenta común de Administración (desde el 12-nov-2026; antes, en el Dropbox del centro).

**Plan en marcha (17-nov-2026, cuarta versión): `docs/PLAN-2026-11.md`.** Un solo molde: el asunto es una lista de tareas y un panel, y el papel lleva su recorrido (tema 692, `docs/notas-diseno/692.md`). Nada nuevo sobre hitos; lo nuevo se añade, no sustituye; cada cambio lo usa Francisco en un trámite real antes del siguiente.
**No es** la base de datos de alumnado (proyecto aparte, `fmargon780/bd-alumnado-ies`). Solo
comparten `RegAlum.csv` y `ALUMNADO-BD.json`: lo hace el Centro de datos y el gestor lo coge solo de allí, cada 5 min con la app abierta (fila 189 de CD).

## 4. Las reglas de nombres

- Carpeta de asunto nueva (fila 239): `AAMMDD A26-0137 TIPO Tercero`, con número único anual de
  asunto (un solo contador: el programa de Google), sin año académico, grupo, campos ni texto libre. Los asuntos
  de antes conservan `AAMMDD TIPO [AÑO ACADÉMICO] [GRUPO] [campos] [texto libre] Tercero`. Ya archivada, la
  carpeta con número va **sin el tercero** (`AAMMDD A26-0137 TIPO`, dentro de la carpeta de la persona) y lo
  recupera al reabrir (fila 648; `docs/contexto/NOMBRES-FIJOS.md`).
- Tercero: alumnado `Apellido1 Apellido2, Nombre` + Nº de identificación escolar; personal y
  tutores legales igual + 4 últimos caracteres del documento; empresas **razón social** (nunca el
  nombre comercial) + NIF; Administraciones, nombre corto estable (centros, + su código).
- Documento nuevo (fila 239): `AAMMDD TIPO D26-01234.ext`, con la fecha del propio documento y número
  único anual; el registro, los campos y el texto adicional van a la ficha. Los de antes:
  `AAMMDD [REGISTRO] TIPO [TEXTO ADICIONAL].ext`. Nombre corto de tipo: 25 caracteres como mucho.
  Nombres de pila de más de 40 caracteres: primero entero y el resto en inicial (solo en carpetas).
  Detalle en `docs/contexto/NOMBRES-FIJOS.md`.
- Registro de Séneca: `26EM1234` = año + E/S (entrada/salida) + M/A (serie manual/automática) +
  cuatro dígitos del asiento.
- **No va en el nombre**: el estado ni la vía de comunicación (van en `_GESTOR/asuntos.json`). Tampoco
  es el asunto de los correos ni el extracto de Séneca: los compone la app (fila 627).

## 5. Qué está hecho

La lista completa está en `docs/contexto/QUE-ESTA-HECHO.md`. **Léela antes de proponer o programar algo que pueda
existir ya.** Lo principal, en una línea cada cosa:

- Asuntos con guía de hitos (un tipo con la casilla «Sin hitos» da asuntos nuevos como lista de tareas con panel, `js/asunto-sin-hitos.js`, fila 699, y su guía es una lista de frases con «Solo si» —dato de lista o clase del tercero— copiada al nacer el asunto, «⋯» › «Cambiar la guía…», fila 701, que se edita a toda la pantalla con la tarea elegida a la derecha, fila 737; una tarea puede ponerse «Esperando a…», fila 702; la última, hecha, lo pasa a «Por liquidar» si el tipo se liquida (708)), estado automático, «Qué me toca», «Cuentas», reservados, recurrentes.
- Acciones de la tarea de la guía (filas 923 y 942; `js/ayudas-tarea*.js`, `js/acciones-sin-documento.js`): «+ Acción» da, con documento (recibir, generar, firma, registrar, enviar, copiar) o sin él (llamar, grabar, entregar, recoger, publicar, pagar, archivar), un botón que apunta lo hecho y marca la tarea. Cobrar (fila 943) usa la lista de precios de Ajustes, `_GESTOR/precios.json`. «Avisar por correo» (fila 963, `js/avisar-por-correo.js`) abre el correo con su plantilla y la tarea queda hecha al salir cualquier correo con ella. «Abrir otro asunto» (fila 964, `js/abrir-asunto-siguiente.js`): abre «Nuevo asunto» con la misma persona y une los dos por número (`sigueEn`/`vieneDe`). «Dónde se hace» (965, `js/abrir-pagina-tarea.js`): `abrir`, botón a Séneca o web. Grupo (966, `js/tarea-de-grupo*.js`): ocho acciones cuentan «N de M ▾» por persona (`ficha.marcasPorPersona`). Mapa de la guía (fila 925, `js/guia-mapa-dibujo.js`). Sigue la 944.
- Nuevo asunto por persona o por tipo, con tipos de una o varias clases de tercero (fila 493). La lista pegada para un grupo guarda sus columnas con cabecera, un valor por persona, como `{campo:Columna}` (fila 722).
- Documentos: plantillas, Word dentro de la app, PDF, registro y verificación, copia desde la ruta (fila 478) y reconocimiento de PDF firmados con su marca «Firmado» (fila 515); cada tarea de generar o registrar del hito lleva su documento colgado (fila 522) y la tarea «Firmar un documento» se marca sola al llegar el firmado (fila 523). Desde la bandeja (suelto o adjunto de correo) el documento entra al pulsar «Guardar» en el cuadro del nombre, con su hito y su tarea; el PDF del correo y el del hilo van al Registro, sin tarea (fila 661). En la tarea de añadir documento, «Coger de Por clasificar» elige un suelto y lo guarda con esa tarea (fila 646).
- Correo (Gmail por script, se queda en recibidos, fila 480; «Sus profesores» por alumno o grupo desde el Centro de datos, fila 572), Séneca, Centro de datos y control del registro. Asunto general y extracto de Séneca configurables, con «Extracto» por documento y uno propio por tipo de documento (fila 627). La plantilla de correo se edita a toda la pantalla, con «Así le llega» (fila 771), y su texto y el cuerpo del cuadro de Correo llevan negrita, listas y tablas (fila 772, `js/correo-formato*.js`; el script de Gmail nuevo manda el formato, con el anterior sale texto).
- Plazo de conservación (fila 845): cuenta desde el «Fin del trámite» del asunto cerrado y solo avisan los tipos con años y tabla de valoración.
- Archivo con índice por curso, papelera, solo consulta, comprobación al entrar y copia de pruebas con demo (`?demo=1&auto=1&grande=1`: juego grande inventado de 700 alumnos y cientos de asuntos, con los casos raros de `docs/CASOS-DE-PRUEBA.md`, `js/demo/datos-grande-*.js`; las filas nuevas añaden sus casos).
- Plantillas de Word: «⋮ › Descargar el Word» baja el fichero para cambiarle el formato y se devuelve con «Sustituir el fichero…» (fila 748, `js/plantillas-descargar.js`). En «Retocar» y «Convertir en plantilla», un clic sin señalar nada pone un campo ahí, también en línea vacía (fila 839, `js/plantilla-insertar.js`); ya no hay «Esto se pregunta cada vez».
- Ficha de entrega de libros de un alumno o un grupo, con duplicado (fila 501).
- Tablas de personas en un Word (filas 806 y 864, `js/absentismo-*.js`, `docs/contexto/TABLAS-DE-DATOS.md`): `{{TABLA PERSONAS DEL GRUPO: …}}` y `{{TABLA ALUMNADO ABSENTISTA}}` (oficio mensual); un solo Word por asunto.
- Plan de las guías (fila 551): Herramientas → «Aplicar el plan» pasa las guías a las listas. BAJA MATRICULA (fila 592): el tipo de baja se renombra y recibe guía, datos y plantillas (`js/baja-matricula*.js`), la baja a petición (fila 807, `js/baja-a-peticion.js`) y la baja por fallecimiento (fila 844, `js/baja-fallecimiento.js`); anulación y traslado de matrícula (fila 808, `js/anulacion-traslado.js`); cambio de centro (fila 809, `js/cambio-centro.js`); EXPULSIÓN AULA CONVICENCIA (fila 723, `js/aula-convivencia*.js`). Molde nuevo (fila 787): ~51 tipos «Sin hitos». Lista: fila 824.
- Guía propuesta por Claude (filas 858 y 899): retirada de la pantalla en la fila 926; quedan `js/guia-propuesta*.js` y sus datos de demostración porque los usan los encargos (fila 901).
- Tarea «Copiar a otra carpeta» (fila 552): al llegar el registrado a su hito copia el documento a una carpeta de fuera del asunto (recordada por ordenador), con nombre de campos, sin pisar nunca (« (2)») y con «Dar permiso» si falta el permiso (`js/tarea-copiar*.js`).
- «Importante» (fila 867, `js/notas-fijadas*.js`): notas del diario fijadas bajo la cabecera.
- Alta de solicitante (fila 868, `js/alta-solicitante-*.js`): plaza, curso solicitado (lista), curso por edad, letra del DNI y repetidos.
- Factura repetida (810) y propuesta de asunto igual, también cerrados (811 y 869, `js/asuntos-cerrados-reconocer.js`).
- Comunicación de la Ventanilla (fila 826, `js/ventanilla-comunicacion.js`): dos PDF con el mismo registro de salida se colocan solos.
- Medidas, «Qué hay de nuevo» y el botón «Soporte» común. Llamadas (`js/llamadas*.js`): tarea «Llamar» (fila 639) y «Apuntar llamada» sin asunto desde Inicio (fila 843, `_GESTOR/llamadas.json`). En la cabecera del asunto, «Generar documento ▾» y «Enviar ▾» siempre a la vista, sin tarea ni hito (filas 695 y 697, `js/generar-enviar-cabecera.js`). El hito abierto lleva Tareas, Campos, Documentos y Registro en recuadros; «Subir»/«Bajar» y «+ Añadir hito» con «Va detrás de» (fila 553, `js/hitos-guion-orden.js`).
- Material de oficina (fila 750, tema 583, `docs/583-COMPRAS-DE-MATERIAL.md`): «Material» en el menú: «Lo que falta», «Pedidos» (fila 752: «Pedir lo marcado» crea un asunto COMPRA con su PDF por proveedor; 754: «Pedido y factura»; 755: «Devuelto» da la rectificativa), «Catálogo» y «Proveedores» (`js/material-*.js`, `_GESTOR/material-*.json`).
- El tutor y las tutorías vienen solo de las fichas `hecho/tutorias` del Centro de datos, todos los cursos; el Gestor ya no lee el PDF de la función tutorial (fila 376).

## 6. Reglas de código que no se pueden olvidar

- Todo cuadro nuevo usa la regla común de `css/estilos.css` (`.capa > .cuadro`: título y pie de botones fijos, el cuerpo `#cuadro-cuerpo` se desplaza); nunca `overflow` en el cuadro entero (fila 341).
- Para **ofrecer** plantillas, siempre `Plantillas.deTipo` o `Plantillas.documentosDeTipo` (dejan fuera las que no están en uso); `datos.lista` y `datos.documentos` a pelo, solo para encontrar una por su `id`. Un cuadro que cambia una plantilla conserva las claves que no conoce (fila 321).
- Quien copie un fichero de datos a `_GESTOR/datos` lo apunta con `DatosQueTengo.apuntar` (fila 319); de cuándo es, `DatosQueTengo.fechaReal`, nunca la fecha de su copia (fila 324).
- Para una estadística o un cruce de asuntos archivados se usa `Base.leer` (fila 334), no se abre carpeta por carpeta; lo que se apunta en `base/` se hace siempre por `BasePonerAlDia`.
- Lo único que el Gestor escribe en la carpeta del Centro de datos es `CentroDeDatosEntregar` (un fichero `ENTREGA … gestor-asuntos-ies.json` en `entrada/`); traer sigue pidiendo solo leer (fila 328).
- El personal se pide siempre a `Datos` (`cargarPersonal`), nunca abriendo un `RelPerCen` ni una parte (`PERSONAL-HECHO …json`) por otro lado (fila 327).
- El botón «Soporte» y el buzón no son de este repositorio: se cambian en `fmargon780/soporte-apps`. Aquí solo `js/soporte-cargar.js`.
- Nada recarga la página sin una pulsación de quien la usa, salvo la actualización de la copia antes de entrar. Un aviso de versión nueva es la marca (`MarcaVersion.poner`), nunca una franja (fila 325).
- Una carpeta recordada sin permiso se arregla pidiendo el permiso sobre ella (`PermisosCarpetas.pedir`), nunca mandando a señalarla otra vez (fila 318).
- Un campo de fecha que guarda sin botón se engancha con `U.alTerminarFecha`, nunca con `change` (fila 314).
- Todo código nuevo que escriba en las carpetas **de fondo** (sin que lo pida un botón) mira antes `SoloConsulta.activo()` y se salta (fila 260).
- El repositorio es la versión buena; fusionar en `main` publica solo la app, y la acción pone la hora de la versión; la de `js/version.js` (hora real) es la de la copia sin internet.
- **Permiso permanente de Francisco**: una petición de cambios hacia `main` tras la aprobación del revisor la fusiona Claude Code solo (`CLAUDE.md`).
- **Una fila es HECHA solo con las dos cosas** (fila 242): su commit está en `main` (`git merge-base --is-ancestor`) y la dirección nueva sirve esa versión (`curl` a `js/version.js` o la ejecución de `publicar-github.yml`).
- `vercel.json` lleva `git.deploymentEnabled: false`, nunca `ignoreCommand`, y solo sirve `mudada/`.
- Antes de colgar una función de `App`, mirar que el nombre esté libre. Un solo cuadro (`U.preguntar`) a la vez.
- Ojo con `p.campos`: solo trae columnas con datos; para saber si existe, mirar la cabecera del CSV. Todos los campos de las plantillas se reúnen en `CamposLista.reunir` (fila 528: Ajustes → El centro → «Campos» y la ventana de «Campo variable», `js/campos-elegir.js`); las marcas no cambian. Fila 838: nueve grupos (`CamposLista.GRUPOS`); crear un campo siempre por `CamposCrearPasos`; el panel derecho se amplía con `CamposListaDetalle.alAnadir`. Filas 859 y 840 («Cambiar»/«Unir»; «Datos del asunto» del tipo, sin «Obligatorio»): `docs/contexto/CAMPOS-Y-TIPOS.md`. `campos.json` conserva claves ajenas.
- Un módulo nuevo **no envuelve**: se engancha por un punto previsto (`window.Gestor.alRefrescar`) o uno nuevo. Sin remedio, con `U.envolver`, apuntado en `js/envolturas-esperadas.js`.
- Principal y accesorio por separado: rojo si falla lo principal (`U.fallo`), verde si sale, ámbar si falla algo de después (`U.accesorio`); siempre `U.mensajeDeError`. `U.mientrasGuarda` solo alrededor de la escritura.
- Tras guardar se repinta solo lo que ha cambiado y está a la vista; todo repintado asíncrono
  lleva contador de turno (el último gana).
- Un bloque que se repinta solo nunca puede tirar lo que se está escribiendo, ni el foco, ni el
  cursor: envolver el repintado en `U.conservandoLoEscrito(raiz, fn)`.
- Tope de 400 líneas por fichero de código (`docs/METODO-COMUN.md` 5.4): uno nuevo nace por debajo; los que lo pasan solo se parten en una tarea aparte, con el estado común en `X._interno`. Un fichero de código nuevo se apunta en su lista `js/cargar-piezas-N.js`, no en `index.html` (que solo lleva las tres listas y las tres piezas `js/pagina-*.js` con las ventanas).
- Todo guardado de `_GESTOR` pasa por la cola por fichero (`ColaGuardado`: asuntos, hitos, tablón,
  CSV de terceros, índice, borrados); nunca `Copias.guardar` directo de `asuntos.json`.
  Ninguna tarea de fondo escribe ni mira la carpeta con un guardado en marcha.
- Un cambio de un fichero de datos que no se puede escribir (Dropbox) no se tira: queda pendiente
  (`GuardadoPendiente`, también en el navegador), se reintenta solo y sale un aviso rojo fijo arriba;
  quien guardó espera a que salga de verdad. Se tira solo si otro ordenador cerró el asunto.
- Renombrar, unir o borrar un asunto (su clave cambia o desaparece) solo por `AsuntoRenombrar`
  (`js/asunto-renombrar.js`): mueve a la vez la ficha, sus hitos y su señal de presencia.
- Las listas de la ficha (`hilos`, `relacionados`, `pendientesRegistro`, `notas`) se funden por
  elemento con `App.anotarLista`, nunca se sustituyen enteras; un asunto cerrado (archivado, a la
  papelera, unido o renombrado) lleva una lápida en `borrados-listas.json` y no se puede resucitar
  sin revivirla antes (fila 176).
- Novedades visibles (fila 248): al terminar una fila que cambia algo que se ve en pantalla, añade su línea al principio de `js/novedades.js` en el mismo commit del código; si no cambia nada visible, no se añade.

## 7. Descartado, no proponer otra vez

- Abrir la carpeta del asunto en el explorador de archivos, o una hoja de Google Sheets como interfaz.
- Enlazar un correo con `#all/<id de hilo>` (es `#search/rfc822msgid:<id>`), o meter Gmail en un marco (Google no lo permite).
- (Fila 372) Las notas del tablón pueden llevar hora y antelación: a su hora sale la ventana «Aviso del tablón» con sonido (`js/tablon-avisos.js`); «Entendido» es de cada persona y va en la propia nota.
- Esconder el tablón del todo (desde la fila 353 solo se **pliega** a una línea con su número y la nota más reciente; nunca desaparece), sacar el DNI de la columna del tutor, o el nombre comercial en la carpeta de una empresa.
- Reescribir módulos y envolturas, o meter los campos del tipo en el nombre de los documentos (son del asunto).
- Rellenar los datos de la PERSONA en un impreso (a propósito: para ver si algo cambió).
- Corregir en el Gestor datos del Centro de datos pulsando sobre el dato (tema 503, descartado por Francisco el 11-nov-2026).
- Mudar el Gestor a Google Apps Script para esquivar el filtro de la red del centro: una página servida por Google no puede abrir carpetas del disco (idea 325).

## 8. Qué falta

- El compañero: entrar en `https://gestor-asuntos-ies.github.io`, señalar sus carpetas de nuevo y coordinar tipos de asunto.
- Envío: pegar el script nuevo (filas 117, 130, 178 y 210), «Nueva versión» y «Probar».
- Ver si la bandeja acierta con el tipo y si Séneca acepta el largo del asunto.
- Comprobar "Ajustar tamaño" real; asuntos vivos al cambiar curso; cuenta del centro; Ajustes: cargos y Provincia. Importar usuarios IdEA del alumnado, al reactivar a Francisco el perfil de Gestor de PASEN.
- Mantenimiento: «Poner en orden las fichas del ARCHIVO», «Cargar plantillas», «Traer tareas». Ajustes › Hitos: festivos.
- Si se cierra la cuenta del centro de Francisco (dejar la Junta): antes, pasar a la cuenta común la propiedad de sus ficheros de las carpetas del Gestor (tema 668, `docs/notas-diseno/668.md`).
- Antes de junio 2027: "Guardar el contacto de los asuntos abiertos" (Mantenimiento). Antes de publicar algo importante: `docs/COMPROBAR-A-MANO.md`.

## 9. Cuándo leer `CONTEXTO.md` (y sus hijos) entero

Antes de tocar código: `docs/CONTEXTO.md` tiene el índice y las reglas comunes; cada zona vive en
su hijo de `docs/contexto/`, que se lee (y se pone al día) al tocarla.
