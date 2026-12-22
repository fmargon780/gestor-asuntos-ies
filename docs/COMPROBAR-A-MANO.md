# Comprobar a mano

Fila 69 de la cola (`docs/PRUEBAS-QUE-FALTAN.md`, 3). Lo que ninguna prueba automática cubre, y
Francisco tiene que mirar antes de dar por buena una publicación importante. En forma de lista,
para ir tachando.

---

- [ ] **Envío de las guías a Claude (fila 543, `docs/543-TIPOS-Y-SU-USO.md`).**
      En Herramientas → «Tipos y su uso» pulsa «Enviar las guías activas a Claude» y confirma. Debe salir «Enviadas N guías a Claude. Dile en la conversación que ya están.» y Claude, con el conector de Drive, encontrar el aviso GUIAS-PARA-CLAUDE en SOPORTE-AVISOS. (La prueba automática solo mira el cuerpo con el `fetch` sustituido.)

- [ ] **Persona de las listas con el asunto real (fila 435, `docs/DOCUMENTOS-CON-PERSONA-Y-LINEA-DE-DATOS.md`, parte A).**
      En Ajustes → Tipos de documento → JUSTIFICANTE → Campos del nombre, añade el campo «Alumno» de clase
      «Persona de las listas» (Alumnado). En el asunto de transporte de Nicolás Amortegui (A26-0464), nombra un
      JUSTIFICANTE y escribe «Amortegui»: sale Nicolás y se elige con un clic. Si eliges a otra persona de las
      listas, al guardar sale en «Personas y entidades relacionadas»; Nicolás, que es el titular, no se repite.
      [SOLO FRANCISCO]

- [ ] **Comprobación al entrar, con lo de verdad (fila 204, `docs/COMPROBACION-AL-ENTRAR.md`).**
      (1) Con las carpetas de Dropbox y la bandeja de verdad: quitar el permiso de la carpeta de la
      bandeja en Chrome y recargar; al entrar, la bandeja sale en «Falta» y «Arreglarlo» lleva al
      bloque de la bandeja en Ajustes › Mantenimiento. (2) En la copia sin internet
      (`ABRIR EL GESTOR.html`) aparece la fila «Copia sin internet al día»; en la web, no.
- [ ] **El sonido del aviso del tablón (fila 372, `docs/TABLON-AVISO-A-HORA-FIJA.md`).** En el ordenador del instituto, con el sonido encendido: pegar una nota con hora de dos o tres minutos más tarde y «a la hora justa», y pulsar en cualquier parte de la página. Ver: a la hora sale la ventana «Aviso del tablón» y suena un pitido corto; sin pulsar nada antes, sale sin sonido.
- [ ] **La ruta copiada por el botón «Ruta», en el ordenador del instituto (fila 227,
      `docs/RUTA-NORMAL-DE-WINDOWS.md`).** Pulsar «Ruta» en la ficha de un asunto (o en el cuadro
      de Correo o de Séneca) y pegar lo copiado en la barra del explorador de archivos de Windows,
      y también en la ventana «Abrir archivo» al adjuntar en Séneca. Ver: que en los dos sitios se
      abre la carpeta de verdad, sin buscar nada ni dar error.
- [ ] **El ayudante de Séneca, contra Séneca de verdad.** Pulsarlo dentro de un mensaje de Séneca
      de verdad, con una lista de destinatarios copiada. Ver: que los destinatarios entran uno a
      uno, y que al final dice bien quién se ha quedado sin entrar (si alguno).
- [ ] **El largo del asunto de un correo o mensaje de Séneca.** Mandar uno con el asunto más
      largo que prepara la aplicación (con curso, tipo y tercero largos) y comprobar que
      Comunicaciones de Séneca lo acepta entero, sin cortarlo.
- [ ] **"Ajustar tamaño" con un documento registrado de verdad.** Comprobar que la banda de arriba
      (sello de registro de Séneca) y la de abajo (firma de AutoFirma) quedan libres de texto. Y
      qué pasa si se ajusta el tamaño de un PDF que ya venía firmado digitalmente: si la firma se
      invalida al tocarlo.
- [ ] **Un archivado con Dropbox sincronizando de verdad**, no con el disco de mentira de las
      pruebas: que la carpeta llega entera al otro ordenador, con todos sus documentos.
- [ ] **Los dos ordenadores guardando a la vez en el mismo asunto.** Que sale el aviso de "el
      compañero está dentro" en el segundo, y que si Dropbox deja una copia en conflicto, se
      fusiona sola (`js/conflictos.js`) la próxima vez que se entra.
- [ ] **El script de Google, con un correo de verdad.** Que recoge uno con adjuntos y deja su
      ficha en `GESTOR-BANDEJA`.
- [ ] **Conectar el envío de verdad (fila 115, 24-sep-2026, `docs/ENVIAR-DESDE-EL-ASUNTO.md`), con
      la cuenta del centro.** Nadie ha podido probar esto con una cuenta de Google real: no existe
      ninguna en el entorno donde se escribió el código. Cinco pasos, en Ajustes → Mantenimiento →
      "Enviar correo":
      1. Abrir `script.google.com` con la cuenta del centro, entrar en el proyecto
         «Gestor - Correos».
      2. Copiar el código nuevo desde GitHub (`apps-script/gestor-correos.gs`) y pegarlo en lugar
         del viejo. Guardar.
      3. «Implementar» → «Nueva implementación» → tipo «Aplicación web», ejecutar como «Yo»,
         acceso «Cualquier usuario». «Implementar» y aceptar los permisos. Si no aparece
         «Cualquier usuario», la cuenta del centro no deja publicar así y el envío no puede
         funcionar: decírselo a Claude (con «Cualquier usuario de la organización» Google pide
         iniciar sesión y la llamada desde el navegador falla siempre).
      4. Copiar la URL de «Implementar» → «Gestionar implementaciones» (termina en `/exec`; la
         que termina en `/dev` es la de pruebas y no sirve). Después elegir `prepararEnvio` en el
         desplegable de arriba y pulsar «Ejecutar»: solo sirve para sacar la clave, que sale en el
         registro de ejecución.
      5. Pegar en el cuadro de Ajustes `URL?k=clave` y pulsar «Probar».
      Cada vez que se pegue código nuevo en el script: «Gestionar implementaciones» → lápiz →
      Versión: «Nueva versión» → «Implementar» (fila 117). Así la dirección no cambia y no hay que
      volver a pegarla en Ajustes.
      Ver: que llega un correo de prueba a la bandeja de entrada. Después, mandar uno de verdad
      desde el cuadro de Correo de un asunto, con un documento adjunto marcado: comprobar que el
      resumen sale bien, que "Confirmar y enviar" dice "Correo enviado a…", que el correo llega de
      verdad con el documento enganchado, y que si el asunto ya tenía un hilo con ese mismo
      destinatario, responde dentro de él en vez de abrir uno nuevo.
- [ ] **La aplicación desde la red del IES.** Entrar en `https://asuntos.fmargon.com` desde un
      ordenador del centro (no desde casa): que carga y que `vercel.app` sigue bloqueado, para
      confirmar que hace falta el dominio propio.
- [ ] **Las librerías de PDF, una vez al año** (fila 72, docs/DETALLES-DE-MANTENIMIENTO.md, punto
      5). `pdf.js` (`js/lib/pdf.min.mjs`) va por la 4.2.67; `pdf-lib` (`js/lib/pdf-lib.min.js`) por
      la 1.17.1, la última que hay (sin mantenimiento activo desde hace más de un año, según
      npm). Mirar si ha salido una versión nueva con avisos de seguridad de por medio, y si los
      hay, cambiarla y probar a fondo: leer el sello de un PDF registrado
      (`pruebas/registro-lector-navegador.mjs`), las miniaturas de separar/unir
      (`pruebas/separar-unir-navegador.mjs`) y "Ajustar tamaño" (a mano, más arriba en esta
      lista). Solo pdf.js va como módulo (`import()`); si algún día pdf-lib hiciera lo mismo, el
      cambio de `<script>` a `import()` en `js/pdf-herramientas.js` sería igual que el que ya se
      hizo para pdf.js.
- [ ] **La base de datos de alumnado, desde la carpeta de Drive (filas 142 y 144, 25-sep-2026,
      `docs/ALUMNADO-BD-DESDE-DRIVE.md`).** Las pruebas usan alumnos inventados y una carpeta de
      mentira. En el ordenador que tiene Google Drive para ordenador:
      1. Comprobar que la carpeta «Datos de matrícula» de Drive se ve en el Explorador de Windows y
         que tiene dentro `ALUMNADO-BD.json` (lo deja la base de datos al «Actualizar los datos»).
      2. En el gestor, Ajustes → El centro → «Carpeta de la base de datos de alumnado» → «Señalar la
         carpeta», y elegir «Datos de matrícula». Debajo tiene que decir cuántos alumnos y datos trae
         y de qué fecha.
      3. Abrir la ficha de un alumno → «Ver todo»: deben salir sus tarjetas por apartado (plegadas),
         con la fecha al pie. En el otro ordenador (sin carpeta señalada), igual, desde la copia.
      4. En un asunto, «Añadir relacionados» → Alumnado → «Por datos del alumnado»: elegir Curso y
         Centro de procedencia y comprobar que salen los que deben.

## Fila 203 (papelera que se vacía sola)

- [ ] Con la carpeta real de Dropbox en dos ordenadores a la vez: que no se pisen al vaciar la papelera
  (cada uno relee `papelera.json` antes de borrar) y que `papelera-borrados.json` viaje bien.

## Fila 239 (nombres fijos con número)

- [ ] Con sus carpetas reales de Dropbox, guardar el documento que le dio el error «El nombre no cabe en la
  ruta de Dropbox»: se guarda sin aviso rojo (se llama `AAMMDD TIPO D26-NNNNN.ext`) y Ajustes → El centro →
  «Largo de las rutas» enseña el margen real (en verde, o el aviso de qué ocupa más). Mirar también, con dos
  ordenadores a la vez, que crear un asunto en cada uno da números distintos.

## Por qué esta lista y no una prueba automática

Todas las pruebas de navegador de este repositorio sustituyen el acceso a carpetas por uno de
mentira en memoria (`pruebas/navegador.mjs` y los discos de mentira de cada fichero de prueba).
Eso prueba bien **cómo reacciona** la aplicación a un fichero que falta, a una copia a medias o a
un permiso perdido — pero no prueba que Dropbox, Séneca o Google **de verdad** se comporten como
se espera. Eso solo se ve entrando de verdad, y por eso esta lista existe: no para sustituir las
pruebas automáticas, sino para cubrir justo lo que ellas no pueden.

## Fila 229 — el registro del asunto (1-oct-2026)

- Abrir un asunto de verdad que ya tuviera notas e historia de antes: están todas en el «Registro» de la ficha, ninguna se ha perdido, y el compañero las ve igual desde su ordenador.

## Fila 241 — exportar asuntos (1-oct-2026)

- Con los datos reales del seguro escolar: en Inicio, Filtros → Tipo de asunto «Seguro escolar» y Fechas del periodo; Exportar ▾ → Informe en PDF, marcar «Incluir también los archivados» y la columna «Importe»: el número de cobros y el total coinciden con lo cobrado.

## Fila 238 — certificado de miembro del Consejo Escolar (1-oct-2026)

- Con los ficheros reales de Séneca (`RegMieConEsc …`) subidos con «Añadir ficheros del Consejo Escolar» (Herramientas → Tablas de datos), generar el certificado de una persona conocida: coincide con la hoja «Consejo Escolar - Historial de miembros 2002-2025» (periodos, cargos y ceses).

## Fila 217 — correo con otra cuenta de Google abierta (1-oct-2026)

- Con la cuenta personal abierta en el navegador, pulsar «Probar» en Ajustes › Enviar correo: debe llegar el correo de prueba; si no, debe salir el aviso claro («Google no ha dejado pasar el envío…»).

## Fila 236 — el correo enviado, en PDF (1-oct-2026)

- Enviar un correo real desde la app: aparece el `CORREO` en el asunto. Cuando el destinatario conteste y la respuesta entre por la bandeja y se guarde en el asunto, aparece el HILO como siempre y el `CORREO` del envío sigue en su sitio.

## Fila 248 — «Qué hay de nuevo» (1-oct-2026)

- Cuando se publique la siguiente tarea con un cambio visible, al recargar sale la ventana solo con esa novedad.

- Fila 249 (Por liquidar): liquidar un asunto reservado de verdad y mirar que en el PDF LIQUIDACION sale «(reservado)» en vez del tercero.

## Fila 254 — añadir un campo desde la ficha (2-oct-2026)

- No se ha podido reproducir el «no pasa nada» que contó Francisco (todas las combinaciones pasan en local). En un asunto real del centro, pulsar «+ Añadir campo» en la tarjeta «Campos del asunto», elegir un campo y guardar: si no se añade, ahora tiene que salir un aviso rojo (o ámbar si tarda) que diga qué ha fallado; contar cuál.

## Fila 255 — campos de un hito (2-oct-2026)

- Con un tipo real, añadir un campo desde la pantalla de un hito, rellenarlo, mirar la ficha (rótulo del hito), exportar con su columna y generar un documento con su hueco: sale igual que un campo del asunto. No se ha probado con datos reales del centro.

## Fila 260 — solo consultar (2-oct-2026)

- En casa, en el Chromebook: marcar «En este ordenador, solo consultar» en la pantalla de entrada, entrar y mirar unos minutos (Inicio, un asunto, un documento). Después, en Drive («Ordenadores» → la carpeta → `_GESTOR`), ningún fichero tiene fecha de modificación posterior a la hora de entrada.


## Fila 259 — control del registro (2-oct-2026)

- Herramientas → «Control del registro»: poner «Revisar desde el día…» y subir los dos listados reales de Séneca (entrada y salida). Comprobar que se leen enteros (eñes y acentos bien) y que los códigos (`26EM0427`…) coinciden con los de los documentos ya registrados en los asuntos. Mirar que «Con asunto» y «Sin asunto» tienen sentido con lo que se conoce. Los documentos de asuntos abiertos anteriores a la fila 239 (registro en el nombre del fichero) no se miran: esos apuntes pueden salir «Sin asunto» aunque el documento exista; se arreglan con «Es de este asunto…».

## Fila 263 — la ruta larga avisa y no impide crear (5-oct-2026)

- En el ordenador del compañero, con la copia sin internet ya actualizada, repetir el asunto del aviso («Ver todo» → «Crear asunto con él», mismo alumno y mismo tipo): se crea sin ninguna línea de aviso.
- Guardar un documento en un asunto de antes de la fila 239 con un nombre que no cabe ni recortando: sigue saliendo su aviso rojo y «Guardar» apagado (no se pudo montar con datos de demostración; el código de documentos no se ha tocado).

## Fila 265 — archivar mide antes la ruta (5-oct-2026)

- En el ordenador del compañero, con la copia sin internet ya actualizada, archivar el asunto del aviso (ADMISION, abierto el 28-sep-2026): o se archiva, o sale el cuadro «No cabe en el archivo» y se archiva tras acortar. Si sale otro mensaje rojo, dirá el paso y el fichero: mandarlo por el botón de soporte.

## Fila 266 — cambiar los datos del tercero desde el asunto (5-oct-2026)

- Con un aspirante real sin Nº escolar y un asunto abierto suyo: escribirle el Nº escolar desde «Cambiar los datos» (en su ficha de Personas o desde la ficha del asunto). Sale «Cambia el nombre de las carpetas», y con «Adelante» cambia solo el asunto abierto y la carpeta suya del archivo; los asuntos archivados de dentro conservan su nombre.

## Fila 272 — datos del tercero junto al nombre del asunto (6-oct-2026)

- Con los datos reales del centro: abrir el asunto de un alumno y ver su unidad de verdad junto al nombre; con «Elegir datos» cambiar los 3 datos de alumnado en un ordenador y comprobar que el compañero, en el otro, los ve igual al recargar. Tampoco se pudo comprobar en la demostración el modo «solo consultar» (el botón se apaga solo, como los demás de la ficha; lo cubre la prueba `datos-favoritos`).

## Fila 277 — tipos de asunto que son el mismo (6-oct-2026)

- En el centro, con los datos reales: al entrar tras publicarse esta fila, o sale la línea verde «ANULACIÓN» era el nombre antiguo de «ANULACIÓN DE MATRÍCULA». Los he unido., o sale en Inicio el aviso de tipos parecidos con esa pareja. Después de unirlos, al elegir tipo solo queda ANULACIÓN DE MATRÍCULA.

## Fila 280 — convertir un documento en plantilla (6-oct-2026)

- Con un documento Word de verdad del centro, guardado en un asunto real: en su menú ⋮, «Convertir en plantilla». Mirar que los huecos propuestos tienen sentido y que en «Con la plantilla nueva» el documento conserva su aspecto (tablas, negritas, sangrías, sellos). No guardar si no convence: «Cancelar» no escribe nada.

## Fila 281 — convertir en plantilla un PDF sin Word (6-oct-2026)

- Con un PDF de verdad del centro firmado con AutoFirma, guardado en un asunto real y sin su Word: «Convertir en plantilla». Mirar que el texto sale entero y en orden, y que los sellos de firma y de registro se proponen en «Quitar».

## Fila 284 — plazos legales en la biblioteca (6-oct-2026)

- En el centro, al abrir la app tras actualizarse, sale una vez la línea verde «Plazos legales puestos en N hitos de M guías…». En Ajustes, la guía de «Reclamación de calificaciones»: «Remitir el expediente a la Delegación Territorial» dice «3 días hábiles desde «Registrar la reclamación a la Delegación»». Si faltan los festivos, sale debajo el aviso ámbar con «Ponerlos».

## Fila 285 — «Hacer este hito» (6-oct-2026)

- En el centro, con un certificado de verdad: «Hacer este hito», firmar, registrar en Séneca y guardar el PDF sellado en la carpeta del asunto. La app lo reconoce sin preguntar y el correo sale preparado con ese PDF.

## Fila 291 — problemas con su solución (7-oct-2026)

- Con los datos del centro: abrir Ajustes → Problemas y decir si con cada tarjeta se entiende qué hacer sin preguntar a nadie.

## Fila 292 — problemas que se pueden arreglar (7-oct-2026)

- Con los datos del centro: si en Ajustes → Problemas hay hitos de asuntos que ya no existen, comprobar con uno que «Parece este:» propone el asunto correcto.

## Fila 294 — el PDF de cada persona y el registro de Séneca (7-oct-2026)

- Con un certificado de verdad de un trabajo en bloque: firmarlo y darle registro de salida en Séneca, descargarlo y guardarlo en la carpeta del asunto. La tabla marca sola a esa persona como registrada. Si no lo hace y el PDF sale en «PDF sellados sin colocar», Séneca no conserva la referencia: decírselo a Claude, con el nombre con el que Séneca da el fichero y si los da de uno en uno o todos juntos.

## Fila 295 — enviar a todas las personas del grupo y los avisos (7-oct-2026)

- En el centro, con un grupo de verdad de dos o tres personas (por ejemplo, tú y tu compañero como personal): «Enviar un aviso…» y comprobar que a cada uno le llega su correo, con su nombre, y que al contestar la respuesta llega a quien lo envió.

## Fila 296 — formar un grupo pegando una lista (7-oct-2026)

- Con un listado de verdad exportado de Séneca (por ejemplo, el de transporte escolar): «Nuevo asunto» → «Es para un grupo de personas» → «Pegar una lista» → «o elige un fichero». Casi todas las personas tienen que salir en «Reconocidas». Si muchas van a «No encontradas», decirle a Claude el nombre del listado.

## Fila 299 — el correo al tutor o tutora del grupo (7-oct-2026)

- En el centro, abrir un asunto de SANCIÓN de verdad: el hito se llama «Informar al tutor/a» y, al preparar su correo (Comunicar ▾ → «Tutor/a del grupo»), sale el tutor o tutora real del grupo de ese alumno. Si no sale («No sé quién es el tutor o tutora de…»), mirar cómo escribe Séneca la unidad en la relación de tutorías (Herramientas → Tablas de datos) y en el fichero de alumnado, y decírselo a Claude.

## Fila 303 — asuntos que han perdido su carpeta (8-oct-2026)

- En el centro, Ajustes → Problemas: mirar que el traslado del recorte de la idea 303 sale en la lista «La app ha encontrado la carpeta de N de ellos» con su carpeta del ARCHIVO, repasar la lista, desmarcar lo que no cuadre y pulsar «Enlazar los N». Decir cuántos de los 21 quedan sin encontrar.

## Fila 312 — beber del Centro de datos (9-oct-2026)

- Con datos reales: en Ajustes → Este ordenador, «Carpeta del Centro de datos» → «Señalar la carpeta» y elegir la carpeta «CENTRO DE DATOS» de Google Drive para ordenador. Ver que sale el aviso verde «Traído del Centro de datos: …» con lo que había nuevo, y que en Herramientas → «Traer ficheros de Séneca» sale la línea gris «Datos del Centro de datos, del …».

## Fila 313 — datos del centro y firma desde el Centro de datos (9-oct-2026)

- Con datos reales: escribir los datos del centro y la firma en el Centro de datos, entrar en el gestor y mirar Ajustes → El centro → «Datos del centro y firma»: los campos con valor salen sin poder escribirse y con «Se cambia en el Centro de datos».

## Fila 314 — la fecha «Revisar desde el día» (9-oct-2026)

- En el centro: abrir Herramientas → «Control del registro»: la fecha sale vacía (ya no 01/01/0020), poner la buena escribiendo el año entero y subir los listados.

## Fila 317 — contrato 2 del Centro de datos (9-oct-2026)

- Cuando el Centro de datos haya terminado de recolocar (su fila 7): señalar la carpeta «CENTRO DE DATOS» en Ajustes → Este ordenador y ver que el aviso verde trae el personal docente y el no docente.

## Fila 318 — permisos de las carpetas al entrar (9-oct-2026)

- [ ] En el ordenador del centro, con la copia sin internet ya actualizada: al pulsar «Entrar», el navegador enseña un cuadro por carpeta (alumnado, bandeja y, si está señalada, Centro de datos). Elegir «Permitir en cada visita» en cada uno. A la mañana siguiente, al entrar, no sale ningún cuadro y el panel no enseña esas filas. Si el cuadro no ofrece «Permitir en cada visita», decírselo a Claude: queda una pulsación en «Permitir» por carpeta cada mañana.

## Fila 319 — Lo que tengo ahora (9-oct-2026)

- [ ] En el ordenador del centro, con la copia sin internet ya actualizada: descargar el alumnado de Séneca, traerlo con «Traer ficheros de Séneca» y mirar que la fila «Alumnado de Séneca» de Herramientas → «Traer el alumnado» dice el día y la hora de esa descarga y «A mano. Lo trajo Francisco…».

## Fila 320 — la pantalla de plantillas (9-oct-2026)

- [ ] En el ordenador del centro: abrir Herramientas → «Plantillas» y mirar que están todas las plantillas del centro, que las que cuelgan de un hito lo dicen, y que «Ver» abre bien un Word de verdad del centro.

## Fila 322 — retocar una plantilla de Word (9-oct-2026)

- [ ] En el ordenador del centro: retocar una plantilla de verdad del centro (corregir una palabra), guardarla, generar un documento con ella y mirar que el Word generado conserva el formato, el membrete y las tablas tal como estaban.

## Fila 309 — aviso al claustro de una actividad (9-oct-2026)

- [ ] Con el grupo «Profesorado» de verdad creado, avisar de una actividad real: el correo llega a todo el profesorado, en copia oculta, con el informe adjunto.

## Fila 325 — la versión nueva, sin franja (10-oct-2026)

- [ ] 11. [SOLO FRANCISCO] En el ordenador del centro, **a partir de la segunda mañana** con esta versión: al pulsar «Entrar» con una versión nueva publicada, el navegador enseña un cuadro para la carpeta de la copia. Elegir «Permitir en cada visita» si lo ofrece. La aplicación dice «Actualizando el Gestor…», se recarga y entra sola, sin franja. Durante la mañana, si llega otra versión, no sale la franja: sale «hay versión nueva» junto al número de versión. Si el cuadro no ofrece «Permitir en cada visita», decírselo a Claude.

## Fila 326 — el botón «Soporte» único (11-oct-2026)

- [ ] [SOLO FRANCISCO] En el centro, con la copia sin internet ya actualizada: abajo a la derecha sale el botón «Soporte». Pulsarlo, elegir «Propongo una mejora», escribir «Prueba del botón único» y enviar. Sale «Recibido. Gracias.» sin pedir el correo, y en el Centro de mando aparece una idea nueva del Gestor. Repetirlo una vez en la web, desde casa. (Esta entrada sustituye a las de las filas 213, 240, 261, 262, 268, 269, 315 y 316: el buzón ya no es de este repositorio.)

## Fila 327 — el personal ya preparado (11-oct-2026)

- [ ] [SOLO FRANCISCO] En el ordenador con la carpeta del Centro de datos señalada: Herramientas → «Traer el alumnado»; la fila «Personal 26-27» dice que lo hace el propio Centro de datos y trae las mismas personas que la página del Centro de datos.

## Fila 328 — las empresas, entregadas al Centro de datos (11-oct-2026)

- [ ] [SOLO FRANCISCO] En el ordenador con la carpeta del Centro de datos señalada: al pulsar «Entrar» el navegador pide permiso para editar la carpeta; aceptarlo. Ajustes → Este ordenador → «Carpeta del Centro de datos» dice «Empresas entregadas al Centro de datos: …»; pasado un cuarto de hora, la página del Centro de datos dice «Empresas: …» con el mismo número.

## Fila 329 — las Administraciones, entregadas al Centro de datos (11-oct-2026)

- [ ] [SOLO FRANCISCO] En el ordenador con la carpeta del Centro de datos señalada: Ajustes → Este ordenador → «Carpeta del Centro de datos» dice «Administraciones entregadas al Centro de datos: …»; pasado un cuarto de hora, la página del Centro de datos dice «Administraciones: …» con el mismo número.

## Fila 330 — los cargos, entregados al Centro de datos (11-oct-2026)

- [ ] [SOLO FRANCISCO] Ajustes → Este ordenador → «Carpeta del Centro de datos» dice «Cargos entregados al Centro de datos: …»; pasado un cuarto de hora, la página del Centro de datos dice «Cargos: …» con el mismo número.

## Fila 343 — repartir cortando por alumno (13-oct-2026)

- [ ] [SOLO FRANCISCO] Con el PDF real del Informe final de etapa de Primaria (CEIP Jorge Guillén, 896 páginas), en un asunto sin relacionados: «Repartir entre terceros» debe proponer 150 trozos, con las dos alumnas que tienen dos informes en dos trozos cada una (ámbar suave «Mismo alumno…»).

## Fila 344 — etiquetas (14-oct-2026)

- [ ] [SOLO FRANCISCO] Imprime una hoja de etiquetas en papel normal (Herramientas → Etiquetas, tamaño real 100 %) y ponla a contraluz sobre una hoja de etiquetas de verdad: si no cuadra, «Ajustar márgenes» en ese modelo. Comprueba también que las direcciones del RegAlum real salen en «Sobre» (si faltan, dime los títulos de las columnas de la dirección).

## Fila 349 — comprimir PDF y pasar a A4 (15-oct-2026)

- [ ] [SOLO FRANCISCO] Con un PDF real que llegó enorme al centro: guárdalo en un asunto (se pasa a A4), súbelo a Séneca y mira que el sello sale a su tamaño normal. Y con un PDF que llegue por la bandeja de Gmail, que salga la casilla «Pasarlas a A4» si sus hojas son grandes.

## Fila 352 — aviso al claustro desde el personal docente (16-oct-2026)

- [ ] [SOLO FRANCISCO] Con los datos reales, en una actividad pulsa «Avisar al claustro»: la Copia oculta lleva al profesorado que está hoy en el centro y **no** sale el correo de Bonilla Cascado, Manuel (ya no está), ni el del personal no docente. Si a algún docente le falta el correo, sale el aviso ámbar con su nombre.
- [ ] **El orden de columnas de Inicio, con los datos reales y en dos ordenadores (fila 368, `docs/INICIO-COLOCACION-Y-COLUMNAS.md`).**
      En el ordenador del centro, arrastrar los títulos de Inicio hasta dejar Inicio · Tipo · Tercero · Plazo · Hito actual · Le
      toca a; después entrar con el mismo nombre en otro ordenador. Ver: que sale en el mismo orden en los dos, y que
      «Restablecer columnas» (en «Filtros») vuelve al de siempre.

## Fila 408 — cambiar el tipo renombra la carpeta y trae la guía (21-oct-2026)

- [ ] [SOLO FRANCISCO] Al entrar con los datos reales: el asunto A26-0465 de Álvaro Baute sale en Inicio con el tipo «Expulsión del Centro»; su carpeta conserva 261020, A26-0465 y el alumno (solo cambia el tipo); y te pregunta si traer la guía de «Expulsión del Centro» (lo ya hecho en sus hitos sigue ahí).

## Fila 398 — archivar sin esperar (21-oct-2026)

- [ ] [SOLO FRANCISCO] Con el primer asunto real que archives después de publicar (`docs/GUARDAR-SIN-PERDER-Y-ARCHIVAR-RAPIDO.md`, parte 2): al pulsar «Archivar» sale de la lista al instante y puedes abrir otro; arriba sale «Archivando…» y se quita solo cuando la carpeta ya está en el archivo de Dropbox. Si Dropbox tiene un fichero abierto y el traslado falla, el asunto vuelve a la lista y sale un aviso rojo con botón de cerrar.

## Fila 411 — correo desde la cuenta común (21-oct-2026)

Después de los pasos de `docs/TE-TOCA.md` (fila 411):

- [ ] [SOLO FRANCISCO] Etiquetas «GESTOR» un correo en la cuenta común y aparece en «Ha llegado» del Gestor, en el ordenador de Francisco y en el de Diego.
- [ ] [SOLO FRANCISCO] Envías un correo desde un asunto: quien lo recibe ve «Administración · IES Fuente Lucena» y la dirección 29700692.administracion@g.educaand.es.
- [ ] [SOLO FRANCISCO] Ese correo queda en «Enviados» de la cuenta común, no en la de Francisco.
- [ ] [SOLO FRANCISCO] Un correo etiquetado «GESTOR» en la cuenta personal de Francisco ya no aparece en el Gestor.

- [ ] [SOLO FRANCISCO] (fila 414) En Ajustes → tipo «Elecc. Consejo Escolar» → guía, el hito de recepción de candidaturas tiene «Recibe varios documentos» (marcarla es el paso de la fila 415); al guardar una candidatura real, la casilla de espera no sale, el hito sigue abierto y la candidatura queda dentro.

## Fila 416 — la guía manda en los hitos (22-oct-2026)

- [ ] [SOLO FRANCISCO] Tipo «Elecc. Consejo Escolar», hito «Registrar de salida en Séneca»: cambia su título en la guía y mira que sale nuevo en los asuntos abiertos donde no está empezado y sigue viejo donde ya hay una tarea marcada. Quita un hito de la guía y mira que desaparece solo de los que no lo habían empezado.

## Fila 417 — traer un hito de otro tipo (22-oct-2026)

- [ ] [SOLO FRANCISCO] En la guía de «Certificado», «+ Traer un hito de otro tipo», busca «Registrar de salida»: sale bajo «Elecc. Consejo Escolar»; lo eliges, entra con sus tareas, y si lo cambias aquí el de «Elecc. Consejo Escolar» sigue igual.

## Fila 423 — botón «Ruta» de cada documento (22-oct-2026)

- [ ] [SOLO FRANCISCO] En Séneca, al adjuntar, pega la ruta copiada con «Ruta» de la factura D26-00259 en la ventana de elegir fichero: abre directamente la factura, sin buscarla.

## Fila 425 — la ficha con vista de trabajo, parte A (22-oct-2026)

- [ ] [SOLO FRANCISCO] Abre el asunto de Nicolás Amortegui (A26-0464) y el de Elecciones al Consejo Escolar: se ven a la vez el hito (a la izquierda) y la carpeta (a la derecha), y en Elecciones los documentos del hito abierto llevan su marca «Hito N».

- (Fila 426, 23-oct-2026) En el asunto de Nicolás (4º ESO E), la franja «Datos del asunto» de «Trabajo» enseña 4º ESO E y su NIE, y se copian con un clic.

## Fila 436 — la línea de datos en las listas de documentos, parte B (23-oct-2026)

- [ ] [SOLO FRANCISCO] En la carpeta del asunto real de Elecciones al Consejo Escolar, bajo la solicitud de candidatura de Francisco Manuel Garrido Mérida, se lee «Candidato: Garrido Mérida, Francisco Manuel»; la misma línea sale en los documentos del hito y en la lista de adjuntos de un correo. En el JUSTIFICANTE del asunto A26-0464 (parte A) sale «Alumno: …».

## Fila 439 — cada documento en una sola línea (23-oct-2026)

- [ ] [SOLO FRANCISCO] En el asunto A26-0464 (Nicolás Amortegui), los cuatro documentos de la carpeta caben a la vista sin bajar y se lee en cada línea lo necesario para saber cuál es.

## Fila 440 — todo el correo de la cuenta común entra solo (23-oct-2026)

- [ ] [SOLO FRANCISCO] Un correo que Gmail manda a spam no aparece en «Ha llegado».
- [ ] [SOLO FRANCISCO] Al descartar un correo desaparece; si contestan en esa conversación, el mensaje nuevo sí aparece.
- [ ] [SOLO FRANCISCO] Un correo antiguo al que pones la etiqueta GESTOR aparece en «Ha llegado».
- [ ] [SOLO FRANCISCO] Una respuesta a un correo de un asunto entra en ese asunto y no sale repetida en «Ha llegado».
- [ ] [SOLO FRANCISCO] (fila 441) Contestas desde un asunto a un correo recibido, dejando el asunto que trae el cuadro: el destinatario lo recibe con ese asunto, no con «Re:» y el suyo; si contesta, su respuesta entra en el mismo asunto de la app.
- [ ] [SOLO FRANCISCO] (fila 441) Si en el cuadro escribes el mismo asunto que puso el remitente, la respuesta sale dentro de su conversación.
- [ ] [SOLO FRANCISCO] (fila 449) Guardas un documento de «Ver todo» en el asunto A26-0464 (Nicolás Amortegui) en el ordenador del centro: el aviso «Ir al asunto» se queda hasta cerrarlo, abre «Trabajo» en el hito y «← Volver a Ver todo» te devuelve; lo mismo con un correo de Gmail.
- [ ] [SOLO FRANCISCO] (fila 451) En el ordenador del centro, En Administración + En espera + Por liquidar suman lo mismo que «Todos los abiertos» (26 el 21-oct), y el asunto que faltaba sale en «En Administración», al final, con «Añade un hito o archívalo».

## Fila 459 — el otro ordenador, casa y la copia sin internet en Drive (24-oct-2026)

- [ ] [SOLO FRANCISCO] Después de pasar a Drive, abrir el asunto de las Elecciones al Consejo Escolar desde el ordenador de Diego y desde casa, y comprobar que el marcador de la copia sin internet es el mismo en los dos ordenadores del instituto.

- Fila 463 (editor de la guía a dos columnas), [SOLO FRANCISCO]: abre la guía real de EXPULSIÓN DEL CENTRO (Ajustes → su tarjeta → «Cambiar la guía») y mira que se ve a todo lo ancho, con los hitos a la izquierda, el elegido a la derecha, los datos rotulados y las tareas a la vista, y que el hito de la comunicación a la familia y el tutor se ve bien.

- Fila 464 (tareas en una línea), [SOLO FRANCISCO]: en la guía real de EXPULSIÓN DEL CENTRO, abre el hito «Comunicación a la familia y tutor» (o el de título parecido) y mira que la tarea «Se envía comunicación por mail al tutor de la unidad…» sale en una línea, que al pulsarla se abre con «A quién», «Por dónde» y «Plantilla de correo» («Notificación Sanción Tutor/a y Familia»), y que desde un asunto real de expulsión, «⋮ → Abrir en la guía» abre el editor con esa tarea abierta y resaltada.

- Fila 501 (ficha de entrega de libros), [SOLO FRANCISCO]: con el listado de libros real ya en el Centro de datos, crea un asunto FICHA ENTREGA LIBROS de un alumno de 1º ESO, genera la ficha y compárala con el modelo del centro (título, tabla de libros, texto, firmas). Mira también el aspecto del Word en Word de verdad.

- Fila 465 (parte C, 4-nov-2026) [SOLO FRANCISCO]: en la guía real de EXPULSIÓN DEL CENTRO, hito de comunicación a la familia y tutor, abre la tarea del correo, pulsa «Ver y cambiar el texto» y comprueba que sale «Notificación Sanción Tutor/a y Familia»; cambia una palabra, guarda y comprueba que vuelves a la misma tarea.

- Fila 515 (documentos firmados, 5-nov-2026) [SOLO FRANCISCO]: con un PDF real firmado con AutoFirma y otro firmado dentro de Séneca, guárdalos encima de un documento tras pulsar «Ruta» y mira que la app los reconoce («Firmado» en la línea gris) y cuenta bien las firmas («Firmado (2)» si lleva dos). Claude no ha visto ninguno real. Si lo firmado en Séneca no lleva firma interna en el PDF, no se reconocerá.

- Fila 523 (tarea «Firmar un documento», 5-nov-2026) [SOLO FRANCISCO]: con un PDF real firmado con AutoFirma y otro firmado dentro de Séneca, guárdalos encima del documento de una tarea «Firmar un documento» tras pulsar «Ruta» y mira que la tarea se marca sola (con 2 firmas necesarias, que la primera no la marca y avisa, y la segunda sí). Lo automático solo cuenta firmas de un PDF de prueba inventado.

- [ ] 530. [SOLO FRANCISCO] Generar un Word real de una tarea de «Generar» con un dato escrito en la propia tarea (por ejemplo «País de destino» en una baja por traslado), abrirlo en Word y mirar que el dato sale en su sitio, y que otro documento que usa el mismo dato ya lo tiene.
- [ ] 531. [SOLO FRANCISCO] Con el Dropbox del centro: en un asunto abierto, «+ Añadir tarea» → crear una tarea nueva con plantilla nueva (se abre el editor de plantillas de siempre); y «Cambiar la tarea» (⋮ de una tarea común) con asuntos abiertos de varios tipos: avisa de los tipos y los otros asuntos abiertos siguen como estaban.
- [ ] 546. [SOLO FRANCISCO] Con el ARCHIVO real, abrir Herramientas → «Tipos y su uso» y mirar que los tipos en MAYÚSCULAS (los de Diego y tuyos) ya no salen marcados como sin usar y tienen sus archivados y su último uso.
- [ ] 551. [SOLO FRANCISCO] Con las guías reales, Herramientas → «Aplicar el plan de las guías»: leer «No encontrado» (nombres del plan que no estén tal cual en las guías) y, si todo es razonable, aplicar. Después mirar un par de guías (por ejemplo la de CAMBIO DE GRUPO) y que un asunto abierto sigue igual.

- [ ] Fila 460 (traslado a Drive, 12-nov-2026) [SOLO FRANCISCO]: en el Edge del ordenador de Diego, mira en Ajustes → «Este ordenador» que la carpeta del Centro de datos y la de correos (`C:\Google Drive\GESTOR-BANDEJA`) están señaladas y guarda el favorito; y observa si las respuestas a correos enviados desde la app llegan a su asunto. Pasado un mes (hacia el 12-dic-2026) se puede borrar «NO USAR – pasado a Drive el 12-11-2026» de Dropbox.
- [ ] 648. [SOLO FRANCISCO] Con las carpetas reales en Google Drive (con Diego fuera de la app): Herramientas → «Acortar las carpetas del archivo» y mira cuántas dice; al terminar, que el archivo queda con los nombres cortos en los dos ordenadores, y que archivar un asunto con número entra sin el nombre de la persona.
- [ ] 657. [SOLO FRANCISCO] En el instituto, con los datos reales: Herramientas → «Aplicar el repaso de la lista común». Lee la vista previa (qué hitos se juntan o cambian de nombre, guía por guía, y «No encontrado») y pulsa «Aplicar». Después abre la guía de MATRICULA (seis hitos, con los pasos de Séneca juntos), crea un asunto de CERT. MATRICULA (el último hito, «Enviar el certificado», trae el registro de salida y el envío) y mira que las tareas llevan su acción en la etiqueta («En Séneca», «Comprobar»…). Un asunto que ya estaba abierto sigue igual.
- [ ] 659. [SOLO FRANCISCO] En el instituto, con los datos reales: Herramientas → «Aplicar el repaso del dónde». Lee la vista previa (acciones que cambian, hitos «Archivar» que se quitan, tareas que no están en el plan y «No encontrado») y pulsa «Aplicar». Después abre un asunto de CERT. MATRICULA y mira que «Enviar el documento al solicitante…» lleva su sitio («Correo electrónico») junto a «Enviar»; en «+ Añadir tarea», elige «Registrar» (propone «Séneca · Registro» y «Qué documento»); y en Ajustes → El centro → «Sitios» corrige las zonas de Séneca (las que puse son de partida).
- [ ] 660. [SOLO FRANCISCO] En el instituto, con los datos reales: crea un asunto de un tipo nuevo (sin guía) y mira que nace sin hitos y con la marca encendida; «+ Añadir hito», elige una fase y añade un hito nuevo con su tarea («correo» en «Qué se hace»); crea otro asunto de ese tipo y mira que trae lo que añadiste. En un asunto de CERT. MATRICULA apaga la marca, borra una tarea y mira que la guía no cambia. Después del repaso de la 659, mira que «+ Añadir hito» enseña hitos comunes en cada fase.
- [ ] 661. [SOLO FRANCISCO] En el instituto, con datos reales: en «Por clasificar» pulsa «Guardar en un asunto», elige un asunto y mira que el cuadro pide hito y tarea y que el documento no entra hasta pulsar «Guardar». Después guarda un correo con adjuntos y en el Registro del asunto pulsa «Abrir el correo» y «Abrir el hilo»: que se abren los PDF de verdad desde la carpeta de Dropbox.

- (fila 695, 17-nov-2026) Enviar un correo real desde «Enviar ▾» de la cabecera (con el script de Gmail al día) y comprobar que queda en el Registro con su PDF CORREO y sin marcar tareas. Generar un documento desde una tarea «Generar documento» sigue como siempre.
- (Fila 698) En el instituto: Ajustes › El centro › Tipos de documento › ⋮ de un tipo › «Recorrido»: guardarlo, recargar y ver que sigue; y mirar que RESOLUCION y CERTIFICADO salen una sola vez y que si RESOLUCIÓN o CERTIFICACION tenían campos del nombre o texto por defecto, se repasan (no se llevan solos). Con datos reales; no visto con la copia de pruebas porque se reinicia al recargar.
- (Fila 701) En el instituto, con datos reales: escribir la guía de AULA DE CONVIVENCIA como lista de tareas (con algún «Cuándo se hace»), crear un asunto de ese tipo y, desde él, «⋯» › «Cambiar la guía…»; mirar que las tareas salen en orden y que «Falta: …» se rellena ahí mismo.
- (Fila 703) En el instituto, con datos reales: en un asunto «lista de tareas», una tarea con papel COMUNICACION: generar el documento, ponerlo a firmar y guardar en la carpeta el PDF firmado (con las firmas que pida el tipo) y luego el sellado, y ver que «Firmado» y «Registrado» salen con ✓ solos; con una plantilla que diga otra firma, que valga la de la plantilla.
- (Fila 704) En el instituto, con datos reales: en una tarea de papel con documento generado, «Poner a la firma» y mirar el día propuesto e Inicio › «En espera»; guardar en la carpeta el PDF firmado y ver que la espera termina sola; pulsar «Registrar» (ruta copiada, «Falta el sellado») y guardar el PDF sellado y ver «Registrado» con ✓. Con dos papeles a la firma a la vez, que cada PDF marque el suyo.
- (Fila 705) En el instituto: enviar un correo de verdad desde «Enviar correo» de una tarea de papel (Gmail real) y mirar que «Enviado» queda con ✓ solo, con el documento adjunto y a quien dice el recorrido. [solo en: instituto]
- (fila 722) Pegar una lista real de Séneca o de una hoja con cabecera: el cuadro nombra bien las columnas. Hacer una plantilla de documento Word con `{campo:Columna}` y «Generar para todos»: cada documento lleva su dato y a quien le falta se le ve amarillo. Enviar de verdad a una o dos personas de prueba. (No visto: son datos y correo reales.)
- (Fila 723) En el instituto, con datos reales: crear un asunto «EXPULSIÓN AULA CONVICENCIA» con un alumno y un tutor legal (o dos), poner el primer día y los días lectivos, generar la nota y leerla entera (las dos hojas, con el membrete y el firmante de Jefatura de Estudios), ponerla a la firma, registrarla y enviarla por el correo real; mirar que «Recibir la parte firmada» queda esperando a la familia con su día. Lo de grabar en Séneca sigue por averiguar (Francisco).

- (fila 646, 25-nov-2026) «Coger de Por clasificar»: comprobar la ✕ del cuadro del nombre al venir de la lista, y la tarea de añadir documento en un asunto con el hito cerrado de verdad (no debe salir el botón).

- (Fila 770) Solo en el Chromebook de Francisco: pulsar «Ruta» en un asunto, abrir «Adjuntar» en Séneca o en Gmail, pegar en la lupa y ver que sale la carpeta; pulsar «Abrir en Drive» y ver que Drive enseña la carpeta del asunto. [solo en: tu Chromebook]

- (Fila 772) Con el script de Gmail actualizado (fila 799): enviar un correo con negrita, una lista y una tabla y ver cómo llega a la bandeja; abrir el PDF CORREO que queda en el asunto y mirar que lleva la negrita y la tabla con sus líneas; «Copiar Cuerpo» y pegar en Gmail. [solo en: la app real]

- (Fila 779) En el centro real: «Cargar las plantillas del centro» y mirar que «Devolución de libros de gratuidad» queda una vez en ANULACIÓN MATRÍCULA y otra en TRAS. MATR. VIVA, y ya no en TRASLADO; generar el certificado desde un asunto de anulación y ver que dice «que causa baja en este centro». (La demostración no tiene el tipo TRAS. MATR. VIVA ni asuntos de anulación; el reparto entre tipos lo cubre `pruebas/tipos-nombre.mjs`, apartado 3b.) [solo en: la app real]

- (Fila 782) Con un envío real por la Ventanilla Electrónica: poner un tipo con «A quién: Otro centro u organismo» y «Por dónde: Ventanilla Electrónica», registrar de salida el documento firmado y ver que «Enviado» se marca solo y la tarea queda hecha. (La demostración no tiene carpeta real: lo cubre `pruebas/tarea-de-papel.mjs`, apartado 25b.) [solo en: el instituto]

- (Fila 783) En el centro real, con una guía «sin hitos» que tenga una tarea de papel seguida de «Copia a otra carpeta»: registrar el papel y ver que el fichero aparece en la carpeta y la tarea queda hecha; sin permiso sobre la carpeta, ver «Dar permiso». (La demostración no tiene carpetas reales; lo cubre `pruebas/guia-como-lista-de-tareas.mjs`, apartado 11.) [solo en: el instituto]

- (Fila 804) Con un asunto real y el monitor ancho: abrir un documento y leer a la vez tareas, documento y datos; probar también una imagen y el documento abierto desde una tarea «Registrar». En el Chromebook, la tira «Tareas». (El revisor no pudo ver una imagen ni un documento abierto desde el bloque «Registro».)
- (Fila 787) [SOLO FRANCISCO] En el instituto, con los datos reales: Herramientas → «Pasar los tipos al molde nuevo», abrir el bloque y mirar que «No encontrado» sale vacío (o solo con tipos que ese centro no tiene) antes de pulsar «Pasarlos».

- (Fila 804) Un documento abierto desde un apunte del bloque «Registro» y un PDF o Word dentro de un asunto sin hitos: en la copia con datos inventados no hay ninguno que se pueda abrir.

- (Fila 805, 4-dic-2026) La demo no trae «Aviso de recogida del título» ni «Matrícula con horario»: el revisor no pudo ver que el horario sale sin preguntar en esos dos documentos, ni con una plantilla vieja `{campo:Horario de atención al público}`, ni que con los horarios vacíos se pregunta como antes. Solo lo cubre la prueba `horarios-del-centro`. Mirar con datos reales cuando Francisco escriba los horarios en el Centro de datos.
- (Fila 810) Con un correo real de la bandeja que traiga una factura adjunta ya guardada, ver que su tarjeta lleva la línea roja «Factura repetida…». En la demostración no se puede ver.

- (Fila 806, 5-dic-2026) Imprimir la «Relación del grupo para firmar» de un asunto de grupo real y mirar que cada unidad sale en su hoja, con el título y el centro arriba en todas las hojas y la fila de títulos repetida si la tabla pasa de página. El revisor solo vio el contenido del .docx y el visor de la app.
- (Fila 803, 5-dic-2026) Con un OFICIO real puesto a la firma de Dirección solamente, guardar el PDF con una sola firma y mirar que «Firmado» se marca (la demo no deja dar firmas con clics; lo cubre la prueba `elegir-quien-firma`). Y abrir el Word generado y ver que el pie de firma sigue siendo el de la plantilla.

- (fila 807, 5-dic-2026) Con una baja real a petición: generar «Solicitud de baja de matrícula» y mirar en Word que la solicitud y la resolución de Dirección caben en una hoja y se leen bien; comprobar que el correo «Comunicación baja matrícula» existe en el centro (la tarea 5 lo nombra).

- (Fila 809, 5-dic-2026) Simulado con datos inventados el mismo día: acuerdo y resolución caben en una hoja con el recibí y la fecha se lee como fecha (convertidos con LibreOffice). Sin ver en Word real ni con un expediente real.

- (Fila 899, 7-dic-2026) Al poner la próxima guía real de Claude, mirar que el correo cuyo adjunto cambia (`adjuntar`) adjunta de verdad el tipo nuevo al enviarlo desde un asunto: el revisor no lo vio en pantalla (el editor de la plantilla no enseña el tipo que adjunta); lo cubre `pruebas/guia-propuesta-pasos.mjs`.

- (fila 903, 7-dic-2026) Robot de Séneca: probado solo con una copia local de Séneca. Falta verlo en el Séneca real: nombres de los campos del Libro de entrada y de salida, el icono de «Nuevo asiento», el clip y su ventana, y la descarga del PDF sellado. [SOLO FRANCISCO, con la extensión instalada: fila 905]

- (fila 953, 14-dic-2026) Robot de Séneca, recorrido entero: probado con la copia local de Séneca (hecha con lo visto el 14-dic) y con la extensión cargada de verdad, no en el Séneca real. Sin ver allí: (a) los títulos de pantalla («LIBRO DE ENTRADA», «ASIENTO DEL LIBRO DE…», «ARCHIVOS ADJUNTOS DEL ASIENTO») y el menú Comunicaciones › Registro electrónico, que el robot busca por su texto; (b) dónde sale el «Nº de registro» tras guardar (el robot lo lee de la casilla con esa etiqueta o, si no, del texto de la pantalla); (c) qué pantalla sale justo después de pulsar «Adjuntar»; (d) cómo abre «Ver documentación» el visor del PDF y cómo se cierra; (e) que las casillas `C_CATALOGO`, `X_PROASILIBCEN`, `D_TIP_REM`, `C_RECEPCION` sean listas de las que se elige por su texto. [SOLO FRANCISCO, con Claude mirando por su Chrome: primer registro real de entrada y de salida, fila 956] (15-dic-2026: en el Séneca real el robot llegó solo a la lista del Libro de entrada por el menú; lo demás queda para el primer registro real)

- (fila 910, 10-dic-2026) Robot de Séneca desde todos los «Registrar»: probado solo con la extensión simulada y la copia local de Séneca. Falta el primer registro de verdad en el instituto (Chrome «Centro educativo» con el robot): «Registrar» de un papel real, repasar el asiento, pulsar «Aceptar» y ver que el sellado llega solo al asunto.

- (Fila 840, 10-dic-2026) El revisor no pudo ver: (a) un tipo con «Fecha límite» pedida al crear pasada a «Añadidos a mano» con la casilla marcada (la demo no trae ninguno; sí lo hace con «¿Quién lo pide?» y «Importe»); (b) «+ Añadir dato» en un asunto de lista de tareas apuntado «por repasar» en el editor de la guía (no hay asunto de lista de tareas identificable en la demo); (c) la tarjeta «Campos de este hito» (no existe en la demo). Detalle: con el tipo ya abierto delante, la tarjeta no se refresca al volver de la plantilla hasta salir y volver a entrar; y el Registro escribe la fecha como 2026-12-20.

## Fila 954 (14-dic-2026) — clases de cada libro
- En el Séneca real: «Registrar» de una factura pone «Facturas» en «Clase de documento» del Libro de entrada, y el de un oficio «Oficios» en el de salida (los textos de las 18 y 15 clases están copiados de la lista vista el 14-dic-2026 y no se han comparado con Séneca en directo).

## Fila 955 (14-dic-2026) — remitente o destinatario, modo y extracto
- En el Séneca real: qué hace la lupa de «Número» (y la del código de centro) cuando encuentra y cuando no encuentra a la persona (el robot da por «no encontrada» que, pasado un momento, empresa, apellidos y nombre siguen vacíos); si la lupa es el primer botón junto a la casilla; y cuáles son los textos reales de «Procedencia/Destino» (los 17 de `docs/917-SENECA-VISTO.md`). Probado solo con la copia local de Séneca.
- El modo «Correo electrónico» solo sale en los documentos que se guarden desde la bandeja desde hoy; los de antes salen «Entrega en mano».

## Fila 964 (14-dic-2026) — Abrir otro asunto
- Un asunto de grupo con una guía de lista de tareas que lleve «Abrir otro asunto»: no ofrece el botón y dice «Para un grupo, en una próxima versión» (la demostración no tiene un grupo con lista de tareas; la prueba lo comprueba solo con una ficha simulada).
- Con el Google real: que el número del asunto nuevo llega y la unión se guarda por él.

- (fila 965, 14-dic-2026) El robot real ya recorrió una ruta buena y una con un nombre que no existe (15-dic-2026). Falta mirar: el botón «Abrir en Séneca» dentro de una tarea de una guía que lleve «Dónde se hace» (se puede al usar el primer asunto real con ruta), dos menús con el mismo nombre (el robot coge el primero que ve) y el caso del robot antiguo (versión 2.1.0 o menos: sale «El robot de este ordenador es antiguo. Sigue la ruta a mano…»), que no se pudo simular.

- (fila 966, 14-dic-2026) Un asunto de grupo real (abono de transporte, entrega de libros): poner las acciones a sus tareas y ver la cuenta. Sin ver todavía: el envío de verdad a cada persona con el correo de Gmail (la prueba usa los envíos apuntados, no manda correos), y «Poner a la firma» con «llegados N de M» (no hecho: queda como IDEA).

- [ ] **Firmas de un grupo, con el sello de Séneca (fila 972, `docs/972-FIRMAS-DE-UN-GRUPO.md`).**
      En un asunto de grupo con certificados puestos a la firma, guarda en la carpeta un PDF que vuelva de la
      bandeja de firmas de Séneca (firmado y registrado a la vez): debe subir «llegados N de M» y, a la vez, quedar
      registrada esa persona. El revisor no pudo simular el sello real de Séneca. [SOLO FRANCISCO]
      (15-dic-2026: Claude lo simuló con datos inventados. Con la casilla «Estos documentos se registran en Séneca» marcada
      funciona; sin ella el PDF no se coloca: idea 973 de la cola. Queda sin ver solo un PDF real de la bandeja de firmas.)

## Fila 1033 · listado para el pago de la AITE
- «Enviar el listado a Secretaría»: que el correo salga a la dirección real de quien ocupa Secretaría (en la demo sale la del tercero del asunto) y con el PDF adjunto.
- Abrir el PDF del listado en el visor del Chromebook y ver que cabe (apaisado, con membrete).
- Con los datos reales, tras la primera entrada: el tipo «AITE - PAGO Y JUSTIFICACIÓN» con su guía («Pago» y «Justificación») y sin guías viejas; el asunto del curso con las dos tareas nuevas.

## Fila 1034 · apuntar la transferencia de la AITE
- Con los datos reales, tras la primera entrada: el asunto «AITE - PAGO Y JUSTIFICACIÓN» del curso tiene la tarea «Apuntar la transferencia» detrás de «Enviar el listado a Secretaría», sin tocar lo hecho.
- Dos ordenadores a la vez (Francisco y Diego): que uno apunte la fecha de un listado mientras el otro tiene la ventana abierta; el segundo debe leer «ya tiene apuntado qué ha pasado con su pago» y no escribir nada.
- Cuando Secretaría haga las primeras transferencias: apuntar la fecha y ver que sale en el recibí de un alumno.

- (21-dic-2026, fila 1036) Cambiar sus fechas en «Crear varios desde una lista» cuando la nota del asunto ya está generada: tiene que salir «La nota de este asunto lleva las fechas antiguas» con «Volver a generar» (o el aviso ámbar si ya está firmada, registrada o enviada). El revisor no pudo generar la nota en la demostración.

- (21-dic-2026, fila 1037) Con Gmail de verdad: crear los asuntos de un correo de Jefatura → el correo queda «leído» en recibidos (no archivado); cerrar dos de los tres asuntos → sigue en recibidos; cerrar el último → se archiva; reabrir uno → vuelve a recibidos. Y una respuesta de Jefatura que solo dice «Gracias» no ofrece crear asuntos.

- (21-dic-2026, fila 1042) Imprimir en papel, desde un asunto, un formulario del centro escaneado: tiene que salir entero. Y un envío por correo que falla y se repite: una sola copia y un solo número (lo cubre `pruebas/formularios-pdf.mjs`, no visto en pantalla).

- (fila 1047, 22-dic-2026) Con protocolos de verdad que pesen mucho: que «Reducir el tamaño», si no consigue bajar de 20 MB, lo diga. El revisor no pudo provocarlo. Y «+ Añadir un protocolo» eligiendo un PDF del ordenador (en la copia de pruebas no se abre el selector).
- (fila 1048, 22-dic-2026) Con un envío de absentismo de verdad: firmar y registrar el PDF unido y abrirlo (que sigan el oficio, el listado y el informe, legibles), y «Enviar correo» con ese PDF registrado y los protocolos. En la copia de pruebas no se puede firmar y registrar deja una página en blanco, así que el revisor no lo vio.
