/* ============================================================
   documentos-guardar.js — los botones de opción, leer el formulario, la vista previa del nombre y guardar el documento.

   Sacado tal cual de js/documentos.js en la fila 133
   (docs/PARTIR-FICHEROS-GRANDES.md), sin cambiar nada de lo que hace.
   El estado del cuadro y lo de los demás ficheros se pide a
   `Documentos._interno` (N). Se carga justo detrás de js/documentos.js.
   ============================================================ */
(function () {
  if (typeof Documentos === 'undefined' || !Documentos._interno) return;
  var N = Documentos._interno;

  function $(id) { return document.getElementById(id); }

  function botonOpcion(grupo, valor, texto, marcado) {
    return '<label class="opcion"><input type="radio" name="' + grupo + '" value="' + valor + '"' +
           (marcado ? ' checked' : '') + '><span>' + texto + '</span></label>';
  }

  function elegido(grupo) {
    var m = document.querySelector('input[name="' + grupo + '"]:checked');
    return m ? m.value : '';
  }

  /* Cierra el cuadro entero (el "Cerrar" de siempre), en vez de volver
     a la lista de documentos (fila 174, punto 3). */
  function cerrarCuadro() {
    var aceptar = document.getElementById('cuadro-aceptar');
    if (aceptar) aceptar.click();
  }

  /* Punto previsto para que otro módulo tome el relevo en vez de cerrar
     (fila 174, punto 5: los adjuntos de un correo, uno detrás de otro):
     `fn(nombreGuardado, opciones)` devuelve true si ha abierto otra cosa
     y no hay que cerrar. Se prueban en orden; la primera que devuelva
     true gana. */
  N.alTerminarPonerNombre = [];

  function datosDelFormulario(opciones) {
    var registro = null;
    if ($('doc-hay-registro').checked) {
      registro = {
        ano: $('doc-ano').value.trim(),
        sentido: elegido('doc-sentido'),
        modo: elegido('doc-modo'),
        numero: $('doc-numero').value.trim()
      };
    }
    var tipo = $('doc-tipo').value;
    if (tipo === N.TIPO_NUEVO) tipo = N.ultimoTipo || '';
    return {
      fecha: $('doc-fecha').value,
      codigo: Nombres.codigoRegistro(registro),
      tipo: tipo,
      campos: window.DocCampos ? DocCampos.enOrden(N.camposDelTipo(tipo), N.valoresDeCampos()) : [],
      curso: $('doc-curso').value.trim(),
      extension: Nombres.extensionDe(opciones.nombreActual),
      numeroDoc: opciones.numeroDoc || ''   /* fila 239: con número, estructura fija */
    };
  }

  /* Fila 239: los datos que ya no entran en el nombre, a la ficha del asunto. */
  function datosParaLaFicha(opciones) {
    var d = datosDelFormulario(opciones);
    var tipo = d.tipo;
    var registro = null;
    if ($('doc-hay-registro').checked) {
      registro = { ano: $('doc-ano').value.trim(), sentido: elegido('doc-sentido'), modo: elegido('doc-modo'), numero: $('doc-numero').value.trim() };
      registro.codigo = Nombres.codigoRegistro(registro);
    }
    var datos = {
      tipo: tipo, fecha: d.fecha,
      registros: registro && registro.codigo ? [registro] : [],
      campos: d.campos, valores: N.valoresDeCampos(), texto: d.curso
    };
    if (N.hitoActual && N.hitoActual.id) datos.hito = N.hitoActual.id;
    if (window.DocumentoFactura) { var fa = DocumentoFactura.paraLaFicha(opciones); if (fa !== undefined) datos.factura = fa; }   /* fila 810 */
    return datos;
  }

  function refrescar() {
    if (!$('doc-vista') || !N.ultimasOpciones) return;
    var ajustado = Nombres.montarDocumentoAjustado(datosDelFormulario(N.ultimasOpciones));
    var nombre = ajustado.nombre;
    $('doc-vista').textContent = nombre;
    Nombres.avisoRecorte($('doc-vista'), ajustado.recortado, ajustado.noCabe);   /* filas 130 y 177 */
    $('doc-guardar').disabled = nombre.length < 10 || !!ajustado.noCabe;
    if (window.DocumentoTareaBloque && N.ultimasOpciones.desdeBandeja) DocumentoTareaBloque.cambioDeTipo();   /* fila 661 */
  }

  /* Fila 670: «Hay que registrarlo» (la casilla que sustituye a «Pendiente de registro»). Con la casilla marcada (y sin registro
     escrito), al guardar el documento cuelga de la tarea «Registrar» del hito: la que ya había, o una nueva. Qué hito: el de
     donde se llega, el elegido en la bandeja o en la pregunta, el del documento o el del desplegable «Hito». */
  function quiereRegistrar() {
    return !$('doc-hay-registro').checked && !!($('doc-hay-que-registrar') && $('doc-hay-que-registrar').checked);
  }

  function hitoParaRegistrar(destino) {
    if (destino && destino.hitoId) return destino.hitoId;
    if (N.hitoActual && N.hitoActual.id) return N.hitoActual.id;
    if (N.hitoDelDocumento) return N.hitoDelDocumento;
    return window.HayQueRegistrarlo ? HayQueRegistrarlo.hitoElegido() : '';
  }

  /* Un número escrito a mano: la tarea «Registrar» de ese documento queda hecha, igual que cuando la app lee el sello. */
  function numeroEscritoAMano(opciones) {
    var d = datosDelFormulario(opciones);
    return !!d.codigo && !(window.Registro && Registro.tieneRegistro(opciones.nombreActual, N.asuntoActual));
  }

  async function guardar(opciones) {
    /* Un campo obligatorio del tipo de documento, vacío: no se guarda
       (fila 96), con el mismo aviso que al crear un asunto. */
    var falta = window.DocCampos ? DocCampos.faltaObligatorio(N.camposDelTipo(N.tipoElegido()), N.valoresDeCampos()) : '';
    if (falta) { U.aviso('Hace falta rellenar "' + falta + '".', 'malo'); return; }
    var aMano = window.DocCampos ? DocCampos.noEsDeLista(N.camposDelTipo(N.tipoElegido()), N.valoresDeCampos()) : '';
    if (aMano) { U.aviso('Elige «' + aMano + '» de la lista: lo escrito a mano no vale.', 'malo'); return; }
    /* Fila 347: en el asunto de unas elecciones, de quién es la candidatura (o «No es una candidatura»). */
    var faltaCandidatura = window.Candidaturas ? Candidaturas.falta() : '';
    if (faltaCandidatura) { U.aviso(faltaCandidatura, 'malo'); return; }
    var ajustadoFinal = Nombres.montarDocumentoAjustado(datosDelFormulario(opciones));
    var nombre = ajustadoFinal.nombre;
    if (!nombre) return;
    /* Fila 177: por si acaso, se comprueba también aquí antes de guardar. */
    if (ajustadoFinal.noCabe) { U.aviso(Nombres.AVISO_NO_CABE, 'malo'); return; }
    /* Fila 638: de qué tarea es el documento que entra. Desde el botón «Añadir documento» de una tarea, ya se sabe; desde
       «+ Añadir documento» de la carpeta se pregunta ahora, antes de guardar nada («Cancelar» no añade nada). */
    var tipoDelDocumento = datosDelFormulario(opciones).tipo;
    var destino = null;
    if (opciones.desdeBandeja && window.DocumentoTareaBloque) {
      /* Fila 661: desde la bandeja, el hito y la tarea ya están elegidos en el propio cuadro; sin ellos no se guarda nada. */
      var elegidoB = DocumentoTareaBloque.destino();
      destino = { hitoId: elegidoB.hitoId, tareaId: elegidoB.tareaId, sinTarea: !!elegidoB.sinTarea };
    }
    else if (opciones.modo === 'anadir' && N.hitoActual && N.tareaActual) destino = { hitoId: N.hitoActual.id, tareaId: N.tareaActual };
    else if (opciones.modo === 'anadir' && N.preguntarTarea && window.DocumentoATarea) {
      destino = await DocumentoATarea.preguntar(N.asuntoActual, { nombre: nombre, tipo: tipoDelDocumento, colgar: false });
      if (!destino) return;
    }
    /* Fila 680: sin tarea (con el hito elegido, si lo hay): entra sin colgar de nada; el hito solo sirve para «Hay que registrarlo». */
    var hitoSinTarea = '';
    if (destino && destino.sinTarea) { hitoSinTarea = destino.hitoId || ''; destino = null; }
    var hitoDelRegistro = destino ? { id: destino.hitoId } : (hitoSinTarea ? { id: hitoSinTarea } : N.hitoActual);
    /* Fila 670: «Hay que registrarlo» necesita un hito; sin él no se guarda nada y se dice por qué. */
    var hitoRegistrar = '';
    if (quiereRegistrar()) {
      hitoRegistrar = hitoParaRegistrar(destino || { hitoId: hitoSinTarea });
      /* Fila 680: sin hito no se corta; queda la marca «Sin registrar» de antes (se pasa sola a tarea cuando haya hito). */
    }
    var registroAMano = numeroEscritoAMano(opciones);
    var hitoDelNumero = hitoRegistrar || hitoParaRegistrar(destino || { hitoId: hitoSinTarea });
    /* Fila 239: el número de documento se gasta ahora, releyendo el disco.
       Si otro ordenador se ha quedado el que enseñaba la vista previa, se
       guarda igual con el siguiente (fila 275) y se dice al terminar. */
    /* Fila 349: un PDF que entra, con hojas grandes o de más de 5 MB, se pasa a A4 y/o se
       comprime antes de guardarlo (no se toca si lleva firma electrónica). */
    var tratado = window.DocumentosPdf ? await DocumentosPdf.tratar(opciones, $('doc-guardar')) : { bytes: null, avisos: [] };
    var avisoNumero = '';
    if (opciones.numeroNuevo) {
      try {
        var pedido = opciones.numeroDoc;
        var reserva = await Numeros.reservar('documentos', pedido);
        opciones.numeroDoc = reserva.numero;
        opciones.numeroNuevo = false;
        if (reserva.cambio) {
          refrescar();
          nombre = Nombres.montarDocumentoAjustado(datosDelFormulario(opciones)).nombre;
          avisoNumero = 'Documento guardado como ' + reserva.numero + '; el ' + pedido + ' lo acaba de usar otro ordenador.';
        }
      } catch (eRes) { U.fallo('No he podido reservar el número del documento', eRes); return; }
    }
    /* Fila 661: antes de que el documento entre, las comprobaciones de siempre de la bandeja (ruta larga). */
    if (opciones.desdeBandeja && !(await opciones.desdeBandeja.antes(N.asuntoActual, nombre))) return;
    try {
      var yaEsta = await Carpetas.ficheros(N.asuntoActual.handle);
      var repetido = yaEsta.some(function (f) {
        return f.nombre === nombre && (f.nombre !== opciones.nombreActual || !!opciones.desdeBandeja);   /* fila 661: lo que viene de la bandeja nunca pisa */
      });
      if (repetido) {
        U.aviso('Ya hay un documento con ese nombre en la carpeta.', 'malo');
        return;
      }
      if (opciones.modo === 'anadir') {
        if (tratado.bytes) await Carpetas.escribirBytes(N.asuntoActual.handle, nombre, tratado.bytes, 'application/pdf');
        else await Carpetas.copiarFicheroEn(N.asuntoActual.handle, opciones.handle, nombre);
        U.aviso(avisoNumero || 'Documento guardado en la carpeta.', 'bueno');
      } else if (nombre === opciones.nombreActual) {
        /* Fila 239: con la estructura fija, cambiar el registro, los campos o
           el texto no cambia el nombre: solo se pone al día la ficha. */
        if (tratado.bytes) await Carpetas.escribirBytes(N.asuntoActual.handle, nombre, tratado.bytes, 'application/pdf');
        U.aviso('Datos del documento guardados.', 'bueno');
      } else {
        await Carpetas.renombrarFichero(N.asuntoActual.handle, opciones.nombreActual, nombre);
        if (tratado.bytes) await Carpetas.escribirBytes(N.asuntoActual.handle, nombre, tratado.bytes, 'application/pdf');
        U.aviso('Nombre del documento cambiado.', 'bueno');
      }
      if (window.DocumentosPdf) DocumentosPdf.avisar(tratado);
    } catch (e) {
      U.fallo('No he podido guardarlo', e);
      return;
    }
    /* Fila 661: ya está dentro del asunto; ahora sale de «Por clasificar» (o del correo de la bandeja). */
    if (opciones.desdeBandeja) await opciones.desdeBandeja.despues(N.asuntoActual, nombre);
    /* El documento ya está en la carpeta con su nombre: lo de después
       es accesorio, y si falla, ámbar (fila 100). */
    if (opciones.numeroDoc) {
      try {
        var datosFicha = datosParaLaFicha(opciones);
        if (opciones.serieAdjuntos && opciones.desdeBandeja) datosFicha.deCorreo = true;   /* fila 955: entró por un correo (el robot de Séneca pone «Correo electrónico» de modo de recepción) */
        await DocumentosDatos.anotar(N.asuntoActual.nombre, opciones.numeroDoc, datosFicha);
        Numeros.recordarOrigen(opciones.claveOrigen, opciones.numeroDoc);
        /* Fila 810: el número de factura pasa al bloque «Pedido y factura» (solo si estaba vacío). */
        if (window.DocumentoFactura && datosFicha.factura) {
          try { await DocumentoFactura.alGuardar(N.asuntoActual, datosFicha.factura); }
          catch (eFac) { U.accesorio('Documento guardado, pero no he podido pasar el número de factura a «Pedido y factura»', eFac); }
        }
      } catch (eDatos) {
        U.accesorio('Documento guardado, pero no he podido apuntar su registro y sus datos en la ficha', eDatos);
      }
    }
    if (opciones.modo !== 'anadir' && opciones.nombreActual !== nombre && window.Candidaturas) {
      try { await Candidaturas.alRenombrar(N.asuntoActual, opciones.nombreActual, nombre); }
      catch (eC) { U.accesorio('Documento guardado, pero no he podido ponerlo al día en las candidaturas', eC); }
    }
    /* Fila 435: las personas elegidas en campos «Persona de las listas» pasan a las relacionadas del asunto. */
    if (window.DocCampos) {
      var nuevasPersonas = [];
      try { nuevasPersonas = await DocCampos.relacionar(N.asuntoActual, N.camposDelTipo(N.tipoElegido()), N.valoresDeCampos()); }
      catch (eRel) { U.accesorio('Documento guardado, pero no he podido relacionar a la persona con el asunto', eRel); }
      /* Fila 1056: la persona sale en la ficha en el momento. */
      if (nuevasPersonas.length && window.FichaNucleo && FichaNucleo.ponerAlDiaRelacionados) {
        try { await FichaNucleo.ponerAlDiaRelacionados(N.asuntoActual.nombre); }
        catch (ePon) { U.accesorio('Documento guardado, pero no he podido poner al día las personas del asunto en la pantalla', ePon); }
      }
    }
    /* Fila 229: guardado en el asunto, queda su línea en el registro. */
    if (opciones.modo === 'anadir' && window.RegistroAsunto) {
      await RegistroAsunto.auto(N.asuntoActual, 'Documento guardado «' + nombre + '»', hitoDelRegistro);
    }
    /* El tipo de documento elegido, para la próxima vez (fila 174,
       punto 1): por tipo de asunto, en este ordenador. */
    if (N.guardarUltimoTipoDocumento) {
      var tipoGuardado = $('doc-tipo').value;
      if (tipoGuardado === N.TIPO_NUEVO) tipoGuardado = N.ultimoTipo || '';
      N.guardarUltimoTipoDocumento(App.tipoDeAsunto(N.asuntoActual), tipoGuardado);
    }
    /* Este cuadro se ha abierto desde un hito (fila 103, sección 1):
       lo que se guarde queda apuntado ahí, y se marca sola la casilla
       de "Lo que hay que reunir" que le toque (no crítico: el
       documento ya ha quedado guardado igual). Vale para todo lo que
       se guarde mientras el cuadro esté abierto, no solo lo primero. */
    if (destino && window.DocumentoATarea) {
      /* Fila 638: apuntado al hito, colgado de su tarea (o de la «Tarea nueva»), tarea hecha y su línea en el registro. */
      try { await DocumentoATarea.colgar(N.asuntoActual, destino, nombre, tipoDelDocumento, { nuevo: true, conMarca: !!opciones.desdeBandeja }); }
      catch (e2c) { U.accesorio('Documento guardado, pero no he podido vincularlo a la tarea', e2c); }
      if (window.HitosPanel && N.hitoActual) window.HitosPanel.desplegarAlAbrir(N.asuntoActual.nombre, N.hitoActual.id);
    } else if (N.hitoActual) {
      try {
        /* Renombrar uno que ya estaba apuntado a este hito (el que entra
           desde "Por clasificar" se apunta nada más entrar): el nombre
           viejo sale del hito, para que no quede como «(ya no está)». */
        if (opciones.modo !== 'anadir' && opciones.nombreActual !== nombre) {
          await Hitos.quitarDocumento(N.asuntoActual.nombre, N.hitoActual.id, opciones.nombreActual);
        }
        await Hitos.anadirDocumento(N.asuntoActual.nombre, N.hitoActual.id, nombre);
        if (window.HitosRequisitos) {
          try { await HitosRequisitos.marcarPorDocumento(N.asuntoActual.nombre, N.hitoActual.id, nombre); }
          catch (e4) { /* no crítico */ }
        }
        if (opciones.modo === 'anadir' && Hitos.marcarGuionPorAccion) await Hitos.marcarGuionPorAccion(N.asuntoActual, N.hitoActual.id, 'anadir');   /* fila 109 */
        if (window.HitosPanel) {
          window.HitosPanel.desplegarAlAbrir(N.asuntoActual.nombre, N.hitoActual.id);
          window.HitosPanel.programarRepintado();
        }
      } catch (e2b) {
        U.accesorio('Documento guardado, pero no he podido apuntarlo al hito', e2b);
      }
    }
    /* Fila 670: «Hay que registrarlo» → la tarea «Registrar» del hito, con el documento colgado. */
    if (hitoRegistrar && window.HayQueRegistrarlo) {
      try {
        await HayQueRegistrarlo.aplicar(N.asuntoActual, hitoRegistrar, nombre, tipoDelDocumento, opciones.modo === 'anadir' ? '' : opciones.nombreActual);
        U.aviso('Queda en el hito la tarea «Registrar» con este documento.', 'bueno');
      } catch (eReg) { U.accesorio('Documento guardado, pero no he podido crear la tarea «Registrar»', eReg); }
    } else if (quiereRegistrar() && !hitoRegistrar) {
      try { await App.anotarLista(N.asuntoActual.nombre, 'pendientesRegistro', { anadir: [nombre] }); }
      catch (ePend) { U.accesorio('Documento guardado, pero no he podido apuntarlo como «Sin registrar»', ePend); }
    } else if (registroAMano && hitoDelNumero && Hitos.marcarGuionPorAccion) {
      await Hitos.marcarGuionPorAccion(N.asuntoActual, hitoDelNumero, 'registrar', nombre);
    }
    /* Fila 286: «Es lo que se esperaba. Termina la espera…», si la casilla sigue marcada. */
    if (window.Esperas) await Esperas.alGuardar(N.asuntoActual, nombre, opciones);
    /* Fila 347: la candidatura (y su persona relacionada), si el cuadro la preguntaba. */
    if (window.Candidaturas) {
      var dCand = datosDelFormulario(opciones);
      await Candidaturas.alGuardar(N.asuntoActual, nombre, { fecha: dCand.fecha, registro: dCand.codigo });
    }
    /* Fila 638: «Colgar de una tarea» de un documento sin nombre según la norma: ya tiene nombre; ahora, la pregunta. */
    if (N.colgar && opciones.modo !== 'anadir' && window.DocumentoATarea) {
      try {
        var d2 = await DocumentoATarea.preguntar(N.asuntoActual, { nombre: nombre, tipo: tipoDelDocumento, colgar: true });
        if (d2 && !d2.sinTarea) await DocumentoATarea.colgar(N.asuntoActual, d2, nombre, tipoDelDocumento, { nuevo: false });
      } catch (e2d) { U.accesorio('Documento guardado, pero no he podido vincularlo a la tarea', e2d); }
    }
    /* Fila 1046: guardado un informe de absentismo, se abre «Alumnos del informe». */
    if (window.AbsentismoInforme) AbsentismoInforme.alGuardar(N.asuntoActual, nombre, tipoDelDocumento);
    if (window.AbsentismoProtocolos) AbsentismoProtocolos.alGuardar(N.asuntoActual, tipoDelDocumento);   /* fila 1047 */
    N.soltarVisor();
    /* Abierto directo para ponerle nombre (opciones.ponerNombre, fila
       174, punto 3): cierra el cuadro entero al terminar, en vez de
       volver a la lista. Abierto desde la lista ("Poner nombre" de una
       fila), se vuelve a la lista, como siempre. */
    if (opciones.ponerNombre) {
      var siguiente = false;
      for (var i = 0; i < N.alTerminarPonerNombre.length && !siguiente; i++) {
        try { siguiente = await N.alTerminarPonerNombre[i](nombre, opciones); }
        catch (e4) { /* un módulo roto no impide cerrar */ }
      }
      if (!siguiente) cerrarCuadro();
      return;
    }
    try { await N.pintarLista(); } catch (e3) { U.accesorio('Documento guardado, pero no he podido repintar la lista', e3); }
  }

  Object.assign(N, {
    botonOpcion: botonOpcion,
    elegido: elegido,
    refrescar: refrescar,
    guardar: guardar,
    cerrarCuadro: cerrarCuadro
  });
})();
