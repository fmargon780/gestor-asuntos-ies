/* ============================================================
   documentos-sueltos-lector.js — la propuesta de tipo, fecha,
   registro y tercero de cada documento suelto en "Por clasificar"
   (17-sep-2026, fila 41, docs/LEER-DOCUMENTOS-POR-CLASIFICAR.md).

   Envuelve App.tarjetaSuelto, igual que hace js/papelera.js con el
   botón Borrar: no toca su HTML por dentro, le añade una línea debajo
   del nombre del fichero y, cuando hay tipo y tercero claros, un botón
   "Aceptar" que crea el asunto de un clic (App.crearAsuntoConPropuesta,
   en js/asuntos-nuevo.js).

   Solo se lee al abrir "Por clasificar" (App.tarjetaSuelto solo se
   llama con esa pantalla a la vista: desde App.pintarSueltos y desde
   App.accionesDeSuelto, del panel del visor), nunca al arrancar. Los
   ficheros se leen de uno en uno, con una cola: nunca en paralelo, y
   nunca se bloquea la pantalla. Lo leído se guarda en memoria con el
   nombre del fichero como clave, mientras dure la pantalla: volver a
   la lista no vuelve a leer nada.

   17-sep-2026, fila 42 (docs/TERCEROS-NUEVOS-DESDE-EL-DOCUMENTO.md):
   cuando el análisis trae `terceroDesconocido` (un documento de
   identidad que no cuadra con nadie, con un nombre o una razón social al
   lado), debajo de la línea de la propuesta sale un botón "Dar de alta:
   ... — ...", que abre App.cuadroDeTercero (el alta que ya existe) con
   los datos ya escritos. La aplicación nunca da de alta sola: solo al
   guardar el cuadro se escribe el CSV. Guardado, la propuesta se
   actualiza sola con el tercero ya encontrado, sin volver a leer el PDF.

   21-sep-2026, fila 88 (docs/POR-CLASIFICAR-ASUNTO-EXISTENTE.md): con
   tercero reconocido, se pregunta también a
   js/documentos-sueltos-sugerencias.js (window.SugerenciasAsuntoExistente)
   si ese tercero ya tiene asuntos; si los tiene, salen debajo de la
   línea, cada uno con su botón "Guardar aquí", y "Aceptar" pasa a
   llamarse "Crear asunto nuevo" y a discreto.
   ============================================================ */
(function () {
  if (typeof App.tarjetaSuelto !== 'function') return;
  if (typeof LectorDocumentos === 'undefined' || typeof RegistroLector === 'undefined') return;

  /* nombre del fichero -> lo que ha devuelto analizar(), o null si no
     había nada que proponer (o el fichero no se ha podido leer). */
  var resultados = {};
  /* Fila 760: nombre del fichero -> el asunto cuyo número lleva el texto del PDF. */
  var porNumero = {};
  /* Fila 826: nombre del fichero -> el asunto que tiene un documento con el registro de salida de su sello (la comunicación de la Ventanilla). */
  var porRegistro = {};
  var enCola = {};
  var cola = [];
  var procesando = false;
  var contextoPromesa = null;

  /* El contexto de analizar() (los tipos y las tres listas de
     terceros) se monta una sola vez por pantalla: App.E.tipos ya está
     en memoria, y Datos.cargar tiene su propia caché (js/datos.js), así
     que volver a pedirlo no vuelve a tocar el disco. Cómo se montan
     esas listas vive en js/contexto-documentos.js (18-sep-2026, fila
     49): lo usa también js/bandeja-adjuntos-lector.js, para no
     escribirlo dos veces. */
  function contexto() {
    if (!contextoPromesa) contextoPromesa = ContextoDocumentos.delCentro();
    return contextoPromesa;
  }

  /* Fila 385: ¿el tipo adivinado es de la categoría de la persona adivinada?
     Sin una de las dos cosas, no hay nada que comparar y vale. */
  function tipoEncaja(propuesta) {
    if (!propuesta || !propuesta.tipo || !propuesta.tercero) return true;
    var t = (App.E.tipos || []).filter(function (x) { return x.tipo === propuesta.tipo.tipo; })[0];
    return !t || App.tipoEncajaConTercero(t, propuesta.tercero.persona);
  }

  /* La línea de lo encontrado, separada por puntos. Lo que no se haya
     encontrado, no sale. */
  function textoDeLaPropuesta(propuesta) {
    if (!propuesta) return '';
    var trozos = [];
    if (propuesta.registro && window.Nombres) {
      var codigo = Nombres.codigoRegistro({
        ano: propuesta.registro.anio, sentido: propuesta.registro.tipo,
        modo: propuesta.registro.serie, numero: propuesta.registro.numero
      });
      if (codigo) trozos.push(codigo);
    }
    var fecha = U.fechaCorta(propuesta.fecha);
    if (fecha) trozos.push(fecha);
    if (propuesta.tipo && tipoEncaja(propuesta)) trozos.push(propuesta.tipo.tipo);   /* fila 385: si no encaja con la persona, se quita solo el tipo */
    if (propuesta.tercero) trozos.push(propuesta.tercero.nombre);
    return trozos.join(' · ');
  }

  /* Con qué columna del alta de cada categoría se rellena el documento
     de identidad encontrado. La primera columna (el nombre o la razón
     social) es siempre `def.cabecera[0]`, así que no hace falta aquí. */
  var COLUMNA_DOCUMENTO = { EMPRESAS: 'NIF', PERSONAL: 'Documento', ALUMNADO: 'Documento de identidad' };

  /* El botón "Dar de alta: nombre — documento" (o "Dar de alta: nombre"
     sin el documento, si no se ha encontrado ninguno). Abre el alta que
     ya existe (App.cuadroDeTercero, js/asuntos-nuevo.js) con los datos
     ya escritos: la aplicación nunca da de alta sola. Guardado, la
     propuesta se actualiza con el tercero recién creado —ya no hace
     falta buscarlo a mano— y, si el tipo también estaba claro, el botón
     "Aceptar" aparece solo, sin volver a leer el documento. */
  function botonDarDeAlta(propuesta, s) {
    var td = propuesta && propuesta.terceroDesconocido;
    if (!td || typeof Datos === 'undefined' || !Datos.LISTAS[td.categoria]) return null;
    var def = Datos.LISTAS[td.categoria];

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton boton-principal boton-dar-de-alta';
    boton.textContent = 'Dar de alta: ' + td.nombre + (td.documento ? ' — ' + td.documento : '');
    boton.setAttribute('data-ayuda-clave', 'abre-el-alta-con-estos-datos');
    boton.onclick = async function (ev) {
      if (ev) ev.stopPropagation();
      var valores = {};
      valores[def.cabecera[0]] = td.nombre;
      var columnaDoc = COLUMNA_DOCUMENTO[td.categoria];
      if (columnaDoc && td.documento) valores[columnaDoc] = td.documento;
      var titulo = td.categoria === 'ALUMNADO' ? 'Dar de alta un solicitante' : 'Dar de alta en ' + td.categoria;

      boton.disabled = true;
      var puestos = await App.cuadroDeTercero(td.categoria, valores, titulo);
      if (!puestos) { boton.disabled = false; return; }

      var fresca;
      try {
        fresca = await Datos.anadirALista(App.E.datos, td.categoria, puestos);
      } catch (e) {
        U.aviso('No he podido dar de alta: ' + U.mensajeDeError(e), 'malo');
        boton.disabled = false;
        return;
      }
      U.aviso('Dado de alta.', 'bueno');
      contextoPromesa = null;   /* el próximo cotejo tiene que verlo ya */

      var nombreNuevo = puestos[def.cabecera[0]];
      var persona = (fresca.lista || []).filter(function (p) { return p.nombre === nombreNuevo; })[0];
      propuesta.tercero = persona
        ? { categoria: td.categoria, nombre: nombreNuevo, persona: persona, por: 'documento' }
        : null;
      propuesta.terceroDesconocido = null;
      actualizarTarjeta(s.nombre);
    };
    return boton;
  }

  /* La línea entera: el texto de lo encontrado y, si hay tipo Y
     tercero claros (y el tipo propuesto todavía existe: Ajustes puede
     haberlo borrado o renombrado mientras tanto), el botón "Aceptar"
     pegado detrás, dentro de la misma línea gris — no en `.acciones`,
     que ya tiene su propia lista fija de botones comprobada en
     pruebas/documentos-sueltos.mjs. Crea el asunto de un clic, con
     App.crearAsuntoConPropuesta (js/asuntos-nuevo.js).

     Debajo, en su propia línea, el botón "Dar de alta" cuando toque
     (fila 42): las dos cosas no salen a la vez, porque solo se propone
     dar de alta cuando no hay tercero claro, y "Aceptar" solo cuando sí
     lo hay. */
  /* Fila 88, 21-sep-2026, docs/POR-CLASIFICAR-ASUNTO-EXISTENTE.md: una
     línea por asunto sugerido, con su marca ("otro tipo" / "archivado")
     si la lleva, y el botón "Guardar aquí" —el destacado de la línea,
     porque con una sugerencia a la vista es lo que se pulsa la mayoría
     de las veces—. Reutiliza App.meterSueltoEnAsuntoElegido
     (js/documentos-sueltos.js): el mismo camino que "Guardar en un
     asunto", sin repetir el cuadro de "¿reabrir?". */
  function lineaDeSugerencia(s, sugerencia) {
    /* Fila 811: la línea la dibuja la pieza común de la bandeja y de «Por clasificar» (js/propuesta-de-asunto.js), con su porqué. */
    return PropuestaDeAsunto.linea(sugerencia, function () { return App.meterSueltoEnAsuntoElegido(s, sugerencia); },
      'No he podido guardar el documento en ese asunto: ');
  }

  /* Reconfigura "Crear asunto con él" (js/documentos-sueltos.js) según lo
     leído (fila 174, docs/POR-CLASIFICAR-USA-LO-LEIDO.md, punto 4): un
     solo botón, que la propia App.empezarAsuntoCon ya sabe usar según lo
     leído; aquí solo se ajustan su título y su nivel de destacado. Con
     sugerencias a la vista pasa a discreto, como hacía "Aceptar". */
  function actualizarBotonCrear(grupo, propuesta) {
    var tarjeta = grupo.closest('.tarjeta-suelto');
    var boton = tarjeta && tarjeta.querySelector('[data-accion-suelto="crear"]');
    if (!boton) return;
    var tipoObj = propuesta && propuesta.tipo && propuesta.tercero &&
      (App.E.tipos || []).filter(function (t) { return t.tipo === propuesta.tipo.tipo; })[0];
    var sugerencias = (propuesta && propuesta.sugerencias) || [];
    if (tipoObj && tipoEncaja(propuesta)) {
      boton.setAttribute('data-ayuda-clave', 'crea-el-asunto-con-lo-leido');
    } else if (propuesta && propuesta.tercero) {
      boton.setAttribute('data-ayuda-clave', 'deja-el-tercero-elegido-a-la');
    } else {
      boton.title = '';
    }
    boton.className = ((tipoObj && tipoEncaja(propuesta)) || (propuesta && propuesta.tercero)) && sugerencias.length
      ? 'boton' : 'boton boton-principal';
  }

  function rellenarLinea(grupo, s, propuesta) {
    actualizarBotonCrear(grupo, propuesta);
    grupo.className = 'tarjeta-propuesta';   /* por si venía de "Leyendo el documento…" */
    grupo.innerHTML = '';
    var texto = textoDeLaPropuesta(propuesta);
    var botonAlta = botonDarDeAlta(propuesta, s);
    var repetida = window.FacturasRepetidas ? FacturasRepetidas.deAnalisis(propuesta) : null;   /* fila 810 */
    if (!texto && !botonAlta && !repetida) { grupo.parentNode && grupo.parentNode.removeChild(grupo); return; }

    var sugerencias = (propuesta && propuesta.sugerencias) || [];

    if (texto) {
      var linea = document.createElement('div');
      linea.className = 'tarjeta-pie';
      linea.textContent = texto;
      grupo.appendChild(linea);
    }

    sugerencias.forEach(function (sugerencia) {
      grupo.appendChild(lineaDeSugerencia(s, sugerencia));
    });

    /* Fila 810: el aviso de factura repetida, debajo de lo leído; los botones de la tarjeta siguen igual. */
    if (repetida) grupo.appendChild(FacturasRepetidas.aviso(repetida, propuesta.factura.numero));

    if (botonAlta) {
      var lineaAlta = document.createElement('div');
      lineaAlta.className = 'tarjeta-pie';
      lineaAlta.appendChild(botonAlta);
      grupo.appendChild(lineaAlta);
    }
  }

  function lineasDe(nombre) {
    return Array.prototype.filter.call(document.querySelectorAll('.tarjeta-propuesta'), function (el) {
      return el.dataset.propuestaDe === nombre;
    });
  }

  /* Cuando termina de leerse un documento (o de intentarlo), se
     actualiza su bloque si todavía está en pantalla: si no se ha
     encontrado nada, se quita entero y la tarjeta se queda exactamente
     como hoy. */
  function actualizarTarjeta(nombre) {
    var propuesta = resultados[nombre];
    var s = (App.E.sueltos || []).filter(function (x) { return x.nombre === nombre; })[0];
    lineasDe(nombre).forEach(function (grupo) { rellenarLinea(grupo, s, propuesta); });
    /* Fila 760: ya leído, el asunto del número del texto sale en la tarjeta (después de rellenar la línea, que toca los botones). */
    var delNumero = s && window.SueltoConNumero && (porNumero[nombre] || SueltoConNumero.delNombre(nombre));
    var delRegistro = s && !delNumero && window.SueltoConNumero && porRegistro[nombre];   /* fila 826 */
    if (delNumero || delRegistro) {
      Array.prototype.forEach.call(document.querySelectorAll('.tarjeta-suelto'), function (t) {
        if (t.dataset.suelto !== nombre) return;
        if (delNumero) SueltoConNumero.aplicar(t, s, delNumero);
        else SueltoConNumero.aplicar(t, s, delRegistro, { por: 'por el registro', guardar: function () { return VentanillaComunicacion.guardarSuelto(s, delRegistro); } });
      });
    }
  }

  async function procesarUno(nombre) {
    var s = (App.E.sueltos || []).filter(function (x) { return x.nombre === nombre; })[0];
    var propuesta = null;
    if (s) {
      try {
        if (window.CerradosReconocer) await CerradosReconocer.cargado();   /* fila 869: el número de un asunto cerrado también vale */
        var fichero = await s.handle.getFile();
        var texto = await RegistroLector.textoDe(fichero, 5);
        /* Fila 760: con el número de un asunto en el texto, manda el número (sin sugerencias por tercero). */
        var delTexto = texto && window.Bandeja && Bandeja.asuntoPorNumeroEnElTexto(texto);
        if (delTexto) porNumero[nombre] = delTexto;
        else if (window.VentanillaComunicacion) {   /* fila 826: sin número de asunto, el registro de salida de un documento ya registrado */
          var delRegistro = VentanillaComunicacion.asuntoDelRegistro(await RegistroLector.leerSello(fichero));
          if (delRegistro) porRegistro[nombre] = delRegistro;
        }
        if (texto) {
          var ctx = await contexto();
          var analisis = LectorDocumentos.analizar(texto, ctx);
          if (analisis.registro || analisis.fecha || analisis.documentos.length ||
              analisis.tercero || analisis.tipo || analisis.terceroDesconocido) {
            propuesta = analisis;
          }
        }
      } catch (e) {
        propuesta = null;   /* mejor esfuerzo: si algo falla, se queda como hoy */
      }
      /* Fila 88, 21-sep-2026, docs/POR-CLASIFICAR-ASUNTO-EXISTENTE.md:
         con tercero reconocido, se mira además si ya tiene asuntos.
         Mismo "mejor esfuerzo" que el análisis de arriba: si falla,
         la propuesta se queda sin sugerencias, no se rompe nada. */
      if (propuesta && propuesta.tercero && window.SugerenciasAsuntoExistente &&
          !porNumero[nombre] && !porRegistro[nombre] && !(window.SueltoConNumero && SueltoConNumero.delNombre(nombre))) {
        try {
          propuesta.sugerencias = await SugerenciasAsuntoExistente.calcular(propuesta);
        } catch (e) {
          propuesta.sugerencias = [];
        }
      }
    }
    resultados[nombre] = propuesta;
    actualizarTarjeta(nombre);
  }

  async function procesarCola() {
    if (procesando) return;
    procesando = true;
    try {
      while (cola.length) {
        var nombre = cola.shift();
        delete enCola[nombre];
        /* Fila 191: `App.tarjetaSuelto` ya no se llama solo con "Por
           clasificar" a la vista (js/inicio.js también la usa para "Ha
           llegado", en cada repintado de Inicio). Entre soltar la
           marca de la cola y que `procesarUno` termine de verdad, un
           segundo `encolar` del mismo fichero (otro repintado mientras
           este seguía leyendo) puede colarse: si para entonces ya está
           resuelto, se salta, para no pisar `resultados[nombre]` con
           un análisis nuevo que no sabe nada de lo que haya cambiado
           mientras tanto (por ejemplo, un alta recién guardada). */
        if (resultados.hasOwnProperty(nombre)) continue;
        await procesarUno(nombre);
      }
    } finally {
      procesando = false;
    }
  }

  function encolar(nombre) {
    if (enCola[nombre] || resultados.hasOwnProperty(nombre)) return;
    enCola[nombre] = true;
    cola.push(nombre);
    procesarCola();
  }

  function esPdf(nombre) {
    if (window.PdfHerramientas && PdfHerramientas.esPdf) return PdfHerramientas.esPdf(nombre, '');
    return /\.pdf$/i.test(nombre || '');
  }

  U.envolver(App, 'App.tarjetaSuelto', 'documentos-sueltos-lector.js', function (comoEra) {
    return function (s, pie, esNuevo, compacta) {
      var div = comoEra(s, pie, esNuevo, compacta);
      if (!esPdf(s.nombre)) return div;   /* Word, imagen, hoja de cálculo... ni se intenta leer */

      var contenedorTexto = div.querySelector('.tarjeta-texto');
      if (!contenedorTexto) return div;

      if (resultados.hasOwnProperty(s.nombre)) {
        var propuesta = resultados[s.nombre];
        var hayAlgo = textoDeLaPropuesta(propuesta) || (propuesta && propuesta.terceroDesconocido) || (window.FacturasRepetidas && FacturasRepetidas.deAnalisis(propuesta));   /* fila 810 */
        if (!hayAlgo) return div;   /* nada que proponer: tarjeta como siempre */
        var grupo = document.createElement('div');
        grupo.className = 'tarjeta-propuesta';
        grupo.dataset.propuestaDe = s.nombre;
        contenedorTexto.appendChild(grupo);
        rellenarLinea(grupo, s, propuesta);
        return div;
      }

      var leyendo = document.createElement('div');
      leyendo.className = 'tarjeta-pie tarjeta-propuesta';
      leyendo.dataset.propuestaDe = s.nombre;
      leyendo.textContent = 'Leyendo el documento…';
      contenedorTexto.appendChild(leyendo);
      encolar(s.nombre);
      return div;
    };
  });

  /* Punto 8 de la fila 88 (docs/POR-CLASIFICAR-ASUNTO-EXISTENTE.md):
     App.parecidoDelSuelto (js/documentos-sueltos.js) necesita lo que
     ya se ha leído de un fichero, si lo hay, para sumarlo a su propia
     puntuación. `undefined` si todavía no se ha leído (o no está en
     la cola: la pantalla no se ha abierto), `null` si se leyó y no
     había nada que proponer. */
  window.LectorDeSueltos = {
    asuntoPorNumero: function (nombre) { return porNumero[nombre] || null; },   /* fila 760 */
    asuntoPorRegistro: function (nombre) { return porRegistro[nombre] || null; },   /* fila 826 */
    resultadoDe: function (nombre) {
      return resultados.hasOwnProperty(nombre) ? resultados[nombre] : undefined;
    }
  };
})();
