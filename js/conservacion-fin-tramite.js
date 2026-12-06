/* ============================================================
   conservacion-fin-tramite.js — el «Fin del trámite» de un asunto cerrado (fila 845,
   docs/845-PLAZO-DESDE-EL-FIN-DEL-TRAMITE.md).

   Las tablas de valoración de la Junta cuentan los años de conservación «desde el final de la tramitación
   administrativa», no desde el día en que alguien pulsa «Cerrar el asunto». Por eso cada asunto cerrado lleva
   su «Fin del trámite» (`finTramite`, AAAA-MM-DD) en su ficha:

   - lo apunta sola la app al cerrar (`alCerrar`): el día más reciente de entre lo que dicen los documentos del
     asunto (el día en que se envió un papel, la fecha de registro, la fecha del documento); sin ningún documento
     con fecha, el día del cierre. Lo que sea posterior al cierre no cuenta;
   - se puede corregir a mano (lápiz de la ficha): queda `finTramiteAMano: true` y ya no lo toca nadie;
   - al reabrir y volver a cerrar se calcula otra vez, salvo si está corregido a mano;
   - los asuntos que ya estaban cerrados lo reciben de `js/conservacion-fin-tramite-pasada.js`.

   Aquí: el cálculo (puro), la línea de la ficha del asunto cerrado y el cuadro de corregir.
   ============================================================ */
var FinTramite = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }

  /* PURA. Cualquier fecha que lleve un documento (AAAA-MM-DD…, dd/mm/aaaa o AAMMDD) → AAAA-MM-DD, o ''. */
  function iso(v) {
    var s = String(v == null ? '' : v).trim();
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);
    if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    m = /^(\d{2})(\d{2})(\d{2})$/.exec(s);
    if (m) return '20' + m[1] + '-' + m[2] + '-' + m[3];
    return '';
  }

  function legible(dia) { return dia ? String(dia).split('-').reverse().join('/') : ''; }

  /* PURA. El día más reciente de los documentos de la ficha, sin pasar del cierre; sin ninguno, el día del cierre
     (o '' si tampoco hay cierre). */
  function calcular(ficha, cerradoEl) {
    var tope = iso(cerradoEl);
    var dias = [];
    var docs = (ficha && ficha.documentos) || {};
    Object.keys(docs).forEach(function (n) {
      var d = docs[n] || {};
      if (d.enviado) dias.push(iso(d.enviado.cuando));
      (d.registros || []).forEach(function (r) { dias.push(iso(r && r.fecha)); });
      dias.push(iso(d.fecha));
    });
    dias = dias.filter(function (x) { return x && (!tope || x <= tope); }).sort();
    return dias.length ? dias[dias.length - 1] : tope;
  }

  /* PURA. Lo que hay que apuntar en la ficha al cerrar: `{ finTramite }`, o nada si está corregido a mano. */
  function alCerrar(ficha, cerradoEl) {
    if (ficha && ficha.finTramiteAMano && iso(ficha.finTramite)) return {};
    var dia = calcular(ficha, cerradoEl);
    return dia ? { finTramite: dia } : {};
  }

  /* PURA. Lo que se enseña de un asunto cerrado: `{ cerrado, fin, aMano }` (días AAAA-MM-DD, o ''). */
  function deAsunto(ficha) {
    var f = ficha || {};
    var cerrado = iso(f.cerradoEl);
    return { cerrado: cerrado, fin: iso(f.finTramite) || cerrado, aMano: !!(f.finTramiteAMano && iso(f.finTramite)) };
  }

  /* ---------- la línea de la ficha de un asunto cerrado ---------- */

  function lineaHtml(a) {
    var d = deAsunto(a && a.ficha);
    if (!d.cerrado && !d.fin) return '';
    var puede = !(window.SoloConsulta && SoloConsulta.activo());
    return '<span class="fin-tramite-cerrado">' + (d.cerrado ? 'Cerrado el ' + esc(legible(d.cerrado)) : 'Cerrado') + '</span>' +
      ' · <span class="fin-tramite-texto">Fin del trámite: <strong class="fin-tramite-dia">' + esc(legible(d.fin)) + '</strong>' +
      (d.aMano ? ' <span class="suave">(corregido)</span>' : '') + '</span>' +
      (puede ? ' <button type="button" class="boton boton-chico fin-tramite-lapiz" title="Corregir el fin del trámite" aria-label="Corregir el fin del trámite">✎</button>' : '');
  }

  /* Pinta la línea en su sitio de la ficha (solo si el asunto está cerrado). */
  function pintarLinea(caja, a, cerrado) {
    if (!caja) return;
    var html = cerrado ? lineaHtml(a) : '';
    caja.className = html ? 'ficha-fin-tramite-linea' : '';
    caja.innerHTML = html;
  }

  /* El día corregido se escribe en la ficha de la carpeta y en la entrada del índice del ARCHIVO. */
  async function guardarEnCerrado(a, cambios) {
    var sitio = await IndiceArchivo.resolverHandle(a);
    if (!sitio) throw new Error('no encuentro su carpeta en el ARCHIVO');
    var ficha = (await FichaArchivo.leer(sitio.handle)) || {};
    Object.keys(cambios).forEach(function (k) { if (cambios[k] === undefined) delete ficha[k]; else ficha[k] = cambios[k]; });
    await FichaArchivo.escribir(sitio.handle, ficha);
    var existente = null;
    try { var r = await IndiceArchivo.leerDisco({ todos: true }); existente = r.ok ? r.datos.asuntos.filter(function (e) { return e.nombre === a.nombre; })[0] : null; } catch (e) { existente = null; }
    await IndiceArchivo.anadirEntrada(Object.assign({}, existente || entradaDe(a), cambios));
    Object.keys(cambios).forEach(function (k) { if (cambios[k] === undefined) delete a.ficha[k]; else a.ficha[k] = cambios[k]; });
  }

  /* La entrada del índice de un asunto cerrado: la ficha abierta ya trae sus datos (categoría, tercero, ruta…). */
  function entradaDe(a) {
    var e = {};
    ['nombre', 'categoria', 'tercero', 'ruta', 'sueltoEn', 'tipo', 'fecha'].forEach(function (k) { if (a[k] !== undefined) e[k] = a[k]; });
    return e;
  }

  /* El cuadro de corregir: un campo de fecha y «Guardar». */
  async function corregir(a) {
    if (!a || !a.ficha) return;
    var d = deAsunto(a.ficha);
    var ok = await U.preguntar('Corregir el fin del trámite',
      '<p>¿Qué día terminó el trámite de este asunto?</p>' +
      '<input type="date" class="campo" id="fin-tramite-fecha" value="' + esc(d.fin) + '">' +
      '<p class="nota">Desde ese día cuenta el plazo de conservación. Si lo corriges, queda así aunque cambien los documentos.</p>',
      'Guardar');
    var campo = document.getElementById('fin-tramite-fecha');
    var dia = campo ? iso(campo.value) : '';
    if (!ok) return;
    if (!dia) { U.aviso('Pon el día en que terminó el trámite.', 'ambar'); return; }
    try {
      await guardarEnCerrado(a, { finTramite: dia, finTramiteAMano: true });
      U.aviso('Fin del trámite: ' + legible(dia) + '.', 'bueno');
    } catch (e) {
      U.fallo('No he podido guardar el fin del trámite', e);
    }
    if (window.FichaNucleo && FichaNucleo.pintar) FichaNucleo.pintar();
    if (window.Conservacion) Conservacion.pintar();
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.fin-tramite-lapiz') : null;
    if (!b) return;
    var a = window.App && App.asuntoDeLaFicha ? App.asuntoDeLaFicha() : null;
    if (a) corregir(a);
  });

  return { iso: iso, legible: legible, calcular: calcular, alCerrar: alCerrar, deAsunto: deAsunto, lineaHtml: lineaHtml, pintarLinea: pintarLinea,
           corregir: corregir, guardarEnCerrado: guardarEnCerrado, entradaDe: entradaDe };
})();
window.FinTramite = FinTramite;
