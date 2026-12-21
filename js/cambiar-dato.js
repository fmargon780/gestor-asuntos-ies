/* ============================================================
   cambiar-dato.js — «Cambiar» un dato ya escrito en un asunto (fila 837, 3-dic-2026,
   docs/837-CAMBIAR-UN-DATO-DEL-ASUNTO.md; tema 823).

   En «Campos de este asunto» de un asunto ABIERTO, cada dato con valor de fecha, número, importe, cuenta bancaria o texto
   (de origen «propio»: no los de la ficha de la persona ni los calculados) lleva «Cambiar». Abre una ventana
   pequeña con el dato y su casilla (calendario si es fecha) con el valor de ahora; «Guardar» se apaga si la
   casilla está vacía. Al guardar (`DatosDelAsunto.guardar`, como la fila 738): la ficha se repinta, la lista de
   tareas se recalcula y el registro del asunto apunta «<dato>: de <antes> a <ahora>».

   Los documentos hechos con una plantilla que usa ese dato (tareas de papel de un asunto «lista de tareas»):
     - sin registrar, firmar ni enviar: el aviso verde trae «Volver a generar «<plantilla>»». Su Word y su PDF
       van a la papelera y se hace de nuevo, en la misma tarea;
     - ya registrado, firmado o enviado: aviso ámbar, y no se toca.
   Los huecos calculados declaran de qué datos salen (`AulaConvivenciaTexto.datosDe`).

   Quien llama: js/ficha-bloques.js (marca la fila con `cambiarDato`), js/ficha-asunto.js (el botón) y
   js/campo-desde-el-asunto.js (`alPintar`).
   ============================================================ */
var CambiarDato = (function () {

  var CLASES = { fecha: true, numero: true, importe: true, texto: true, iban: true };   /* fila 1032: la cuenta bancaria también */

  function norm(t) { return U.normalizar(String(t === undefined || t === null ? '' : t).trim()); }
  function abierto() { var N = window.FichaNucleo; return !N || N.modoActual === 'abierto'; }

  /* Función pura. ¿Un campo con esa entrada y esa clase lleva «Cambiar»? */
  function aplica(cfg, clase) { return !!cfg && cfg.origen === 'propio' && !!CLASES[clase]; }

  /* Lo que pone la ficha en la fila: lo que hace falta para el botón. */
  function marcaDeFila(cfg, clase, crudo) { return aplica(cfg, clase) ? { clase: clase, crudo: String(crudo || '') } : null; }

  function botonHtml(f) {
    if (!f.cambiarDato || !abierto()) return '';
    return ' <button type="button" class="boton boton-chico ficha-dato-cambiar-valor" data-nombre="' + U.escapar(f.titulo) +
      '" data-clase="' + U.escapar(f.cambiarDato.clase) + '" data-valor="' + U.escapar(f.cambiarDato.crudo) +
      '" title="Cambiar «' + U.escapar(f.titulo) + '»">Cambiar</button>';
  }

  /* ---------- la ventana ---------- */

  /* Pregunta el valor nuevo. Devuelve el texto escrito, o null si se cancela. */
  async function preguntar(nombre, clase, crudo) {
    var id = 'cambiar-dato-valor';
    var promesa = U.preguntar('Cambiar «' + nombre + '»',
      '<label class="etiqueta" for="' + id + '">' + U.escapar(nombre) + '</label>' +
      CamposClases.htmlControl(id, clase, null, crudo) +
      '<p class="nota">Se cambia solo en este asunto.</p>', 'Guardar');
    var campo = document.getElementById(id), aceptar = document.getElementById('cuadro-aceptar');
    var escrito = null;
    function pintar() { escrito = campo.value; aceptar.disabled = !String(campo.value || '').trim(); }
    campo.addEventListener('input', pintar);
    campo.addEventListener('change', pintar);
    CamposClases.engancharControl(campo, clase, pintar);
    pintar();
    campo.focus();
    var ok = await promesa;
    aceptar.disabled = false;
    return ok ? escrito : null;
  }

  /* ---------- los documentos que usaban el dato ---------- */

  /* Los datos de los que sale un hueco calculado (en minúsculas y sin acentos). */
  function datosDelHueco(hueco) {
    var h = norm(hueco), salida = [h];
    [window.AulaConvivenciaTexto, window.AbsentismoMeses].forEach(function (m) {   /* fila 864: también los meses del oficio del absentismo */
      var d = m && m.datosDe;
      if (d) Object.keys(d).forEach(function (k) { if (norm(k) === h) d[k].forEach(function (x) { salida.push(norm(x)); }); });
    });
    return salida;
  }

  async function plantillaDeTarea(a, g, doc, nombre) {
    var lista = [];
    try { lista = (await PlantillasDocumento.plantillasDelAsunto(a)).filter(function (p) { return norm(p.tipoDocumento) === norm(g.papel); }); }
    catch (e) { return null; }
    var guardada = doc && doc.plantilla ? lista.filter(function (p) { return p.id === doc.plantilla; })[0] : null;
    if (guardada) return guardada;
    var usan = [];
    for (var i = 0; i < lista.length; i++) {
      try {
        var r = await DatosDePlantilla.datosDeLaPlantilla(a, lista[i], 'documentos', null);
        if (r.datos.some(function (d) { return datosDelHueco(d.nombre).indexOf(norm(nombre)) !== -1; })) usan.push(lista[i]);
      } catch (e2) { /* esa plantilla no se puede leer: no cuenta */ }
    }
    return usan.length === 1 ? usan[0] : null;
  }

  /* Los documentos del asunto (una tarea de papel cada uno) hechos con una plantilla que usa el dato. */
  async function documentosQueUsan(a, nombre) {
    if (!window.AsuntoSinHitos || !window.Hitos || !window.TareaPapel) return [];
    var datos = await Hitos.leer();
    var e = datos && datos.porAsunto && datos.porAsunto[a.nombre];
    var h = e ? AsuntoSinHitos.hitoDe(e.hitos) : null;
    if (!h) return [];
    var salida = [];
    var tareas = Hitos.guionDe(a, h).filter(function (g) { return g.papel && g.papelDoc && g.papelDoc.numero; });
    for (var i = 0; i < tareas.length; i++) {
      var g = tareas[i];
      var doc = DocumentosDatos.de(TareaPapel.fichaDe(a), g.papelDoc.numero);
      var p = await plantillaDeTarea(a, g, doc, nombre);
      if (!p) continue;
      var usa = true;
      try {
        var r = await DatosDePlantilla.datosDeLaPlantilla(a, p, 'documentos', null);
        usa = r.datos.some(function (d) { return datosDelHueco(d.nombre).indexOf(norm(nombre)) !== -1; });
      } catch (e3) { usa = false; }
      if (!usa) continue;
      var pasos = TareaPapel.estado(a, g).pasos;
      var salio = pasos.some(function (x) { return x.hecho && (x.k === 'registrado' || x.k === 'registradoSalida' || x.k === 'firmado' || x.k === 'enviado'); });
      salida.push({ h: h, g: g, p: p, salio: salio });
    }
    return salida;
  }

  /* Su Word y su PDF a la papelera y el documento de nuevo, en la misma tarea. */
  async function volverAGenerar(a, x) {
    var numero = x.g.papelDoc.numero;
    var ficheros = await GrupoGenerar.ficherosDe(a, numero);
    for (var i = 0; i < ficheros.length; i++) {
      try { await Papelera.mandarDocumentoDeAsunto(a, ficheros[i]); }
      catch (e) { U.aviso('No he podido mandar a la papelera «' + ficheros[i] + '»: ' + U.mensajeDeError(e), 'malo'); return false; }
    }
    await TareaPapel.quitarDocumento(a, x.h, x.g);
    var r = await PlantillasDocumento.generar(a, x.p, 'abierto', { hito: x.h, idPasoGuion: x.g.id });   /* como la tarea: los datos que falten salen en amarillo, sin preguntar */
    if (r && r.numero) {
      var p = x.p;
      await TareaPapel.asignar(a, x.h, x.g, { numero: r.numero, nombre: r.nombre, firmas: TareaPapel.firmasDePlantilla(p),
        quienFirma: [p.firmante, p.vistoBueno].map(function (y) { return String(y || '').trim(); }).filter(Boolean).join(' y ') });
      await TareaPapel.sincronizar(a, x.h, x.g.id);
    }
    if (window.HitosPanel) HitosPanel.programarRepintado();
    return !!(r && r.numero);
  }

  async function avisarDeDocumentos(a, nombre) {
    var docs = [];
    try { docs = await documentosQueUsan(a, nombre); } catch (e) { U.accesorio('Guardado, pero no he podido mirar los documentos del asunto', e); return; }
    docs.forEach(function (x) {
      if (x.salio) {
        U.aviso('«' + x.p.nombre + '» ya salió con el dato anterior. Si hace falta, haz otro con “Generar documento”.', 'ambar');
      } else {
        U.aviso('«' + nombre + '» guardado en el asunto.', 'bueno', {
          boton: 'Volver a generar «' + x.p.nombre + '»',
          alPulsar: function () { volverAGenerar(a, x).catch(function (e) { U.fallo('No he podido volver a generar el documento', e); }); }
        });
      }
    });
    if (!docs.length) U.aviso('«' + nombre + '» guardado en el asunto.', 'bueno');
  }

  /* ---------- cambiar ---------- */

  async function cambiar(a, nombre, clase, crudo) {
    var escrito = await preguntar(nombre, clase, crudo);
    if (escrito === null) return false;
    var leido = CamposClases.leer(clase, escrito);
    if (!leido.ok) { U.aviso('Revisa «' + nombre + '»: ' + CamposClases.avisoDeAmbar(clase, escrito) + '.', 'ambar'); return false; }
    if (!leido.valor) return false;
    if (leido.valor === CamposClases.leer(clase, crudo).valor) return false;   /* el mismo valor: nada que guardar */
    var r;
    try { r = await DatosDelAsunto.guardar(a, nombre, escrito); }
    catch (e) { U.fallo('No he podido guardar «' + nombre + '»', e); return false; }
    if (!r.ok) { U.aviso(r.aviso, 'ambar'); return false; }
    if (window.Notas) {
      /* Fila 1032: una cuenta bancaria no se copia al Registro, solo que cambió. */
      var textoRegistro = clase === 'iban' ? 'Cuenta bancaria cambiada' : nombre + ': de ' + (CamposClases.mostrar(clase, crudo) || crudo) + ' a ' + CamposClases.mostrar(clase, leido.valor);
      try { await Notas.anadirAuto(a, textoRegistro); }
      catch (e2) { U.accesorio('Guardado, pero no he podido anotarlo en el registro', e2); }
    }
    if (window.DatosDelAsuntoVista) DatosDelAsuntoVista.alGuardarAlgo(a);
    await avisarDeDocumentos(a, nombre);
    return true;
  }

  /* Tras pintar la ficha: engancha los «Cambiar». */
  function alPintar(caja, a) {
    Array.prototype.forEach.call(caja.querySelectorAll('.ficha-dato-cambiar-valor'), function (b) {
      b.onclick = function () { cambiar(a, b.dataset.nombre, b.dataset.clase, b.dataset.valor); };
    });
  }

  return { aplica: aplica, marcaDeFila: marcaDeFila, botonHtml: botonHtml, alPintar: alPintar, cambiar: cambiar,
    documentosQueUsan: documentosQueUsan, datosDelHueco: datosDelHueco, avisarDeDocumentos: avisarDeDocumentos };
})();
window.CambiarDato = CambiarDato;
