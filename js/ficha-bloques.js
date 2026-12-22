/* ============================================================
   ficha-bloques.js — los bloques de dentro de la ficha (datos, "El encargo", el tipo que falta, guía, notas, contacto, documentos, otros asuntos del tercero).

   Sacado tal cual de js/ficha-asunto.js en la fila 133
   (docs/PARTIR-FICHEROS-GRANDES.md), sin cambiar nada de lo que hace.
   El estado de la ficha (el asunto que se ve, su modo, la huella…) y lo
   de los demás ficheros de la ficha se piden a `window.FichaNucleo` (N).
   Se carga justo detrás de js/ficha-asunto.js.
   ============================================================ */
(function () {
  var N = window.FichaNucleo;
  if (!N) return;

  function $(id) { return document.getElementById(id); }

  /* Los relacionados se pintan y se guardan enteramente en
     js/relacionados.js: aquí solo se le da el hueco. Si por lo que
     sea ese fichero no ha cargado, el hueco se queda con "Leyendo…"
     y no rompe el resto de la ficha. */
  function pintarRelacionados(a, abierto) {
    var caja = $('ficha-relacionados');
    if (!caja || !window.Relacionados) return;
    return window.Relacionados.pintarEnFicha(caja, a, abierto, function () {
      pintarRelacionados(a, abierto);
      App.repintarAccionesFicha(a.nombre);
    });
  }

  /* Fila 1056: un documento recién guardado ha añadido a alguien: el bloque de las personas se pone al día sin plegarlo ni
     abrirlo. Solo si la ficha a la vista sigue siendo la de ese asunto, y con la ficha ya leída de nuevo. */
  async function ponerAlDiaRelacionados(clave) {
    var a = App.asuntoDeLaFicha && App.asuntoDeLaFicha();
    var caja = $('ficha-relacionados');
    if (!a || a.nombre !== clave || !caja) return;
    if (window.GrupoEnviar && GrupoEnviar.enMarcha(a)) return;   /* como PersonasDelGrupo.repintar */
    a.ficha = (App.E.registro.asuntos || {})[clave] || a.ficha;
    var listo;
    U.conservandoLoEscrito(caja, function () { listo = pintarRelacionados(a, N.modoActual === 'abierto'); });
    await listo;
    App.repintarAccionesFicha(a.nombre);
  }

  /* Los campos configurados en Ajustes para el tipo de este asunto,
     con el valor que se guardó al crearlo o al editarlo, uno por
     línea. Solo los que traen valor: un campo vacío no se enseña. Se
     enseñan en el orden de Ajustes; si alguno se guardó con una clave
     que ya no está en la configuración de hoy (se quitó del tipo, o
     se borró el campo propio), se enseña igual al final, con su clave
     como título, para no perder el dato. */
  function filasDeCampos(a) {
    var guardados = (a.ficha && a.ficha.campos) || {};
    var tipo = N.tipoDe(a);
    var config = (App.E.campos && App.E.campos.porTipo && App.E.campos.porTipo[tipo]) || [];
    var vistos = {};
    var salida = [];
    /* Fila 245: los del tipo y, detrás, los «solo aquí» de este asunto
       (salen aunque no tengan valor, para poder quitarlos o pasarlos al tipo). */
    Campos.camposDeAsunto(config, a.ficha).forEach(function (cfg) {
      var clave = Campos.claveDeCampo(cfg);
      vistos[clave] = true;
      var g = guardados[clave];
      /* Fila 244: el valor, ya con su clase (importe, número, fecha); si no encaja, en ámbar con el texto original. */
      var clase = Campos.claseDeCampo(cfg, App.E.campos);
      var visto = (g && g.valor) ? Campos.mostrarValor(clase, g.valor) : '';
      var ambar = !!(g && g.valor && window.CamposClases && CamposClases.noEncaja(clase, g.valor));
      var ayuda = ambar ? CamposClases.ayudaDeAmbar(clase) : '';   /* fila 1032: una cuenta mal guardada sale en ámbar como cualquier dato */
      /* Fila 859: un valor de una lista que ya no es una de sus opciones (al cambiar la clase de un campo) sale igual en ámbar. */
      var deLista = (clase === 'lista' && cfg.origen === 'propio' && g && g.valor && window.CamposCambiarPlan) ? Campos.propioDe(cfg.id, App.E.campos) : null;
      if (deLista && CamposCambiarPlan.noEncaja('lista', g.valor, deLista.valores)) { ambar = true; ayuda = 'No es una de las opciones: corrígelo'; }
      /* Fila 840: un dato vacío que se escribe en el asunto sale en amarillo con su casilla; uno que usan las plantillas del tipo ya no se marca «solo aquí». */
      var AD = window.AsuntoDatosFilas;
      var rell = AD && !visto ? AD.paraRellenar(cfg, clase) : null;
      if (cfg.soloAqui) {
        var delTipoPorPlantilla = !!(AD && AD.esDePlantilla(a, Campos.nombreDeCampo(cfg, App.E.campos)));
        salida.push({ titulo: Campos.nombreDeCampo(cfg, App.E.campos), valor: visto, soloAqui: !delTipoPorPlantilla, clave: clave, ambar: ambar, ayuda: ayuda, hito: cfg.hito,
          nombre: Campos.nombreDeCampo(cfg, App.E.campos), falta: !!rell, clase: rell && rell.clase, valores: rell && rell.valores,
          personaCambiar: clase === 'personaAsunto' && !!visto,   /* fila 747: la persona elegida lleva «Cambiar» */
          cambiarDato: window.CambiarDato && visto ? CambiarDato.marcaDeFila(cfg, clase, g.valor) : null });   /* fila 837 */
      } else if (g && g.valor) {
        /* Fila 738: un dato de lista con valor sale con su «Cambiar». */
        var conValor = window.FichaCamposListaVacia ? FichaCamposListaVacia.fila(cfg, a, g.valor) : null;
        if (conValor && ambar) { conValor.ambar = true; conValor.ayuda = ayuda; }   /* fila 859 */
        salida.push(conValor || { titulo: Campos.nombreDeCampo(cfg, App.E.campos), valor: visto, ambar: ambar, ayuda: ayuda, hito: cfg.hito,
          cambiarDato: window.CambiarDato ? CambiarDato.marcaDeFila(cfg, clase, g.valor) : null });   /* fila 837 */
      }
      else if (window.FichaCamposListaVacia && FichaCamposListaVacia.fila(cfg, a)) {   /* fila 592: un dato de lista vacío sale con su desplegable */
        salida.push(FichaCamposListaVacia.fila(cfg, a));
      } else if (rell) {   /* fila 840: el vacío que se escribe aquí mismo */
        salida.push({ titulo: Campos.nombreDeCampo(cfg, App.E.campos), nombre: Campos.nombreDeCampo(cfg, App.E.campos), falta: true, clase: rell.clase, valores: rell.valores, clave: clave });
      }
      /* Fila 773: debajo de la persona elegida, «En calidad de» con su «Cambiar». */
      if (clase === 'personaAsunto' && g && g.valor && window.PersonaCalidad) salida.push(PersonaCalidad.fila(a, Campos.nombreDeCampo(cfg, App.E.campos), g, cfg.hito));
    });
    /* Fila 840: los datos de las plantillas del tipo que el asunto aún no tiene salen solos, con su valor o vacíos para escribirlos. */
    if (window.AsuntoDatosFilas) salida = salida.concat(AsuntoDatosFilas.filasDePlantillas(a, salida.map(function (f) { return f.titulo; })));
    if (window.PersonaCalidad) salida = PersonaCalidad.sinDato(salida);
    Object.keys(guardados).forEach(function (clave) {
      if (vistos[clave]) return;
      var g = guardados[clave];
      if (g && g.valor) salida.push({ titulo: clave, valor: g.valor });
    });
    return salida;
  }

  /* "Campos del asunto", antes "Datos del trámite" (18-sep-2026, fila 51, docs/FICHA-DISPOSICION.md,
     5): ya no repite nada que se vea en otro sitio de la pantalla
     (cabecera, marcas, "Datos y contacto", la línea gris de arriba).
     Solo quedan los campos propios del tipo, la vía, "Lo pide" y en
     qué carpeta del ARCHIVO está. Sin ninguna fila, devuelve null: el
     bloque entero no se pinta, ni el título ni la tarjeta. */
  /* Fila 255: los campos de un hito van después de los del asunto, cada grupo con el
     título de su hito (en el orden de los hitos). Un campo con valor cuyo hito ya no
     existe se queda con los del asunto; sin valor, no sale. */
  function conRotulosDeHito(a, filas) {
    if (!window.CamposDeHito || !filas.some(function (f) { return f.hito; })) return filas;
    var hitos = CamposDeHito.hitosDelAsunto(a.nombre);
    if (!hitos) {
      /* Los hitos todavía no se han leído: se leen y la ficha se repinta una vez. */
      if (window.Hitos && !N.__hitosPedidos) {
        N.__hitosPedidos = true;
        Hitos.leer().then(function () { N.__hitosPedidos = false; if (N.pintar) N.pintar(); }, function () { N.__hitosPedidos = false; });
      }
      return filas.map(function (f) { return Object.assign({}, f, { hito: undefined }); });
    }
    var reparto = CamposDeHito.repartir(filas, hitos, function (f) { return !!f.valor; });
    var salida = reparto.sinHito.slice();
    reparto.porHito.forEach(function (g) {
      var conValor = g.campos.filter(function (f) { return f.valor; });   /* sin valor se rellena en su hito */
      if (!conValor.length) return;
      salida.push({ rotulo: g.hito.titulo });
      conValor.forEach(function (f) { salida.push(f); });
    });
    return salida;
  }

  function datosDelAsunto(a) {
    var f = a.ficha || {};
    /* Fila 637: «Quién lo pide» y «Por qué vía» salen aquí, con los demás campos, si están rellenos o si el tipo los pide al
       crear; en un asunto abierto, con «Cambiar» (la ventana de siempre). «El encargo» ya no es un botón de la cabecera. */
    var pide = (window.Campos && Campos.datosAlCrearDe) ? (Campos.datosAlCrearDe(App.E.campos, N.tipoDe(a)) || []) : [];
    var anadidos = ((App.E.campos && App.E.campos.datosAnadidos) || {})[N.tipoDe(a)] || [];   /* fila 840: añadidos a mano en el tipo, aunque no se pidan al crear */
    var puedeCambiar = N.modoActual === 'abierto' && !!window.LoPide;
    var buenas = conRotulosDeHito(a, filasDeCampos(a)).concat([
      { titulo: 'Quién lo pide', valor: window.LoPide ? LoPide.texto(f) : '', encargo: puedeCambiar, pide: pide.indexOf('lopide') !== -1 || anadidos.indexOf('lopide') !== -1 },
      { titulo: 'Por qué vía', valor: App.textoVia(f), encargo: puedeCambiar, pide: pide.indexOf('via') !== -1 || anadidos.indexOf('via') !== -1 },
      { titulo: 'Departamento', valor: (f.departamento && f.departamento.nombre) || '' },   /* fila 167 */
      { titulo: 'Cerrado', valor: a.ruta || '' }
    ]).filter(function (x) { return x && (x.valor || x.soloAqui || x.rotulo || x.elegir || x.pide || x.falta); });
    /* "Impresos" (20-sep-2026, fila 82, docs/FORMULARIOS-OFICIALES.md):
       se rellena aparte, después de pintar (js/formularios.js, que
       envuelve App.abrirFicha), porque hace falta leer los hitos del
       asunto, que es async. Nace oculta: si no hay ninguno, se queda
       así, sin que nada la muestre. */
    /* Fila 245: en un asunto abierto el bloque sale siempre, aunque sea
       solo con el botón «+ Añadir campo». */
    /* Fila 254: el botón «+ Añadir campo» vive en el título de la tarjeta
       (js/ficha-tarjetas.js); aquí solo se decide que la tarjeta salga. */
    if (!buenas.length && !(N.modoActual === 'abierto' && window.CampoDesdeElAsunto)) return null;
    var extraFormularios = window.Formularios
      ? '<div class="ficha-dato oculto" id="ficha-formularios-fila">' +
        '<span>Impresos</span><span id="ficha-formularios-valor"></span></div>' : '';
    return N.filasHtml(buenas, extraFormularios);
  }

  /* ---------- "Lo pide": quién ha pedido esta gestión ----------

     17-sep-2026, fila 28, docs/LO-PIDE.md. Los controles y la lógica
     de verdad viven en js/lo-pide.js; aquí solo se abre el cuadro, se
     busca la persona del tercero (misma búsqueda que pintarContacto,
     un poco más abajo) para ofrecer sus tutores, y se guarda con
     App.anotar. */

  async function personaDelTerceroLoPide(a) {
    var categoria = (a.ficha && a.ficha.categoria) || (a.leido && a.leido.categoria) || '';
    var quien = nombreDelTercero(a);
    if (window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a)) return AsuntoDeGrupo.personaDelGrupo(a);   /* fila 293: sin «el propio interesado» */
    if (!categoria || !quien || !App.E.datos) return null;
    try {
      var fuente = await Datos.cargar(App.E.datos, categoria);
      var lista = Datos.buscar(fuente.lista, quien, 1);
      if (!lista.length) lista = Datos.buscar(fuente.lista, quien.replace(/[\s\d]+$/, ''), 1);
      return lista.length ? lista[0] : null;
    } catch (e) { return null; }
  }

  /* "El encargo" (18-sep-2026, fila 52, docs/CABECERA-DEL-ASUNTO.md, 7):
     el mismo cuadro de "Lo pide" de siempre, con la vía de comunicación
     (antes su propio botón, `App.editarVia`) metida dentro como un
     campo más. Se guardan los dos con el mismo `App.anotar`, en una
     sola pasada, pero sin depender el uno del otro: la vía se guarda
     aunque no se haya elegido "quién lo pide", y viceversa. Ninguno de
     los dos cambia de sitio en `asuntos.json` (`loPide` y
     `via`/`viaDato` siguen siendo las mismas claves de siempre). */
  /* El cuadro se abre al momento y la persona se carga después (fila
     100: antes esperaba a Datos.cargar con el botón ya en
     «Guardando…»). `control`, el botón que lo abrió, solo se apaga
     mientras se guarda. */
  async function abrirLoPide(a, control) {
    var tieneDato = !!(a.ficha.loPide && a.ficha.loPide.nombre);
    var tieneCorreo = tieneDato && window.LoPide && !!LoPide.correoDe(a.ficha);
    var pieQuitar = tieneDato
      ? '<button type="button" class="boton" id="lopide-quitar" style="margin-top:10px">Quitar el dato</button>'
      : '';
    /* «Enviar estado» (fila 195, docs/AVISOS-A-QUIEN-LO-PIDE.md, punto
       3): junto a "El encargo", sin tocar la barra de acciones (que
       se queda en sus cinco elementos de siempre). */
    var pieEnviarEstado = (tieneCorreo && window.AvisosLoPide)
      ? '<button type="button" class="boton" id="lopide-enviar-estado" style="margin-top:10px">Enviar estado</button>'
      : '';
    var promesa = U.preguntar('El encargo',
      '<p class="explica">Quién ha pedido esta gestión, por qué vía y en qué fecha.</p>' +
      '<div id="lopide-caja-ficha"><p class="nota">Cargando…</p></div>' + pieQuitar + pieEnviarEstado, 'Guardar');
    var caja = $('lopide-caja-ficha');
    var aceptar = $('cuadro-aceptar');
    aceptar.disabled = true;
    var persona = await personaDelTerceroLoPide(a);
    aceptar.disabled = false;
    if (!caja.isConnected) return;   /* se cerró mientras cargaba */
    caja.innerHTML = '';
    var controles = LoPide.controles(caja, persona, a.ficha.loPide || null,
      { via: a.ficha.via || '', viaDato: a.ficha.viaDato || '' });

    var quitado = false;
    var btnQuitar = $('lopide-quitar');
    if (btnQuitar) {
      btnQuitar.onclick = function () { quitado = true; $('cuadro-cancelar').click(); };
    }
    var btnEnviarEstado = $('lopide-enviar-estado');
    if (btnEnviarEstado) {
      btnEnviarEstado.onclick = function () { AvisosLoPide.enviarEstado(a); };
    }

    var ok = await promesa;
    try {
      if (quitado) {
        /* `loPide: null`, no `undefined`: App.anotar hace Object.assign, y
           undefined no borra nada (docs/LO-PIDE.md, 1). La vía no se
           toca: "Quitar el dato" es solo de "Lo pide". */
        await U.mientrasGuarda(control || null, function () { return App.anotar(a.nombre, { loPide: null }); });
        return;
      }
      if (!ok) return;
      var via = controles.leerVia();
      await U.mientrasGuarda(control || null, function () {
        return App.anotar(a.nombre, {
          loPide: controles.leer(),
          via: via.via, viaDato: via.dato, viaEl: U.ahora(), viaPor: App.E.usuario
        });
      });
      if (window.HitosPanel) HitosPanel.programarRepintado();   /* fila 924: una tarea con «Solo si Por qué vía» sale o no según la vía */
    } catch (e) {
      U.fallo('No he podido guardar el encargo', e);
    }
  }

  /* ---------- el tipo que no está en la lista ----------

     Los asuntos de antes traen tipos que nadie ha dado de alta. Desde
     aquí se añaden a la lista del centro sin ir a Ajustes. */

  function pintarAvisoDeTipo(a, tipo) {
    var caja = $('ficha-aviso-tipo');
    if (!caja) return;
    caja.innerHTML = '';
    if (!tipo || (a.leido && a.leido.reconocido)) return;

    caja.className = 'aviso aviso-ambar';
    caja.innerHTML = '<strong>El tipo ' + U.escapar(tipo) + ' no está en la lista del centro.</strong>' +
      '<p>Mientras no esté, este asunto no tiene guía, ni plazo de tipo, ni sale ' +
      'al elegir tipo en un asunto nuevo.</p>';

    var fila = document.createElement('div');
    fila.className = 'alta-tipo';

    var cat = document.createElement('select');
    cat.className = 'campo';
    cat.style.maxWidth = '180px';
    cat.innerHTML = Nombres.CATEGORIAS.map(function (c) {
      var elegida = (a.ficha && a.ficha.categoria) === c;
      return '<option value="' + c + '"' + (elegida ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    fila.appendChild(cat);

    fila.appendChild(N.boton('Añadir ' + tipo + ' a la lista', '', async function () {
      await anadirTipo(tipo, cat.value);
    }));

    caja.appendChild(fila);
  }

  async function anadirTipo(tipo, categoria) {
    var nombre = U.limpiarNombre(tipo).toUpperCase();
    if (!nombre) return;
    /* Fila 279: el cuadro común de tipos parecidos (con «Verlo»); un nombre igual no se añade. */
    var parecidos = await TiposParecidos.confirmarNombre(nombre, {
      boton: 'Verlo', seguir: 'Crear de todas formas', alPulsar: function (t) { App.verTipoPorNombre(t.tipo); }
    });
    if (!parecidos) return;
    try {
      await App.crearTipo({ nombre: nombre, categoria: categoria, parecidos: parecidos });
      /* App.verAbiertos ya reengancha sola la ficha (más arriba en
         este fichero): no hace falta repetir aquí el apaño de volver
         a coger el asunto de la lista fresca. */
      await App.verAbiertos();
      U.aviso('Tipo ' + nombre + ' añadido a la lista.', 'bueno');
    } catch (e) {
      U.aviso('No he podido añadirlo: ' + U.mensajeDeError(e), 'malo');
    }
  }

  /* ---------- el enlace de escribir o cambiar la guía ----------

     Los hitos SON la guía (docs/HITOS-SON-LA-GUIA.md):
     ya no se leen aquí como texto con casillas, eso lo pinta
     js/hitos-panel.js dentro de este mismo #ficha-guia. Esta función
     deja solo el <p class="nota" id="ficha-guia-nota"> del final, con
     el botón de escribir o cambiar la guía del tipo; es tramitando un
     asunto cuando uno se da cuenta de qué hitos faltan, y hasta el
     10-sep-2026 había que salir a Ajustes para apuntarlos.

     hitos-panel.js localiza esta nota por su id y la conserva al
     repintar el resto de #ficha-guia. */
  function pintarGuia(a, tipo, abierto) {
    var caja = $('ficha-guia');
    if (!caja) return;
    /* Solo se toca la nota, nunca el resto de #ficha-guia: eso es de
       js/hitos-panel.js, y puede que ya haya pintado ahí la lista de
       hitos (por ejemplo, al volver a llamar desde el propio botón de
       más abajo, después de escribir la guía). */
    var anterior = $('ficha-guia-nota');
    if (anterior && anterior.parentNode === caja) anterior.remove();
    if (!abierto || !tipo || !window.GuiasDelCentro) return;

    var pasos = window.GuiasDelCentro.pasosDe(tipo);
    var fila = document.createElement('p');
    fila.className = 'nota';
    fila.id = 'ficha-guia-nota';

    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton';
    b.textContent = pasos.length ? 'Cambiar la guía' : ('Escribir la guía de ' + tipo);
    b.onclick = async function () {
      b.disabled = true;
      var hecho = await window.GuiasDelCentro.escribir(tipo);
      b.disabled = false;
      if (hecho) {
        pintarGuia(a, tipo, abierto);
        if (window.HitosPanel) window.HitosPanel.programarRepintado();
      }
    };
    fila.appendChild(b);

    var aviso = document.createElement('span');
    aviso.className = 'suave';
    aviso.style.marginLeft = '8px';
    aviso.textContent = 'Vale para todos los asuntos de ' + tipo + ', no solo para este.';
    fila.appendChild(aviso);

    caja.appendChild(fila);
  }

  /* ---------- las notas, escritas aquí mismo ----------

     La caja de escribir directa (guardado automático, sin botón) y su
     lista viven en js/notas.js (`Notas.pintarEnFicha`, fila 37,
     17-sep-2026): aquí solo se le da el hueco, como con los documentos
     o los relacionados. Se llama también por su cuenta (al asociar un
     sello, al borrar un documento con nota). */
  function pintarNotas(a, abierto) {
    if (!window.Notas) return;
    /* `apuntarHuella` como cuarto argumento: el guardado automático de
       la nota cambia `a.ficha` por dentro (fila 37), y sin volver a
       apuntar la huella aquí mismo el próximo repintado en segundo
       plano se creería que algo ha cambiado de verdad y rehace la
       ficha entera sin hacer falta. */
    return window.Notas.pintarEnFicha($('ficha-notas'), a, abierto, N.apuntarHuella);
  }

  /* ---------- "Datos y contacto" del tercero ----------

     La línea resumen y la ventana "Ver todo" viven en
     js/ficha-tercero.js (fila 37, 17-sep-2026,
     docs/FICHA-DEL-ASUNTO-NUEVA.md): busca al tercero en el mismo
     fichero de datos que usa la pantalla de Personas, y se habla con
     esta ficha solo por `FichaTercero.pintarLinea(caja, a)`, igual que
     `FichaDocumentos.pintar`, para no engordar más este fichero. */
  function pintarContacto(a) {
    if (!window.FichaTercero) return;
    return window.FichaTercero.pintarLinea($('ficha-contacto-caja'), a);
  }

  /* ---------- los otros asuntos del mismo tercero ----------

     Para ver de un vistazo si esto ya se gestionó. Los del mismo tipo
     van marcados, que son los que de verdad pueden estar repetidos.
     La búsqueda la hace duplicados.js. */

  function nombreDelTercero(a) {
    var f = a.ficha || {};
    if (f.tercero) return f.tercero;
    if (a.leido && a.leido.resto) return Nombres.terceroDeResto(a.leido.resto);
    return '';
  }

  /* El bloque en sí, el salto a otro asunto del mismo tercero y la
     vuelta al de partida viven en js/otros-del-tercero.js (17-sep-2026,
     fila 40, docs/SALTAR-A-OTRO-ASUNTO.md), para no engordar más este
     fichero. Aquí solo se cuelga el hueco, con la categoría, el
     tercero y el tipo ya calculados; si el módulo no ha cargado, el
     hueco se queda como está y la ficha no se rompe. */
  function pintarOtrosDelTercero(a) {
    var caja = $('ficha-otros');
    if (!caja || !window.OtrosDelTercero) return;
    var categoria = (a.ficha && a.ficha.categoria) || (a.leido && a.leido.categoria) || '';
    OtrosDelTercero.pintarEnFicha(caja, a, N.modoActual,
      { categoria: categoria, tercero: nombreDelTercero(a), tipo: N.tipoDe(a) });
  }

  /* ---------- los documentos que hay en la carpeta ----------

     Van en dos grupos: los papeles del expediente y lo que ha llegado
     por correo. Mezclados, la solicitud se pierde entre hilos y
     adjuntos, que son los que más se acumulan. Vive en
     js/ficha-documentos.js (17-sep-2026, fila 26: se separa de aquí al
     quitarle trabajo la fila "los hitos son la guía"); aquí solo el
     puente, y el repintado de notas que puede hacer falta tras un
     borrado (un documento con nota de registro, por ejemplo). */

  async function repintarNotasTrasDocumento(a) {
    if (!window.Notas) return;
    a.ficha.notas = await window.Notas.frescas(a);
    pintarNotas(a, N.modoActual === 'abierto');
  }

  function pintarDocumentos(a) {
    if (!window.FichaDocumentos) return;
    FichaDocumentos.pintar(a, function () { return repintarNotasTrasDocumento(a); });
  }

  Object.assign(N, {
    abrirLoPide: abrirLoPide,
    datosDelAsunto: datosDelAsunto,
    pintarAvisoDeTipo: pintarAvisoDeTipo,
    pintarContacto: pintarContacto,
    pintarDocumentos: pintarDocumentos,
    pintarGuia: pintarGuia,
    pintarNotas: pintarNotas,
    pintarOtrosDelTercero: pintarOtrosDelTercero,
    pintarRelacionados: pintarRelacionados,
    ponerAlDiaRelacionados: ponerAlDiaRelacionados
  });
})();
