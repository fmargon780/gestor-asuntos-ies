/* ============================================================
   ayudas-tarea-editor.js — poner la ayuda a una tarea de la guía, desde el asunto (fila 923, docs/923-LA-TAREA-CON-SU-AYUDA.md).

   Con «Guía» encendida (js/asunto-guia-encendida.js), cada tarea de la guía sin ayuda ni papel lleva «+ Ayuda». El panel va
   debajo de la tarea, sin ventana: «¿Qué ayuda le pones a esta tarea?» con todas las ayudas a la vista (el registro es
   js/ayudas-tarea.js) y, elegida, sus preguntas con todas las respuestas y la línea de lo que provocarán. Lo que se
   contesta se guarda al momento en la guía del tipo (AsuntoGuiaEncendida.cambiarGuia: no llega a los demás asuntos).
   «No encuentro lo que necesito» avisa por «Soporte» (`Soporte.abrir`, sin tocar soporte-apps).
   ============================================================ */
var AyudasTareaEditor = (function () {

  var abiertas = {};     /* id de la tarea de la guía → true: el panel está a la vista */
  var avisados = {};     /* id → true: ya se mandó el aviso de «No encuentro lo que necesito» */
  var plantillas = {};   /* «tipo de asunto|documento» → [nombre] ya leídos */
  var cargando = {};

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t || '')); }
  function tipoDe(a) { return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || ''; }

  function estaAbierta(gid) { return !!abiertas[gid]; }
  function abrir(gid) { abiertas[gid] = true; }
  function cerrar(gid) { delete abiertas[gid]; }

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
      AyudasTarea.plantillasDe(a, doc).then(function (l) { plantillas[k] = l; if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); });
    }
    return null;
  }
  function olvidarPlantillas() { plantillas = {}; cargando = {}; }

  /* ---------- lo que se ve ---------- */

  function listaHTML() {
    return '<h4>¿Qué ayuda le pones a esta tarea?</h4><div class="ay-ayudas">' + AyudasTarea.AYUDAS.map(function (d) {
      return '<button type="button" class="ay-eleccion" data-ay-pon="' + esc(d.id) + '"><b>' + esc(d.nombre) + '</b><small>' + esc(d.linea) + '</small></button>';
    }).join('') + '<button type="button" class="ay-eleccion" data-ay-noesta="1"><b>No encuentro lo que necesito</b>' +
      '<small>Avisa por «Soporte» con la frase de la tarea, para programar esa ayuda.</small></button></div>';
  }

  function preguntaHTML(gid, campo, ay, a) {
    var p = AyudasTarea.pregunta(campo), h = '<h4 class="ay-pregunta-titulo">' + esc(AyudasTarea.tituloDe(campo, ay.tipo)) + '</h4>';
    if (p.buscar) {
      var tipos = AyudasTarea.tiposDeDocumento();
      return h + '<input type="text" class="campo ay-doc" list="ay-docs-' + esc(gid) + '" data-ay-doc="1" value="' + esc(ay.doc || '') + '" placeholder="Escribe para buscar el tipo de documento" aria-label="Tipo de documento">' +
        '<datalist id="ay-docs-' + esc(gid) + '">' + tipos.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>';
    }
    var ops = campo === 'plantilla' ? ((plantillasLeidas(a, ay.doc) || []).map(function (n) { return { valor: n, linea: 'El botón «Generar» usa siempre esta plantilla.' }; })) : p.opciones({ a: a });
    if (p.cada) ops = ops.concat([{ valor: AyudasTarea.CADA, linea: p.lineaCada }]);
    if (campo === 'plantilla' && !ay.doc) return h + '<p class="suave">Primero elige el documento.</p>';
    return h + ops.map(function (o) {
      return '<label class="ay-op"><input type="radio" name="ay-q-' + esc(gid + '-' + campo) + '" data-ay-q="' + esc(campo) + '" value="' + esc(o.valor) + '"' + (ay[campo] === o.valor ? ' checked' : '') + '>' +
        '<span><b>' + esc(o.valor) + '</b> <span class="suave">— ' + esc(o.linea) + '</span></span></label>';
    }).join('');
  }

  /* El panel de una tarea de la guía `t` (con su `ayuda` guardada, si la lleva). */
  function panelHTML(a, t) {
    var ay = t.ayuda, d = ay && AyudasTarea.de(ay.tipo);
    if (!d) return '<div class="ay-panel" data-ay-guia="' + esc(t.id) + '">' + listaHTML() +
      (avisados[t.id] ? '<p class="suave ay-aviso">Lo que has pedido: «Falta una ayuda para: ' + esc(t.texto) + ' (' + esc(tipoDe(a)) + ')».</p>' : '') +
      '<p><button type="button" class="boton boton-chico" data-ay-cerrar="1">Cerrar</button></p></div>';
    return '<div class="ay-panel" data-ay-guia="' + esc(t.id) + '"><h4>' + esc(d.nombre) + '</h4><p class="suave">' + esc(d.linea) + '</p>' +
      d.preguntas.map(function (q) { return preguntaHTML(t.id, q, ay, a); }).join('') +
      '<p><button type="button" class="boton boton-chico boton-primario" data-ay-cerrar="1">Hecho</button> <button type="button" class="boton boton-chico" data-ay-quitar="1">Quitar la ayuda</button></p></div>';
  }

  /* ---------- lo que se guarda ---------- */

  function indiceDe(guion, id) { for (var k = 0; k < guion.length; k++) if (guion[k].id === id) return k; return -1; }

  /* Pone la ayuda de ese tipo. El documento se adelanta con el de la ayuda de documento más cercana por encima. */
  function ponerAyuda(a, gid, tipo) {
    return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) {
      var k = indiceDe(guion, gid);
      if (k === -1) return false;
      var ay = AyudasTarea.nueva(tipo), d = AyudasTarea.de(tipo);
      if (d.preguntas.indexOf('doc') !== -1) {
        for (var j = k - 1; j >= 0; j--) { var otra = guion[j].ayuda; if (otra && otra.doc) { ay.doc = otra.doc; break; } }
      }
      AyudasTarea.sellar(a, ay);
      guion[k].ayuda = ay;
      delete guion[k].papel;
    });
  }

  function guardarCampo(a, gid, campo, valor) {
    return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) {
      var k = indiceDe(guion, gid), ay = k === -1 ? null : guion[k].ayuda;
      if (!ay || ay[campo] === valor) return false;
      ay[campo] = valor;
      if (campo === 'doc') delete ay.plantilla;   /* otra plantilla es de otro documento */
      AyudasTarea.sellar(a, ay);
    });
  }

  function quitarAyuda(a, gid) {
    return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) {
      var k = indiceDe(guion, gid);
      if (k === -1 || !guion[k].ayuda) return false;
      delete guion[k].ayuda;
    });
  }

  /* «No encuentro lo que necesito»: un aviso de mejora por «Soporte» con la frase de la tarea y el tipo de asunto. */
  function avisarFalta(a, t) {
    var texto = 'Falta una ayuda para: ' + t.texto + ' (' + tipoDe(a) + ')';
    var abierto = false;
    try { abierto = !!(window.Soporte && Soporte.abrir({ tipo: 'mejora', texto: texto })); } catch (e) { abierto = false; }
    avisados[t.id] = true;
    if (!abierto && window.U && U.aviso) U.aviso('El botón «Soporte» no está disponible aquí. Escribe a Soporte: «' + texto + '».', 'ambar');
    return abierto;
  }

  /* ---------- engancharlo ---------- */

  function enganchar(el, a, t, guardar) {
    var panel = el.querySelector('.ay-panel');
    if (!panel) return;
    var cierra = panel.querySelector('[data-ay-cerrar]');
    if (cierra) cierra.onclick = function () { cerrar(t.id); AsuntoSinHitos.repintar(); };
    Array.prototype.forEach.call(panel.querySelectorAll('[data-ay-pon]'), function (b) {
      b.onclick = function () { guardar(b, 'poner la ayuda', function () { return ponerAyuda(a, t.id, b.dataset.ayPon); }); };
    });
    var no = panel.querySelector('[data-ay-noesta]');
    if (no) no.onclick = function () { avisarFalta(a, t); AsuntoSinHitos.repintar(); };
    var quita = panel.querySelector('[data-ay-quitar]');
    if (quita) quita.onclick = function () { cerrar(t.id); guardar(quita, 'quitar la ayuda', function () { return quitarAyuda(a, t.id); }); };
    Array.prototype.forEach.call(panel.querySelectorAll('input[data-ay-q]'), function (r) {
      r.onchange = function () { guardar(r, 'guardar la ayuda', function () { return guardarCampo(a, t.id, r.dataset.ayQ, r.value); }); };
    });
    var doc = panel.querySelector('[data-ay-doc]');
    if (doc) doc.onchange = function () {
      var valor = AyudasTarea.tiposDeDocumento().filter(function (x) { return norm(x) === norm(doc.value); })[0];
      if (!valor) { if (doc.value.trim() && window.U && U.aviso) U.aviso('Ese tipo de documento no está en la lista del centro.', 'ambar'); AsuntoSinHitos.repintar(); return; }
      guardar(doc, 'guardar la ayuda', function () { return guardarCampo(a, t.id, 'doc', valor); });
    };
  }

  return { estaAbierta: estaAbierta, abrir: abrir, cerrar: cerrar, tareaDeGuia: tareaDeGuia, plantillasLeidas: plantillasLeidas, panelHTML: panelHTML, enganchar: enganchar,
           ponerAyuda: ponerAyuda, guardarCampo: guardarCampo, quitarAyuda: quitarAyuda, avisarFalta: avisarFalta, olvidarPlantillas: olvidarPlantillas };
})();
window.AyudasTareaEditor = AyudasTareaEditor;
