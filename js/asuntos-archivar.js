/* ============================================================
   asuntos-archivar.js — llevar un asunto al ARCHIVO, o traerlo de vuelta.

   Sacado de js/documentos-sueltos.js el 17-sep-2026 (fila 32, un asunto
   real se quedó atascado): ese fichero pasaba de 400 líneas, y
   App.cerrarAsunto/App.reabrirAsunto no tienen nada que ver con los
   documentos sueltos de "Por clasificar".

   Va cargado justo después de js/documentos-sueltos.js y antes de
   js/relacionados.js y de js/hitos-archivo.js, que envuelven las dos
   funciones de aquí.

   Desde el 17-sep-2026 (fila 44, docs/BUSCADOR-ARCHIVO-INDICE.md),
   aquí mismo se da de alta o de baja el asunto en el índice guardado
   del ARCHIVO (`_GESTOR/indice-archivo.json`, `js/archivo-indice.js`),
   sin reconstruirlo entero: al archivar se añade su entrada, al
   reabrir se quita. Siempre DESPUÉS de que el traslado de la carpeta
   haya salido bien, y en un `try/catch` aparte: el índice se puede
   rehacer entero en cualquier momento con "Reconstruir el índice", así
   que un fallo aquí no debe impedir que el archivado o la reapertura,
   que sí han salido bien, se den por buenos. */

/* Construye la entrada de una sola carpeta de asunto ya archivada y la
   añade al índice. Silencioso a propósito: sin índice todavía, o si
   algo falla al leer la carpeta, no pasa nada (queda para la próxima
   reconstrucción). */
async function actualizarIndiceAlArchivar(nombre, categoria, tercero, handle, claveFicha) {
  if (!window.IndiceArchivo) return;
  try {
    /* La ficha todavía está en App.E.registro.asuntos en este punto:
       js/ficha-archivo.js (fila 64) no la baja a su carpeta hasta
       después, envolviendo App.cerrarAsunto por fuera de esto. Se
       pasa aquí para que el índice guarde ya los pocos campos que
       hacen falta para pintar la tarjeta y para buscar. */
    var ficha = (App.E.registro.asuntos && App.E.registro.asuntos[claveFicha || nombre]) || {};   /* fila 648: la ficha sigue con su clave de siempre, la carpeta puede llevar otro nombre */
    var entrada = await IndiceArchivo.entradaDe(
      handle, nombre, categoria, tercero, categoria + ' / ' + tercero, '', App.E.tipos, ficha);
    await IndiceArchivo.anadirEntrada(entrada);
  } catch (e) { /* el índice es prescindible: se puede reconstruir entero */ }
}

/* Quita del índice el asunto que se acaba de reabrir, y repinta la
   pantalla ARCHIVO si estaba cargada en memoria (sin releer nada del
   disco: "basta repintar", punto 6.3 del encargo). Si la pantalla
   ARCHIVO no se había visitado todavía en esta sesión, `App.E.listaArchivo`
   ni existe, y no hay nada que repintar. */
async function actualizarIndiceAlReabrir(nombre) {
  if (window.IndiceArchivo) {
    try { await IndiceArchivo.quitarEntrada(nombre); } catch (e) { /* ver arriba */ }
  }
  if (Array.isArray(App.E.listaArchivo)) {
    App.E.listaArchivo = App.E.listaArchivo.filter(function (a) { return a.nombre !== nombre; });
    if (typeof App.pintarArchivo === 'function') App.pintarArchivo();
  }
}

/* Fila 265: el aviso rojo de archivar/reabrir dice en qué paso y con qué
   fichero ha fallado (`js/carpetas.js` cuelga `paso` y `fichero` del error),
   y solo dice «No se ha movido nada» cuando es verdad. */
function conPunto(t) { t = String(t || ''); return /[.!?]$/.test(t) ? t : t + '.'; }

function mensajeDeFallo(verbo, e, sigueEn, dondeCopia) {
  var texto = 'No se ha podido ' + verbo + ': ';
  if (!e || !e.paso) return texto + U.mensajeDeError(e);
  texto += 'ha fallado ' + e.paso + (e.fichero ? ' «' + e.fichero + '»' : '') + '. ';
  texto += (e.name === 'NotFoundError' && e.destino)
    ? 'Windows no deja crearlo ahí; suele ser porque la ruta sale demasiado larga o porque la nube está sincronizando esa carpeta.'
    : conPunto(U.mensajeDeError(e));
  texto += (e.limpiezaFallida || e.copiaAMedias)
    ? ' Puede haber quedado una copia a medias en ' + dondeCopia + '; al repetir, se juntan.'
    : ' No se ha movido nada: la carpeta sigue en ' + sigueEn + '.';
  return texto;
}

/* ---------- archivar un asunto ----------

   El navegador no sabe mover carpetas de un lado a otro: se copia todo
   y solo si llega completo se borra el original (Carpetas.trasladar).
   Si una copia falla a mitad camino (Dropbox sincronizando, un fichero
   bloqueado), antes se quedaba una carpeta a medias en el destino, y a
   partir de ahí ningún intento siguiente podía archivar: siempre
   encontraba "ya hay una carpeta con ese nombre" y se paraba ahí. Ahora
   `Carpetas.trasladar` limpia lo que haya llegado a copiar si algo
   falla, y si de un intento de antes de este arreglo ya quedó una
   carpeta a medias, aquí se detecta y se completa con
   `Carpetas.fusionarEn` en vez de fallar otra vez. */

App.cerrarAsunto = async function (a) {
  /* Fila 290: con notas de directivos sin ver, se pregunta antes. */
  if (window.NotasDirectivos && !App.E.archivarSinPreguntar && !(await NotasDirectivos.antesDeArchivar(a))) return;
  /* Fila 524: lo que falta por firmar o registrar en todo el asunto, antes de preguntar el archivado; se avisa, no se impide.
     Con el cuadro de aviso ya contestado, el de «Archivar el asunto» no se repite (`yaPreguntado`). Archivar varios de golpe, como hoy. */
  var avisoFalta = (window.AvisosFalta && !App.E.archivarSinPreguntar) ? await AvisosFalta.alArchivar(a) : { sigue: true, hayAviso: false };
  if (!avisoFalta.sigue) return;
  /* Fila 699: un asunto «lista de tareas» con tareas sin hacer avisa de cuántas quedan y deja seguir. */
  if (window.AsuntoSinHitos && !App.E.archivarSinPreguntar) {
    var avisoTareas = await AsuntoSinHitos.avisoAlCerrar(a);
    if (!avisoTareas.sigue) return;
    avisoFalta.hayAviso = avisoFalta.hayAviso || avisoTareas.hayAviso;
  }
  var categoria = a.ficha.categoria || a.leido.categoria || '';
  var tercero = a.ficha.tercero || '';
  /* Fila 480: los hilos de correo del asunto, copiados antes de que la ficha baje a la carpeta. En Gmail se
     archivan cuando el archivado ya ha salido bien. */
  var hilosGmail = window.CorreoGmail ? CorreoGmail.hilosDeFicha(a.ficha) : [];
  var lineaGmail = hilosGmail.length ? '<p class="nota">Sus correos también se archivan en Gmail.</p>' : '';

  if (!categoria || !tercero) {
    var opciones = Nombres.CATEGORIAS.map(function (c) {
      return '<option value="' + c + '"' + (c === categoria ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    var ok = await U.preguntar('¿Dónde va esta carpeta?',
      '<p class="explica">Este asunto no lo creó la aplicación, así que hace falta saber ' +
      'en qué parte del archivo va.</p>' +
      '<label class="etiqueta">Categoría</label>' +
      '<select id="cierre-categoria" class="campo">' + opciones + '</select>' +
      '<label class="etiqueta">Carpeta del tercero</label>' +
      '<input id="cierre-tercero" class="campo" value="' + U.escapar(Nombres.terceroDeResto(a.leido.resto)) + '">' +
      '<p class="nota">Se creará dentro de la categoría si todavía no existe.</p>',
      'Continuar');
    if (!ok) return;
    categoria = $('cierre-categoria').value;
    tercero = U.limpiarNombre($('cierre-tercero').value);
    if (!tercero) { U.aviso('Hace falta el nombre de la carpeta del tercero.', 'malo'); return; }
  }

  /* Fila 247: nombre de pila largo → forma corta, salvo que la persona ya
     tenga carpeta (larga o corta): entonces va a esa. */
  try {
    var dirCategoria = await Carpetas.bajar(App.E.archivo, [categoria], false);
    tercero = window.Nombres.carpetaDeTercero(tercero, await Carpetas.subcarpetas(dirCategoria));
  } catch (e) { if (window.Nombres && Nombres.acortarNombrePila) tercero = Nombres.acortarNombrePila(tercero); }

  /* Fila 648: en el archivo, la carpeta de un asunto con número va sin el nombre de la persona (ya está en la carpeta
     de la persona). Si de un intento anterior, de antes de esta fila, ya hay allí una carpeta con el nombre entero,
     se junta con esa y se queda con su nombre: el botón de Herramientas la acorta después. */
  var nombreEnArchivo = window.ArchivoNombreCorto ? ArchivoNombreCorto.paraArchivo(a.nombre, a.ficha, tercero) : a.nombre;
  var yaExiste = false;
  try {
    var carpetaDelTercero = await Carpetas.bajar(App.E.archivo, [categoria, tercero], false);
    if (nombreEnArchivo !== a.nombre && await Carpetas.existe(carpetaDelTercero, a.nombre)) nombreEnArchivo = a.nombre;
    yaExiste = await Carpetas.existe(carpetaDelTercero, nombreEnArchivo);
  } catch (e) { yaExiste = false; }

  var avisoFusion = yaExiste
    ? '<p class="aviso aviso-ambar">En el archivo ya hay una carpeta con este mismo nombre, ' +
      'seguramente de un intento anterior que se quedó a medias. Se juntarán las dos: no se ' +
      'pierde ningún documento, y si algún papel coincide en nombre pero no en contenido, se ' +
      'guarda al lado con un (2) detrás.</p>'
    : '';

  /* Fila 265: antes de preguntar nada, se mide la ruta que tendrá cada
     documento en el archivo. Si la carpeta ya no está en Asuntos abiertos,
     no hay nada que medir y siguen los avisos de más abajo, como siempre. */
  var yaPreguntado = avisoFalta.hayAviso;
  if (window.ArchivarCabe) {
    var medida = null;
    try { medida = await ArchivarCabe.medir(App.E.abiertos, a.nombre, categoria, tercero, nombreEnArchivo); } catch (eM) { medida = null; }
    if (!ArchivarCabe.sinProblema(medida)) {
      /* Archivar varios de golpe: este se queda donde estaba y el lote avisa al acabar. */
      if (App.E.archivarSinPreguntar) { ArchivarCabe.anotarNoCabe(a.nombre); return; }
      var decision = await ArchivarCabe.cuadro(medida, avisoFusion + lineaGmail);
      if (decision.accion === 'cambiar') { await App.editarAsunto(a); return; }
      if (decision.accion !== 'acortar') return;
      if (!(await ArchivarCabe.acortar(a, medida, decision.nuevos))) return;
      var otraVez = null;
      try { otraVez = await ArchivarCabe.medir(App.E.abiertos, a.nombre, categoria, tercero, nombreEnArchivo); } catch (eM2) { otraVez = null; }
      if (!ArchivarCabe.sinProblema(otraVez)) {
        U.aviso('Todavía hay documentos que no caben en el archivo. No se ha movido nada.', 'ambar');
        return;
      }
      yaPreguntado = true;
    }
  }

  /* Fila 141: al repartir un PDF entre terceros se archivan muchos de
     golpe, ya confirmados en su propio resumen (js/repartir-crear.js). */
  var confirmar = (App.E.archivarSinPreguntar || yaPreguntado) ? true : await U.preguntar('Cerrar el asunto',
    '<p>Se llevará la carpeta a:</p>' +
    '<div class="vista-previa"><div class="vista-nombre">' +
      U.escapar(App.E.archivo.name + ' / ' + categoria + ' / ' + tercero) +
    '</div></div>' +
    (nombreEnArchivo !== a.nombre
      ? '<p>Allí se llamará: <strong class="nombre-en-archivo">' + U.escapar(nombreEnArchivo) + '</strong></p>'
      : '') +
    avisoFusion + lineaGmail +
    '<p class="nota">Se copia primero y se comprueba que ha llegado todo. ' +
    'Si algo falla, la carpeta se queda donde está.</p>', 'Cerrar el asunto');
  if (!confirmar) return;

  /* Fila 398: sin más preguntas. Si lo llamó ArchivarFondo.archivar, el asunto sale ya de
     la lista y quien pulsó recupera la pantalla; el traslado sigue por detrás. */
  if (window.ArchivarFondo) await ArchivarFondo.empieza(a, categoria, tercero);

  try {
    /* La tarjeta de la lista puede llevar un rato pintada: si un
       intento anterior llegó a completarse (o el otro ordenador la
       movió), la carpeta ya no está en Asuntos abiertos y
       `Carpetas.mover` revienta con un NotFoundError del navegador, en
       inglés (17-sep-2026, fila 45). Se mira primero. */
    if (!(await Carpetas.existe(App.E.abiertos, a.nombre))) {
      var carpetaTerceroYa = null, yaArchivada = false;
      try {
        carpetaTerceroYa = await Carpetas.bajar(App.E.archivo, [categoria, tercero], false);
        yaArchivada = await Carpetas.existe(carpetaTerceroYa, nombreEnArchivo) || await Carpetas.existe(carpetaTerceroYa, a.nombre);
        if (yaArchivada && !(await Carpetas.existe(carpetaTerceroYa, nombreEnArchivo))) nombreEnArchivo = a.nombre;
      } catch (e) { yaArchivada = false; }

      if (yaArchivada) {
        var handleYaArchivada = await carpetaTerceroYa.getDirectoryHandle(nombreEnArchivo);
        var totalFicherosYa = await Carpetas.contarFicheros(handleYaArchivada);
        var cerradoYa = a.ficha.cerradoEl || U.ahora();
        await App.anotar(a.nombre, Object.assign({
          estado: 'cerrado', categoria: categoria, tercero: tercero,
          cerradoEl: cerradoYa, ficheros: totalFicherosYa, archivandose: undefined
        }, window.FinTramite ? FinTramite.alCerrar(a.ficha, cerradoYa) : {}));   /* fila 845: el «Fin del trámite» */
        await actualizarIndiceAlArchivar(nombreEnArchivo, categoria, tercero, handleYaArchivada, a.nombre);
        App.E.recienArchivados[a.nombre] = true;
        U.aviso('Este asunto ya estaba cerrado. He puesto la lista al día.', 'bueno');
      } else {
        U.aviso('No encuentro la carpeta de este asunto ni en Asuntos abiertos ni en el archivo. ' +
          'Puede que la haya movido o renombrado el otro ordenador. Pulsa Recargar y míralo.', 'ambar');
      }
      await App.verAbiertos();
      return;
    }

    var destino;
    try { destino = await Carpetas.bajar(App.E.archivo, [categoria, tercero], true); }
    catch (eB) { throw Carpetas.marcar(eB, 'al preparar la carpeta del tercero en el archivo', '', true); }
    /* Antes de mover la carpeta, no después (fila 99): una mirada a la
       carpeta a mitad del traslado ya sabe que esto no es "otro
       ordenador". */
    App.E.recienArchivados[a.nombre] = true;
    var haciendoFusion = await Carpetas.existe(destino, nombreEnArchivo);
    var resultado = haciendoFusion
      ? await Carpetas.fusionarEn(App.E.abiertos, a.nombre, destino, nombreEnArchivo)
      : { conSufijo: [] };
    if (!haciendoFusion) {
      if (window.ArchivoNombreCorto && nombreEnArchivo !== a.nombre) await ArchivoNombreCorto.trasladarComo(App.E.abiertos, a.nombre, destino, nombreEnArchivo);
      else await Carpetas.mover(App.E.abiertos, a.nombre, destino);
    }
  } catch (e) {
    if (App.E.recienArchivados) delete App.E.recienArchivados[a.nombre];
    if (window.ArchivarFondo && ArchivarFondo.fallo(a, e, 'el archivo')) return;
    U.aviso(mensajeDeFallo('cerrar el asunto', e, 'Asuntos abiertos', 'el archivo'), 'malo');
    return;
  }

  /* Lo principal (la carpeta, en el archivo) ya está hecho. De aquí
     para abajo, si algo falla, el aviso es ámbar y dice qué (fila 100,
     docs/AVISOS-QUE-DICEN-LA-VERDAD.md): antes salía rojo «No se ha
     podido archivar» y al repetir, «ya hay una carpeta…». */
  try {
    var handleArchivado = await destino.getDirectoryHandle(nombreEnArchivo);
    var totalFicheros = await Carpetas.contarFicheros(handleArchivado);
    var cerradoAhora = U.ahora();
    await App.anotar(a.nombre, Object.assign({
      estado: 'cerrado', categoria: categoria, tercero: tercero,
      cerradoEl: cerradoAhora, cerradoPor: App.E.usuario, ficheros: totalFicheros, archivandose: undefined
    }, window.FinTramite ? FinTramite.alCerrar(a.ficha, cerradoAhora) : {}));   /* fila 845: el «Fin del trámite» */
    /* Fila 648: quien busca la carpeta con la clave de siempre (hitos, ficha, notas de los relacionados) la encuentra
       con `ArchivoNombreCorto.deArchivo`. */
    if (window.ArchivoNombreCorto) ArchivoNombreCorto.apuntar(a.nombre, nombreEnArchivo);
    if (window.CorreoGmail && hilosGmail.length) CorreoGmail.asuntoArchivado(hilosGmail);   /* fila 480 */
    if (window.BandejaAula) BandejaAula.alArchivar(a.nombre).catch(function () {});   /* fila 1037: el correo repartido se archiva al cerrar el último de sus asuntos */
    /* Fila 229: la línea del registro, antes de que la ficha baje a la carpeta. */
    if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Asunto cerrado');
    if (window.Encargos) await Encargos.alCambiarElAsunto(a.nombre, 'archivar');   /* fila 289: sus encargos pasan a «Terminado» */
    /* Fila 648: lo que se guardó con el nombre abierto (encargos, actividades) pasa a llamarse como la carpeta del archivo. */
    if (window.ArchivoNombreCorto) await ArchivoNombreCorto.moverLoDeFuera(a.nombre, nombreEnArchivo);
  } catch (e) {
    U.accesorio('La carpeta ya está en el archivo, pero no he podido apuntar el cierre en su ficha. ' +
      'Pulsa Recargar', e);
    try { await App.verAbiertos(); } catch (e2) { /* solo pintar */ }
    return;
  }
  /* Fila 137: el índice del expediente, ya en la carpeta archivada. Si
     falla, ámbar: el asunto queda archivado igual. */
  if (window.IndiceExpediente) {
    try {
      await IndiceExpediente.crear({ nombre: nombreEnArchivo, handle: handleArchivado, leido: a.leido,
        ficha: Object.assign({}, a.ficha, { tercero: tercero, categoria: categoria }) }, { archivadoEl: U.hoyIso() });
    } catch (e) {
      U.accesorio('Asunto cerrado, pero no he podido hacer su índice del expediente', e);
    }
  }
  try {
    await actualizarIndiceAlArchivar(nombreEnArchivo, categoria, tercero, handleArchivado, a.nombre);
    /* Para que App.reengancharFicha (js/ficha-asunto.js), llamado dentro
       de App.verAbiertos() justo abajo, sepa que este ordenador acaba de
       archivarlo y no dé el aviso de "otro ordenador" (fila 90). */
    App.E.recienArchivados[a.nombre] = true;
    var mensaje = 'Asunto cerrado.';
    if (haciendoFusion) {
      mensaje = 'Asunto cerrado. Se ha completado un cierre anterior que se había quedado a medias.';
      if (resultado.conSufijo.length) {
        mensaje += ' Hay ' + resultado.conSufijo.length + ' documento(s) guardados con un (2) ' +
          'detrás porque había otro con el mismo nombre y distinto contenido.';
      }
    }
    U.aviso(mensaje, 'bueno');
    await App.verAbiertos();
  } catch (e) {
    U.accesorio('Asunto cerrado, pero no he podido poner la lista al día. Pulsa Recargar', e);
  }
};

/* ---------- reabrir ----------

   El mismo atasco, al revés: si Asuntos abiertos ya tiene una carpeta
   con ese nombre (de una reapertura anterior que se quedó a medias),
   se fusiona en vez de fallar. */

App.reabrirAsunto = async function (a) {
  var yaExiste = await Carpetas.existe(App.E.abiertos, a.nombre);
  var avisoFusion = yaExiste
    ? '<p class="aviso aviso-ambar">En Asuntos abiertos ya hay una carpeta con este mismo ' +
      'nombre, seguramente de un intento anterior que se quedó a medias. Se juntarán las dos: ' +
      'no se pierde ningún documento, y si algún papel coincide en nombre pero no en contenido, ' +
      'se guarda al lado con un (2) detrás.</p>'
    : '';

  var confirmar = await U.preguntar('Reabrir el asunto',
    '<p>La carpeta volverá a <strong>' + U.escapar(App.E.abiertos.name) + '</strong>.</p>' + avisoFusion,
    'Reabrir');
  if (!confirmar) return;
  try {
    /* `a.padre` es un manejador guardado de cuando se pintó la
       pantalla ARCHIVO (o el correo, o Por clasificar), y puede estar
       viejo: si el asunto se movió por el camino, `Carpetas.mover`
       revienta con un NotFoundError del navegador, en inglés
       (17-sep-2026, fila 45). Se comprueba y, si no sirve, se
       recalcula con los datos de la ficha antes de tocar nada. */
    var ficha = a.ficha || {};
    var padreUsar = a.padre;
    if (!padreUsar || !(await Carpetas.existe(padreUsar, a.nombre))) {
      var recalculado = null;
      if (ficha.categoria && ficha.tercero) {
        try { recalculado = await Carpetas.bajar(App.E.archivo, [ficha.categoria, ficha.tercero], false); }
        catch (e) { recalculado = null; }
      }
      if (recalculado && (await Carpetas.existe(recalculado, a.nombre))) {
        padreUsar = recalculado;
      } else if (await Carpetas.existe(App.E.abiertos, a.nombre)) {
        /* Ya estaba reabierto: una reapertura anterior llegó a
           completarse y la tarjeta se había quedado con datos viejos. */
        await App.anotar(a.nombre, {
          estado: 'abierto', reabiertoEl: ficha.reabiertoEl || U.ahora(),
          reabiertoPor: ficha.reabiertoPor || App.E.usuario
        });
        U.aviso('Este asunto ya estaba reabierto. He puesto la lista al día.', 'bueno');
        await App.verAbiertos();
        await actualizarIndiceAlReabrir(a.nombre);
        return;
      } else {
        U.aviso('No encuentro la carpeta de este asunto ni en Asuntos abiertos ni en el archivo. ' +
          'Puede que la haya movido o renombrado el otro ordenador. Pulsa Recargar y míralo.', 'ambar');
        await App.verAbiertos();
        return;
      }
    }

    var haciendoFusion = await Carpetas.existe(App.E.abiertos, a.nombre);
    var resultado = haciendoFusion
      ? await Carpetas.fusionarEn(padreUsar, a.nombre, App.E.abiertos, a.nombre)
      : { conSufijo: [] };
    if (!haciendoFusion) await Carpetas.mover(padreUsar, a.nombre, App.E.abiertos);
    await App.anotar(a.nombre, { estado: 'abierto', reabiertoEl: U.ahora(), reabiertoPor: App.E.usuario });
    if (window.CorreoGmail) CorreoGmail.asuntoReabierto(CorreoGmail.hilosDeFicha(ficha));   /* fila 480: sus correos vuelven a recibidos */
    if (window.BandejaAula) BandejaAula.alReabrir(a.nombre).catch(function () {});   /* fila 1037 */
    if (window.Encargos) await Encargos.alCambiarElAsunto(a.nombre, 'reabrir', ficha);   /* fila 289: sus encargos vuelven a «En marcha» */
    var mensaje = 'Asunto reabierto.';
    if (haciendoFusion) {
      mensaje = 'Asunto reabierto. Se ha completado una reapertura anterior que se había quedado a medias.';
      if (resultado.conSufijo.length) {
        mensaje += ' Hay ' + resultado.conSufijo.length + ' documento(s) guardados con un (2) ' +
          'detrás porque había otro con el mismo nombre y distinto contenido.';
      }
    }
    U.aviso(mensaje, 'bueno');
    await App.verAbiertos();
    await actualizarIndiceAlReabrir(a.nombre);
  } catch (e) {
    U.aviso(mensajeDeFallo('reabrir', e, 'el archivo', 'Asuntos abiertos'), 'malo');
  }
};
