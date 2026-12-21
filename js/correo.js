/* ============================================================
   correo.js — el correo de un asunto, con los campos ya escritos.

   Desde el 24-sep-2026 (fila 115, docs/ENVIAR-DESDE-EL-ASUNTO.md) la
   aplicación SÍ envía correo: el botón "Enviar" del cuadro de Correo
   (js/correo-cuadro.js), tras confirmar un resumen, llama a la
   aplicación web de Apps Script (js/correo-enviar.js) y el mensaje
   sale en ese momento, con sus documentos. Esto sustituye a la regla
   de siempre ("la aplicación nunca envía nada"): el correo solo sale
   tras "Confirmar y enviar", nunca antes. Lo que sigue haciendo este
   fichero es preparar las tres piezas de un correo —a quién va, el
   asunto y el cuerpo— sacándolas del propio asunto y de los ficheros
   de Séneca, y dejarlas listas para pegar, para abrir la ventana de
   redactar de Gmail, o para el envío real:

     - PARA: los correos que trae el fichero del tercero. En el
       alumnado son los de los tutores legales, y salen con casilla
       para elegir a quién se le escribe.
     - ASUNTO: el nombre de la carpeta, siempre (fila 55, 18-sep-2026,
       docs/ASUNTO-SIN-ELECCION.md): es la pista que permite reconocer
       después a qué asunto pertenece cada mensaje del hilo.
     - CUERPO: el saludo y la despedida hechos; el medio, en blanco.

   Lo único que sí queda guardado, se envíe o no, es el rastro: en
   cuanto se copia el cuerpo, se abre la ventana de redactar o se
   envía de verdad, se apunta una nota en el asunto diciendo a quién se
   le ha escrito y qué día (con "enviado" cuando de verdad ha salido).
   Así el compañero ve lo que ya está hecho sin tener que preguntar.
   Debajo salen además el botón para dejar el asunto a la espera del
   tercero y el recordatorio de guardar el PDF del hilo en la carpeta
   (cuando no se ha enviado por aquí, que ya lo deja solo la bandeja).

   El mismo cuadro sirve para la MENSAJERÍA DE SÉNECA, con un cambio:
   allí el destinatario no se escribe, se elige de las listas del propio
   Séneca (Utilidades → Comunicaciones). Así que no hay "Para": solo el
   asunto y el texto, y un botón que los va dando de uno en uno, en el
   orden en que hay que pegarlos. Séneca nunca envía desde aquí: solo
   Correo.

   El cuadro de Correo (con "Para", los grupos, los documentos y el
   botón "Enviar") vive en js/correo-cuadro.js desde la fila 58
   (18-sep-2026, docs/AJUSTES-DE-USO-2026-09-18.md, 5): este fichero se
   había ido a más de 800 líneas. Aquí solo queda lo que comparten los
   dos cuadros (Correo y Séneca): el asunto y el cuerpo del mensaje, a
   quién se escribe en palabras, y el rastro que se apunta en las notas
   del asunto.

   Desde la fila 133 (24-sep-2026, docs/PARTIR-FICHEROS-GRANDES.md) los
   grupos para la copia oculta (window.CorreoGrupos) viven en
   js/correo-grupos.js y el rastro que queda en el asunto en
   js/correo-rastro.js, que se cargan justo después. El estado del
   cuadro que comparten está en `CorreoNucleo._interno` (I).
   ============================================================ */
(function () {
  var I = {};
  /* Lo que js/correo-rastro.js llama de aquí. */
  I.categoriaDe = categoriaDe; I.terceroDe = terceroDe; I.soloElNombre = soloElNombre;

  I.viendo = null;         /* el asunto que se está mirando */
  I.modoDelAsunto = 'abierto';
  I.yaApuntado = false;    /* la nota se escribe una vez por cuadro, no una por botón */
  I.porSeneca = false;     /* true: el cuadro es el de la mensajería de Séneca */
  I.algoCambiado = false;  /* al cerrar, la ficha se repinta si se ha tocado algo */
  I.envioRealizado = false; /* true: el correo ha salido de verdad por "Enviar" (fila 115) */

  var plantillasDatos = null;   /* _GESTOR/plantillas.json, ya leído */
  var valoresActuales = null;   /* Plantillas.valoresDeAsunto(a), calculado una vez por apertura
                                    (fila 17 de la cola: es la fuente única de los huecos, para
                                    que un documento de Word y un correo lean de un solo sitio) */
  var MAXIMO_LETRAS_SENECA = 4000;

  /* "Pedir lo que falta" (18-sep-2026, fila 59, docs/REQUISITOS-DE-HITO.md,
     sección 7): el texto de las casillas sin marcar de un hito, cuando
     el cuadro se abre desde ese botón; vacío en cualquier otra
     apertura. Ver cuerpoDelMedio, más abajo. */
  var loQueFaltaActual = '';

  /* "Comunicar" desde un hito (18-sep-2026, fila 60,
     docs/COMUNICAR-DESDE-EL-HITO.md): cuando el cuadro se abre desde
     el botón de un hito, js/hitos-comunicar.js ya trae el asunto y el
     cuerpo del mensaje resueltos (con sus huecos sustituidos) y, si lo
     sabe, una dirección preferente; el cuadro los enseña tal cual, sin
     pasar por el desplegable de plantillas del tipo. `comunicarHitoActual`
     guarda a quién se ha creído que se escribe y qué hito lo pidió, para
     la constancia que deja `apuntarElRastro` (sección 5.3: una nota en
     el asunto y una línea en el historial del hito, una sola vez). */
  var asuntoListoActual = '';
  var medioListoActual = '';
  var correoPreferenteActual = '';
  I.comunicarHitoActual = null;
  /* Documentos del hito ya marcados en "Documentos de este asunto"
     (23-sep-2026, fila 103, docs/EL-HITO-MESA-DE-TRABAJO.md, sección
     3): `extra.adjuntosMarcados`, una lista de nombres. Solo tiene
     efecto en Correo (en Séneca no hay adjuntos). */
  var adjuntosMarcadosActual = [];
  /* Fila 153 (docs/ENVIAR-DOCUMENTO-POR-SENECA.md): el nombre del
     documento a señalar en el cuadro de Séneca cuando el «Enviar ▾»
     de un documento del hito elige "Por Séneca" (no hay adjuntos de
     verdad allí: se marca el nombre para copiarlo y pegarlo a mano). */
  var documentoSenecaActual = '';
  /* Fila 299 (js/correo-tutor.js): el correo va al tutor o tutora del grupo; su saludo («Buenas:») y sus avisos. */
  var saludoPedido = '';

  function $(id) { return document.getElementById(id); }

  /* ---------- de dónde salen los datos ---------- */

  function categoriaDe(a) {
    return (a && ((a.ficha && a.ficha.categoria) || (a.leido && a.leido.categoria))) || '';
  }

  function terceroDe(a) {
    var f = a.ficha || {}, l = a.leido || {};
    if (f.tercero) return f.tercero;
    if (l.resto) return Nombres.terceroDeResto(l.resto);
    return '';
  }

  /* El nombre de la persona, sin el número de identificación ni el NIF
     que lleva pegado detrás. Es lo que se escribe en el saludo. */
  function soloElNombre(texto) {
    return String(texto || '').replace(/\s+\S*\d\S*\s*$/, '').trim();
  }

  /* Se busca en el mismo fichero que usa la pantalla de Personas. Si el
     nombre lleva pegado el número, se prueba también sin él. */
  async function buscarPersona(a) {
    var categoria = categoriaDe(a);
    var quien = terceroDe(a);
    if (!categoria || !quien || !App.E.datos || (window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a))) return null;   /* fila 293: un grupo no es una persona */
    var fuente = await Datos.cargar(App.E.datos, categoria);
    var lista = Datos.buscar(fuente.lista, quien, 1);
    if (!lista.length) lista = Datos.buscar(fuente.lista, quien.replace(/[\s\d]+$/, ''), 1);
    if (!lista.length) lista = Datos.buscar(fuente.lista, soloElNombre(quien), 1);
    return lista.length ? lista[0] : null;
  }

  /* ---------- los tres campos ---------- */

  /* Fila 627 (docs/627-ASUNTO-Y-EXTRACTO.md): el asunto lo compone la app (js/asunto-extracto.js): el de la plantilla
     elegida si lo tiene; si no, o sin plantilla, el general del centro; siempre con el número del asunto. Un asunto de
     antes, sin número, sigue con el nombre de la carpeta. `extra.asuntoListo` (informes, mensaje del hito) manda sobre todo. */
  function asuntoDelCorreo(a, idPlantilla) {
    if (asuntoListoActual) return asuntoListoActual;
    if (!window.AsuntoExtracto || !valoresActuales) return a.nombre;
    return AsuntoExtracto.asuntoCon(a, valoresActuales, plantillasDatos, plantillaPorId(idPlantilla));
  }

  /* Desde la fila 17 de la cola, {firma} ya sale calculado dentro de
     Plantillas.valoresDeAsunto (con sus propios huecos sustituidos):
     un solo sitio que sepa cómo se monta. Si por lo que sea no se ha
     podido calcular (fallo de red, cuadro recién abierto), se cae en
     lo de siempre. */
  function textoDeLaFirma() {
    if (valoresActuales && valoresActuales.firma) return valoresActuales.firma;
    return Plantillas.rellenar(Plantillas.POR_DEFECTO_FIRMA, {
      usuario: App.E.usuario || '', centro: Plantillas.POR_DEFECTO_CENTRO
    }).texto;
  }

  /* El cuerpo entero: saludo, el medio (en blanco, o la plantilla
     elegida con sus huecos ya rellenos) y la firma. Devuelve también
     los huecos que se han quedado sin dato, para el aviso de arriba.
     `paraSeneca` (fila 170): si la plantilla trae `textoSeneca` (Séneca
     no adjunta ficheros), se usa ese; si no, el `texto` de siempre. */
  /* El saludo que la app pone sola (fila 270: la plantilla de lo escrito
     lo quita, y lo necesita saber tal cual). */
  function saludoDe(a) {
    if (saludoPedido) return saludoPedido;
    var categoria = categoriaDe(a);
    var nombre = soloElNombre(terceroDe(a));
    if (categoria === 'ALUMNADO') return 'Estimados tutores legales de ' + nombre + ':';
    if (categoria === 'PERSONAL') return 'Hola' + (nombre ? ', ' + nombre : '') + ':';
    return 'Buenos días:';
  }

  function plantillaPorId(idPlantilla) {
    return idPlantilla && plantillasDatos ? plantillasDatos.lista.filter(function (p) { return p.id === idPlantilla; })[0] || null : null;
  }

  /* Fila 555: la plantilla de correo puede traer su propio saludo y su propia firma (con campos variables). Vacíos: los de siempre.
     Los mensajes de Séneca no cambian. Devuelven { texto, faltan }. */
  function saludoEfectivo(a, idPlantilla, paraSeneca) {
    var p = plantillaPorId(idPlantilla);
    if (!paraSeneca && p && String(p.saludo || '').trim() && !saludoPedido) {
      var r = Plantillas.rellenar(p.saludo.trim(), valoresActuales || {});
      return { texto: r.texto, faltan: r.faltan };
    }
    return { texto: saludoDe(a), faltan: [] };
  }

  function firmaEfectiva(idPlantilla, paraSeneca) {
    var p = plantillaPorId(idPlantilla);
    if (!paraSeneca && p && String(p.firma || '').trim()) {
      var r = Plantillas.rellenar(p.firma, valoresActuales || {});
      return { texto: r.texto, faltan: r.faltan };
    }
    return { texto: textoDeLaFirma(), faltan: [] };
  }

  function cuerpoDelMedio(a, idPlantilla, paraSeneca) {
    var sal = saludoEfectivo(a, idPlantilla, paraSeneca);
    var saludo = sal.texto;
    var faltanSaludo = sal.faltan.slice();

    var medio = '', faltan = [], medioHtml = null;   /* fila 772: el medio con formato, si la plantilla lo lleva */

    /* "Comunicar" desde un hito (fila 60): el medio ya viene resuelto,
       sin pasar por ninguna plantilla del tipo ni por el hueco
       {{LO QUE FALTA}} (ese es cosa de la fila 59, para la plantilla
       general; aquí el texto es el propio del paso). */
    if (medioListoActual) {
      medio = medioListoActual;
    } else {
      var plantilla = idPlantilla && plantillasDatos
        ? plantillasDatos.lista.filter(function (p) { return p.id === idPlantilla; })[0]
        : null;
      var textoPlantilla = plantilla
        ? ((paraSeneca && String(plantilla.textoSeneca || '').trim()) ? plantilla.textoSeneca : plantilla.texto)
        : '';
      if (plantilla) {
        var valoresConLoQueFalta = Object.assign({}, valoresActuales || {}, { loQueFalta: loQueFaltaActual });
        var htmlPlantilla = (!paraSeneca && window.CorreoFormato) ? CorreoFormato.htmlDe(plantilla) : '';
        if (htmlPlantilla && CorreoFormato.tieneFormato(htmlPlantilla)) {
          /* Fila 772: una plantilla con negrita, listas o tablas se rellena con su formato; su texto sencillo sale de ahí. */
          var rf = CorreoFormato.rellenar(htmlPlantilla, valoresConLoQueFalta);
          medioHtml = rf.html;
          medio = CorreoFormato.aTexto(rf.html);
          faltan = rf.faltan;
        } else {
          var r = Plantillas.rellenar(textoPlantilla, valoresConLoQueFalta);
          medio = r.texto;
          faltan = r.faltan;
        }
      }

      /* Si "Pedir lo que falta" trae texto y la plantilla (o la falta de
         plantilla) no llevaba el hueco {{LO QUE FALTA}} de todas formas,
         se añade al final, separado por una línea en blanco (sección 7
         del encargo): el hueco, cuando existe en la plantilla, ya lo ha
         metido Plantillas.rellenar en su sitio. */
      if (loQueFaltaActual && !(plantilla && Plantillas.tieneLoQueFalta(textoPlantilla))) {
        medio = medio ? (medio + '\n\n' + loQueFaltaActual) : loQueFaltaActual;
        if (medioHtml !== null) medioHtml += CorreoFormato.deTexto(loQueFaltaActual);
      }
    }

    var fir = firmaEfectiva(idPlantilla, paraSeneca);
    var firma = fir.texto;
    faltanSaludo = faltanSaludo.concat(fir.faltan);
    faltan = faltan.concat(faltanSaludo.filter(function (f) { return faltan.indexOf(f) === -1; }));
    var texto = medio ? (saludo + '\n\n' + medio + '\n\n' + firma) : (saludo + '\n\n\n\n' + firma);
    var html = '';
    if (!paraSeneca && window.CorreoFormato) {
      html = medioHtml !== null ? CorreoFormato.deTexto(saludo) + medioHtml + CorreoFormato.deTexto(firma)
        : (medio ? CorreoFormato.deTexto(texto) : CorreoFormato.deTexto(saludo) + '<p><br></p>' + CorreoFormato.deTexto(firma));   /* sin medio: un hueco entre el saludo y la firma, donde escribir */
      if (medioHtml !== null) texto = CorreoFormato.aTexto(html);
    }
    return { texto: texto, faltan: faltan, html: html };
  }

  /* ---------- el cuadro ----------

     La disposición de los dos cuadros (Séneca, fila 53; Correo, fila
     58) es cosa de js/seneca-cuadro.js y js/correo-cuadro.js: aquí solo
     se decide cuál tocaba, se prepara lo que los dos necesitan
     (persona, plantillas, valores) y se llama al que toque. */

  async function abrirCuadro(a, deSeneca, extra) {
    I.viendo = a;
    I.porSeneca = !!deSeneca;
    loQueFaltaActual = (extra && extra.loQueFalta) || '';
    asuntoListoActual = (extra && extra.asuntoListo) || '';
    medioListoActual = (extra && extra.medioListo) || '';
    correoPreferenteActual = (extra && extra.correoPreferente) || '';
    I.comunicarHitoActual = (extra && extra.comunicarHito) || null;
    adjuntosMarcadosActual = (extra && extra.adjuntosMarcados) || [];
    documentoSenecaActual = (extra && extra.documentoSeneca) || '';
    saludoPedido = (extra && extra.saludo) || '';
    I.tutorDelGrupo = (extra && extra.tutorDelGrupo) || null;
    I.restaurar = (extra && extra.restaurar) || null;   /* fila 555: el cuadro se reabre tras relacionar a alguien */
    /* Fila 164: la plantilla de la receta de un paso, ya elegida. */
    I.plantillaPedida = (extra && extra.plantilla) || ((extra && extra.sinPlantilla) ? '__ninguna__' : '');   /* fila 705: «sin plantilla» a propósito */
    I.papelesPara = (extra && extra.papelesPara) || null;   /* fila 705: a quién va (papeles de js/correo-para.js), manda sobre la plantilla */
    I.avisoTarea = (extra && extra.avisoTarea) || null;   /* fila 963: el botón «Avisar» de una tarea de la guía (solo este envío marca su tarea si es «Se elige en cada asunto») */
    I.avisoActividad = (extra && extra.avisoActividad) || null;   /* fila 309: al enviarse, se apunta el aviso en el asunto */
    I.avisoListadoPago = (extra && extra.avisoListadoPago) || null;   /* fila 1033: al enviarse, el listado de pago queda «enviado» */
    I.grupoInicial = (extra && extra.grupoInicial) || '';   /* fila 309: el id de un grupo propio, ya en la copia oculta */
    I.personasCopiaOculta = (extra && extra.personasCopiaOculta) || null;   /* fila 352: personas [{nombre, persona}] ya en la copia oculta */
    I.copiaOcultaDocentes = !!(extra && extra.copiaOcultaDocentes);   /* fila 352: la línea de «sin correo» sale en ámbar y habla de docentes */
    /* Fila 195 (docs/AVISOS-A-QUIEN-LO-PIDE.md): el hito desde el que
       se avisa o se pide "Enviar estado", para que {{HITO}}, {{HITON}}
       y {{HITOSM}} salgan resueltos en la plantilla. `avisoLoPide`
       cambia el botón de cerrar a "Esta vez no" (con lo mismo se
       archiva o se marca el hito: no vuelve a preguntar). */
    I.hitoActual = (extra && extra.hito) || null;
    if (!I.hitoActual && window.Hitos && Hitos.hitoActualDeAsunto) {
      try { var hA = Hitos.hitoActualDeAsunto(a); if (hA && hA.id && hA.titulo) I.hitoActual = hA; } catch (e) {}
    }
    I.avisoLoPide = !!(extra && extra.avisoLoPide);
    if (window.SenecaDestinatarios) SenecaDestinatarios.limpiar();
    I.yaApuntado = false;
    I.algoCambiado = false;
    I.envioRealizado = false;
    I.sinHitos = false;   /* fila 705 */
    /* El cuadro de Séneca ocupa más ancho que el de Correo (fila 53,
       docs/SENECA-CUADRO-ANCHO.md): mismo patrón que .cuadro-ancho en
       js/documentos.js, con su propia clase y un tope menor. Correo
       usa `.cuadro-correo` (fila 58, docs/AJUSTES-DE-USO-2026-09-18.md,
       5), con el mismo ancho pero cabecera y botonera fijas. */
    var cuadroEl = document.querySelector('#capa .cuadro');
    if (cuadroEl) {
      cuadroEl.classList.toggle('cuadro-seneca', I.porSeneca);
      cuadroEl.classList.toggle('cuadro-correo', !I.porSeneca);
    }
    var esperar = U.preguntar(I.porSeneca ? 'Mensaje por Séneca' : 'Correo de este asunto',
      '<div id="correo-caja"><p class="explica">Preparando…</p></div>',
      (extra && extra.cerrarTexto) || (I.avisoLoPide ? 'Esta vez no' : 'Cerrar'), true);
    var persona = null;
    try { persona = await buscarPersona(a); } catch (e) { persona = null; }
    I.persona = persona;   /* fila 971: el cuadro de Séneca propone los usuarios de sus tutores legales */
    try { plantillasDatos = await Plantillas.cargar(App.E.gestor); } catch (e) { plantillasDatos = null; }
    try { valoresActuales = await Plantillas.valoresDeAsunto(a, { hito: I.hitoActual }); } catch (e) { valoresActuales = null; }
    await pintarCuadro(a, persona);
    /* Fila 321: una línea ámbar arriba (por ejemplo, «La plantilla de este aviso… está fuera de uso»). */
    if (extra && extra.avisoAmbar && $('correo-caja')) {
      var linea = document.createElement('div');
      linea.className = 'aviso aviso-ambar';
      linea.textContent = extra.avisoAmbar;
      if (extra.avisoEnlace) {   /* fila 309: un enlace al final de la línea */
        var enlace = document.createElement('button');
        enlace.type = 'button'; enlace.className = 'enlace'; enlace.textContent = extra.avisoEnlace.texto;
        enlace.onclick = extra.avisoEnlace.alPulsar;
        linea.appendChild(document.createTextNode(' '));
        linea.appendChild(enlace);
      }
      $('correo-caja').insertBefore(linea, $('correo-caja').firstChild);
    }
    await esperar;
    if (cuadroEl) { cuadroEl.classList.remove('cuadro-seneca'); cuadroEl.classList.remove('cuadro-correo'); }
    /* Si se ha apuntado la nota o cambiado el estado, la ficha que hay
       detrás se ha quedado vieja: se vuelve a abrir. */
    if (I.algoCambiado) App.abrirFicha(a, I.modoDelAsunto);
  }

  async function pintarCuadro(a, persona) {
    var caja = $('correo-caja');
    if (!caja) return;

    /* Los documentos del asunto no van en el cuadro de Séneca: allí no
       hay adjuntos. El desplegable "Añadir un grupo" sí va en los dos
       cuadros (fila 47, docs/DESTINATARIOS-EN-SENECA.md): en Correo
       saca correos, en Séneca usuarios IdEA. */
    var bloqueAdjuntos = '';
    var opcionesGrupo = '';
    if (!I.porSeneca && window.CorreoAdjuntos) {
      try { bloqueAdjuntos = await CorreoAdjuntos.pintarBloque(a, adjuntosMarcadosActual); } catch (e) { bloqueAdjuntos = ''; }
    }
    try { opcionesGrupo = await window.CorreoGrupos.opciones(); } catch (e) { opcionesGrupo = ''; }

    if (I.porSeneca) {
      if (window.SenecaDestinatarios && window.IdEA && I.persona && I.categoriaDe(a) === 'ALUMNADO') SenecaDestinatarios.anadir({ usuarios: IdEA.usuariosDeTutores(I.persona), sinUsuario: [] });   /* fila 971: a quién hay que marcar, ya puesto */
      caja.innerHTML = window.SenecaCuadro ? SenecaCuadro.cuerpoHtml(a, opcionesGrupo) : '';
      if (window.SenecaCuadro) SenecaCuadro.enganchar(a);
      if (window.SenecaDestinatarios) SenecaDestinatarios.enganchar();
      return;
    }

    /* Fila 348: los tutores de las unidades del alumnado, para los botones «+ Tutor/a de …» del cuadro. */
    I.tutoresDelAlumno = null;
    if (window.TutorDelGrupo && TutorDelGrupo.paraElCuadro) { try { I.tutoresDelAlumno = await TutorDelGrupo.paraElCuadro(a); } catch (e) { I.tutoresDelAlumno = null; } }
    /* Fila 555: la lista cerrada de a quién se puede escribir en este asunto (js/correo-para.js). */
    if (window.CorreoPara) {
      var contacto = window.LoPide ? (LoPide.contactoDe(a.ficha || {}) || {}) : {};
      var pide = { correo: contacto.correo || (window.Administraciones ? Administraciones.correoDelAsunto(a) : '') || '',
                   nombre: (a.ficha && a.ficha.loPide && a.ficha.loPide.nombre) || '' };
      try { await CorreoPara.preparar(a, persona, { tercero: terceroDe(a), tutoresDelAlumno: I.tutoresDelAlumno, pide: pide }); }
      catch (e) { U.accesorio('No he podido preparar a quién se puede escribir', e); }
    }
    caja.innerHTML = window.CorreoCuadro ? CorreoCuadro.cuerpoHtml(a, persona, bloqueAdjuntos, opcionesGrupo) : '';
    if (window.CorreoCuadro) CorreoCuadro.enganchar(a);
  }

  /* El cuadro de Séneca vive en js/seneca-cuadro.js (fila 53) y el de
     Correo en js/correo-cuadro.js (fila 58): este fichero solo pone a
     su disposición, en `window.CorreoNucleo` (más abajo), las piezas
     que comparten los dos. */

  /* Las plantillas del tipo de este asunto. Con una sola, es la que
     sale puesta; con ninguna, el desplegable no se pinta. */
  function plantillasDelTipo(a) {
    if (!plantillasDatos) return [];
    var categoria = categoriaDe(a);
    var tipo = (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || '';
    return Plantillas.deTipo(plantillasDatos, categoria, tipo);
  }

  /* Fila 271 (docs/PLANTILLA-QUE-NO-VUELVE-SOLA.md): con qué plantilla se
     abre el cuadro cuando nadie la pide: la primera propia del tipo, o
     «Sin plantilla» (''). Las de aviso, sin tipo, solo se eligen a mano. */
  function plantillaDeEntrada(a, opciones) {
    var propia = (opciones || []).filter(function (p) { return !!p.tipo; })[0];
    return propia ? propia.id : '';
  }

  /* Fila 151: tras crear o editar una plantilla desde el propio cuadro,
     `plantillasDatos` (leído una vez al abrir) se ha quedado viejo:
     se vuelve a leer para que el desplegable y `plantillasDelTipo` vean
     ya la nueva. */
  async function recargarPlantillas() {
    try { plantillasDatos = await Plantillas.cargar(App.E.gestor); } catch (e) { /* se queda con lo que había */ }
    return plantillasDatos;
  }

  /* ---------- lo que usa js/seneca-cuadro.js y js/correo-cuadro.js ----------

     Los dos cuadros viven aparte, pero comparten con este la forma de
     sacar el asunto, el cuerpo (con su plantilla) y el "a quién", y el
     rastro que se apunta en las notas del asunto. Se expone tal cual,
     sin copiar nada de esto en ninguno de los dos ficheros. */
  /* Las dos opciones del menú "Comunicar" (Correo electrónico / Mensaje
     de Séneca), reutilizadas tal cual por el botón "Pedir lo que falta"
     de un hito (js/hitos-requisitos.js, fila 59): `extra` es lo mismo
     que recibe abrirCuadro, con `loQueFalta` cuando toca. */
  function opcionesComunicar(a, extra) {
    return [
      { texto: 'Correo electrónico', alPulsar: function () { abrirCuadro(a, false, extra); } },
      { texto: 'Mensaje de Séneca', alPulsar: function () { abrirCuadro(a, true, extra); } }
    ];
  }

  window.CorreoNucleo = {
    _interno: I,
    categoriaDe: categoriaDe,
    terceroDe: terceroDe,
    soloElNombre: soloElNombre,
    asuntoDelCorreo: asuntoDelCorreo,
    plantillasDelTipo: plantillasDelTipo,
    plantillaDeEntrada: plantillaDeEntrada,
    recargarPlantillas: recargarPlantillas,
    cuerpoDelMedio: cuerpoDelMedio,
    /* Fila 270 (js/plantilla-de-lo-escrito.js): el saludo y la firma que
       pone la app, y los valores del asunto abierto (con su hito). */
    saludoDe: saludoDe,
    saludoEfectivo: saludoEfectivo,
    firmaEfectiva: firmaEfectiva,
    firmaDe: textoDeLaFirma,
    valoresDelCuadro: function () { return valoresActuales; },
    MAXIMO_LETRAS_SENECA: MAXIMO_LETRAS_SENECA,
    /* Abrir un cuadro directamente, sin pasar por el menú "Comunicar":
       lo usa js/hitos-comunicar.js (fila 60) cuando el paso del hito
       solo tiene texto para un canal. */
    abrirCuadro: abrirCuadro,
    /* La dirección que haya propuesto un hito para este cuadro (fila
       60), si la hay: js/correo-cuadro.js la usa igual que ya usaba la
       de "Lo pide" (LoPide.correoDe). */
    destinatarioPreferente: function () { return correoPreferenteActual; },
    /* Fila 153: el documento a señalar en el cuadro de Séneca, si el
       cuadro se abrió con «Enviar ▾» → «Por Séneca» de un documento del
       hito. js/seneca-cuadro.js lo usa para la línea "Adjunta este
       documento en Séneca: …" con su botón "Copiar el nombre". */
    documentoSeneca: function () { return documentoSenecaActual; },
    /* Fila 115: js/correo-cuadro.js avisa aquí en cuanto el correo ha
       salido de verdad, para que textoDeLaNota diga "enviado" y el
       recordatorio del PDF del hilo no salga de más. */
    marcarEnvioRealizado: function () { I.envioRealizado = true; },
    /* Monta sobre `boton` el mismo menú pequeño "Comunicar" (Correo /
       Séneca) que lleva la cabecera de la ficha, sin duplicar ese
       camino (fila 59, sección 7 del encargo). */
    montarBotonComunicar: function (boton, a, extra) {
      if (window.FichaMenus) FichaMenus.montar(boton, opcionesComunicar(a, extra));
    }
  };

  /* ---------- los botones dentro de la ficha del asunto ---------- */

  (function () {
    var actual = null;

    var nueva = U.envolver(App, 'App.abrirFicha', 'correo.js', function (comoEra) {
      return function (a, modo) {
        actual = a;
        I.modoDelAsunto = modo || 'abierto';
        comoEra(a, modo);
        poner();
      };
    });
    if (!nueva) return;

    /* "Correo" y "Mensaje Séneca" se juntan en un solo botón,
       "Comunicar" (18-sep-2026, fila 52, docs/CABECERA-DEL-ASUNTO.md,
       9): mismo menú pequeño que los tres puntos del nombre
       (js/ficha-menus.js). Entra ANTES del botón de Archivar/Reabrir
       (`.boton-principal`, siempre el último de la barra): este
       fichero pinta por su cuenta, en un `MutationObserver` que puede
       saltar después de que js/ficha-asunto.js ya haya puesto ese
       botón, así que no basta con `appendChild`. */
    function poner() {
      if (!actual) return;
      var caja = $('ficha-acciones');
      if (!caja || caja.querySelector('.boton-comunicar')) return;

      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'boton boton-comunicar';
      b.textContent = 'Comunicar';
      b.setAttribute('data-ayuda-clave', 'escribir-un-correo-o-un-mensaje');

      var principal = caja.querySelector('.boton-principal');
      if (principal) caja.insertBefore(b, principal); else caja.appendChild(b);

      FichaMenus.montar(b, opcionesComunicar(actual));
    }

    var pantalla = $('pantalla-asunto');
    if (pantalla && window.MutationObserver) {
      new MutationObserver(function () { poner(); })
        .observe(pantalla, { childList: true, subtree: true });
    }
  })();

})();
