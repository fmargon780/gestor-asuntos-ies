/* ============================================================
   ayudas-tarea-asunto.js — la tarea con su acción, en el asunto (fila 923, docs/923-LA-TAREA-CON-SU-AYUDA.md; fila 942: «acción»).

   Una tarea de la lista del asunto que lleva `ayuda` (js/ayudas-tarea.js; la copia de la de la guía) enseña bajo la frase su
   resumen y, a la derecha, el botón de su ayuda cuando le toca: Generar, Añadir uno ya hecho, Poner a la firma, Registrar,
   Enviar, Apuntar la llamada, Copiar, Añadir el que ha llegado. Cada botón hace lo que ya hace la aplicación (js/tarea-papel*.js,
   js/papel-enviado.js, js/llamadas*.js, js/tarea-copiar.js). Si falta una respuesta, sale «Falta: …» en rojo y no hay botón.
   Lo «Se elige en cada asunto» y el documento, si hay dos del tipo, se preguntan en una línea bajo la tarea y se recuerdan.
   Las acciones «Sin documento» de ventana (Grabado, Entregado, Recogido, Publicado, Pagado, Archivado; fila 942) se hacen con su ventana: js/acciones-sin-documento.js.
   Se marca sola con las pruebas del documento (TareaPapel.estado con el recorrido de un paso de la ayuda): `sincronizar`.
   Tareas seguidas del mismo documento se dibujan agrupadas (`agrupar`). Con «Guía» encendida, «+ Acción» y el resumen abren
   el panel de js/ayudas-tarea-editor.js.
   ============================================================ */
var AyudasTareaAsunto = (function () {

  var preguntas = {};   /* id de la tarea → { campo }: la línea «¿…?» que está a la vista */
  var seguir = {};      /* id de la tarea → true: tras contestar, se vuelve a pulsar su botón */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function GE() { return window.AsuntoGuiaEncendida; }
  function repintar() { if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); }

  /* La tarea con el tipo de documento como `papel`, para lo que ya hace la aplicación con una tarea de papel. */
  function comoPapel(g) { var ay = AyudasTarea.efectiva(g); return Object.assign({}, g, { papel: (ay && ay.doc) || '' }); }

  function guiaDe(g) { return g.guiaFila && g.guiaFila.id ? g.guiaFila : null; }

  /* «Falta: …» de la tarea en este asunto: la respuesta sin contestar o lo que la ayuda necesita y no existe. '' si no falta nada. */
  function faltaDe(g, a) {
    var ay = g.ayuda, f = AyudasTarea.falta(ay);
    if (f) return f;
    if (ay.tipo === 'avisar' && window.AvisarPorCorreo) return AvisarPorCorreo.faltaDe(a, ay);   /* fila 963: la plantilla borrada o que ahora adjunta un documento */
    if (ay.tipo === 'abrirAsunto' && window.AbrirAsunto) return AbrirAsunto.faltaDe(ay);
    if (window.TareaGrupoAcciones && TareaGrupo.cuenta(a, g)) return TareaGrupoAcciones.faltaDe(a, g);   /* fila 966: registrar por persona pide la casilla de la tarjeta */   /* fila 964: el tipo ya no existe */
    if (ay.tipo === 'generar' && window.AyudasTareaEditor) {
      var lista = AyudasTareaEditor.plantillasLeidas(a, ay.doc);
      if (lista && !lista.length) return 'una plantilla de ' + ay.doc;
      if (lista && ay.plantilla !== AyudasTarea.CADA && lista.indexOf(ay.plantilla) === -1) return 'la plantilla «' + ay.plantilla + '»';
    }
    return '';
  }

  /* Lo que ofrece la tarea a la derecha: { k, texto } (botón), { espera } (espera al documento), { nota } o null. */
  function ofertaDe(g, a) {
    if (g.hecho || g.noaplica || g.espera) return null;
    var ay = AyudasTarea.efectiva(g), d = AyudasTarea.de(ay.tipo);
    var botonAvisar = ay.tipo === 'avisar' && window.AvisarPorCorreo ? AvisarPorCorreo.textoBoton(ay) : d.boton;   /* fila 971: «Avisar por correo», «Avisar por Séneca» o «Avisar ▾» */
    if (window.TareaGrupo && TareaGrupo.cuenta(a, g)) { var sg = TareaGrupo.situacion(a, g); return sg ? { k: ay.tipo, texto: TareaGrupoAcciones.textoBoton(a, g, botonAvisar) } : null; }   /* fila 966: en un grupo, los botones trabajan con las que faltan */
    if (AyudasTarea.datosDe(ay)) return null;   /* fila 944: Rellenar y Comprobar llevan sus controles bajo la frase (js/acciones-datos.js) */
    if (ay.tipo === 'listadoPago' || ay.tipo === 'enviarListado' || ay.tipo === 'apuntarTransferencia') return window.ListadoPagoTarea ? ListadoPagoTarea.oferta(ay, a, d) : null;   /* fila 1033 */
    if (ay.tipo === 'llamar' || ay.tipo === 'avisar' || ay.tipo === 'abrirAsunto' || AyudasTarea.ventanaDe(ay)) return { k: ay.tipo, texto: botonAvisar };   /* fila 963: Avisar */   /* fila 942: Grabado, Entregado, Recogido, Publicado, Pagado, Archivado */
    var doc = AyudasTarea.documentoDe(a, g);
    if (ay.tipo === 'copiar') return doc.numero || doc.varios.length ? { k: 'copiar', texto: d.boton } : { espera: ay.doc };
    var est = TareaPapel.estado(a, g);
    if (est.todos || est.toca === -1) return null;
    var paso = est.pasos[est.toca].k;
    if (est.enFirma) return null;
    if (paso === 'registrado' || paso === 'registradoSalida') {
      if (!doc.numero && !doc.varios.length) return { espera: ay.doc };
      if (est.pideSello) return { nota: 'Falta guardar el PDF sellado.' };
    }
    if ((paso === 'firmado' || paso === 'enviado') && !doc.numero && !doc.varios.length) return { espera: ay.doc };
    return { k: ay.tipo, texto: d.boton };
  }

  /* El hueco de la derecha de la fila: el botón, el «Falta: …» o la espera. */
  function filaHTML(g, a, puede) {
    if (!g.ayuda || g.hecho || g.noaplica) return '';
    var f = faltaDe(g, a);
    if (f) return '<span class="ay-falta">Falta: ' + esc(f) + '</span>';
    var o = ofertaDe(g, a);
    if (!o) return '';
    if (o.espera) return '<span class="ay-espera suave">Espera: ' + esc(o.espera) + '</span>';
    if (o.nota) return '<span class="ay-espera suave">' + esc(o.nota) + '</span>';
    return puede ? '<button type="button" class="boton boton-chico ay-boton" data-ay-accion="' + esc(o.k) + '">' + esc(o.texto) + '</button>' : '';
  }

  /* La pregunta de la línea: lo que falta decidir en este asunto antes de seguir (el documento si hay dos, a quién, por dónde). */
  function siguientePregunta(g, a) {
    var ay = AyudasTarea.efectiva(g);
    if (!ay) return null;
    if (ay.tipo === 'llamar') {
      if (AyudasTarea.porElegir(g).indexOf('aquien') !== -1) return { campo: 'aquien', titulo: AyudasTarea.tituloDe('aquien', ay.tipo), opciones: RecorridoTipo.AQUIEN.map(function (v) { return { valor: v, texto: v }; }) };
      return null;
    }
    if (ay.tipo === 'firma' && AyudasTarea.porElegir(g).indexOf('quien') !== -1) {
      return { campo: 'quien', titulo: AyudasTarea.tituloDe('quien', ay.tipo), opciones: RecorridoTipo.FIRMAS.filter(function (f) { return f !== 'Nadie'; }).map(function (v) { return { valor: v, texto: v }; }) };
    }
    if (['firma', 'registrar', 'enviar', 'copiar'].indexOf(ay.tipo) !== -1) {
      var doc = AyudasTarea.documentoDe(a, g);
      if (doc.varios.length) return { campo: 'doc', titulo: '¿Cuál de los ' + ay.doc + ' es el de esta tarea?', opciones: doc.varios.map(function (n) { return { valor: n, texto: n }; }) };
    }
    if (ay.tipo === 'enviar') {
      var e = AyudasTarea.porElegir(g);
      if (e.indexOf('aquien') !== -1) return { campo: 'aquien', titulo: AyudasTarea.tituloDe('aquien', ay.tipo), opciones: RecorridoTipo.AQUIEN.map(function (v) { return { valor: v, texto: v }; }) };
      if (e.indexOf('via') !== -1) return { campo: 'via', titulo: AyudasTarea.tituloDe('via', ay.tipo), opciones: RecorridoTipo.vias().map(function (v) { return { valor: v, texto: v }; }) };
    }
    return null;
  }

  function preguntaHTML(g, a) {
    var pr = preguntas[g.id], q = pr && siguientePregunta(g, a);
    if (!q) return '';
    return '<div class="ay-pregunta"><b>' + esc(q.titulo) + '</b> ' + q.opciones.map(function (o) {
      return '<button type="button" class="boton boton-chico ay-resp" data-ay-campo="' + esc(q.campo) + '" data-ay-valor="' + esc(o.valor) + '">' + esc(o.texto) + '</button>';
    }).join(' ') + '</div>';
  }

  /* Lo que va bajo la frase: la pregunta, el resumen de la ayuda, el panel y «+ Ayuda». */
  function debajoHTML(g, a, abierto) {
    var gf = guiaDe(g), ge = GE(), enc = !!(ge && ge.encendida(a, abierto)), editable = enc && gf && !gf.gris && !gf.resto && abierto && !soloLectura();
    var h = '';
    if (g.ayuda) h += preguntaHTML(g, a);
    if (window.AccionesSinDocumento) h += AccionesSinDocumento.lineaHTML(g);   /* fila 942: lo apuntado, en verde */
    if (window.AvisarPorCorreo) h += AvisarPorCorreo.lineaHTML(g);   /* fila 963: «Avisado · fecha · quién» */
    if (window.AbrirAsunto) h += AbrirAsunto.lineaHTML(g);   /* fila 964: «Abierto <TIPO> <nº> · fecha · quién» */
    if (window.ListadoPagoTarea) h += ListadoPagoTarea.lineaHTML(g, a);   /* fila 1033: «N de M alumnos en un listado», «en el listado del…» */
    if (window.AccionesDatos && g.ayuda) h += AccionesDatos.cajaHTML(g, a);   /* fila 944: Rellenar datos del asunto y Comprobar */
    var guiaT = editable ? AyudasTareaEditor.tareaDeGuia(a, gf.id) : null;
    var ay = guiaT ? guiaT.ayuda : g.ayuda;   /* encendida, manda la guía (la copia de una tarea hecha no se pone al día) */
    if (ay) {
      var r = AyudasTarea.resumen(ay);
      h += editable ? '<button type="button" class="ay-resumen ay-resumen-boton" data-ay-abrir="1" title="Cambiar la acción">' + esc(r) + '</button>' : '<div class="ay-resumen">' + esc(r) + '</div>';
    } else if (editable && !g.papel && guiaT) {
      h += '<button type="button" class="enlace ay-mas" data-ay-abrir="1" data-ay-mas="1">+ Acción</button>';
    }
    if (editable && guiaT && AyudasTareaEditor.estaAbierta(gf.id)) h += AyudasTareaEditor.panelHTML(a, guiaT);
    return h;
  }

  /* ---------- lo que se guarda en el asunto ---------- */

  function editar(a, h, hacer) { return Hitos._guionInterno.editarHito(a.nombre, h.id, hacer); }

  async function guardarElegido(a, h, g, campo, valor) {
    await editar(a, h, function (hito) {
      hito.guionHecho = hito.guionHecho || {};
      var e = hito.guionHecho[g.id] = hito.guionHecho[g.id] || {};
      e.ayudaElegida = Object.assign({}, e.ayudaElegida, (function () { var o = {}; o[campo] = valor; return o; })());
    });
  }

  /* Deja apuntado en la tarea el documento que va a usar (para lo que hace la aplicación con `papelDoc.numero`). */
  async function fijarDoc(a, h, gp) {
    var doc = AyudasTarea.documentoDe(a, gp);
    if (!doc.numero) return false;
    if (!(gp.papelDoc && gp.papelDoc.numero)) {
      await TareaPapel.asignar(a, h, gp, { numero: doc.numero, nombre: '' });
      gp.papelDoc = Object.assign({}, gp.papelDoc, { numero: doc.numero });
    }
    return true;
  }

  /* ---------- los botones ---------- */

  /* Las plantillas del tipo para el documento de la tarea. */
  async function plantillasDe(a, ay) {
    try { return (await PlantillasDocumento.plantillasDelAsunto(a)).filter(function (p) { return U.normalizar(p.tipoDocumento || '') === U.normalizar(ay.doc); }); } catch (e) { return []; }
  }

  function generarCon(a, h, g, p, boton, guardar) {
    var gp = comoPapel(g);
    guardar(boton, 'generar el documento', async function () {
      var r = await PlantillasDocumento.generar(a, p, 'abierto', Plantillas.esPdf(p) ? { hito: h, idPasoGuion: g.id } : {});   /* fila 1042: un PDF marca la tarea al imprimir o al salir el correo */
      if (r && r.numero) await TareaPapel.asignar(a, h, gp, { numero: r.numero, nombre: r.nombre, firmas: TareaPapel.firmasDePlantilla(p),
        quienFirma: [p.firmante, p.vistoBueno].map(function (x) { return String(x || '').trim(); }).filter(Boolean).join(' y ') });
      await TareaPapel.sincronizar(a, h, g.id);
    });
  }

  /* «Se elige en cada asunto»: el botón «Generar ▾» deja elegir entre las plantillas del tipo. */
  async function montarMenuGenerar(a, h, g, boton, guardar) {
    var ay = AyudasTarea.efectiva(g), lista = await plantillasDe(a, ay);
    if (!boton.isConnected || !window.FichaMenus) return;
    boton.textContent = 'Generar ▾';
    var opciones = lista.map(function (p) { return { texto: Plantillas.conMarca(p), alPulsar: function () { generarCon(a, h, g, p, boton, guardar); } }; });
    if (window.GenerarEnviarCabecera) {
      opciones.push({ texto: 'Otra plantilla…', alPulsar: function () { GenerarEnviarCabecera.otraPlantilla(a, boton, function (_a, p) { generarCon(a, h, g, p, boton, guardar); }); } });
      opciones.push({ texto: '+ Nueva plantilla…', alPulsar: function () { GenerarEnviarCabecera.nuevaPlantilla(a, boton, function () { repintar(); }); } });
    }
    FichaMenus.montar(boton, opciones);
  }

  async function accion(a, h, g, boton, guardar, via) {   /* fila 971: `via` ('correo' | 'seneca'), la que eligió el menú «Avisar ▾» */
    var ay = AyudasTarea.efectiva(g), gp = comoPapel(g);
    if (soloLectura()) return;
    if (window.TareaGrupoAcciones && TareaGrupo.cuenta(a, g)) { await TareaGrupoAcciones.accion(a, h, g, boton, guardar, { plantillasDe: plantillasDe, via: via }); return; }   /* fila 966 */
    if (siguientePregunta(g, a)) { preguntas[g.id] = { campo: '' }; seguir[g.id] = true; repintar(); return; }
    if (ay.tipo === 'llamar') { if (window.Llamadas) Llamadas.abrirDeTarea(a, h, g); return; }
    if (ay.tipo === 'avisar') { if (window.AvisarPorCorreo) AvisarPorCorreo.abrir(a, h, g, via); return; }   /* fila 963 */
    if (ay.tipo === 'abrirAsunto') { if (window.AbrirAsunto) AbrirAsunto.abrir(a, h, g); return; }   /* fila 964 */
    if (ay.tipo === 'listadoPago' || ay.tipo === 'enviarListado' || ay.tipo === 'apuntarTransferencia') { if (window.ListadoPagoTarea) ListadoPagoTarea.abrir(a, ay.tipo); return; }   /* fila 1033 */
    if (AyudasTarea.ventanaDe(ay)) { AccionesSinDocumento.abrir(a, h, g, boton, guardar); return; }   /* fila 942 */
    await fijarDoc(a, h, gp);
    var doc = gp.papelDoc && gp.papelDoc.numero;
    if (ay.tipo === 'copiar') { guardar(boton, 'copiar el documento', function () { return TareaCopiar.intentar(a, h, g, doc, true); }); return; }
    if (ay.tipo === 'recibir' || ay.tipo === 'fuera') {
      guardar(boton, 'abrir la ventana', async function () { await Documentos.abrir(a, { irDirectoAAnadir: true, tipoDocumento: ay.doc }); await TareaPapel.sincronizar(a, h, g.id); });
    } else if (ay.tipo === 'generar') {
      var fija = (await plantillasDe(a, ay)).filter(function (p) { return p.nombre === ay.plantilla; })[0];
      if (fija) generarCon(a, h, g, fija, boton, guardar); else U.aviso('No encuentro la plantilla «' + ay.plantilla + '».', 'ambar');
    }
    else if (ay.tipo === 'firma') {
      var elegido = ay.quien !== AyudasTarea.CADA ? ay.quien : await TareaPapelFirmante.preguntar(gp);
      if (elegido === null) return;
      guardar(boton, 'poner el documento a la firma', function () { return TareaPapel.ponerAFirma(a, h, gp, elegido); });
    } else if (ay.tipo === 'registrar') TareaPapelPintar.registrar(a, h, gp, boton, guardar);
    else if (ay.tipo === 'enviar') {
      var env = TareaPapel.estado(a, gp).envio;
      if (env && env.correo) {
        boton.onclick = null;
        await PapelEnviado.montarEnviarCorreo(a, h, gp, boton);
        boton.click();
      } else guardar(boton, 'apuntar el envío', async function () { await PapelEnviado.marcarEnviado(a, h, gp); await TareaPapel.sincronizar(a, h); });
    }
  }

  /* ---------- engancharlo ---------- */

  function enganchar(el, a, h, g, guardar) {
    var gf = guiaDe(g);
    var boton = el.querySelector('.ay-boton');
    if (boton && g.ayuda) {
      var efec = AyudasTarea.efectiva(g);
      if (efec.tipo === 'generar' && efec.plantilla === AyudasTarea.CADA && !soloLectura()) montarMenuGenerar(a, h, g, boton, guardar);
      else if (efec.tipo === 'avisar' && AyudasTarea.viaAvisoDe(efec) === 'cada' && window.FichaMenus && !soloLectura()) {   /* fila 971: «Avisar ▾» ofrece las dos vías */
        FichaMenus.montar(boton, [
          { texto: 'Por correo', clase: 'ay-avisar-correo', alPulsar: function () { accion(a, h, g, boton, guardar, 'correo'); } },
          { texto: 'Por Séneca', clase: 'ay-avisar-seneca', alPulsar: function () { accion(a, h, g, boton, guardar, 'seneca'); } }
        ]);
      }
      else boton.onclick = function () { accion(a, h, g, boton, guardar); };
    }
    Array.prototype.forEach.call(el.querySelectorAll('.ay-resp'), function (b) {
      b.onclick = function () {
        guardar(b, 'guardar lo elegido', async function () {
          if (b.dataset.ayCampo === 'doc') await TareaPapel.asignar(a, h, comoPapel(g), { numero: b.dataset.ayValor, nombre: '' });
          else await guardarElegido(a, h, g, b.dataset.ayCampo, b.dataset.ayValor);
          delete preguntas[g.id];
          if (seguir[g.id]) {   /* sigue con lo que falte decidir, sin otra pulsación */
            var gn = Object.assign({}, g);
            if (b.dataset.ayCampo === 'doc') gn.papelDoc = Object.assign({}, g.papelDoc, { numero: b.dataset.ayValor });
            else { gn.ayudaElegida = Object.assign({}, g.ayudaElegida); gn.ayudaElegida[b.dataset.ayCampo] = b.dataset.ayValor; }
            if (siguientePregunta(gn, a)) preguntas[g.id] = { campo: '' };
          }
        });
      };
    });
    if (window.AccionesDatos && g.ayuda && AccionesDatos.tipoDe(g)) AccionesDatos.montar(el, a, h, g, guardar);   /* fila 944 */
    var abrirBoton = el.querySelector('[data-ay-abrir]');
    if (abrirBoton && gf) abrirBoton.onclick = function () { if (AyudasTareaEditor.estaAbierta(gf.id)) AyudasTareaEditor.cerrar(gf.id); else AyudasTareaEditor.abrir(gf.id); repintar(); };
    if (gf && window.AyudasTareaEditor) {
      var t = AyudasTareaEditor.tareaDeGuia(a, gf.id);
      if (t) AyudasTareaEditor.enganchar(el, a, t, guardar);
    }
    /* Tras contestar una pregunta, se sigue con el botón. */
    if (boton && seguir[g.id] && !preguntas[g.id] && !siguientePregunta(g, a)) { delete seguir[g.id]; boton.click(); }
  }

  /* ---------- marcarse sola ---------- */

  /* Pone hecha la tarea cuando el documento ya tiene lo que su ayuda espera. Devuelve true si ha cambiado algo. */
  async function sincronizar(a, h) {
    if (soloLectura() || !a || !h) return false;
    var cambio = false;
    if (window.AccionesDatos && await AccionesDatos.sincronizar(a, h)) cambio = true;   /* fila 944: Rellenar se marca sola cuando están todos los datos */
    function fresco() { return Hitos.hitosDe(a.nombre).then(function (hs) { return Hitos.buscar(hs, h.id) || h; }); }
    function lista(hito) { return Hitos.guionDe(a, hito).filter(function (g) { return g.ayuda && AyudasTarea.conDocumento(g.ayuda) && !g.noaplica && !AyudasTarea.falta(g.ayuda) && !(window.TareaGrupo && TareaGrupo.cuenta(a, g)); }); }   /* fila 966: en un grupo, la cuenta por persona (js/tarea-de-grupo.js) */
    var hito = await fresco(), l = lista(hito);
    if (!l.length) return false;
    for (var i = 0; i < l.length; i++) {   /* llegado el PDF firmado, deja de esperar */
      var g0 = l[i];
      if (g0.espera && g0.espera.paso === 'firmado' && TareaPapel.estado(a, g0).pasos.some(function (p) { return p.k === 'firmado' && p.hecho; })) {
        await editar(a, h, function (x) { var e = (x.guionHecho || {})[g0.id]; if (e) delete e.espera; });
        cambio = true;
      }
    }
    hito = await fresco(); l = lista(hito);
    /* Una tarea que llegó sin apuntar cuántos documentos había: se apunta ahora y no se marca en esta pasada. */
    var sinBase = l.filter(function (g) { return !g.hecho && AyudasTarea.sinBase(g); });
    if (sinBase.length) {
      await editar(a, h, function (x) { AyudasTarea.anotarBase(a, x); });
      hito = await fresco(); l = lista(hito);
      cambio = true;
    }
    for (var j = 0; j < l.length; j++) {
      var g = l[j];
      if (g.hecho || AyudasTarea.sinBase(g) || AyudasTarea.yaEstaba(a, g)) continue;
      /* Desmarcada a mano: no se vuelve a marcar sola mientras lo que hay en el asunto sea lo mismo. */
      if (g.sinMarcaSola) {
        if (g.sinMarcaSola === AyudasTarea.huella(a, g)) continue;
        await editar(a, h, function (x) { var e = (x.guionHecho || {})[g.id]; if (e) delete e.sinMarcaSola; });
        cambio = true;
      }
      if (!TareaPapel.estado(a, g).todos) continue;
      if (window.EsperaDespues) {
        if (EsperaDespues.estaEsperando(g)) continue;
        if (await EsperaDespues.alMarcar(a, hito, g)) { cambio = true; continue; }
      }
      await Hitos.marcarGuion(a.nombre, h.id, g.id, { hecho: true });
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea hecha: ' + g.texto);
      cambio = true;
    }
    return cambio;
  }

  /* La casilla de una tarea con ayuda, marcada o desmarcada a mano (js/asunto-sin-hitos.js): al desmarcar se apunta la huella de lo que hay,
     para que no se vuelva a marcar sola; al marcar, se borra. */
  async function alCambiarAMano(a, h, g, hecha) {
    if (!g.ayuda) return;
    var huella = hecha ? '' : AyudasTarea.huella(a, g);
    if (!hecha && (g.ayuda.tipo === 'avisar' || g.ayuda.tipo === 'firma') && window.TareaGrupo && TareaGrupo.cuenta(a, g)) { var sit = TareaGrupo.situacion(a, g); huella = 'g|' + (sit ? sit.hechas : 0); }   /* fila 971: la cuenta de personas avisadas al desmarcar */
    await editar(a, h, function (x) {
      x.guionHecho = x.guionHecho || {};
      var e = x.guionHecho[g.id] = x.guionHecho[g.id] || {};
      if (huella) e.sinMarcaSola = huella; else delete e.sinMarcaSola;
    });
  }

  /* ---------- agrupar por documento ---------- */

  /* Las tareas seguidas cuya ayuda trata del mismo documento van con una raya a la izquierda y el nombre del documento sobre la primera. */
  function agrupar(caja, lista) {
    var porId = {};
    (lista || []).forEach(function (g) { porId[g.id] = g; });
    var els = Array.prototype.slice.call(caja.querySelectorAll('.ash-tarea')), i = 0;
    while (i < els.length) {
      var g = porId[els[i].dataset.id], doc = g ? AyudasTarea.docDeAgrupar(g) : '', j = i + 1;
      while (doc && j < els.length && porId[els[j].dataset.id] && U.normalizar(AyudasTarea.docDeAgrupar(porId[els[j].dataset.id])) === U.normalizar(doc)) j++;
      if (doc && j - i > 1) {
        for (var k = i; k < j; k++) els[k].classList.add('ay-grupo');
        els[i].classList.add('ay-grupo-ini');
        els[j - 1].classList.add('ay-grupo-fin');
        var cab = document.createElement('div');
        cab.className = 'ay-docgrupo';
        cab.textContent = '📄 ' + doc;
        els[i].parentNode.insertBefore(cab, els[i]);
      }
      i = Math.max(j, i + 1);
    }
  }

  return { filaHTML: filaHTML, debajoHTML: debajoHTML, enganchar: enganchar, sincronizar: sincronizar, alCambiarAMano: alCambiarAMano, agrupar: agrupar, faltaDe: faltaDe, ofertaDe: ofertaDe };
})();
window.AyudasTareaAsunto = AyudasTareaAsunto;
