/* ============================================================
   ayudas-tarea.js — las ayudas de una tarea de la guía (fila 923, docs/923-LA-TAREA-CON-SU-AYUDA.md).

   Una tarea de la guía de un tipo «lista de tareas» puede llevar una AYUDA: lo que la aplicación ya sabe hacer
   (recibir un documento, generarlo con una plantilla, añadirlo, ponerlo a la firma, registrarlo, enviarlo, llamar,
   copiarlo). Se guarda en la tarea, en la guía y (copiada) en el asunto:
     ayuda: { tipo, doc, plantilla, quien, sentido, aquien, via, espera, aquienEntrega, donde }   (desde la fila 942 se dicen «acciones» donde se leen)
   Aquí está el REGISTRO de ayudas y de preguntas: una ayuda nueva se añade aquí (nombre, línea, preguntas, botón y
   paso que la marca), sin tocar la pantalla. Nada del centro en el código: los cargos, las vías, las plantillas y los
   tipos de documento se leen de la aplicación. Lo que se pinta: js/ayudas-tarea-editor.js (en la guía) y
   js/ayudas-tarea-asunto.js (en el asunto). Una respuesta «Se elige en cada asunto» se pregunta al pulsar el botón y
   se guarda en `guionHecho[<tarea>].ayudaElegida`.
   La ayuda de un documento reutiliza las pruebas de js/tarea-papel.js con un recorrido de un solo paso (`soloPaso`).
   ============================================================ */
var AyudasTarea = (function () {

  var CADA = 'Se elige en cada asunto';
  var AQUIEN_LINEAS = {
    'Quien lo pide': 'Usa el contacto apuntado en «Lo pide» del asunto.',
    'Familia': 'Usa los tutores legales del alumno.',
    'Tutor/a del grupo': 'Usa el tutor o tutora que da el Centro de datos.'
  };

  function norm(t) { return U.normalizar(String(t || '')); }

  /* Fila 942: a quién se entrega o de quién se recoge. `id` es el de la lista de js/tarea-hecha-ventana.js (la persona que propone la ventana). */
  var PERSONAS_VENTANA = {
    'La persona del asunto': { id: 'tercero', linea: 'La ventana propone a la persona del asunto.' },
    'Familia': { id: 'tutor', linea: 'La ventana propone a los tutores legales.' },
    'Tutor/a del grupo': { id: 'tutorDocente', linea: 'La ventana propone al tutor o la tutora del grupo.' },
    'Dirección': { id: 'direccion', linea: 'La ventana propone a Dirección.' },
    'Jefatura de Estudios': { id: 'jefatura', linea: 'La ventana propone a Jefatura de Estudios.' },
    'Secretaría': { id: 'secretaria', linea: 'La ventana propone a Secretaría.' }
  };
  function sitiosElegibles() { try { return window.Sitios ? Sitios.opciones(Sitios.datos()) : []; } catch (e) { return []; } }
  function textoDeSitio(d) { return d && window.Sitios && typeof d === 'object' ? Sitios.textoDe(Sitios.datos(), d) : ''; }
  var NINGUNO = 'ninguno';   /* fila 944: «Comprobar» sin ningún dato que enseñar */
  /* Lo que se enseña de una respuesta (el sitio, con su nombre; lo demás, tal cual). */
  function textoDeRespuesta(campo, v) {
    if (campo === 'plantillaCorreo' && v && v !== CADA) return window.AvisarPorCorreo ? (AvisarPorCorreo.nombreDe(v) || 'plantilla que ya no está') : '';   /* fila 963 */
    if (campo === 'concepto' && v && v !== CADA) { var c = window.Precios ? Precios.concepto(Precios.datos(), v) : null; return c ? c.nombre : ''; }   /* fila 943 */
    if (Array.isArray(v)) return v.map(function (x) { return x === NINGUNO ? 'Ninguno' : x; }).join(', ');   /* fila 944: varios datos */
    return campo === 'donde' && v && typeof v === 'object' ? textoDeSitio(v) : String(v == null ? '' : v);
  }
  /* Lo que se guarda al elegir `texto` en la pregunta `campo`: el sitio, como { sitio, zona }; lo demás, el texto. */
  function valorGuardado(campo, texto) {
    if (campo !== 'donde' || texto === CADA || !window.Sitios) return texto;
    return Sitios.deTexto(Sitios.datos(), texto) || texto;
  }
  function lleno(v) { return Array.isArray(v) ? v.length > 0 : (v && typeof v === 'object' ? !!(v.sitio) : !!String(v == null ? '' : v).trim()); }
  function igualRespuesta(campo, a, b) { if (Array.isArray(a) || Array.isArray(b)) return JSON.stringify(a || null) === JSON.stringify(b || null); return campo === 'donde' && a && b && typeof a === 'object' && typeof b === 'object' ? Sitios.igualDonde(a, b) : a === b; }

  /* ---------- las preguntas ---------- */
  /* titulo: texto o función del tipo de ayuda; falta: lo que se dice si no está contestada; cada: admite «Se elige en cada
     asunto»; buscar: casilla que se busca escribiendo; opciones(ctx) → [{ valor, linea }]. */
  var PREGUNTAS = {
    doc: {
      campo: 'doc', falta: 'qué documento', buscar: true,
      titulo: function (tipo) { return { recibir: '¿Qué documento llega?', generar: '¿Qué documento se genera?', fuera: '¿Qué documento se añade?' }[tipo] || '¿De qué documento? (el de ese tipo que haya en el asunto)'; }
    },
    plantilla: {
      campo: 'plantilla', falta: 'la plantilla', cada: true, titulo: '¿Con qué plantilla?',
      opciones: function (ctx) { return (ctx.plantillas || []).map(function (p) { return { valor: p, linea: 'El botón «Generar» usa siempre esta plantilla.' }; }); },
      lineaCada: 'Al generar, la aplicación enseña las plantillas del tipo y eliges una.'
    },
    quien: {
      campo: 'quien', falta: 'quién firma', cada: true, titulo: '¿Quién lo firma?',
      opciones: function () {
        return RecorridoTipo.FIRMAS.filter(function (f) { return f !== 'Nadie'; }).map(function (f) {
          return { valor: f, linea: /visto bueno/i.test(f) ? 'Hacen falta dos firmas; la tarea se marca al llegar la segunda.' : 'Se espera y se reclama a ' + f + '; basta una firma.' };
        });
      },
      lineaCada: 'Al pulsar «Poner a la firma», la aplicación pregunta quién.'
    },
    sentido: {
      campo: 'sentido', falta: 'entrada o salida', titulo: '¿En qué libro?',
      opciones: function () {
        return [{ valor: 'Entrada', linea: 'El sello va arriba a la derecha; el robot abre el registro de entrada.' },
                { valor: 'Salida', linea: 'El sello va arriba a la izquierda; el robot abre el registro de salida.' }];
      }
    },
    aquien: {
      campo: 'aquien', falta: 'a quién', cada: true, titulo: '¿A quién?',
      opciones: function () { return RecorridoTipo.AQUIEN.map(function (q) { return { valor: q, linea: AQUIEN_LINEAS[q] || 'Usa el contacto de «' + q + '» del asunto.' }; }); },
      lineaCada: 'La aplicación lo pregunta al pulsar el botón.'
    },
    via: {
      campo: 'via', falta: 'por dónde', cada: true, titulo: '¿Por dónde?',
      opciones: function () {
        return RecorridoTipo.vias().map(function (v) {
          return { valor: v, linea: TareaPapel.viaEsCorreo(v) ? 'La aplicación prepara el correo con el PDF y apunta el envío sola.' :
            (RecorridoTipo.viaEsVentanilla(v) ? 'Se envía por la Ventanilla y se apunta solo al registrar la salida.' : 'Se hace fuera y aquí se pulsa «Marcar enviado».') };
        });
      },
      lineaCada: 'La aplicación pregunta la vía al pulsar «Enviar».'
    },
    /* Fila 942: Entregar y Recoger (a quién; los valores son los de PERSONAS_VENTANA) y Archivar (dónde; un sitio o zona de «Sitios»). */
    aquienEntrega: {
      campo: 'aquienEntrega', cada: true,
      falta: function (tipo) { return tipo === 'recoger' ? 'de quién se recoge' : 'a quién se entrega'; },
      titulo: function (tipo) { return tipo === 'recoger' ? '¿De quién se recoge?' : '¿A quién se entrega?'; },
      opciones: function () { return Object.keys(PERSONAS_VENTANA).map(function (v) { return { valor: v, linea: PERSONAS_VENTANA[v].linea }; }); },
      lineaCada: 'La ventana sale sin nadie propuesto y se elige al pulsar el botón.'
    },
    /* Fila 943: Cobrar (qué se cobra: el id de un concepto de la lista de precios de Ajustes, js/precios.js). Se busca escribiendo. */
    concepto: {
      campo: 'concepto', cada: true, falta: 'qué se cobra', titulo: '¿Qué se cobra?',
      opciones: function () { return []; },
      lineaCada: 'La ventana sale sin concepto y se busca escribiendo al cobrar.'
    },
    /* Fila 944: Rellenar datos del asunto (qué datos: nombres de dato, varios) y Comprobar (qué datos se enseñan: nombres, o «ninguno»). Se buscan escribiendo. */
    datos: { campo: 'datos', falta: 'qué datos', titulo: '¿Qué datos?', opciones: function () { return []; } },
    ver: { campo: 'ver', falta: 'qué datos se enseñan', titulo: '¿Qué datos se enseñan?', opciones: function () { return []; } },
    donde: {
      campo: 'donde', falta: 'dónde queda el papel', cada: true, titulo: '¿Dónde queda el papel?',
      opciones: function () { return sitiosElegibles().map(function (o) { return { valor: o.texto, linea: 'La ventana propone este sitio y se puede cambiar.' }; }); },
      lineaCada: 'La ventana sale sin sitio y se elige al archivar.'
    },
    /* Fila 963: Avisar por correo (qué plantilla de correo, sin documento adjunto; el id de la plantilla). Se busca escribiendo, con la línea de a quién va. */
    plantillaCorreo: {
      campo: 'plantillaCorreo', cada: true, falta: 'la plantilla de correo', titulo: '¿Con qué plantilla de correo?',
      opciones: function () { return []; },
      lineaCada: 'Al pulsar «Avisar», la ventana de correo sale con las plantillas del tipo para elegir una.'
    },
    /* Fila 971: «Avisar» por correo o por Séneca. Sin respuesta vale «Por correo» (las tareas de la fila 963). «Se elige en cada asunto» es el botón «Avisar ▾» con las dos. */
    viaAviso: {
      campo: 'viaAviso', falta: 'por dónde se avisa', titulo: '¿Por dónde?',
      opciones: function () { return [{ valor: 'Por correo', linea: 'El botón abre la ventana de correo.' }, { valor: 'Por Séneca', linea: 'El botón abre la ventana del mensaje de Séneca.' }, { valor: CADA, linea: 'El botón ofrece las dos.' }]; }
    },
    /* Fila 964: Abrir otro asunto (de qué tipo es el asunto que viene después: el nombre del tipo). Se busca escribiendo. */
    tipoNuevo: {
      campo: 'tipoNuevo', falta: 'de qué tipo es el asunto nuevo', titulo: '¿De qué tipo es el asunto nuevo?',
      opciones: function () { return []; }
    },
    espera: {
      campo: 'espera', falta: 'si se espera respuesta', titulo: '¿Después se espera respuesta?',
      opciones: function () { return [{ valor: 'No', linea: 'La tarea queda hecha y el asunto sigue.' }, { valor: 'Sí', linea: 'La tarea queda «Esperando a…» con un día para reclamar.' }]; }
    }
  };

  /* ---------- las ayudas ---------- */
  /* paso: el paso del recorrido del documento que la marca (sin paso, la marca otra cosa: la llamada, la copia). */
  /* bloque: 'doc' («Con un documento») o 'sin' («Sin documento») en la lista de «+ Acción». ventana: se hace con una ventana y no deja pasos de documento (fila 942). */
  var AYUDAS = [
    { id: 'recibir', bloque: 'doc', nombre: 'Recibir un documento', linea: 'La tarea espera un papel que llega y se marca sola al guardarlo en el asunto.', preguntas: ['doc'], boton: 'Añadir el que ha llegado', paso: 'recibido' },
    { id: 'generar', bloque: 'doc', nombre: 'Generar un documento con una plantilla', linea: 'La tarea ofrece «Generar» con la plantilla y se marca al crearlo.', preguntas: ['doc', 'plantilla'], boton: 'Generar', paso: 'generado' },
    { id: 'fuera', bloque: 'doc', nombre: 'Añadir documento', linea: 'Para lo que sale de Séneca o escribe otra persona. Se marca al añadirlo.', preguntas: ['doc'], boton: 'Añadir uno ya hecho', paso: 'generado' },
    { id: 'firma', bloque: 'doc', nombre: 'Poner a la firma', linea: 'El asunto queda esperando y la tarea se marca cuando vuelve firmado.', preguntas: ['doc', 'quien'], boton: 'Poner a la firma', paso: 'firmado' },
    { id: 'registrar', bloque: 'doc', nombre: 'Registrar', linea: 'Manda el apunte al robot de Séneca y se marca al llegar el sellado.', preguntas: ['doc', 'sentido'], boton: 'Registrar', paso: 'registrado' },
    { id: 'enviar', bloque: 'doc', nombre: 'Enviar', linea: 'Prepara el envío del documento y lo apunta en el Registro del asunto.', preguntas: ['doc', 'aquien', 'via', 'espera'], boton: 'Enviar', paso: 'enviado' },
    { id: 'copiar', bloque: 'doc', nombre: 'Copiar a otra carpeta', linea: 'Copia el documento registrado a una carpeta de fuera del asunto.', preguntas: ['doc'], boton: 'Copiar', paso: '' },
    { id: 'llamar', bloque: 'sin', nombre: 'Llamar', linea: 'Abre «Apuntar llamada» y se marca al apuntarla.', preguntas: ['aquien', 'espera'], boton: 'Apuntar la llamada', paso: '' },
    { id: 'peticion', bloque: 'sin', ventana: 'peticion', nombre: 'Recibir una petición de palabra', linea: 'Apunta quién vino, cuándo y qué pidió de palabra; se marca al apuntarlo.', preguntas: [], boton: 'Apuntar la petición', paso: '' },   /* fila 988 */
    { id: 'avisar', bloque: 'sin', nombre: 'Avisar', linea: 'Abre el correo o el mensaje de Séneca con la plantilla y se marca al salir el aviso.', preguntas: ['plantillaCorreo', 'viaAviso', 'espera'], boton: 'Avisar', paso: '' },   /* fila 963; fila 971: por correo o por Séneca */
    { id: 'abrirAsunto', bloque: 'sin', nombre: 'Abrir otro asunto', linea: 'Abre el asunto siguiente con la misma persona y deja los dos unidos.', preguntas: ['tipoNuevo'], boton: 'Abrir el asunto', paso: '' },   /* fila 964 */
    { id: 'grabar', bloque: 'sin', ventana: 'seneca', nombre: 'Grabar o cambiar datos', linea: 'Para lo que se hace en Séneca o en otro programa. Se marca al pulsar «Grabado».', preguntas: [], boton: 'Grabado', paso: '' },
    { id: 'rellenar', bloque: 'sin', datos: 'rellenar', nombre: 'Rellenar datos del asunto', linea: 'Pide los datos que se elijan dentro de la tarea y se marca cuando están todos puestos.', preguntas: ['datos'], boton: '', paso: '' },
    { id: 'comprobar', bloque: 'sin', datos: 'comprobar', nombre: 'Comprobar', linea: 'Enseña los datos que se eligen para compararlos con el papel, con «Está bien» y «Falta algo».', preguntas: ['ver'], boton: '', paso: '' },
    { id: 'entregar', bloque: 'sin', ventana: 'entregar', nombre: 'Entregar', linea: 'Apunta a quién se entrega y cuándo.', preguntas: ['aquienEntrega'], boton: 'Entregado', paso: '' },
    { id: 'recoger', bloque: 'sin', ventana: 'recoger', nombre: 'Recoger', linea: 'Apunta de quién se recoge y cuándo.', preguntas: ['aquienEntrega'], boton: 'Recogido', paso: '' },
    { id: 'publicar', bloque: 'sin', ventana: 'publicar', nombre: 'Publicar', linea: 'Apunta cuándo se publica y hasta cuándo está expuesto; ese día avisa en Inicio.', preguntas: [], boton: 'Publicado', paso: '' },
    { id: 'cobrar', bloque: 'sin', ventana: 'cobrado', nombre: 'Cobrar', linea: 'Propone el precio del concepto y apunta el cobro; se marca al pulsar «Cobrado».', preguntas: ['concepto'], boton: 'Cobrado', paso: '' },
    { id: 'pagar', bloque: 'sin', ventana: 'pagar', nombre: 'Pagar', linea: 'Apunta el importe pagado y cómo.', preguntas: [], boton: 'Pagado', paso: '' },
    { id: 'listadoPago', bloque: 'sin', soloTipo: 'listadoPago', nombre: 'Preparar el listado de pago', linea: 'Abre la tabla de los beneficiarios para hacer un listado en PDF; se marca al llegar a todos.', preguntas: [], boton: 'Preparar el listado', paso: '' },   /* fila 1033: solo en un tipo con `listadoPago` (js/listado-pago-datos.js) */
    { id: 'enviarListado', bloque: 'sin', soloTipo: 'listadoPago', nombre: 'Enviar el listado a Secretaría', linea: 'Abre el correo con el listado sin enviar; se marca al salir.', preguntas: [], boton: 'Enviar', paso: '' },   /* fila 1033 */
    { id: 'apuntarTransferencia', bloque: 'sin', soloTipo: 'listadoPago', nombre: 'Apuntar la transferencia', linea: 'Abre la ventana para apuntar una sola vez la fecha de la transferencia a todos los alumnos de un listado; se marca al llegar a todos.', preguntas: [], boton: 'Apuntar la fecha', paso: '' },   /* fila 1034 */
    { id: 'archivar', bloque: 'sin', ventana: 'archivar', nombre: 'Archivar', linea: 'Apunta dónde queda el papel original.', preguntas: ['donde'], boton: 'Archivado', paso: '' }
  ];

  function de(id) { return AYUDAS.filter(function (a) { return a.id === id; })[0] || null; }
  /* Fila 1033: las acciones que se ofrecen en «+ Acción» de ese asunto o tipo (las del listado de pago, solo en un tipo que lo lleva). */
  function disponibles(a) {
    var tipo = (a && ((a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo))) || '';
    var lleva = !!(window.ListadoPagoDatos && tipo && ListadoPagoDatos.configDe(tipo));
    return AYUDAS.filter(function (d) { return !d.soloTipo || (d.soloTipo === 'listadoPago' && lleva); });
  }
  function pregunta(campo) { return PREGUNTAS[campo] || null; }
  function tituloDe(campo, tipo) { var p = PREGUNTAS[campo]; return typeof p.titulo === 'function' ? p.titulo(tipo) : p.titulo; }

  /* Lo que ya estaba: lo que se marca por el documento (recibir y generar) no se marca por los documentos que el asunto ya tenía cuando
     la ayuda llegó a él. Se apunta en el asunto, no en la guía (la guía es de todos los asuntos del tipo): `guionHecho[<tarea>].ayudaBase = { doc, n }`. */
  function seMarcaPorDocumento(ay) { var d = ay && de(ay.tipo); return !!(d && (d.paso === 'recibido' || d.paso === 'generado') && ay.doc); }

  /* Dentro de un cambio de `Hitos.cambiar`: apunta en el hito `h` cuántos documentos del tipo había cuando la ayuda de cada tarea llegó
     (o cuando cambió su documento). Devuelve true si ha cambiado algo. */
  function anotarBase(a, h) {
    var cambio = false;
    if (!a || !h) return false;
    h.guionHecho = h.guionHecho || {};
    (h.guionPropio || []).forEach(function (x) {
      var e = h.guionHecho[x.id];
      if (e && (e.hecho || e.noaplica)) return;
      if (!seMarcaPorDocumento(x.ayuda)) { if (e && e.ayudaBase) { delete e.ayudaBase; cambio = true; } return; }
      if (e && e.ayudaBase && e.ayudaBase.doc === x.ayuda.doc) return;
      e = h.guionHecho[x.id] = e || {};
      e.ayudaBase = { doc: x.ayuda.doc, n: documentosDe(a, x.ayuda.doc).length };
      cambio = true;
    });
    return cambio;
  }
  /* Función pura sobre la tarea del asunto (con `ayudaBase` de su `guionHecho`). */
  function yaEstaba(a, g) {
    var ay = g && g.ayuda, b = g && g.ayudaBase;
    return !!(seMarcaPorDocumento(ay) && b && b.doc === ay.doc && documentosDe(a, ay.doc).length <= b.n);
  }
  function sinBase(g) { var ay = g && g.ayuda, b = g && g.ayudaBase; return seMarcaPorDocumento(ay) && !(b && b.doc === ay.doc); }

  /* La huella de lo que hay en el asunto para una tarea con ayuda: los documentos del tipo y los pasos hechos. */
  function huella(a, g) {
    var est = window.TareaPapel ? TareaPapel.estado(a, g) : { pasos: [] };
    return documentosDe(a, (g.ayuda && g.ayuda.doc) || '').sort().join(',') + '|' + (est.pasos || []).map(function (p) { return p.k + (p.hecho ? '+' : '-'); }).join(',');
  }
  function nueva(tipo) { return { tipo: tipo }; }   /* sin ninguna respuesta: la aplicación no adelanta nada */

  /* Función pura. La primera pregunta sin contestar, escrita para «Falta: …»; '' si está completa. */
  function falta(ay) {
    var d = ay && de(ay.tipo);
    if (!d) return 'la acción';
    for (var i = 0; i < d.preguntas.length; i++) {
      var q = d.preguntas[i];
      if (q === 'viaAviso') continue;   /* fila 971: sin contestar vale «Por correo» */
      if (!lleno(ay[q])) { var f = PREGUNTAS[q].falta; return typeof f === 'function' ? f(ay.tipo) : f; }
    }
    return '';
  }

  /* Función pura. «Registrar en Séneca · CERTIFICADO · Salida». */
  function resumen(ay) {
    var d = ay && de(ay.tipo);
    if (!d) return '';
    var p = [d.nombre];
    ['doc', 'plantilla', 'quien', 'sentido', 'aquien', 'via', 'aquienEntrega', 'donde', 'concepto', 'plantillaCorreo', 'viaAviso', 'tipoNuevo', 'datos', 'ver'].forEach(function (q) {
      if (d.preguntas.indexOf(q) !== -1 && lleno(ay[q])) p.push(ay[q] === CADA ? 'se elige en cada asunto' : textoDeRespuesta(q, ay[q]));
    });
    if (ay.espera === 'Sí') p.push('después se espera');
    return p.join(' · ');
  }

  /* Fila 971: por dónde sale el aviso de una tarea «Avisar»: 'correo' (sin respuesta, como antes), 'seneca' o 'cada' (el botón ofrece las dos). */
  function viaAvisoDe(ay) { var v = ay && ay.viaAviso; return v === 'Por Séneca' ? 'seneca' : (v === CADA ? 'cada' : 'correo'); }

  /* Fila 942: la acción de ventana de una acción (seneca, entregar, recoger, publicar, pagar, archivar) o ''. */
  /* Fila 944: 'rellenar' o 'comprobar' si la acción trabaja con datos del asunto (sin ventana ni botón propio), si no ''. */
  function datosDe(ay) { var d = ay && de(ay.tipo); return (d && d.datos) || ''; }
  function ventanaDe(ay) { var d = ay && de(ay.tipo); return (d && d.ventana) || ''; }

  /* Función pura. ¿Se hace con un documento del asunto (y se marca por el recorrido de ese documento)? */
  function conDocumento(ay) { var d = ay && de(ay.tipo); return !!(d && d.paso); }

  /* La ayuda de la tarea del asunto con lo que se eligió en este asunto en lugar de «Se elige en cada asunto». */
  function efectiva(g) {
    var ay = g && g.ayuda;
    if (!ay) return null;
    var e = g.ayudaElegida || {}, r = Object.assign({}, ay);
    ['plantilla', 'quien', 'aquien', 'via', 'plantillaCorreo'].forEach(function (q) { if (r[q] === CADA && e[q]) r[q] = e[q]; });
    return r;
  }

  /* Función pura. Lo que todavía se pregunta en este asunto: [campo] de lo que está en «Se elige en cada asunto» sin elegir. */
  function porElegir(g) {
    var ay = efectiva(g), d = ay && de(ay.tipo);
    if (!d) return [];
    return d.preguntas.filter(function (q) { return PREGUNTAS[q].cada && ay[q] === CADA; });
  }

  /* El recorrido de un solo paso que usa js/tarea-papel.js para sacar el estado de la tarea. */
  function recorridoDe(g) {
    var ay = efectiva(g), d = ay && de(ay.tipo);
    var r = { entra: false, devuelve: false, firma: 'Nadie', registro: false, registroSalida: false, envia: false, aquien: '', via: '', soloPaso: d ? d.paso : '' };
    if (!d) return r;
    if (d.id === 'recibir') r.entra = true;
    else if (d.id === 'firma') r.firma = (ay.quien && ay.quien !== CADA) ? ay.quien : 'Dirección';
    else if (d.id === 'registrar') {
      r.entra = true; r.devuelve = true;
      if (ay.sentido === 'Salida') { r.registroSalida = true; r.soloPaso = 'registradoSalida'; } else r.registro = true;
    } else if (d.id === 'enviar') { r.envia = true; r.aquien = ay.aquien === CADA ? '' : ay.aquien || ''; r.via = ay.via === CADA ? '' : ay.via || ''; }
    return r;
  }

  /* Los números de documento del asunto cuyo tipo es el de la ayuda. */
  function documentosDe(a, doc) {
    var f = (window.TareaPapel && TareaPapel.fichaDe(a)) || {}, docs = f.documentos || {};
    return Object.keys(docs).filter(function (n) { return docs[n] && norm(docs[n].tipo) === norm(doc); });
  }

  /* El documento de la tarea: el elegido; si no, el único de ese tipo que haya en el asunto. { numero, varios } */
  function documentoDe(a, g) {
    var ay = g.ayuda, ya = g.papelDoc && g.papelDoc.numero;
    if (ya) return { numero: ya, varios: [] };
    if (!ay || !ay.doc) return { numero: '', varios: [] };
    var lista = documentosDe(a, ay.doc);
    return { numero: lista.length === 1 ? lista[0] : '', varios: lista.length > 1 ? lista : [] };
  }

  /* El papelDoc con el documento ya resuelto, para sacar el estado. */
  function papelDocDe(a, g) {
    var p = g.papelDoc || {};
    if (p.numero) return p;
    var n = documentoDe(a, g).numero;
    /* Recibir, generar y añadir solo necesitan que haya uno: con varios del tipo no se pregunta cuál (cuenta el último). */
    if (!n && seMarcaPorDocumento(g.ayuda)) { var l = documentosDe(a, g.ayuda.doc); n = l[l.length - 1] || ''; }
    return n ? Object.assign({}, p, { numero: n }) : p;
  }

  /* El documento de la tarea, para agrupar: el tipo de la ayuda o '' si no trata de un documento. */
  function docDeAgrupar(g) { var ay = g && g.ayuda; return ay && ay.doc && (conDocumento(ay) || ay.tipo === 'copiar') ? ay.doc : ''; }

  /* Las plantillas del tipo de asunto para un tipo de documento (nombres). Lee de `_GESTOR/PLANTILLAS`. */
  async function plantillasDe(a, doc) {
    if (!window.PlantillasDocumento) return [];
    try { return (await PlantillasDocumento.plantillasDelAsunto(a)).filter(function (p) { return !doc || norm(p.tipoDocumento) === norm(doc); }).map(function (p) { return p.nombre; }); }
    catch (e) { return []; }
  }

  /* Los tipos de documento del centro. */
  function tiposDeDocumento() { return ((window.App && App.E && App.E.tiposDocumento) || []).slice().sort(function (x, y) { return x.localeCompare(y, 'es'); }); }

  return {
    CADA: CADA, NINGUNO: NINGUNO, datosDe: datosDe, AYUDAS: AYUDAS, disponibles: disponibles, PREGUNTAS: PREGUNTAS, PERSONAS_VENTANA: PERSONAS_VENTANA, ventanaDe: ventanaDe, valorGuardado: valorGuardado, textoDeRespuesta: textoDeRespuesta,
    viaAvisoDe: viaAvisoDe, lleno: lleno, igualRespuesta: igualRespuesta, de: de, pregunta: pregunta, tituloDe: tituloDe, nueva: nueva, falta: falta, resumen: resumen,
    conDocumento: conDocumento, efectiva: efectiva, porElegir: porElegir, recorridoDe: recorridoDe, documentoDe: documentoDe, papelDocDe: papelDocDe,
    documentosDe: documentosDe, anotarBase: anotarBase, yaEstaba: yaEstaba, sinBase: sinBase, huella: huella, docDeAgrupar: docDeAgrupar, plantillasDe: plantillasDe, tiposDeDocumento: tiposDeDocumento
  };
})();
window.AyudasTarea = AyudasTarea;
