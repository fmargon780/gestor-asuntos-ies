/* ============================================================
   ayudas-tarea-editor.js — poner la acción a una tarea de la guía, desde el asunto (fila 923, docs/923-LA-TAREA-CON-SU-AYUDA.md; desde la fila 942
   se llama «acción» donde se lee, y la lista va en dos bloques).

   Con «Guía» encendida (js/asunto-guia-encendida.js), cada tarea de la guía sin acción ni papel lleva «+ Acción». El panel va
   debajo de la tarea, sin ventana: «¿Qué acción lleva esta tarea?» con todas las ayudas a la vista (el registro es
   js/ayudas-tarea.js) y, elegida, sus preguntas con todas las respuestas y la línea de lo que provocarán. Lo que se
   contesta se guarda al momento en la guía del tipo (AsuntoGuiaEncendida.cambiarGuia: no llega a los demás asuntos).
   «No encuentro la acción que necesito» avisa por «Soporte» (`Soporte.abrir`, sin tocar soporte-apps).

   Fila 1020 (docs/1020-ACCION-DESDE-AJUSTES.md): el mismo panel sirve en la pantalla grande de la guía de Ajustes
   (js/guia-sin-hitos-accion.js). Ahí no hay asunto ni se guarda al momento: quien lo usa pasa un `modo`
   { poner, campo, quitar, repintar } que cambia la guía en memoria. Sin `modo`, todo va como en el asunto.
   ============================================================ */
var AyudasTareaEditor = (function () {

  var abiertas = {};     /* id de la tarea de la guía → true: el panel está a la vista */
  var eligiendo = {};    /* id → true: «Cambiar de acción» (fila 985): se ve la lista aunque la tarea ya lleve una */
  var avisados = {};     /* id → true: ya se mandó el aviso de «No encuentro lo que necesito» */
  var plantillas = {};   /* «tipo de asunto|documento» → [nombre] ya leídos */
  var cargando = {};

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t || '')); }
  function tipoDe(a) { return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || ''; }

  function estaAbierta(gid) { return !!abiertas[gid]; }
  function abrir(gid) { abiertas[gid] = true; }
  function cerrar(gid) { delete abiertas[gid]; delete eligiendo[gid]; }
  /* Fila 1020: la pantalla grande de la guía empieza y acaba sin paneles abiertos (los ids de las tareas son los mismos que en el asunto). */
  function olvidarEstado() { abiertas = {}; eligiendo = {}; avisados = {}; }

  /* Quien pinta el panel fuera del asunto (la pantalla grande de la guía) dice aquí cómo se repinta. */
  var vistaGrande = null;
  function alRepintar(f) { vistaGrande = f || null; }
  function repintar() {
    if (vistaGrande) { vistaGrande(); return; }
    if (window.AsuntoSinHitos) AsuntoSinHitos.repintar();
  }

  /* La tarea de la guía (con su ayuda tal como está guardada en la guía). */
  function tareaDeGuia(a, gid) {
    if (!window.GuiasDelCentro || !window.AsuntoSinHitosGuia) return null;
    return AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipoDe(a))).filter(function (t) { return t.id === gid; })[0] || null;
  }

  /* Las plantillas del tipo para ese documento: ya leídas, o null (y se leen para repintar). */
  function plantillasLeidas(a, doc) {
    var k = tipoDe(a) + '|' + norm(doc);
    if (plantillas[k]) return plantillas[k];
    if (!cargando[k] && window.AyudasTarea) {
      cargando[k] = true;
      AyudasTarea.plantillasDe(a, doc).then(function (l) { plantillas[k] = l; repintar(); });
    }
    return null;
  }
  function olvidarPlantillas() { plantillas = {}; cargando = {}; }

  /* ---------- lo que se ve ---------- */

  function listaHTML(a) {
    function boton(d) {
      return '<button type="button" class="ay-eleccion" data-ay-pon="' + esc(d.id) + '"><b>' + esc(d.nombre) + '</b><small>' + esc(d.linea) + '</small></button>';
    }
    function bloque(clave, rotulo) {
      return '<div class="ay-bloque-rotulo">' + rotulo + '</div>' + AyudasTarea.disponibles(a).filter(function (d) { return d.bloque === clave; }).map(boton).join('');
    }
    return '<div class="ay-cabecera"><h4>¿Qué acción lleva esta tarea?</h4><button type="button" class="boton boton-chico" data-ay-cerrar="1">Cerrar</button></div><div class="ay-ayudas">' + bloque('doc', 'Con un documento') + bloque('sin', 'Sin documento') +
      '<button type="button" class="ay-eleccion" data-ay-noesta="1"><b>No encuentro la acción que necesito</b>' +
      '<small>Avisa por «Soporte» con la frase de la tarea, para programar esa acción.</small></button></div>';
  }

  /* Fila 943: «¿Qué se cobra?»: el concepto se busca escribiendo entre los de la lista de precios (nunca un desplegable con todos);
     uno que no existe se crea ahí mismo, con su precio y la fecha desde la que vale; y «Se elige en cada asunto». */
  function conceptoHTML(gid, h, ay) {
    if (window.PreciosGuardado) { try { PreciosGuardado.cargar(); } catch (e0) { /* con los que haya */ } }
    var activos = window.Precios ? Precios.activos(Precios.datos()) : [], cada = ay.concepto === AyudasTarea.CADA;
    var actual = cada ? '' : AyudasTarea.textoDeRespuesta('concepto', ay.concepto);
    return h + '<input type="text" class="campo ay-doc" list="ay-conceptos-' + esc(gid) + '" data-ay-concepto="1" value="' + esc(actual) + '" placeholder="Escribe para buscar el concepto o crear uno nuevo" aria-label="Concepto que se cobra">' +
      '<datalist id="ay-conceptos-' + esc(gid) + '">' + activos.map(function (c) { return '<option value="' + esc(c.nombre) + '">'; }).join('') + '</datalist>' +
      '<label class="ay-op"><input type="radio" name="ay-q-' + esc(gid) + '-concepto" data-ay-q="concepto" value="' + esc(AyudasTarea.CADA) + '"' + (cada ? ' checked' : '') + '>' +
      '<span><b>' + esc(AyudasTarea.CADA) + '</b> <span class="suave">— ' + esc(AyudasTarea.pregunta('concepto').lineaCada) + '</span></span></label>';
  }

  function preguntaHTML(gid, campo, ay, a) {
    var p = AyudasTarea.pregunta(campo), h = '<h4 class="ay-pregunta-titulo">' + esc(AyudasTarea.tituloDe(campo, ay.tipo)) + '</h4>';
    if (p.buscar) {
      var tipos = AyudasTarea.tiposDeDocumento();
      return h + '<input type="text" class="campo ay-doc" list="ay-docs-' + esc(gid) + '" data-ay-doc="1" value="' + esc(ay.doc || '') + '" placeholder="Escribe para buscar el tipo de documento" aria-label="Tipo de documento">' +
        '<datalist id="ay-docs-' + esc(gid) + '">' + tipos.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>';
    }
    if ((campo === 'datos' || campo === 'ver') && window.AccionesDatosEditor) return AccionesDatosEditor.preguntaHTML(gid, h, ay, a, campo);   /* fila 944 */
    if (campo === 'plantillaCorreo' && window.AvisarPorCorreo) return AvisarPorCorreo.preguntaHTML(gid, h, ay, a);   /* fila 963 */
    if (campo === 'tipoNuevo' && window.AbrirAsunto) return AbrirAsunto.preguntaHTML(gid, h, ay);   /* fila 964 */
    if (campo === 'concepto') return conceptoHTML(gid, h, ay);   /* fila 943: se busca escribiendo */
    if (campo === 'donde' && window.SitiosGuardado) { try { SitiosGuardado.cargar(); } catch (e0) { /* con los que haya */ } }   /* fila 942: los sitios, ya leídos */
    var ops = campo === 'plantilla' ? ((plantillasLeidas(a, ay.doc) || []).map(function (n) { return { valor: n, linea: 'El botón «Generar» usa siempre esta plantilla.' }; })) : p.opciones({ a: a });
    if (p.cada) ops = ops.concat([{ valor: AyudasTarea.CADA, linea: p.lineaCada }]);
    if (campo === 'plantilla' && !ay.doc) return h + '<p class="suave">Primero elige el documento.</p>';
    return h + ops.map(function (o) {
      return '<label class="ay-op"><input type="radio" name="ay-q-' + esc(gid + '-' + campo) + '" data-ay-q="' + esc(campo) + '" value="' + esc(o.valor) + '"' + ((AyudasTarea.textoDeRespuesta(campo, ay[campo]) === o.valor || (campo === 'viaAviso' && !ay.viaAviso && o.valor === 'Por correo')) ? ' checked' : '') + '>' +
        '<span><b>' + esc(o.valor) + '</b> <span class="suave">— ' + esc(o.linea) + '</span></span></label>';
    }).join('');
  }

  /* El panel de una tarea de la guía `t` (con su `ayuda` guardada, si la lleva). */
  function panelHTML(a, t, opciones) {
    opciones = opciones || {};
    var ay = t.ayuda, d = ay && AyudasTarea.de(ay.tipo);
    if (!d || eligiendo[t.id]) return '<div class="ay-panel" data-ay-guia="' + esc(t.id) + '">' + listaHTML(a) +
      (avisados[t.id] ? '<p class="suave ay-aviso">Lo que has pedido: «Falta una acción para: ' + esc(t.texto) + ' (' + esc(tipoDe(a)) + ')».</p>' : '') + '</div>';
    return '<div class="ay-panel" data-ay-guia="' + esc(t.id) + '"><div class="ay-cabecera"><h4>' + esc(d.nombre) + '</h4><button type="button" class="boton boton-chico" data-ay-cambiar="1">Cambiar de acción</button></div><p class="suave">' + esc(d.linea) + '</p>' +
      d.preguntas.map(function (q) { return preguntaHTML(t.id, q, ay, a); }).join('') +
      '<p>' + (opciones.sinHecho ? '' : '<button type="button" class="boton boton-chico boton-primario" data-ay-cerrar="1">Hecho</button> ') + '<button type="button" class="boton boton-chico" data-ay-quitar="1">Quitar la acción</button></p></div>';
  }

  /* ---------- lo que se guarda ---------- */

  function indiceDe(guion, id) { for (var k = 0; k < guion.length; k++) if (guion[k].id === id) return k; return -1; }

  /* Lo que cambia en la guía (`guion`: las tareas, en el asunto las del paso de la guía del tipo; en la pantalla grande, las de memoria).
     Devuelven false si no hay nada que cambiar. */
  function aplicarPoner(guion, gid, tipo) {
    var k = indiceDe(guion, gid);
    if (k === -1) return false;
    guion[k].ayuda = AyudasTarea.nueva(tipo);   /* sin contestar: la aplicación no adelanta ninguna respuesta (tampoco el documento) */
    delete guion[k].papel;
  }
  function aplicarCampo(guion, gid, campo, valor) {
    var k = indiceDe(guion, gid), ay = k === -1 ? null : guion[k].ayuda;
    valor = AyudasTarea.valorGuardado(campo, valor);   /* fila 942: «Dónde queda el papel» se guarda como sitio */
    if (!ay || AyudasTarea.igualRespuesta(campo, ay[campo], valor)) return false;
    ay[campo] = valor;
    if (campo === 'doc') delete ay.plantilla;   /* otra plantilla es de otro documento */
  }
  function aplicarQuitar(guion, gid) {
    var k = indiceDe(guion, gid);
    if (k === -1 || !guion[k].ayuda) return false;
    delete guion[k].ayuda;
  }

  /* En el asunto se guarda al momento en la guía del tipo. */
  function ponerAyuda(a, gid, tipo) { return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) { return aplicarPoner(guion, gid, tipo); }); }
  function guardarCampo(a, gid, campo, valor) { return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) { return aplicarCampo(guion, gid, campo, valor); }); }
  function quitarAyuda(a, gid) { return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) { return aplicarQuitar(guion, gid); }); }

  /* «No encuentro lo que necesito»: un aviso de mejora por «Soporte» con la frase de la tarea y el tipo de asunto. */
  function avisarFalta(a, t) {
    var texto = 'Falta una acción para: ' + t.texto + ' (' + tipoDe(a) + ')';
    var abierto = false;
    try { abierto = !!(window.Soporte && Soporte.abrir({ tipo: 'mejora', texto: texto })); } catch (e) { abierto = false; }
    avisados[t.id] = true;
    if (!abierto && window.U && U.aviso) U.aviso('El botón «Soporte» no está disponible aquí. Escribe a Soporte: «' + texto + '».', 'ambar');
    return abierto;
  }

  /* ---------- engancharlo ---------- */

  function enganchar(el, a, t, guardar, modo) {
    var panel = el.querySelector('.ay-panel');
    if (!panel) return;
    var M = modo || { poner: function (gid, tipo) { return ponerAyuda(a, gid, tipo); }, campo: function (gid, campo, valor) { return guardarCampo(a, gid, campo, valor); },
                      quitar: function (gid) { return quitarAyuda(a, gid); }, repintar: repintar };
    var guardarCampoDe = function (a2, gid, campo, valor) { return M.campo(gid, campo, valor); };
    var cierra = panel.querySelector('[data-ay-cerrar]');
    if (cierra) cierra.onclick = function () { if (eligiendo[t.id]) delete eligiendo[t.id]; else cerrar(t.id); M.repintar(); };   /* con «Cambiar de acción», «Cerrar» deja la acción de antes */
    var cambia = panel.querySelector('[data-ay-cambiar]');
    if (cambia) cambia.onclick = function () { eligiendo[t.id] = true; M.repintar(); };
    Array.prototype.forEach.call(panel.querySelectorAll('[data-ay-pon]'), function (b) {
      b.onclick = function () {
        var misma = eligiendo[t.id] && t.ayuda && t.ayuda.tipo === b.dataset.ayPon;
        delete eligiendo[t.id];
        if (misma) { M.repintar(); return; }   /* la misma acción: se queda como estaba, con sus respuestas */
        guardar(b, 'poner la acción', function () { return M.poner(t.id, b.dataset.ayPon); });
      };
    });
    var no = panel.querySelector('[data-ay-noesta]');
    if (no) no.onclick = function () { avisarFalta(a, t); M.repintar(); };
    var quita = panel.querySelector('[data-ay-quitar]');
    if (quita) quita.onclick = function () { cerrar(t.id); guardar(quita, 'quitar la acción', function () { return M.quitar(t.id); }); };
    Array.prototype.forEach.call(panel.querySelectorAll('input[data-ay-q]'), function (r) {
      r.onchange = function () { guardar(r, 'guardar la acción', function () { return M.campo(t.id, r.dataset.ayQ, r.value); }); };
    });
    if (window.AccionesDatosEditor) AccionesDatosEditor.enganchar(panel, a, t, guardar, guardarCampoDe, M.repintar, M.sinVentanas);   /* fila 944 */
    if (window.AvisarPorCorreo) AvisarPorCorreo.enganchar(panel);   /* fila 963: la búsqueda de la plantilla */
    if (window.AbrirAsunto) AbrirAsunto.enganchar(panel);   /* fila 964: la búsqueda del tipo */
    var conc = panel.querySelector('[data-ay-concepto]');
    if (conc) conc.onchange = async function () {   /* fila 943 */
      var texto = conc.value.trim();
      if (!texto) return;
      var c = Precios.dePalabras(Precios.datos(), texto);
      if (!c && M.sinVentanas) { U.aviso('Ese concepto no está en la lista de precios. Créalo desde un asunto con «Guía» encendida y aquí ya lo encontrarás.', 'ambar'); M.repintar(); return; }   /* fila 1020: sin ventanas encima de la pantalla grande */
      if (!c && window.PreciosVentana) c = await PreciosVentana.nuevoConcepto({ nombre: texto });
      if (!c) { M.repintar(); return; }
      guardar(conc, 'guardar la acción', function () { return M.campo(t.id, 'concepto', c.id); });
    };
    var doc = panel.querySelector('[data-ay-doc]');
    if (doc) doc.onchange = function () {
      var valor = AyudasTarea.tiposDeDocumento().filter(function (x) { return norm(x) === norm(doc.value); })[0];
      if (!valor) { if (doc.value.trim() && window.U && U.aviso) U.aviso('Ese tipo de documento no está en la lista del centro.', 'ambar'); M.repintar(); return; }
      guardar(doc, 'guardar la acción', function () { return M.campo(t.id, 'doc', valor); });
    };
  }

  return { estaAbierta: estaAbierta, abrir: abrir, cerrar: cerrar, olvidarEstado: olvidarEstado, alRepintar: alRepintar, repintar: repintar,
           aplicarPoner: aplicarPoner, aplicarCampo: aplicarCampo, aplicarQuitar: aplicarQuitar, tareaDeGuia: tareaDeGuia, plantillasLeidas: plantillasLeidas, panelHTML: panelHTML, enganchar: enganchar,
           ponerAyuda: ponerAyuda, guardarCampo: guardarCampo, quitarAyuda: quitarAyuda, avisarFalta: avisarFalta, olvidarPlantillas: olvidarPlantillas };
})();
window.AyudasTareaEditor = AyudasTareaEditor;
