/* ============================================================
   plantilla-pdf.js — una plantilla en PDF, tal cual (fila 1042,
   docs/1042-FORMULARIOS-DEL-CENTRO-EN-PDF.md).

   Una plantilla de documento puede ser un PDF (un formulario del centro,
   a menudo escaneado). No se rellena ni se le quita nada. Al elegirla en
   «Generar documento ▾» (o desde una tarea de generar) no se guarda
   nada: se abre aquí en grande, con tres botones:

     - «Imprimir»: el cuadro de imprimir del navegador y una línea en el
       registro del asunto («Impreso el formulario «…»»). No guarda copia
       ni gasta número de documento. La línea se apunta al pulsar (la app
       no puede saber si luego se canceló la impresión) y una sola vez
       mientras la ventana siga abierta.
     - «Enviar por correo»: el cuadro de Correo de siempre con el PDF ya
       marcado como adjunto «aún sin guardar» (js/correo-adjuntos.js). Al
       salir el correo queda en el asunto una copia, con su número, su
       nombre normal y su tipo de documento. Cerrado sin enviar, no queda
       nada.
     - «Cerrar» (y Escape).

   Con «solo consultar» o un directivo: se puede ver; imprimir no apunta
   nada; enviar no sale.
   ============================================================ */
var PlantillaPdf = (function () {

  /* Fila 1053: lo que se dice en un grupo cuando las plantillas que habría son PDF (js/personas-del-grupo.js y js/tarea-de-grupo-acciones.js). */
  var SOLO_PDF_EN_GRUPO = 'Las plantillas de este tipo son PDF y no se rellenan para cada persona. Ábrelas desde «Generar documento ▾», arriba, para imprimirlas o enviarlas.';

  var capa = null;
  var actual = null;   /* { asunto, p, blob, url, hito, idPasoGuion, apuntado } */

  function consulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function directivo() { return !!(window.Perfil && Perfil.esDirectivo && Perfil.esDirectivo()); }
  function sinEscritura() { return consulta() || directivo(); }

  /* El PDF de la plantilla, leído de `_GESTOR/PLANTILLAS`. null (con su aviso) si no se encuentra o no se puede leer. */
  async function leer(p) {
    try {
      var dir = await PlantillasDocumento._interno.carpetaDePlantillas();
      var h = await dir.getFileHandle(p.fichero);
      return await h.getFile();
    } catch (e) {
      U.aviso('No encuentro «' + p.fichero + '» en _GESTOR/PLANTILLAS.', 'malo');
      return null;
    }
  }

  function construir() {
    if (capa) return;
    capa = document.createElement('div');
    capa.id = 'pdf-formulario';
    capa.className = 'word-visor pdf-formulario oculto';
    capa.innerHTML =
      '<div class="word-visor-barra">' +
        '<span class="word-visor-nombre"></span>' +
        '<span class="word-visor-botones">' +
          '<button type="button" class="boton boton-principal pdf-formulario-imprimir">Imprimir</button>' +
          '<button type="button" class="boton pdf-formulario-enviar">Enviar por correo</button>' +
          '<button type="button" class="boton pdf-formulario-cerrar">Cerrar</button>' +
        '</span>' +
      '</div>' +
      '<div class="pdf-formulario-hoja"></div>';
    document.body.appendChild(capa);
    capa.querySelector('.pdf-formulario-cerrar').onclick = cerrar;
    capa.querySelector('.pdf-formulario-imprimir').onclick = imprimir;
    capa.querySelector('.pdf-formulario-enviar').onclick = enviar;
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && abierto() && !visibleOtroCuadro()) cerrar(); });
  }

  function visibleOtroCuadro() { var c = document.getElementById('capa'); return !!(c && !c.classList.contains('oculto')); }

  function abierto() { return !!(capa && !capa.classList.contains('oculto')); }

  /* Abre el PDF de la plantilla `p` para el asunto. `op`: { hito, idPasoGuion } si viene de una tarea o de un hito.
     Devuelve cuando la ventana está a la vista (no espera a que se cierre). */
  async function abrir(asunto, p, op) {
    var blob = await leer(p);
    if (!blob) return false;
    construir();
    if (actual && actual.url) URL.revokeObjectURL(actual.url);
    op = op || {};
    var pdf = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
    actual = { asunto: asunto, p: p, blob: pdf, url: URL.createObjectURL(pdf), hito: op.hito || null, idPasoGuion: op.idPasoGuion || '', apuntado: false };
    capa.querySelector('.word-visor-nombre').textContent = p.nombre;
    var sinAsunto = !asunto;   /* «Ver» desde la pantalla de plantillas: sin asunto no hay dónde apuntar ni enviar */
    capa.querySelector('.pdf-formulario-enviar').classList.toggle('oculto', sinAsunto);
    capa.querySelector('.pdf-formulario-enviar').disabled = sinEscritura();
    capa.querySelector('.pdf-formulario-enviar').title = sinEscritura() ? 'Aquí no se puede enviar' : '';
    var hoja = capa.querySelector('.pdf-formulario-hoja');
    hoja.innerHTML = '';
    var marco = document.createElement('iframe');
    marco.className = 'pdf-formulario-marco';
    marco.title = p.nombre;
    marco.src = actual.url;
    hoja.appendChild(marco);
    capa.classList.remove('oculto');
    document.body.classList.add('con-word-visor');
    return true;
  }

  function cerrar() {
    if (!capa) return;
    capa.classList.add('oculto');
    document.body.classList.remove('con-word-visor');
    capa.querySelector('.pdf-formulario-hoja').innerHTML = '';
    if (actual && actual.url) URL.revokeObjectURL(actual.url);
    actual = null;
  }

  /* Lo que se apunta cuando se imprime o sale el correo: la tarea de generar queda hecha. */
  async function marcarTarea(x) {
    var asunto = x.asunto, hito = x.hito;
    if (!hito || !window.Hitos) return;
    try {
      if (x.idPasoGuion && Hitos.marcarGuion) await Hitos.marcarGuion(asunto.nombre, hito.id, x.idPasoGuion, { hecho: true });
      else if (Hitos.marcarGuionPorAccion) await Hitos.marcarGuionPorAccion(asunto, hito.id, 'generar');
      if (window.HitosPanel && HitosPanel.programarRepintado) HitosPanel.programarRepintado();
    } catch (e) { U.accesorio('No he podido marcar la tarea', e); }
  }

  /* La línea del registro: al hito si lo hay (su historia), si no a la libreta del asunto; nunca las dos. */
  async function apuntar(x, texto) {
    try {
      if (x.hito && window.Hitos) await Hitos.anadirNota(x.asunto.nombre, x.hito.id, texto);
      else if (window.Notas) await Notas.anadirAuto(x.asunto, texto);
    } catch (e) { U.accesorio('No he podido apuntarlo en el registro del asunto', e); }
  }

  async function imprimir() {
    var x = actual;
    if (!x) return;
    var marco = capa.querySelector('.pdf-formulario-marco');
    var impreso = false;
    try {
      if (marco && marco.contentWindow) { marco.contentWindow.focus(); marco.contentWindow.print(); impreso = true; }
    } catch (e) { impreso = false; }
    if (!impreso) U.aviso('No he podido abrir la ventana de imprimir desde aquí. Usa el botón de imprimir del visor del navegador.', 'ambar');
    if (!x.asunto || sinEscritura() || x.apuntado) return;
    x.apuntado = true;   /* una sola línea mientras siga abierta, aunque se pulse varias veces */
    await apuntar(x, 'Impreso el formulario «' + x.p.nombre + '»');
    await marcarTarea(x);
  }

  async function enviar() {
    var x = actual;
    if (!x || !x.asunto || sinEscritura() || !window.CorreoNucleo || !window.CorreoAdjuntos) return;
    var marca = '«' + x.p.nombre + '» · PDF aún sin guardar';
    CorreoAdjuntos.ponerPendiente({
      marca: marca, blob: x.blob, plantilla: x.p, nombre: '', numero: '', guardado: false,
      alEnviar: function () { return marcarTarea(x); }
    });
    try { await CorreoNucleo.abrirCuadro(x.asunto, false, { adjuntosMarcados: [marca] }); }
    finally { CorreoAdjuntos.quitarPendiente(); }
  }

  /* «Ver» una plantilla en PDF desde Herramientas › Plantillas: se mira, sin asunto. */
  function ver(p) { return abrir(null, p, {}); }

  return { SOLO_PDF_EN_GRUPO: SOLO_PDF_EN_GRUPO, ver: ver, abrir: abrir, cerrar: cerrar, abierto: abierto, imprimir: imprimir, enviar: enviar, leer: leer };
})();
window.PlantillaPdf = PlantillaPdf;
