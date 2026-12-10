/* ============================================================
   robot-seneca.js — el robot de Séneca, lado de la app (7-dic-2026, fila 903, docs/903-ROBOT-DE-SENECA.md).

   Una extensión de Chrome propia, sin IA (carpeta `extension-seneca/`), rellena el asiento del registro de Séneca con los
   datos del asunto y, DESPUÉS de que la persona lo guarde, adjunta el PDF y trae el sellado. Aquí está lo de la app:
     - `hayExtension()`: ¿está instalada y con Séneca a mano? (se pregunta con un mensaje de la página, sin más permisos);
     - `registrar(a, h, g, rec, paso)`: manda los datos del asiento y el PDF, y avisa «Repasa el asiento en Séneca y pulsa Guardar»;
     - el sellado que llega se guarda encima del documento, como cuando se guarda a mano el registrado de Séneca
       (js/ruta-copia.js lo reconoce, lee el número y la fecha del sello y la tarea avanza).
   La app y la extensión hablan con `window.postMessage({ robotSeneca: 1, de: 'app' | 'extension', tipo, … })`.
   Lo que no está claro se deja vacío: nunca se inventa. Sin la extensión, «Registrar» hace lo de siempre.
   ============================================================ */
var RobotSeneca = (function () {

  var pendientes = {};   /* id → { a, nombre } */

  function norm(t) { return U.normalizar(String(t || '')); }

  /* ---------- parte pura: de dónde sale cada campo ---------- */

  /* Función pura. Lo que se sabe de la otra parte del asiento según la clase del tercero del asunto. Lo demás, vacío. */
  function contraparteDe(categoria, valores) {
    valores = valores || {};
    if (categoria === 'ALUMNADO') return { lista: 'Alumnado', tipo: 'Alumnado', documento: '' };
    if (categoria === 'TUTORES LEGALES') return { lista: 'Tutores Legales', tipo: 'Familia de alumnado', documento: valores.dni || '' };
    if (categoria === 'EMPRESAS') return { lista: 'Proveedores', tipo: 'Persona jurídica', documento: valores.referencia || '' };
    if (categoria === 'ADMINISTRACIONES') return { lista: '', tipo: 'Unidad administrativa', documento: '' };
    return { lista: '', tipo: '', documento: '' };
  }

  /* Función pura. El modo de envío de Séneca según la vía del recorrido; sin equivalente, vacío. */
  function modoDe(via) {
    var v = norm(via);
    if (v === 'correo electronico') return 'Correo electrónico';
    if (v === 'en mano') return 'Entrega en mano';
    if (v === 'correo postal') return 'Correo ordinario';
    return '';
  }

  /* Función pura. Los campos del asiento, con la etiqueta que lleva en Séneca. `sentido`: 'E' o 'S'. */
  function camposDe(sentido, o) {
    var contra = o.contraparte || { lista: '', tipo: '', documento: '' };
    if (sentido === 'E') {
      return [
        { etiqueta: 'Clase de documento', valor: o.clase || '' },
        { etiqueta: 'Procedencia', valor: contra.lista },
        { etiqueta: 'Extracto', valor: o.extracto || '' },
        { etiqueta: 'Modo de recepción', valor: '' },
        { etiqueta: 'Tipo', valor: contra.tipo },
        { etiqueta: 'DNI/Pasaporte/CIF', valor: contra.documento }
      ];
    }
    return [
      { etiqueta: 'Clase de documento', valor: o.clase || '' },
      { etiqueta: 'Destino', valor: contra.lista },
      { etiqueta: 'Extracto', valor: o.extracto || '' },
      { etiqueta: 'Modo de envío', valor: modoDe(o.via) },
      { etiqueta: 'Tipo', valor: contra.tipo },
      { etiqueta: 'DNI/Pasaporte/CIF', valor: contra.documento }
    ];
  }

  /* Función pura. ¿De entrada o de salida? El papel que llega se registra de entrada; el que hacemos, de salida; en «nos llega y lo devolvemos», el paso. */
  function sentidoDe(rec, paso) { return rec.entra && paso !== 'registradoSalida' ? 'E' : 'S'; }

  /* ---------- hablar con la extensión ---------- */

  function enviar(m) { window.postMessage(Object.assign({ robotSeneca: 1, de: 'app' }, m), window.location.origin); }

  var presente = null;
  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.source !== window || !m || m.robotSeneca !== 1 || m.de !== 'extension') return;
    if (m.tipo === 'presente') { presente = true; return; }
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

  function aBase64(bytes) {
    var s = '', t = 32768;
    for (var i = 0; i < bytes.length; i += t) s += String.fromCharCode.apply(null, bytes.subarray(i, i + t));
    return btoa(s);
  }
  function deBase64(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

  async function alLlegarEstado(m) {
    var p = pendientes[m.id];
    if (!p && m.sellado) { U.aviso('Ha llegado un sellado de Séneca, pero no sé de qué papel es. Guárdalo a mano encima del documento.', 'ambar'); return; }
    if (!p && m.fase !== 'fallo') return;   /* los avisos de un trabajo que esta página no lanzó (recargada) solo valen si algo ha ido mal */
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
    if (m.fase === 'fallo') { delete pendientes[m.id]; U.aviso(m.mensaje, 'ambar'); return; }
    if (m.mensaje) U.aviso(m.mensaje, m.faltan && m.faltan.length ? 'ambar' : 'bueno');
  }

  /* «Registrar» con la extensión. Devuelve true si se ha mandado al robot (si no, quien llama hace lo de siempre). */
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
      var campos = camposDe(sentido, { clase: rec.claseSeneca || '', contraparte: contraparteDe(categoria, valores), extracto: extracto, via: rec.via });
      var id = 'r' + Date.now().toString(36);
      pendientes[id] = { a: a, nombre: nombre, alTerminar: alTerminar };
      enviar({ tipo: 'registrar', id: id, libro: sentido === 'E' ? 'Libro de entrada' : 'Libro de salida', nombrePdf: nombre, pdf: aBase64(bytes), campos: campos });
      U.aviso('He mandado el asiento al robot de Séneca. Ábrelo en Séneca: ' + (sentido === 'E' ? 'Libro de entrada' : 'Libro de salida') + '.', 'bueno');
      return true;
    } catch (e) {
      U.aviso('No he podido pasarle el asiento al robot de Séneca: ' + U.mensajeDeError(e), 'ambar');
      return false;
    }
  }

  return { contraparteDe: contraparteDe, modoDe: modoDe, camposDe: camposDe, sentidoDe: sentidoDe, hayExtension: hayExtension, registrar: registrar };
})();
window.RobotSeneca = RobotSeneca;
