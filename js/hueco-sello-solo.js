/* ============================================================
   hueco-sello-solo.js — el sitio del sello de registro, sin pulsar nada
   (7-dic-2026, fila 902, docs/902-HUECO-PARA-EL-SELLO-SOLO.md).

   La primera vez que el PDF de un papel va a una firma o a un registro (lo que ocurra antes), la app mira si hay algo
   en el sitio donde Séneca pone el sello y, si lo hay, hace el hueco ella sola con la misma cuenta de «Ajustar tamaño»
   (js/pdf-margenes.js). Después ya no lo vuelve a tocar (`selloMirado` en los datos del documento).

     - El sitio: arriba a la derecha si toca registro de entrada, arriba a la izquierda si toca de salida; lo dice el
       recorrido del tipo de documento (js/recorrido-tipo.js). Con los dos registros, los dos lados. Alto: la medida
       «Hueco para el sello de registro» de Ajustes. Solo arriba: abajo no se hace nada solo.
     - Hecho el hueco: aviso verde y el original sin tocar a las versiones previas (js/versiones-previas.js).
     - Sitio libre: nada, ni aviso. PDF con firma electrónica y sitio ocupado: no se toca, aviso ámbar. Hueco que no
       cabe: aviso ámbar. Nunca impide poner a la firma ni registrar: si algo falla, aviso ámbar y el paso sigue.
     - Solo PDF, y nunca en solo consulta.
   Lo llaman js/tarea-papel.js (poner a la firma), js/tarea-papel-pintar.js («Registrar» de la tarea),
   js/ficha-documentos-fila.js y js/hitos-documento-menu.js («Registrar» del documento).
   ============================================================ */
var HuecoSelloSolo = (function () {

  var AVISO_FIRMADO = 'El texto pisa el sitio del sello, pero el PDF lleva firma electrónica y no se puede cambiar.';
  var AVISO_NO_CABE = 'El texto pisa el sitio del sello, pero el hueco que pide no cabe en esta hoja. Baja las medidas en Ajustes.';

  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function esPdf(nombre) { return /\.pdf$/i.test(String(nombre || '')); }

  /* Función pura. Los lados de arriba donde cae el sello según el recorrido: 'D' (derecha, registro de entrada) e 'I'
     (izquierda, registro de salida). `alRegistrar`: la persona ha pulsado «Registrar»; si el recorrido no dice nada,
     vale el sentido natural del papel (el que llega, entrada; el que sale, salida). */
  function lados(rec, alRegistrar) {
    rec = rec || {};
    var salida = [];
    if (rec.entra !== false) {
      if (rec.registro) salida.push('D');
      if (rec.devuelve && rec.registroSalida) salida.push('I');
    }
    else if (rec.registro) salida.push('I');
    if (!salida.length && alRegistrar) salida.push(rec.entra !== false ? 'D' : 'I');
    return salida;
  }

  function fichaDe(a) {
    var r = window.App && App.E && App.E.registro;
    return (r && r.asuntos && a && r.asuntos[a.nombre]) || (a && a.ficha) || null;
  }

  async function leerBytes(a, nombre) {
    try {
      var h = await a.handle.getFileHandle(nombre);
      return new Uint8Array(await (await h.getFile()).arrayBuffer());
    } catch (e) { return null; }   /* no está o no se puede abrir: no hay nada que mirar */
  }

  /* El original sin tocar a las versiones previas, con otro nombre para no pisar el que se queda. */
  async function guardarOriginal(a, nombre, bytes) {
    var base = nombre.replace(/(\.[A-Za-z0-9]+)$/, ' SIN HUECO$1'), copia = base, n = 1;
    while (await Carpetas.existeFichero(a.handle, copia)) { n++; copia = base.replace(/(\.[A-Za-z0-9]+)$/, ' (' + n + ')$1'); }
    await Carpetas.escribirBytes(a.handle, copia, bytes, 'application/pdf');
    await VersionesPrevias.mover(a.handle, copia);
  }

  async function apuntarMirado(a, numero) {
    if (!numero || !window.DocumentosDatos) return;
    try { await DocumentosDatos.anotar(a.nombre, numero, { selloMirado: true }); }
    catch (e) { if (U.accesorio) U.accesorio('No he podido apuntar que ya miré el sitio del sello', e); }
  }

  /* Mira el PDF `nombre` del asunto `a` (documento `numero`, con el recorrido `rec`) y, si hace falta, le hace hueco.
     Devuelve 'hecho' | 'libre' | 'firmado' | 'no-cabe' | 'nada'. Nunca lanza: nada de esto frena el paso. */
  async function revisar(a, nombre, numero, rec, alRegistrar) {
    try {
      if (soloLectura() || !a || !a.handle || !esPdf(nombre) || !window.PdfMargenes || !window.PrepararDocumento) return 'nada';
      var datos = window.DocumentosDatos ? DocumentosDatos.de(fichaDe(a), numero) : null;
      if (datos && datos.selloMirado) return 'nada';
      var sitio = lados(rec, alRegistrar);
      if (!sitio.length) return 'nada';
      var bytes = await leerBytes(a, nombre);
      if (!bytes) return 'nada';
      var medidas = await App.margenesPdfLeer();
      var libre;
      try { libre = await PrepararDocumento.todoLibre(await PrepararDocumento.abrirConPdfJs(bytes), medidas.arribaCm, 0, sitio); }
      catch (e) { U.aviso('No he podido mirar si el sello tiene sitio: ' + U.mensajeDeError(e), 'ambar'); return 'nada'; }
      if (libre) { await apuntarMirado(a, numero); return 'libre'; }
      if (PdfMargenes.pareceFirmado(bytes)) { U.aviso(AVISO_FIRMADO, 'ambar'); await apuntarMirado(a, numero); return 'firmado'; }
      var nuevo;
      try { nuevo = await PdfMargenes.conHueco(bytes, medidas.arribaCm, 0); }
      catch (e2) {
        U.aviso(e2 && e2.name === 'HuecoNoCabe' ? AVISO_NO_CABE : 'No he podido hacer el hueco para el sello: ' + U.mensajeDeError(e2), 'ambar');
        await apuntarMirado(a, numero);
        return 'no-cabe';
      }
      await guardarOriginal(a, nombre, bytes);
      await Carpetas.escribirBytes(a.handle, nombre, nuevo, 'application/pdf');
      await apuntarMirado(a, numero);
      U.aviso('He hecho hueco para el sello.', 'bueno');
      return 'hecho';
    } catch (e3) {
      U.aviso('No he podido hacer el hueco para el sello: ' + U.mensajeDeError(e3), 'ambar');
      return 'nada';
    }
  }

  /* El nombre del PDF de un documento (por su número) en la carpeta del asunto, o ''. */
  async function pdfDe(a, numero) {
    try {
      var ficheros = await Carpetas.ficheros(a.handle);
      var suyo = ficheros.filter(function (f) { return numero && f.nombre.indexOf(numero) !== -1 && esPdf(f.nombre); })[0];
      return suyo ? suyo.nombre : '';
    } catch (e) { return ''; }
  }

  /* De una tarea de papel (poner a la firma o registrar): `rec` es el recorrido de la tarea. */
  async function deTarea(a, g, rec, alRegistrar) {
    var numero = g && g.papelDoc && g.papelDoc.numero;
    if (!numero || !a || !a.handle) return 'nada';
    var nombre = await pdfDe(a, numero);
    return nombre ? revisar(a, nombre, numero, rec, alRegistrar) : 'nada';
  }

  /* De «Registrar» en un documento (la ficha y la mesa del hito): el recorrido sale del tipo del documento. */
  async function alRegistrar(a, nombre) {
    if (!a || !esPdf(nombre) || !window.Numeros || !window.RecorridoTipo) return 'nada';
    var numero = Numeros.delNombreDeDocumento(nombre);
    var datos = window.DocumentosDatos ? DocumentosDatos.de(fichaDe(a), numero) : null;
    if (!numero || !datos || !datos.tipo) return 'nada';
    return revisar(a, nombre, numero, RecorridoTipo.de(datos.tipo), true);
  }

  return { lados: lados, revisar: revisar, deTarea: deTarea, alRegistrar: alRegistrar };
})();
window.HuecoSelloSolo = HuecoSelloSolo;
