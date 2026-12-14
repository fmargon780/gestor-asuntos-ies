# 953 — El robot de Séneca hace el recorrido entero

**Título llano:** Que el robot de Séneca abra solo el asiento, espere a que yo guarde y traiga siempre el sellado
**Para qué:** que al pulsar «Registrar» no haya que ir al libro ni crear el asiento a mano, y que el documento sellado vuelva al asunto con cualquier clase de documento, no solo con las facturas.
**Partes:** tema «El robot de Séneca con los casos reales»: (1) esta; (2) la clase de documento de cada libro (fila 954); (3) el remitente o destinatario, el modo y el extracto (fila 955).

## Lo que escribió Francisco
11-dic-2026, tras registrar con el robot documentos de entrada y de salida: «(1) para empezar tiene que ir a la página del registro y darle a crear un nuevo asiento; al hacerlo aparece escrito el extracto del asunto · (2) con las facturas vuelve el documento registrado; con los otros tipos de documento no · (3) en «Tipo de documento» no se rellena el documento correcto · (4) en el destinatario también hay problemas». Propuso repasar la lógica del robot entera con los casos reales.
14-dic-2026: pidió que Claude mirase el Séneca real y analizase todo lo registrado en 2026 en los dos libros (`docs/917-SENECA-VISTO.md`).

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
- **Al pulsar «Registrar»** (en cualquiera de los sitios de la fila 910), con el robot en ese Chrome y Séneca abierto y con la sesión iniciada: la pestaña de Séneca va sola al libro que toca (entrada o salida, decidido como hoy), abre un asiento nuevo y lo rellena. Francisco no navega por el menú de Séneca. Aviso verde: «He mandado el asiento a Séneca: Libro de entrada. Repásalo y pulsa Aceptar.» (o «Libro de salida»).
- **Guardar es siempre de Francisco.** El robot nunca pulsa «Aceptar», ni «Aceptar e ir a nuevo asiento», ni el botón redondo de abajo a la derecha.
- **El robot espera sin límite de tiempo** a que el asiento esté guardado. Hoy desiste a los treinta segundos.
- **Después de guardar**, el robot adjunta el PDF, pide a Séneca el documento con el sello **del asiento que se acaba de guardar** (por su número de registro) y lo guarda en el asunto encima del documento, como hoy. Aviso verde: «He traído el sellado de Séneca.» Después deja la pestaña de Séneca en la lista del libro.
- **Nunca trae el sellado de otro asiento.** Si no encuentra el asiento por su número, no trae nada y lo dice en ámbar (resuelve la idea 951).
- **Si Francisco sale del asiento sin guardar**, el registro se cancela solo; el documento queda sin registrar y no sale ningún aviso de fallo.
- **Si Séneca no está abierto o la sesión ha caducado:** no se manda nada. Aviso ámbar: «Séneca no está abierto en este navegador. Entra y vuelve a pulsar Registrar.»
- **Si se pulsa «Registrar» en otro documento con un registro sin terminar**, la aplicación pregunta: título «Hay un registro a medias», texto con el nombre del documento, y dos botones: «Seguir con él» (no hace nada más) y «Cancelarlo y registrar este».
- **Si el robot de ese ordenador es el antiguo:** aviso ámbar «El robot de este ordenador es antiguo.» y «Registrar» hace ahí lo mismo que sin robot.
- **Las reglas de qué va en cada casilla viven en la aplicación**, no en el robot: el robot recibe de la aplicación la lista de casillas y valores y los pasos, y solo sabe moverse por Séneca. Así las filas 954 y 955, y los ajustes futuros, no obligan a reinstalarlo.
- **Si algo no se encuentra en Séneca**, aviso ámbar que dice en qué paso se ha detenido y qué casilla o botón no ha encontrado; Francisco sigue a mano.
- En esta fila el asiento se rellena con los mismos datos que hoy (clase, procedencia o destino, extracto, modo, tipo y número), pero bien puestos en sus casillas: elegir el tipo de remitente o destinatario **antes** de escribir el número, porque hasta entonces la casilla está apagada.
- Desaparece el aviso «Ábrelo en Séneca: Libro de…».

## Pantalla de prueba
- Sin pantalla: lo nuevo a la vista son los avisos y la pregunta «Hay un registro a medias», descritos arriba y aprobados por Francisco el 14-dic-2026.

## Casos
- Factura de un proveedor, llegada por correo: Libro de entrada, asiento relleno, Francisco pulsa «Aceptar», el sellado vuelve.
- Sanción a una familia, entregada en mano: Libro de salida, igual.
- Francisco tarda diez minutos en repasar el asiento: el robot sigue esperando y, al guardar, adjunta y trae el sellado.
- Francisco pulsa «Volver» sin guardar: se cancela; un «Registrar» posterior de otro documento no pregunta por un registro a medias.
- Séneca cerrado o con la sesión caducada: aviso ámbar y nada se manda.
- Dos «Registrar» seguidos: la pregunta «Hay un registro a medias».
- La lista del libro enseña otros asientos del día: el sellado que vuelve es solo el del número recién guardado.

## Qué NO se hace en esta tarea
- La clase de documento por libro: fila 954. El remitente o destinatario, la lupa, el modo de recepción y el recorte del extracto: fila 955.
- Los documentos que se firman en la bandeja de firmas de Séneca (los registra Séneca solo).
- La firma de un profesor después del registro: tema 920.

## Notas técnicas de Claude
- Todo lo visto en el Séneca real está en `docs/917-SENECA-VISTO.md`: léelo entero antes de empezar. Séneca ya no va en marcos; los botones se distinguen por `aria-label` y las casillas tienen `id` fijo (`C_CATALOGO`, `X_PROASILIBCEN`, `T_RESUMEN`, `C_RECEPCION`, `D_TIP_REM`, `C_NUMIDE`…), los mismos en los dos libros. Las casillas se buscan por `id`, no por su etiqueta.
- **Las causas de hoy** (`extension-seneca/seneca.js`): busca «nuevo asiento» y el botón se llama «Nuevo» (`a[aria-label="Nuevo"]`); da el asiento por guardado al ver el `div` apagado del clip, cuyo título contiene «adjuntar»; y busca un enlace de descarga que no existe. El asiento está guardado cuando existe `a[aria-label="Adjuntar documentación"]` (y la casilla «Nº de registro»).
- Ir al libro: pestaña del sobre (Comunicaciones) › «Registro electrónico» › «Libro de entrada» o «Libro de salida»; se sabe que se ha llegado por el título de la página («LIBRO DE ENTRADA», «ASIENTO DEL LIBRO DE ENTRADA», «ARCHIVOS ADJUNTOS DEL ASIENTO»). Cada paso recarga la página: el estado sigue en `chrome.storage.local`, como hoy.
- Adjuntar: clip › campo `#RUTA_FICHERO` › `button[aria-label="Adjuntar"]`; está hecho cuando la tabla enseña el nombre del fichero (`#T_NOM_ADJ_n`). El número de registro se lee en esa misma página.
- Traer el sellado: en la lista del libro, la fila cuya primera celda es ese número › «Ver documentación» (la página pide `nav/EnviarFichero.jsp` y recibe un `application/pdf`, `DocumentosPDF.pdf`, que abre en un visor dentro de la página). Hay que hacerse con esos bytes sin descargar al disco (guion en el mundo de la página que escuche esa petición, o leer el `blob:` del visor) y cerrar el visor. Elige el camino; si ninguno funciona en la copia local, déjalo escrito.
- Protocolo nuevo entre la aplicación y el robot (versión 2): la aplicación manda el libro, la lista de casillas (`id`, valor y, si hace falta, el orden y a qué esperar) y el PDF; el robot contesta con su versión en «presente». `manifest.json` pasa a la versión 2.0.0. Con un robot de versión 1, la aplicación avisa y no le manda nada.
- Saber si Séneca está abierto y con sesión: el guion de Séneca deja un latido en `chrome.storage.local` mientras haya una página de Séneca con el menú a la vista.
- La copia local de Séneca para las pruebas (`pruebas/apoyo/seneca-falso/`) se rehace con lo de `docs/917-SENECA-VISTO.md`: una sola página, sin marcos, con esos `aria-label`, esos `id`, el `div` apagado del clip, las casillas de la persona apagadas hasta elegir el tipo y la lista del libro con varios asientos.
- `docs/905-INSTALAR-ROBOT-DE-SENECA.md` se pone al día para **sustituir** la carpeta del robot por la nueva y pulsar «Recargar» en `chrome://extensions`; es el paso de la fila 956.
- No se ha visto en el Séneca real: la pantalla que sale justo después de pulsar «Adjuntar». Programa el paso de forma que, si no reconoce la pantalla, lo diga.
- Ficheros de menos de 400 líneas; los nuevos, en su `js/cargar-piezas-N.js`. Línea en `js/novedades.js`. `docs/contexto/` y `docs/COMPROBAR-A-MANO.md` al día.

## Cómo lo comprueba el segundo revisor
1. Con el robot nuevo y la copia local de Séneca abierta en su portada: «Registrar» de una factura lleva la copia al Libro de entrada, abre el asiento y lo rellena; sale el aviso verde con «Repásalo y pulsa Aceptar».
2. Lo mismo con un papel de salida: Libro de salida.
3. El robot no pulsa ningún botón de guardar.
4. Sin guardar durante más de un minuto, no sale ningún aviso de fallo; al guardar, el robot adjunta y la aplicación recibe el sellado y avisa «He traído el sellado de Séneca.»
5. Con varios asientos en la lista, el sellado que llega es el del asiento recién guardado; si ese asiento no está en la lista, aviso ámbar y el documento no cambia.
6. Salir del asiento sin guardar cancela el registro sin avisos de fallo.
7. Con la copia de Séneca cerrada: aviso ámbar «Séneca no está abierto en este navegador. Entra y vuelve a pulsar Registrar.»
8. Segundo «Registrar» con uno a medias: la pregunta, y cada botón hace lo que dice.
9. Con el robot de la versión 1: aviso «El robot de este ordenador es antiguo.» y «Registrar» hace lo mismo que sin robot.
10. Si falta una casilla o un botón en la copia, el aviso ámbar nombra el paso y lo que falta.

## Qué mirar al terminar
- Claude, en el Séneca de Francisco con el robot nuevo: «Registrar» abre y rellena el asiento del libro correcto; se sale sin guardar.
- [SOLO FRANCISCO, con Claude mirando por su Chrome] El primer registro real de entrada y el primero de salida: pulsar «Aceptar» y ver llegar el sellado.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (14-dic-2026) Revisor (agente aparte, contexto limpio, servidor local): **APROBADA**. Los 10 puntos y las 3 fijas, BIEN. Lo que el revisor deduce y no vio directo: en el punto 5 con `sinlista` no miró el documento en disco (solo que no sale aviso de sellado); en el 9 no lo comparó con una ejecución sin robot. Observaciones sin fallo: al arrancar la demostración sale un aviso verde «Documento registrado. El original sin sellar se conserva en «_Previas».» antes de pulsar Registrar (es de los datos de demostración, no de esta fila).
- No visto en Séneca real (copia en `docs/COMPROBAR-A-MANO.md`): los nombres reales de casillas y botones están sacados de `docs/917-SENECA-VISTO.md`; la copia local de Séneca los imita.
