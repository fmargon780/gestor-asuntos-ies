/* ============================================================
   correo-enviar.js — enviar el correo desde el asunto, con sus
   documentos (24-sep-2026, fila 115, docs/ENVIAR-DESDE-EL-ASUNTO.md).

   Sustituye al "borrador con documentos" de la fila 16-sep-2026
   (docs/ADJUNTAR-DOCUMENTOS-AL-CORREO.md): aquella carpeta
   intermedia y la revisión cada minuto no eran de fiar (los encargos
   se quedaban sin recoger, comprobado el 24-sep-2026). Ahora la
   aplicación llama DIRECTAMENTE a una aplicación web publicada desde
   el mismo proyecto de Apps Script (apps-script/gestor-correos.gs,
   `doPost`), que manda el correo de verdad en el momento.

   La dirección de esa aplicación web (con la clave dentro, como
   `?k=`) se guarda EN ESTE NAVEGADOR (localStorage), nunca en
   `_GESTOR`: cada persona envía desde su propia cuenta de Google,
   igual que ya hace js/copiar-ruta.js con la ruta de las carpetas.
   **Esto cambia una regla de siempre**: desde esta fila, la
   aplicación SÍ envía correo, pero solo tras "Confirmar y enviar" con
   el resumen delante (js/correo-cuadro.js).

   Este fichero solo habla con la aplicación web y con el bloque de
   Ajustes → Mantenimiento. Quien arma el correo (destinatarios,
   asunto, cuerpo, adjuntos en base64) es js/correo-cuadro.js, con
   ayuda de js/correo-adjuntos.js para leer y pesar los documentos.

   Va después de js/bandeja-correos.js en index.html (mismo bloque de
   Ajustes → Mantenimiento) y antes de js/correo-cuadro.js (que lo usa).

   26-sep-2026, fila 178, docs/CORREO-VERSIONES-Y-LIMPIEZA.md: el script
   ya devolvía `version` en cada respuesta (fila 130) pero la aplicación
   no la leía nunca, así que un script viejo con esta app nueva fallaba
   en silencio (por ejemplo, reenviaba un correo porque no conocía
   `idEnvio`). Ahora, tras cada respuesta (también la de «Probar»), se
   compara con `SCRIPT_ESPERADO`: si el script es más viejo, aviso ámbar
   persistente en Ajustes → Enviar correo y, al abrir el cuadro de
   Correo, una línea ámbar (enganchada por `CorreoNucleo.abrirCuadro`,
   sin tocar js/correo.js ni js/correo-cuadro.js). Si es más nuevo, o no
   se sabe todavía, no se avisa de nada. El envío nunca se bloquea por
   esto.
   ============================================================ */
window.CorreoEnviar = (function () {

  var CLAVE_LOCAL = 'gestor-envio-correo';

  /* La versión de este mismo cambio (ha de coincidir con VERSION_SCRIPT
     de apps-script/gestor-correos.gs). */
  var SCRIPT_ESPERADO = '14-dic-2026 · fila 949';
  var CLAVE_VERSION_CONOCIDA = 'gestor-envio-script-version';

  /* El número de fila de una versión ('24-sep-2026 · fila 130' -> 130):
     desde que existe VERSION_SCRIPT (fila 130) siempre lo lleva, y como
     las filas solo crecen, comparar por ese número basta para saber
     cuál es más nueva sin tener que entender la fecha. null si el texto
     no trae ninguna. */
  function numeroDeFila(version) {
    var m = String(version || '').match(/fila\s+(\d+)/);
    return m ? parseInt(m[1], 10) : null;
  }

  /* La última versión de script que se ha visto de verdad en una
     respuesta (localStorage: para que el aviso de Ajustes no dependa
     de volver a pulsar «Probar» tras recargar la página). Cadena vacía
     y distinta de null: "se ha visto una respuesta sin campo version",
     que es un script más viejo todavía que cuando se añadió ese campo. */
  function leerVersionConocida() {
    try {
      var v = window.localStorage.getItem(CLAVE_VERSION_CONOCIDA);
      return v === null ? null : v;
    } catch (e) { return null; }
  }

  function guardarVersionConocida(version) {
    try { window.localStorage.setItem(CLAVE_VERSION_CONOCIDA, String(version || '')); } catch (e) { /* sin memoria: nada */ }
  }

  /* Solo se llama cuando de verdad ha llegado una respuesta del script
     (JSON válido de una llamada que Google ha contestado), nunca ante
     un fallo de red o de dirección: eso no dice nada de qué versión
     tiene el script. */
  function registrarVersionScript(version, cuenta) {
    if (cuenta) guardarCuentaConocida(cuenta);   /* fila 411 */
    guardarVersionConocida(version || '');
    pintarCuenta();
    if (window.Problemas) { Problemas.recalcular('script'); Problemas.recalcular('cuenta'); }   /* fila 291, fila 411 */
  }

  /* ¿Sabemos que el script es más viejo que esta app? Sin ninguna
     respuesta vista todavía, no se sabe: no se avisa de nada. */
  function scriptDesactualizado() {
    var conocida = leerVersionConocida();
    if (conocida === null) return false;
    var filaConocida = numeroDeFila(conocida);
    var filaEsperada = numeroDeFila(SCRIPT_ESPERADO);
    if (filaEsperada === null) return false;
    if (filaConocida === null) return true;   /* respuesta sin "version": anterior a la fila 130 */
    return filaConocida < filaEsperada;
  }

  /* Fila 291 (docs/PROBLEMAS-CON-SU-SOLUCION.md): la tarjeta «El envío de correo está anticuado»
     de «Problemas», con los pasos escritos en pantalla. Solo mira lo ya sabido: no cuesta nada. */
  function calcularProblema() {
    if (!window.Problemas || !window.ProblemasTextos) return;
    if (!scriptDesactualizado()) { Problemas.registrar('script', null); return; }
    var d = ProblemasTextos.script();
    d.acciones.forEach(function (a) {
      if (a.id === 'problema-script-codigo') a.alPulsar = function () { CorreoVersion.copiarEnlaceDelCodigo(); };
      else if (a.id === 'problema-script-proyectos') a.alPulsar = function () { CorreoVersion.abrirProyectos(); };
      else if (a.id === 'problema-script-ver') a.alPulsar = function () { if (!App.irASeccionDeAjustes('#bloque-envio-correo')) irAAjustes(); };
    });
    Problemas.registrar('script', d);
  }
  if (window.Problemas) Problemas.calculador('script', calcularProblema);

  /* ---------- la cuenta de Administración (fila 411, docs/CORREO-DESDE-LA-CUENTA-COMUN.md) ----------

     El Gestor recoge y envía solo desde la cuenta común. El script dice con qué cuenta trabaja en cada
     respuesta (`cuenta`) y la app la guarda como guarda la versión; con qué cuenta recoge sale de
     `latido.json` (js/bandeja-latido.js). Si cualquiera de las dos no es la de Administración, ámbar. */
  var CLAVE_CUENTA_CONOCIDA = 'gestor-envio-script-cuenta';

  function leerCuentaConocida() {
    try { return (window.localStorage.getItem(CLAVE_CUENTA_CONOCIDA) || '').trim(); } catch (e) { return ''; }
  }

  function guardarCuentaConocida(cuenta) {
    try { window.localStorage.setItem(CLAVE_CUENTA_CONOCIDA, String(cuenta || '').trim()); } catch (e) { /* sin memoria: nada */ }
  }

  /* PURA. Mismas direcciones, sin distinguir mayúsculas ni espacios. */
  function mismaCuenta(a, b) {
    return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
  }

  function datosDelCentro() { return (window.Plantillas && Plantillas.enMemoria && Plantillas.enMemoria()) || null; }

  function cuentaDeAdministracion() {
    var d = datosDelCentro();
    return (d && d.cuentaAdministracion) || (window.Plantillas && Plantillas.POR_DEFECTO_CUENTA_ADMIN) || '';
  }

  function nombreDelRemitente() {
    var d = datosDelCentro();
    return (d && d.remitente) || (window.Plantillas && Plantillas.POR_DEFECTO_REMITENTE) || '';
  }

  function esDeDirectivo() { return !!(window.Perfil && Perfil.esDirectivo && Perfil.esDirectivo()); }

  function cuentaQueRecoge() {
    return (window.BandejaLatido && BandejaLatido.cuenta && BandejaLatido.cuenta()) || '';
  }

  /* PURA. Qué dice la línea de Ajustes: { texto, ambar } con las cuentas que se conocen. */
  function lineaDeCuenta(envia, recoge, admin) {
    var fuera = (envia && !mismaCuenta(envia, admin)) || (recoge && !mismaCuenta(recoge, admin));
    var texto;
    if (!envia && !recoge) {
      texto = 'Este ordenador envía y recoge con: todavía no se sabe. Pulsa «Probar».';
    } else if (envia && (!recoge || mismaCuenta(envia, recoge))) {
      texto = 'Este ordenador envía' + (recoge ? ' y recoge' : '') + ' con: ' + envia;
    } else if (envia) {
      texto = 'Este ordenador envía con: ' + envia + ' · recoge con: ' + recoge;
    } else {
      texto = 'Este ordenador recoge con: ' + recoge + ' · envía con: todavía no se sabe (pulsa «Probar»)';
    }
    if (fuera) texto += '. Este ordenador no usa la cuenta de Administración. Conecta el script de ' + admin + '.';
    return { texto: texto, ambar: !!fuera };
  }

  function estadoDeCuenta() {
    return lineaDeCuenta(leerCuentaConocida(), cuentaQueRecoge(), cuentaDeAdministracion());
  }

  function pintarCuenta() {
    var caja = document.getElementById('envio-correo-cuenta');
    if (!caja) return;
    var e = estadoDeCuenta();
    caja.innerHTML = '<p class="' + (e.ambar ? 'aviso aviso-ambar' : 'nota') + '">' + U.escapar(e.texto) + '</p>';
  }

  /* La tarjeta de «Problemas»: solo si se conoce alguna cuenta y no es la de Administración; nunca en un perfil de directivo. */
  function calcularProblemaCuenta() {
    if (!window.Problemas || !window.ProblemasTextos) return;
    var envia = leerCuentaConocida();
    var recoge = esDeDirectivo() ? '' : cuentaQueRecoge();
    var admin = cuentaDeAdministracion();
    var fuera = (envia && !mismaCuenta(envia, admin)) || (recoge && !mismaCuenta(recoge, admin));
    if (esDeDirectivo() || !fuera) { Problemas.registrar('cuenta', null); return; }
    var d = ProblemasTextos.cuenta(admin, envia, recoge);
    d.acciones.forEach(function (a) {
      if (a.id === 'problema-script-codigo') a.alPulsar = function () { CorreoVersion.copiarEnlaceDelCodigo(); };
      else if (a.id === 'problema-script-proyectos') a.alPulsar = function () { CorreoVersion.abrirProyectos(); };
      else if (a.id === 'problema-script-ver') a.alPulsar = function () { if (!App.irASeccionDeAjustes('#bloque-envio-correo')) irAAjustes(); };
    });
    Problemas.registrar('cuenta', d);
  }
  if (window.Problemas) Problemas.calculador('cuenta', calcularProblemaCuenta);

  function repintarCuenta() {
    pintarCuenta();
    if (window.Problemas) Problemas.recalcular('cuenta');
  }

  function textoAvisoVersion() {
    return 'El script de Gmail es más antiguo que la app (tienes ' +
      (leerVersionConocida() || 'una versión anterior a la fila 130') + '; hace falta ' + SCRIPT_ESPERADO +
      '). Quien montó la aplicación tiene que ponerlo al día: los pasos están en Ajustes → Problemas.';
  }

  function leerUrl() {
    try { return (window.localStorage.getItem(CLAVE_LOCAL) || '').trim(); } catch (e) { return ''; }
  }

  function guardarUrl(valor) {
    try { window.localStorage.setItem(CLAVE_LOCAL, String(valor || '').trim()); } catch (e) { /* sin memoria: nada */ }
  }

  /* Fila 222 (docs/COPIA-DE-PRUEBAS.md): en la copia de pruebas, "Enviar"
     hace todo lo de siempre (resumen, confirmación, rastro en el
     asunto), pero sin salir de verdad al exterior: no hay ninguna
     cuenta de Google que conectar. */
  function enDemo() { return !!(window.Demo && Demo.activo && Demo.activo()); }

  function tieneConexion() { return enDemo() || !!leerUrl(); }

  /* Fila 117 (docs/ENVIO-CUENTA-DEL-SCRIPT.md): dos direcciones que
     nunca pueden funcionar, y se dicen sin llamar a Google. La /dev es
     la de pruebas del editor (solo vale con la sesión del dueño
     abierta); sin `?k=` el script rechaza siempre la llamada. */
  function problemaDeDireccion(url) {
    url = String(url || '').trim();
    if (!url) return '';
    var ruta = url.split('?')[0].split('#')[0].replace(/\/+$/, '');
    if (/\/dev$/.test(ruta)) {
      return 'Esa es la dirección de pruebas. Copia la de Implementar → Gestionar implementaciones, que termina en /exec.';
    }
    if (!/[?&]k=[^&]+/.test(url)) {
      return 'A la dirección le falta la clave: añade al final ?k= y la clave que da prepararEnvio.';
    }
    return '';
  }

  /* Manda el JSON con Content-Type: text/plain a propósito: así el
     navegador lo trata como una petición "simple" y no hace la
     consulta previa CORS, que Apps Script no sabe contestar. */
  /* Fila 130 (docs/GUARDAR-Y-ENVIAR-SIN-SORPRESAS.md): tiempo límite de
     la petición. Si vence, no se sabe si Google ha llegado a enviarlo. */
  var LIMITE_MS = 90 * 1000;
  var NO_SE_SI_HA_SALIDO = 'No sé si ha salido. Mira en Enviados de Gmail antes de volver a pulsar.';

  /* El identificador de un envío: uno por cuadro de confirmación (se
     reutiliza si se vuelve a pulsar en el MISMO cuadro). Con él, el
     script no manda dos veces el mismo correo. */
  function nuevoIdEnvio() {
    var trozo = function () { return Math.random().toString(36).slice(2, 12); };
    return 'env-' + Date.now().toString(36) + '-' + trozo() + trozo() + trozo();
  }

  /* Fila 217 (docs/CORREO-OTRA-CUENTA-ABIERTA.md). Con la dirección del
     script «de dominio» (`/a/g.educaand.es/macros/s/<id>/exec` o
     `/a/macros/g.educaand.es/s/<id>/exec`), si en el navegador hay abierta
     otra cuenta de Google, Google responde con una redirección al inicio de
     sesión sin cabeceras CORS y `fetch` se rechaza con `TypeError`. La forma
     general (`/macros/s/<id>/exec`) no pide sesión con acceso «Cualquier
     usuario»: se prueba primero. */
  var CLAVE_GENERAL_NO_VALE = 'gestor-envio-general-no-vale';

  var RE_DOMINIO = /^(https?:\/\/script\.google\.com)\/a\/(?:macros\/([^\/?#]+)|([^\/?#]+)\/macros)\/s\/([^\/?#]+)(\/exec)?([?#].*)?$/;

  /* PURA. La dirección general con el mismo <id> y la misma consulta, o '' si no es de dominio. */
  function formaGeneral(url) {
    var m = String(url || '').trim().match(RE_DOMINIO);
    return m ? m[1] + '/macros/s/' + m[4] + (m[5] || '') + (m[6] || '') : '';
  }

  /* PURA. «g.educaand.es» de una dirección de dominio, o ''. */
  function dominioDe(url) {
    var m = String(url || '').trim().match(RE_DOMINIO);
    return m ? (m[2] || m[3] || '') : '';
  }

  /* PURA. El aviso cuando Google no deja pasar la llamada. */
  function textoNoHaPasado(url) {
    var d = dominioDe(url);
    return 'Google no ha dejado pasar el envío. Lo más habitual es que en este navegador esté abierta otra cuenta de Google. ' +
      (d ? 'Entra con la cuenta del centro (' + d + ')' : 'Entra con la cuenta de Google del centro') +
      ' y vuelve a pulsar «Enviar». Si sigue fallando, mira que haya conexión a internet.';
  }

  function generalNoVale() {
    try { return window.localStorage.getItem(CLAVE_GENERAL_NO_VALE) === '1'; } catch (e) { return false; }
  }
  function recordarGeneralNoVale() {
    try { window.localStorage.setItem(CLAVE_GENERAL_NO_VALE, '1'); } catch (e) { /* sin memoria: nada */ }
  }

  /* Una llamada a `url`: { abortado } si vence el tiempo, { red: true } si
     `fetch` se rechaza (TypeError), o { respuesta } si Google contesta. */
  async function unIntento(url, cuerpo, corte) {
    try {
      var respuesta = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(cuerpo),
        signal: corte ? corte.signal : undefined
      });
      return { respuesta: respuesta };
    } catch (e) {
      if (e && e.name === 'AbortError') return { abortado: true };
      return { red: true, error: e };
    }
  }

  /* Fila 949: el script de mentira de la demostración reparte números (js/numeros.js los pide con
     `accion: 'numero'`). Responde al momento (la demostración pide muchos al arrancar) y según una marca
     de este navegador, para poder ver cada caso (localStorage `gestor-demo-numeros`):
       'sin-respuesta'  el programa no contesta;      'sin-direccion'  este navegador no tiene la dirección.
     Sin marca: con `gestor-demo-script-al-dia` = '1' el script está al día y reparte (el contador se
     guarda en este navegador, así que dos pestañas reciben números distintos); si no, es uno antiguo, que
     no conoce la orden y contesta como contestaría el de verdad. */
  var VERSION_VIEJA_DEMO_NUMEROS = '20-sep-2026 · fila 180';

  function marcaDemoNumeros() {
    try { return window.localStorage.getItem('gestor-demo-numeros') || ''; } catch (e) { return ''; }
  }

  function numeroDeMentira(cuerpo) {
    var marca = marcaDemoNumeros();
    if (marca === 'sin-respuesta') return { ok: false, motivo: 'No hay conexión con Google (simulada).' };
    var alDia = false;
    try { alDia = window.localStorage.getItem('gestor-demo-script-al-dia') === '1'; } catch (e) { /* sin memoria: antiguo */ }
    if (!alDia) return { ok: false, motivo: 'No hay ningún destinatario.', version: VERSION_VIEJA_DEMO_NUMEROS };
    var clave = 'gestor-demo-numero:' + cuerpo.clase + ':' + cuerpo.ano;
    var guardado = 0;
    try { guardado = parseInt(window.localStorage.getItem(clave) || '0', 10) || 0; } catch (e2) { guardado = 0; }
    var minimo = Number(cuerpo.minimo) || 0;
    var numero = Math.max(guardado + 1, minimo + 1);
    try { window.localStorage.setItem(clave, String(numero)); } catch (e3) { /* sin memoria: sin contador */ }
    return { ok: true, numero: numero, clase: cuerpo.clase, ano: cuerpo.ano, version: SCRIPT_ESPERADO, cuenta: cuentaDeAdministracion(), demo: true };
  }

  async function llamar(cuerpo, limiteMs) {
    if (cuerpo && cuerpo.accion === 'numero' && enDemo()) return numeroDeMentira(cuerpo);
    /* Fila 411: el nombre que ve quien recibe el correo, siempre el del centro. */
    if (cuerpo && !cuerpo.nombreRemitente && !(cuerpo && cuerpo.accion === 'numero')) {
      if (!datosDelCentro() && window.Plantillas && window.App && App.E && App.E.gestor) {
        try { await Plantillas.cargarReciente(App.E.gestor); } catch (e) { /* se usa el de siempre */ }
      }
      var nombre = nombreDelRemitente();
      if (nombre) cuerpo.nombreRemitente = nombre;
    }
    if (enDemo()) {
      return new Promise(function (r) {
        setTimeout(function () {
          var cuentaDemo = cuentaDeAdministracion();
          registrarVersionScript(SCRIPT_ESPERADO, cuentaDemo);   /* fila 291: el script de mentira está al día; «Probar» quita el aviso de la demostración */
          /* Fila 772: el script de mentira sabe mandar con formato solo si está «al día» (la misma marca de js/correo-version.js). */
          var alDia = false;
          try { alDia = window.localStorage.getItem('gestor-demo-script-al-dia') === '1'; } catch (e) { /* sin memoria: sin formato */ }
          r({ ok: true, version: SCRIPT_ESPERADO, cuenta: cuentaDemo, demo: true, conFormato: !!(alDia && cuerpo && cuerpo.cuerpoHtml), idEnvio: (cuerpo && cuerpo.idEnvio) || nuevoIdEnvio() });
        }, 300);
      });
    }
    var url = leerUrl();
    if (!url) return { ok: false, motivo: 'No hay ninguna dirección de envío conectada.' };
    var problema = problemaDeDireccion(url);
    if (problema) return { ok: false, motivo: problema };
    /* Un solo reloj para todo el envío, con sus dos intentos como mucho. */
    var corte = (typeof AbortController === 'function') ? new AbortController() : null;
    var reloj = corte ? setTimeout(function () { corte.abort(); }, limiteMs || LIMITE_MS) : null;
    var general = formaGeneral(url);
    var pruebaGeneral = !!general && !generalNoVale();
    var usada = pruebaGeneral ? general : url;
    var intento = await unIntento(usada, cuerpo, corte);
    if (intento.red && pruebaGeneral) {
      /* Mismo cuerpo, mismo idEnvio: si el primero hubiera llegado, el script descarta el duplicado. */
      intento = await unIntento(url, cuerpo, corte);
      usada = url;
      if (!intento.red && !intento.abortado) recordarGeneralNoVale();
    }
    if (reloj) clearTimeout(reloj);
    if (intento.abortado) return { ok: false, sinSaber: true, motivo: NO_SE_SI_HA_SALIDO };
    if (intento.red) return { ok: false, motivo: textoNoHaPasado(url) };
    var respuesta = intento.respuesta;
    var texto = '';
    try { texto = await respuesta.text(); } catch (e) { /* sin cuerpo */ }
    var datos = null;
    try { datos = texto ? JSON.parse(texto) : null; } catch (e) { datos = null; }
    if (!respuesta.ok) {
      return { ok: false, motivo: (datos && datos.motivo) || ('Google ha respondido con un error (' + respuesta.status + ').') };
    }
    if (!datos) return { ok: false, motivo: 'La respuesta no se ha entendido.' };
    /* La general ha contestado bien: de ahora en adelante, esa. */
    if (pruebaGeneral && usada === general) guardarUrl(general);
    /* Aquí sí ha contestado el script de verdad (JSON válido, con
       respuesta.ok). Cuando el envío ha llegado a intentarse
       (`ok: true`, o `version` presente) se sabe algo real de la
       versión, la traiga o no: un `ok:false` de antes de intentarlo
       (clave equivocada, por ejemplo) no dice nada de la versión, y no
       se toca lo que ya se supiera. */
    if (datos.ok === true || Object.prototype.hasOwnProperty.call(datos, 'version')) {
      registrarVersionScript(datos.version, datos.cuenta);
    }
    return datos;
  }

  function enviar(datos, limiteMs) { return llamar(datos, limiteMs); }

  function probar() {
    return llamar({
      prueba: true,
      asunto: 'Prueba de conexión — Gestor de Asuntos',
      cuerpo: 'Si ves este correo, el envío desde el Gestor de Asuntos está conectado.'
    });
  }

  /* ---------- el bloque de Ajustes → Mantenimiento ---------- */

  function bloqueDeAjustes() {
    var ya = document.getElementById('bloque-envio-correo');
    if (ya) return ya;
    var pantalla = document.getElementById('ajustes-tab-mantenimiento');
    if (!pantalla) return null;
    var d = document.createElement('details');
    d.className = 'bloque-ajustes';
    d.id = 'bloque-envio-correo';
    d.innerHTML =
      '<summary>' +
        '<span class="bloque-titulo">Enviar correo</span>' +
        '<span class="bloque-pie" id="envio-correo-resumen"></span>' +
      '</summary>' +
      '<div class="bloque-cuerpo">' +
        '<p class="explica">Para que el botón "Enviar" del cuadro de Correo mande el mensaje de ' +
        'verdad, conecta la cuenta de Administración del centro, una vez. Se guarda solo en este navegador: ' +
        'en cada ordenador hay que conectarla.</p>' +
        '<ol>' +
          '<li>Abre <a href="https://script.google.com" target="_blank" rel="noopener">script.google.com</a> ' +
          'con la cuenta de Administración y entra en el proyecto «Gestor - Correos».</li>' +
          '<li>Copia el código nuevo desde ' +
          '<a href="https://github.com/fmargon780/gestor-asuntos-ies/blob/main/apps-script/gestor-correos.gs" ' +
          'target="_blank" rel="noopener">GitHub</a> y pégalo en lugar del viejo. Guarda.</li>' +
          '<li>Arriba a la derecha: «Implementar» → «Nueva implementación». Tipo: «Aplicación web». ' +
          'Ejecutar como: «Yo». Quién tiene acceso: «Cualquier usuario». Pulsa «Implementar» y ' +
          'acepta los permisos.</li>' +
          '<li>Copia la URL de «Implementar» → «Gestionar implementaciones» (termina en ' +
          '<code>/exec</code>). Después elige <code>prepararEnvio</code> en el desplegable de arriba ' +
          'y pulsa «Ejecutar»: solo sirve para sacar la clave, que sale abajo, en el registro de ' +
          'ejecución.</li>' +
          '<li>Pega aquí abajo la URL con la clave al final, así: <code>URL?k=clave</code>, y pulsa ' +
          '«Probar».</li>' +
        '</ol>' +
        '<p class="nota">Si en el paso 3 no aparece «Cualquier usuario», la cuenta de Administración no deja ' +
        'publicar así y el envío no puede funcionar; díselo a Claude.</p>' +
        '<p class="nota">Cada vez que pegues código nuevo en el script: «Implementar» → «Gestionar ' +
        'implementaciones» → lápiz → Versión: «Nueva versión» → «Implementar». Así se conserva la ' +
        'misma dirección y no hay que volver a pegarla aquí.</p>' +
        '<label class="etiqueta">Dirección de la aplicación web</label>' +
        '<input id="envio-correo-url" class="campo" placeholder="https://script.google.com/macros/s/.../exec?k=...">' +
        '<div class="alta-tipo" style="margin-top:8px">' +
          '<button type="button" class="boton" id="envio-correo-guardar">Guardar</button>' +
          '<button type="button" class="boton" id="envio-correo-probar">Probar</button>' +
        '</div>' +
        '<div id="envio-correo-aviso"></div>' +
        '<div id="envio-correo-cuenta"></div>' +
        '<div id="envio-correo-version-aviso"></div>' +
      '</div>';
    pantalla.appendChild(d);
    return d;
  }

  function pintarResumenBloque() {
    var r = document.getElementById('envio-correo-resumen');
    if (r) r.textContent = tieneConexion() ? 'Conectado' : 'Sin conectar';
    var campo = document.getElementById('envio-correo-url');
    if (campo && document.activeElement !== campo) campo.value = leerUrl();
  }

  /* El aviso ámbar de versión, persistente mientras el script conocido
     siga siendo más viejo que la app (no depende de pulsar «Probar»
     otra vez: se repinta cada vez que se repinta este bloque, con
     window.Gestor.alRefrescar). */
  function pintarAvisoVersion() {
    var caja = document.getElementById('envio-correo-version-aviso');
    if (!caja) return;
    caja.innerHTML = scriptDesactualizado()
      ? '<p class="aviso aviso-ambar">' + U.escapar(textoAvisoVersion()) + '</p>'
      : '';
  }

  function pintarBloqueAjustes() {
    if (!bloqueDeAjustes()) return;
    pintarResumenBloque();
    pintarAvisoVersion();
    pintarCuenta();
    var guardar = document.getElementById('envio-correo-guardar');
    var probarBtn = document.getElementById('envio-correo-probar');
    var aviso = document.getElementById('envio-correo-aviso');
    var campo = document.getElementById('envio-correo-url');
    if (!guardar || !probarBtn || !campo) return;

    function avisarProblema() {
      var problema = problemaDeDireccion(campo.value);
      if (problema && aviso) {
        aviso.innerHTML = '<p class="aviso aviso-rojo">' + U.escapar(problema) + '</p>';
      }
      return !!problema;
    }

    guardar.onclick = function () {
      if (aviso) aviso.innerHTML = '';
      if (avisarProblema()) return;
      guardarUrl(campo.value);
      pintarResumenBloque();
      U.aviso('Dirección guardada en este navegador.', 'bueno');
    };

    probarBtn.onclick = async function () {
      if (aviso) aviso.innerHTML = '';
      if (avisarProblema()) return;
      guardarUrl(campo.value);
      pintarResumenBloque();
      await U.mientrasGuarda(probarBtn, async function () {
        var r = await probar();
        if (r && r.ok) {
          U.aviso('Correo de prueba enviado. Revisa tu bandeja de entrada. (Versión del script: ' +
            (r.version || 'anterior a la fila 130, no se sabe cuál') + ')', 'bueno');
        } else if (aviso) {
          aviso.innerHTML = '<p class="aviso aviso-rojo">' +
            U.escapar((r && r.motivo) || 'No he podido enviarlo.') + '</p>';
        }
        pintarAvisoVersion();
      });
    };
  }

  /* ---------- la línea ámbar al abrir el cuadro de Correo/Séneca ----------

     Los dos cuadros (js/correo-cuadro.js, js/seneca-cuadro.js) montan su
     formulario dentro de #correo-caja, con #correo-formulario o
     #seneca-formulario como raíz (fila 152, ya usado por
     RutaCarpetas.montarEnCuadro para lo mismo). En vez de tocar esos
     ficheros, aquí se envuelve CorreoNucleo.abrirCuadro (js/correo.js):
     se deja que pinte lo suyo y, en cuanto el formulario está en la
     página, se le añade la línea ámbar delante, si toca. */
  function insertarAvisoEnCuadro(intentos) {
    if (!scriptDesactualizado()) return;
    var caja = document.getElementById('correo-caja');
    if (!caja) return;
    var raiz = caja.querySelector('#correo-formulario, #seneca-formulario');
    if (!raiz) {
      if (intentos > 0) setTimeout(function () { insertarAvisoEnCuadro(intentos - 1); }, 80);
      return;
    }
    if (caja.querySelector('.aviso-script-antiguo')) return;
    var linea = document.createElement('p');
    linea.className = 'aviso aviso-ambar aviso-script-antiguo';
    linea.textContent = textoAvisoVersion();
    raiz.parentNode.insertBefore(linea, raiz);
  }

  var enganchadoAlCuadro = false;
  function engancharAlCuadro() {
    if (enganchadoAlCuadro || !window.U || typeof U.envolver !== 'function' || !window.CorreoNucleo) return;
    enganchadoAlCuadro = true;
    U.envolver(window.CorreoNucleo, 'CorreoNucleo.abrirCuadro', 'correo-enviar.js', function (comoEra) {
      return function (a, deSeneca, extra) {
        var resultado = comoEra(a, deSeneca, extra);
        insertarAvisoEnCuadro(15);
        return resultado;
      };
    });
  }

  /* Cierra el cuadro que hubiera abierto (el botón "Enviar" sin
     conexión lo llama antes) y lleva a Ajustes → Mantenimiento, con el
     bloque ya abierto. */
  function irAAjustes() {
    var cerrar = document.getElementById('cuadro-aceptar');
    if (cerrar) cerrar.click();
    App.ir('ajustes');
    if (typeof App.cambiarPestanaAjustes === 'function') App.cambiarPestanaAjustes('ordenador');   /* fila 288 */
    setTimeout(function () {
      var b = bloqueDeAjustes();
      if (b) {
        b.open = true;
        if (b.scrollIntoView) b.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 50);
  }

  /* Se engancha por el mismo punto que usan los demás bloques sueltos
     de Ajustes (js/bandeja-correos.js, js/unir-asuntos.js):
     window.Gestor.alRefrescar, para no envolver nada. A diferencia de
     la bandeja, aquí no hay ninguna carpeta que vigilar: se puede
     repintar el bloque cada vez sin coste, así que no hace falta un
     `arrancado` que lo ejecute solo una vez. */
  var enganchado = false;
  function enganchar() {
    engancharAlCuadro();
    if (enganchado || !window.Gestor) return;
    enganchado = true;
    window.Gestor.alRefrescar.push(pintarBloqueAjustes);
  }
  enganchar();
  if (!enganchado) document.addEventListener('DOMContentLoaded', enganchar);

  return {
    tieneConexion: tieneConexion,
    leerUrl: leerUrl,
    guardarUrl: guardarUrl,
    problemaDeDireccion: problemaDeDireccion,
    formaGeneral: formaGeneral, dominioDe: dominioDe, textoNoHaPasado: textoNoHaPasado,   /* fila 217 */
    enviar: enviar,
    nuevoIdEnvio: nuevoIdEnvio, NO_SE_SI_HA_SALIDO: NO_SE_SI_HA_SALIDO,
    probar: probar,
    irAAjustes: irAAjustes,
    /* fila 178 */
    SCRIPT_ESPERADO: SCRIPT_ESPERADO,
    scriptDesactualizado: scriptDesactualizado,
    /* Fila 772: ¿el correo con formato salió con formato? (el script nuevo lo dice en su respuesta: `conFormato`). */
    salioConFormato: function (respuesta) { return !!(respuesta && respuesta.conFormato === true); },
    /* fila 411 */
    cuentaConocida: leerCuentaConocida, cuentaDeAdministracion: cuentaDeAdministracion, nombreDelRemitente: nombreDelRemitente,
    mismaCuenta: mismaCuenta, lineaDeCuenta: lineaDeCuenta, estadoDeCuenta: estadoDeCuenta, repintarCuenta: repintarCuenta,
    versionConocida: leerVersionConocida,
    registrarVersionScript: registrarVersionScript,   /* fila 471: la usa js/correo-version.js */
    numeroDeFila: numeroDeFila, marcaDemoNumeros: marcaDemoNumeros,   /* fila 949: los usa js/numeros.js */
    /* solo para las pruebas */
    _numeroDeFila: numeroDeFila,
    _registrarVersionScript: registrarVersionScript,
    _textoAvisoVersion: textoAvisoVersion,
    _engancharAlCuadro: engancharAlCuadro
  };
})();
