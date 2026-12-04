# 805 — Los horarios del centro, escritos una vez

**Título llano:** Los horarios del centro como dato del centro
**Para qué:** que el horario de atención al público y el horario lectivo se escriban una sola vez,
en el Centro de datos, y salgan solos en los documentos y correos que los piden.

Toca dos apps: el Centro de datos (`fmargon780/centro-de-datos-ies`) y el Gestor.

## Lo que escribió Francisco

Aviso de soporte (fila 766, 26-nov-2026, pantalla «Ficha de un asunto»):

> Poner el campo Horario de atención a público como del campo del centro

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

- El horario de atención al público es un dato del centro, no de cada asunto.
- El horario lectivo, igual: Francisco aceptó meterlo en esta misma tarea.
- **En el Centro de datos**, donde ya se escriben el nombre, la dirección y el teléfono del centro
  («Configuración del centro»), salen dos casillas nuevas: «Horario de atención al público» y
  «Horario lectivo». Texto libre de una línea; por ejemplo «de lunes a viernes, de 9:00 a 14:00» y
  «8:30 a 15:00».
- **En el Gestor**, Ajustes › El centro › «Datos del centro y firma» enseña las dos, con el mismo
  aviso que los demás datos que vienen de allí: «Se cambia en el Centro de datos».
- Al generar un documento o un correo que lleva el horario, sale solo, sin preguntar. Hoy lo usan
  el «Aviso de recogida del título» (correo y texto de Séneca) y el certificado «Matrícula con
  horario».
- Esto vale también para las copias de esas plantillas que Francisco ya tiene cargadas, sin
  tener que editarlas.
- Si la casilla está vacía en el Centro de datos, la app pregunta el horario al generar, como hoy.
- Dos marcas nuevas para las plantillas futuras, en la lista de marcas que ya se ofrece al hacer
  o retocar una plantilla: «Horario de atención» y «Horario lectivo».
- Desaparece solo la pregunta del horario al generar esos documentos (cuando el dato está puesto).

## Pantalla de prueba

- Sin pantalla: son dos casillas más en dos sitios donde ya hay otras iguales.

## Qué NO se hace en esta tarea

- El horario del aula de convivencia de su nota (9:30 a 15:00) no se toca: es el horario de esa
  aula, no el lectivo del centro.
- Nada de horarios distintos por temporada (verano): se cambia el texto en el Centro de datos.

## Notas técnicas de Claude

**Centro de datos (`fmargon780/centro-de-datos-ies`):**
- `configuracion.json`: dos claves nuevas dentro de `centro`: `horarioAtencion` y
  `horarioLectivo` (cadenas; vacío = no está puesto). El contrato sigue en 1: el Gestor ignora lo
  que no conoce. Apuntarlas en `docs/CONTRATO.md` y donde la página nueva pinta y guarda la
  configuración del centro. Su comprobación en `ComprobCatalogo.gs`, como manda su `CLAUDE.md`.
- No tocar `Lanzador.gs`.

**Gestor:**
- `js/centro-de-datos-configuracion.js`: dos entradas más en `CAMPOS`:
  `['centro','horarioAtencion'] → horarioAtencion` y `['centro','horarioLectivo'] →
  horarioLectivo`, con sus campos de Ajustes nuevos (`plantillas-horario-atencion`,
  `plantillas-horario-lectivo`) en «Datos del centro y firma», con la misma regla de solo lectura
  cuando vienen de fuera. Poner al día `docs/CONFIGURACION-DEL-CENTRO-DE-DATOS.md`.
- `js/plantillas-valores.js`: dos valores nuevos, `horario de atención` y `horario lectivo`, desde
  `datosDelCentro()`; marcas `{{HORARIO DE ATENCIÓN}}`/`{horario de atención}` y
  `{{HORARIO LECTIVO}}`/`{horario lectivo}`, apuntadas en `js/plantillas.js` (lista de marcas) y
  en `CamposLista.reunir` (`js/campos-lista.js`, grupo «Centro»), como el teléfono del centro
  (fila 375).
- `{campo:Horario de atención al público}` y `{campo:Horario lectivo}` toman el dato del centro
  cuando el asunto no trae ese campo con valor: así funcionan las plantillas ya cargadas en
  `_GESTOR` (también dentro de los Word) sin editarlas. Si el dato del centro está vacío, sigue
  preguntando como hoy. No meterlas en `SIN_FALTA`.
- `plantillas/correo-titulo.md`, `plantillas/matricula-horario.md` (y su `.docx` y
  `plantillas/indice.json`): cambiar a las marcas nuevas.
- `docs/DATOS-QUE-FALTAN-EN-PLANTILLAS.md`: quitar esas dos filas del apartado 1 (ya resueltas).
- Línea en `js/novedades.js`.
- La demo (`?demo=1`) trae los dos horarios puestos.

## Cómo lo comprueba el segundo revisor

- En el Centro de datos, la configuración del centro enseña y guarda las dos casillas nuevas, y
  `configuracion.json` las lleva en `centro`.
- En el Gestor (demo), Ajustes › El centro › «Datos del centro y firma» enseña los dos horarios
  con «Se cambia en el Centro de datos».
- Generar el «Aviso de recogida del título» de un asunto TITULO: el horario sale sin preguntar,
  en el correo y en el texto de Séneca.
- Generar «Matrícula con horario»: el horario lectivo sale en el Word sin preguntar.
- Una plantilla vieja con `{campo:Horario de atención al público}` (sin cambiar) también lo
  rellena sola.
- Con los dos horarios vacíos, la app pregunta como antes.
- Las dos marcas nuevas salen en la lista de marcas al hacer una plantilla.

## Qué mirar al terminar

- Francisco: escribir los dos horarios en la configuración del centro del Centro de datos
  [solo en: el Centro de datos, con su cuenta del instituto].
- Francisco: generar un «Aviso de recogida del título» de un asunto real y ver que sale su
  horario.
- Claude: Ajustes › El centro › «Datos del centro y firma» en
  https://gestor-asuntos-ies.github.io enseña los dos horarios.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (4-dic-2026 08:27, Claude, de Francisco) Permiso dado para el servidor local del revisor: «Permito arrancar un servidor local solo para el revisor de la fila 805, en `localhost`». La fila vuelve a PENDIENTE.
- (4-dic-2026, Claude Code) Revisor aparte en local, 1.ª vuelta RECHAZADA: en la demo los horarios salían vacíos y editables, sin el aviso. Arreglado (la demo trae los dos horarios y los marca como venidos del Centro de datos). 2.ª vuelta, revisor nuevo: APROBADA. BIEN: los dos horarios con «Se cambia en el Centro de datos» en Ajustes; las dos marcas nuevas en la lista de marcas con su valor; consola sin errores; pantallas principales; crear, abrir y cerrar un asunto. NO LO HE PODIDO VER: «Aviso de recogida del título» y «Matrícula con horario» (la demo no los trae), plantilla vieja con `{campo:…}`, horarios vacíos; los cubre la prueba `horarios-del-centro` y van a `docs/COMPROBAR-A-MANO.md`. Escribir los horarios en el Centro de datos es solo de Francisco.
