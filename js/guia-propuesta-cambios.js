/* ============================================================
   guia-propuesta-cambios.js — «Todo lo que cambia»: la lista completa de lo que hará «Ponerla» una guía propuesta por Claude
   (fila 899, docs/899-REVISAR-LA-GUIA-PASO-A-PASO.md). Una línea por cada cosa, y nada más se hace: si no está en la lista, no se escribe.
   La usan la ventana de la propuesta (js/guia-propuesta-vista.js) y, en la fila 901, la de los encargos (la misma pieza: `pintar`).

   - `de(p, ctx, extra)`: [{ texto, papeles: [tipos de documento], campos: [datos] }]. `ctx` es el de `GuiaPropuestaPasos.contexto`
     (las plantillas del tipo como quedarían); `extra`: { antes: «2 tareas», tipo: el objeto del tipo }.
     `falta: true` (fila 901): la línea sale en rojo.
   `papeles` y `campos` dicen qué tareas de la lista usan esa línea (al pulsarla se marcan).
   - `pintar(lineas, caja, alElegir)`: pinta las líneas en `caja` (un `ul`); pulsar una avisa con `alElegir(linea | null)`.
   ============================================================ */
var GuiaPropuestaCambios = (function () {

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function datoExiste(nombre) {
    var c = (window.App && App.E && App.E.campos) || {};
    return lista(c.propios).some(function (x) { return n(x.nombre) === n(nombre); });
  }

  function de(p, ctx, extra) {
    extra = extra || {};
    var r = [], docs = (window.App && App.E && App.E.tiposDocumento) || [];
    lista(p.campos).forEach(function (c) {
      if (c && c.nombre && !datoExiste(c.nombre)) r.push({ texto: 'Dato nuevo: ' + c.nombre + (lista(c.valores).length ? ' (' + c.valores.join(', ') + ')' : ''), campos: [c.nombre] });
    });
    lista(p.valores).forEach(function (v) {
      if (v && v.campo && lista(v.anadir).length) r.push({ texto: 'Valores nuevos en «' + v.campo + '»: ' + v.anadir.join(', '), campos: [v.campo] });
    });
    GuiaPropuesta.tiposDocumentoDe(p).forEach(function (d) {
      if (!docs.some(function (x) { return n(x) === n(d.nombre); })) r.push({ texto: 'Tipo de documento nuevo: ' + d.nombre, papeles: [d.nombre] });
      if (d.recorrido && window.RecorridoTipo && !RecorridoTipo.tiene(d.nombre)) r.push({ texto: 'Recorrido nuevo de ' + d.nombre + ': ' + RecorridoTipo.resumenDe(RecorridoTipo.limpiar(d.recorrido)), papeles: [d.nombre] });
    });
    if (ctx) {
      ctx.documentos.forEach(function (d) {
        if (d.marca === 'pone') r.push({ texto: 'Plantilla de Word nueva: «' + d.nombre + '»' + (d.tipoDocumento ? ' (genera ' + d.tipoDocumento + ')' : ''), papeles: [d.tipoDocumento] });
        else if (d.marca === 'cambia') r.push({ texto: 'La plantilla de Word «' + d.nombre + '» pasa del tipo de documento «' + d.de + '» a «' + d.tipoDocumento + '»', papeles: [d.de, d.tipoDocumento] });
      });
      ctx.correos.forEach(function (c) {
        if (c.marca === 'pone') r.push({ texto: 'Plantilla de correo nueva: «' + c.nombre + '»' + (c.adjuntar ? ' (adjunta ' + c.adjuntar + ')' : ''), papeles: [c.adjuntar] });
        else if (c.marca === 'cambia') r.push({ texto: 'La plantilla de correo «' + c.nombre + '» pasa a adjuntar «' + c.adjuntar + '» (antes, «' + c.de + '»)', papeles: [c.de, c.adjuntar] });
      });
    }
    var tareas = GuiaPropuesta.tareasDe(p).filter(function (t) { return !t.rotulo; }).length;
    r.push({ texto: 'La guía nueva: ' + tareas + (tareas === 1 ? ' tarea' : ' tareas') });
    if (extra.antes) r.push({ texto: 'Sustituye a la guía que tiene ahora (' + extra.antes + ')' });
    if (extra.tipo && !extra.tipo.sinHitos) r.push({ texto: 'Los asuntos nuevos de este tipo serán una lista de tareas' });
    return r;
  }

  /* ¿Usa esta tarea lo que dice la línea? (por su papel o por un dato de su «Solo si») */
  function usa(linea, tarea) {
    if (!linea || !tarea || tarea.rotulo) return false;
    if (tarea.papel && lista(linea.papeles).some(function (x) { return n(x) === n(tarea.papel); })) return true;
    var s = window.SoloSi ? SoloSi.normalizar(tarea.soloSi) : null;
    if (!s || !lista(linea.campos).length) return false;
    return [{ campo: s.campo }].concat(s.ademas || []).some(function (c) { return lista(linea.campos).some(function (x) { return n(x) === n(c.campo); }); });
  }

  function pintar(lineas, caja, alElegir) {
    var elegida = -1;
    function repintar() {
      caja.innerHTML = lineas.map(function (l, i) {
        var con = lista(l.papeles).length || lista(l.campos).length;
        return '<li class="gp-cambio' + (l.falta ? ' gp-cambio-falta' : '') + (con ? ' gp-cambio-pulsable' : '') + (i === elegida ? ' elegida' : '') + '" data-i="' + i + '"' + (con ? ' tabindex="0" title="Marca en la lista las tareas que lo usan"' : '') + '>' + esc(l.texto) + '</li>';
      }).join('');
      Array.prototype.forEach.call(caja.querySelectorAll('.gp-cambio-pulsable'), function (li) {
        var pulsar = function () { var i = Number(li.dataset.i); elegida = elegida === i ? -1 : i; repintar(); alElegir(elegida === -1 ? null : lineas[elegida]); };
        li.onclick = pulsar;
        li.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pulsar(); } };
      });
    }
    repintar();
  }

  return { de: de, usa: usa, pintar: pintar };
})();
window.GuiaPropuestaCambios = GuiaPropuestaCambios;
