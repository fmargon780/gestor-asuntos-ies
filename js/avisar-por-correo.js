/* ============================================================
   avisar-por-correo.js — la acción «Avisar por correo» de una tarea de la guía (fila 963, docs/963-AVISAR-POR-CORREO.md; tema 946).

   Una tarea de la guía de un tipo «lista de tareas» con la acción `avisar` lleva `ayuda: { tipo: 'avisar', plantillaCorreo, espera }`.
   `plantillaCorreo` es el id de una plantilla de correo del tipo de asunto que NO adjunta un documento (o «Se elige en cada asunto»).
   En el asunto, la tarea ofrece «Avisar»: abre el cuadro de Correo de siempre (CorreoNucleo.abrirCuadro) con esa plantilla puesta.
   Al salir el correo, desde donde sea (el botón de la tarea, «Enviar ▾» de la cabecera…), js/correo-cuadro.js llama a `alEnviar`:
   - el asunto apunta con qué plantilla salió: `ficha.plantillasEnviadas = [{ plantilla, cuando, quien, hilo }]` (fundida con App.anotarLista;
     la fila 966 usará el mismo dato para sus avisos de grupo, con `apuntarEnvio`);
   - se marca la PRIMERA tarea sin hacer que lleva esa plantilla, y solo esa. Una tarea «Se elige en cada asunto» solo se marca con el correo
     que sale desde su propio botón (`avisoTarea`, que el botón pasa al cuadro);
   - la tarea queda hecha con la línea verde «Avisado por correo · fecha · quién» (fila 971: «Avisado por Séneca · …» si el aviso salió por Séneca; js/avisar-por-seneca.js), o «Esperando a…» si la guía dice «¿Después se espera respuesta? Sí»
     (EsperaDespues.alMarcar). Desmarcarla a mano funciona y no se vuelve a marcar sola: solo la marca un correo que sale.
   Nada del centro en el código: las plantillas, a quién van y quién avisa se leen de la aplicación.
   ============================================================ */
var AvisarPorCorreo = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t || '')); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function tipoDe(a) { return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || ''; }
  function CADA() { return AyudasTarea.CADA; }

  /* ---------- las plantillas que se pueden elegir ---------- */

  /* Las plantillas de correo del tipo de asunto (las mismas que ofrece el cuadro de Correo) que no adjuntan ningún documento. [] si aún no se han leído. */
  function ofrecidas(a) {
    var datos = window.Plantillas && Plantillas.enMemoria();
    if (!datos || !a) return [];
    var categoria = window.CorreoNucleo ? CorreoNucleo.categoriaDe(a) : '';
    return Plantillas.deTipo(datos, categoria, tipoDe(a)).filter(function (p) { return !p.adjuntar; });
  }
  function leidas() { return !!(window.Plantillas && Plantillas.enMemoria()); }

  var leyendo = false;
  /* Lee las plantillas una vez y repinta (el asunto o el panel de la guía las necesitan ya leídas). */
  function leer() {
    if (leidas() || leyendo || !window.Plantillas || !window.App || !App.E) return;
    leyendo = true;
    Plantillas.cargarReciente(App.E.gestor).then(function () { leyendo = false; if (window.AyudasTareaEditor) AyudasTareaEditor.repintar(); else if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); }, function () { leyendo = false; });
  }

  function nombreDe(id) { var p = window.Plantillas && Plantillas.porId(id); return p ? p.nombre : ''; }

  /* «va a la tutora y Jefatura»: lo que dice la plantilla (js/plantilla-papeles.js). */
  function aQuienVa(p) {
    var t = window.PlantillaPapeles && PlantillaPapeles.resumenDe ? PlantillaPapeles.resumenDe(p) : '';
    return t ? 'va a: ' + t : 'va a quien se elija al enviar';
  }

  /* Lo que falta para que la tarea de este asunto funcione, '' si nada (la plantilla borrada, o que ahora adjunta un documento). */
  function faltaDe(a, ay) {
    if (!ay || ay.plantillaCorreo === CADA() || !ay.plantillaCorreo) return '';
    if (!leidas()) { leer(); return ''; }
    return ofrecidas(a).some(function (p) { return p.id === ay.plantillaCorreo; }) ? '' : 'la plantilla de correo';
  }

  /* ---------- el panel de la guía: «¿Con qué plantilla de correo?» ---------- */

  /* Se busca escribiendo (filtra la lista, que no se esconde ni se corta); cada plantilla dice a quién va; y «Se elige en cada asunto». */
  function preguntaHTML(gid, h, ay, a) {
    leer();
    var lista = ofrecidas(a), cada = ay.plantillaCorreo === CADA();
    var q = AyudasTarea.pregunta('plantillaCorreo');
    var ops = lista.map(function (p) {
      return '<label class="ay-op" data-ay-busca="' + esc(norm(p.nombre)) + '"><input type="radio" name="ay-q-' + esc(gid) + '-plantillaCorreo" data-ay-q="plantillaCorreo" value="' + esc(p.id) + '"' + (ay.plantillaCorreo === p.id ? ' checked' : '') + '>' +
        '<span><b>' + esc(p.nombre) + '</b> <span class="suave">— ' + esc(aQuienVa(p)) + '</span></span></label>';
    }).join('');
    var sin = !lista.length ? '<p class="suave">' + (leidas() ? 'Este tipo de asunto no tiene plantillas de correo sin documento adjunto. Se crean en Herramientas → Plantillas.' : 'Leyendo las plantillas…') + '</p>' : '';
    return h + '<input type="text" class="campo ay-doc" data-ay-busca-plantilla="1" placeholder="Escribe para buscar la plantilla" aria-label="Buscar la plantilla de correo">' + sin + ops +
      '<label class="ay-op"><input type="radio" name="ay-q-' + esc(gid) + '-plantillaCorreo" data-ay-q="plantillaCorreo" value="' + esc(CADA()) + '"' + (cada ? ' checked' : '') + '>' +
      '<span><b>' + esc(CADA()) + '</b> <span class="suave">— ' + esc(q.lineaCada) + '</span></span></label>';
  }

  /* Filtra las plantillas del panel por lo escrito (sin tildes ni mayúsculas). */
  function enganchar(panel) {
    var campo = panel.querySelector('[data-ay-busca-plantilla]');
    if (!campo) return;
    campo.oninput = function () {
      var t = norm(campo.value);
      Array.prototype.forEach.call(panel.querySelectorAll('[data-ay-busca]'), function (l) { l.style.display = !t || l.getAttribute('data-ay-busca').indexOf(t) !== -1 ? '' : 'none'; });
    };
  }

  /* ---------- el botón «Avisar» ---------- */

  /* Fila 971: lo que dice el botón de la tarea según «¿Por dónde?»: «Avisar por correo», «Avisar por Séneca» o «Avisar ▾» (las dos). */
  function textoBoton(ay) { var v = AyudasTarea.viaAvisoDe(ay); return v === 'seneca' ? 'Avisar por Séneca' : (v === 'cada' ? 'Avisar ▾' : 'Avisar por correo'); }

  /* Abre el cuadro de Correo con la plantilla de la tarea puesta. Con «Se elige en cada asunto» sale con las plantillas del tipo y solo este envío la marca.
     Fila 971: `via` 'seneca' abre la ventana del mensaje de Séneca (js/avisar-por-seneca.js); sin `via`, la que dice la tarea. */
  function abrir(a, h, g, via) {
    if (soloLectura() || !window.CorreoNucleo) return;
    var ay = AyudasTarea.efectiva(g), id = ay && ay.plantillaCorreo && ay.plantillaCorreo !== CADA() ? ay.plantillaCorreo : '';
    var v = via || AyudasTarea.viaAvisoDe(ay);
    if (v === 'seneca') { if (window.AvisarPorSeneca) AvisarPorSeneca.abrir(a, h, g, id); return; }
    CorreoNucleo.abrirCuadro(a, false, { plantilla: id, avisoTarea: { tarea: g.id, hito: h.id, cadaAsunto: !id } });
  }

  /* ---------- lo que pasa al salir un correo ---------- */

  function quien() { return (window.Hitos && Hitos._guionInterno && Hitos._guionInterno.quien && Hitos._guionInterno.quien()) || (window.App && App.E && App.E.usuario) || ''; }

  /* Deja en el asunto con qué plantilla salió un correo. Lo usa todo envío (también la fila 966, un aviso por persona). */
  async function apuntarEnvio(a, e) {
    if (!a || !e || !e.plantilla) return;
    var huella = { plantilla: e.plantilla, cuando: U.ahora(), quien: quien(), hilo: e.hilo || '' };
    if (e.via) huella.via = e.via;   /* fila 971: 'seneca' si salió por un mensaje de Séneca */
    if (e.personas) huella.personas = e.personas;
    await App.anotarLista(a.nombre, 'plantillasEnviadas', { anadir: [huella] });
    if (a.ficha) a.ficha.plantillasEnviadas = App.unirPorIdentidad(a.ficha.plantillasEnviadas, [huella], App.IDENTIDAD_LISTA.plantillasEnviadas);
  }

  /* La tarea de aviso que marca este correo: la de su propio botón si es «Se elige en cada asunto»; si no, la primera sin hacer con esa plantilla. */
  function tareaQueMarca(tareas, plantilla, pedido) {
    var avisos = tareas.filter(function (g) { return g.ayuda && g.ayuda.tipo === 'avisar' && !g.hecho && !g.noaplica && !g.espera; });
    if (pedido && pedido.cadaAsunto) return avisos.filter(function (g) { return g.id === pedido.tarea && g.ayuda.plantillaCorreo === CADA(); })[0] || null;
    if (!plantilla) return null;
    return avisos.filter(function (g) { return g.ayuda.plantillaCorreo === plantilla; })[0] || null;
  }

  function fechaLarga(iso) { return window.TareaHecha ? TareaHecha.fechaLarga(iso) : String(iso || '').slice(0, 10); }

  /* La tarea que marcaría ahora un aviso con esa plantilla (la misma regla que `alEnviar`), o null. Lo usa el tercer botón de la ventana de Séneca para decirlo. */
  async function tareaQueMarcaAhora(a, plantilla, pedido) {
    if (!window.AsuntoSinHitos || !window.Hitos) return null;
    var hitos = await Hitos.hitosDe(a.nombre), h = AsuntoSinHitos.hitoDe(hitos);
    if (!h) return null;
    if (pedido && pedido.grupo) return Hitos.guionDe(a, h).filter(function (x) { return x.id === pedido.tarea && !x.hecho && !x.noaplica; })[0] || null;
    return tareaQueMarca(Hitos.guionDe(a, h).filter(function (x) { return !x.pregunta; }), plantilla || '', pedido);
  }

  /* Lo llama js/correo-cuadro.js al salir un correo (`datos.plantilla`: con la que salió; `pedido`: el `avisoTarea` del botón, si lo hubo).
     Fila 971: también el tercer botón de la ventana de Séneca, con `datos.via` = 'seneca': cuenta igual, y la línea verde dice la vía. */
  async function alEnviar(a, datos, pedido) {
    if (soloLectura()) return;
    var plantilla = (datos && datos.plantilla) || '', porSeneca = !!(datos && datos.via === 'seneca'), viaTexto = porSeneca ? 'Séneca' : 'correo';
    try { await apuntarEnvio(a, { plantilla: plantilla, hilo: datos && datos.hilo, via: porSeneca ? 'seneca' : '' }); } catch (e) { /* accesorio: el correo ya salió */ }
    if (!window.AsuntoSinHitos || !window.Hitos) return;
    var hitos = await Hitos.hitosDe(a.nombre), h = AsuntoSinHitos.hitoDe(hitos);
    if (!h) return;
    var g = tareaQueMarca(Hitos.guionDe(a, h).filter(function (x) { return !x.pregunta; }), plantilla, pedido);
    if (!g) return;
    if (window.EsperaDespues && await EsperaDespues.alMarcar(a, h, g)) {   /* «¿Después se espera respuesta? Sí»: queda «Esperando a…» */
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: avisado por ' + viaTexto + (plantilla ? ' con «' + nombreDe(plantilla) + '»' : ''));
      return;
    }
    var hoy = U.hoyIso();
    await Hitos.marcarConDatos(a.nombre, h.id, g.id, { fecha: hoy, plantilla: plantilla, texto: 'Avisado por ' + viaTexto + ' · ' + fechaLarga(hoy) + ' · ' + quien() });
    if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: avisado por ' + viaTexto + (plantilla ? ' con «' + nombreDe(plantilla) + '»' : ''));
    if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);   /* como la casilla: la última tarea pasa el asunto a Por liquidar */
  }

  /* La línea verde bajo la tarea hecha: «✔ Avisado por correo · 14-dic-2026 · Francisco». */
  function lineaHTML(g) {
    if (!g || !g.ayuda || g.ayuda.tipo !== 'avisar' || !g.hecho || !g.hechoCon || !g.hechoCon.texto) return '';
    return '<div class="guion-hecha-linea ay-hecha-linea">' + esc(g.hechoCon.texto) + '</div>';
  }

  return { textoBoton: textoBoton, tareaQueMarcaAhora: tareaQueMarcaAhora, ofrecidas: ofrecidas, nombreDe: nombreDe, aQuienVa: aQuienVa, faltaDe: faltaDe, preguntaHTML: preguntaHTML, enganchar: enganchar, abrir: abrir,
           apuntarEnvio: apuntarEnvio, tareaQueMarca: tareaQueMarca, alEnviar: alEnviar, lineaHTML: lineaHTML };
})();
window.AvisarPorCorreo = AvisarPorCorreo;
