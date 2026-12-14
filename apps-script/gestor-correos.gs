/* PARA ACTUALIZARLO: abre https://script.google.com, proyecto
   "Gestor - Correos", borra todo el contenido del fichero de código y
   pega este entero. Guarda y ejecuta una vez prepararTodo().

   17-sep-2026: guarda la matrícula (Message-ID) de cada mensaje, y
   sigue los hilos también por matrícula, no solo por identificador de
   hilo (docs/CORREO-EN-DOS-BUZONES.md, fila 18 de la cola). Si esta
   fecha no está en la copia pegada en script.google.com, está vieja.

   17-sep-2026 (más tarde), fila 21, docs/GRUPOS-DE-PERSONAS.md: los
   destinatarios que vienen de un grupo van en copia oculta (`cco` del
   encargo), nunca en «Para». Si el correo no lleva a nadie en «Para»
   pero sí lleva `cco`, se pone como «Para» la propia cuenta de quien
   ejecuta el script: Gmail no admite un borrador sin nadie ahí, y es
   lo que hace todo el mundo con un envío en copia oculta.

   24-sep-2026: encuentra la carpeta GESTOR-BANDEJA aunque esté dentro
   de otra carpeta, no solo en la raíz de «Mi unidad». Sin esto, los
   borradores con documentos se quedaban en "Borrador en camino".

   24-sep-2026 (más tarde), fila 115, docs/ENVIAR-DESDE-EL-ASUNTO.md:
   la aplicación web (doPost) manda el correo EN EL MOMENTO, llamada
   directamente por el Gestor de Asuntos desde el cuadro de Correo. Se
   acabó la carpeta intermedia de "mandar documentos por correo": los
   encargos se quedaban sin recoger (comprobado el 24-sep-2026), y
   Francisco tenía que irse del asunto a buscar el borrador a Gmail.
   `mandarBorradores()` se queda tal cual, sin uso, por si quedara
   algún encargo `.envio.json` antiguo suelto en la bandeja; no se
   borra para no perder ese camino de rescate.

   24-sep-2026 (tarde), fila 117, docs/ENVIO-CUENTA-DEL-SCRIPT.md:
   la cuenta propia sale de getEffectiveUser() (la que ejecuta el
   script, «Ejecutar como: Yo»), no de getActiveUser(), que llega vacía
   con acceso «Cualquier usuario» y dejaba «Probar» en «No hay ningún
   destinatario». prepararEnvio() ya no da la dirección /dev: da la
   clave sola y dice de dónde copiar la dirección /exec.

   24-sep-2026 (noche), fila 130, docs/GUARDAR-Y-ENVIAR-SIN-SORPRESAS.md:
   un correo no sale dos veces. La aplicación manda un identificador de
   envío (`idEnvio`); si llega otra vez el mismo (se cortó la red después
   de enviar y se volvió a pulsar), no se envía de nuevo: se contesta
   como si hubiera salido bien, con `yaEnviado: true`. Se recuerda 6 horas
   (CacheService). Una petición sin identificador se envía como siempre.
   Versión del script: VERSION_SCRIPT, más abajo.

   23-oct-2026, fila 441, docs/CONTESTAR-CON-NUESTRO-ASUNTO.md: el correo
   sale con el asunto escrito en el cuadro de Correo. Si es el del hilo
   (sin «Re:», mayúsculas ni espacios de más) y los destinatarios ya
   estaban en él, dentro de la conversación; si no, correo nuevo con ese
   asunto (su hilo queda enganchado al asunto de la app como cualquier
   envío). Si esta fecha no está en la copia pegada, está vieja.

   21-oct-2026, fila 411, docs/CORREO-DESDE-LA-CUENTA-COMUN.md: el Gestor
   recoge y envía solo desde la cuenta común de Administración. Todo
   correo lleva el nombre de remitente que manda la app
   (`nombreRemitente`, opción `name` de Gmail); cada respuesta del script
   dice con qué cuenta trabaja (`cuenta`); y una respuesta dentro de un
   hilo guardado desde otro buzón busca ese hilo por `rfc822msgid:`
   con las `matriculas` que manda la app.

   26-sep-2026, fila 178, docs/CORREO-VERSIONES-Y-LIMPIEZA.md: la memoria
   de un `idEnvio` ya no dura solo 6 horas (el máximo de CacheService):
   además se apunta en `PropertiesService.getScriptProperties()`,
   agrupado por día (`enviados-AAMMDD` → lista de identificadores), y los
   grupos de más de 60 días se borran en cada pasada del disparador
   (`recogerCorreos`). Antes de enviar se mira primero la caché y, si no
   está, esos grupos. Si esta fecha no está en la copia pegada en
   script.google.com, está vieja: vuelve a pegarla (Ajustes → Enviar
   correo, en el Gestor de Asuntos).

   27-sep-2026, fila 210, docs/HILO-SIN-REPETIR.md: el HILO en PDF va
   del mensaje más nuevo al más antiguo, y cada mensaje sale sin el
   trozo citado de los anteriores (`soloLoNuevo`). `guardarHilo` ya no
   repite los adjuntos de los mensajes que un hilo seguido ya había
   guardado: solo los del mensaje `desde` en adelante.
   23-oct-2026, fila 440, docs/TODO-EL-CORREO-ENTRA.md: todo correo que
   recibe la cuenta común entra solo en «Ha llegado», sin etiquetas,
   desde el momento en que esta versión corre por primera vez (se apunta
   en la propiedad `arranque-bandeja` y no cambia). Quedan fuera el spam,
   la papelera y lo que envía la propia cuenta. La etiqueta GESTOR sigue
   sirviendo para traer un correo antiguo. Si esta fecha no está en la
   copia pegada en script.google.com, está vieja.

   28-oct-2026, fila 480, docs/CORREO-SE-QUEDA-EN-RECIBIDOS.md: el script
   ya NO archiva lo que recoge. El correo se queda en recibidos, sin leer,
   con la etiqueta «En la app» (antes «GESTOR/Hecho»). Lo leído / archivado
   lo decide la app con órdenes a `doPost` (`accion: 'gmail'`): leído al
   meterlo en un asunto, leído y archivado al descartarlo, archivado al
   archivar su asunto y de vuelta a recibidos al reabrirlo. La consulta de
   recibidos mira solo lo posterior a la última vuelta buena (menos una
   hora) para no leer cada minuto los hilos ya recogidos. Si esta fecha no
   está en la copia pegada en script.google.com, está vieja.
   ============================================================
   Gestor de Asuntos — recogida de correos y envío desde el asunto
   Google Apps Script, en la cuenta g.educaand.es

   La recogida de correos (ETIQUETA GESTOR, GESTOR-BANDEJA en Drive) no
   se ejecuta desde la web: es una copia de lo que hay pegado en
   script.google.com. Si se cambia aquí, hay que volver a pegarlo allí.

   El ENVÍO (doPost) sí se ejecuta desde la web: es la aplicación web
   que el Gestor de Asuntos llama directamente al pulsar "Confirmar y
   enviar" en el cuadro de Correo. Hace falta implementarla (Ajustes →
   Enviar correo, en la propia aplicación, explica los pasos) y pegar
   aquí el código cada vez que cambie.

   Qué hace, cada minuto (recogerCorreos, con el disparador puesto por
   prepararTodo):

   1. Mira los correos que tengan la etiqueta GESTOR (para traer a mano
      un correo antiguo).
   2. De cada uno guarda una ficha en la carpeta GESTOR-BANDEJA de
      Drive: remitente, fecha, asunto, texto y direcciones.
   3. Guarda también el hilo en PDF y sus documentos adjuntos.
   4. Le quita la etiqueta GESTOR y le pone «En la app», para no volver
      a recogerlo. NO lo archiva (fila 480): se queda en recibidos; la
      app lo marca leído / lo archiva / lo devuelve a recibidos con sus
      órdenes (doPost, `accion: 'gmail'`).
   5. Después lee seguidos.json, que escribe el Gestor de Asuntos con
      los hilos que ya están enganchados a un asunto. De esos hilos ya
      no hay etiqueta que valga: se miran uno por uno y, si han crecido,
      se recogen otra vez. Así entran las respuestas del tercero y
      también los correos que manda Francisco desde Gmail.
   6. Por último (fila 440) recoge, sin etiqueta, todo hilo con algún
      mensaje RECIBIDO después de la fecha de arranque que todavía no
      se haya recogido (`recogerLoQueLlega`). Salta los hilos que ya
      están en seguidos.json y los mensajes que envía la propia cuenta.

   El Gestor de Asuntos lee esa carpeta en js/bandeja-correos.js.
   Este script no crea carpetas de asuntos ni toca nada del centro.
   ============================================================ */

var ETIQUETA = 'GESTOR';
var ETIQUETA_HECHO = 'En la app';
var ETIQUETA_VIEJA = 'GESTOR/Hecho';   /* fila 480: se migra a «En la app» y se borra */
var CARPETA = 'GESTOR-BANDEJA';
var FICHERO_SEGUIDOS = 'seguidos.json';
var MAX_POR_VUELTA = 20;
var MAX_SEGUIDOS_POR_VUELTA = 40;
var MAX_LETRAS_TEXTO = 6000;
var MAX_ENCARGOS_POR_VUELTA = 20;
var MAX_BYTES_ENVIO = 20 * 1024 * 1024;
var PROPIEDAD_CLAVE = 'clave-envio';

/* Fila 440: desde cuándo entra todo el correo de la cuenta común
   (milisegundos, se apunta la primera vez y no cambia) y, por hilo, la
   fecha del mensaje más nuevo que ya se recogió ('recogido:<id>'). */
var PROPIEDAD_ARRANQUE = 'arranque-bandeja';
var PREFIJO_RECOGIDO = 'recogido:';
var DIAS_RECORDAR_RECOGIDO = 90;

/* Fila 480: cuándo terminó la última vuelta buena (milisegundos), el
   hecho de que la app ya puso al día lo archivado desde el 23-oct, y desde
   cuándo se espera esa puesta al día antes de migrar la etiqueta vieja. */
var PROPIEDAD_ULTIMA_VUELTA = 'ultima-vuelta-buena';
var PROPIEDAD_PUESTA_AL_DIA = 'puesta-al-dia-hecha';
var PROPIEDAD_ESPERA_MIGRAR = 'migracion-etiqueta-desde';
var PROPIEDAD_MIGRADA = 'migracion-etiqueta-hecha';
var DIAS_ESPERAR_PUESTA_AL_DIA = 7;
var MAX_MIGRADOS_POR_VUELTA = 100;
var MAX_ORDENES_POR_LLAMADA = 40;

/* Fila 178: memoria permanente de los `idEnvio` ya mandados, agrupados
   por día de envío ('enviados-AAMMDD' -> JSON con la lista de ids),
   en PropertiesService (no caduca como CacheService, que solo aguanta
   6 horas). Se limpian los grupos de más de DIAS_RECORDAR_ENVIO_PERMANENTE
   días en cada pasada de recogerCorreos. */
var PREFIJO_ENVIADOS = 'enviados-';
var DIAS_RECORDAR_ENVIO_PERMANENTE = 60;

/* ---------- lo que hay que ejecutar una sola vez ---------- */

function prepararTodo() {
  fechaDeArranque();
  etiqueta(ETIQUETA);
  etiqueta(ETIQUETA_HECHO);
  var carpeta = carpetaBandeja();
  apuntarEsperaDeMigracion();

  var puestos = ScriptApp.getProjectTriggers();
  for (var i = 0; i < puestos.length; i++) {
    if (puestos[i].getHandlerFunction() === 'recogerCorreos') {
      ScriptApp.deleteTrigger(puestos[i]);
    }
  }
  ScriptApp.newTrigger('recogerCorreos').timeBased().everyMinutes(1).create();

  Logger.log('Listo. Etiquetas creadas, carpeta ' + carpeta.getName() +
             ' preparada, y revisión cada minuto. Para el ENVÍO, implementa esto como ' +
             'aplicación web (Implementar → Nueva implementación) y ejecuta prepararEnvio().');
}

/* Se ejecuta una sola vez, después de haber implementado el proyecto
   como aplicación web (paso 3 de Ajustes → Enviar correo, en el
   Gestor de Asuntos). Crea la clave si no existe y la deja en el
   registro de ejecución. getUrl(), ejecutado desde el editor, da la
   dirección de pruebas (/dev), que solo funciona con la sesión del
   dueño abierta: esa no se da nunca. La buena se copia de «Implementar
   → Gestionar implementaciones» (termina en /exec). */
function prepararEnvio() {
  var propiedades = PropertiesService.getScriptProperties();
  var clave = propiedades.getProperty(PROPIEDAD_CLAVE);
  if (!clave) {
    clave = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    propiedades.setProperty(PROPIEDAD_CLAVE, clave);
  }
  var url = '';
  try { url = ScriptApp.getService().getUrl() || ''; } catch (e) { url = ''; }
  if (/\/exec$/.test(url)) {
    Logger.log('Pega esto en el Gestor de Asuntos, en Ajustes → Enviar correo: ' + url + '?k=' + clave);
    return;
  }
  Logger.log('Clave: ' + clave);
  Logger.log('Copia la URL de Implementar → Gestionar implementaciones (termina en /exec), y pégala ' +
    'en Ajustes → Enviar correo; añade al final ?k=' + clave);
}

/* ---------- la vuelta de cada minuto ---------- */

function recogerCorreos() {
  try { limpiarEnviosViejos(); } catch (e) { Logger.log('No he podido limpiar enviados-*: ' + e.message); }
  var arranque = fechaDeArranque();
  var inicioVuelta = new Date().getTime();
  var pendiente = etiqueta(ETIQUETA);
  var hecho = etiqueta(ETIQUETA_HECHO);
  var carpeta = carpetaBandeja();
  try {
    apuntarEsperaDeMigracion();
    var hilos = pendiente.getThreads(0, MAX_POR_VUELTA);

    for (var i = 0; i < hilos.length; i++) {
      var hilo = hilos[i];
      try {
        guardarHilo(hilo, carpeta, null, 0);
        apuntarRecogido(hilo, hilo.getMessages());
        hilo.removeLabel(pendiente);
        hilo.addLabel(hecho);   /* fila 480: se queda en recibidos, sin tocar lo leído */
      } catch (e) {
        Logger.log('No he podido guardar "' + hilo.getFirstMessageSubject() + '": ' + e.message);
      }
    }

    var seguidos = leerSeguidos(carpeta);
    seguirHilosConocidos(carpeta, seguidos);
    try { recogerLoQueLlega(carpeta, arranque, seguidos, MAX_POR_VUELTA - hilos.length); }
    catch (e) { Logger.log('No he podido recoger lo que llega: ' + e.message); }
    try { limpiarRecogidosViejos(); } catch (e) { Logger.log('No he podido limpiar recogido:*: ' + e.message); }
    try { migrarEtiquetaVieja(); } catch (e) { Logger.log('No he podido migrar la etiqueta vieja: ' + e.message); }
    PropertiesService.getScriptProperties().setProperty(PROPIEDAD_ULTIMA_VUELTA, String(inicioVuelta));   /* fila 480: solo si la vuelta ha llegado hasta aquí sin error */
  } finally {
    escribirLatido(carpeta);   /* fila 336: la señal de que esta vuelta se ha hecho, haya habido correos o no */
  }
}

/* ---------- todo lo que llega a la cuenta común (fila 440) ----------

   Un hilo se recoge cuando tiene un mensaje RECIBIDO (no escrito por la
   propia cuenta, ni borrador) más nuevo que el corte: la fecha de
   arranque o, si es más nueva, la del último mensaje que ya se recogió
   de ese hilo. Así no depende de ninguna etiqueta, y una respuesta a un
   correo ya descartado vuelve a entrar. Quedan fuera el spam y la
   papelera (Gmail no los busca) y los hilos que ya viven en un asunto
   (seguidos.json), que entran por seguirHilosConocidos. */

function fechaDeArranque() {
  var propiedades = PropertiesService.getScriptProperties();
  var guardada = parseInt(propiedades.getProperty(PROPIEDAD_ARRANQUE) || '0', 10);
  if (guardada) return guardada;
  var ahoraMs = new Date().getTime();
  propiedades.setProperty(PROPIEDAD_ARRANQUE, String(ahoraMs));
  return ahoraMs;
}

function ultimoRecogido(id) {
  return parseInt(PropertiesService.getScriptProperties().getProperty(PREFIJO_RECOGIDO + id) || '0', 10) || 0;
}

/* Apunta la fecha del mensaje más nuevo del hilo (recibido o enviado):
   lo que llegue después de ella es nuevo. */
function apuntarRecogido(hilo, mensajes) {
  var maximo = 0;
  for (var i = 0; i < mensajes.length; i++) {
    var t = mensajes[i].getDate().getTime();
    if (t > maximo) maximo = t;
  }
  if (maximo) PropertiesService.getScriptProperties().setProperty(PREFIJO_RECOGIDO + hilo.getId(), String(maximo));
}

function hayRecibidoNuevo(mensajes, corte) {
  var mia = String(miCorreo() || '').toLowerCase();
  for (var i = 0; i < mensajes.length; i++) {
    var m = mensajes[i];
    if (typeof m.isDraft === 'function' && m.isDraft()) continue;
    if (mia && quien(m.getFrom()).correo === mia) continue;
    if (m.getDate().getTime() > corte) return true;
  }
  return false;
}

/* ¿Este hilo ya está enganchado a un asunto? Por identificador de hilo
   y por matrícula, como hiloDeSeguido. */
function hiloYaSeguido(hilo, mensajes, seguidos) {
  var id = hilo.getId();
  var matriculasSeguidas = {};
  for (var i = 0; i < seguidos.length; i++) {
    var s = seguidos[i] || {};
    if (s.id && s.id === id) return true;
    var ms = s.matriculas || [];
    for (var j = 0; j < ms.length; j++) if (ms[j]) matriculasSeguidas[String(ms[j]).replace(/[<>\s]/g, '').toLowerCase()] = true;
  }
  for (var k = 0; k < mensajes.length; k++) {
    var m = matricula(mensajes[k]);
    if (m && matriculasSeguidas[m]) return true;
  }
  return false;
}

function recogerLoQueLlega(carpeta, arranque, seguidos, hueco) {
  if (hueco <= 0) return 0;
  var hecho = etiqueta(ETIQUETA_HECHO);
  var desde = Math.floor(arranque / 1000);
  /* Fila 480: los hilos recogidos se quedan en recibidos semanas, así que
     la consulta de recibidos solo mira lo posterior a la última vuelta
     buena (menos una hora, por si Gmail tarda), nunca antes del arranque.
     `after:` encuentra los hilos con algún mensaje posterior: una
     respuesta nueva entra, lo quieto no se vuelve a leer. */
  var desdeBandeja = Math.max(desde, Math.floor(ultimaVueltaBuena() / 1000) - 3600);
  var sinEtiqueta = '-label:' + nombreEnBusqueda(ETIQUETA_HECHO) + ' -label:' + nombreEnBusqueda(ETIQUETA_VIEJA);
  var consultas = [
    /* En la bandeja de entrada: lo nuevo y las respuestas a lo ya recogido. */
    'in:inbox -from:me after:' + desdeBandeja,
    /* Fuera de ella (alguien lo archivó antes de que pasara el script) y sin recoger todavía. */
    '-in:inbox -in:spam -in:trash ' + sinEtiqueta + ' -from:me after:' + desde
  ];
  var vistos = {};
  var recogidos = 0;
  for (var c = 0; c < consultas.length && recogidos < hueco; c++) {
    var encontrados = GmailApp.search(consultas[c], 0, MAX_POR_VUELTA * 2);
    for (var i = 0; i < encontrados.length && recogidos < hueco; i++) {
      var hilo = encontrados[i];
      var id = hilo.getId();
      if (vistos[id]) continue;
      vistos[id] = true;
      try {
        var mensajes = hilo.getMessages();
        var corte = Math.max(arranque, ultimoRecogido(id));
        /* Un hilo que ya lleva «En la app» pero cuyo 'recogido:<id>' se olvidó (a los 90 días) no
           entra otra vez sin un mensaje recibido reciente. */
        if (!ultimoRecogido(id) && llevaEtiqueta(hilo, ETIQUETA_HECHO)) {
          corte = Math.max(corte, new Date().getTime() - DIAS_RECORDAR_RECOGIDO * 86400000);
        }
        if (!hayRecibidoNuevo(mensajes, corte)) continue;
        if (hiloYaSeguido(hilo, mensajes, seguidos)) continue;
        guardarHilo(hilo, carpeta, null, 0);
        apuntarRecogido(hilo, mensajes);
        recogidos++;
        hilo.addLabel(hecho);   /* fila 480: se queda en recibidos, sin leer */
      } catch (e) {
        Logger.log('No he podido recoger "' + hilo.getFirstMessageSubject() + '": ' + e.message);
      }
    }
  }
  return recogidos;
}

function ultimaVueltaBuena() {
  return parseInt(PropertiesService.getScriptProperties().getProperty(PROPIEDAD_ULTIMA_VUELTA) || '0', 10) || 0;
}

/* Gmail busca una etiqueta con espacios o barras poniendo guiones: «En la app» -> En-la-app. */
function nombreEnBusqueda(nombre) {
  return String(nombre).replace(/[\/\s]/g, '-');
}

function llevaEtiqueta(hilo, nombre) {
  var etiquetas = hilo.getLabels();
  for (var i = 0; i < etiquetas.length; i++) if (etiquetas[i].getName() === nombre) return true;
  return false;
}

/* ---------- de GESTOR/Hecho a «En la app» (fila 480) ----------

   Apps Script no renombra una etiqueta: se crea «En la app», se pone a cada
   hilo que lleva GESTOR/Hecho (por tandas) y, al quedar vacía, se borra la
   vieja. Espera a que la app haya puesto al día lo archivado desde el 23-oct
   (necesita GESTOR/Hecho para saber qué devolver a recibidos) o, si en
   DIAS_ESPERAR_PUESTA_AL_DIA días no llega, lo hace igual. */

function apuntarEsperaDeMigracion() {
  var propiedades = PropertiesService.getScriptProperties();
  if (!propiedades.getProperty(PROPIEDAD_ESPERA_MIGRAR)) propiedades.setProperty(PROPIEDAD_ESPERA_MIGRAR, String(new Date().getTime()));
}

function migrarEtiquetaVieja() {
  var propiedades = PropertiesService.getScriptProperties();
  if (propiedades.getProperty(PROPIEDAD_MIGRADA)) return;
  var desde = parseInt(propiedades.getProperty(PROPIEDAD_ESPERA_MIGRAR) || '0', 10) || 0;
  var puestaAlDia = !!propiedades.getProperty(PROPIEDAD_PUESTA_AL_DIA);
  var vencida = desde && new Date().getTime() - desde > DIAS_ESPERAR_PUESTA_AL_DIA * 86400000;
  if (!puestaAlDia && !vencida) return;
  var vieja = GmailApp.getUserLabelByName(ETIQUETA_VIEJA);
  if (!vieja) { propiedades.setProperty(PROPIEDAD_MIGRADA, '1'); return; }
  var nueva = etiqueta(ETIQUETA_HECHO);
  var hilos = vieja.getThreads(0, MAX_MIGRADOS_POR_VUELTA);
  for (var i = 0; i < hilos.length; i++) {
    hilos[i].addLabel(nueva);
    hilos[i].removeLabel(vieja);
  }
  if (hilos.length < MAX_MIGRADOS_POR_VUELTA) {
    vieja.deleteLabel();
    propiedades.setProperty(PROPIEDAD_MIGRADA, '1');
  }
}

/* ---------- órdenes de la app sobre Gmail (fila 480) ----------

   doPost con accion: 'gmail' y la misma clave que el envío:

     { accion: 'gmail',
       ordenes: [ { id, matriculas, leido: true, bandeja: 'archivar' | 'recibidos' } ],
       ponerAlDia: [ { id, matriculas } ], ultima: true }

   Contesta { ok: true, resultados: { <id>: 'hecho' | 'noEsta' | 'error' }, ponerAlDia: <cuántos movidos> }.
   `noEsta`: el hilo no aparece ni por id ni por matrícula (no tiene arreglo: la app lo da por hecho).
   `recibidos` solo mueve un hilo con algún mensaje recibido (no escrito por la propia cuenta).
   No pasa por enviarUnaVez ni por su candado: no envía nada. */

function tieneMensajeRecibido(mensajes) {
  var mia = String(miCorreo() || '').toLowerCase();
  for (var i = 0; i < mensajes.length; i++) {
    var m = mensajes[i];
    if (typeof m.isDraft === 'function' && m.isDraft()) continue;
    if (mia && quien(m.getFrom()).correo === mia) continue;
    return true;
  }
  return false;
}

function ordenesGmail(cuerpo) {
  var resultados = {};
  var ordenes = cuerpo.ordenes || [];
  for (var i = 0; i < ordenes.length && i < MAX_ORDENES_POR_LLAMADA; i++) {
    var o = ordenes[i] || {};
    if (!o.id) continue;
    try {
      var hilo = hiloDeSeguido(o);
      if (!hilo) { resultados[o.id] = 'noEsta'; continue; }
      if (o.leido) hilo.markRead();
      if (o.bandeja === 'archivar') hilo.moveToArchive();
      else if (o.bandeja === 'recibidos' && tieneMensajeRecibido(hilo.getMessages())) hilo.moveToInbox();
      resultados[o.id] = 'hecho';
    } catch (e) {
      Logger.log('Orden de Gmail sobre ' + o.id + ': ' + e.message);
      resultados[o.id] = 'error';
    }
  }
  var movidos = 0;
  var alDia = cuerpo.ponerAlDia || [];
  for (var j = 0; j < alDia.length && j < MAX_ORDENES_POR_LLAMADA; j++) {
    try {
      var h = hiloDeSeguido(alDia[j] || {});
      if (h && llevaEtiqueta(h, ETIQUETA_VIEJA)) { h.moveToInbox(); movidos++; }
    } catch (e) {
      Logger.log('Puesta al día de ' + (alDia[j] && alDia[j].id) + ': ' + e.message);
    }
  }
  if (cuerpo.ultima) PropertiesService.getScriptProperties().setProperty(PROPIEDAD_PUESTA_AL_DIA, String(new Date().getTime()));
  return conVersion({ ok: true, resultados: resultados, ponerAlDia: movidos });
}

/* Una vez al día: olvida los 'recogido:<id>' de hilos de más de
   DIAS_RECORDAR_RECOGIDO días, para no llenar las propiedades. */
function limpiarRecogidosViejos() {
  var propiedades = PropertiesService.getScriptProperties();
  var hoy = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd');
  if (propiedades.getProperty('recogido-limpieza') === hoy) return;
  var limite = new Date().getTime() - DIAS_RECORDAR_RECOGIDO * 86400000;
  var todas = propiedades.getProperties();
  for (var k in todas) {
    if (k.indexOf(PREFIJO_RECOGIDO) !== 0) continue;
    if ((parseInt(todas[k], 10) || 0) < limite) propiedades.deleteProperty(k);
  }
  propiedades.setProperty('recogido-limpieza', hoy);
}

/* ---------- la señal de que el recolector sigue vivo (fila 336) ----------

   Cada vuelta deja en la carpeta de la bandeja un fichero latido.json con
   la hora. La aplicación lo mira: si es viejo (más de una hora) o no
   existe, avisa en Inicio de que la recogida está parada. Se escribe solo
   si la última escritura tiene más de 10 minutos, para no tocar Drive cada
   minuto. Nunca rompe la vuelta. */

var FICHERO_LATIDO = 'latido.json';
var MINUTOS_ENTRE_LATIDOS = 10;

function escribirLatido(carpeta) {
  try {
    var propiedades = PropertiesService.getScriptProperties();
    var ahora = new Date().getTime();
    var ultimo = parseInt(propiedades.getProperty('latido:ultimo') || '0', 10);
    if (ultimo && ahora - ultimo < MINUTOS_ENTRE_LATIDOS * 60 * 1000) return;

    var contenido = JSON.stringify({
      hora: new Date(ahora).toISOString(),
      version: VERSION_SCRIPT,
      cuenta: miCorreo()
    });
    var ficheros = carpeta.getFilesByName(FICHERO_LATIDO);
    var primero = null;
    while (ficheros.hasNext()) {
      var f = ficheros.next();
      if (!primero) primero = f; else f.setTrashed(true);   /* si hay dos, se usa el primero y el resto a la papelera */
    }
    if (primero) primero.setContent(contenido);
    else carpeta.createFile(FICHERO_LATIDO, contenido, 'application/json');
    propiedades.setProperty('latido:ultimo', String(ahora));
  } catch (e) {
    Logger.log('No he podido escribir ' + FICHERO_LATIDO + ': ' + e.message);
  }
}

/* ---------- los hilos que ya están enganchados a un asunto ----------

   El Gestor de Asuntos escribe en la carpeta de la bandeja un fichero
   seguidos.json con los hilos que ya viven dentro de algún asunto y
   cuántos mensajes tenía cada uno la última vez:

     { "hilos": [ { "id": "...", "visto": 2, "asunto": "..." } ] }

   Aquí se miran esos hilos uno por uno. Si han crecido, se recogen
   otra vez, con dos campos más en la ficha: `respuestaDe`, con el
   identificador del hilo, y `enviado`, cuando el último mensaje lo
   mandó el propio usuario.

   Si el fichero no existe o está roto, no pasa nada: el script sigue
   con su trabajo de siempre sin quejarse. */

function seguirHilosConocidos(carpeta, seguidos) {
  var lista = seguidos || leerSeguidos(carpeta);
  var cuantos = Math.min(lista.length, MAX_SEGUIDOS_POR_VUELTA);

  for (var i = 0; i < cuantos; i++) {
    var s = lista[i] || {};
    if (!s.id) continue;
    try {
      var hilo = hiloDeSeguido(s);
      if (!hilo) continue;                       /* no ha pasado por este buzón */
      var idLocal = hilo.getId();
      var cuantosMensajes = hilo.getMessageCount();
      var visto = vistoLocal(idLocal, s.visto);
      if (cuantosMensajes <= visto) continue;    /* nada nuevo */
      guardarHilo(hilo, carpeta, s.id, visto);
      guardarVistoLocal(idLocal, cuantosMensajes);
    } catch (e) {
      Logger.log('El hilo seguido ' + s.id + ' no se ha podido mirar: ' + e.message);
    }
  }
}

/* El identificador de hilo es de cada buzón: en el que enganchó el
   correo vale tal cual, pero en el del compañero no existe. Ahí se
   busca por matrícula (el Message-ID, el mismo en todos los buzones),
   de la última a la primera: la más reciente es la que más
   probablemente ha llegado también aquí. Si no aparece ninguna, este
   correo no ha pasado por este buzón, y se salta sin ruido. */
function hiloDeSeguido(s) {
  var hilo = GmailApp.getThreadById(s.id);
  if (hilo) return hilo;
  var matriculas = s.matriculas || [];
  for (var i = matriculas.length - 1; i >= 0; i--) {
    if (!matriculas[i]) continue;
    var encontrados = GmailApp.search('rfc822msgid:' + matriculas[i], 0, 1);
    if (encontrados.length) return encontrados[0];
  }
  return null;
}

/* La cuenta de mensajes vistos es de cada buzón, no compartida: el
   mismo hilo puede tener un número de mensajes distinto en cada uno
   (correos internos, borradores, reenvíos que no están en los dos
   sitios). Comparar con el 'visto' de seguidos.json (que escribe el
   buzón que enganchó el correo) haría que el hilo se recogiera cada
   minuto para siempre, o que no se recogiera nunca. Así que la cuenta
   de este buzón se guarda aparte, en el propio proyecto de Apps
   Script; solo la primera vez que se seguimos un hilo, sin cuenta
   propia todavía, se parte del 'visto' compartido (o 1). */
function vistoLocal(idLocal, vistoCompartido) {
  var guardado = PropertiesService.getScriptProperties().getProperty('visto:' + idLocal);
  if (guardado !== null) return parseInt(guardado, 10) || 0;
  return parseInt(vistoCompartido, 10) || 1;
}

function guardarVistoLocal(idLocal, cuantosMensajes) {
  PropertiesService.getScriptProperties().setProperty('visto:' + idLocal, String(cuantosMensajes));
}

function leerSeguidos(carpeta) {
  try {
    var busca = carpeta.getFilesByName(FICHERO_SEGUIDOS);
    if (!busca.hasNext()) return [];
    var leido = JSON.parse(busca.next().getBlob().getDataAsString());
    var lista = (leido && leido.hilos) ? leido.hilos : leido;
    return Object.prototype.toString.call(lista) === '[object Array]' ? lista : [];
  } catch (e) {
    Logger.log('seguidos.json no se puede leer: ' + e.message);
    return [];
  }
}

/* Lo que quedara de una recogida anterior del mismo hilo. Sin esto,
   Drive admite dos ficheros con el mismo nombre y el Gestor no sabría
   cuál coger. La ficha .json se escribe la última, así que borrar
   primero no deja nunca un correo a medias. */
function limpiarRestos(carpeta, id) {
  try {
    var suyos = carpeta.getFiles();
    var fuera = [];
    while (suyos.hasNext()) {
      var f = suyos.next();
      var n = f.getName();
      if (n === id + '.json' || n.indexOf(id + ' - ') === 0) fuera.push(f);
    }
    for (var i = 0; i < fuera.length; i++) fuera[i].setTrashed(true);
  } catch (e) { /* si no se puede limpiar, se sigue */ }
}

/* ---------- guardar un hilo ---------- */

function guardarHilo(hilo, carpeta, respuestaDe, desde) {
  desde = desde || 0;
  var mensajes = hilo.getMessages();
  var primero = mensajes[0];
  var ultimo = mensajes[mensajes.length - 1];
  var id = hilo.getId();
  var mia = String(miCorreo() || '').toLowerCase();

  limpiarRestos(carpeta, id);

  var matriculas = [];
  for (var i = 0; i < mensajes.length; i++) {
    var m = matricula(mensajes[i]);
    if (m && matriculas.indexOf(m) === -1) matriculas.push(m);
  }

  var ficha = {
    id: id,
    recogido: ahora(),
    fecha: soloFecha(primero.getDate()),
    fechaUltimo: soloFecha(ultimo.getDate()),
    asunto: hilo.getFirstMessageSubject(),
    de: quien(primero.getFrom()),
    correos: direccionesDelHilo(mensajes),
    mensajes: mensajes.length,
    texto: recortar(ultimo.getPlainBody(), MAX_LETRAS_TEXTO),
    enlace: enlaceAlHilo(hilo, primero),
    matriculas: matriculas,
    matricula: matricula(ultimo),
    pdf: '',
    pdfMensaje: '',
    adjuntos: []
  };

  if (respuestaDe) ficha.respuestaDe = respuestaDe;
  if (quien(ultimo.getFrom()).correo === mia) ficha.enviado = true;

  /* El hilo entero en PDF, para archivarlo dentro de la carpeta del
     asunto. En un hilo de un solo mensaje no hay hilo que valga: ese
     PDF es el del propio correo, y así lo nombra el Gestor. */
  try {
    var pdf = carpeta.createFile(hiloEnPdf(hilo, mensajes));
    if (mensajes.length > 1) ficha.pdf = pdf.getName();
    else ficha.pdfMensaje = pdf.getName();
  } catch (e) {
    Logger.log('Sin PDF de "' + ficha.asunto + '": ' + e.message);
  }

  /* Y el último mensaje él solo, para que cada correo entre en la
     carpeta del asunto como su propio documento. */
  if (mensajes.length > 1) {
    try {
      var suelto = carpeta.createFile(mensajeEnPdf(hilo, ultimo, mensajes.length));
      ficha.pdfMensaje = suelto.getName();
    } catch (e) { /* si falla, queda el hilo entero, que lo lleva dentro */ }
  }

  /* Los documentos que traiga el correo. Solo los de los mensajes
     nuevos (fila 210): un hilo seguido que ya guardó los primeros no
     vuelve a traer sus adjuntos cada vez que crece. */
  for (var m = desde; m < mensajes.length; m++) {
    var trae = mensajes[m].getAttachments();
    for (var a = 0; a < trae.length; a++) {
      try {
        var nombre = id + ' - ' + trae[a].getName();
        carpeta.createFile(trae[a].copyBlob().setName(nombre));
        ficha.adjuntos.push(nombre);
      } catch (e) { /* un adjunto raro no puede tumbar la recogida */ }
    }
  }

  /* La ficha se escribe la última: para el Gestor, un correo existe
     cuando existe su .json. Así nunca lee uno a medio guardar. */
  carpeta.createFile(id + '.json', JSON.stringify(ficha, null, 2), 'application/json');
}

/* ============================================================
   ENVIAR EL CORREO DESDE EL ASUNTO (24-sep-2026, fila 115,
   docs/ENVIAR-DESDE-EL-ASUNTO.md)

   La aplicación web de este mismo proyecto. El Gestor de Asuntos le
   manda un POST, con el cuerpo en JSON, y `Content-Type: text/plain`
   a propósito: así el navegador lo trata como una petición "simple" y
   no hace la consulta previa CORS, que Apps Script no sabe contestar.

   Cuerpo esperado:
     { clave, para, cco, asunto, cuerpo, cuerpoHtml, hilo,
       adjuntos: [ { nombre, tipo, base64 } ], prueba }

   `cuerpoHtml` (fila 772, docs/758-CORREOS-MAS-COMODOS.md): el mismo cuerpo con negrita, listas y tablas. Si llega, el correo
   sale con ese formato (`htmlBody`) y `cuerpo` queda como texto alternativo; la respuesta lleva `conFormato: true`. Si no
   llega, sale como siempre, en texto.

   `clave` se comprueba contra la propiedad del script que deja
   prepararEnvio(); si no coincide, no se manda nada. También se
   acepta por `e.parameter.k` (el `?k=` de la propia dirección), para
   que Francisco solo tenga que pegar una cosa en Ajustes.

   Con `hilo`: si el hilo existe y los destinatarios que se piden ya
   son destinatarios del hilo (todos ellos), se responde DENTRO del
   hilo, con `createDraftReply(...)` + `.send()` del borrador: eso
   conserva el hilo y admite adjuntos y `bcc`. Si no, correo nuevo
   (mismo camino, `createDraft(...)` + `.send()`): así el Message-ID de
   lo mandado sale igual en los dos casos.

   `prueba: true` (el botón "Probar" de Ajustes) manda el correo a la
   propia cuenta, sin mirar `para`/`cco`.
   ============================================================ */

var VERSION_SCRIPT = '14-dic-2026 · fila 949';
var SEGUNDOS_RECORDAR_ENVIO = 6 * 60 * 60;   /* el máximo de CacheService */

/* Fila 471: la app pregunta la versión sin enviar nada. Con `?k=<clave>` correcta contesta
   { ok: true, soloVersion: true, version, cuenta }; con clave mala o sin ella, { ok: false, motivo }
   sin `version`. No llama a ninguna función de envío. */
function doGet(e) {
  var resultado;
  try {
    var claveRecibida = (e && e.parameter && e.parameter.k) || '';
    var claveGuardada = PropertiesService.getScriptProperties().getProperty(PROPIEDAD_CLAVE);
    if (!claveGuardada || claveRecibida !== claveGuardada) {
      resultado = { ok: false, motivo: 'La clave no es correcta.' };
    } else {
      resultado = conVersion({ ok: true, soloVersion: true });
    }
  } catch (err) {
    resultado = { ok: false, motivo: 'No he podido leer la versión: ' + (err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(resultado)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var resultado;
  try {
    var cuerpo = {};
    if (e && e.postData && e.postData.contents) {
      cuerpo = JSON.parse(e.postData.contents);
    }
    var claveRecibida = cuerpo.clave || (e && e.parameter && e.parameter.k) || '';
    var claveGuardada = PropertiesService.getScriptProperties().getProperty(PROPIEDAD_CLAVE);
    if (!claveGuardada) {
      resultado = { ok: false, motivo: 'Esta aplicación todavía no tiene clave. Ejecuta prepararEnvio() una vez.' };
    } else if (claveRecibida !== claveGuardada) {
      resultado = { ok: false, motivo: 'La clave no es correcta.' };
    } else if (cuerpo.accion === 'gmail') {
      resultado = ordenesGmail(cuerpo);   /* fila 480: leído / archivar / recibidos; no envía nada */
    } else if (cuerpo.accion === 'numero') {
      resultado = darNumero(cuerpo);   /* fila 949: el único repartidor de números; no envía nada */
    } else {
      resultado = enviarUnaVez(cuerpo);
    }
  } catch (err) {
    resultado = { ok: false, motivo: 'No he podido enviar el correo: ' + (err && err.message ? err.message : err) };
  }
  return ContentService.createTextOutput(JSON.stringify(resultado)).setMimeType(ContentService.MimeType.JSON);
}

/* Fila 130: con `idEnvio`, cada envío sale una sola vez. El candado del
   script evita que dos peticiones con el mismo identificador, llegadas a
   la vez, salgan las dos.

   Fila 178: además de la caché (6 horas, el máximo de CacheService), se
   mira y se apunta la memoria permanente (PropertiesService, agrupada
   por día), que no caduca hasta los 60 días. Así un reintento de un
   correo ya enviado hace horas (no solo minutos) sigue contestando
   `yaEnviado: true` en vez de mandarlo otra vez. */
function enviarUnaVez(cuerpo) {
  var id = String(cuerpo.idEnvio || '').trim();
  if (!id || cuerpo.prueba) return conVersion(enviarCorreo(cuerpo));
  var cache = CacheService.getScriptCache();
  var clave = 'envio:' + id;
  var candado = LockService.getScriptLock();
  candado.waitLock(30000);
  try {
    var previo = cache.get(clave);
    if (previo) {
      var r = JSON.parse(previo);
      r.yaEnviado = true;
      return conVersion(r);
    }
    if (yaEnviadoPermanente(id)) {
      return conVersion({ ok: true, yaEnviado: true });
    }
    var resultado = enviarCorreo(cuerpo);
    if (resultado && resultado.ok) {
      cache.put(clave, JSON.stringify(resultado), SEGUNDOS_RECORDAR_ENVIO);
      marcarEnviadoPermanente(id);
    }
    return conVersion(resultado);
  } finally {
    candado.releaseLock();
  }
}

/* Fila 949 (docs/949-UN-SOLO-REPARTIDOR-DE-NUMEROS.md): el único repartidor de los números de asunto
   (A26-0137) y de documento (D26-01234). La app lo pide con doPost:
     { accion: 'numero', clase: 'asuntos' | 'documentos', ano: '26', minimo: <entero> }
   y contesta { ok: true, numero: <entero>, version, cuenta }. `minimo` es lo más alto que conoce el
   ordenador que pide (su numeros.json y los números que ve en las fichas): el primer número que dé este
   contador no repite ninguno de los ya dados. El candado del script atiende las peticiones de una en una,
   así que dos ordenadores nunca reciben el mismo número. El contador vive en PropertiesService
   (`numero:<clase>:<ano>`), que no caduca. Un número dado no se reutiliza nunca. */
function darNumero(cuerpo) {
  var clase = String(cuerpo.clase || '');
  var ano = String(cuerpo.ano || '');
  var minimo = Number(cuerpo.minimo);
  if (clase !== 'asuntos' && clase !== 'documentos') return conVersion({ ok: false, motivo: 'La clase de número no es válida.' });
  if (!/^\d{2}$/.test(ano)) return conVersion({ ok: false, motivo: 'El año del número no es válido.' });
  if (!isFinite(minimo) || minimo < 0 || minimo > 99999 || Math.floor(minimo) !== minimo) minimo = 0;
  var candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000);
  } catch (e) {
    return conVersion({ ok: false, motivo: 'El programa de Google está ocupado. Vuelve a intentarlo.' });
  }
  try {
    var propiedades = PropertiesService.getScriptProperties();
    var clave = 'numero:' + clase + ':' + ano;
    var guardado = parseInt(propiedades.getProperty(clave) || '0', 10) || 0;
    var numero = Math.max(guardado + 1, minimo + 1);
    propiedades.setProperty(clave, String(numero));
    return conVersion({ ok: true, numero: numero, clase: clase, ano: ano });
  } finally {
    candado.releaseLock();
  }
}

function conVersion(r) {
  if (r && typeof r === 'object') {
    r.version = VERSION_SCRIPT;
    r.cuenta = miCorreo();   /* fila 411: con qué cuenta trabaja este script; Ajustes avisa si no es la de Administración */
  }
  return r;
}

/* ---------- fila 178: memoria permanente de idEnvio, por día ---------- */

/* 'enviados-AAMMDD', con la fecha (hora de España) del envío. */
function claveDeEnviadosHoy() {
  return PREFIJO_ENVIADOS + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd');
}

/* Cuántos días han pasado desde la fecha que lleva una clave
   'enviados-AAMMDD'. 0 si la clave no tiene esa forma. */
function diasDesdeClaveEnviados(clave) {
  var m = String(clave || '').match(/^enviados-(\d{2})(\d{2})(\d{2})$/);
  if (!m) return 0;
  var fecha = new Date(2000 + parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
  var hoy = new Date();
  hoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((hoy - fecha) / 86400000);
}

/* Se ejecuta en cada pasada de recogerCorreos (cada minuto): borra los
   grupos de más de DIAS_RECORDAR_ENVIO_PERMANENTE días. */
function limpiarEnviosViejos() {
  var propiedades = PropertiesService.getScriptProperties();
  var todas = propiedades.getKeys();
  for (var i = 0; i < todas.length; i++) {
    if (todas[i].indexOf(PREFIJO_ENVIADOS) !== 0) continue;
    if (diasDesdeClaveEnviados(todas[i]) > DIAS_RECORDAR_ENVIO_PERMANENTE) {
      propiedades.deleteProperty(todas[i]);
    }
  }
}

/* ¿Está 'id' en alguno de los grupos de los últimos
   DIAS_RECORDAR_ENVIO_PERMANENTE días? Un grupo más viejo que eso (que
   limpiarEnviosViejos todavía no haya llegado a borrar) no cuenta. */
function yaEnviadoPermanente(id) {
  var propiedades = PropertiesService.getScriptProperties();
  var todas = propiedades.getKeys();
  for (var i = 0; i < todas.length; i++) {
    var clave = todas[i];
    if (clave.indexOf(PREFIJO_ENVIADOS) !== 0) continue;
    if (diasDesdeClaveEnviados(clave) > DIAS_RECORDAR_ENVIO_PERMANENTE) continue;
    var lista = [];
    try { lista = JSON.parse(propiedades.getProperty(clave) || '[]'); } catch (e) { lista = []; }
    if (lista.indexOf(id) !== -1) return true;
  }
  return false;
}

/* Apunta 'id' en el grupo de hoy. */
function marcarEnviadoPermanente(id) {
  var propiedades = PropertiesService.getScriptProperties();
  var clave = claveDeEnviadosHoy();
  var lista = [];
  try { lista = JSON.parse(propiedades.getProperty(clave) || '[]'); } catch (e) { lista = []; }
  if (lista.indexOf(id) === -1) {
    lista.push(id);
    propiedades.setProperty(clave, JSON.stringify(lista));
  }
}

function enviarCorreo(cuerpo) {
  var esPrueba = !!cuerpo.prueba;
  var para = esPrueba ? '' : String(cuerpo.para || '').trim();
  var cco = esPrueba ? '' : String(cuerpo.cco || '').trim();
  /* Fila 555: «Copia» (cc). Una app vieja no lo manda: sale como hasta ahora. */
  var cc = esPrueba ? '' : String(cuerpo.cc || '').trim();
  var asunto = String(cuerpo.asunto || '(sin asunto)');
  var texto = String(cuerpo.cuerpo || '');

  if (esPrueba) para = miCorreo();
  /* Un grupo va siempre en copia oculta: si no hay nadie en "Para",
     Gmail necesita igualmente alguien ahí, y se pone la propia cuenta
     de quien ejecuta el script (mismo caso de siempre). */
  if (!para && cco) para = miCorreo();
  if (!para) return { ok: false, motivo: 'No hay ningún destinatario.' };

  var adjuntosPedidos = cuerpo.adjuntos || [];
  var attachments = [];
  var total = 0;
  for (var i = 0; i < adjuntosPedidos.length; i++) {
    var a = adjuntosPedidos[i] || {};
    if (!a.base64) continue;
    var bytes;
    try {
      bytes = Utilities.base64Decode(a.base64);
    } catch (e) {
      return { ok: false, motivo: 'Un documento no se ha podido leer.' };
    }
    total += bytes.length;
    if (total > MAX_BYTES_ENVIO) return { ok: false, motivo: 'Los documentos pesan más de 20 MB.' };
    attachments.push(Utilities.newBlob(bytes, a.tipo || 'application/octet-stream', a.nombre || ('adjunto ' + (i + 1))));
  }

  var opciones = { attachments: attachments };
  if (cco) opciones.bcc = cco;
  if (cc) opciones.cc = cc;
  /* Fila 772: con formato (negrita, listas y tablas); `texto` sigue de texto alternativo. */
  var cuerpoHtml = esPrueba ? '' : String(cuerpo.cuerpoHtml || '');
  if (cuerpoHtml) opciones.htmlBody = cuerpoHtml;
  /* Fila 411: el nombre que ve quien recibe el correo («Administración · IES Fuente Lucena»).
     Una app vieja no lo manda: se envía como hasta ahora. */
  var nombreRemitente = String(cuerpo.nombreRemitente || '').trim();
  if (nombreRemitente) opciones.name = nombreRemitente;

  var hiloId = String(cuerpo.hilo || '').trim();
  var hilo = hiloId ? hiloParaResponder(hiloId, para, (cc ? cc + ',' : '') + cco, cuerpo.matriculas) : null;
  /* Fila 441: el correo sale con el asunto escrito en el cuadro. Si no es el del hilo (sin «Re:»,
     mayúsculas ni espacios de más), correo nuevo con ese asunto; el hilo nuevo lo devuelve abajo. */
  if (hilo && String(cuerpo.asunto || '').trim() && !mismoAsunto(cuerpo.asunto, asuntoDelHilo(hilo))) hilo = null;

  try {
    var mensaje;
    if (hilo) {
      mensaje = hilo.createDraftReply(texto, opciones).send();
    } else {
      mensaje = GmailApp.createDraft(para, asunto, texto, opciones).send();
    }
    return { ok: true, hilo: mensaje.getThread().getId(), matricula: matricula(mensaje), conFormato: !!cuerpoHtml };
  } catch (err) {
    return { ok: false, motivo: 'Gmail no ha podido enviarlo: ' + (err && err.message ? err.message : err) };
  }
}

function asuntoDelHilo(hilo) {
  try { return hilo.getFirstMessageSubject(); } catch (e) { return null; }
}

/* Fila 441: dos asuntos son el mismo si coinciden sin prefijos Re:/RV:/Fw:/Fwd: (repetidos, en
   cualquier mayúscula), sin mayúsculas ni espacios de más. Si no se puede leer el del hilo, se
   responde dentro, como hasta ahora. */
function mismoAsunto(a, b) {
  if (b === null || b === undefined) return true;
  return asuntoSinPrefijos(a) === asuntoSinPrefijos(b);
}

function asuntoSinPrefijos(texto) {
  var s = String(texto || '');
  var antes;
  do {
    antes = s;
    s = s.replace(/^\s*(re|rv|fw|fwd)\s*:\s*/i, '');
  } while (s !== antes);
  return s.replace(/\s+/g, ' ').trim().toLowerCase();
}

/* Solo se responde DENTRO del hilo cuando todas las direcciones que se
   piden (Para + Copia oculta) ya han recibido algún mensaje de ese
   hilo: si el hilo existe pero se le añade alguien nuevo de golpe,
   mejor un correo nuevo que mezclar destinatarios sin que nadie lo
   haya decidido. */
function hiloParaResponder(hiloId, para, cco, matriculas) {
  var hilo;
  try { hilo = GmailApp.getThreadById(hiloId); } catch (e) { hilo = null; }
  /* Fila 411: un hilo guardado desde otro buzón (el de Francisco) no existe en la cuenta común:
     se busca por los identificadores de mensaje, de la última a la primera, como en hiloDeSeguido. */
  if (!hilo) hilo = hiloPorMatriculas(matriculas);
  if (!hilo) return null;
  var yaEnHilo = direccionesDelHilo(hilo.getMessages());
  var pedidas = todasLasDirecciones(para + ',' + cco);
  if (!pedidas.length) return null;
  var todasDentro = pedidas.every(function (d) { return yaEnHilo.indexOf(d) !== -1; });
  return todasDentro ? hilo : null;
}

function hiloPorMatriculas(matriculas) {
  if (!matriculas || !matriculas.length) return null;
  for (var i = matriculas.length - 1; i >= 0; i--) {
    var m = String(matriculas[i] || '').replace(/[<>\s]/g, '');
    if (!m) continue;
    try {
      var encontrados = GmailApp.search('rfc822msgid:' + m, 0, 1);
      if (encontrados.length) return encontrados[0];
    } catch (e) { /* una búsqueda que falla no impide mandar el correo nuevo */ }
  }
  return null;
}

function todasLasDirecciones(texto) {
  var vistas = {};
  var salida = [];
  String(texto || '').split(',').forEach(function (t) {
    var c = quien(t).correo;
    if (c && c.indexOf('@') !== -1 && !vistas[c]) { vistas[c] = true; salida.push(c); }
  });
  return salida;
}

/* ---------- mandar documentos por correo (16-sep-2026, sin uso) ----------

   docs/ADJUNTAR-DOCUMENTOS-AL-CORREO.md. Sustituido por doPost, más
   arriba (fila 115, 24-sep-2026): la carpeta intermedia y la revisión
   cada minuto no funcionaban de fiar (los encargos se quedaban sin
   recoger). Se deja esta función tal cual, sin llamarla desde
   recogerCorreos, por si quedara algún encargo `.envio.json` antiguo
   suelto en la bandeja de alguien: ejecutarla a mano lo rescata. */

function mandarBorradores() {
  var carpeta = carpetaBandeja();
  var encontrados = carpeta.getFilesByType('application/json');
  var encargos = [];
  while (encontrados.hasNext()) {
    var f = encontrados.next();
    if (/\.envio\.json$/i.test(f.getName())) encargos.push(f);
    if (encargos.length >= MAX_ENCARGOS_POR_VUELTA) break;
  }
  for (var i = 0; i < encargos.length; i++) {
    mandarUnBorrador(encargos[i], carpeta);
  }
}

function mandarUnBorrador(fichero, carpeta) {
  var encargo = null;
  try {
    encargo = JSON.parse(fichero.getBlob().getDataAsString());
    var adjuntos = [];
    for (var i = 0; i < (encargo.adjuntos || []).length; i++) {
      var buscados = carpeta.getFilesByName(encargo.adjuntos[i]);
      if (buscados.hasNext()) adjuntos.push(buscados.next().getBlob());
    }

    var opciones = { attachments: adjuntos };
    if (encargo.cco) opciones.bcc = encargo.cco;
    if (encargo.cc) opciones.cc = encargo.cc;
    if (encargo.cuerpoHtml) opciones.htmlBody = String(encargo.cuerpoHtml);   /* fila 772: con formato */

    var hilo = encargo.hilo ? GmailApp.getThreadById(encargo.hilo) : null;
    if (hilo) {
      hilo.createDraftReply(encargo.cuerpo || '', opciones);
    } else {
      var destinatario = encargo.para || (encargo.cco ? miCorreo() : '');
      GmailApp.createDraft(destinatario, encargo.asunto || '', encargo.cuerpo || '', opciones);
    }

    borrarFicherosDelEncargo(carpeta, encargo, fichero);
    carpeta.createFile(encargo.id + '.listo.json',
      JSON.stringify({ id: encargo.id, hecho: ahora(), enlace: enlaceABorradores() }, null, 2),
      'application/json');
  } catch (e) {
    Logger.log('No he podido mandar el borrador de "' + fichero.getName() + '": ' + e.message);
    if (encargo && encargo.id) {
      try { borrarFicherosDelEncargo(carpeta, encargo, fichero); } catch (e2) { /* al menos que quede el aviso */ }
      carpeta.createFile(encargo.id + '.error.json',
        JSON.stringify({ id: encargo.id, motivo: String(e.message || e) }, null, 2),
        'application/json');
    }
  }
}

/* Un encargo roto no puede repetirse cada minuto para siempre: se
   borran sus copias y el propio .envio.json, haya salido bien o mal. */
function borrarFicherosDelEncargo(carpeta, encargo, fichero) {
  for (var i = 0; i < (encargo.adjuntos || []).length; i++) {
    var buscados = carpeta.getFilesByName(encargo.adjuntos[i]);
    while (buscados.hasNext()) buscados.next().setTrashed(true);
  }
  fichero.setTrashed(true);
}

/* La lista de borradores, sin más: el borrador recién hecho sale el
   primero. No se inventa una dirección con el identificador del propio
   borrador: es exactamente el error que ya dio #all/<id de hilo> y que
   costó dos sesiones arreglar (ver enlaceAlHilo, más abajo). */
function enlaceABorradores() {
  return 'https://mail.google.com/mail/u/?authuser=' +
    encodeURIComponent(miCorreo()) + '#drafts';
}

/* ---------- el enlace que abre el correo en Gmail ----------

   El identificador del hilo no vale para esto: la dirección
   #all/<identificador> hace que Gmail conteste "la conversación que
   has solicitado no se ha podido cargar".

   Lo que sí abre siempre la conversación es buscarla por el
   identificador que el propio correo lleva escrito en su cabecera, el
   Message-ID, con el buscador de Gmail: #search/rfc822msgid:<id>.

   Si un correo no trajera esa cabecera, se usa el de antes. */
function enlaceAlHilo(hilo, primero) {
  var quienSoy = 'https://mail.google.com/mail/u/?authuser=' +
                 encodeURIComponent(miCorreo());
  try {
    var cabecera = String(primero.getHeader('Message-ID') || '').replace(/[<>]/g, '').trim();
    if (cabecera) return quienSoy + '#search/rfc822msgid:' + encodeURIComponent(cabecera);
  } catch (e) { /* sin cabecera: se sigue con el del hilo */ }
  return quienSoy + '#all/' + hilo.getId();
}

/* ---------- piezas ---------- */

function etiqueta(nombre) {
  return GmailApp.getUserLabelByName(nombre) || GmailApp.createLabel(nombre);
}

/* 24-sep-2026: la carpeta puede estar dentro de otra (en el Drive de
   Francisco vive en «APP GESTION ASUNTOS/GESTOR-BANDEJA»). Antes solo se
   buscaba en la raíz de «Mi unidad», y los encargos de borrador se
   quedaban sin recoger. Ahora: primero la raíz; si no, la busca en todo
   el Drive (sin papelera, propia antes que compartida); y solo si no
   existe en ningún sitio, la crea en la raíz. */
function carpetaBandeja() {
  var enRaiz = DriveApp.getRootFolder().getFoldersByName(CARPETA);
  if (enRaiz.hasNext()) return enRaiz.next();

  var yo = miCorreo();
  var ajena = null;
  var todas = DriveApp.getFoldersByName(CARPETA);
  while (todas.hasNext()) {
    var c = todas.next();
    if (c.isTrashed()) continue;
    var dueno = c.getOwner();
    if (dueno && dueno.getEmail() === yo) return c;
    if (!ajena) ajena = c;
  }
  if (ajena) return ajena;

  return DriveApp.getRootFolder().createFolder(CARPETA);
}

/* La cuenta propia: la que ejecuta el script («Ejecutar como: Yo»).
   getActiveUser() llega vacía cuando la aplicación web se llama con
   acceso «Cualquier usuario» (fila 117). */
function miCorreo() {
  var correo = '';
  try { correo = Session.getEffectiveUser().getEmail() || ''; } catch (e) { correo = ''; }
  if (!correo) {
    try { correo = Session.getActiveUser().getEmail() || ''; } catch (e) { correo = ''; }
  }
  return correo;
}

function ahora() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd'T'HH:mm:ss");
}

function soloFecha(fecha) {
  return Utilities.formatDate(fecha, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

/* "Ana Pérez <ana@correo.es>" -> { nombre: 'Ana Pérez', correo: 'ana@correo.es' } */
function quien(texto) {
  var t = String(texto || '');
  var m = t.match(/^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/);
  if (m) return { nombre: m[1].trim(), correo: m[2].trim().toLowerCase() };
  return { nombre: '', correo: t.trim().toLowerCase() };
}

/* Todas las direcciones que aparecen en el hilo, sin repetir y sin la
   tuya. Con ellas el Gestor busca al alumno en el RegAlum, y doPost
   decide si un envío puede responder dentro del hilo. */
function direccionesDelHilo(mensajes) {
  var mia = String(miCorreo() || '').toLowerCase();
  var vistas = {};
  var salida = [];
  for (var i = 0; i < mensajes.length; i++) {
    var todo = [mensajes[i].getFrom(), mensajes[i].getTo(), mensajes[i].getCc()].join(',');
    var trozos = todo.split(',');
    for (var j = 0; j < trozos.length; j++) {
      var c = quien(trozos[j]).correo;
      if (!c || c.indexOf('@') === -1) continue;
      if (c === mia || vistas[c]) continue;
      vistas[c] = true;
      salida.push(c);
    }
  }
  return salida;
}

function recortar(texto, tope) {
  var t = String(texto || '').replace(/\r/g, '').trim();
  return t.length > tope ? t.slice(0, tope) + '…' : t;
}

/* El Message-ID de un mensaje, sin los signos `<` `>`: el mismo en
   todos los buzones por los que pasa (docs/CORREO-EN-DOS-BUZONES.md).
   Cadena vacía si el mensaje no lo trae. */
function matricula(mensaje) {
  try {
    return String(mensaje.getHeader('Message-ID') || '').replace(/[<>]/g, '').trim().toLowerCase();
  } catch (e) {
    return '';
  }
}

function escapar(v) {
  return String(v === null || v === undefined ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* El hilo entero en un PDF sencillo: el mensaje más nuevo arriba, cada
   uno con su cabecera (De, Para, Fecha) y solo lo que ese mensaje añade
   de nuevo (fila 210, docs/HILO-SIN-REPETIR.md): sin el trozo citado de
   los mensajes anteriores. */
function hiloEnPdf(hilo, mensajes) {
  var html = '<meta charset="utf-8">' +
    '<div style="font-family:Arial,sans-serif;font-size:12px;color:#1b2430">' +
    '<h2 style="margin:0 0 12px">' + escapar(hilo.getFirstMessageSubject()) + '</h2>';
  for (var i = mensajes.length - 1; i >= 0; i--) {
    var m = mensajes[i];
    html += '<div style="border-top:1px solid #dde3ea;padding:10px 0">' +
      '<div style="color:#5d6b7a"><strong>De:</strong> ' + escapar(m.getFrom()) + '<br>' +
      '<strong>Para:</strong> ' + escapar(m.getTo()) + '<br>' +
      '<strong>Fecha:</strong> ' + escapar(m.getDate()) + '</div>' +
      '<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12px">' +
      escapar(soloLoNuevo(m.getPlainBody())) + '</pre></div>';
  }
  html += '</div>';
  var nombre = hilo.getId() + ' - correo.pdf';
  return Utilities.newBlob(html, 'text/html', nombre).getAs('application/pdf').setName(nombre);
}

/* ---------- fila 210: solo lo nuevo de cada mensaje del HILO ----------

   El cuerpo de un mensaje de respuesta arrastra, debajo, la cita del
   mensaje anterior que Gmail u Outlook añaden solos. `soloLoNuevo`
   corta el texto justo antes de esa cita, para que el HILO en PDF no
   repita cada mensaje dentro de todos los siguientes. */

var RE_MARCA_REENVIO = /^-{2,}\s*(forwarded message|mensaje reenviado)\s*-{2,}$/i;
var RE_CITA_GMAIL_ES = /escribi[oó]:\s*$/i;
var RE_CITA_GMAIL_EN = /^on\s.*\bwrote:\s*$/i;
var RE_CABECERA_OUTLOOK = /^-{2,}\s*(mensaje original|original message)\s*-{2,}$/i;
var RE_DE_O_FROM = /^(de|from)\s*:/i;
var RE_ENVIADO_O_FECHA = /^(enviado|sent|fecha|date)\s*:/i;

function soloLoNuevo(texto) {
  var original = String(texto || '').replace(/\r/g, '');
  var lineas = original.split('\n');
  var corte = puntoDeCorteDeLaCita(lineas);
  if (corte === -1) return original;

  var recortadas = lineas.slice(0, corte);
  while (recortadas.length && !recortadas[recortadas.length - 1].trim()) recortadas.pop();
  var recortado = recortadas.join('\n');
  return recortado.trim() ? recortado : original;   /* mejor repetido que perdido */
}

function puntoDeCorteDeLaCita(lineas) {
  for (var i = 0; i < lineas.length; i++) {
    if (esInicioDeCitaEnLaLinea(lineas, i)) return i;
  }
  return inicioDelBloqueFinalDeCitas(lineas);
}

function esInicioDeCitaEnLaLinea(lineas, i) {
  var una = lineas[i].trim();
  var dos = (una + ' ' + (lineas[i + 1] || '').trim()).trim();
  if (RE_CITA_GMAIL_ES.test(una) || RE_CITA_GMAIL_ES.test(dos)) return true;
  if ((/^on\s/i.test(una) && RE_CITA_GMAIL_EN.test(una)) ||
      (/^on\s/i.test(dos) && RE_CITA_GMAIL_EN.test(dos))) return true;
  if (RE_CABECERA_OUTLOOK.test(una)) return true;
  if (RE_DE_O_FROM.test(una) && !cercaDeUnReenvio(lineas, i)) {
    for (var j = i + 1; j <= i + 4 && j < lineas.length; j++) {
      if (RE_ENVIADO_O_FECHA.test(lineas[j].trim())) return true;
    }
  }
  return false;
}

/* El «De:»/«From:» de un reenvío (el que trae el propio mensaje
   reenviado) no es una cita: lo reenviado es contenido nuevo para el
   hilo, y no hay que cortarlo. */
function cercaDeUnReenvio(lineas, i) {
  for (var j = Math.max(0, i - 3); j < i; j++) {
    if (RE_MARCA_REENVIO.test(lineas[j].trim())) return true;
  }
  return false;
}

/* Un bloque final de líneas que empiezan por «>» (líneas en blanco de
   por medio no lo interrumpen). Si el mensaje entero es ese bloque, el
   corte cae en la línea 0. */
function inicioDelBloqueFinalDeCitas(lineas) {
  var i = lineas.length - 1;
  while (i >= 0 && !lineas[i].trim()) i--;   /* líneas en blanco del final */
  var hayCita = false;
  while (i >= 0) {
    var t = lineas[i].trim();
    if (t.indexOf('>') === 0) { hayCita = true; i--; continue; }
    if (!t) { i--; continue; }
    break;
  }
  return hayCita ? i + 1 : -1;
}

/* Un solo mensaje en PDF: el último del hilo, el que acaba de llegar
   (o el que se acaba de mandar). Dentro de la carpeta del asunto entra
   como "AAMMDD CORREO <asunto>.pdf". */
function mensajeEnPdf(hilo, mensaje, numero) {
  var html = '<meta charset="utf-8">' +
    '<div style="font-family:Arial,sans-serif;font-size:12px;color:#1b2430">' +
    '<h2 style="margin:0 0 12px">' + escapar(hilo.getFirstMessageSubject()) + '</h2>' +
    '<div style="color:#5d6b7a"><strong>De:</strong> ' + escapar(mensaje.getFrom()) + '<br>' +
    '<strong>Para:</strong> ' + escapar(mensaje.getTo()) + '<br>' +
    '<strong>Fecha:</strong> ' + escapar(mensaje.getDate()) + '</div>' +
    '<pre style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12px">' +
    escapar(mensaje.getPlainBody()) + '</pre></div>';
  var nombre = hilo.getId() + ' - mensaje ' + numero + '.pdf';
  return Utilities.newBlob(html, 'text/html', nombre).getAs('application/pdf').setName(nombre);
}
