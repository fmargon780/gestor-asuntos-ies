/* ============================================================
   avisar-por-seneca.js — «Avisar por Séneca» desde una tarea de la guía y el tercer botón de la ventana del mensaje de Séneca
   (fila 971, docs/971-AVISAR-POR-SENECA.md; tema 969).

   La acción «Avisar» (js/avisar-por-correo.js) tiene la pregunta «¿Por dónde?»: por correo, por Séneca o «Se elige en cada asunto» («Avisar ▾»).
   Por Séneca, el botón de la tarea abre la ventana del mensaje de Séneca de siempre (js/seneca-cuadro.js) con la plantilla puesta y la
   identidad de la tarea (`avisoTarea`). En esa ventana, el tercer botón «3. Ya lo he enviado en Séneca» sale SIEMPRE, abierta desde donde se abra:
   - dice la tarea que marcará («— marcará "frase"») o nada si no marca ninguna, y se pone al día al cambiar de plantilla;
   - al pulsarlo escribe la única línea del Registro (el mensaje, con asunto, texto y destinatarios: `CorreoNucleo.apuntarElRastro`), marca la tarea
     con «Avisado por Séneca · fecha · quién» (`AvisarPorCorreo.alEnviar` con `via: 'seneca'`: un aviso cuenta salga por la vía que salga) y cierra la
     ventana. No se puede pulsar dos veces en la misma apertura. «2. Copiar el texto» ya no apunta nada.
   En un asunto de grupo, abierta desde la tarea que cuenta por persona (fila 966), la ventana enseña «A quién se avisa»: las que faltan, todas marcadas;
   el tercer botón suma a la cuenta las marcadas (`ficha.avisosEnBloque` y `ficha.enviosPorPersona`, como el aviso por correo de la tarjeta).
   Nada del centro en el código.
   ============================================================ */
var AvisarPorSeneca = (function () {

  var turno = 0;   /* el último texto del botón gana */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function $(id) { return document.getElementById(id); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function interno() { return (window.CorreoNucleo && CorreoNucleo._interno) || {}; }
  function pedido() { return interno().avisoTarea || null; }

  /* ---------- el botón de la tarea ---------- */

  /* Abre la ventana de Séneca con la plantilla de la tarea. En un asunto de grupo lleva las personas que faltan. */
  function abrir(a, h, g, plantillaId) {
    if (soloLectura() || !window.CorreoNucleo) return;
    var p = { tarea: g.id, hito: h.id, cadaAsunto: !plantillaId };
    if (window.TareaGrupo && TareaGrupo.cuenta(a, g)) {
      var s = TareaGrupo.situacion(a, g);
      if (!s) { U.aviso('Estoy leyendo el grupo: vuelve a pulsar en un momento.', 'ambar'); TareaGrupo.refrescar(a).then(function () { if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); }); return; }
      var faltan = s.personas.filter(function (x) { return x.estado === 'falta'; });
      if (!faltan.length) { U.aviso('No falta nadie.', 'bueno'); return; }
      p.grupo = true;
      p.faltan = faltan.map(function (x) { return { clave: x.clave, nombre: window.TareaGrupoPintar ? TareaGrupoPintar.nombreLimpio(x) : x.nombre }; });
    }
    CorreoNucleo.abrirCuadro(a, true, { plantilla: plantillaId || '', avisoTarea: p });
  }

  /* ---------- lo que pone la ventana ---------- */

  /* El tercer botón, con el texto de antes de saber qué marcará. */
  function botonHtml() { return '<button type="button" class="boton" id="seneca-ya-enviado">3. Ya lo he enviado en Séneca</button>'; }

  /* Asunto de grupo, desde la tarea: «A quién se avisa» con las que faltan, todas marcadas, y el aviso ámbar de los datos de cada persona. */
  function grupoHtml() {
    var p = pedido();
    if (!p || !p.grupo) return '';
    return '<div id="seneca-a-quien"><label class="etiqueta">A quién se avisa</label><div class="tg-ventana">' +
      p.faltan.map(function (x) { return '<label class="tg-op"><input type="checkbox" class="sg-marca" value="' + esc(x.clave) + '" checked> ' + esc(x.nombre) + '</label>'; }).join('') +
      '</div><div id="seneca-datos-persona"></div></div>';
  }

  function marcadas() { return Array.prototype.map.call(document.querySelectorAll('#seneca-a-quien .sg-marca:checked'), function (c) { return c.value; }); }
  function plantillaElegida() { var s = $('seneca-plantilla'); return s ? s.value : ''; }

  /* Lo que dice el botón: la tarea que marcará, o a cuántas suma en un grupo. */
  async function ponerTexto(a) {
    var b = $('seneca-ya-enviado');
    if (!b) return;
    var mio = ++turno, base = '3. Ya lo he enviado en Séneca', p = pedido();
    if (p && p.grupo) { var n = marcadas().length; b.textContent = base + ' a estas ' + n; b.disabled = !n; return; }
    var g = null;
    try { g = window.AvisarPorCorreo ? await AvisarPorCorreo.tareaQueMarcaAhora(a, plantillaElegida(), p) : null; } catch (e) { g = null; }
    if (mio !== turno || !$('seneca-ya-enviado')) return;
    b.textContent = g ? base + ' — marcará "' + g.texto + '"' : base;
  }

  /* En un grupo, si la plantilla lleva datos de cada persona, en Séneca sale el mismo texto para todos: aviso ámbar. */
  async function avisarDatosDePersona(a) {
    var p = pedido(), caja = $('seneca-datos-persona');
    if (!p || !p.grupo || !caja) return;
    var plantilla = window.Plantillas && Plantillas.porId(plantillaElegida()), texto = plantilla ? (String(plantilla.textoSeneca || '').trim() ? plantilla.textoSeneca : plantilla.texto) : '';
    var lleva = false;
    try {
      var k = p.faltan[0].clave, rel = { categoria: k.slice(0, k.indexOf('|')), nombre: k.slice(k.indexOf('|') + 1) };
      var deAsunto = (window.CorreoNucleo && CorreoNucleo.valoresDelCuadro()) || await Plantillas.valoresDeAsunto(a, {}), dePersona = await Plantillas.valoresDePersona(a, rel, { fecha: U.hoyIso() });
      lleva = !!texto && Plantillas.rellenar(texto, deAsunto).texto !== Plantillas.rellenar(texto, dePersona).texto;
    } catch (e) { lleva = false; }
    if (!$('seneca-datos-persona')) return;
    $('seneca-datos-persona').innerHTML = lleva ? '<p class="aviso aviso-ambar" id="seneca-aviso-persona">Esta plantilla lleva datos de cada persona; en Séneca saldrá el mismo texto para todos.</p>' : '';
  }

  /* Tras pintar el cuadro (o cambiar de plantilla). */
  function enganchar(a) {
    var b = $('seneca-ya-enviado');
    if (!b) return;
    b.onclick = function () { confirmar(a, b); };
    Array.prototype.forEach.call(document.querySelectorAll('#seneca-a-quien .sg-marca'), function (c) { c.onchange = function () { ponerTexto(a); }; });
    ponerTexto(a);
    avisarDatosDePersona(a);
  }

  /* Se cambió de plantilla en la ventana: cuenta la plantilla con la que se confirma. */
  function alCambiarPlantilla(a) { ponerTexto(a); avisarDatosDePersona(a); }

  /* ---------- el tercer botón ---------- */

  /* Un aviso a las personas marcadas: queda en `avisosEnBloque` y un envío por persona en `enviosPorPersona`, para que la cuenta de la tarea lo lea. */
  async function apuntarGrupo(a, p, claves, plantilla, asunto, texto) {
    var id = await GrupoAvisos.registrar(a, asunto, texto, { plantilla: plantilla, tarea: p.tarea });
    var tanda = Date.now().toString(36), cuando = U.ahora(), quien = App.E.usuario || '';
    await GrupoEnviar.cambiarFicha(a, function (f) {
      var lista = f.enviosPorPersona || [], hay = {};
      lista.forEach(function (e) { hay[e.persona + '|' + (e.aviso || e.documento)] = true; });
      claves.forEach(function (k) { if (!hay[k + '|' + id]) lista.push({ persona: k, correo: '', cuando: cuando, quien: quien, tanda: tanda, aviso: id, via: 'seneca' }); });
      f.enviosPorPersona = lista;
    });
    return id;
  }

  async function confirmar(a, boton) {
    if (boton.disabled || soloLectura()) return;
    boton.disabled = true;
    var I = interno(), p = pedido();
    try {
      var plantilla = plantillaElegida(), asunto = ($('seneca-asunto') || {}).value || '', texto = ($('seneca-cuerpo-texto') || {}).value || '';
      if (p && p.grupo) {
        var claves = marcadas();
        if (!claves.length) { boton.disabled = false; return; }
        await apuntarGrupo(a, p, claves, plantilla, asunto, texto);
        await CorreoNucleo.apuntarElRastro(a);
        if (window.Hitos && window.AsuntoSinHitos) { var hs = await Hitos.hitosDe(a.nombre), h = AsuntoSinHitos.hitoDe(hs); if (h) await TareaGrupo.sincronizar(a, h); }
      } else {
        await CorreoNucleo.apuntarElRastro(a);
        if (window.AvisarPorCorreo) await AvisarPorCorreo.alEnviar(a, { plantilla: plantilla, via: 'seneca' }, p);
      }
      I.avisoTarea = null;
      I.algoCambiado = true;
      if (window.AsuntoSinHitos) AsuntoSinHitos.repintar();
      /* En un asunto con hitos, el rastro ofrece «Dejar el asunto esperando a…»: la ventana se queda para poder pulsarlo. */
      if (!document.querySelector('#correo-rastro button')) { var cerrar = $('cuadro-aceptar'); if (cerrar) cerrar.click(); }
    } catch (e) {
      boton.disabled = false;
      U.fallo('No he podido apuntar el aviso', e);
    }
  }

  return { abrir: abrir, botonHtml: botonHtml, grupoHtml: grupoHtml, enganchar: enganchar, alCambiarPlantilla: alCambiarPlantilla, confirmar: confirmar };
})();
window.AvisarPorSeneca = AvisarPorSeneca;
