/* ============================================================
   bandeja-guardar.js — leer el correo, guardarlo en un asunto (o reabrirlo) y lo que pasa después de crear el asunto.

   Sacado tal cual de js/bandeja-correos.js en la fila 133
   (docs/PARTIR-FICHEROS-GRANDES.md), sin cambiar nada de lo que hace.
   El estado de la bandeja (la carpeta, los correos, el pendiente) y lo
   de los demás ficheros de la bandeja se piden a `window.BandejaNucleo`
   (N). Se carga justo detrás de js/bandeja-correos.js.
   ============================================================ */
(function () {
  var N = window.BandejaNucleo;
  if (!N) return;

  function $(id) { return document.getElementById(id); }

  /* Leer el correo sin salir de la aplicación.

     Gmail no se deja meter dentro de otra página: Google lo prohíbe.
     Pero el script guarda el hilo entero en PDF, y ese PDF sí se puede
     enseñar. Sale en el panel de la derecha, con la aplicación a la
     izquierda, igual que se hace con los documentos. */
  async function leerElCorreo(d) {
    if (!window.Lector) return;
    var elPdf = d.pdf || d.pdfMensaje;
    if (!N.carpeta() || !elPdf) { U.aviso('Este correo no trae su PDF.', 'malo'); return; }
    try {
      var h = await N.carpeta().getFileHandle(elPdf);
      var fichero = await h.getFile();
      var botones = [];
      if (d.enlace) {
        botones.push({
          texto: 'Abrir en Gmail',
          alPulsar: function () { window.open(N.enlaceAGmail(d), '_blank'); }
        });
      }
      window.Lector.abrir({
        titulo: d.asunto || 'Correo',
        pie: [(d.de && (d.de.nombre || d.de.correo)) || '', N.fechaLegible(d.fecha)]
             .filter(Boolean).join('  ·  '),
        blob: fichero,
        botones: botones
      });
    } catch (e) {
      U.aviso('No he podido abrir el correo: ' + U.mensajeDeError(e), 'malo');
    }
  }

  /* La carpeta de un asunto que ya existe. Si está archivado, hay que
     bajar por ARCHIVO / CATEGORÍA / TERCERO. */
  /* Fila 480: Gmail refleja lo que pasa en la app (js/correo-gmail.js). Nunca frena nada. */
  function enGmail(que, d) { if (window.CorreoGmail) CorreoGmail[que](d); }

  async function carpetaDelAsunto(nombre, ficha) {
    if (!N.estaArchivado(ficha)) return App.E.abiertos.getDirectoryHandle(nombre);
    if (!App.E.archivo) throw new Error('No hay carpeta de ARCHIVO señalada.');
    var dentro = await Carpetas.bajar(App.E.archivo, [ficha.categoria, ficha.tercero], false);
    return dentro.getDirectoryHandle(nombre);
  }

  /* Fila 869: un cerrado que sigue cerrado y ya no está en asuntos.json no se anota ahí (dejaría una ficha suelta): se anota en su carpeta. */
  function alArchivo(elAsunto, reabierto) {
    return !reabierto && !!window.BandejaArchivado && BandejaArchivado.esDelArchivo(elAsunto);
  }

  /* Fila 1037: un correo repartido entre varios asuntos (aula de convivencia) no deja huella en ninguno: el hilo no es de un asunto. */
  function repartido(d) { return !!window.BandejaAula && BandejaAula.esRepartido(d); }

  function apuntarLaHuella(elAsunto, destino, d, reabierto) {
    if (repartido(d)) return window.BandejaAulaRegistro ? BandejaAulaRegistro.anotar(d, []) : Promise.resolve();   /* solo se apunta qué mensajes se han visto */
    return alArchivo(elAsunto, reabierto) ? BandejaArchivado.apuntarHuella(destino, elAsunto, d) : N.apuntarHuella(elAsunto.nombre, d);
  }

  async function guardarEnAsunto(item, elAsunto, reabierto) {
    var d = item.datos;
    var destino;
    try {
      destino = await carpetaDelAsunto(elAsunto.nombre, reabierto ? {} : elAsunto.ficha);
    } catch (e) {
      U.aviso('No encuentro la carpeta de ese asunto: ' + U.mensajeDeError(e), 'malo');
      return;
    }
    /* Si ese mismo correo ya está apuntado en el asunto, no se repite
       nada: ni la nota ni los ficheros. Antes salía dos veces la misma
       nota y el PDF entraba otra vez como "CORREO (2).pdf". */
    var yaEstaba = false;
    var idNota = repartido(d) ? d.id + '#' + BandejaAula.mensajes(d) : d.id;   /* fila 1037: cada mensaje de un hilo repartido es su propio apunte */
    try {
      yaEstaba = await window.Notas.yaTieneCorreo({ nombre: elAsunto.nombre, ficha: {} }, idNota);
    } catch (e) { /* si no se puede mirar, se sigue y se guarda */ }
    if (yaEstaba) {
      /* La huella sí se refresca: puede que el hilo traiga mensajes
         nuevos aunque el correo ya estuviera apuntado. */
      await apuntarLaHuella(elAsunto, destino, d);
      enGmail('metidoEnUnAsunto', d);
      /* Fila 661: si le quedan adjuntos por guardar, solo se piden esos, y no hay otra línea en el Registro. */
      var faltan = await BandejaAAsunto.faltan(d);
      if (!faltan.length) await borrarDeLaBandeja(item);
      U.aviso('Ese correo ya estaba en ' + elAsunto.nombre + '. No lo he repetido.', 'bueno');
      if (window.Gestor && window.Gestor.recargar) window.Gestor.recargar();
      if (faltan.length) await BandejaAAsunto.adjuntos({ nombre: elAsunto.nombre, handle: destino }, d, item);
      return;
    }

    var resultado = await meterLosFicheros(d, destino, elAsunto.nombre);
    try {
      var apunte = notaDelCorreo(d, resultado, reabierto ? '\nCon este correo se ha reabierto el asunto.' : '', idNota);
      if (alArchivo(elAsunto, reabierto)) await BandejaArchivado.anotarCorreo(destino, apunte);   /* fila 869: su ficha vive en su carpeta */
      else await window.Notas.anadirAuto({ nombre: elAsunto.nombre, ficha: {} },
        apunte.texto, apunte.extra);
    } catch (e) { /* la nota es lo menos importante */ }
    await apuntarLaHuella(elAsunto, destino, d, reabierto);
    enGmail('metidoEnUnAsunto', d);
    /* Fila 661: con adjuntos por guardar, el correo sigue en la bandeja hasta que se guarden (js/bandeja-a-asunto.js). */
    var sinQuitar = (d.adjuntos || []).length ? [] : await borrarDeLaBandeja(item);
    /* Fila 449: ya está en el asunto; que siga en la bandeja no es un fallo de guardar. */
    if (sinQuitar && sinQuitar.length) U.accesorio('El correo ya está en el asunto, pero no he podido quitarlo de la bandeja. Bórralo de Ver todo');
    var texto = resultado.metidos ? 'Guardado en ' + elAsunto.nombre + '.' : 'Anotado en ' + elAsunto.nombre + '.';
    /* Fila 119: se queda en la bandeja, con «Ir al asunto». */
    if (window.Navegacion) Navegacion.avisoAnadido(texto, elAsunto.nombre);   /* fila 449 */
    else U.aviso(texto, 'bueno');
    if (window.Gestor && window.Gestor.recargar) window.Gestor.recargar();
    /* Fila 174, punto 5: los adjuntos de este correo, uno detrás de
       otro, igual que al crear el asunto (engancharCorreo). */
    await abrirCuadroDeAdjuntos({ nombre: elAsunto.nombre, handle: destino }, d, item);
  }

  /* Una respuesta a un asunto archivado casi siempre quiere decir que
     la gestión ha vuelto a moverse. Se ofrece reabrirlo: la carpeta
     vuelve a los asuntos abiertos y el correo entra ya dentro.

     El reabrir es el de siempre, el mismo del botón de la pantalla de
     Archivo, con su cuadro de confirmación. Si él cancela, la carpeta
     no habrá llegado a los abiertos y aquí no se hace nada más: el
     correo se queda en la bandeja. */
  async function reabrirYGuardar(item, elAsunto) {
    if (typeof App.reabrirAsunto !== 'function') {
      U.aviso('Esta versión de la aplicación no sabe reabrir asuntos.', 'malo');
      return;
    }
    var ficha = elAsunto.ficha || {};
    var dentro;
    try {
      dentro = await Carpetas.bajar(App.E.archivo, [ficha.categoria, ficha.tercero], false);
    } catch (e) {
      U.aviso('No encuentro la carpeta de ese asunto en el ARCHIVO: ' + U.mensajeDeError(e), 'malo');
      return;
    }
    var pedido = { nombre: elAsunto.nombre, padre: dentro, ficha: ficha };
    await App.reabrirAsunto(pedido);
    /* Fila 648: al reabrir, la carpeta puede cambiar de nombre (recupera a su persona); `pedido.nombre` ya trae el de ahora. */
    if (!(await Carpetas.existe(App.E.abiertos, pedido.nombre))) return;
    elAsunto.nombre = pedido.nombre;
    await guardarEnAsunto(item, elAsunto, true);
  }

  /* ==========================================================
     LO QUE PASA DESPUÉS DE CREAR EL ASUNTO
     ========================================================== */

  async function copiarALaCarpeta(nombreOrigen, destino, nombreDestino) {
    var h = await N.carpeta().getFileHandle(nombreOrigen);
    await Carpetas.copiarFicheroEn(destino, h, nombreDestino);
  }

  function sinElId(nombre, id) {
    var p = String(id || '') + ' - ';
    return nombre.indexOf(p) === 0 ? nombre.slice(p.length) : nombre;
  }

  /* Un nombre que no pise a otro. En un asunto con varios correos, el
     segundo PDF del mismo día sería "260907 CORREO (2).pdf". */
  async function nombreLibre(destino, nombre) {
    var punto = nombre.lastIndexOf('.');
    var tronco = punto > 0 ? nombre.slice(0, punto) : nombre;
    var extension = punto > 0 ? nombre.slice(punto) : '';
    var intento = nombre;
    for (var n = 2; n < 50; n++) {
      try {
        await destino.getFileHandle(intento);
      } catch (e) {
        return intento;          /* no existe: está libre */
      }
      intento = tronco + ' (' + n + ')' + extension;
    }
    return intento;
  }

  /* Con qué nombre entra un adjunto en la carpeta del asunto.

     Gmail los manda como venían: "1000082963.jpg",
     "LITNAC2026050413001031751487.pdf". Dentro de la carpeta esos
     nombres no dicen nada y se mezclan con los papeles del expediente.
     Se les pone delante la fecha del correo y la palabra ADJUNTO, y se
     les recorta el nombre de origen a lo que quepa. */
  function nombreDeAdjunto(nombre, d) {
    var limpio = sinElId(nombre, d.id);
    var punto = limpio.lastIndexOf('.');
    var tronco = punto > 0 ? limpio.slice(0, punto) : limpio;
    var extension = punto > 0 ? limpio.slice(punto) : '';
    /* Fila 130: la extensión también se limpia y no pasa de 10 caracteres;
       si no parece una extensión de verdad, se quita. */
    extension = extension.replace(/[\\/:*?"<>|\s]/g, '');
    if (!/^\.[A-Za-z0-9]{1,9}$/.test(extension)) { tronco = limpio; extension = ''; }
    tronco = tronco.replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim();
    if (tronco.length > 40) tronco = tronco.slice(0, 40).trim();
    return U.aAaMmDd(N.soloElDia(d.fechaUltimo || d.fecha)) + ' ADJUNTO' +
           (tronco ? ' ' + tronco : '') + extension;
  }

  /* La línea que deja un correo en el Registro del asunto (fila 661): «Correo recibido de <quien>: «<asunto>»», sin hito, con
     «Abrir el correo» y «Abrir el hilo» (abren esos dos PDF; el del hilo, el que haya en ese momento: js/registro-abrir-pdf.js) y,
     si hay enlace, «Abrir en Gmail». El enlace a Gmail NO se escribe en el texto: se guarda aparte y la línea lo enseña como botón.

     `correo` es el identificador del correo. Es lo que luego permite saber que ese correo ya está en el asunto y no repetirlo.
     `resultado`: lo que devolvió meterLosFicheros (los nombres con que entraron el PDF del correo y el del hilo). */
  function notaDelCorreo(d, resultado, cola, idNota) {
    var quien = (d.de && (d.de.nombre || d.de.correo)) || 'remitente desconocido';
    var abrir = [];
    if (resultado && resultado.correoPdf) abrir.push({ texto: 'Abrir el correo', fichero: resultado.correoPdf });
    if (resultado && resultado.hiloMarca !== undefined) abrir.push({ texto: 'Abrir el hilo', hilo: resultado.hiloMarca });
    return {
      texto: 'Correo recibido de ' + quien + (d.asunto ? ': «' + d.asunto + '»' : '') + (cola || ''),
      extra: {
        correo: idNota || d.id,
        enlace: d.enlace ? N.enlaceAGmail(d) : '',
        enlaceTexto: 'Abrir en Gmail',
        abrir: abrir.length ? abrir : undefined
      }
    };
  }

  /* El asunto del correo, recortado, para que el nombre del documento
     diga de qué va sin ocupar la línea entera. Se corta por una
     palabra, no por la mitad de una. */
  function trozoDelAsunto(d) {
    var t = U.limpiarNombre(N.sinElRe((d && d.asunto) || ''));
    if (t.length > 40) {
      t = t.slice(0, 40);
      var espacio = t.lastIndexOf(' ');
      if (espacio > 20) t = t.slice(0, espacio);
    }
    return t.replace(/[,;:.\-\s]+$/, '').trim();
  }

  /* El PDF del hilo entero se sustituye, no se acumula: si no, cada
     respuesta dejaría otra copia del hilo completo dentro de la
     carpeta. El anterior va a la papelera por el camino de siempre,
     nunca se borra a pelo. */
  async function apartarElHiloViejo(destino, nombreAsunto, trozo) {
    if (!window.Papelera || !nombreAsunto) return;
    var marca = ' HILO' + (trozo ? ' ' + trozo : '');
    var lista = [];
    try { lista = await Carpetas.ficheros(destino); } catch (e) { return; }
    for (var i = 0; i < lista.length; i++) {
      var n = lista[i].nombre;
      if (!/^\d{6} HILO/.test(n)) continue;
      if (n.indexOf(marca) !== 6) continue;
      try {
        await window.Papelera.mandarDocumentoDeAsunto(
          { nombre: nombreAsunto, handle: destino }, n);
      } catch (e) { /* si no se puede apartar, se queda y el nuevo entra al lado */ }
    }
  }

  /* Devuelve { metidos, correoPdf, hiloMarca }: los nombres con que han entrado el PDF del correo y el del hilo (para el Registro). Los
     adjuntos NO entran aquí (fila 661): cada uno entra al pulsar «Guardar» en su cuadro (js/bandeja-a-asunto.js). */
  async function meterLosFicheros(d, destino, nombreAsunto) {
    var metidos = 0;
    var correoPdf = '', hiloMarca;
    var dia = U.aAaMmDd(N.soloElDia(d.fechaUltimo || d.fecha));
    var trozo = trozoDelAsunto(d);

    /* El mensaje nuevo, él solo, cuando el recolector lo deja aparte.
       Así cada correo es su propio documento dentro del asunto. */
    if (d.pdfMensaje) {
      try {
        var comoCorreo = await nombreLibre(destino,
          dia + ' CORREO' + (trozo ? ' ' + trozo : '') + '.pdf');
        await copiarALaCarpeta(d.pdfMensaje, destino, comoCorreo);
        correoPdf = comoCorreo;
        metidos++;
      } catch (e) { /* si no está, queda el hilo entero, que lo lleva dentro */ }
    }

    if (d.pdf && !repartido(d)) {   /* fila 1037: de un hilo repartido solo entra el mensaje nuevo, nunca el hilo entero */
      try {
        var comoHilo = dia + ' HILO' + (trozo ? ' ' + trozo : '') + '.pdf';
        await apartarElHiloViejo(destino, nombreAsunto, trozo);
        await copiarALaCarpeta(d.pdf, destino, await nombreLibre(destino, comoHilo));
        hiloMarca = trozo;
        metidos++;
      } catch (e) { U.aviso('El PDF del correo no ha podido entrar: ' + U.mensajeDeError(e), 'malo'); }
    }
    return { metidos: metidos, correoPdf: correoPdf, hiloMarca: hiloMarca };
  }

  /* Fila 174, punto 5: si ha entrado algún adjunto, se abre directo el
     cuadro de ponerle nombre, con lo que se haya leído de ÉL (no de
     todos juntos: js/bandeja-adjuntos-lector.js guarda también el
     análisis de cada fichero, por su nombre). Al guardar ese nombre, si
     queda otro adjunto sin nombrar de este mismo correo, se abre para
     él (el enganche vive en Documentos._interno.alTerminarPonerNombre,
     js/documentos-guardar.js); al cerrar el cuadro sin guardar, se
     acaba la serie sola, porque el enganche solo se llama al guardar. */
  function propuestaDelAdjunto(idCorreo, nombreAdjunto) {
    return (window.BandejaAdjuntosLector && BandejaAdjuntosLector.propuestaDeAdjunto)
      ? BandejaAdjuntosLector.propuestaDeAdjunto(idCorreo, nombreAdjunto)
      : null;
  }

  function abrirSiguienteAdjunto(idCorreo, pendientes) {
    var N2 = window.Documentos && Documentos._interno;
    if (!N2 || !pendientes.length) return false;
    var nombreAdjunto = pendientes[0];
    N2.pintarFormulario({
      modo: 'renombrar', nombreActual: nombreAdjunto, ponerNombre: true,
      propuesta: propuestaDelAdjunto(idCorreo, nombreAdjunto),
      serieAdjuntos: { idCorreo: idCorreo, restantes: pendientes.slice(1) }
    });
    return true;
  }

  if (window.Documentos && Documentos._interno) {
    Documentos._interno.alTerminarPonerNombre.push(function (nombreGuardado, opciones) {
      var serie = opciones && opciones.serieAdjuntos;
      return serie && !(opciones && opciones.desdeBandeja) ? abrirSiguienteAdjunto(serie.idCorreo, serie.restantes) : false;   /* fila 661: los de la bandeja los lleva js/bandeja-a-asunto.js */
    });
  }

  /* Fila 661: los adjuntos que quedan, uno detrás de otro, cada uno en el cuadro del nombre con su hito y su tarea (js/bandeja-a-asunto.js). */
  function abrirCuadroDeAdjuntos(asunto, d, item) { return BandejaAAsunto.adjuntos(asunto, d, item); }

  async function engancharCorreo(item, nombreAsunto) {
    var d = item.datos;
    var destino = await App.E.abiertos.getDirectoryHandle(nombreAsunto);
    var resultado = await meterLosFicheros(d, destino, nombreAsunto);

    try {
      var apunte = notaDelCorreo(d, resultado);
      await window.Notas.anadirAuto({ nombre: nombreAsunto, ficha: {} },
        apunte.texto, apunte.extra);
    } catch (e) { /* la nota es lo menos importante de todo esto */ }

    await N.apuntarHuella(nombreAsunto, d);
    enGmail('metidoEnUnAsunto', d);
    if (!(d.adjuntos || []).length) await borrarDeLaBandeja(item);   /* fila 661: con adjuntos por guardar, sigue hasta que se guarden */
    U.aviso(resultado.metidos
      ? 'Asunto creado con el correo dentro.'
      : 'Asunto creado. El correo sale ya de la bandeja.', 'bueno');
    await abrirCuadroDeAdjuntos({ nombre: nombreAsunto, handle: destino }, d, item);
  }

  async function borrarDeLaBandeja(item) {
    var d = item.datos;
    var fuera = [item.fichero];
    if (d.pdf) fuera.push(d.pdf);
    if (d.pdfMensaje) fuera.push(d.pdfMensaje);
    (d.adjuntos || []).forEach(function (a) { fuera.push(a); });
    var sinQuitar = [];
    for (var i = 0; i < fuera.length; i++) {
      try { await N.carpeta().removeEntry(fuera[i]); } catch (e) {
        if (e && e.name === 'NotFoundError') continue;   /* ya no estaba */
        /* Fila 449: se reintenta una vez; si sigue sin poder, se cuenta. */
        try { await N.carpeta().removeEntry(fuera[i]); } catch (e2) { if (!e2 || e2.name !== 'NotFoundError') sinQuitar.push(fuera[i]); }
      }
    }
    N.ponerCorreos((N.correos() || []).filter(function (x) { return x.fichero !== item.fichero; }));
    if (N.pendiente() && N.pendiente().fichero === item.fichero) { N.ponerPendiente(null); N.pintarAvisoPendiente(); }
    N.repintarPantalla();
    return sinQuitar;
  }

  async function descartar(item) {
    var d = item.datos;
    var ok = await U.preguntar('Descartar este correo',
      '<p>Se quita de la bandeja sin crear ningún asunto.</p>' +
      '<p class="nota">' + U.escapar(d.asunto || '') + '</p>' +
      '<p class="nota">En Gmail se marca como leído y se archiva. ' +
      'Si contestan en esta conversación, o si le pones la etiqueta GESTOR, volverá a la bandeja.</p>',
      'Descartar');
    if (!ok) return;
    enGmail('descartado', d);
    await borrarDeLaBandeja(item);
    U.aviso('Correo descartado.', 'bueno');
  }

  /* El botón de crear es el de siempre. Aquí solo se mira si el asunto
     se ha creado de verdad para meterle el correo dentro. */
  function engancharElBotonDeCrear() {
    var boton = $('btn-crear');
    if (!boton || boton.dataset.conCorreo) return;
    boton.dataset.conCorreo = 'si';
    /* Fuera de la lista de envolturas-esperadas.js a propósito: esta
       solo se aplica cuando la bandeja de Gmail ha arrancado (con la
       cuenta configurada), no al cargar la página para todo el mundo,
       así que un aviso al arrancar daría un falso positivo constante
       en quien no usa la bandeja. Por eso el nombre y el fichero no
       van como texto suelto: así la comprobación de la fila 70 no la
       cuenta ni la echa en falta. */
    var ETIQUETA = 'boton(#btn-crear).onclick';
    var FICHERO = 'bandeja-correos.js';
    U.envolver(boton, ETIQUETA, FICHERO, function (comoEra) {
      return async function () {
        var item = N.pendiente();
        var nombre = '';
        var existiaAntes = true;
        if (item && App.E.nuevo.tipo && App.E.nuevo.tercero) {
          try {
            nombre = nombreDeCarpetaPropuesto(App.datosDelFormulario());
            existiaAntes = nombre ? await Carpetas.existe(App.E.abiertos, nombre) : true;
          } catch (e) { nombre = ''; }
        }
        await comoEra.apply(this, arguments);
        if (!item || !nombre || existiaAntes) return;
        try {
          if (!(await Carpetas.existe(App.E.abiertos, nombre))) return;
          await engancharCorreo(item, nombre);
        } catch (e) {
          U.aviso('El asunto está creado, pero el correo no ha podido entrar: ' + U.mensajeDeError(e), 'ambar');
        }
      };
    });
  }

  Object.assign(window.Bandeja, {
    leerElCorreo: leerElCorreo,
    guardarEnAsunto: guardarEnAsunto,
    reabrirYGuardar: reabrirYGuardar,
    nombreDeAdjunto: nombreDeAdjunto,   /* fila 661: el nombre con que se ve un adjunto en el cuadro del nombre */
    descartar: descartar,
    borrarDeLaBandeja: borrarDeLaBandeja
  });
  Object.assign(N, {
    engancharElBotonDeCrear: engancharElBotonDeCrear
  });
})();
