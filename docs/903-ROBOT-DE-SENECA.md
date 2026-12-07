# 903 — Robot de Séneca

**Título llano:** Que una extensión de Chrome rellene el registro de Séneca y traiga el sellado
**Para qué:** registrar de entrada o de salida sin copiar nada a mano: la extensión rellena el asiento, adjunta el PDF y devuelve el sellado al asunto; Francisco solo repasa y pulsa «Guardar».
**Partes:** tema «Registrar en Séneca con menos trabajo»: (1) hueco para el sello (fila 902); (2) esta.

## Lo que escribió Francisco
Fila 880 (5-dic-2026): «Robot de Séneca: extensión de Chrome propia (sin IA, como la de NeXo) que registra desde un asunto, de entrada (Libro de entrada) y de salida (Libro de salida), según el recorrido del tipo de documento: (1) rellena el asiento del libro que toque con los datos del asunto (clase, procedencia, extracto, modo de recepción, remitente); (2) tras guardar, adjunta el PDF del asunto con el clip; (3) descarga el PDF sellado y lo devuelve a la app, que lo guarda en el asunto. El botón «guardar» del asiento lo pulsa Francisco». «Tenemos el registro de entrada y el de salida».
7-dic-2026: «Debes tener presente que hasta que no se guarda el asiento del registro, Séneca no permite adjuntar el pdf».

## Lo que entendió Claude (acordado con Francisco el 7-dic-2026)
- **«Registrar»** (en la tarea del papel y en el documento), con la extensión instalada y Séneca abierto en ese Chrome: la app manda a la extensión los datos del asiento y el PDF; la extensión abre en la pestaña de Séneca un asiento nuevo del libro que toca (entrada o salida, según el recorrido) y lo rellena. La app avisa: «Repasa el asiento en Séneca y pulsa Guardar».
- **Francisco repasa y pulsa «Guardar»** en Séneca. La extensión nunca pulsa «Aceptar» del asiento.
- **Después de guardar**, y solo entonces (antes el clip está apagado), la extensión abre el clip, pone el PDF en «Nuevo fichero adjunto», pulsa «Adjuntar», descarga el sellado y lo devuelve a la app, que lo guarda en el asunto como hoy al llegar el registrado (lo reconoce, lee el número y la fecha del sello, la tarea avanza).
- **De dónde sale cada campo:**
  - Clase de documento: desplegable nuevo **«Clase en Séneca»** en el recorrido de cada tipo de documento (Ajustes › El centro › Tipos de documento › ⋮ › «Recorrido»), con las clases de Séneca del centro. Sin elegir, se queda vacía en el asiento.
  - Destino o procedencia, y tipo de destinatario o remitente: salen de la clase del tercero del asunto (alumno → Alumnado; tutor legal → Tutores Legales y Familia de alumnado, con su DNI; empresa → Proveedores y Persona jurídica, con su NIF; Administración → Unidad administrativa). Lo demás, vacío.
  - Extracto: el que ya compone la app para ese documento (botón «Extracto»).
  - Modo de envío o de recepción: de la vía del recorrido (correo electrónico → Correo electrónico; en mano → Entrega en mano; correo postal → Correo ordinario). Lo demás, vacío.
  - **Lo que no esté claro se deja vacío** y lo rellena Francisco antes de guardar. Nunca se inventa.
- **Sin la extensión** (o sin Séneca abierto), «Registrar» hace lo de hoy: copia la ruta. Nada desaparece.
- Si algo falla a mitad (Séneca cambió una pantalla, se cerró la sesión), aviso ámbar con lo que no se pudo hacer y Francisco sigue a mano; nunca se queda callado.
- La extensión se instala una vez en cada ordenador donde se use Séneca; Claude guía a Francisco (fila 905, paso de Francisco).

## Pantalla de prueba
- Sin pantalla: lo que se ve nuevo es un desplegable en el recorrido y unos avisos, descritos arriba.

## Qué NO se hace en esta tarea
- La firma de un profesor después del registro de salida (fila 904, IDEA).
- Pulsar «Guardar» del asiento: lo hace siempre Francisco.
- La pestaña «Documentos firmados digitalmente» del clip (lo firmado en la bandeja de firmas de Séneca): no se usa.

## Notas técnicas de Claude
- **Necesita la fila 902** (las dos tocan «Registrar»; esta va después del hueco).
- Lo visto en Séneca por Claude el 7-dic-2026 (campos, listas con sus valores, ventana del clip): `docs/903-SENECA-VISTO.md`. Libro de salida: Comunicaciones › Registro electrónico › Libro de salida; el icono de arriba a la derecha abre el asiento; botones Aceptar, clip (apagado hasta crear el asiento), «Aceptar e ir a nuevo asiento», Volver. Libro de entrada: mismo sitio; sus campos se vieron el 5-dic-2026 (clase, procedencia, extracto, modo de recepción, remitente) y hay que comprobarlos.
- Extensión de Chrome propia, sin IA, en la carpeta nueva `extension-seneca/` de este repositorio (Manifest V3). Un guion en `seneca.juntadeandalucia.es` que rellena y adjunta, y el paso de datos con la app de `https://gestor-asuntos-ies.github.io` por `externally_connectable` (y `localhost` para el revisor). El PDF viaja en bytes desde la app; el campo de fichero se rellena con `DataTransfer`. Séneca va en marcos (`top.inferior.principal.cuerpo`): el guion corre en todos los marcos.
- «Clase en Séneca» se guarda en `_GESTOR/recorridos-tipos.json` (clave nueva `claseSeneca`, conservando las que no se conocen). La lista de clases, fija en la app con los valores vistos (texto, no el número de Séneca, que puede cambiar).
- Si el sellado no llega por la descarga, la app sigue esperando «Falta el sellado» como hoy.
- Fichero nuevo en la app (`js/robot-seneca.js`, menos de 400 líneas), apuntado en su `js/cargar-piezas-N.js`. Línea en `js/novedades.js`.
- El revisor no tiene Séneca: probar la extensión contra una copia local de las pantallas, hecha a partir de lo apuntado en `docs/903-SENECA-VISTO.md` (`pruebas/`), y dejar escrito lo que no se pudo ver.

## Cómo lo comprueba el segundo revisor
1. En el recorrido de un tipo de documento sale «Clase en Séneca» con las quince clases; se guarda y se conserva al reabrir.
2. Sin extensión, «Registrar» copia la ruta como hoy.
3. Con la extensión y la copia local de Séneca: «Registrar» de un papel de salida a una familia abre el asiento del Libro de salida con clase, destino, extracto, modo de envío, tipo de destinatario y DNI rellenos, y la app enseña «Repasa el asiento en Séneca y pulsa Guardar».
4. Lo que no se sabe (sin clase elegida, vía sin equivalente) queda vacío.
5. Un papel que llega abre el Libro de entrada con sus campos.
6. La extensión no pulsa «Aceptar» del asiento.
7. Tras guardar en la copia local, adjunta el PDF y devuelve el sellado; la app lo guarda en el asunto y la tarea pasa de «Falta el sellado» a registrado.
8. Si una pantalla no se encuentra, aviso ámbar y nada se queda a medias sin decirlo.

## Qué mirar al terminar
- Claude, en el Séneca de Francisco con la extensión instalada: «Registrar» de un papel rellena el asiento (sin guardar) y luego se cierra sin guardar.
- [SOLO FRANCISCO] El primer registro de verdad con la extensión: pulsar «Guardar» en un trámite real y ver que el sellado llega solo al asunto.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 7-dic-2026, revisor (1.ª vuelta): **APROBADA**, puntos 1 a 8 coinciden, con la extensión simulada (`pruebas/apoyo/chrome-falso.js`) y la copia local de Séneca (`pruebas/apoyo/seneca-falso/`).
- **No lo he podido ver (Séneca real):** los nombres exactos de las etiquetas de los campos (sobre todo los del Libro de entrada, que solo constan de la visita del 5-dic), el icono de «Nuevo asiento», la ventana del clip en sus marcos reales y cómo se descarga el PDF sellado (el robot trae el primer enlace de descarga que ve; si no puede, lo dice y se sigue a mano). Va a `docs/COMPROBAR-A-MANO.md`; el primer registro de verdad lo hace Francisco (fila 905).
- Decisiones: la app y la extensión hablan por un mensaje de la página y `chrome.storage.local` (sin proceso de fondo ni identificador de extensión); `puente.js` va solo en el marco principal. «Registrar» de un documento (ficha y mesa del hito) abre el cuadro de registro de siempre: apunta un registro ya hecho a mano, así que no lo toca el robot (la instrucción pide el robot en la tarea del papel).
- Palabras: «asiento» es la de Francisco en esta instrucción; `docs/VOCABULARIO.md` prefiere «apunte» para una línea del registro de Séneca: decisión de Claude con Francisco.
