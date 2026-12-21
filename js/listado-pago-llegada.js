/* ============================================================
   listado-pago-llegada.js — el listado para el pago de la AITE llega solo al centro
   (21-dic-2026, fila 1033, docs/1033-LISTADO-PARA-EL-PAGO-AITE.md).

   Una pasada, una sola vez por centro, al entrar (o al montar la copia de pruebas), con el patrón de js/baja-matricula.js (marca
   `listado-pago.json` en `_GESTOR`; nunca con solo consulta ni con un guardado en marcha). Si no están los dos tipos, no hace nada:
   1. El tipo «AITE - JUSTIFICACIÓN» pasa a llamarse «AITE - PAGO Y JUSTIFICACIÓN» (`App.aplicarNombreDeTipo`: sus carpetas y fichas
      abiertas lo siguen; el nombre de antes queda de alias y «AITE - PAGO Y JUSTIFICACIÓN» sale de los alias).
   2. Pide «Curso Abono AITE» al crearlo.
   3. Su guía: delante de las cuatro tareas que ya tiene, el rótulo «Pago» con «Preparar el listado para el pago» y «Enviar el listado
      a Secretaría» y el rótulo «Justificación» (las cuatro de antes, sin tocar). Hay guías viejas con los nombres antiguos: la buena es
      la del nombre de antes; las viejas van a la papelera y se borran sin pasar por `conservarLista`.
   4. En la ficha del tipo, `listadoPago` (qué datos usa el listado, por id) y, en los asuntos abiertos del tipo, las dos tareas nuevas.
   ============================================================ */
var ListadoPagoLlegada = (function () {

  var VERSION = 2;   /* 2: la tarea «Apuntar la transferencia» (fila 1034) */
  var MARCA = 'listado-pago.json';
  var NUEVO = 'AITE - PAGO Y JUSTIFICACIÓN';
  var ANTES = ['AITE - JUSTIFICACIÓN', 'AITE - JUSTIFICACION', 'AITE - PAGO Y JUSTIFICACION'];
  var BENEFICIARIO = ['AITE - PAGO AL BENEFICIARIO', 'AITE - PAGO AL BENEFICIARIO', 'PAGO AYUDA TRANSPORTE'];
  var GUIAS_VIEJAS = ['AITE - PAGO Y JUSTIFICACIÓN', 'AITE - PAGO BENEFICIARIOS', 'PAGO AYUDA TRANSPORTE'];
  var TAREAS = [
    { texto: 'Preparar el listado para el pago', ayuda: 'listadoPago' },
    { texto: 'Enviar el listado a Secretaría', ayuda: 'enviarListado' },
    { texto: 'Apuntar la transferencia', ayuda: 'apuntarTransferencia' }   /* fila 1034 */
  ];
  var AYUDAS_LISTADO = ['listadoPago', 'enviarListado', 'apuntarTransferencia'];
  var corriendo = false;

  function n(t) { return U.normalizar(String(t || '')).trim(); }
  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }
  function copia(x) { return JSON.parse(JSON.stringify(x)); }

  function buscarTipo(nombres) {
    var k = nombres.map(n);
    return (App.E.tipos || []).filter(function (t) {
      return [t.tipo, t.nombreCorto].concat(t.alias || []).map(n).some(function (x) { return k.indexOf(x) !== -1; });
    }).sort(function (a, b) { return (k.indexOf(n(b.tipo)) !== -1 ? 1 : 0) - (k.indexOf(n(a.tipo)) !== -1 ? 1 : 0); })[0] || null;
  }

  /* ---------- los datos ---------- */

  var CLASES = { curso: 'texto', cuenta: 'iban', importe: 'importe', km: 'numero', fecha: 'fecha' };

  /* El id del dato propio con ese nombre; si no existe, se crea con su clase (sin cambiar la clase de uno que ya está). */
  async function asegurarPropio(nombre, clase) {
    var campos = await Campos.leer(App.E.gestor);
    var p = (campos.propios || []).filter(function (x) { return n(x.nombre) === n(nombre); })[0];
    if (p) return p.id;
    p = { id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36), nombre: nombre, clase: clase, valores: [] };
    await Campos.guardarPropios(App.E.gestor, function (lista) { lista.push(p); return lista; });
    return p.id;
  }

  /* Pone el dato propio en el tipo si no estaba. `alCrear`: false = «sin pedirlo al crear». */
  async function ponerEnTipo(tipo, id, opciones) {
    var campos = await Campos.leer(App.E.gestor);
    var lista = ((campos.porTipo || {})[tipo.tipo] || []).slice();
    if (lista.some(function (x) { return x.origen === 'propio' && x.id === id; })) { App.E.campos = campos; return false; }
    var e = { origen: 'propio', id: id, obligatorio: !!(opciones && opciones.obligatorio), enNombre: false };
    if (opciones && opciones.sinPedir) e.sinPedirAlCrear = true;
    lista.push(e);
    App.E.campos = await Campos.guardarConfigDeTipo(App.E.gestor, tipo.tipo, lista);
    return true;
  }

  /* ---------- la guía ---------- */

  function nuevoId() { return (window.GuiasGuion && GuiasGuion.nuevoId) ? GuiasGuion.nuevoId() : U.nuevoId('g'); }

  function tareasDelListado(pasos) {
    var p = AsuntoSinHitosGuia.pasoLista(pasos);
    return p ? (p.guion || []).filter(function (g) { return g && g.ayuda && AYUDAS_LISTADO.indexOf(g.ayuda.tipo) !== -1; }) : [];
  }

  /* La guía del tipo con «Pago» (con sus dos tareas) delante y «Justificación» antes de las que ya había. Devuelve los pasos nuevos o null si ya está. */
  function pasosConListado(pasos) {
    var lista = copia(pasos || []), p = AsuntoSinHitosGuia.pasoLista(lista);
    if (!p) { p = { id: nuevoId(), titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [] }; lista.push(p); }
    var hay = tareasDelListado(lista);
    if (hay.length) {   /* fila 1034: un centro que ya tenía las dos primeras recibe la tercera, detrás de «Enviar el listado a Secretaría» */
      var faltan = TAREAS.filter(function (t) { return !hay.some(function (g) { return g.ayuda.tipo === t.ayuda; }); });
      if (!faltan.length) return null;
      faltan.forEach(function (t) {
        var guion = p.guion || [], k = -1;
        for (var i = 0; i < guion.length; i++) if (guion[i].ayuda && AYUDAS_LISTADO.indexOf(guion[i].ayuda.tipo) !== -1) k = i;
        guion.splice(k + 1, 0, { id: nuevoId(), texto: t.texto, ayuda: { tipo: t.ayuda } });
        p.guion = guion;
      });
      return lista;
    }
    var antes = (p.guion || []).filter(function (g) { return g && !g.pregunta; });
    var nuevas = [{ id: nuevoId(), texto: 'Pago', rotulo: true }].concat(TAREAS.map(function (t) { return { id: nuevoId(), texto: t.texto, ayuda: { tipo: t.ayuda } }; }));
    var hayJustificacion = antes.some(function (g) { return g.rotulo && n(g.texto) === n('Justificación'); });
    if (!hayJustificacion) nuevas.push({ id: nuevoId(), texto: 'Justificación', rotulo: true });
    p.guion = nuevas.concat(antes);
    return lista;
  }

  /* Las guías con los nombres viejos van a la papelera y se borran (la buena ya se guardó aparte). */
  async function quitarGuiasViejas(buenoNombre) {
    var todas = GuiasDelCentro.todas();
    for (var i = 0; i < GUIAS_VIEJAS.length; i++) {
      var k = GUIAS_VIEJAS[i];
      if (n(k) === n(buenoNombre) || !(todas[k] && todas[k].length)) continue;
      if (window.Papelera) await Papelera.mandarDato('guia', k, null, { tipo: k, pasos: todas[k] });
      await GuiasDelCentro._guardarTipo(k, []);
    }
  }

  /* Los asuntos abiertos del tipo reciben las dos tareas, delante, con su rótulo «Justificación» sobre las de antes. */
  async function darTareasEnAbiertos(tipoNombre, pasosNuevos) {
    var todas = AsuntoSinHitosGuia.tareasDe(pasosNuevos);
    var nuevas = todas.filter(function (g) { return g.ayuda && AYUDAS_LISTADO.indexOf(g.ayuda.tipo) !== -1; });
    var claves = (App.E.listaAbiertos || []).filter(function (a) { return a.leido && a.leido.tipo === tipoNombre; }).map(function (a) { return a.nombre; });
    if (!claves.length || !nuevas.length) return 0;
    var tocados = 0;
    await Hitos.cambiar(function (d) {
      claves.forEach(function (clave) {
        var e = d.porAsunto[clave], h = e && AsuntoSinHitos.hitoDe(e.hitos);
        if (!h) return;
        /* Fila 1034: si el asunto ya tenía alguna de las tareas del listado, solo falta la nueva: se pone al día con la guía (en su sitio, sin tocar lo hecho). */
        if (nuevas.some(function (g) { return (h.tareasConocidas || []).indexOf(g.id) !== -1; })) {
          var abierto = (App.E.listaAbiertos || []).filter(function (x) { return x.nombre === clave; })[0];
          AsuntoGuiaEncendida.ponerAlDia(h, todas, abierto, true);
          tocados++;
          return;
        }
        var previas = (h.guionPropio || []).length;
        var dadas = AsuntoSinHitosGuia.darTareas(h, nuevas);
        if (!dadas) return;
        var puestas = h.guionPropio.splice(previas);
        h.guionPropio.forEach(function (x) { if (!x.grupo) x.grupo = 'Justificación'; });
        h.guionPropio = puestas.concat(h.guionPropio);
        tocados++;
      });
      return d;
    });
    return tocados;
  }

  /* ---------- la pasada ---------- */

  async function leerMarca() {
    try { var m = await Carpetas.leerJson(gestor(), MARCA); return (m && m.version >= VERSION) ? m : null; }
    catch (e) { return null; }
  }

  /* El id de la frase «Pasar la documentación recibida a Secretaría…» de la guía de los beneficiarios, o ''. */
  function fraseDePasar(tipoNombre) {
    var p = AsuntoSinHitosGuia.pasoLista(GuiasDelCentro.pasosDe(tipoNombre));
    var g = p && (p.guion || []).filter(function (x) { return x && !x.rotulo && /pasar la documentacion recibida a secretaria/.test(n(x.texto)); })[0];
    return g ? g.id : '';
  }

  /* La pasada entera. `forzar`: aunque la marca esté puesta. Devuelve el resumen, o null si no ha corrido. */
  async function pasada(opciones) {
    var forzar = !!(opciones && opciones.forzar);
    if (corriendo) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return null;
    if (!gestor() || !App.E || !App.E.tipos) return null;
    corriendo = true;
    try {
      if (!forzar && await leerMarca()) return null;
      var colectivo = buscarTipo(ANTES), beneficiario = buscarTipo(BENEFICIARIO);
      if (!colectivo || !beneficiario || colectivo === beneficiario) return { nada: true };
      var r = { renombrado: false, tareas: 0, abiertos: 0 };
      try { await GuiasDelCentro.recargar(); } catch (e0) { /* se sigue con la que hay */ }

      /* 1. El nombre. La guía buena se guarda aparte antes: `TiposNombre.mover` se quedaría con la vieja y mandaría la buena a la papelera. */
      var nombreAntes = colectivo.tipo, buena = copia(GuiasDelCentro.todas()[nombreAntes] || []);
      if (n(colectivo.tipo) !== n(NUEVO)) {
        var ocupado = (App.E.tipos || []).filter(function (t) { return t !== colectivo && n(t.tipo) === n(NUEVO); })[0];
        if (ocupado) throw new Error('Ya hay otro tipo llamado «' + NUEVO + '».');
        await quitarGuiasViejas(nombreAntes);
        await App.aplicarNombreDeTipo(colectivo, NUEVO, '', []);
        colectivo.alias = (colectivo.alias || []).filter(function (a) { return n(a) !== n(NUEVO); });
        await App.guardarTipos();
        await GuiasDelCentro._guardarTipo(nombreAntes, []);   /* la vieja se borra sin pasar por `conservarLista` */
        if (buena.length && !(GuiasDelCentro.todas()[NUEVO] || []).length) await GuiasDelCentro.guardarPasos(NUEVO, buena, { sinLlevar: true });
        r.renombrado = true;
      } else { await quitarGuiasViejas(colectivo.tipo); }

      /* 2. Los datos: cada uno por su id, y «Curso Abono AITE» se pide al crear el colectivo. */
      var ids = {};
      for (var i = 0; i < ListadoPagoDatos.CLAVES.length; i++) {
        var k = ListadoPagoDatos.CLAVES[i];
        ids[k] = await asegurarPropio(ListadoPagoDatos.NOMBRES[k], CLASES[k]);
      }
      await ponerEnTipo(colectivo, ids.curso, { obligatorio: true });
      for (var j = 0; j < ListadoPagoDatos.CLAVES.length; j++) await ponerEnTipo(beneficiario, ids[ListadoPagoDatos.CLAVES[j]], { sinPedir: true });

      /* 3. La guía y las tareas de los asuntos abiertos. */
      var nuevos = pasosConListado(GuiasDelCentro.pasosDe(colectivo.tipo));
      if (nuevos) {
        nuevos = Guias.normalizar(nuevos);
        await GuiasDelCentro.guardarPasos(colectivo.tipo, nuevos, { sinLlevar: true });
        r.tareas = TAREAS.length;
        r.abiertos = await darTareasEnAbiertos(colectivo.tipo, GuiasDelCentro.pasosDe(colectivo.tipo));
      }

      /* 4. Qué usa el listado, por id, en la ficha del tipo. */
      colectivo.listadoPago = { tipoBeneficiario: beneficiario.tipo, curso: ids.curso, cuenta: ids.cuenta, importe: ids.importe, km: ids.km, fecha: ids.fecha, tareaPasar: fraseDePasar(beneficiario.tipo) };
      await App.guardarTipos();
      await Copias.guardar(gestor(), MARCA, { version: VERSION, aplicado: new Date().toISOString() });
      if (window.Gestor && Gestor.recargar) { try { await Gestor.recargar(); } catch (e1) { /* se verá al volver a entrar */ } }
      return r;
    } finally {
      corriendo = false;
    }
  }

  /* Al entrar: en segundo plano, nunca con un guardado en marcha; si falla, solo ámbar. */
  var yaMirado = false;
  function alEntrar() {
    if (yaMirado || !window.App || !App.E || !App.E.gestor || !window.Gestor || !Gestor.carpetaGestor()) return;
    yaMirado = true;
    var intentos = 0;
    (function turno() {
      setTimeout(async function () {
        if (window.ColaGuardado && ColaGuardado.hayGuardado() && ++intentos < 10) return turno();
        if (window.Demo && Demo.montando) return;
        /* La copia de pruebas y los navegadores automáticos solo la llevan con ?pago=1 o ?pago=2 (su demostración hace su propia pasada al acabar de montar). */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]pago=[12]/.test(location.search)) return;
        try {
          var r = await pasada();
          if (r && !r.nada && r.renombrado) U.aviso('El tipo «' + NUEVO + '» ya tiene su listado para el pago.', 'bueno');
          else if (r && !r.nada && r.tareas) U.aviso('El tipo «' + NUEVO + '» ya tiene la tarea «Apuntar la transferencia».', 'bueno');   /* fila 1034 */
        } catch (e) { U.accesorio('No he podido poner al día el tipo «' + NUEVO + '»', e); }
      }, 6000);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return { VERSION: VERSION, MARCA: MARCA, NUEVO: NUEVO, pasada: pasada, buscarTipo: buscarTipo, pasosConListado: pasosConListado, fraseDePasar: fraseDePasar,
    _alEntrar: function () { yaMirado = false; alEntrar(); } };
})();
window.ListadoPagoLlegada = ListadoPagoLlegada;
