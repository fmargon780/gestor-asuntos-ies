/* ============================================================
   correo-adjuntos.js — los documentos que se marcan para ir con el
   correo del asunto.

   Hasta el 24-sep-2026 (fila 115, docs/ENVIAR-DESDE-EL-ASUNTO.md) esto
   copiaba los documentos a GESTOR-BANDEJA y dejaba un encargo para que
   Apps Script montara un borrador en Gmail cada minuto: un mecanismo
   que fallaba en silencio (los encargos se quedaban sin recoger) y que
   obligaba a Francisco a irse del asunto a buscar el borrador. Ahora
   los documentos marcados se leen aquí mismo, se pasan a base64 y
   viajan en la llamada que hace js/correo-cuadro.js a la aplicación
   web de Apps Script (js/correo-enviar.js), que manda el correo en el
   momento. Este fichero ya no toca GESTOR-BANDEJA ni `envios.json`.

   Pinta el bloque "Documentos de este asunto" dentro del cuadro de
   Correo (nunca en el de Séneca: allí no hay adjuntos) y deja las
   utilidades para pesarlos y leerlos que usa js/correo-cuadro.js al
   enviar.
   ============================================================ */
var CorreoAdjuntos = (function () {

  var MAXIMO_BYTES = 20 * 1024 * 1024;

  var ultimaLista = [];   /* [{nombre, tam}], de lo último que se ha pintado */
  /* Fila 1042: un formulario en PDF «aún sin guardar» (js/plantilla-pdf.js): sale marcado en la lista, cuenta en el peso
     y solo se guarda en el asunto cuando el correo ha salido. { marca, blob, plantilla, nombre, numero, guardado, alEnviar } */
  var pendiente = null;

  function $(id) { return document.getElementById(id); }

  function tamanoLegible(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  /* ---------- el bloque dentro del cuadro de Correo ---------- */

  /* Devuelve el HTML del bloque, o cadena vacía si el asunto no tiene
     ningún documento (entonces el bloque no se pinta). `marcados`
     (fila 103, docs/EL-HITO-MESA-DE-TRABAJO.md, sección 3): nombres
     que nacen ya marcados —los documentos de un hito, al "Comunicar"
     desde él—; sin él, todos desmarcados, como siempre. Solo marca
     los que de verdad están en la lista de la carpeta. */
  async function pintarBloque(a, marcados) {
    ultimaLista = [];
    if (!a || !a.handle) return '';
    var ficheros;
    try { ficheros = await Carpetas.ficheros(a.handle); } catch (e) { return ''; }
    if (!ficheros.length && !pendiente) return '';

    for (var i = 0; i < ficheros.length; i++) {
      var tam = 0;
      try { tam = (await ficheros[i].handle.getFile()).size; } catch (e) { /* se enseña sin tamaño */ }
      ultimaLista.push({ nombre: ficheros[i].nombre, tam: tam });
    }

    if (pendiente) ultimaLista.push({ nombre: pendiente.marca, tam: pendiente.blob.size, pendiente: true });
    var marcadosLista = marcados || [];
    var filas = ultimaLista.map(function (f) {
      var marcado = marcadosLista.indexOf(f.nombre) !== -1;
      return '<label class="correo-fila">' +
        '<input type="checkbox" class="adjunto-marca" value="' + U.escapar(f.nombre) + '"' +
          (marcado ? ' checked' : '') + '>' +
        '<span><strong>' + U.escapar(f.nombre) + '</strong>' +
        '<span class="suave"> · ' + tamanoLegible(f.tam) + '</span>' +
        /* Fila 436: la línea de datos, para saber cuál es sin abrirlo. */
        (window.DocumentosDatos && !f.pendiente ? DocumentosDatos.lineaHTML(a, f.nombre, null) : '') + '</span>' +
        '</label>';
    }).join('');

    /* Desmarcados de partida: lo normal es mandar uno, no todos. */
    return '<label class="etiqueta">Documentos de este asunto</label>' +
      '<div id="adjuntos-lista">' + filas + '</div>';
  }

  /* ---------- lo que usa js/correo-cuadro.js al enviar ---------- */

  /* Copia de la última lista pintada, con nombre y tamaño de cada
     documento del asunto (no solo los marcados). */
  function listaConTamanos() { return ultimaLista.slice(); }

  function totalBytesDe(nombres) {
    var porNombre = {};
    ultimaLista.forEach(function (f) { porNombre[f.nombre] = f.tam; });
    if (pendiente) porNombre[pendiente.marca] = pendiente.blob.size;
    var total = 0;
    (nombres || []).forEach(function (n) { total += porNombre[n] || 0; });
    return total;
  }

  /* ---------- el formulario en PDF «aún sin guardar» (fila 1042) ---------- */

  function ponerPendiente(p) { pendiente = p; }
  function quitarPendiente() { pendiente = null; }
  function pendienteActual() { return pendiente; }

  /* Reserva su número UNA sola vez (un reintento del envío usa el mismo) y monta su nombre normal. */
  async function reservarPendiente() {
    if (!pendiente) return null;
    if (!pendiente.numero) {
      pendiente.numero = (await Numeros.reservar('documentos', '')).numero;
      var pl = pendiente.plantilla || {};
      pendiente.nombre = Nombres.montarDocumento({ fecha: U.hoyIso(), tipo: pl.tipoDocumento || 'DOCUMENTO', curso: pl.texto || '',
        extension: 'pdf', numeroDoc: pendiente.numero });
    }
    return pendiente;
  }

  /* Tras salir el correo (o no saberse si salió): la copia en la carpeta del asunto, apuntada con su número y su tipo. Una sola vez. */
  async function guardarPendiente(a) {
    var pe = pendiente;
    if (!pe || pe.guardado || !pe.nombre) return false;
    var yaEsta = [];
    try { yaEsta = await Carpetas.ficheros(a.handle); } catch (e) { yaEsta = []; }
    if (!yaEsta.some(function (f) { return f.nombre === pe.nombre; })) {
      await PlantillasDocumento._interno.guardarBlobEnCarpeta(a.handle, pe.nombre, pe.blob);
    }
    pe.guardado = true;
    if (window.DocumentosDatos) {
      try {
        await DocumentosDatos.anotar(a.nombre, pe.numero, { tipo: (pe.plantilla && pe.plantilla.tipoDocumento) || 'DOCUMENTO', fecha: U.hoyIso(), registros: [],
          campos: [], texto: (pe.plantilla && pe.plantilla.texto) || '', hito: '', plantilla: (pe.plantilla && pe.plantilla.id) || '' });
      } catch (e) { /* accesorio: la copia ya está guardada */ }
    }
    return true;
  }

  /* El fichero, en base64 sin el prefijo "data:...;base64,". */
  function aBase64(file) {
    return new Promise(function (resolve, reject) {
      var lector = new FileReader();
      lector.onload = function () {
        var resultado = String(lector.result || '');
        var coma = resultado.indexOf(',');
        resolve(coma !== -1 ? resultado.slice(coma + 1) : resultado);
      };
      lector.onerror = function () { reject(lector.error || new Error('No se ha podido leer el fichero.')); };
      lector.readAsDataURL(file);
    });
  }

  return {
    pintarBloque: pintarBloque,
    listaConTamanos: listaConTamanos,
    totalBytesDe: totalBytesDe,
    tamanoLegible: tamanoLegible,
    aBase64: aBase64,
    ponerPendiente: ponerPendiente, quitarPendiente: quitarPendiente, pendiente: pendienteActual,
    reservarPendiente: reservarPendiente, guardarPendiente: guardarPendiente,
    MAXIMO_BYTES: MAXIMO_BYTES
  };
})();
window.CorreoAdjuntos = CorreoAdjuntos;
