/* Fila 560: lista de piezas de código de la página (parte 3 de 3; antes eran las etiquetas <script> de index.html).
   Escribe las etiquetas <script src> en el mismo orden y en el mismo sitio de la página, con document.write, para que
   carguen igual de seguidas, también abiertas desde el disco (file://, copia sin internet). El orden de la lista ES el
   orden de carga: un fichero nuevo de código se apunta aquí, no en index.html (docs/560-PARTIR-FICHEROS-GRANDES.md). */
(function () {
  var piezas = [
    // Apps Script que manda el correo de verdad, y pinta el bloque
    // Ajustes → Mantenimiento → "Enviar correo". Va después de
    // js/bandeja-correos.js (mismo bloque de Ajustes) y antes de
    // js/correo-cuadro.js, que lo usa.
    'js/correo-enviar.js',
    'js/correo-version.js',
    // Fila 480: lo que la app le pide a Gmail (leído, archivar, recibidos). Después de js/correo-enviar.js.
    'js/correo-gmail.js',
    // js/correo-cuadro.js (fila 58, 18-sep-2026,
    // docs/AJUSTES-DE-USO-2026-09-18.md, 5): el cuadro de "Correo
    // electrónico", sacado de js/correo.js igual que se hizo con Séneca
    // en la fila 53. Va después de js/correo.js (usa
    // `window.CorreoNucleo`), js/plantillas.js/js/plantillas-ajustes.js
    // (Plantillas.*, para el desplegable "Plantilla"), js/correo-adjuntos.js
    // (para pesar y leer los documentos) y js/correo-enviar.js (para el
    // botón "Enviar", fila 115), los cuatro ya definidos en tiempo de
    // carga.
    'js/correo-enviado-pdf-formato.js',   // fila 772: el cuerpo con formato en el PDF del correo enviado
    'js/correo-enviado-pdf.js',
    // Fila 536: js/correo-cuadro.js partido en trozos, que van antes que él.
    'js/correo-cuadro-destinatarios.js',
    'js/correo-cuadro-cuerpo.js',
    'js/correo-cuadro-enganche.js',
    'js/correo-cuadro.js',
    // Fila 299, docs/CORREO-AL-TUTOR-DEL-GRUPO.md: el correo al tutor o tutora del grupo y la plantilla que adjunta sola un documento.
    'js/correos-a-mano.js',
    'js/tutor-del-grupo.js',
    'js/correo-tutor.js',
    'js/correo-adjunto-plantilla.js',
    'js/plantilla-adjuntar.js',
    'js/campo-destinatarios.js',   // fila 555
    'js/plantilla-papeles.js',   // fila 555
    'js/horario.js',   // fila 572
    'js/correo-para.js',   // fila 555
    'js/correo-relacionar.js',   // fila 555
    'js/correo-tutor-botones.js',
    'js/barra.js',
    'js/vista.js',
    'js/cabecera-fija.js',
    // Fila 204 (docs/COMPROBACION-AL-ENTRAR.md): las cosas que se configuran una vez, revisadas al entrar.
    'js/permisos-carpetas.js',
    'js/entrada-ajustes.js',
    'js/entrada-aviso.js',   // fila 687
    'js/pasar-a-drive-ajustes.js',
    'js/datos-que-tengo.js',
    'js/datos-que-tengo-ver.js',
    'js/comprobacion-entrada.js',
    'js/comprobacion-entrada-ver.js',
    // Fila 107, 24-sep-2026, docs/FICHA-EN-TARJETAS.md: la ficha del asunto
    // en tarjetas. Lo llama js/ficha-asunto.js al pintar; va después de todo
    // lo que pinta dentro de las tarjetas (documentos, hitos, notas,
    // relacionados, otros asuntos del tercero) y del visor.
    'js/ficha-tarjetas-resumen.js',
    'js/ficha-tarjetas.js',
    // Fila 425: el documento abierto, en la columna derecha de «Trabajo». Después de js/ficha-tarjetas.js; lo llaman js/visor.js y js/word-visor.js.
    'js/ficha-trabajo-visor.js',
    // Fila 637: el bloque «Datos» de la vista del asunto (antes, la franja de la fila 426). La llama js/ficha-asunto.js; usa js/ficha-tercero.js y js/ficha-bloques.js.
    'js/ficha-datos-bloque.js',
    // Fila 109, docs/EL-HITO-A-PANTALLA-COMPLETA.md: el hito a pantalla completa,
    // la mesa de trabajo. Después de los hitos, de la tarjeta de Hitos y del visor.
    'js/hito-mesa.js',
    // Fila 638: la línea del hito («Hito actual · En curso · plazo», «Esperando a…»). La llama js/hito-mesa.js al pintar la cabecera.
    'js/hito-mesa-linea.js',
    'js/tareas-con-documento.js',
    'js/tareas-con-documento-vista.js',
    // Fila 832: al borrar un documento a mano, la tarea que lo tenía colgado deja de enseñarlo.
    'js/tarea-documento-borrar.js',
    // Fila 524: lo que falta por firmar o registrar (cuadros de marcar, archivar y enviar, y «Sin registrar»). Antes de js/hito-mesa-documentos.js.
    'js/avisos-de-lo-que-falta.js',
    'js/hito-mesa-guion.js',
    // Fila 638: «+ Añadir tarea» y su formulario, y «¿De qué tarea es?» (documento colgado de una tarea). Las llaman js/hito-mesa-guion.js, js/documentos-guardar.js y js/ficha-documentos-fila.js.
    'js/hito-mesa-nueva-tarea.js',
    'js/documento-a-tarea.js',
    // Fila 661: la bandeja con hito y tarea: el bloque «¿De qué tarea es?» del cuadro del nombre, la entrada al guardar y los botones del correo en el Registro.
    'js/documento-tarea-bloque.js',
    'js/hay-que-registrarlo.js',
    'js/bandeja-a-asunto.js',
    'js/tarea-coger-de-bandeja.js',   // fila 646: la usa js/hito-mesa-guion.js
    'js/ventanilla-comunicacion.js',   // fila 826: la comunicación y el documento de la Ventanilla, del mismo registro
    'js/registro-abrir-pdf.js',
    'js/donde-se-guarda.js',
    'js/donde-se-guarda-tareas.js',
    'js/hito-mesa-tarea-menu.js',
    'js/soltar-documento.js',   // fila 686: la usan js/hito-mesa-documentos.js, js/hito-mesa-guion.js y js/documentos.js
    'js/hito-mesa-documentos.js',
    'js/generar-para-relacionados.js',
    'js/hito-mesa-comunicar.js',
    'js/hito-mesa-recetas.js',
    'js/perfil.js',
    'js/hacer-este-hito.js',
    'js/hacer-este-hito-sello.js',
    'js/tarea-firmar.js',
    'js/tarea-copiar.js',
    'js/tarea-copiar-editor.js',
    'js/grupo-enviar.js',   // fila 295: enviar a todas las personas del grupo; usa GrupoEnviarPantalla y GrupoAvisos al pulsar
    'js/grupo-enviar-pantalla.js',
    'js/grupo-avisos.js',
    'js/esperas.js',
    'js/perfil-ajustes.js',
    'js/encargos.js',
    'js/encargos-nuevo.js',
    'js/encargos-mios.js',
    'js/encargos-llegada.js',
    'js/notas-directivos.js',
    'js/dni.js',
    'js/presencia.js',
    // Fila 176, punto 3: el vistazo de 20 s también relee asuntos.json e
    // hitos.json si han cambiado. Envuelve App.mirarLaCarpeta
    // (js/documentos-sueltos.js) y usa Hitos.alCambiar, App.pantallaALaVista
    // (js/puente.js) y App.reengancharFicha (js/ficha-asunto.js, ya
    // cargado): va después de todos ellos.
    'js/vistazo-registro.js',
    'js/asunto-renombrar.js',
    // Fila 303: encontrar y enlazar la carpeta de un asunto perdido, también si está archivada. Después de js/archivo-indice.js, js/ficha-archivo.js, js/hitos-archivo.js, js/parecido-de-carpetas.js y js/asunto-renombrar.js.
    'js/carpetas-perdidas-buscar.js',
    'js/carpetas-perdidas-enlazar.js',
    'js/hitos-de-asuntos-perdidos.js',
    'js/papelera.js',
    'js/papelera-devolver.js',
    'js/papelera-ajustes.js',
    'js/papelera-vaciado.js',
    // Fila 68 (docs/AVISOS-QUE-FALTAN.md), 1 y 3: va después de
    // js/papelera.js y js/papelera-vaciado.js (Papelera.leer/loQueSeBorraPronto/fechaBreve)
    // y de js/archivo-indice.js (window.IndiceArchivo), y envuelve
    // App.verAbiertos, ya definido en js/asuntos-lista.js.
    'js/avisos-que-faltan.js',
    // Fila 408: el tipo de la ficha y el de la carpeta se ponen al día al entrar. Después de js/asunto-renombrar.js y js/hitos-cambio-de-tipo.js.
    'js/tipo-del-nombre-al-dia.js',
    'js/hitos-ajustes.js',
    // Fila 104: a quién le toca cada asunto, por su hito abierto. Después de
    // js/hitos-archivo.js (usa Hitos.resolverResponsable).
    'js/hitos-a-quien.js',
    'js/responsable-organismo.js',   // fila 205: después de js/administraciones-ficha.js y js/hitos.js
    // Fila 206, docs/HITOS-DESDE-EL-ASUNTO.md: crear, cambiar y borrar hitos
    // desde la mesa. Después de js/hito-mesa.js, js/guias-enganche.js,
    // js/guias.js, js/guias-plazo.js y js/responsable-organismo.js.
    // Fila 535: js/hitos-desde-el-asunto.js partido en trozos, que van antes que él.
    'js/hitos-desde-el-asunto-puras.js',
    'js/hitos-desde-el-asunto-formulario.js',
    'js/hitos-desde-el-asunto-propagar.js',
    'js/hitos-desde-el-asunto-cambiar.js',
    'js/hitos-desde-el-asunto.js',
    'js/hitos-desde-el-asunto-guia.js',
    'js/estado-hito.js',
    'js/estado-migracion.js',
    // Unir dos tipos en uno (27-sep-2026, fila 207, docs/UNIR-DOS-TIPOS.md):
    // después de js/tipos-nombre.js, js/guias-enganche.js, js/campos.js,
    // js/plantillas.js, js/recurrentes.js, js/asunto-renombrar.js,
    // js/papelera.js, js/borrados-fusion.js y js/estado-hito.js (todos ya
    // cargados más arriba), y antes de js/ajustes-tipo.js, que pone el
    // botón.
    'js/tipos-unir.js',
    // Fila 277: tipos que son el mismo (la unión sola y el aviso de Inicio); después de js/tipos-unir.js y js/avisos-linea.js.
    'js/tipos-parecidos.js',
    'js/tipos-parecidos-cuadro.js',
    // Fila 422: desactivar / activar un tipo; lo usan js/ajustes-tipo.js y js/buscar-o-crear.js en el momento de pulsar.
    'js/tipos-desactivar.js',

    // Ajustes por tipo (17-sep-2026, fila 39, docs/AJUSTES-POR-TIPO.md):
    // js/ajustes.js se quedó solo con el marco (las tres pestañas, la
    // lista de tipos y el buscador cruzado); estos tres van después de
    // todos los módulos que envuelven (campos, guías, plantillas de
    // correo y de documento, recurrentes, grupos, hitos, conflictos,
    // copias, papelera, huérfanas, frescura, bandeja, duplicados
    // descartados), para que sus funciones ya existan cuando el tipo o
    // "El centro" o "Mantenimiento" se pintan por primera vez.
    // Campos calculados y el panel de "+ Añadir campo" (fila 56,
    // 18-sep-2026, docs/CAMPOS-CATALOGO-Y-CALCULADOS.md): van después de
    // js/campos.js (que ya cargó mucho más arriba) y antes de
    // js/ajustes-tipo.js, que los llama al pintar la sección Campos.
    // js/campos-calculo.js no depende de nada de aquí abajo (solo de
    // U y Nombres, ya cargados); los otros dos sí llaman a App.E.
    // Fila 529: los pasos de un campo creado a partir de otros. Antes de js/campos-calculo.js, que los usa.
    'js/campos-datos-cache.js',
    'js/campos-pasos.js',
    'js/campos-calculo.js',
    'js/campos-catalogo.js',
    // Fila 528 (docs/528-LISTA-DE-CAMPOS.md): la lista única de campos y la ventana de elegir; después de campos-catalogo.js y de campos-calculados-editor.js.
    'js/campos-lista.js',
    'js/campos-lista-datos.js',
    // Fila 838 (docs/838-VENTANA-DE-ELEGIR-CAMPO.md): «Qué es», materias, parecidos, «De este tipo» y los pasos de crear un campo.
    'js/campos-del-codigo.js',
    'js/campos-parecidos.js',
    'js/campos-materias.js',
    'js/campos-de-este-tipo.js',
    'js/campos-manual-nuevo.js',
    'js/campos-crear-pasos.js',
    'js/campos-elegir.js',
    'js/campos-lista-detalle.js',
    'js/campos-lista-editar.js',
    'js/campos-materias-panel.js',
    // Fila 859 (docs/859-CAMBIAR-Y-UNIR-CAMPOS.md): «Cambiar» un campo y «Unir con otro campo…». Las cuentas (puras) primero, después lo que escribe y las pantallas.
    'js/campos-cambio-marcas.js',
    'js/campos-cambiar-plan.js',
    'js/campos-unir-plan.js',
    'js/campos-cambiar-resumen.js',
    'js/campos-cambiar-textos.js',
    'js/campos-cambiar-aplicar.js',
    'js/campos-cambiar-panel.js',
    'js/campos-unir-panel.js',
    'js/campos-lista-pantalla.js',
    'js/campos-de-hito.js',
    'js/campo-desde-el-asunto-escribir.js',   // fila 530
    'js/persona-del-asunto.js',               // fila 747
    'js/persona-del-asunto-calidad.js',       // fila 773
    'js/campo-desde-el-asunto.js',
    // Fila 530 (docs/530-DATOS-EN-EL-ASUNTO.md): los datos que piden las plantillas se escriben en el asunto.
    'js/datos-del-asunto.js',
    'js/datos-de-plantilla.js',
    'js/campo-colocar.js',
    'js/datos-del-asunto-vista.js',
    'js/campo-elegir-en-asunto.js',
    // Fila 840 (docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md): los datos del tipo y del asunto salen solos de sus plantillas. Después de js/datos-del-asunto*.js y js/campo-elegir-en-asunto.js; antes de js/ajustes-tipo.js y de js/ficha-bloques.js (que los llaman al pintar).
    'js/datos-del-tipo.js',
    'js/datos-del-tipo-leer.js',
    'js/datos-del-tipo-guardar.js',
    'js/asunto-datos-filas.js',
    'js/ajustes-tipo-datos.js',
    'js/datos-de-la-tarea.js',
    'js/datos-del-asunto-cuadro.js',
    // Fila 659 (docs/659-DONDE-SE-HACE-Y-NOMBRES.md): «Dónde se hace» de una tarea (sitios y zonas).
    'js/sitios.js',
    'js/sitios-guardado.js',
    'js/sitios-ventana.js',
    'js/precios.js',   // fila 943: la lista de precios de lo que se cobra y la ventana de «Cobrado»
    'js/precios-guardado.js',
    'js/precios-ventana.js',
    'js/cobrar-ventana.js',
    'js/donde-campo.js',
    // Fila 660 (docs/660-CREAR-HITOS-Y-TAREAS-DESDE-EL-ASUNTO.md): la marca de la guía, las fases y los dos «+ Añadir».
    'js/marca-guia.js',
    'js/fases.js',
    'js/anadir-tarea.js',
    'js/anadir-hito.js',
    // Fila 531 (docs/531-TAREAS-E-HITOS-COMUNES.md): las listas comunes de tareas y de hitos.
    'js/comunes.js',
    'js/comunes-guardado.js',
    'js/comunes-ventana.js',
    'js/comunes-ventana-nuevo.js',
    'js/comunes-cambiar.js',
    'js/comunes-asunto.js',
    'js/comunes-guia.js',
    'js/comunes-propuesta.js',
    'js/plan-guias.js',   // fila 551
    'js/plan-guias-listas.js',
    'js/plan-guias-aplicar.js',
    'js/plan-guias-pantalla.js',
    'js/repaso-guias.js',   // fila 657
    'js/repaso-guias-aplicar.js',
    'js/repaso-guias-pantalla.js',
    'js/repaso-donde.js',   // fila 659
    'js/repaso-donde-aplicar.js',
    'js/repaso-donde-pantalla.js',
    'js/molde-nuevo.js',   // fila 787
    'js/molde-nuevo-aplicar.js',
    'js/molde-nuevo-pantalla.js',
    'js/campos-orden.js',   // fila 860: «Poner en orden los campos»
    'js/campos-orden-aplicar.js',
    'js/campos-orden-pantalla.js',
    'js/paquete-de-tipo-calculo.js',   // fila 871: la pieza común «poner al día un tipo con un paquete» (después de js/molde-nuevo-aplicar.js, que le presta la tarea)
    'js/paquete-de-tipo.js',
    'js/tipos-y-su-uso.js',   // fila 543
    'js/tipos-y-su-uso-enviar.js',
    'js/campos-calculados-pasos.js',
    'js/campos-calculados-editor.js',
    // Fila 274: el apartado «Al terminar el asunto»; antes de js/ajustes-tipo.js, que lo cuelga.
    'js/ajustes-tipo-al-terminar.js',
    'js/ajustes-tipo-clases.js',   // fila 493
    'js/ajustes-tipo.js',
    'js/ajustes-tipo-palabras-clave.js',
    // Fila 198, apartado 1, docs/AJUSTES-DEL-TIPO-Y-HERRAMIENTAS.md: la
    // lista de comprobación de arriba de la pantalla del tipo. Después de
    // js/guias-enganche.js, js/guias-guion.js, js/tipos-organo.js y
    // js/conservacion.js (todos ya cargados más arriba), y antes de
    // js/ajustes-plegado.js, cuyo `resumirTipo()` la llama.
    'js/ajustes-tipo-comprobacion.js',
    'js/ajustes-centro.js',
    'js/ajustes-mantenimiento.js',
    // Fila 200, apartado 7, docs/AJUSTES-DEL-TIPO-Y-HERRAMIENTAS.md: la
    // pestaña "Herramientas". Solo llama a los módulos de siempre, así
    // que basta con que esté cargado antes de que se pueda pulsar esa
    // pestaña.
    'js/control-registro.js',
    'js/control-registro-pantalla.js',
    'js/control-registro-avisos.js',
    'js/herramientas.js',
    // «Pasar a Administraciones» (fila 167), en Mantenimiento.
    'js/administraciones-traer.js',
    // Fila 105, 24-sep-2026, docs/AJUSTES-PLEGADO.md: todo Ajustes plegado,
    // con un resumen en cada título y la memoria de lo abierto.
    'js/ajustes-plegado.js',
    'js/ajustes-reparto.js',
    'js/ajustes-buscador.js',
    // Fila 80, 20-sep-2026, docs/CARGAR-BIBLIOTECA.md: el botón que
    // carga el contenido de la biblioteca del centro, en Mantenimiento.
    'js/cargar-biblioteca.js',
    'js/plazos-del-centro.js',
    // Fila 592: el tipo BAJA MATRICULA llega solo al centro. Después de js/plantillas-centro.js, js/comunes-guardado.js y js/guias-enganche.js.
    'js/ficha-campos-lista-vacia.js',
    'js/cambiar-dato.js',   /* fila 837: «Cambiar» un dato de un asunto */
    'js/baja-matricula-guia.js',
    'js/baja-matricula.js',
    'js/cuenta-bancaria-clase.js',   /* fila 1032: «AITE - Cuenta bancaria» pasa sola a la clase IBAN */
    // Fila 1033: el listado para el pago de la AITE (docs/1033-LISTADO-PARA-EL-PAGO-AITE.md). Después de js/ayudas-tarea.js, js/papelera.js y js/campos-clases.js.
    'js/listado-pago-datos.js',
    'js/listado-pago-pdf.js',
    'js/listado-pago-hacer.js',
    'js/listado-pago-transferencia.js',   // fila 1034: apuntar la transferencia
    'js/listado-pago-transferencia-ventana.js',
    'js/listado-pago-tabla.js',
    'js/listado-pago-tarea.js',
    'js/listado-pago-protege.js',
    'js/listado-pago-llegada.js',
    // Fila 698: la ventana «Recorrido» del tipo de documento y la pasada que pone de acuerdo los tipos. Después de js/ajustes-centro.js y js/plantillas.js.
    'js/recorrido-tipo-ventana.js',
    'js/recorrido-tipo-acuerdo.js',
    'js/solicitud-resolucion.js',   // fila 802: SOLICITUD-RESOLUCIÓN «Nos llega y lo devolvemos resuelto» y la guía de la anulación (después de js/molde-nuevo.js)
    // Fila 723: la guía de «EXPULSIÓN AULA CONVIVENCIA» (nota a la familia y su seguimiento) y la espera tras enviar un papel. Después de js/baja-matricula.js, js/recorrido-tipo.js y js/tarea-papel.js.
    'js/aula-convivencia-texto.js',
    'js/aula-convivencia.js',
    // Fila 724 (rehecha en la fila 1036): «Crear varios desde una lista» con el aviso de la intranet o el correo de Jefatura. Después de js/aula-convivencia.js, de js/asuntos-nuevo-crear.js, de js/base-filas.js y de js/cambiar-dato.js.
    'js/aula-aviso-fechas.js',
    'js/aula-aviso-nombres.js',
    'js/aula-aviso-leer.js',
    'js/aula-aviso-filas.js',
    'js/aula-aviso-pantalla.js',
    'js/bandeja-aula-registro.js',   // fila 1037: los correos del aula repartidos entre varios asuntos
    'js/bandeja-aula.js',   // fila 1037: «Crear los asuntos del aula» desde la tarjeta del correo
    'js/espera-despues.js',   // fila 785: «Después se espera a» (antes de js/papel-espera-recibir.js)
    'js/papel-espera-recibir.js',
    // Fila 306: las actividades extraescolares. Después de js/encargos.js, js/asunto-de-grupo.js, js/personas-del-grupo.js y js/ficha-tarjetas.js.
    'js/actividades.js',
    'js/actividades-formulario.js',
    'js/actividades-informe.js',
    'js/actividades-antigua.js',   // fila 310
    'js/actividades-exportar.js',
    'js/actividades-pantalla.js',
    // Fila 344: las etiquetas. Después de js/repartir-filtro.js, js/personas-familias.js y js/pdf-herramientas.js.
    'js/etiquetas-modelos.js',
    'js/etiquetas-datos.js',
    'js/etiquetas-disenos.js',
    'js/etiquetas-tutores.js',   // fila 721
    'js/etiquetas-solicitantes.js',   // fila 992
    'js/etiquetas-hoja.js',
    'js/etiquetas-pdf.js',
    'js/etiquetas-guardado.js',
    'js/etiquetas-editor.js',
    'js/etiquetas-tarjetas.js',
    // Fila 536: js/etiquetas-pantalla.js partido en trozos, que van antes que él.
    'js/etiquetas-pantalla-calculo.js',
    'js/etiquetas-pantalla-vista.js',
    'js/etiquetas-pantalla.js',
    'js/actividades-ficha.js',
    'js/candidaturas.js',   // fila 347
    'js/candidaturas-ficha.js',
    'js/candidaturas-lista.js',
    'js/candidaturas-papeletas.js',   // fila 571
    'js/candidaturas-actas.js',   // fila 813
    'js/actividades-tabla.js',   // fila 311: la tabla de datos y el tipo del certificado
    'js/libros-hecho.js',   // fila 501: los libros por nivel y su cruce con la matrícula
    'js/libros-ficha.js',   // fila 501: la ficha de entrega de libros
    'js/relacion-grupo.js',   // fila 806: la relación del grupo para firmar (su hueco, «una sola vez» y su plantilla). Después de js/tabla-personas.js y js/plantillas-documento.js
    'js/absentismo-meses.js',   // fila 864: los meses del oficio del alumnado absentista (propone «Primer mes» y «Último mes»; el hueco {meses}). Después de js/recurrentes.js
    'js/absentismo-listado.js',   // fila 864: el listado de contacto del alumnado absentista (el hueco {{TABLA ALUMNADO ABSENTISTA}}). Después de js/tabla-personas.js y js/relacion-grupo.js
    'js/absentismo-informe-leer.js',   // fila 1046: leer el informe de absentismo de Séneca y cruzarlo con el alumnado (puro)
    'js/absentismo-informe.js',   // fila 1046: la ventana «Alumnos del informe»
    'js/absentismo-protocolos.js',   // fila 1047: los protocolos de absentismo, cada uno con su alumno
    'js/absentismo-envio.js',   // fila 1048: el informe detrás del oficio, sus protocolos en el correo. Después de js/word-visor.js
    'js/absentismo-tipo.js',   // fila 864: la pasada que pone al día el tipo ALUMNADO ABSENTISTA (guía, datos, plantilla). Después de js/paquete-de-tipo.js
    'js/baja-a-peticion.js',   // fila 807: la pasada que pasa «Baja de matrícula» a lista de tareas y cubre la baja a petición del alumno. Después de js/paquete-de-tipo.js y js/baja-matricula.js
    'js/anulacion-traslado.js',   // fila 808: la pasada que da a la anulación de matrícula sus dos caminos y al traslado de Bachillerato su autorización. Después de js/paquete-de-tipo.js y js/solicitud-resolucion.js
    'js/baja-fallecimiento.js',   // fila 844: la baja por fallecimiento del alumno, con el paquete de la pieza común. Después de js/baja-a-peticion.js
    'js/cambio-centro.js',   // fila 809: el expediente de cambio de centro pasa al molde nuevo, con el paquete de la pieza común. Después de js/paquete-de-tipo.js
    'js/informar-al-tutor.js',   // fila 299: «Informar al tutor/a» en la guía de las sanciones
    'js/plantilla-va-a-revision.js',   // fila 555: el paso único de «Va a:» a papeles

    // Fila 222, docs/COPIA-DE-PRUEBAS.md: decide si esta visita es la copia
    // de pruebas y, si lo es, mete el resto de js/demo/ con document.write
    // (la Content-Security-Policy no deja hacerlo en línea). Va aquí,
    // justo antes de arrancar, porque necesita que todos los módulos de
    // arriba (Guias, Hitos, Campos, Plantillas, Nombres, Carpetas...) ya
    // estén cargados, y antes de que App.arrancar() (al final de
    // js/inicio.js) llame a Almacen.leer, que usa indexedDB.
    'js/demo/arrancar.js',

    // Y ahora sí, a arrancar.
    'js/inicio.js',
    // Fila 209, docs/INICIO-EN-PESTANAS.md: las pestañas y la tabla
    // única de Inicio ("En Administración"/"En espera"/"Todos los
    // abiertos"/"Dormidos"). Después de js/inicio.js (lo llama desde
    // repintarTodo). Sustituye a js/inicio-plegados.js (fila 192).
    'js/inicio-tabla.js',
    // Fila 249, docs/POR-LIQUIDAR.md: los asuntos «Por liquidar» (la pestaña de Inicio)
    // y el cuadro «Liquidar» con su PDF. Después de js/inicio-tabla.js.
    'js/llamadas.js',   // fila 639
    'js/llamadas-personas.js',
    'js/llamadas-ventana.js',
    'js/llamadas-vista.js',
    'js/llamadas-sin-asunto.js',   // fila 843: las llamadas apuntadas desde Inicio, sin asunto
    'js/llamadas-sin-asunto-personas.js',
    'js/llamadas-sin-asunto-ventana.js',
    'js/llamadas-sin-asunto-pantalla.js',
    'js/llamadas-inicio.js',
    'js/asunto-sin-hitos.js',   // fila 699: el asunto como lista de tareas y un panel (usa Hitos y HitoMesa; se carga antes de que se pinte nada)
    'js/asunto-sin-hitos-guia.js',   // fila 701: las tareas de la guía de un tipo «sin hitos» llegan al asunto
    'js/tarea-papel.js',   // fila 703: la tarea de papel (antes de js/asunto-sin-hitos-falta.js)
    'js/tarea-papel-pintar.js',   // fila 703: lo que se ve de una tarea de papel
    'js/robot-seneca-tercero.js',   // fila 955: las reglas de quién envía o recibe, el modo y el extracto del asiento
    'js/robot-seneca.js',   // fila 903: el robot de Séneca (la extensión de Chrome), lado de la app; lo llama «Registrar» de la tarea de papel
    'js/registrar-con-robot.js',   // fila 910: «Registrar» con el robot de Séneca desde la mesa del hito, el «⋯» del documento y la ficha
    'js/tarea-papel-firmante.js',   // fila 803: «¿Quién lo firma?» al poner un papel a la firma
    'js/papel-enviado.js',   // fila 705: «Enviar correo» y «Marcar enviado» (usa TareaPapel y DocumentosDatos)
    'js/tarea-espera.js',   // fila 702: la espera es de la tarea, con su día para volver a mirar (antes de js/asunto-sin-hitos-falta.js)
    'js/asunto-sin-hitos-falta.js',   // fila 701: «Falta: <dato>» en una tarea, que se rellena ahí mismo
    'js/guia-deshacer.js',   // fila 1023: «Deshacer» el último cambio de la guía, un minuto (antes de js/asunto-guia-encendida.js)
    'js/asunto-guia-encendida.js',   // fila 922: el interruptor «Guía» del asunto de lista de tareas (usa GuiasDelCentro y AsuntoSinHitosGuia; después de js/ficha-asunto.js)
    'js/ayudas-tarea.js',   // fila 923: la tarea con su ayuda
    'js/ayudas-tarea-editor.js',
    'js/ayudas-tarea-asunto.js',
    'js/acciones-datos-editor.js',   // fila 944: las preguntas «¿Qué datos?» y «¿Qué datos se enseñan?» del panel «+ Acción»
    'js/acciones-datos.js',   // fila 944: Rellenar datos del asunto y Comprobar, en el asunto
    'js/acciones-sin-documento.js',   // fila 942: Grabado, Entregado, Recogido, Publicado, Pagado y Archivado desde la tarea de la guía (usa TareaHecha, que se carga después)
    'js/peticion-ventana.js',   // fila 988: la ventana de «Recibir una petición de palabra» (usa LlamadasPersonas)
    'js/peticion-tarea.js',   // fila 990: «¿Es de una tarea?» de la ventana de petición de palabra (usa Llamadas.hitosParaElegir)
    'js/peticiones-sin-asunto.js',   // fila 991: las peticiones de palabra apuntadas desde Inicio, sin asunto (usa PeticionCabecera, que se carga justo después)
    'js/peticiones-sin-asunto-personas.js',
    'js/peticiones-sin-asunto-ventana.js',
    'js/peticion-cabecera.js',   // fila 990: el botón 💬 de la cabecera del asunto y su escritura (usa PeticionVentana, TareaHecha y Llamadas)
    'js/peticiones-sin-asunto-pantalla.js',   // fila 991: «Peticiones de palabra por clasificar» y las sueltas
    'js/peticiones-inicio.js',   // fila 991: el botón de Inicio (usa PeticionCabecera y las piezas de arriba)
    'js/avisar-por-correo.js',
    'js/avisar-por-seneca.js',   // fila 971: Avisar por Séneca y el tercer botón de la ventana de Séneca (usa CorreoNucleo, AvisarPorCorreo, TareaGrupo y GrupoAvisos)   // fila 963: Avisar por correo desde la tarea de la guía (usa Plantillas, CorreoNucleo, EsperaDespues y TareaHecha)
    'js/tarea-de-grupo.js',   // fila 966: las tareas de un asunto de grupo, persona a persona: la cuenta, las marcas y «No le toca» (usa AsuntoDeGrupo, PersonasDelGrupo y GrupoEnviar)
    'js/tarea-de-grupo-pintar.js',   // fila 966: «N de M ▾» bajo la tarea
    'js/tarea-de-grupo-firma.js',   // fila 972: «Poner a la firma» en un grupo: «llegados N de M» (usa TareaGrupo, TareaPapel y TareaPapelFirmante)
    'js/tarea-de-grupo-acciones.js',   // fila 966: los botones de la tarea de grupo (usa GenerarParaRelacionados, GrupoEnviarPantalla, GrupoAvisos y AbrirAsunto)
    'js/abrir-pagina-tarea.js',   // fila 965: «Dónde se hace»: llevar a la pantalla de Séneca o a la página de internet de la tarea (usa RobotSeneca y AsuntoGuiaEncendida)
    'js/abrir-asunto-siguiente.js',   // fila 964: Abrir otro asunto, unido al primero (usa App.nuevoAsuntoCon, Gestor.alCrearAsunto, Base y Hitos)
    'js/asunto-guia-cuando.js',   // fila 924: «Cuándo se hace» de cada tarea desde el asunto, con buscador de datos (usa AsuntoGuiaEncendida, SoloSi y ListaNuevoListas)
    'js/asunto-guia-mas.js',   // fila 1021: «Cómo se hace», «Después se espera a» y los rótulos de la guía desde el asunto (usa AsuntoGuiaEncendida, GuiaEsperaA y GuiasGuion)
    'js/guia-sin-hitos-mapa.js',   // fila 737: el recorrido del papel bajo el papel de la tarea (fila 925: ya no lleva «Ver la guía para»)
    'js/guia-mapa-dibujo.js',   // fila 925: el dibujo del mapa de la guía (funciones puras; usa SoloSi y AyudasTarea)
    'js/asunto-guia-mapa.js',   // fila 925: el mapa a la derecha del asunto con «Guía» encendida (usa AsuntoGuiaEncendida)
    'js/guia-espera-a.js',   // fila 785: «Después se espera a» en el editor de la guía
    'js/cambios-asuntos.js',   // fila 824: lo que se cambia en un asunto de lista de tareas se apunta
    'js/cambios-asuntos-pasar.js',   // fila 824: «Pasar a la guía» y «Dejarlo en su asunto»
    'js/cambios-asuntos-repaso.js',   // fila 824: el repaso, dentro del editor de la guía
    'js/guia-propuesta.js',   // fila 858: la guía propuesta por Claude (leer, ponerla o descartarla, y sus dos marcas). Después de js/paquete-de-tipo.js
    'js/guia-propuesta-pasos.js',   // fila 899: los pasos de cada tarea con papel (plantillas, firma, registro, envío) y sus marcas. Antes de la vista
    'js/guia-propuesta-cambios.js',   // fila 899: «Todo lo que cambia»
    'js/encargos-claude.js',   // fila 901: los encargos de Claude (leer, lo que cambia, hacerlo o descartarlo). Después de js/tipos-unir.js, js/tipos-desactivar.js y js/guia-propuesta.js
    'js/encargos-claude-vista.js',   // fila 901: su ventana y el bloque «Preparado por Claude» de Ajustes
    'js/guia-sin-hitos.js',   // fila 701: el editor de la guía como lista de tareas (usa Guias, GuiasCuando y GuiasGuion)
    'js/guia-sin-hitos-accion.js',   // fila 1020: «+ Acción» y «Guardar y llevar a los asuntos abiertos» en ese editor (usa AyudasTareaEditor y AsuntoGuiaEncendida)
    'js/generar-enviar-cabecera.js',   // fila 695: «Generar documento ▾» y «Enviar ▾» de la cabecera del asunto (después de js/ficha-menus.js)
    'js/tarea-hecha.js',   // fila 671
    'js/tarea-hecha-ventana.js',
    'js/avisos-exposicion.js',   // fila 672 (después de js/avisos-linea.js)
    'js/por-liquidar.js',
    'js/por-liquidar-liquidar.js',

    // Fila 70, docs/ENVOLTURAS-COMPROBADAS.md: EL ÚLTIMO de todos los
    // <script>, sin excepción. Cuando este fichero se ejecuta, todos los
    // demás ya han corrido de arriba abajo, y U.envolturasAplicadas() /
    // U.envolturasFallidas() tienen ya la foto completa.
    // Fila 332: las medidas (envío, tarjeta y las cuatro envolturas), justo antes de la lista de envolturas.
    'js/medidas-enviar.js',
    'js/medidas-pantalla.js',
    // Fila 334: las tablas para informes (código de persona y filas, apuntes, poner al día y tarjeta).
    'js/base-filas.js',
    'js/base.js',
    'js/base-poner-al-dia.js',
    'js/base-pantalla.js',
    // Fila 998: la historia de cambios de nombre, apellidos, razón social y sexo (docs/998-HISTORIA-DE-CAMBIOS-DE-DATOS.md).
    'js/cambios-de-datos.js',
    'js/cambios-de-datos-detectar.js',
    'js/cambios-de-datos-aviso.js',
    'js/cambios-de-datos-ficha.js',
    'js/documento-nuevo.js',
    'js/documento-nuevo-aviso.js',
    // Fila 1007: unir una ficha del personal hecha a mano a otra persona.
    'js/carpeta-vieja-aviso.js',
    'js/cuadro-trabajando.js',
    'js/personal-unir.js',
    'js/personal-unir-ventana.js',
    'js/administraciones-destino.js',
    'js/personal-a-administraciones.js',
    'js/personal-a-administraciones-ventana.js',
    'js/cambios-documento.js',
    'js/cambios-anteriores-ventana.js',
    'js/cambios-anteriores.js',
    'js/medidas-enganches.js',
    'js/envolturas-esperadas.js',
    // Fila 740: la línea y el cuadro rojo de «Entrar» (docs/740-ENTRAR-DICE-DONDE-SE-QUEDA.md). Lo llama js/nucleo.js.
    'js/entrar-pasos.js',
    // Fila 731: pasar a la dirección nueva (botón en la de siempre y lista de carpetas por señalar en la nueva). Después de js/nucleo.js.
    'js/pasar-a-direccion-nueva.js',
    // Fila 857: el botón «Refrescar» del menú (docs/857-BOTON-REFRESCAR.md). Después de js/nucleo.js.
    'js/refrescar.js',
    // Fila 856: la última pieza. Quita la línea «Abriendo el Gestor…» y enciende «Entrar». Siempre la última de la lista 3.
    'js/abriendo-fin.js',
  ];
  document.write(piezas.map(function (f) { return '<script src="' + f + '"><\/script>'; }).join('\n') + '\n');
}());
