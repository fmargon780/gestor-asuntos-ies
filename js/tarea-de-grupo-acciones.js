/* ============================================================
   tarea-de-grupo-acciones.js — los botones de una tarea de grupo, que trabajan solo con las personas que faltan (fila 966,
   docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md). Lo llama `AyudasTareaAsunto.accion` cuando la tarea cuenta por persona (`TareaGrupo.cuenta`):
     - Generar: «Generar para todos» de la tarjeta (`GenerarParaRelacionados.generar`), solo con las que faltan;
     - Enviar: «Enviar…» de la tarjeta (`GrupoEnviarPantalla`), que ya deja fuera las enviadas y las que no le tocan;
     - Avisar: «Enviar un aviso…» de la tarjeta, con la plantilla de la tarea puesta (`GrupoAvisos.abrir`);
     - Entregar, Recoger y Cobrar: una ventana con la lista de las que faltan y una casilla por persona;
     - Registrar: lo que ya hace la tarjeta (columna «Registrado»); sin su casilla, «Falta: marcar que se registran por persona»;
     - Abrir otro asunto: la lista de quién ya lo tiene (se une) y quién no (se crea), y uno por persona, unido con «Viene de».
   ============================================================ */
var TareaGrupoAcciones = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t || '')); }
  function nombre(p) { return TareaGrupoPintar.nombreLimpio(p); }
  function conRegistro(a) { return !!TareaGrupo.fichaDe(a).registroPorPersona; }
  function faltan(s) { return s.personas.filter(function (p) { return p.estado === 'falta'; }); }
  function aviso(t, c) { U.aviso(t, c || 'ambar'); }

  /* Lo que falta para que la tarea funcione en un grupo ('' si nada): registrar pide la casilla de la tarjeta. */
  function faltaDe(a, g) {
    if (!TareaGrupo.cuenta(a, g)) return '';
    return g.ayuda.tipo === 'registrar' && !conRegistro(a) ? 'marcar que se registran por persona' : '';
  }

  /* El texto del botón: «Seguir creando» si se cortó a mitad. */
  function textoBoton(a, g, texto) {
    var s = TareaGrupo.cuenta(a, g) && TareaGrupo.situacion(a, g);
    return s && g.ayuda.tipo === 'abrirAsunto' && s.hechas > 0 && s.hechas < s.total ? 'Seguir creando' : texto;
  }

  /* ---------- ventana de apuntar: Entregar, Recoger y Cobrar ---------- */

  async function apuntar(a, h, g, s) {
    var pend = faltan(s), verbo = { entregar: 'Entregado', recoger: 'Recogido', cobrar: 'Cobrado' }[g.ayuda.tipo];
    if (!pend.length) { aviso('No falta nadie.', 'bueno'); return; }
    var lista = pend.map(function (p) { return '<label class="tg-op"><input type="checkbox" class="tg-marca" value="' + esc(p.clave) + '" checked> ' + esc(nombre(p)) + '</label>'; }).join('');
    var ok = await U.preguntar(verbo + ': ¿a quiénes?', '<p>Las que faltan (' + pend.length + '). Marca las que ya lo tienen.</p><div class="tg-ventana">' + lista + '</div>' +
      '<label>Nota (si quieres) <input type="text" class="campo" id="tg-nota" maxlength="120"></label>', verbo);
    if (!ok) return;
    var cuerpo = document.getElementById('cuadro-cuerpo'), marcadas = Array.prototype.map.call(cuerpo.querySelectorAll('.tg-marca:checked'), function (c) { return c.value; });
    var nota = (document.getElementById('tg-nota') || {}).value || '';
    if (!marcadas.length) return;
    await TareaGrupo.marcar(a, g, marcadas, 'hecho', nota.trim());
    if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: ' + verbo.toLowerCase() + ' a ' + marcadas.length + (marcadas.length === 1 ? ' persona' : ' personas'));
    await TareaGrupo.sincronizar(a, h);
  }

  /* ---------- Abrir otro asunto, uno por persona ---------- */

  function esperarNumero() {
    return new Promise(function (ok) {
      var t0 = Date.now();
      (function mirar() { if ((App.E.nuevo && App.E.nuevo.numero) || Date.now() - t0 > 6000) return ok(!!(App.E.nuevo && App.E.nuevo.numero)); setTimeout(mirar, 40); })();
    });
  }

  async function personaDe(p) {
    try {
      var fuente = await Datos.cargar(App.E.datos, p.categoria);
      return fuente.lista.filter(function (x) { return App.textoTercero(x) === p.nombre; })[0] || null;
    } catch (e) { return null; }
  }

  /* El asunto abierto de ese tipo que ya tiene la persona (para unirlo en vez de crearlo), o null. */
  function yaTiene(tipo, p) {
    return (App.E.listaAbiertos || []).filter(function (x) {
      var f = AbrirAsunto.fichaDe(x), t = f.tercero || (x.leido && x.leido.resto && Nombres.terceroDeResto(x.leido.resto)) || '';
      return !AsuntoDeGrupo.esGrupo(x) && AbrirAsunto.tipoDe(x) === tipo.tipo && norm(t) === norm(p.nombre);
    })[0] || null;
  }

  async function abrirAsuntos(a, h, g, s) {
    var ay = g.ayuda, tipo = AbrirAsunto.elTipo(ay.tipoNuevo), pend = faltan(s);
    if (!tipo) { aviso('No encuentro el tipo «' + ay.tipoNuevo + '».'); return; }
    if (!pend.length) { aviso('No falta nadie.', 'bueno'); return; }
    var unir = [], crear = [];
    pend.forEach(function (p) { var x = yaTiene(tipo, p); if (x) unir.push({ p: p, a: x }); else crear.push(p); });
    var ok = await U.preguntar('Abrir ' + tipo.tipo + ' para las que faltan',
      (unir.length ? '<p><b>Ya tienen un asunto abierto (se unen, sin crear nada) (' + unir.length + '):</b></p><ul class="tg-lista">' + unir.map(function (x) { return '<li>' + esc(nombre(x.p)) + '</li>'; }).join('') + '</ul>' : '') +
      (crear.length ? '<p><b>No lo tienen (se crea uno por persona) (' + crear.length + '):</b></p><ul class="tg-lista">' + crear.map(function (p) { return '<li>' + esc(nombre(p)) + '</li>'; }).join('') + '</ul>' : ''),
      crear.length ? 'Abrir ' + crear.length + (unir.length ? ' y unir ' + unir.length : '') : 'Unir ' + unir.length);
    if (!ok) return;
    var f = AbrirAsunto.fichaDe(a), barra = document.createElement('div');
    barra.className = 'tg-barra'; barra.setAttribute('role', 'status');
    document.body.appendChild(barra);
    var hechas = 0, total = unir.length + crear.length, fallo = '';
    function origenDe(p) { return { nombre: a.nombre, numero: AbrirAsunto.numeroDe(a), hito: h.id, tarea: g.id, campos: JSON.parse(JSON.stringify(f.campos || {})), tipo: AbrirAsunto.tipoDe(a), persona: p.clave }; }
    try {
      for (var i = 0; i < unir.length; i++) {
        barra.textContent = 'Uniendo ' + (hechas + 1) + ' de ' + total + '…';
        var x = unir[i];
        await AbrirAsunto.unir(origenDe(x.p), { nombre: x.a.nombre, numero: AbrirAsunto.numeroDe(x.a), tipo: AbrirAsunto.tipoDe(x.a) });
        hechas++;
      }
      for (var j = 0; j < crear.length; j++) {
        barra.textContent = 'Abriendo ' + (hechas + 1) + ' de ' + total + '…';
        var antes = Object.keys(App.E.registro.asuntos || {}).length, persona = await personaDe(crear[j]), op = { tipo: tipo.tipo, fecha: U.hoyIso(), origenSiguiente: origenDe(crear[j]) };
        if (persona && App.tipoEncajaConTercero(tipo, persona)) op.tercero = persona;
        App.nuevoAsuntoCon(op);
        if (!(await esperarNumero())) { fallo = 'no he podido pedir el número del asunto de ' + nombre(crear[j]); break; }
        try { await App.crearAsuntoDelFormulario(); } catch (err) { fallo = nombre(crear[j]) + ' (' + U.mensajeDeError(err) + ')'; break; }
        if (Object.keys(App.E.registro.asuntos || {}).length <= antes) { fallo = nombre(crear[j]); break; }
        hechas++;
      }
    } catch (e) { fallo = U.mensajeDeError(e); }
    document.body.removeChild(barra);
    if (window.Navegacion && Navegacion.abrirAbierto) Navegacion.abrirAbierto(a.nombre); else App.ir('abiertos');
    if (fallo) U.aviso('Se han abierto ' + hechas + ' de ' + total + '. No he podido seguir con ' + fallo + '. Faltan ' + (total - hechas) + ': pulsa «Seguir creando».', 'malo');
    else U.aviso(hechas === 1 ? 'Asunto abierto.' : 'Asuntos abiertos: ' + hechas + '.', 'bueno');
    await TareaGrupo.sincronizar(a, h);
  }

  /* ---------- el botón de la tarea ---------- */

  async function accion(a, h, g, boton, guardar, ayuda) {
    var s = TareaGrupo.situacion(a, g), tipo = g.ayuda.tipo;
    if (TareaGrupo.soloLectura()) return;
    if (!s) { aviso('Estoy leyendo el grupo: vuelve a pulsar en un momento.'); TareaGrupo.refrescar(a).then(function () { AsuntoSinHitos.repintar(); }); return; }
    var pend = faltan(s), claves = pend.map(function (p) { return p.clave; }), fuera = s.personas.filter(function (p) { return p.estado === 'noToca'; }).map(function (p) { return p.clave; });
    if (tipo === 'firma') { await TareaGrupoFirma.ponerAFirma(a, h, g, boton, guardar, s); return; }   /* fila 972: una sola vez para el grupo */
    if (!pend.length && tipo !== 'registrar') { aviso('No falta nadie.', 'bueno'); return; }
    if (tipo === 'generar') {
      var suyas = await ayuda.plantillasDe(a, g.ayuda), lista = suyas.filter(function (p) { return !Plantillas.esPdf(p); }), fija = lista.filter(function (p) { return p.nombre === g.ayuda.plantilla; })[0] || (lista.length === 1 ? lista[0] : null);
      if (!fija) { aviso(suyas.length && !lista.length ? PlantillaPdf.SOLO_PDF_EN_GRUPO : 'Elige la plantilla en «Generar para todos» de la tarjeta «Personas del grupo».'); return; }
      guardar(boton, 'generar los documentos', async function () { await GenerarParaRelacionados.generar(a, fija, h, { soloClaves: claves }); });
    } else if (tipo === 'enviar') {
      var est = TareaGrupo.estadoDe(a), tr = est ? TareaGrupo.trabajosDe(est, g) : [];
      if (!tr.length) { aviso('Primero hay que generar el documento para el grupo.'); return; }
      await GrupoEnviarPantalla.abrir(a, { trabajo: tr[tr.length - 1].clave, conRegistro: conRegistro(a), excluir: fuera });
      AsuntoSinHitos.repintar();
    } else if (tipo === 'avisar') {
      var pl = g.ayuda.plantillaCorreo && g.ayuda.plantillaCorreo !== AyudasTarea.CADA ? g.ayuda.plantillaCorreo : '';
      var via = (ayuda && ayuda.via) || (AyudasTarea.viaAvisoDe(g.ayuda) === 'seneca' ? 'seneca' : 'correo');   /* fila 971: «Avisar por Séneca» abre su ventana con las que faltan */
      if (via === 'seneca') { AvisarPorCorreo.abrir(a, h, g, 'seneca'); return; }
      await GrupoAvisos.abrir(a, '', conRegistro(a), { plantilla: pl, tarea: g.id, excluir: fuera });
      AsuntoSinHitos.repintar();
    } else if (tipo === 'registrar') {
      if (!conRegistro(a)) { aviso('Falta marcar que se registran por persona, en la tarjeta «Personas del grupo».'); return; }
      var tarjeta = document.querySelector('.pg-tabla-caja, [data-tarjeta="relacionados"]');
      if (tarjeta && tarjeta.scrollIntoView) tarjeta.scrollIntoView({ block: 'center' });
      aviso('Se registra desde la tarjeta «Personas del grupo»: columna «Registrado».', 'bueno');
    } else if (tipo === 'abrirAsunto') {
      guardar(boton, 'abrir los asuntos', function () { return abrirAsuntos(a, h, g, s); });
    } else {
      guardar(boton, 'apuntarlo', function () { return apuntar(a, h, g, s); });
    }
  }

  /* Fila 971: al desmarcar a mano una tarea de aviso que cuenta por persona, pregunta «¿Quitar también a las N personas avisadas?».
     «Sí» las devuelve a «Faltan»; «No» deja la tarea desmarcada sin tocar la cuenta (y no se vuelve a marcar sola: `sinMarcaSola`, js/tarea-de-grupo.js). */
  async function alDesmarcar(a, h, g) {
    if (!g.ayuda || g.ayuda.tipo !== 'avisar' || !TareaGrupo.cuenta(a, g)) return;
    var s = TareaGrupo.situacion(a, g);
    if (!s || !s.hechas) return;
    var avisadas = s.personas.filter(function (p) { return p.estado === 'hecho'; });
    var si = await U.preguntar('¿Quitar también a las ' + avisadas.length + ' personas avisadas?', '<p>La tarea se desmarca. Si las quitas, vuelven a «Faltan» y se podrá avisarlas otra vez; si no, la cuenta se queda como está.</p>', 'Sí', false, 'No');
    if (si) {
      await TareaGrupo.marcar(a, g, avisadas.map(function (p) { return p.clave; }), 'faltan', '');
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: ' + avisadas.length + ' personas vuelven a «Faltan»');
    }
  }

  return { alDesmarcar: alDesmarcar, accion: accion, faltaDe: faltaDe, textoBoton: textoBoton, _interno: { yaTiene: yaTiene } };
})();
window.TareaGrupoAcciones = TareaGrupoAcciones;
