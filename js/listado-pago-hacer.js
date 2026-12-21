/* ============================================================
   listado-pago-hacer.js — hacer, enviar y anular el listado para el pago de la AITE
   (fila 1033, docs/1033-LISTADO-PARA-EL-PAGO-AITE.md).

   hacer: justo antes, vuelve a leer las fichas del DISCO (otro ordenador pudo hacer un listado o cambiar una cuenta); si alguien
   marcado ya está en otro listado o ha cambiado su cuenta o su importe, no se hace y se dice. Después, en este orden: el PDF, el
   documento apuntado, la ficha del colectivo (`listadosPago`) y, al final, la marca de cada alumno («Pasar la documentación recibida
   a Secretaría…»: accesorio; si falla una, ámbar con el nombre y se reintenta al abrir la tabla).
   enviar: abre el cuadro de Correo con el PDF y a Secretaría; `alEnviar` apunta `enviadoEl` cuando el correo sale de verdad.
   anular: pregunta, el PDF va a la papelera (como «ANULADO …») y se quita de la ficha; sus alumnos vuelven a la tabla.
   Cada tarea del colectivo («Preparar el listado», «Enviar el listado a Secretaría») se pone al día con `sincronizarTareas`.
   ============================================================ */
var ListadoPagoHacer = (function () {

  function D() { return window.ListadoPagoDatos; }
  function quien() { return (window.App && App.E && App.E.usuario) || ''; }
  function nuevoId() { return 'l' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  function abiertoDe(clave) {
    return ((App.E.listaAbiertos || []).filter(function (x) { return x.nombre === clave; })[0]) || { nombre: clave, ficha: D().fichaDe(clave), leido: { tipo: D().fichaDe(clave).tipo } };
  }
  function repintar() { if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); if (window.FichaDocumentos && window.ListadoPagoPdf) { /* la lista de documentos se repinta al volver */ } }

  /* ---------- lo que se ve en el asunto del alumno ---------- */

  async function tareaDe(claveAlumno, idFrase) {
    if (!window.Hitos || !window.AsuntoSinHitos || !idFrase) return null;
    var hitos = await Hitos.hitosDe(claveAlumno), h = AsuntoSinHitos.hitoDe(hitos);
    if (!h) return null;
    var a = abiertoDe(claveAlumno);
    var g = Hitos.guionDe(a, h).filter(function (x) { return !x.pregunta && x.origenGuia === idFrase; })[0];
    return g ? { a: a, h: h, g: g } : null;
  }

  /* Marca «Pasar la documentación…» del alumno con «en el listado del <fecha>». '' si todo bien (o si no hay nada que tocar), si no, el motivo. */
  async function marcarAlumno(claveAlumno, cfg, lista) {
    try {
      var t = await tareaDe(claveAlumno, cfg.tareaPasar);
      if (!t || t.g.hecho || t.g.noaplica) return '';   /* no está, o ya estaba hecha: ni se toca ni se avisa */
      await Hitos.marcarConDatos(claveAlumno, t.h.id, t.g.id, { fecha: lista.fecha, listadoPago: lista.id, texto: 'en el listado del ' + D().fechaCorta(lista.fecha) });
      if (window.PorLiquidar) { try { await PorLiquidar.alMarcarTarea(t.a, t.h, t.g, true); } catch (e) { /* accesorio */ } }
      return '';
    } catch (e) { return U.mensajeDeError(e); }
  }

  /* Quita la marca que puso ESTE listado (y solo esa). */
  async function desmarcarAlumno(claveAlumno, cfg, lista) {
    try {
      var t = await tareaDe(claveAlumno, cfg.tareaPasar);
      if (!t || !t.g.hecho || !t.g.hechoCon || t.g.hechoCon.listadoPago !== lista.id) return '';
      await Hitos.deshacerGuion(claveAlumno, t.h.id, t.g.id);
      return '';
    } catch (e) { return U.mensajeDeError(e); }
  }

  /* ---------- las tareas del asunto colectivo ---------- */

  async function sincronizarTareas(clave) {
    try {
      var c = D().contarDe(clave), fc = D().fichaDe(clave);
      if (!c || !window.Hitos || !window.AsuntoSinHitos) return;
      var hitos = await Hitos.hitosDe(clave), h = AsuntoSinHitos.hitoDe(hitos);
      if (!h) return;
      var a = abiertoDe(clave), tareas = Hitos.guionDe(a, h).filter(function (x) { return !x.pregunta && x.ayuda; });
      for (var i = 0; i < tareas.length; i++) {
        var g = tareas[i], tipo = g.ayuda.tipo, quiere = null, texto = '';
        if (tipo === 'listadoPago') {
          quiere = c.hay && c.n === c.m; texto = D().plural(c.n, 'alumno', 'alumnos') + ' en un listado';
          if (c.hay) texto = c.n + ' de ' + c.m + ' alumnos en un listado';
        } else if (tipo === 'apuntarTransferencia') {   /* fila 1034 */
          quiere = c.hay && c.pagados === c.m; texto = c.pagados + ' de ' + c.m + ' alumnos pagados';
        } else if (tipo === 'enviarListado') {
          quiere = c.listados > 0 && !c.sinEnviar.length;
          texto = quiere && c.ultimoEnviado ? 'Enviado el ' + D().fechaCorta(c.ultimoEnviado.enviadoEl) : '';
        }
        if (quiere === null || g.noaplica) continue;
        if (quiere && !g.hecho) await Hitos.marcarConDatos(clave, h.id, g.id, { fecha: U.hoyIso(), listadoPago: 'tarea', texto: texto });
        else if (!quiere && g.hecho) await Hitos.deshacerGuion(clave, h.id, g.id);
      }
      void fc;
    } catch (e) { U.accesorio('El listado está al día, pero no he podido poner al día las tareas del asunto', e); }
  }

  /* ---------- hacer ---------- */

  /* ¿Se puede hacer con lo que hay en el disco? → { res, motivos: [texto] }. `vistos`: { clave: { cuenta, importe } } lo que enseñaba la tabla. */
  async function repasar(clave, marcadas, vistos) {
    var disco = await App.leerRegistroDelDisco();
    var res = await D().leer(clave, { registro: disco });
    var motivos = [];
    if (!res) return { res: null, motivos: ['Este asunto ya no lleva listado de pago.'] };
    var nombres = {};
    marcadas.forEach(function (k) {
      var r = res.todos.filter(function (x) { return x.clave === k; })[0];
      if (!r) { motivos.push('Un asunto marcado ya no está en este curso.'); return; }
      if (r.enListado) { motivos.push(r.nombre + ' ya está en el listado del ' + D().fechaCorta(r.enListado.fecha) + '.'); return; }
      if (!r.marcable) { motivos.push(r.nombre + ' ya no se puede incluir en un listado.'); return; }
      var v = vistos && vistos[k];
      if (v && (String(v.cuenta || '') !== r.cuenta || (v.importe == null ? null : Number(v.importe)) !== r.importe)) motivos.push('La cuenta o el importe de ' + r.nombre + ' han cambiado.');
      if (r.idEscolar) { if (nombres[r.idEscolar]) motivos.push(r.nombre + ' tiene dos asuntos marcados: elige solo uno.'); nombres[r.idEscolar] = true; }
    });
    return { res: res, motivos: motivos };
  }

  /* El listado con los alumnos de `marcadas` (claves de sus asuntos). → { ok, motivos } o { ok: true, lista, fallos } */
  async function hacer(clave, marcadas, vistos) {
    var a = window.ListadoPagoPdf && ListadoPagoPdf.asuntoDe(clave);
    if (!a) return { ok: false, motivos: ['No encuentro la carpeta de este asunto entre los abiertos.'] };
    var rev = await repasar(clave, marcadas, vistos);
    if (rev.motivos.length) return { ok: false, motivos: rev.motivos };
    var res = rev.res, filas = res.filas.filter(function (r) { return marcadas.indexOf(r.clave) !== -1; });
    if (!filas.length) return { ok: false, motivos: ['No hay nadie marcado.'] };
    var fecha = U.hoyIso(), valores = {};
    try { valores = await Plantillas.valoresDeAsunto(a, { fecha: fecha, conLoQueFalta: false }); } catch (e1) { valores = {}; }
    var bytes = await ListadoPagoPdf.pdfDe({ centro: valores.centro || '', curso: res.curso, fecha: fecha, numero: res.numero, filas: filas });
    var doc = await ListadoPagoPdf.guardar(a, bytes, fecha);
    var lista = { id: nuevoId(), fecha: fecha, numeroDoc: doc.numeroDoc, doc: doc.nombre, enviadoEl: '', por: quien(), filas: filas.map(function (r) {
      return { clave: r.clave, asunto: r.numero, nombre: r.nombre, idEscolar: r.idEscolar, dni: r.dni, unidad: r.unidad, cuenta: r.cuenta, km: r.km, importe: r.importe, pagadoEl: '', noPagado: false, marcado: false };
    }) };
    try {
      await App.guardarRegistroFresco(async function (registro) {
        await App.comprobarNoCerrado(clave);
        var f = registro.asuntos[clave] || (registro.asuntos[clave] = {});
        f.listadosPago = (Array.isArray(f.listadosPago) ? f.listadosPago : []).concat([lista]);
      });
    } catch (e2) {
      try { await a.handle.removeEntry(doc.nombre); } catch (e3) { /* si no se puede quitar, el PDF se queda suelto */ }
      throw e2;
    }
    var fallos = await marcarAlumnos(clave, res.cfg, lista);
    if (window.RegistroAsunto) { try { await RegistroAsunto.auto(a, 'Listado de pago hecho: ' + D().plural(filas.length, 'persona', 'personas') + ' (sin cifras)'); } catch (e4) { /* accesorio */ } }
    await sincronizarTareas(clave);
    repintar();
    return { ok: true, lista: lista, doc: doc.nombre, fallos: fallos };
  }

  /* Marca a cada alumno de un listado; apunta en el listado quién quedó marcado. Devuelve los nombres que fallaron. */
  async function marcarAlumnos(clave, cfg, lista) {
    var fallos = [], hechos = [];
    for (var i = 0; i < lista.filas.length; i++) {
      var f = lista.filas[i];
      if (f.marcado || f.noPagado) continue;   /* fila 1034: quien volvió a la tabla no se marca */
      var m = await marcarAlumno(f.clave, cfg, lista);
      if (m) fallos.push(f.nombre); else hechos.push(f.clave);
    }
    if (hechos.length) {
      try {
        await App.guardarRegistroFresco(async function (registro) {
          var l = ((registro.asuntos[clave] || {}).listadosPago || []).filter(function (x) { return x.id === lista.id; })[0];
          if (l) (l.filas || []).forEach(function (f) { if (hechos.indexOf(f.clave) !== -1) f.marcado = true; });
        });
      } catch (e) { /* accesorio: al abrir la tabla se vuelve a mirar */ }
    }
    return fallos;
  }

  /* Al abrir la tabla: los alumnos de un listado que no quedaron marcados, otra vez. */
  async function reintentarMarcas(res) {
    if (!res || !res.cfg) return [];
    var fallos = [];
    for (var i = 0; i < res.listas.length; i++) {
      var l = res.listas[i];
      if ((l.filas || []).some(function (f) { return !f.marcado && !f.pagadoEl && !f.noPagado; })) fallos = fallos.concat(await marcarAlumnos(res.clave, res.cfg, l));
    }
    return fallos;
  }

  /* ---------- enviar ---------- */

  async function correoDeSecretaria() {
    try {
      if (!window.Cargos || !App.E.datos) return '';
      var s = await Cargos.vigente('secretaria');
      if (!s || !s.persona) return '';
      var lista = (await Datos.cargar(App.E.datos, 'PERSONAL')).lista || [];
      var p = lista.filter(function (x) { return D().n(x.nombre) === D().n(s.persona); })[0];
      if (!p) return '';
      var c = p.campos || {};
      var k = Object.keys(c).filter(function (x) { return /correo/i.test(x) && /@/.test(c[x]); })[0];
      return (k && c[k]) || (/@/.test(p.correo || '') ? p.correo : '') || '';
    } catch (e) { return ''; }
  }

  /* Abre el correo con el listado sin enviar. */
  async function enviar(a) {
    if (window.SoloConsulta && SoloConsulta.activo()) return;
    var res = await D().leer(a.nombre, { sinPersonas: true });
    if (!res) return;
    var sin = res.listas.filter(function (l) { return !l.enviadoEl; });
    if (!sin.length) { U.aviso('No hay ningún listado sin enviar.', 'ambar'); return; }
    var rep = D().repetidos(res.listas);
    if (rep.length) { await U.preguntar('Alguien está en dos listados', '<p class="aviso aviso-rojo">' + U.escapar(rep.map(function (r) { return r.nombre; }).join(', ')) + ' está en dos listados a la vez. Anula uno de ellos antes de enviar.</p>', 'Entendido', true); return; }
    var l = sin[sin.length - 1], total = D().totalDe(l.filas), k = l.filas.length;
    var texto = 'Adjunto el listado para hacer las transferencias de la ayuda de transporte (AITE) del curso ' + res.curso + ': ' + D().plural(k, 'persona', 'personas') + ', ' + D().eur(total) + ' en total.';
    await CorreoNucleo.abrirCuadro(a, false, {
      adjuntosMarcados: [l.doc], correoPreferente: await correoDeSecretaria(),
      asuntoListo: 'Listado para el pago de la ayuda de transporte (AITE) ' + res.curso, medioListo: texto, saludo: 'Buenas:',
      avisoListadoPago: { lista: l.id }
    });
  }

  /* Lo llama js/correo-cuadro.js cuando el correo sale de verdad. */
  async function alEnviar(a, aviso) {
    if (!aviso || !aviso.lista) return;
    var hoy = U.hoyIso();
    await App.guardarRegistroFresco(async function (registro) {
      var l = ((registro.asuntos[a.nombre] || {}).listadosPago || []).filter(function (x) { return x.id === aviso.lista; })[0];
      if (l && !l.enviadoEl) l.enviadoEl = hoy;
    });
    if (window.RegistroAsunto) { try { await RegistroAsunto.auto(a, 'Listado de pago enviado a Secretaría'); } catch (e) { /* accesorio */ } }
    await sincronizarTareas(a.nombre);
    repintar();
  }

  /* ---------- anular ---------- */

  function listaDelDocumento(a, nombreFichero) {
    var f = D().fichaDe(a.nombre);
    return (Array.isArray(f.listadosPago) ? f.listadosPago : []).filter(function (l) { return l.doc === nombreFichero; })[0] || null;
  }

  /* ¿Es el PDF de un listado de pago? (para no dejar borrarlo por otro camino) */
  function esListado(a, nombreFichero) { return !!(a && nombreFichero && listaDelDocumento(a, nombreFichero)); }

  /* Anula un listado: pregunta antes. Devuelve true si se anuló. */
  async function anular(a, listaId) {
    if (window.SoloConsulta && SoloConsulta.activo()) return false;
    var f = D().fichaDe(a.nombre), cfg = D().configDe(f.tipo);
    var lista = (f.listadosPago || []).filter(function (l) { return l.id === listaId; })[0];
    if (!lista || !cfg) return false;
    var res = await D().leer(a.nombre, { sinPersonas: true });
    var conPago = (lista.filas || []).filter(function (x) {
      var r = res && res.todos.filter(function (y) { return y.clave === x.clave; })[0];
      return !x.noPagado && (x.pagadoEl || (r && r.pagadoEl));   /* fila 1034: quien volvió a la tabla no impide anular */
    });
    if (conPago.length) {
      await U.preguntar('No se puede anular este listado', '<p>' + U.escapar(conPago.map(function (x) { return x.nombre; }).join(', ')) + ' ya tiene el pago apuntado. Primero hay que quitar esa fecha.</p>', 'Entendido', true);
      return false;
    }
    var cuerpo = '<p>Se anula el listado del ' + D().fechaCorta(lista.fecha) + ' (' + D().plural(lista.filas.length, 'persona', 'personas') + '). El PDF va a la papelera y esas personas vuelven a la tabla para otro listado.</p>' +
      (lista.enviadoEl ? '<p class="aviso aviso-rojo"><strong>Ya se envió a Secretaría: avísales de que no lo paguen.</strong></p>' : '');
    var ok = await U.preguntar('Anular el listado del ' + D().fechaCorta(lista.fecha), cuerpo, 'Anular el listado');
    if (!ok) return false;
    try {
      var anulado = 'ANULADO ' + lista.doc;
      try { await Carpetas.renombrarFichero(a.handle, lista.doc, anulado); } catch (e0) { anulado = lista.doc; }
      await Papelera.mandarDocumentoDeAsunto(a, anulado, { anulacion: true });
      await App.guardarRegistroFresco(async function (registro) {
        var fi = registro.asuntos[a.nombre] || {};
        fi.listadosPago = (fi.listadosPago || []).filter(function (l) { return l.id !== lista.id; });
        if (fi.documentos && lista.numeroDoc) delete fi.documentos[lista.numeroDoc];
      });
      var fallos = [];
      for (var i = 0; i < lista.filas.length; i++) {
        if (lista.filas[i].noPagado) continue;   /* fila 1034: a quien ya volvió a la tabla no se le toca */
        var m = await desmarcarAlumno(lista.filas[i].clave, cfg, lista); if (m) fallos.push(lista.filas[i].nombre);
      }
      if (window.RegistroAsunto) { try { await RegistroAsunto.auto(a, 'Listado de pago anulado (sin cifras)'); } catch (e1) { /* accesorio */ } }
      await sincronizarTareas(a.nombre);
      if (window.FichaDocumentos) { try { FichaDocumentos.pintar(a); } catch (e2) { /* solo pintar */ } }
      repintar();
      if (fallos.length) U.aviso('Listado anulado, pero no he podido quitar la marca a ' + fallos.join(', ') + '.', 'ambar');
      else U.aviso('Listado anulado.', 'bueno');
      return true;
    } catch (e) { U.fallo('No he podido anular el listado', e); return false; }
  }

  return { repasar: repasar, hacer: hacer, enviar: enviar, alEnviar: alEnviar, anular: anular, esListado: esListado, listaDelDocumento: listaDelDocumento,
    sincronizarTareas: sincronizarTareas, desmarcarAlumno: desmarcarAlumno, abiertoDe: abiertoDe, repintar: repintar, reintentarMarcas: reintentarMarcas, correoDeSecretaria: correoDeSecretaria, marcarAlumno: marcarAlumno };
})();
window.ListadoPagoHacer = ListadoPagoHacer;
