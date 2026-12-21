/* ============================================================
   listado-pago-datos.js — qué alumnos entran en el listado para el pago de la AITE
   (21-dic-2026, fila 1033, docs/1033-LISTADO-PARA-EL-PAGO-AITE.md).

   El tipo colectivo («AITE - PAGO Y JUSTIFICACIÓN») lleva en su ficha de `tipos.json`
       listadoPago: { tipoBeneficiario, curso, cuenta, importe, km, fecha, tareaPasar }
   (los datos, por su id de campo propio; el tipo de los beneficiarios, por su nombre; `tareaPasar`, el id de la frase de la
   guía de los beneficiarios que se marca al entrar en un listado). Nada se busca por el nombre del dato.

   Cada listado hecho se guarda en la ficha del asunto colectivo, con una foto de cada fila:
       listadosPago: [{ id, fecha, numeroDoc, doc, enviadoEl, filas: [{ clave, asunto, nombre, idEscolar, dni, unidad, cuenta, km,
                                                                          importe, pagadoEl, noPagado }] }]
   «Ya está en un listado» se decide SIEMPRE mirando `listadosPago` de los asuntos colectivos del curso (abiertos y cerrados),
   por nº de identificación escolar (por el número de asunto si falta), nunca por una marca en la ficha del alumno.

   Fila 1034 (docs/1034-APUNTAR-LA-TRANSFERENCIA-AITE.md): cada fila del listado puede llevar `pagadoEl` (la fecha de la transferencia), o
   `noPagado: 'no-se-pudo' | 'devuelto'` (con `noPagadoEl`; la que se devolvió guarda su fecha en `pagadoAntes`). Una fila con `noPagado` ya NO
   cuenta como «en el listado»: su alumno vuelve a la tabla, sin marcar y con el aviso de qué pasó (`r.fallo`). Sin ninguno de los dos, la fila
   espera (todavía no se sabe si se pagó). `escrito` y `desmarcado` apuntan lo que ya se hizo en el asunto del alumno (accesorio: se reintenta).

   Aquí: la parte pura (`construir`, `situacion`, `contar`, importes y fechas) y la lectura del registro (`leer`).
   La tabla está en js/listado-pago-tabla.js; el PDF, en js/listado-pago-pdf.js.
   ============================================================ */
var ListadoPagoDatos = (function () {

  /* Los nombres con que los datos llegan al centro (solo la primera vez: después se usan sus id). */
  var NOMBRES = { curso: 'Curso Abono AITE', cuenta: 'AITE - Cuenta bancaria', importe: 'AITE - Importe (€)', km: 'AITE - Kms reconocidos', fecha: 'AITE - Fecha Transferencia' };
  var CLAVES = ['curso', 'cuenta', 'importe', 'km', 'fecha'];

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function registro() { return (window.App && App.E && App.E.registro && App.E.registro.asuntos) || {}; }
  function fichaDe(clave) { return registro()[clave] || {}; }

  /* La configuración del listado de un tipo (el colectivo), o null. */
  function configDe(nombreTipo) {
    var t = ((window.App && App.E && App.E.tipos) || []).filter(function (x) { return x.tipo === nombreTipo; })[0];
    return t && t.listadoPago && t.listadoPago.tipoBeneficiario ? t.listadoPago : null;
  }
  /* Los tipos que llevan un listado (en el centro, uno). */
  function tiposConListado() { return ((window.App && App.E && App.E.tipos) || []).filter(function (t) { return t.listadoPago && t.listadoPago.tipoBeneficiario; }); }
  /* Los id de dato que usa el listado, de todos los tipos (para no dejar quitarlos). */
  function idsEnUso() {
    var r = {};
    tiposConListado().forEach(function (t) { CLAVES.forEach(function (k) { if (t.listadoPago[k]) r[t.listadoPago[k]] = true; }); });
    return r;
  }

  function valor(ficha, id) {
    var c = ficha && ficha.campos, g = (c && !Array.isArray(c) && id) ? c['propio:' + id] : null;
    return g && g.valor != null ? String(g.valor).trim() : '';
  }

  /* ---------- importes, fechas y nombres ---------- */

  function importeDe(texto) { var x = Number(String(texto == null ? '' : texto).replace(',', '.')); return isFinite(x) && x > 0 ? Math.round(x * 100) / 100 : null; }
  function eur(x) { return (Math.round(x * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €'; }
  function fechaCorta(iso) { var p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 ? p[2] + '-' + p[1] + '-' + p[0] : String(iso || ''); }
  function idDe(tercero) { var t = String(tercero || '').trim().split(/\s+/); var u = (t[t.length - 1] || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return /\d/.test(u) ? u : ''; }
  function nombreDe(tercero) { return String(tercero || '').replace(/\s+\S*\d\S*\s*$/, '').trim(); }
  function numeroDe(ficha, clave) { return String(ficha.numero || ((/\bA\d{2}-\d{3,}\b/.exec(clave) || [''])[0]) || ''); }
  function plural(k, uno, varios) { return k + ' ' + (k === 1 ? uno : varios); }

  /* ---------- las filas ---------- */

  function listasDe(e, curso) {
    var r = [];
    (e.colectivos || []).forEach(function (c) {
      if (n(valor(c.ficha, e.cfg.curso)) !== n(curso)) return;
      (c.ficha.listadosPago || []).forEach(function (l) { r.push(Object.assign({}, l, { colectivo: c.clave })); });
    });
    return r;
  }

  function esLaFila(f, r) { return (r.idEscolar && f.idEscolar === r.idEscolar) || (!r.idEscolar && ((f.clave && f.clave === r.clave) || (f.asunto && f.asunto === r.numero))); }

  /* La fila viva de ese alumno (las que no se pagaron —`noPagado`— ya no cuentan). */
  function enListadoDe(listas, r) {
    for (var i = 0; i < listas.length; i++) {
      var filas = listas[i].filas || [];
      for (var k = 0; k < filas.length; k++) if (!filas[k].noPagado && esLaFila(filas[k], r)) return { lista: listas[i], fila: filas[k] };
    }
    return null;
  }

  /* Lo último que le pasó a ese alumno en un listado en que no se pagó: { tipo, fecha } (la del listado) o null. */
  function falloDe(listas, r) {
    var mejor = null;
    listas.forEach(function (l) {
      (l.filas || []).forEach(function (f) { if (f.noPagado && esLaFila(f, r) && (!mejor || String(l.fecha) >= String(mejor.fecha))) mejor = { tipo: f.noPagado, fecha: l.fecha }; });
    });
    return mejor;
  }

  /* Lo que dice la fila en «Situación»: [{ texto, tono }] (tono: '', 'verde' o 'rojo'). */
  function situacion(r) {
    var s = [];
    if (r.enListado) {
      s.push({ texto: 'Ya está en el listado del ' + fechaCorta(r.enListado.fecha), tono: '' });
      if (r.cambioCuenta) s.push({ texto: 'La cuenta ha cambiado después del listado del ' + fechaCorta(r.enListado.fecha), tono: 'rojo' });
      if (r.cambioImporte) s.push({ texto: 'El importe ha cambiado después del listado del ' + fechaCorta(r.enListado.fecha), tono: 'rojo' });
      return s;
    }
    if (r.faltan.length) s.push({ texto: 'Falta ' + r.faltan.join(' y '), tono: 'rojo' });
    if (r.motivoCuenta) s.push({ texto: r.motivoCuenta, tono: 'rojo' });
    if (r.fallo) s.push({ texto: (r.fallo.tipo === 'devuelto' ? 'El banco devolvió el pago del listado del ' : 'No se pudo pagar en el listado del ') + fechaCorta(r.fallo.fecha) + '. Revisa la cuenta', tono: '' });
    if (r.cerrado) s.push({ texto: 'Su asunto está cerrado y no consta el pago', tono: 'rojo' });
    if (r.dos) s.push({ texto: 'Tiene dos asuntos de este curso', tono: 'rojo' });
    if (!s.length) s.push({ texto: 'Completo', tono: 'verde' });
    return s;
  }

  /* PURA. `e` = { cfg, curso, asuntos: [{ clave, ficha }], colectivos: [{ clave, ficha }], persona(ficha) → { nombre, unidad, dni } | null }.
     Devuelve { filas, todos, sinCurso, pagados }: `filas` lo que enseña la tabla; `todos` lo que cuenta para «N de M». */
  function construir(e) {
    var cfg = e.cfg, curso = e.curso, listas = listasDe(e, curso), todos = [], sinCurso = [], pagados = 0;
    (e.asuntos || []).forEach(function (a) {
      var f = a.ficha || {};
      if (f.tipo !== cfg.tipoBeneficiario || f.estado === 'papelera') return;
      var cerrado = f.estado === 'cerrado';
      var delCurso = valor(f, cfg.curso);
      if (!delCurso) { if (!cerrado) sinCurso.push(nombreDe(f.tercero) || a.clave); return; }
      if (n(delCurso) !== n(curso)) return;
      var p = (e.persona && e.persona(f)) || {};
      var cuenta = valor(f, cfg.cuenta), imp = importeDe(valor(f, cfg.importe));
      var r = { clave: a.clave, numero: numeroDe(f, a.clave), nombre: nombreDe(f.tercero) || p.nombre || a.clave, idEscolar: idDe(f.tercero), dni: p.dni || '', unidad: p.unidad || '',
        cuenta: cuenta, importe: imp, km: valor(f, cfg.km), pagadoEl: valor(f, cfg.fecha), cerrado: cerrado, faltan: [], motivoCuenta: '',
        reservado: !!(e.reservado && e.reservado(f, a.clave)) };   /* tapado en pantalla, como en Inicio; en el PDF sale con su nombre */
      if (!cuenta) r.faltan.push('la cuenta'); else r.motivoCuenta = window.CamposClases ? CamposClases.motivoIban(cuenta) : '';
      if (imp == null) r.faltan.push('el importe');
      var en = enListadoDe(listas, r);
      if (en) {
        r.enListado = { id: en.lista.id, fecha: en.lista.fecha, colectivo: en.lista.colectivo, pagadoEl: en.fila.pagadoEl || '' };
        r.cambioCuenta = String(en.fila.cuenta || '') !== cuenta;
        r.cambioImporte = (en.fila.importe == null ? null : Number(en.fila.importe)) !== imp;
      } else { r.fallo = falloDe(listas, r); }
      todos.push(r);
    });
    /* Dos asuntos de la misma persona en este curso (por su nº escolar). */
    var porId = {};
    todos.forEach(function (r) { if (r.idEscolar) porId[r.idEscolar] = (porId[r.idEscolar] || 0) + 1; });
    todos.forEach(function (r) { r.dos = !!(r.idEscolar && porId[r.idEscolar] > 1); });
    todos.forEach(function (r) {
      r.completo = !r.faltan.length && !r.motivoCuenta;
      r.marcable = r.completo && !r.enListado && !r.cerrado;
      r.situacion = situacion(r);
    });
    /* Los pagados (con la fecha de la transferencia) no salen; el resto sí: también un asunto cerrado sin que conste el pago, sin casilla. */
    var filas = todos.filter(function (r) { if (r.pagadoEl) { pagados++; return false; } return true; });
    var apellidos = function (a, b) { return String(a.nombre).localeCompare(String(b.nombre), 'es'); };
    filas.sort(apellidos);
    return { filas: filas, todos: todos, sinCurso: sinCurso, pagados: pagados };
  }

  /* PURA. Lo de la tarea «Apuntar la transferencia»: `pagados` (con la fecha escrita: la de su fila del listado; si no está en ninguno, la de su asunto),
     `esperan` (en un listado, sin apuntar) y `apuntados` (en un listado, con su fecha). M es el de `contar`. */
  function pagos(res) {
    var m = res.todos.filter(function (r) { return !r.cerrado || r.enListado; });
    var pagados = m.filter(function (r) { return r.enListado ? !!r.enListado.pagadoEl : !!r.pagadoEl; }).length;
    var esperan = m.filter(function (r) { return r.enListado && !r.enListado.pagadoEl; }).length;
    var apuntados = m.filter(function (r) { return r.enListado && r.enListado.pagadoEl; }).length;
    return { pagados: pagados, esperan: esperan, apuntados: apuntados };
  }

  /* PURA. «N de M alumnos en un listado»: M, los asuntos abiertos del curso más los que estén en algún listado. */
  function contar(res) {
    var m = res.todos.filter(function (r) { return !r.cerrado || r.enListado; });
    return { n: m.filter(function (r) { return r.enListado; }).length, m: m.length, hay: m.length > 0 };
  }

  function totalDe(filas) { return Math.round(filas.reduce(function (s, r) { return s + (Number(r.importe) || 0); }, 0) * 100) / 100; }

  /* ---------- lectura del registro ---------- */

  async function alumnado() {
    try { if (!App.E.datos) return []; return (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || []; } catch (e) { return []; }
  }
  function personaDeLista(lista) {
    return function (ficha) {
      var quien = String(ficha.tercero || '').trim();
      if (!quien) return null;
      var h = Datos.porNumeroDelTexto(lista, quien);
      if (!h.length) h = Datos.buscar(lista, nombreDe(quien), 1);
      var p = h[0];
      return p ? { nombre: p.nombre, unidad: p.unidad || '', dni: window.Dni ? (Dni.de(p) || '') : '' } : null;
    };
  }

  /* Un asunto reservado se tapa en pantalla para quien no ha pedido «Mostrar reservados» (js/reservados.js), como en Inicio. */
  function tapado(ficha, clave) { return !!(window.Reservados && Reservados.tapar({ nombre: clave, ficha: ficha, leido: { tipo: ficha.tipo } })); }

  /* Todo lo que el listado del asunto colectivo `clave` necesita, ya construido. null si el asunto no es de un tipo con listado. */
  async function leer(clave, opciones) {
    /* `opciones.registro`: el registro leído del disco (justo antes de hacer un listado); sin él, el de memoria. */
    var reg = (opciones && opciones.registro && opciones.registro.asuntos) || registro();
    var fc = reg[clave] || {}, cfg = configDe(fc.tipo);
    if (!cfg) return null;
    var lista = (opciones && opciones.sinPersonas) ? [] : await alumnado();
    var asuntos = [], colectivos = [];
    Object.keys(reg).forEach(function (k) {
      var f = reg[k] || {};
      if (f.tipo === cfg.tipoBeneficiario) asuntos.push({ clave: k, ficha: f });
      if (f.tipo === fc.tipo) colectivos.push({ clave: k, ficha: f });
    });
    var curso = valor(fc, cfg.curso);
    var res = construir({ cfg: cfg, curso: curso, asuntos: asuntos, colectivos: colectivos, persona: personaDeLista(lista), reservado: tapado });
    return Object.assign(res, { cfg: cfg, curso: curso, clave: clave, ficha: fc, numero: numeroDe(fc, clave),
      listas: (fc.listadosPago || []).slice() });
  }

  /* Sin esperar a nada (para pintar la línea de la tarea): { n, m } del asunto colectivo, o null. */
  function contarDe(clave) {
    var fc = fichaDe(clave), cfg = configDe(fc.tipo);
    if (!cfg) return null;
    var reg = registro(), asuntos = [], colectivos = [];
    Object.keys(reg).forEach(function (k) {
      var f = reg[k] || {};
      if (f.tipo === cfg.tipoBeneficiario) asuntos.push({ clave: k, ficha: f });
      if (f.tipo === fc.tipo) colectivos.push({ clave: k, ficha: f });
    });
    var res = construir({ cfg: cfg, curso: valor(fc, cfg.curso), asuntos: asuntos, colectivos: colectivos, persona: null });
    var c = Object.assign(contar(res), pagos(res));
    var sinEnviar = (fc.listadosPago || []).filter(function (l) { return !l.enviadoEl; });
    return Object.assign(c, { listados: (fc.listadosPago || []).length, sinEnviar: sinEnviar, ultimoEnviado: (fc.listadosPago || []).filter(function (l) { return l.enviadoEl; }).slice(-1)[0] || null });
  }

  /* PURA. Quien está en dos listados vivos a la vez (dos ordenadores que hicieron un listado cada uno): [{ nombre, fechas }]. */
  function repetidos(listas) {
    var visto = {};
    (listas || []).forEach(function (l) {
      (l.filas || []).forEach(function (f) {
        var k = f.idEscolar || f.asunto || f.clave;
        if (!k || f.noPagado) return;   /* fila 1034: quien no se pudo pagar ya no está en ese listado */
        (visto[k] = visto[k] || { nombre: f.nombre, listas: [] }).listas.push(l.fecha);
      });
    });
    return Object.keys(visto).filter(function (k) { return visto[k].listas.length > 1; }).map(function (k) { return { nombre: visto[k].nombre, fechas: visto[k].listas }; });
  }

  return { NOMBRES: NOMBRES, CLAVES: CLAVES, configDe: configDe, tiposConListado: tiposConListado, idsEnUso: idsEnUso, valor: valor, importeDe: importeDe, eur: eur, fechaCorta: fechaCorta,
    idDe: idDe, nombreDe: nombreDe, numeroDe: numeroDe, plural: plural, construir: construir, contar: contar, pagos: pagos, situacion: situacion, totalDe: totalDe, leer: leer, contarDe: contarDe,
    enListadoDe: enListadoDe, repetidos: repetidos, fichaDe: fichaDe, n: n };
})();
window.ListadoPagoDatos = ListadoPagoDatos;
