/* ============================================================
   tarea-de-grupo.js — las tareas de un asunto de grupo, persona a persona (fila 966, docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md; tema 946).

   En un asunto de grupo (`AsuntoDeGrupo.esGrupo`), una tarea de la guía con una de estas acciones cuenta por persona:
   generar, registrar, enviar, avisar por correo, entregar, recoger, cobrar y abrir otro asunto. Poner a la firma (fila 972) cuenta los documentos que
   han vuelto firmados («llegados N de M», js/tarea-de-grupo-firma.js). Las demás (recibir, añadir documento,
   llamar, grabar, rellenar, comprobar, publicar, pagar, archivar, copiar) se hacen una sola vez para el grupo.
   Aquí, lo que no se ve:
     - quién ha hecho qué: generado, registrado y enviado se LEEN de la tarjeta «Personas del grupo» (`PersonasDelGrupo.estado`) y los avisos
       de `ficha.avisosEnBloque` (con `plantilla` y `tarea`); entregado, recogido, cobrado y abierto se APUNTAN en `ficha.marcasPorPersona`;
     - «No le toca»: una marca más de esa lista que saca a la persona de la cuenta DE ESA TAREA (no del grupo);
     - cada marca es un apunte suelto con su id (`{ id, tarea, persona, tipo: hecho|noToca|faltan, nota, cuando, quien }`) fundido con
       `App.anotarLista`, nunca reescrito entero: lo que apuntan dos ordenadores a la vez se suma; para cada persona vale la última;
     - la tarea queda hecha cuando todas las que cuentan están hechas, y vuelve a sin hacer si deja de ser así (`sincronizar`).
   Lo que se ve (la cuenta «N de M ▾» y sus ventanas): js/tarea-de-grupo-pintar.js. Las acciones de los botones: js/tarea-de-grupo-acciones.js.
   ============================================================ */
var TareaGrupo = (function () {

  var CUENTAN = { generar: 1, registrar: 1, enviar: 1, avisar: 1, entregar: 1, recoger: 1, cobrar: 1, abrirAsunto: 1, firma: 1 };
  var memoria = {};   /* nombre del asunto → { est, correos: { persona: true|false }, firma } (lo leído de la carpeta y las fichas) */

  function norm(t) { return U.normalizar(String(t || '')); }
  function clave(p) { return p.categoria + '|' + p.nombre; }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function esGrupo(a) { return !!(window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a)); }
  function fichaDe(a) {
    var viva = a && window.App && App.E && App.E.registro && App.E.registro.asuntos && App.E.registro.asuntos[a.nombre];
    return viva || (a && a.ficha) || {};
  }
  function quien() { return (window.Hitos && Hitos._guionInterno && Hitos._guionInterno.quien && Hitos._guionInterno.quien()) || (window.App && App.E && App.E.usuario) || ''; }

  /* ¿Esta tarea cuenta por persona en este asunto? (pura) */
  function cuenta(a, g) { return !!(g && g.ayuda && CUENTAN[g.ayuda.tipo] && esGrupo(a)); }

  /* ---------- lo apuntado por persona ---------- */

  /* La última marca de cada persona para esta tarea. Pura. */
  function ultimasMarcas(ficha, tarea) {
    var salida = {};
    (ficha.marcasPorPersona || []).filter(function (m) { return m && m.tarea === tarea; })
      .sort(function (x, y) { return (x.cuando || '') === (y.cuando || '') ? ((x.id || '') < (y.id || '') ? -1 : 1) : ((x.cuando || '') < (y.cuando || '') ? -1 : 1); })
      .forEach(function (m) { salida[m.persona] = m; });
    return salida;
  }

  /* Apunta una marca por cada persona (`personas`: claves «categoría|nombre»). Una escritura por marca suelta, fundida con la del disco. */
  async function marcar(a, g, personas, tipo, nota) {
    if (soloLectura() || !personas.length) return;
    var cuando = U.ahora(), base = Date.now().toString(36);
    var anadir = personas.map(function (k, i) {
      return { id: 'mp' + base + i + Math.random().toString(36).slice(2, 5), tarea: g.id, persona: k, tipo: tipo, nota: nota || '', cuando: cuando, quien: quien() };
    });
    await App.anotarLista(a.nombre, 'marcasPorPersona', { anadir: anadir });
    if (a.ficha) a.ficha.marcasPorPersona = App.unirPorIdentidad(a.ficha.marcasPorPersona, anadir, App.IDENTIDAD_LISTA.marcasPorPersona);
  }

  /* ---------- quién lo tiene hecho ---------- */

  function delTipo(est, trabajo, doc) {
    var t = est.trabajos.filter(function (x) { return x.clave === trabajo; })[0];
    if (!t || !doc) return !!t;
    var a = norm(t.tipo), b = norm(doc);
    return !!a && a === b;   /* fila 972: el documento exacto, no uno de nombre parecido («CERTIFICADO» no es «CERTIFICADO DE NOTAS») */
  }

  /* Los trabajos (plantillas generadas) de la tarjeta que son del documento de la tarea, del más viejo al último. */
  function trabajosDe(est, g) {
    var doc = g.ayuda && g.ayuda.doc;
    return est.trabajos.filter(function (t) { return t.clave.indexOf('aviso:') !== 0 && delTipo(est, t.clave, doc); });
  }

  /* El aviso de la ficha que cuenta para esta tarea: su plantilla, o (si la tarea dice «Se elige en cada asunto») el que salió desde ella. */
  function avisoCuenta(v, g) {
    var ay = g.ayuda || {};
    if (!ay.plantillaCorreo || ay.plantillaCorreo === AyudasTarea.CADA) return v.tarea === g.id;
    return v.plantilla === ay.plantillaCorreo;
  }

  /* Fila 971: ¿tiene esta persona un aviso de la tarea posterior a `cuando` (el momento en que se la devolvió a «Faltan»)? Pura. */
  function avisoPosterior(ficha, g, k, cuando) {
    var avisos = (ficha.avisosEnBloque || []).filter(function (v) { return avisoCuenta(v, g); }).map(function (v) { return v.id; });
    return (ficha.enviosPorPersona || []).some(function (e) { return e.aviso && e.persona === k && avisos.indexOf(e.aviso) !== -1 && String(e.cuando || '') > String(cuando || ''); });
  }

  /* ¿Lo tiene hecho por lo que ya guarda la aplicación? (sin las marcas) Pura. */
  function hechoSolo(ficha, est, g, p) {
    var tipo = g.ayuda.tipo, k = clave(p), tr = trabajosDe(est, g);
    if (tipo === 'generar') return tr.some(function (t) { return p.hechos[t.clave] && p.hechos[t.clave].generado; });
    if (tipo === 'registrar') return tr.some(function (t) { return p.hechos[t.clave] && p.hechos[t.clave].registrado.length; });
    if (tipo === 'enviar') return tr.some(function (t) { return p.hechos[t.clave] && p.hechos[t.clave].enviado; });
    if (tipo === 'avisar') {
      var avisos = (ficha.avisosEnBloque || []).filter(function (v) { return avisoCuenta(v, g); }).map(function (v) { return v.id; });
      return (ficha.enviosPorPersona || []).some(function (e) { return e.aviso && e.persona === k && avisos.indexOf(e.aviso) !== -1; });
    }
    return false;
  }

  /* La cuenta de la tarea: { personas: [{ clave, categoria, nombre, estado: hecho|falta|noToca, nota, sinCorreo }], hechas, total } o null si aún no se ha leído. */
  function situacion(a, g) {
    var m = memoria[a.nombre];
    if (!m || !cuenta(a, g)) return null;
    if (g.ayuda.tipo === 'firma') return TareaGrupoFirma.situacion(a, g, m.est, ultimasMarcas(fichaDe(a), g.id));   /* fila 972 */
    var ficha = fichaDe(a), marcas = ultimasMarcas(ficha, g.id), esCorreo = g.ayuda.tipo === 'enviar' || g.ayuda.tipo === 'avisar';
    var personas = m.est.personas.map(function (p) {
      var k = clave(p), mk = marcas[k], estado, nota = '';
      if (mk && mk.tipo === 'noToca') { estado = 'noToca'; nota = mk.nota || ''; }
      else if (mk && mk.tipo === 'faltan' && g.ayuda.tipo === 'avisar' && !avisoPosterior(ficha, g, k, mk.cuando)) estado = 'falta';   /* fila 971: «¿Quitar también a las N personas avisadas?» → «Sí» */
      else if ((mk && mk.tipo === 'hecho') || hechoSolo(ficha, m.est, g, p)) estado = 'hecho';
      else estado = 'falta';
      return { clave: k, categoria: p.categoria, nombre: p.nombre, estado: estado, nota: nota, sinCorreo: esCorreo && m.correos[k] === false };
    });
    var cuentan = personas.filter(function (p) { return p.estado !== 'noToca'; });
    return { personas: personas, total: cuentan.length, hechas: cuentan.filter(function (p) { return p.estado === 'hecho'; }).length };
  }

  /* ---------- leer de la carpeta y las fichas ---------- */

  var leyendo = {};
  /* Lee lo que hay (carpeta, envíos, correos) y, si ha cambiado algo respecto a lo último leído, repinta. Una sola lectura a la vez por asunto. */
  async function refrescar(a) {
    if (!esGrupo(a) || leyendo[a.nombre] || !window.PersonasDelGrupo) return false;
    leyendo[a.nombre] = true;
    try {
      var ficheros = [];
      if (window.GrupoFirmas) { try { await GrupoFirmas.revisar(a); } catch (e0) { /* accesorio: sin colocar los firmados, la cuenta sigue */ } }   /* fila 972: los PDF firmados que vuelven de Séneca se colocan antes de contar */
      try { ficheros = (await Carpetas.ficheros(a.handle)).map(function (f) { return f.nombre; }); } catch (e) { ficheros = []; }
      var est = PersonasDelGrupo.estado(a, ficheros), correos = {};
      try {
        var fichas = await GrupoEnviar.cargarPersonas(est);
        est.personas.forEach(function (p) { var f = fichas[clave(p)]; correos[clave(p)] = !!(f && window.Destinatarios && Destinatarios.correosDe(f).length); });
      } catch (e2) { /* sin saber los correos no se dice «sin dirección» */ }
      var firma = JSON.stringify([est.personas.map(function (p) { return [clave(p), Object.keys(p.hechos).map(function (t) { var h = p.hechos[t]; return [t, !!h.generado, h.registrado.length, !!h.enviado, h.firmas || 0]; })]; }), correos]);
      var antes = memoria[a.nombre];
      memoria[a.nombre] = { est: est, correos: correos, firma: firma };
      return !antes || antes.firma !== firma;
    } finally { leyendo[a.nombre] = false; }
  }

  function leido(a) { return !!memoria[a.nombre]; }
  function olvidar(a) { if (a) delete memoria[a.nombre]; }
  function estadoDe(a) { return memoria[a.nombre] ? memoria[a.nombre].est : null; }

  /* ---------- la tarea hecha o sin hacer según la cuenta ---------- */

  function fechaLarga(iso) { return window.TareaHecha ? TareaHecha.fechaLarga(iso) : String(iso || '').slice(0, 10); }

  /* Marca hecha la tarea cuyas personas están todas hechas, y deja sin hacer la que se marcó así y ya no lo está. true si cambió algo. */
  async function sincronizar(a, h) {
    if (!esGrupo(a) || !memoria[a.nombre] || soloLectura() || !window.Hitos) return false;
    var cambio = false, tareas = Hitos.guionDe(a, h).filter(function (x) { return !x.pregunta; });
    for (var i = 0; i < tareas.length; i++) {
      var g = tareas[i], s = situacion(a, g);
      if (!s) continue;
      /* Fila 971: un aviso desmarcado a mano con «No» no se vuelve a marcar solo mientras la cuenta sea la misma (`sinMarcaSola` = «g|<hechas>»). */
      if (g.ayuda && g.ayuda.tipo === 'firma') { if (await TareaGrupoFirma.sincronizar(a, h, g, s)) cambio = true; continue; }   /* fila 972 */
      if (!g.hecho && g.sinMarcaSola && String(g.sinMarcaSola).indexOf('g|') === 0) {
        if (g.sinMarcaSola === 'g|' + s.hechas) continue;
        await Hitos._guionInterno.editarHito(a.nombre, h.id, function (x) { var e = (x.guionHecho || {})[g.id]; if (e) delete e.sinMarcaSola; });
        cambio = true;
      }
      if (!g.hecho && !g.noaplica && !g.espera && s.total > 0 && s.hechas === s.total) {
        if (window.EsperaDespues && await EsperaDespues.alMarcar(a, h, g)) {   /* «¿Después se espera respuesta? Sí»: una sola espera para el grupo, no una por persona */
          if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: hecha para las ' + s.hechas + ' personas del grupo; queda esperando');
          cambio = true; continue;
        }
        var hoy = U.hoyIso();
        await Hitos.marcarConDatos(a.nombre, h.id, g.id, { fecha: hoy, grupo: true, personas: s.hechas,
          texto: 'Hecho para ' + s.hechas + (s.hechas === 1 ? ' persona' : ' personas') + ' · ' + fechaLarga(hoy) + ' · ' + quien() });
        if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: hecha para las ' + s.hechas + (s.hechas === 1 ? ' persona' : ' personas') + ' del grupo');
        if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);
        cambio = true;
      } else if (g.hecho && g.hechoCon && g.hechoCon.grupo && s.hechas < s.total) {
        await Hitos.deshacerGuion(a.nombre, h.id, g.id);
        if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: vuelve a sin hacer (' + s.hechas + ' de ' + s.total + ')');
        cambio = true;
      }
    }
    return cambio;
  }

  /* Al añadir una persona a un asunto de grupo que estaba en «Por liquidar», vuelve a «En Administración» (la tarea que contaba todas queda en «25 de 26»). */
  async function alAnadirPersona(a) {
    try {
      if (!esGrupo(a)) return;
      if (window.PorLiquidar && PorLiquidar.estaPorLiquidar(a)) {
        await PorLiquidar.quitar(a);
        if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Vuelve a En Administración: se ha añadido una persona al grupo');
        U.aviso('El asunto vuelve a «En Administración»: se ha añadido una persona.', 'bueno');
      }
      /* Las cuentas de las tareas se ponen al día en el momento, sin salir y volver a entrar en el asunto. */
      await refrescar(a);
      var hs = await Hitos.hitosDe(a.nombre), h = window.AsuntoSinHitos && AsuntoSinHitos.hitoDe(hs);
      if (h) await sincronizar(a, h);
      if (window.HitosPanel) HitosPanel.programarRepintado();
    } catch (e) { U.accesorio('No he podido poner al día las tareas del grupo', e); }
  }

  return { alAnadirPersona: alAnadirPersona, CUENTAN: CUENTAN, clave: clave, esGrupo: esGrupo, cuenta: cuenta, fichaDe: fichaDe, ultimasMarcas: ultimasMarcas, marcar: marcar, hechoSolo: hechoSolo,
           trabajosDe: trabajosDe, situacion: situacion, refrescar: refrescar, leido: leido, olvidar: olvidar, estadoDe: estadoDe, sincronizar: sincronizar,
           quien: quien, soloLectura: soloLectura, fechaLarga: fechaLarga };
})();
window.TareaGrupo = TareaGrupo;
