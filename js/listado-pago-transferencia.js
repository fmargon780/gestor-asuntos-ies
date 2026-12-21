/* ============================================================
   listado-pago-transferencia.js — apuntar la transferencia de la AITE una sola vez para todos
   (fila 1034, docs/1034-APUNTAR-LA-TRANSFERENCIA-AITE.md; pantalla de prueba docs/pantallas/1029.html).

   Lo que pasa con cada alumno de un listado, apuntado en la fila de ese listado (js/listado-pago-datos.js):
     «Pagado»            `pagadoEl` = la fecha, y esa fecha se escribe en «AITE - Fecha Transferencia» del asunto del alumno (la que usa el recibí);
     «Todavía no»        no se toca: sigue en ese listado, a la espera (nadie lo mete en otro);
     «No se pudo pagar»  `noPagado: 'no-se-pudo'`: vuelve a la tabla para otro listado, y su tarea «Pasar la documentación…» queda sin hacer;
     pago devuelto       (después de apuntado) `noPagado: 'devuelto'`, `pagadoAntes` = la fecha: se borra la fecha de su asunto y vuelve a la tabla.
   Orden: primero la ficha del asunto colectivo (releyendo el disco: dos personas a la vez) y después, alumno a alumno, su asunto
   (accesorio: si falla uno, ámbar con su nombre y se reintenta al abrir la ventana; `escrito` y `desmarcado` apuntan lo ya hecho en la fila).
   Un asunto de alumno cerrado no se toca: se dice. La ventana está en js/listado-pago-transferencia-ventana.js.
   ============================================================ */
var ListadoPagoTransferencia = (function () {

  function D() { return window.ListadoPagoDatos; }
  function H() { return window.ListadoPagoHacer; }
  function nombreDe(id) { var p = window.Campos ? Campos.propioDe(id, App.E.campos) : null; return p ? p.nombre : ''; }
  /* Un asunto reservado no se nombra en los avisos. */
  function quien(r, fila) { return r && r.reservado ? 'un asunto reservado' : ((fila && fila.nombre) || (r && r.nombre) || 'alguien'); }

  /* Escribe (o quita, con `iso` = '') la fecha de la transferencia en el asunto del alumno. → { ok } | { cerrado } | { error }. */
  async function escribirFecha(clave, cfg, iso, cerrado) {
    if (cerrado) return { cerrado: true };
    try {
      var campo = nombreDe(cfg.fecha);
      if (!campo) return { error: 'no encuentro el dato de la fecha de la transferencia' };
      var a = ((App.E.listaAbiertos || []).filter(function (x) { return x.nombre === clave; })[0]);
      if (!a) return { error: 'no encuentro su asunto entre los abiertos' };
      var g = await DatosDelAsunto.guardar(a, campo, iso);
      return g.ok ? { ok: true } : { error: g.aviso || 'no se ha podido escribir la fecha' };
    } catch (e) { return { error: U.mensajeDeError(e) }; }
  }

  /* Apunta en las filas lo ya hecho en el asunto de cada alumno (accesorio: si falla, al abrir la ventana se vuelve a mirar). */
  async function apuntarHechos(clave, listaId, escritos, desmarcados) {
    if (!escritos.length && !desmarcados.length) return;
    try {
      await App.guardarRegistroFresco(async function (registro) {
        var l = ((registro.asuntos[clave] || {}).listadosPago || []).filter(function (x) { return x.id === listaId; })[0];
        if (!l) return;
        (l.filas || []).forEach(function (f) { if (escritos.indexOf(f.clave) !== -1) f.escrito = true; if (desmarcados.indexOf(f.clave) !== -1) f.desmarcado = true; });
      });
    } catch (e) { /* accesorio */ }
  }

  function lectura(clave) { return App.leerRegistroDelDisco().then(function (disco) { return D().leer(clave, { registro: disco, sinPersonas: true }); }); }
  function porClaveDe(res) { var m = {}; res.todos.forEach(function (r) { m[r.clave] = r; }); return m; }

  async function alFinal(a, clave, texto) {
    if (window.RegistroAsunto) { try { await RegistroAsunto.auto(a, texto); } catch (e) { /* accesorio */ } }
    await H().sincronizarTareas(clave);
    H().repintar();
  }

  /* ---------- apuntar ---------- */

  /* `decisiones`: { claveDelAlumno: 'si' | 'aun' | 'no' }. `fecha`: la de la transferencia (AAAA-MM-DD, nunca futura si hay algún «si»).
     → { ok: false, motivos } si no se hace nada, o { ok: true, apuntados, vueltos, fallos: [nombre], cerrados: [nombre] }. */
  async function apuntar(a, listaId, fecha, decisiones) {
    var clave = a.nombre, hoy = U.hoyIso();
    var quienes = Object.keys(decisiones || {}).filter(function (k) { return decisiones[k] === 'si' || decisiones[k] === 'no'; });
    var iso = window.CamposClases ? CamposClases.fechaDe(fecha) : String(fecha || '');
    var hay = quienes.some(function (k) { return decisiones[k] === 'si'; });
    if (hay && (!iso || iso > hoy)) return { ok: false, motivos: ['La fecha de la transferencia no puede ser de un día que aún no ha llegado.'] };
    var res = await lectura(clave);
    if (!res) return { ok: false, motivos: ['Este asunto ya no lleva listado de pago.'] };
    var lista = res.listas.filter(function (l) { return l.id === listaId; })[0];
    if (!lista) return { ok: false, motivos: ['Ese listado ya no existe: puede que se haya anulado. La ventana está al día.'] };
    var motivos = [];
    quienes.forEach(function (k) {
      var f = (lista.filas || []).filter(function (x) { return x.clave === k; })[0];
      if (!f || f.noPagado || f.pagadoEl) motivos.push((f ? f.nombre : 'Alguien') + ' ya tiene apuntado qué ha pasado con su pago.');
    });
    if (motivos.length) return { ok: false, motivos: motivos.concat(['La ventana está al día.']) };
    if (!quienes.length) return { ok: false, motivos: ['No hay nada que apuntar.'] };

    await App.guardarRegistroFresco(async function (registro) {
      await App.comprobarNoCerrado(clave);
      var l = ((registro.asuntos[clave] || {}).listadosPago || []).filter(function (x) { return x.id === listaId; })[0];
      if (!l) throw new Error('Ese listado ya no existe.');
      (l.filas || []).forEach(function (f) {
        if (f.noPagado || f.pagadoEl) return;
        if (decisiones[f.clave] === 'si') { f.pagadoEl = iso; f.escrito = false; }
        else if (decisiones[f.clave] === 'no') { f.noPagado = 'no-se-pudo'; f.noPagadoEl = hoy; f.desmarcado = false; }
      });
    });

    var por = porClaveDe(res), escritos = [], desmarcados = [], fallos = [], cerrados = [], apuntados = 0, vueltos = 0;
    for (var i = 0; i < quienes.length; i++) {
      var k = quienes[i], r = por[k], fila = lista.filas.filter(function (x) { return x.clave === k; })[0], nombre = quien(r, fila);
      if (decisiones[k] === 'si') {
        apuntados++;
        var w = await escribirFecha(k, res.cfg, iso, r && r.cerrado);
        if (w.ok || w.cerrado) escritos.push(k);
        if (w.cerrado) cerrados.push(nombre); else if (!w.ok) fallos.push(nombre);
      } else {
        vueltos++;
        var m = await H().desmarcarAlumno(k, res.cfg, lista);
        if (m) fallos.push(nombre); else desmarcados.push(k);
      }
    }
    await apuntarHechos(clave, listaId, escritos, desmarcados);
    await alFinal(a, clave, 'Transferencia apuntada: ' + D().plural(apuntados, 'pagada', 'pagadas') + (vueltos ? ' y ' + vueltos + ' de vuelta en la tabla' : '') + ' (sin cifras)');
    return { ok: true, apuntados: apuntados, vueltos: vueltos, fallos: fallos, cerrados: cerrados };
  }

  /* ---------- pago devuelto ---------- */

  /* El banco devolvió un pago ya apuntado: se borra su fecha y vuelve a la tabla. → { ok: false, motivos } o { ok: true, nombre, fallos, cerrados }. */
  async function devolver(a, listaId, claveAlumno) {
    var clave = a.nombre, hoy = U.hoyIso();
    var res = await lectura(clave);
    if (!res) return { ok: false, motivos: ['Este asunto ya no lleva listado de pago.'] };
    var lista = res.listas.filter(function (l) { return l.id === listaId; })[0];
    var fila = lista && (lista.filas || []).filter(function (x) { return x.clave === claveAlumno; })[0];
    if (!fila || fila.noPagado || !fila.pagadoEl) return { ok: false, motivos: ['Ese pago ya no está apuntado como pagado. La ventana está al día.'] };
    await App.guardarRegistroFresco(async function (registro) {
      await App.comprobarNoCerrado(clave);
      var l = ((registro.asuntos[clave] || {}).listadosPago || []).filter(function (x) { return x.id === listaId; })[0];
      var f = l && (l.filas || []).filter(function (x) { return x.clave === claveAlumno; })[0];
      if (!f || f.noPagado || !f.pagadoEl) throw new Error('Ese pago ya no está apuntado como pagado.');
      f.pagadoAntes = f.pagadoEl; f.pagadoEl = ''; f.noPagado = 'devuelto'; f.noPagadoEl = hoy; f.escrito = false; f.desmarcado = false;
    });
    var r = porClaveDe(res)[claveAlumno], nombre = quien(r, fila), fallos = [], cerrados = [], escritos = [], desmarcados = [];
    var w = await escribirFecha(claveAlumno, res.cfg, '', r && r.cerrado);
    if (w.ok || w.cerrado) escritos.push(claveAlumno);
    if (w.cerrado) cerrados.push(nombre); else if (!w.ok) fallos.push(nombre);
    var m = await H().desmarcarAlumno(claveAlumno, res.cfg, lista);
    if (m) fallos.push(nombre); else desmarcados.push(claveAlumno);
    await apuntarHechos(clave, listaId, escritos, desmarcados);
    await alFinal(a, clave, 'Un pago devuelto por el banco vuelve a la tabla (sin cifras)');
    return { ok: true, nombre: nombre, fallos: fallos, cerrados: cerrados };
  }

  /* ---------- al abrir la ventana ---------- */

  /* Lo que quedó a medias en los asuntos de los alumnos (una fecha sin escribir, una marca sin quitar), otra vez. → nombres que siguen fallando. */
  async function reintentar(a, res) {
    var clave = a.nombre, por = porClaveDe(res), fallos = [], pendientes = [];
    for (var i = 0; i < res.listas.length; i++) {
      var l = res.listas[i], escritos = [], desmarcados = [];
      for (var j = 0; j < (l.filas || []).length; j++) {
        var f = l.filas[j], r = por[f.clave], nombre = quien(r, f);
        if (!f.noPagado && f.pagadoEl && !f.escrito && r && !r.cerrado) {
          if (r.pagadoEl === f.pagadoEl) { escritos.push(f.clave); continue; }
          var w = await escribirFecha(f.clave, res.cfg, f.pagadoEl, false);
          if (w.ok) escritos.push(f.clave); else fallos.push(nombre);
        } else if (f.noPagado) {
          if (f.noPagado === 'devuelto' && !f.escrito) {
            if (r && !r.enListado && r.pagadoEl && !r.cerrado) {   /* si ya está en otro listado y pagado, esa fecha es la nueva: no se toca */
              var w2 = await escribirFecha(f.clave, res.cfg, '', false);
              if (w2.ok) escritos.push(f.clave); else fallos.push(nombre);
            } else escritos.push(f.clave);
          }
          if (!f.desmarcado) {
            var m = await H().desmarcarAlumno(f.clave, res.cfg, l);
            if (m) { if (fallos.indexOf(nombre) === -1) fallos.push(nombre); } else desmarcados.push(f.clave);
          }
        }
      }
      if (escritos.length || desmarcados.length) pendientes.push([l.id, escritos, desmarcados]);
    }
    for (var k = 0; k < pendientes.length; k++) await apuntarHechos(clave, pendientes[k][0], pendientes[k][1], pendientes[k][2]);
    return fallos;
  }

  return { apuntar: apuntar, devolver: devolver, reintentar: reintentar, escribirFecha: escribirFecha };
})();
window.ListadoPagoTransferencia = ListadoPagoTransferencia;
