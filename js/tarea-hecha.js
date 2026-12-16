/* ============================================================
   tarea-hecha.js — las tareas «con ventana»: sin casilla, con su botón (14-nov-2026, fila 671,
   docs/671-ACCIONES-QUE-HACEN-ALGO-1.md; tema 665; pantalla de prueba docs/pantallas/665.html).

   «Grabar o cambiar datos» (botón «Grabado»), «Entregar» («Entregado»), «Recoger» («Recogido») y «Comprobar» («Está bien» y
   «Falta algo») no llevan casilla (`Comunes.conVentana`). Cada botón abre una ventana de datos opcionales
   (js/tarea-hecha-ventana.js); al guardar, la tarea queda hecha, enseña debajo en verde lo apuntado, con la fecha y quién la
   marcó, y deja su línea en el Registro. «Falta algo» deja la tarea sin hacer, en rojo, con «Falta: …». «Deshacer» (menú ⋮)
   la vuelve a dejar sin hacer.

   Lo apuntado vive en la tarea del asunto: `guionHecho[id].hechoCon = { fecha, aQuien, nota, texto }` (`texto`, la línea verde
   ya compuesta) y `guionHecho[id].falta = { texto, quien, cuando }`. `Hitos.guionDe` los da como `hechoCon` y `faltaAlgo`.
   Aquí, el texto, los botones, la línea bajo la tarea, «Cómo se hace» y lo que se hace al pulsar; lo guarda
   js/hitos-guion-marcar.js. Fila 672 (docs/672-ACCIONES-QUE-HACEN-ALGO-2.md): también «Publicar» («Publicado»: publicado el y expuesto
   hasta, con un aviso en Inicio ese día, js/avisos-exposicion.js), «Cobrar o pagar» («Apuntar cobro o pago»: cobro o pago, importe y
   forma) y «Archivar» («Archivado»: dónde queda el papel, de los sitios y zonas, y un detalle). `hechoCon` gana `hasta`, `cobroPago`,
   `importe` (número), `forma`, `donde` ({ sitio, zona } por id) y `detalle`.
   ============================================================ */
var TareaHecha = (function () {

  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  /* El botón de cada acción (las tres primeras abren su ventana; «Comprobar» tiene dos). */
  var BOTON = { seneca: 'Grabado', entregar: 'Entregado', recoger: 'Recogido', publicar: 'Publicado', cobrar: 'Apuntar cobro o pago', archivar: 'Archivado' };
  /* Fila 942: «pagar» solo lo usan las tareas de la guía de la lista de tareas (js/acciones-sin-documento.js): «Pagado», sin elegir cobro o pago. */
  var VERBO = { seneca: 'Grabado', entregar: 'Entregado', recoger: 'Recogido' };

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  function quien() { return (window.Hitos && Hitos._guionInterno && Hitos._guionInterno.quien && Hitos._guionInterno.quien()) || (window.App && App.E && App.E.usuario) || ''; }

  function conVentana(g) { return !!g && !g.pregunta && !!window.Comunes && Comunes.conVentana(g.accion); }

  /* «2026-11-14» → «14-nov-2026». */
  function fechaLarga(iso) {
    var p = String(iso || '').slice(0, 10).split('-');
    if (p.length !== 3 || !MESES[parseInt(p[1], 10) - 1]) return '';
    return parseInt(p[2], 10) + '-' + MESES[parseInt(p[1], 10) - 1] + '-' + p[0];
  }

  /* 1,12 → «1,12 €» (coma decimal, dos decimales). */
  function importeTexto(n) { return Number(n).toFixed(2).replace('.', ',') + ' €'; }
  /* Lo escrito («1,12», «3.5») como número; null si no es un importe. */
  function importeDe(t) {
    var s = String(t == null ? '' : t).replace(/€/g, '').replace(/\s+/g, '').replace(',', '.');
    if (!s) return null;
    var n = parseFloat(s);
    return isNaN(n) || !isFinite(n) || n < 0 ? null : Math.round(n * 100) / 100;
  }
  function textoDeSitio(donde) { return window.Sitios && donde ? Sitios.textoDe(Sitios.datos(), donde) : ''; }

  /* Lo que se ha hecho, sin la fecha ni quién: «Entregado a Dirección», «Grabado», «Comprobado: está bien». */
  function hechoDe(accion, d) {
    if (accion === 'comprobar') return 'Comprobado: está bien';
    if (accion === 'publicar') return d && d.hasta ? 'Publicado hasta el ' + fechaLarga(d.hasta) + ' (aviso ese día)' : 'Publicado';
    if (accion === 'cobrado') {   /* fila 943: «Cobrados 0,30 € en efectivo · Fotocopia, 3 × 0,10 €» */
      var formaC = { Efectivo: ' en efectivo', Tarjeta: ' con tarjeta', Transferencia: ' por transferencia' }[d && d.forma] || '';
      var cab = d && d.importe != null ? 'Cobrados ' + importeTexto(d.importe) + formaC : 'Cobrado' + formaC;
      var u = d && d.unidades != null ? String(d.unidades).replace('.', ',') : '';
      var cuanto = d && d.concepto ? d.concepto + (d.unidades != null && d.unidades !== 1 && d.precio != null ? ', ' + u + ' × ' + importeTexto(d.precio) : '') : '';
      return [cab, cuanto].filter(Boolean).join(' · ');
    }
    if (accion === 'pagar') {
      var forma = d && d.forma ? ' por ' + String(d.forma).toLowerCase() : '';
      return d && d.importe != null ? 'Pagados ' + importeTexto(d.importe) + forma : 'Pagado' + forma;
    }
    if (accion === 'cobrar') {
      var palabra = d && d.cobroPago === 'pago' ? 'Pago' : 'Cobro';
      return [palabra + (d && d.importe != null ? ' de ' + importeTexto(d.importe) : ''), d && d.forma].filter(Boolean).join(' · ');
    }
    if (accion === 'archivar') {
      var sitio = textoDeSitio(d && d.donde);
      return 'Archivado' + (sitio ? ' en ' + sitio : '') + (d && d.detalle ? ' · ' + d.detalle : '');
    }
    if (accion === 'peticion') return d && d.aQuien ? 'Petición de ' + d.aQuien : 'Petición de palabra';   /* fila 988 */
    var base = VERBO[accion] || 'Hecho';
    return base + (d && d.aQuien ? (accion === 'recoger' ? ' de ' : ' a ') + d.aQuien : '');
  }

  /* La fecha de lo apuntado, con la hora si la lleva (fila 988: «15-dic-2026 10:40»). */
  function conHora(d) { var f = fechaLarga(d && d.fecha); return f && d.hora ? f + ' ' + d.hora : f; }

  /* La línea verde: «✔ Entregado a Dirección · 14-nov-2026 · Francisco · nota». */
  function textoDe(accion, d, por) {
    var partes = [hechoDe(accion, d), conHora(d), por];
    if (d && d.nota) partes.push(d.nota);
    return '✔ ' + partes.filter(Boolean).join(' · ');
  }

  /* La línea del Registro. */
  function registroDe(g, d) {
    return 'Tarea hecha: ' + g.texto + ' — ' + hechoDe(g.accion, d) + (d && d.fecha ? ' (' + conHora(d) + ')' : '') + (d && d.nota ? '. ' + d.nota : '');
  }

  function apuntarRegistro(a, h, texto) {
    if (!window.RegistroAsunto) return Promise.resolve();
    return RegistroAsunto.auto(a, texto, h);
  }

  /* ---------- lo que se pinta ---------- */

  /* Los botones de una tarea pendiente (o con «Falta algo»); '' si no es de las de ventana, o ya está hecha. */
  function botonesHTML(g, siguiente) {
    if (!conVentana(g) || g.hecho || g.noaplica) return '';
    var consulta = window.SoloConsulta && SoloConsulta.activo();
    var apagado = consulta ? ' disabled data-motivo-clave="consulta"' : '';
    function boton(que, texto, principal) {
      return '<button type="button" class="boton boton-chico guion-hecha-boton' + (principal ? ' boton-principal' : '') + '" data-hecha="' + que + '"' + apagado + '>' + texto + '</button>';
    }
    if (g.accion === 'comprobar') return boton('esta-bien', 'Está bien', !!siguiente) + boton('falta', 'Falta algo', false);
    return boton(g.accion, BOTON[g.accion] || 'Hecho', !!siguiente);
  }

  /* Debajo de la tarea: lo apuntado en verde (hecha) o «Falta: …» en rojo (Comprobar sin cerrar). */
  function lineaHTML(g) {
    if (!conVentana(g)) return '';
    if (g.hecho && g.hechoCon && g.hechoCon.texto) return '<div class="guion-hecha-linea">' + esc(g.hechoCon.texto) + '</div>';
    if (!g.hecho && !g.noaplica && g.faltaAlgo) {
      var f = g.faltaAlgo;
      var cola = [fechaLarga(f.cuando), f.quien].filter(Boolean).join(' · ');
      return '<div class="guion-falta-linea">Falta: ' + esc(f.texto || 'algo') + (cola ? ' · ' + esc(cola) : '') + '</div>';
    }
    return '';
  }

  /* «▸ Cómo se hace» plegado, con los pasos numerados; sin pasos, no sale (en cualquier tarea). */
  function comoHTML(g) {
    var pasos = String((g && g.como) || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    if (!pasos.length || (g && g.pregunta)) return '';
    return '<details class="guion-como"><summary>Cómo se hace</summary><ol>' + pasos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></details>';
  }

  /* ---------- lo que se hace al pulsar ---------- */

  /* Lo que se pide al pulsar `que` ('esta-bien', 'falta' o la acción): { fecha, aQuien, nota } o { texto } (falta); null si se cancela. */
  async function pedir(a, h, g, que, opciones) {
    var hoy = (window.U && U.hoyIso && U.hoyIso()) || '';
    if (que === 'esta-bien') return { fecha: hoy };
    if (!window.TareaHechaVentana) return { fecha: hoy };
    return TareaHechaVentana.abrir(a, h, g, que === 'falta' ? 'falta' : 'hecha', opciones);
  }

  /* Guarda lo pedido y lo apunta en el Registro. */
  async function aplicar(a, h, g, que, r, opciones) {
    var hReg = opciones && opciones.enLaLibreta ? null : h;   /* fila 942: la lista de tareas no tiene hitos a la vista: la línea va al Registro del asunto */
    if (que === 'falta') {
      var texto = String((r && r.texto) || '').trim();
      var guardada = await Hitos.apuntarFalta(a.nombre, h.id, g.id, { texto: texto });
      await apuntarRegistro(a, hReg, 'Tarea «' + g.texto + '»: falta' + (texto ? ': ' + texto : ' algo'));
      return guardada;
    }
    var d = { fecha: (r && r.fecha) || '', aQuien: (r && r.aQuien) || '', nota: String((r && r.nota) || '').trim() };
    /* Fila 672: lo propio de Publicar, Cobrar o pagar y Archivar (solo lo que se ha escrito). */
    if (g.accion === 'publicar' && r && r.hasta) d.hasta = r.hasta;
    if (g.accion === 'peticion' && r && r.hora) d.hora = r.hora;   /* fila 988 */
    if ((g.accion === 'cobrar' || g.accion === 'pagar') && r) {
      d.cobroPago = g.accion === 'pagar' || r.cobroPago === 'pago' ? 'pago' : 'cobro';
      if (r.importe != null) d.importe = r.importe;
      if (r.forma) d.forma = r.forma;
    }
    if (g.accion === 'cobrado' && r) {   /* fila 943: lo cobrado queda con su concepto, unidades, precio e importe, aunque cambie la lista */
      ['concepto', 'conceptoId', 'precioId', 'precio', 'unidades', 'importe', 'forma'].forEach(function (k) { if (r[k] != null && r[k] !== '') d[k] = r[k]; });
    }
    if (g.accion === 'archivar' && r) {
      if (r.donde) d.donde = r.donde;
      if (r.detalle) d.detalle = String(r.detalle).trim();
    }
    var hechoCon = Object.assign({}, d, { texto: textoDe(g.accion, d, (opciones && opciones.quien) || quien()) });   /* fila 990: `opciones.quien`, quien la apuntó entonces (petición llevada desde Inicio) */
    var h2 = await Hitos.marcarConDatos(a.nombre, h.id, g.id, hechoCon);
    await apuntarRegistro(a, hReg, registroDe(g, d));
    if (window.AvisosExposicion) AvisosExposicion.pintar();   /* fila 672: el aviso de «Expuesto hasta» se pone al día */
    return h2;
  }

  /* «Deshacer» (menú ⋮): la tarea vuelve a estar sin hacer. */
  async function deshacer(a, h, g) {
    var h2 = await Hitos.deshacerGuion(a.nombre, h.id, g.id);
    await apuntarRegistro(a, h, 'Tarea «' + g.texto + '»: deshecha, vuelve a estar sin hacer');
    if (window.AvisosExposicion) AvisosExposicion.pintar();   /* fila 672: «Deshacer» quita el aviso al momento */
    return h2;
  }

  return { conVentana: conVentana, importeTexto: importeTexto, importeDe: importeDe, fechaLarga: fechaLarga, textoDe: textoDe, hechoDe: hechoDe, botonesHTML: botonesHTML, lineaHTML: lineaHTML,
           comoHTML: comoHTML, pedir: pedir, aplicar: aplicar, deshacer: deshacer };
})();
window.TareaHecha = TareaHecha;
