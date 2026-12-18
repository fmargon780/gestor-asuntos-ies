# El estado del asunto es su hito actual

Documento hijo de `docs/CONTEXTO.md` (fila 129, 24-sep-2026). Lo común de los hitos y las guías
está en `docs/contexto/HITOS-Y-GUIAS.md`.

Encargo: `docs/EL-HITO-ES-EL-ESTADO.md`.

Sustituye a la fila 104 (`docs/ESTADO-POR-EL-HITO.md`). **No hay estados escritos a mano**: el
estado del asunto es su hito actual, y de él sale solo en qué montón va (**Pendiente de
Administración** / **Pendiente de terceros**, los paneles `data-vista` `departamento`/`espera`).
Conviven cero sistemas: `ficha.situacion` se queda quieta en `asuntos.json` (no se lee) y
`estados.json` no se borra (sigue cargándose en `App.E.estados`), por si hay que deshacer.

- **El único que decide**: `Hitos.estadoDelAsunto(hitos, ajustes, contexto)` (`js/hitos.js`), que
  llama a `Hitos.ladoDelAsunto` (`js/hitos-a-quien.js`, pura). Devuelve `{ lado, quien, hito,
  desde, titulo, n, m, esperando, listo, sinHitos, texto }`. `texto`: «Hito N de M · título»
  (M = visibles sin «solo informativo», «no aplica» ni del tipo anterior; fila 154: es la única
  cuenta, `Hitos.numerados`, que usan también la pestaña «Hitos N/M» de la ficha y la tira y el
  «Hito N de M» de la mesa, donde un informativo sale sin número, «i ·»), «Listo para archivar»
  o «Sin hitos» (sin hitos → Administración). `App.ladoDe(a)` la llama con lo último leído.
- **El hito actual** (`Hitos.aQuienLeToca`): el primer hito visible ni `hecho` ni `noaplica`,
  saltando los `soloInformativo` y las preguntas respondidas. **Siempre ese** (fila 162,
  `docs/ESTADO-SIGUE-A-LOS-HITOS.md`: ya no «gana Administración» si hay otro en curso). Pregunta
  sin responder: Administración. Lleva la etiqueta fija «Paso actual» (`.etiqueta-paso-actual`)
  en la lista de hitos y en la mesa.
- **A quién le toca**, por este orden: `esperandoA` del hito (puesto a mano) → la marca del paso
  (`toca: 'nos' | 'espera'`, `tocaA`) → el responsable con `Hitos.esDeAdministracion(id,
  ajustes)`, que sigue siendo el ÚNICO sitio que dice quién es Administración (sin responsable,
  sí; papel fijo, no; persona del centro, su casilla "Administración" de Ajustes › Hitos, de
  partida `yo` y `companero`; nombre suelto, no). Papeles en la tarjeta: "Tercero", "Familia",
  "Relacionado".
- **La marca del paso** (`js/guias-toca.js`): en el editor de la guía, dentro de «Responsable, a
  quién le toca y plazo», «Según el responsable» / «Nos toca» / «Esperamos a…» (papeles fijos y
  responsables no de Administración). Se ve en la fila cerrada del acordeón («Nos toca»,
  «Espera: Familia»). La heredan los hitos: `pasoAHito` la copia, y `Hitos.pasosQueFaltan`
  (`js/hitos-sincronizar.js`) la pone al día en los hitos que ya existen (`retocados`). El viejo
  selector «Estado del asunto» del paso ya no sale (`estadoAsunto` se conserva, sin uso).
- **«Esperando a…»** (`js/estado-hito.js`), en la cabecera de la ficha: a quién (misma lista) y
  un motivo. Se guarda en el hito actual (`esperandoA`, `esperandoDesde`, `esperandoMotivo`,
  `esperandoFicheros`: los ficheros que había en la carpeta), por `Hitos.cambiar`, nunca en la
  ficha; solo uno a la vez. **Vale solo mientras su hito sea el actual** (fila 162):
  `Hitos.limpiarEsperasViejas`, dentro de cada `Hitos.cambiar`, la quita de cualquier otro hito.
  **Sin espera a mano, sale sola la del responsable** del hito actual si no es de Administración
  (ni «Nos toca», ni pregunta): `esperando.auto`, «Esperando a Secretaría», sin «Ya ha llegado»
  ni se guarda (es el paso). Además, se quita: al llegar un fichero nuevo a la carpeta
  (`EstadoHito.revisarLlegadas`, al abrir la ficha y por `Gestor.alRefrescar` cada minuto como
  mucho, solo en los asuntos en espera; aviso verde con «Ir al asunto»), al marcar ese hito
  `hecho` o `noaplica` (`Hitos.marcar`), al situar el asunto, o a mano con «Ya ha llegado».
  Tras mandar un correo, el aviso ofrece «Dejar el asunto esperando a la familia / el tercero».
- **La marca en pantalla** (`EstadoHito.marcaHTML`, `css/estado-hito.css`): `.marca-hito`
  (azul; violeta si es de terceros; verde si está listo; gris sin hitos) en la tarjeta de Asuntos
  abiertos (en lugar del desplegable de estado) y en la cabecera de la ficha (en lugar del
  desplegable, con «Esperando a…» / «Ya ha llegado» al lado). Pulsarla abre la mesa de ese hito
  (`EstadoHito.abrirHito`). Con espera, `.marca-esperando`: «Esperando a Familia desde el 24-sep».
  La cabecera se pone al día sola por `Hitos.alCambiar` y `Hitos.alLeer` (nuevo: cada lectura de
  `hitos.json` avisa), solo si cambia (la firma incluye, desde la fila 162, quién espera y si es
  automático: cambiar el responsable también la repinta).
- **El filtro** de Asuntos abiertos filtra por montón (`App.FILTROS_MONTON`: nos toca, esperan a
  terceros, con «Esperando a…», listos para archivar, sin hitos); ordenar por «Hito del asunto»
  va por `n/m`.
- **«Saltar a este hito»** (antes «Estamos en este paso», fila 162; en la fila de cada hito y en
  el ··· de la mesa, solo si hay algo antes sin terminar y no es el actual): `Hitos.situarEn(clave, id)` → `Hitos.situarLista` (pura) da por
  hechos, en una escritura, los visibles anteriores sin terminar (las preguntas se quedan como
  están; tras una sin responder no hay nada visible), con la nota «Dado por hecho al situar el
  asunto (<fecha>, <quién>)», y deja ese hito en curso. Aviso «Asunto en el paso N: <título>».
- **La guía mínima**: un tipo sin guía recibe, la primera vez que hace falta (crear sus hitos),
  Tramitar (nos toca) · Esperar respuesta (esperamos al tercero) · Archivar (nos toca), guardada
  como guía normal (`GuiasDelCentro.asegurarGuia`, que relee antes y respeta la que haya).
- **El paso único** (`js/estado-migracion.js`): al entrar, una vez (marca
  `_GESTOR/estado-migrado.json`, fuera de los dieciocho), en una escritura de `hitos.json`: los
  asuntos abiertos sin hitos reciben los de su guía (o la mínima) con sus `pasosHechos`; los que
  tenían un estado con la marca `espera` quedan «Esperando a» tercero con el nombre del estado
  viejo como motivo. Sin tipo reconocible, se quedan sin hitos.
- **Al archivar** no se toca ningún hito; `js/hitos-archivo.js` apunta antes en la ficha
  `seQuedoEn` (título del hito actual) y `terminado`, que pasan al índice del ARCHIVO. La tarjeta
  del ARCHIVO dice «Archivado · se quedó en: …», «Archivado · terminado» o, en los de antes,
  «Archivado». Al reabrir, los hitos vuelven del historial tal cual.
- Fuera también: el desplegable de estado de Nuevo asunto, la rejilla "Estados del asunto" de
  Ajustes (con su casilla Administración) y el paso a un estado de `js/correo.js`. Desde la fila
  132, también su código (`App.cargarEstados`, `App.E.estados`, `App.ponerEstado`, la tabla de
  Ajustes y devolver un estado de la papelera); un archivado de antes enseña su estado viejo como
  dato histórico («Archivado · RESUELTO»). El hueco de
  plantilla del estado, "Duplicados" y el archivo de un tercero enseñan el texto del hito.
- La lista no lee `hitos.json` en cada repintado: `Hitos.ultimosLeidos()`, relectura por
  `window.Gestor.alRefrescar` cada dos minutos como mucho, y `Hitos.alCambiar`. Solo repinta si
  algún asunto cambia de montón, de "quién lo tiene" o de paso.

Se comprueba con `pruebas/el-hito-es-el-estado.mjs` y `pruebas/estado-por-el-hito.mjs`.

## El responsable fijo «Administración» (fila 159, `docs/RESPONSABLE-ADMINISTRACION.md`)

Fila 234: `asegurar` añade también «Secretaría con V.º B.º de Dirección» (`ID_VB`, del centro, sin marca de Administración, fija); `cuentaPara` la cuenta para Secretaría y para Dirección.
`js/hitos-administracion.js` (`HitosAdministracion`, justo después de `js/hitos.js`):

- `Hitos.normalizarAjustes` pone siempre, la primera, `{ id: 'administracion', nombre: 'Administración',
  administracion: true, fijo: true }` (`asegurar`). En Ajustes › Hitos sale como «Fijo»: sin quitar, sin
  renombrar y sin casilla. `Hitos.esDeAdministracion('administracion')` es sí.
- **Persona** (`esPersona`): responsable con la marca de Administración que no es «Administración» ni un
  cargo (Dirección, Jefatura, Secretaría, Vicedirección, por id o por nombre).
- **En la guía y en un modelo de la biblioteca**, «Responsable por defecto» ofrece `paraGuia`:
  Administración y los que no son personas, más los papeles (`js/guias-enganche.js`,
  `js/guias-biblioteca.js`). **En un asunto concreto** (lista y mesa del hito) salen todos, personas
  incluidas.
- **Una sola vez** (marca `_GESTOR/responsable-migrado.json`, fuera de los dieciocho; la lanza
  `Gestor.alRefrescar`): los pasos de `guias.json` y los modelos de `hitos-biblioteca.json` a nombre de
  una persona pasan a Administración (los hitos de los asuntos, no); y se meten en la biblioteca
  «Firma de Secretaría» (`b-firma-secretaria`, Secretaría) y «Visto bueno de Dirección»
  (`b-visto-bueno-direccion`, Dirección), de `datos-biblioteca/biblioteca-centro.json`, si no hay ya uno
  con ese id o ese título (`faltanPorTitulo`; lo mismo en «Cargar… del instituto»).
- **«Qué me toca»** (`cuentaPara`): al filtrar por una persona salen sus hitos y los de Administración;
  por Administración, solo esos. En «En tu tejado» ya contaban (es de Administración).

## Una Administración como responsable (fila 205, `docs/RESPONSABLE-UNA-ADMINISTRACION.md`)

`js/responsable-organismo.js` (`window.ResponsableOrganismo`). Al final de la lista de responsables sale
«Una Administración…» (mesa del hito, `js/hito-mesa.js`; «Responsable por defecto» del editor de guías y
de modelos de la biblioteca, `js/guias-editor.js`). Abre un buscador con lo dado de alta en la categoría
`ADMINISTRACIONES` (reutiliza `AdministracionesFicha.pintarLista`); en la mesa es un cuadro, en el editor
de guías va en línea para no cerrar el editor. Si el organismo tiene departamentos, se puede elegir uno.

- **Se guarda** `adm:<id del organismo>` o `adm:<id>:<id del departamento>` en `responsable`, y una copia
  del nombre en `responsableNombre` (hitos, pasos de guía y modelos de la biblioteca). Se lee el nombre de
  ahora («Nombre corto», con departamento «Nombre corto · Departamento»); si el organismo ya no está,
  la copia; los normalizadores la recuerdan en `ResponsableOrganismo.copia`.
- **Nunca es de Administración**: `Hitos.esDeAdministracion` da no para cualquier `adm:…`; el asunto va a
  «Pendiente de terceros» y la cabecera dice «Esperando a <nombre>» (la espera automática de la fila 162).
  `Hitos.resolverResponsable` lo resuelve por `ResponsableOrganismo.resolver`.
- **Filtro «Responsable» de Inicio** (`js/inicio-tabla.js`): además de los de Ajustes, los organismos que
  son responsables de algún hito abierto (`ResponsableOrganismo.usadosEn`).
- Las listas fijas (`Hitos.RESPONSABLES_DEFECTO`, `Hitos.PAPELES`) y Ajustes › Hitos no cambian.
  Prueba: `pruebas/responsable-organismo.mjs`.

- **Asunto «lista de tareas»** (fila 699, `js/asunto-sin-hitos.js`, `css/asunto-sin-hitos.css`): un tipo con `tipo.sinHitos` (casilla en Ajustes del tipo) da asuntos nuevos con UN hito oculto (`h.listaDeTareas`, «Tareas») que solo guarda las tareas (`guionPropio`, `guionHecho`); `HitoMesa.aplicar` pinta en su lugar el panel («Ahora toca…», «Listo para cerrar») y la lista, sin fila de hitos ni casilla de la guía. Se reconoce por llevar ese hito, no por el tipo: los asuntos de antes no cambian. La guía del tipo se guarda sin usarse y la sincronización de guías se salta estos asuntos. `DocumentoATarea.hitosElegibles` no ofrece el hito oculto (los documentos entran sin tarea). `App.cerrarAsunto` avisa de las tareas sin hacer y deja seguir. **Fila 960:** todo tipo que se crea (`App.crearTipo`, `js/ajustes.js`: Ajustes, «+ Crear tipo nuevo», tipo en una línea, ficha) nace con `sinHitos: true`; solo `sinHitos: false` a propósito lo deja con hitos (lo pasan los tipos que crea la app sola con guía de hitos: `baja-matricula`, `libros-ficha`, `actividades-tabla`, y los de la demo). Prueba: `pruebas/tipo-nuevo-sin-hitos.mjs`. Prueba: `pruebas/asunto-sin-hitos.mjs`. **Editor de su guía a toda la pantalla (fila 737, `js/guia-sin-hitos.js`, `js/guia-sin-hitos-mapa.js`, `css/guia-sin-hitos.css`; ya no hay ventana estrecha):** clase `cuadro-gsh` sobre `#capa .cuadro`, que oculta la fila de botones del cuadro; «Cancelar» y «Guardar» van arriba (`#gsh-cancelar`/`#gsh-guardar`, pulsan los de siempre). Izquierda: `#gsh-lista`, una `.gsh-fila` por tarea (asa, número, frase, marcas); Intro, borrar, «+» y arrastrar; debajo de la tarea elegida, `#gsh-mapa` (el mapa de la guía, fila 925; ya no hay «Ver la guía para:»). Derecha: `#gsh-der`, la tarea elegida (frase, papel con el recorrido de `RecorridoTipo`, `GuiasCuando.bloque`, «Cómo se hace», ↑ ↓ Quitar). Todo lo escrito se apunta en `tareas` al momento; al guardar se normaliza. La copia de pruebas lleva el tipo «IPASEN ALUMNADO» (`js/demo/datos-guia-sin-hitos.js`). Prueba: `pruebas/guia-a-toda-la-pantalla.mjs`.
- **El interruptor «Guía» del asunto** (fila 922, `js/asunto-guia-encendida.js`, `docs/922-INTERRUPTOR-GUIA-EN-EL-ASUNTO.md`): en la franja del panel de un asunto de lista de tareas (solo abierto, sin «solo consultar», tipo hoy «sin hitos»). Apagado, nada cambia. Encendido (`filas`): la lista es la guía del tipo en su orden; las tareas de otros casos o que el asunto no tiene salen en gris y sin casilla (`guiaFila.gris`); las del asunto que no son de la guía («solo aquí») salen detrás. Lo escrito (frase, ↑, ↓, ✕, «+ Añadir tarea») va por `GuiasDelCentro.cambiarPasos(..., { sinLlevar: true })` y `ponerAlDia` repasa SOLO este asunto (sus tareas sin hacer; lo hecho no se toca; `guionOrden` = el de la guía); a los demás abiertos del tipo se les apuntan las tareas nuevas en `tareasConocidas` para que la red de seguridad de `completar` no se las lleve. No apunta en `CambiosAsuntos`. El estado vive en memoria (se olvida al volver a entrar, `App.abrirFicha`); un tipo sin tareas en su guía abre encendido.
- **El mapa de la guía** (fila 925, `js/guia-mapa-dibujo.js`, `js/asunto-guia-mapa.js`, `css/guia-mapa-dibujo.css`, `docs/925-EL-MAPA-DE-LA-GUIA.md`): `GuiaMapaDibujo.cajaHTML(tareas, tipo, { valores, asunto })` es una función pura (sin asunto, sin camino resaltado: la pantalla grande de la guía, `#gsh-mapa`); `AsuntoGuiaMapa.pintar` lo pone en `#agi-mapa`, dentro de `#trabajo-der` y junto a `#ficha-plegables` (que `.con-mapa` esconde mientras «Guía» está encendida), cada vez que `AsuntoSinHitos.pintar` repinta la lista. Una columna para «Siempre»; un recuadro con una columna por valor del dato donde hay «Solo si» seguidas (los valores, de `TextoCondicional.camposDeLista`, los tres fijos de `SoloSi` y `ListaNuevoListas.listaDeCampos`); una condición segunda (`ademas`) va escrita dentro de la caja. Estados de la caja con asunto: `si`, `no`, `duda` (`SoloSi.detalle`) y `he` (hecha). Pulsar una caja marca la tarea en la lista (`.agi-elegida`) o, en la pantalla grande, la elige. Los rótulos y las tareas «solo aquí» no salen. Prueba: `pruebas/mapa-de-la-guia.mjs`; demostración: `CERT. MATRICULA CASOS` (`js/demo/datos-ayudas.js`).
- **La tarea con su ayuda** (fila 923, `docs/923-LA-TAREA-CON-SU-AYUDA.md`): una tarea de la guía de un tipo «lista de tareas» puede llevar `ayuda: { tipo, doc, plantilla, quien, sentido, aquien, via, espera }` (la guía la guarda `GuiasGuion.normalizar` → `limpiarAyuda`; la copia del asunto la lleva, con `accion: 'llamar'`/`'copiar'` en esas dos). El registro de ayudas y de preguntas está en `js/ayudas-tarea.js` (`AyudasTarea`: `AYUDAS`, `PREGUNTAS`, `falta`, `resumen`, `efectiva`, `recorridoDe`): una ayuda nueva se añade ahí. Con «Guía» encendida, `js/ayudas-tarea-editor.js` pinta «+ Ayuda» y el panel (las ocho ayudas, sus preguntas con todas las respuestas, «Quitar la ayuda», «No encuentro lo que necesito» → `Soporte.abrir({ tipo: 'mejora', texto })`) y guarda en la guía con `AsuntoGuiaEncendida.cambiarGuia`. En el asunto, `js/ayudas-tarea-asunto.js` pinta el resumen, el botón (hace lo de `TareaPapel*`, `PapelEnviado`, `Llamadas`, `TareaCopiar`), «Falta: …» en rojo, la línea de pregunta («Se elige en cada asunto» en `guionHecho[<tarea>].ayudaElegida` y el documento si hay dos del tipo, en `papelDoc.numero`), `sincronizar` (se marca sola con `TareaPapel.estado` y el recorrido de un solo paso `soloPaso` de `AyudasTarea.recorridoDe`, y con «Después se espera respuesta: Sí» queda esperando por `EsperaDespues.quienDice`) y `agrupar` (tareas seguidas del mismo documento, «📄 DOC»). Lo que ya estaba no marca (recibir, generar, añadir): `guionHecho[<tarea>].ayudaBase = { doc, n }` (`AyudasTarea.anotarBase`, escrito al llegar la ayuda a la copia o al cambiar su documento); lo desmarcado a mano guarda `guionHecho[<tarea>].sinMarcaSola` (huella de los documentos y pasos) y no se vuelve a marcar sola mientras no cambie. La pregunta del documento nace vacía y la tarea dice «Falta: qué documento». «Llamar» con «Sí» pasa por `EsperaDespues.alMarcar`. Una tarea lleva ayuda o papel, no las dos cosas.
- **Avisar por correo** (fila 963, `docs/963-AVISAR-POR-CORREO.md`, `js/avisar-por-correo.js`, `AvisarPorCorreo`): acción sin documento `avisar` con `ayuda: { tipo: 'avisar', plantillaCorreo: <id de plantilla de correo sin `adjuntar` del tipo, o «Se elige en cada asunto»>, espera }` (`limpiarAyuda` la conserva). El botón «Avisar» abre `CorreoNucleo.abrirCuadro(a, false, { plantilla, avisoTarea })`; `js/correo-cuadro.js` llama a `AvisarPorCorreo.alEnviar` al salir **cualquier** correo: apunta `ficha.plantillasEnviadas = [{ plantilla, cuando, quien, hilo }]` (`App.anotarLista`; `apuntarEnvio` lo usará la fila 966) y marca la PRIMERA tarea sin hacer con esa plantilla (`tareaQueMarca`), o la del propio botón si es «Se elige en cada asunto». Hecha con `Hitos.marcarConDatos` (`hechoCon.texto` «Avisado · fecha · quién»); con «espera: Sí», por `EsperaDespues.alMarcar`. Sin plantilla (o borrada, o que ahora adjunta): «Falta: la plantilla de correo». Prueba: `pruebas/avisar-por-correo.mjs`.
- **Avisar** (fila 971, `js/avisar-por-seneca.js`): la acción `avisar` pasó a llamarse «Avisar» y lleva la pregunta `viaAviso` («¿Por dónde?»: «Por correo» —sin respuesta vale esto—, «Por Séneca» o «Se elige en cada asunto»; `AyudasTarea.viaAvisoDe`); el botón es «Avisar por correo» / «Avisar por Séneca» / «Avisar ▾» (menú `.ay-avisar-correo` y `.ay-avisar-seneca`). La línea verde dice «Avisado por correo» o «Avisado por Séneca». En un grupo, desmarcar a mano un aviso pregunta «¿Quitar también a las N personas avisadas?» (`TareaGrupoAcciones.alDesmarcar`; «Sí» = marcas `faltan` que ganan a los avisos anteriores; «No» = `sinMarcaSola` «g|<hechas>» que `TareaGrupo.sincronizar` respeta).
- **Poner a la firma en un asunto de grupo** (fila 972, `js/tarea-de-grupo-firma.js`, `js/grupo-firmas.js`): la tarea `firma` cuenta en `TareaGrupo.CUENTAN` pero una sola vez para el grupo: el botón no pregunta cuál y deja una sola espera («A la firma de X»); la cuenta es «llegados N de M ▾» (M = personas con el documento exacto de la tarea generado y en la carpeta; sin documento o papelera no cuentan; llegado = `ficha.documentos[n].firmas` ≥ las que pide la tarea, 1 o 2; «falta 1 de 2 firmas» en «Faltan»). Hecha al llegar todos (quita la espera); con un documento nuevo vuelve a sin hacer y a esperar, con el aviso verde «Ha aparecido un documento nuevo…». Desmarcada a mano: `sinMarcaSola` «g|N». `TareaGrupo.delTipo` compara ya el documento exacto, no «parecido».
- **Tareas de grupo persona a persona** (fila 966, `docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md`, `js/tarea-de-grupo.js` `TareaGrupo`, `js/tarea-de-grupo-pintar.js`, `js/tarea-de-grupo-acciones.js`): en un asunto de grupo (`AsuntoDeGrupo.esGrupo`) cuentan por persona las tareas con acción generar, registrar, enviar, avisar, entregar, recoger, cobrar y abrirAsunto (`TareaGrupo.CUENTAN`); el resto, una vez. Generado/registrado/enviado se leen de `PersonasDelGrupo.estado`; los avisos, de `ficha.avisosEnBloque` (con `plantilla` y `tarea`) + `enviosPorPersona`; entregado/recogido/cobrado/abierto y «No le toca», de `ficha.marcasPorPersona` (apuntes sueltos `{id, tarea, persona, tipo hecho|noToca|faltan, nota}` fundidos con `App.anotarLista`; vale la última por persona). `TareaGrupo.sincronizar` deja la tarea hecha (`hechoCon.grupo`) o sin hacer según la cuenta; con «espera Sí», una sola espera. Los botones (`TareaGrupoAcciones`) trabajan solo con las que faltan. `AbrirAsunto.unir` marca a la persona (`origen.persona`) en vez de la tarea entera.
- **Dónde se hace** (fila 965, `docs/965-LLEVAR-A-LA-PAGINA-DONDE-SE-HACE.md`, `js/abrir-pagina-tarea.js`, `AbrirPagina`): cualquier tarea de la guía puede llevar `abrir: {tipo:'seneca', ruta:[…]} | {tipo:'web', url}` (fuera de `ayuda`; se lee de la guía al pintar, como «Cómo se hace»; `limpiar` en `guias-guion.js`). Botón «Abrir en Séneca» (robot: mensaje `ir` por `RobotSeneca.ir`, extensión 2.2.0 con `fondo.js` que trae la pestaña al frente; solo hace clic en los menús de la ruta) o «Abrir la página» (`window.open`, solo http/https, `noopener`). Abrir nunca marca la tarea.
- **Abrir otro asunto** (fila 964, `docs/964-ABRIR-EL-ASUNTO-SIGUIENTE.md`, `js/abrir-asunto-siguiente.js`, `AbrirAsunto`): acción sin documento `abrirAsunto` con `ayuda: { tipo: 'abrirAsunto', tipoNuevo: <nombre del tipo> }`. El botón «Abrir el asunto» llama a `App.nuevoAsuntoCon({ tipo, tercero, origenSiguiente })` (el origen `{ nombre, numero, hito, tarea, campos }` queda en `App.E.nuevo.origenSiguiente`; un tipo que no admite la clase de la persona sale sin persona). Los datos con la misma clave salen escritos con el ámbar «Viene de …: revísalo» (gancho `App.alFijarTercero`). Al crear (gancho `Gestor.alCrearAsunto`) la unión se guarda por NÚMERO: `ficha.sigueEn: [numero]` en el primero y `ficha.vieneDe: numero` en el nuevo (un asunto sin número guarda el nombre; `alMoverAsunto` lo pone al día al renombrar); la tarea queda hecha con `hechoCon: { numeroUnido, texto: 'Abierto <TIPO> <nº> · fecha · quién' }`. «Unir con ese» (`js/duplicados-aviso.js`, solo con origen) une sin crear. `#ficha-unidos` de la ficha enseña «Sigue en» / «Viene de» (`pintarLineas`); `sincronizar` (llamado desde `js/asunto-sin-hitos.js`) deja la tarea sin hacer y quita el «Sigue en» si el asunto unido ya no existe (papelera). En un grupo no hay botón («Para un grupo, en una próxima versión»; la 966 lo resuelve).
- **«Cuándo se hace» desde el asunto** (fila 924, `js/asunto-guia-cuando.js`, `docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md`): con «Guía» encendido, bajo cada tarea de la guía (también las grises) el botón de su condición (`SoloSi.etiqueta`) y un panel sin ventana: «Siempre» o «Solo si…», con el dato BUSCADO escribiendo (`sugerencias`: los de `TextoCondicional.camposDeLista`, los fijos «Por qué vía» / «Clase del tercero» / «Enseñanza del alumno» y, al escribir, `ListaNuevoListas.listaDeCampos` —se ponen en el tipo con `escribirCampo` al elegirlos—; `ListaNuevoListas.pedirCampoDeLista` crea el dato con el nombre ya escrito). Los valores son casillas; se guarda con `AsuntoGuiaEncendida.cambiarGuia` (`ponerAlDia` copia ahora también `soloSi` a las tareas sin hacer de este asunto). Una condición con `ademas` se enseña y se respeta al cambiar los valores. «＋» (`agi-debajo`) escribe una tarea debajo: hereda `soloSi` si las dos de su lado lo comparten (`heredada`). «Por qué vía» (`SoloSi.CAMPO_VIA`, valores de `Nombres.VIAS`) mira `ficha.via`; guardar «Lo pide» o la vía repinta la lista. Con «Guía» apagado la condición se ve sin botón (`agc-apagada`).
- **«Cómo se hace», «Después se espera a» y rótulos desde el asunto** (fila 1021, `js/asunto-guia-mas.js`): con «Guía» encendida, en la línea de «Cuándo se hace» salen «Cómo se hace» (cuadro de texto que se guarda al salir; vacío lo quita) y «Después se espera a: <quién>» (la lista de `GuiaEsperaA`, se guarda al elegir). Se leen de la guía al pintar y al hacer la tarea (`comoSeHace`, `esperaA`), no se copian al asunto. Los rótulos de la guía se pintan como franja editable (`rotulosAntes`, también los de tareas en gris y los del final) con ↑ ↓ ✕; «+ Añadir rótulo» pone uno vacío al final que no se guarda sin texto. Mover un rótulo cambia el `grupo` de las tareas de debajo (`ponerAlDia`). Con «Guía» apagada nada de esto sale.
- **El asunto «lista de tareas» en Inicio** (fila 700, `docs/700-ASUNTO-SIN-HITOS-EN-INICIO.md`): `Hitos.aQuienLeToca` (`js/hitos-a-quien.js`) lo reconoce por su hito oculto y entrega el mismo objeto sacado de las tareas (`deLasTareas`: `lado` siempre Administración, `n`/`m` = tareas que aplican, `titulo` = frase de la primera sin hacer, `listaDeTareas: true`; con todas hechas `listo` y sin `hito`; sin tareas `sinTareas`). `Hitos.textoDelEstado` da «Tarea N de M · frase», «Listo para cerrar» o «Sin tareas». Así lo leen sin tocar nada más `InicioTabla.calcular`, `App.ladoDe`, el filtro «Situación» y `EstadoHito.marcaHTML`. El plazo es el del asunto (`App.plazoDe`): la columna Plazo, el orden de «En Administración» y el número rojo (`QueMeToca.vencidos`, también con «Listo para cerrar»). Sin «hito» en lo que ve la usuaria: Registro (`RegistroAsunto` marca `hitoOculto`), «Hito N» de los documentos, «Mis encargos» (`Encargos.hitoDe`), y el cuadro de guardar desde la bandeja y el de «Hay que registrarlo» no preguntan hito ni tarea. Prueba: `pruebas/asunto-sin-hitos-en-inicio.mjs`.
- **La espera de una tarea** (fila 702, `js/tarea-espera.js`, `docs/702-ESPERA-EN-LA-TAREA.md`): en un asunto «lista de tareas», una tarea sin hacer puede estar esperando (`guionHecho[id].espera = { quien, desde, volver }`; «Esperando a…» en su ⋮). Si espera la primera tarea sin hacer, `deLasTareas` da `esperando` (lado de terceros; Inicio › «En espera», «Esperando a X · hasta el día») y, con hoy ≥ `volver`, `reclamar` (Administración; «Reclamar a X · espera desde el día»). Bajo la tarea: «Ya ha llegado» (la deja hecha), «Cambiar el día» («Seguir esperando…» si venció) y «Dejar de esperar». Aviso de Inicio `esperas-por-reclamar` (`TareaEspera.avisar`).
