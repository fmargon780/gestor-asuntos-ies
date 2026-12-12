# 942 — Acciones de botón y ventana en las tareas de la guía

**Título llano:** Las tareas de la guía pueden grabar datos, entregar, recoger, publicar, pagar y archivar
**Para qué:** que una tarea de la guía apunte lo que se hizo (a quién se entregó, dónde quedó el papel, cuánto se pagó) y quede hecha al apuntarlo, en lugar de marcarse a mano sin dejar nada escrito.
**Partes (tema 941):** 1) Acciones de botón y ventana, y la palabra «Acción» (fila 942) · 2) Cobrar, con la lista de precios (fila 943) · 3) Rellenar datos del asunto y Comprobar (fila 944)

## Lo que escribió Francisco
Tema 941 (reflexión del 11-dic-2026): «Las tareas de la guía con todo lo que ya hace la aplicación. Para qué: que una tarea de la guía pueda llevar como ayuda grabar o cambiar datos, comprobar, entregar, recoger, publicar, cobrar o pagar y archivar.» Ideas que entran: 928 («Hacer una pregunta»), 929 («Enseñar datos para comprobar»), 931 («Rellenar datos del asunto»), 935 («Guardar el papel»: apunta en qué sitio del archivo queda el original) y 938 («Cobrar o pagar»).
Durante el diseño (12-dic-2026): «¿es la palabra Ayuda la mejor para definir lo que estos elementos de automatización son?» (eligió «Acción»); «Cobrar o pagar deben formar parte de una misma Ayuda o sería mejor dividirla en dos?» (separadas).

## Lo que entendió Claude (acordado con Francisco el 12-dic-2026)

**La palabra «Acción» sustituye a «Ayuda»** en todos los textos de pantalla de las tareas de la guía: «+ Acción», «¿Qué acción lleva esta tarea?», «Quitar la acción», «No encuentro la acción que necesito» (y su línea: «Avisa por «Soporte» con la frase de la tarea, para programar esa acción»), el aviso «Falta una acción para: …», y cualquier otro texto visible que diga «ayuda» refiriéndose a esto. La tarea es lo que hay que hacer (una frase); la acción es lo que la aplicación hace o apunta para cumplirla. «Cómo se hace» y los textos al pasar el ratón no cambian.

**La lista de «+ Acción» va en dos bloques**, cada uno con su rótulo:
- «Con un documento»: Recibir un documento, Generar un documento con una plantilla, Añadir documento, Poner a la firma, Registrar, Enviar, Copiar a otra carpeta.
- «Sin documento»: Llamar, Grabar o cambiar datos, Rellenar datos del asunto, Comprobar, Entregar, Recoger, Publicar, Cobrar, Pagar, Archivar. En esta fila salen las seis de abajo; Cobrar llega con la fila 943 y Rellenar datos del asunto y Comprobar con la 944 (hasta entonces no salen).
- Debajo de los dos bloques, «No encuentro la acción que necesito».

**Las seis acciones de esta fila.** Cada una con su nombre, su línea de lo que hace, sus preguntas en la guía (con todas las respuestas a la vista y su línea de consecuencia, como las demás acciones), su botón en el asunto y su ventana:
- **Grabar o cambiar datos.** Línea: «Para lo que se hace en Séneca o en otro programa. Se marca al pulsar «Grabado».» Sin preguntas. Botón «Grabado»: ventana con los pasos de «Cómo se hace» de la tarea numerados y «Copiar los pasos» (sin pasos: «La guía no dice cómo se hace. Se puede escribir en «Cómo se hace» de la tarea.»), Fecha (hoy) y Nota.
- **Entregar.** Línea: «Apunta a quién se entrega y cuándo.» Pregunta «¿A quién se entrega?»: la persona del asunto, Familia, Tutor/a del grupo, Dirección, Jefatura de Estudios, Secretaría, «Se elige en cada asunto». Botón «Entregado»: ventana con «A quién se entrega» (lista de personas con su nombre, propuesta la de la guía), Fecha (hoy) y Nota.
- **Recoger.** Igual: línea «Apunta de quién se recoge y cuándo.», pregunta «¿De quién se recoge?», botón «Recogido», ventana con «De quién se recoge».
- **Publicar.** Línea: «Apunta cuándo se publica y hasta cuándo está expuesto; ese día avisa en Inicio.» Sin preguntas. Botón «Publicado»: ventana con «Publicado el» (hoy), «Expuesto hasta» y Nota. Con «Expuesto hasta», ese día sale en Inicio el aviso «Termina la exposición de «<tarea>» (<asunto>)».
- **Pagar.** Línea: «Apunta el importe pagado y cómo.» Sin preguntas. Botón «Pagado»: ventana con Importe (en euros, con coma decimal), Forma (Efectivo, Tarjeta, Transferencia), Fecha (hoy) y Nota.
- **Archivar.** Línea: «Apunta dónde queda el papel original.» Pregunta «¿Dónde queda el papel?»: las zonas del archivo de «Sitios» (por ejemplo «Archivo del centro · Armario 2»), «Se elige en cada asunto». Botón «Archivado»: ventana con «Dónde queda el papel» (propuesta la de la guía; con «Ver todos los sitios…» para crear una zona), Detalle (libre, por ejemplo «caja 2025-26»), Fecha (hoy) y Nota.

**Lo común a las seis:**
- **Ningún dato de la ventana es obligatorio:** se puede guardar en blanco y la tarea queda hecha. Botones de la ventana: «Guardar y marcar hecha» y «Cancelar».
- Al guardar, la tarea queda hecha y enseña debajo, en verde, lo apuntado, con la fecha y quién: «✔ Entregado a Dirección · 12-dic-2026 · Francisco», «✔ Archivado en Archivo del centro · Armario 2 · caja 2025-26 · …», «✔ Pagados 245,30 € por transferencia · …», «✔ Publicado hasta el 20-dic-2026 (aviso ese día) · …», «✔ Grabado · …» (y la nota, si la hay). Lo mismo queda en una línea del Registro del asunto.
- **«Se elige en cada asunto»** no pregunta nada aparte: la ventana sale sin persona o sin zona propuesta y se elige en ella.
- **La casilla sigue como en cualquier tarea:** marcarla a mano deja la tarea hecha sin datos; desmarcarla quita la línea verde (y el aviso de exposición, si lo había) y lo apunta en el Registro.
- El botón sale cuando la tarea está sin hacer y le toca, como las demás acciones; si a la acción le falta una respuesta de la guía, la tarea dice «Falta: …» en rojo y no ofrece botón.
- Con «Guía» encendido, la tarea con una de estas acciones enseña su resumen («Entregar · Dirección», «Archivar · se elige en cada asunto»); pulsarlo abre sus preguntas.

## Pantalla de prueba
- No se pidió (Francisco eligió aprobar con la descripción, 12-dic-2026).

## Qué NO se hace en esta tarea
- Cobrar y la lista de precios: fila 943.
- Rellenar datos del asunto y Comprobar: fila 944.
- «Verificar la identidad de quien lo pide»: idea 927, aparte.
- Un listado de cobros y pagos de todos los asuntos: no se pidió.
- Las tareas de los asuntos con hitos no cambian en nada.

## Notas técnicas de Claude
- Leer antes `docs/923-LA-TAREA-CON-SU-AYUDA.md` y las zonas `docs/reglas-negocio/tareas-del-asunto.md` y `guias.md`.
- Registro de acciones: `js/ayudas-tarea.js` (`AYUDAS`, `PREGUNTAS`). Añadir las seis con un campo `bloque` ('doc' o 'sin') para pintar los dos bloques en `js/ayudas-tarea-editor.js`; las de esta fila no tienen `paso`: se marcan por la ventana. Preguntas nuevas: `aquienEntrega` (Entregar/Recoger, con título según la acción) y `donde` (Archivar), ambas con `cada`. Guardar en la tarea como el resto (`ayuda: { tipo, …, aquien | donde }`); `GuiasGuion.limpiarAyuda` y `Guias.normalizar` deben conservar los campos nuevos (y los de las filas 943 y 944, si se dejan previstos) — el fallo de la fila 923 fue justo ese.
- Los nombres internos (`AyudasTarea`, ficheros `ayudas-tarea*.js`, clases `ay-`) no hace falta cambiarlos: solo los textos visibles. Buscar todos con `grep -n -i "ayuda"` en `js/ayudas-tarea*.js`, `js/asunto-sin-hitos*.js`, `js/asunto-guia-*.js`, la demostración y `docs/CASOS-DE-PRUEBA.md`; ojo a no tocar las «ayudas al pasar el ratón» (`js/ayuda-raton.js`, `js/ayudas.js`, `js/ayudas-rotulos.js`, `js/ayudas-textos.js` cuando no hablan de esto).
- Ventana y línea verde: reutilizar `js/tarea-hecha-ventana.js` (`TareaHechaVentana.abrir`, `opcionesDePersona`, sitios con «Ver todos los sitios…») y la composición de la línea de `js/tarea-hecha.js`, pasando la acción como su `accion` equivalente (`seneca`, `entregar`, `recoger`, `publicar`, `cobrar` con `cobroPago` fijo en 'pago', `archivar`). Si la ventana necesita cambios (Pagar sin «Cobro o Pago», título «Pagado»), parametrizarla sin cambiar lo que ven los asuntos con hitos. Lo apuntado: `guionHecho[<tarea>].hechoCon` como allí; la propuesta de la guía (persona, zona) entra como `aQuien` / `donde` iniciales.
- «Cómo se hace» en el asunto de lista de tareas se lee de la guía (`comoDe` en `js/asunto-sin-hitos.js`, fila 707).
- Aviso de exposición: `js/avisos-exposicion.js` recorre `guionHecho` de los hitos con `guionDe`; comprobar que ve las tareas de los asuntos de lista de tareas (si no, ampliarlo) y que desmarcar la casilla lo quita.
- Desmarcar a mano: borrar `hechoCon` y apuntar «Tarea sin hacer» en el Registro (una sola línea).
- Marcar: por el mismo camino que la casilla de la lista de tareas (para que «Por liquidar» y el estado sigan igual).
- Registro: `RegistroAsunto.auto`.
- Cambio de palabra: poner al día `docs/VOCABULARIO.md` («Acción» de una tarea de la guía; «ayuda» solo para «Cómo se hace» y los textos al pasar el ratón; «Cobrado» y «Pagado»).
- Demostración: un tipo de lista de tareas con una tarea de cada acción nueva y zonas en «Sitios»; casos en `docs/CASOS-DE-PRUEBA.md`. Línea en `js/novedades.js`. Poner al día el hijo de `docs/contexto/` que toque.
- Ficheros nuevos por debajo de 400 líneas, en su `js/cargar-piezas-N.js`; `js/ayudas-tarea-asunto.js` (319 líneas) no debe pasar de 400: lo nuevo en un fichero propio (por ejemplo `js/acciones-sin-documento.js`).

## Cómo lo comprueba el segundo revisor
- Con «Guía» encendido, una tarea sin acción ni papel lleva «+ Acción»; al pulsarlo sale «¿Qué acción lleva esta tarea?» con los bloques «Con un documento» y «Sin documento» y, debajo, «No encuentro la acción que necesito».
- En ningún texto de esas pantallas queda la palabra «ayuda» para esto («Quitar la acción», «Falta una acción para: …»).
- En «Sin documento» salen Llamar, Grabar o cambiar datos, Entregar, Recoger, Publicar, Pagar y Archivar, cada una con su línea.
- Entregar pregunta «¿A quién se entrega?», Recoger «¿De quién se recoge?» y Archivar «¿Dónde queda el papel?», con todas las respuestas y «Se elige en cada asunto»; Grabar, Publicar y Pagar no preguntan nada.
- Una tarea con acción enseña su resumen; sin respuesta, «Falta: …» y sin botón.
- En el asunto, cada botón («Grabado», «Entregado», «Recogido», «Publicado», «Pagado», «Archivado») abre su ventana; la persona o la zona de la guía vienen propuestas.
- «Grabado» enseña los pasos de «Cómo se hace» y «Copiar los pasos»; sin pasos, el texto que lo dice.
- Guardar en blanco deja la tarea hecha; con datos, la línea verde y el Registro dicen lo apuntado.
- «Expuesto hasta» con la fecha de hoy da el aviso en Inicio; desmarcar la tarea lo quita.
- Desmarcar la casilla quita la línea verde y apunta una sola línea en el Registro.
- Un asunto con hitos se ve y funciona como antes.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- En la guía de un tipo de lista de tareas, poner a una tarea «Archivar · Archivo del centro» y, en un asunto, pulsar «Archivado» y guardar.
- Poner «Entregar · Familia» a otra tarea y pulsar «Entregado».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (12-dic-2026, Claude Code) Hecha y publicada. Segundo revisor APROBADA a la primera. Decide Claude: la frase de «Grabado» sin pasos (la ventana dice «Cambiar» en el camino de la casilla; el encargo pide «Cómo se hace»), los títulos largos que se pisan con «Falta: …», el parpadeo «Guardando…», y si «¿Dónde queda el papel?» debe limitarse a las zonas del archivo. «Después se espera a» no se aplica aún a las acciones nuevas.
