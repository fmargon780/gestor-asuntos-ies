/* ============================================================
   robot-seneca.js — el robot de Séneca, lado de la app (fila 903; reescrito en la fila 953, docs/953-ROBOT-RECORRIDO-ENTERO.md).

   Una extensión de Chrome propia, sin IA (carpeta `extension-seneca/`), hace el recorrido entero: va sola al libro que toca, abre el
   asiento nuevo, lo rellena, ESPERA a que la persona lo guarde (el robot nunca pulsa «Aceptar»), adjunta el PDF y trae el sellado del
   asiento que se acaba de guardar. Aquí está lo de la app:
     - `hayExtension()` y `consultar()`: ¿está instalada, de qué versión, con Séneca abierto y con un registro a medias?;
     - `antesDeRegistrar(nombre)`: lo que se mira antes de mandar nada (robot antiguo, Séneca cerrado, un registro a medias);
     - `registrar(...)`: manda las casillas (con su `id` de Séneca y su orden) y el PDF, y da los avisos según contesta el robot;
     - el sellado que llega se guarda encima del documento, como cuando se guarda a mano el registrado de Séneca
       (js/ruta-copia.js lo reconoce, lee el número y la fecha del sello y la tarea avanza).
   Las reglas de qué va en cada casilla viven aquí, no en el robot: el robot solo sabe moverse por Séneca.
   La app y la extensión hablan con `window.postMessage({ robotSeneca: 1, de: 'app' | 'extension', tipo, … })`.
   Lo que no está claro se deja vacío: nunca se inventa. Sin la extensión, «Registrar» hace lo de siempre.
   ============================================================ */
var RobotSeneca = (function () {

  var pendientes = {};   /* id → { a, nombre, libro, alTerminar } */
  var VERSION_NECESARIA = 2;

  function norm(t) { return U.normalizar(String(t || '')); }

  /* ---------- parte pura: de dónde sale cada campo ---------- */

  /* Función pura (fila 955: sus reglas están en js/robot-seneca-tercero.js). Lo que se sabe de la otra parte del asiento según la clase del tercero del asunto. */
  function contraparteDe(categoria, v) { return RobotSenecaTercero.contraparteDe(categoria, v); }

  /* Función pura. El modo de envío de Séneca según la vía del recorrido; sin equivalente, vacío. */
  function modoDe(via) {
    var v = norm(via);
    if (v === 'correo electronico') return 'Correo electrónico';
    if (v === 'en mano') return 'Entrega en mano';
    if (v === 'correo postal') return 'Correo ordinario';
    return '';
  }

  /* Función pura. Las casillas del asiento, con el `id` fijo que llevan en Séneca (docs/917-SENECA-VISTO.md), en el orden en que se rellenan:
     el tipo de remitente o destinatario va ANTES que el número, porque hasta elegirlo la casilla del número está apagada (`esperar`).
     `sentido`: 'E' o 'S'. Lo que va vacío, el robot lo deja. */
  function casillasDe(sentido, o) {
    var contra = Object.assign({ lista: '', tipo: '', documento: '', centro: '', descripcion: '', nombre: '' }, o.contraparte || {}), entrada = sentido === 'E';
    /* Fila 955: tras escribir el número (o el código de centro) el robot pulsa la lupa, que trae el nombre; si Séneca no la encuentra, el nombre va en «Descripción». */
    var siNo = contra.nombre ? { id: 'T_DESCRIPCION', nombre: 'Descripción', valor: contra.nombre.slice(0, RobotSenecaTercero.LARGO_DESCRIPCION) } : null;
    var c = [
      { id: 'C_CATALOGO', nombre: 'Clase de documento', valor: o.clase || '' },
      { id: 'X_PROASILIBCEN', nombre: entrada ? 'Procedencia' : 'Destino', valor: contra.lista },
      { id: 'D_TIP_REM', nombre: entrada ? 'Tipo de remitente' : 'Tipo de destinatario', valor: contra.tipo }
    ];
    if (contra.centro) c.push({ id: 'CODIGO_CENTRO', nombre: 'Código de centro', valor: contra.centro, esperar: true, lupa: true, siNo: siNo });
    else c.push({ id: 'C_NUMIDE', nombre: 'Número de documento', valor: contra.documento, esperar: true, lupa: !!contra.documento, siNo: contra.documento ? siNo : null });
    if (contra.descripcion) c.push({ id: 'T_DESCRIPCION', nombre: 'Descripción', valor: contra.descripcion, esperar: true });
    c.push({ id: 'T_RESUMEN', nombre: 'Extracto', valor: o.extracto || '' });
    c.push({ id: 'C_RECEPCION', nombre: entrada ? 'Modo de recepción' : 'Modo de envío', valor: entrada ? RobotSenecaTercero.modoDeRecepcion(o.deCorreo) : modoDe(o.via) });
    return c;
  }

  /* Función pura. ¿De entrada o de salida? El papel que llega se registra de entrada; el que hacemos, de salida; en «nos llega y lo devolvemos», el paso. */
  function sentidoDe(rec, paso) { return rec.entra && paso !== 'registradoSalida' ? 'E' : 'S'; }

  /* ---------- hablar con la extensión ---------- */

  function enviar(m) { window.postMessage(Object.assign({ robotSeneca: 1, de: 'app' }, m), window.location.origin); }

  var presente = null, versionVista = 0, contestaciones = {};
  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== window || !m || m.robotSeneca !== 1 || m.de !== 'extension') return;
    if (m.tipo === 'presente') {
      presente = true; versionVista = m.version || 1;
      if (m.n && contestaciones[m.n]) contestaciones[m.n](m);
      return;
    }
    if (m.tipo === 'estado') alLlegarEstado(m);
  });

  /* ¿Está la extensión? Se le pregunta y se espera un momento a que conteste. */
  function hayExtension() {
    if (presente) return Promise.resolve(true);
    return new Promise(function (ok) {
      enviar({ tipo: 'hola' });
      var n = 0;
      var t = setInterval(function () { n++; if (presente || n >= 6) { clearInterval(t); ok(!!presente); } }, 100);
    });
  }

  /* Lo que dice la extensión ahora: { version, seneca (¿hay una página de Séneca abierta con sesión?), trabajo (el registro a medias, si lo hay) }.
     Un robot de la versión 1 contesta sin `n`: vale su primera contestación. */
  function consultar() {
    return new Promise(function (ok) {
      var n = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), hecho = false;
      var fin = function (m) { if (hecho) return; hecho = true; delete contestaciones[n]; clearTimeout(t); ok(m); };
      contestaciones[n] = fin;
      var t = setTimeout(function () { fin(presente ? { version: versionVista || 1, seneca: false, trabajo: null } : null); }, 900);
      enviar({ tipo: 'hola', n: n });
    });
  }

  function aBase64(bytes) {
    var s = '', t = 32768;
    for (var i = 0; i < bytes.length; i += t) s += String.fromCharCode.apply(null, bytes.subarray(i, i + t));
    return btoa(s);
  }
  function deBase64(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

  /* Antes de mandar nada. Devuelve 'sigue' (se puede registrar con el robot), 'usual' (el robot de ese ordenador es antiguo: «Registrar» hace lo de siempre)
     o 'nada' (no se hace nada: Séneca no está abierto, o la persona prefiere seguir con el registro a medias). Avisa en ámbar de lo que toque. */
  async function antesDeRegistrar() {
    var e = await consultar();
    if (!e) return 'usual';
    if ((e.version || 1) < VERSION_NECESARIA) { U.aviso('El robot de este ordenador es antiguo.', 'ambar'); return 'usual'; }
    if (!e.seneca) { U.aviso('Séneca no está abierto en este navegador. Entra y vuelve a pulsar Registrar.', 'ambar'); return 'nada'; }
    if (e.trabajo) {
      var cuerpo = '<p>Estás registrando «' + U.escapar(e.trabajo.nombrePdf || 'otro documento') + '» en Séneca y no lo has terminado.</p>' +
        '<p>Puedes seguir con él, o cancelarlo y registrar este.</p>';
      if (!(await U.preguntar('Hay un registro a medias', cuerpo, 'Cancelarlo y registrar este', false, 'Seguir con él'))) return 'nada';
      enviar({ tipo: 'cancelar', id: e.trabajo.id });
      delete pendientes[e.trabajo.id];
      await new Promise(function (ok) { setTimeout(ok, 300); });   /* que la extensión lo quite de su mesa antes de dejar el nuevo */
    }
    return 'sigue';
  }

  async function alLlegarEstado(m) {
    var p = pendientes[m.id];
    if (!p && m.sellado) { U.aviso('Ha llegado un sellado de Séneca, pero no sé de qué papel es. Guárdalo a mano encima del documento.', 'ambar'); return; }
    if (!p && m.fase !== 'fallo') return;   /* los avisos de un trabajo que esta página no lanzó (recargada) solo valen si algo ha ido mal */
    if (p && p.ir) {   /* fila 965: llevar Séneca a una pantalla */
      delete pendientes[m.id];
      if (m.fase === 'fallo') U.aviso(m.mensaje, 'ambar');
      if (p.alTerminar) p.alTerminar(m);
      return;
    }
    if (m.fase === 'cancelado') { delete pendientes[m.id]; return; }   /* la persona salió del asiento sin guardar: sin aviso de fallo */
    if (m.fase === 'rellenado') {
      var faltan = m.faltan || [];
      U.aviso('He mandado el asiento a Séneca: ' + p.libro + '. Repásalo y pulsa Aceptar.', 'bueno');
      if (faltan.length) U.aviso('No he podido rellenar: ' + faltan.join(', ') + '. Ponlo tú.', 'ambar');
      if (m.noEncuentra) U.aviso('Séneca no encuentra a esta persona. He escrito su nombre en Descripción.', 'ambar');   /* fila 955 */
      if (p.recortado) U.aviso('He recortado el extracto a ' + RobotSenecaTercero.LARGO_EXTRACTO + ' caracteres.', 'ambar');
      return;
    }
    if (p && m.fase === 'sellado' && m.sellado) {
      delete pendientes[m.id];
      try {
        /* Como al guardar a mano el registrado: se escribe encima, sin pasar por la escritura de la app (que borraría la copia de seguridad) y se deja mirar. */
        var fh = await p.a.handle.getFileHandle(p.nombre);
        var w = await fh.createWritable();
        await w.write(deBase64(m.sellado));
        await w.close();
        if (window.RutaCopia) await RutaCopia.mirar();
        U.aviso('He traído el sellado de Séneca.', 'bueno');
      } catch (e) { U.aviso('Séneca ha sellado el PDF, pero no he podido guardarlo: ' + U.mensajeDeError(e), 'ambar'); }
      if (p.alTerminar) p.alTerminar();
      return;
    }
    if (m.fase === 'fallo') { delete pendientes[m.id]; U.aviso(m.mensaje, 'ambar'); }
  }

  /* «Registrar» con la extensión. Devuelve true si se ha mandado al robot (si no, quien llama hace lo de siempre).
     Antes, quien llama ha pasado por `antesDeRegistrar`. */
  async function registrar(a, nombre, rec, paso, alTerminar, sentidoFijo) {   /* fila 910: `sentidoFijo` ('E' o 'S') si quien llama ya lo ha decidido */
    if (!window.RecorridoTipo || !(await hayExtension())) return false;
    try {
      var h = await a.handle.getFileHandle(nombre);
      var bytes = new Uint8Array(await (await h.getFile()).arrayBuffer());
      var sentido = sentidoFijo === 'E' || sentidoFijo === 'S' ? sentidoFijo : sentidoDe(rec, paso);
      var valores = await Plantillas.valoresDeAsunto(a);
      var categoria = (a.ficha && a.ficha.categoria) || (a.leido && a.leido.categoria) || '';
      var extracto = '';
      try { extracto = await AsuntoExtracto.extractoDeDocumento(a, nombre); } catch (e) { extracto = ''; }
      var corto = RobotSenecaTercero.extractoDe(extracto);
      var leido = (window.Documentos && Documentos.leerNombre(nombre, a.ficha)) || {};
      var datosDoc = (window.DocumentosDatos && leido.numero && DocumentosDatos.de(a.ficha, leido.numero)) || {};
      var tipo = leido.tipo || '';
      var contraparte = contraparteDe(categoria, await RobotSenecaTercero.datosDeAsunto(a, categoria, valores));
      var clase = RecorridoTipo.claseDe(tipo, sentido);   /* fila 954: la clase del libro que toca */
      if (!clase) U.aviso('El tipo ' + (tipo || 'de este documento') + ' no tiene clase para el Libro de ' + (sentido === 'E' ? 'entrada' : 'salida') + '. Elígela en su recorrido.', 'ambar');
      var casillas = casillasDe(sentido, { clase: clase, contraparte: contraparte, extracto: corto.texto, via: rec.via, deCorreo: !!datosDoc.deCorreo });
      var id = 'r' + Date.now().toString(36), libro = sentido === 'E' ? 'Libro de entrada' : 'Libro de salida';
      pendientes[id] = { a: a, nombre: nombre, libro: libro, alTerminar: alTerminar, recortado: corto.recortado };
      enviar({ tipo: 'registrar', id: id, sentido: sentido === 'E' ? 'entrada' : 'salida', libro: libro, nombrePdf: nombre, pdf: aBase64(bytes), casillas: casillas });
      return true;
    } catch (e) {
      U.aviso('No he podido pasarle el asiento al robot de Séneca: ' + U.mensajeDeError(e), 'ambar');
      return false;
    }
  }

  /* Fila 965: lleva la pestaña de Séneca a una pantalla, pulsando los menús de `ruta` uno tras otro (no rellena ni pulsa nada más).
     Devuelve { estado }: 'sinRobot' (no hay extensión), 'antiguo' (su robot no sabe ir), 'sinSeneca' (Séneca cerrado o sin sesión), 'ocupado' (está registrando
     un documento) o 'mandado'; en este último caso `alTerminar(m)` se llama con la contestación del robot (`m.fase`: 'llegado' o 'fallo' con `m.mensaje`). */
  async function ir(ruta, alTerminar) {
    if (!(await hayExtension())) return { estado: 'sinRobot' };
    var e = await consultar();
    if (!e) return { estado: 'sinRobot' };
    if (!e.ir) return { estado: 'antiguo' };
    if (!e.seneca) return { estado: 'sinSeneca' };
    if (e.trabajo) return { estado: 'ocupado' };
    var id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    pendientes[id] = { ir: true, alTerminar: alTerminar };
    enviar({ tipo: 'ir', id: id, ruta: ruta });
    return { estado: 'mandado', id: id };
  }

  return { ir: ir, contraparteDe: contraparteDe, modoDe: modoDe, casillasDe: casillasDe, sentidoDe: sentidoDe, hayExtension: hayExtension, consultar: consultar, antesDeRegistrar: antesDeRegistrar, registrar: registrar };
})();
window.RobotSeneca = RobotSeneca;
