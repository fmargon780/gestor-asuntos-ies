/* ============================================================
   tarea-de-grupo-pintar.js — lo que se ve de una tarea de grupo contada por persona (fila 966, docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md).

   Bajo la frase de la tarea, la cuenta «N de M ▾». Al pulsarla se despliega «Faltan» (una línea por persona, con «No le toca» y, en un envío
   sin dirección, «sin dirección» y «Escribir su correo») y «No le toca» (las personas sacadas, con su nota; pulsar una la devuelve a «Faltan»).
   La lógica de la cuenta está en js/tarea-de-grupo.js; los botones de la tarea, en js/tarea-de-grupo-acciones.js.
   ============================================================ */
var TareaGrupoPintar = (function () {

  var abiertas = {};   /* id de la tarea → true: la cuenta desplegada */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function nombreLimpio(p) { return (window.GrupoEnviar && GrupoEnviar.soloElNombre(p.nombre)) || p.nombre; }
  function repintar() { if (window.AsuntoSinHitos) AsuntoSinHitos.repintar(); }

  function lineaFalta(p, g, puede) {
    return '<li data-tg-persona="' + esc(p.clave) + '"><span class="tg-nombre">' + esc(nombreLimpio(p)) + '</span>' +
      (p.sinCorreo ? ' <span class="tg-sin suave">sin dirección</span>' + (puede ? ' <button type="button" class="enlace" data-tg-correo="' + esc(p.clave) + '">Escribir su correo</button>' : '') : '') +
      (p.nota ? ' <span class="suave">· ' + esc(p.nota) + '</span>' : '') +   /* fila 972: «falta 1 de 2 firmas» */
      (puede ? ' <button type="button" class="boton boton-chico" data-tg-notoca="' + esc(p.clave) + '">No le toca</button>' : '') + '</li>';
  }

  function lineaSacada(p, puede) {
    return '<li data-tg-persona="' + esc(p.clave) + '"><span class="tg-nombre">' + esc(nombreLimpio(p)) + '</span>' + (p.nota ? ' <span class="suave">· ' + esc(p.nota) + '</span>' : '') +
      (puede ? ' <button type="button" class="enlace" data-tg-devolver="' + esc(p.clave) + '">Volver a «Faltan»</button>' : '') + '</li>';
  }

  /* Lo que va bajo la frase de la tarea: la cuenta y, desplegada, las dos listas. '' si la tarea no cuenta por persona o aún no se ha leído el grupo. */
  function debajoHTML(g, a, abierto) {
    var s = window.TareaGrupo && TareaGrupo.situacion(a, g);
    if (!s) return '';
    var puede = abierto && !TareaGrupo.soloLectura(), des = !!abiertas[g.id];
    var faltan = s.personas.filter(function (p) { return p.estado === 'falta'; }), fuera = s.personas.filter(function (p) { return p.estado === 'noToca'; });
    var h = '<div class="tg" data-tg="' + esc(g.id) + '"><button type="button" class="tg-cuenta enlace" data-tg-cuenta="1" aria-expanded="' + des + '">' + (g.ayuda && g.ayuda.tipo === 'firma' ? 'llegados ' : '') + s.hechas + ' de ' + s.total + ' ' + (des ? '▴' : '▾') + '</button>' +
      (fuera.length ? ' <span class="suave">· ' + fuera.length + (fuera.length === 1 ? ' persona a la que no le toca' : ' personas a las que no les toca') + '</span>' : '');
    if (des) {
      h += '<div class="tg-detalle">';
      h += '<b>Faltan' + (faltan.length ? ' (' + faltan.length + ')' : '') + '</b>' + (faltan.length ? '<ul class="tg-lista">' + faltan.map(function (p) { return lineaFalta(p, g, puede); }).join('') + '</ul>' : ' <span class="suave">Nadie.</span>');
      if (fuera.length) h += '<b>No le toca (' + fuera.length + ')</b><ul class="tg-lista">' + fuera.map(function (p) { return lineaSacada(p, puede); }).join('') + '</ul>';
      h += '</div>';
    }
    return h + '</div>';
  }

  /* «No le toca» pide una nota, sin obligar. Devuelve null si se cancela. */
  async function pedirNota(nombre) {
    var ok = await U.preguntar('No le toca', '<p>' + esc(nombre) + ' sale de la cuenta de esta tarea (no del grupo).</p><label>Nota (si quieres) <input type="text" class="campo" id="tg-nota" maxlength="120" placeholder="Por ejemplo: avisada por teléfono"></label>', 'No le toca');
    if (!ok) return null;
    var c = document.getElementById('tg-nota');
    return c ? c.value.trim() : '';
  }

  function enganchar(el, a, h, g) {
    var caja = el.querySelector('[data-tg]');
    if (!caja || !window.TareaGrupo) return;
    var s = TareaGrupo.situacion(a, g);
    caja.querySelector('[data-tg-cuenta]').onclick = function () { abiertas[g.id] = !abiertas[g.id]; repintar(); };
    function guardar(boton, que, hacer) { return window.AsuntoSinHitos ? AsuntoSinHitos.guardar(boton, que, hacer) : hacer(); }
    function persona(k) { return s && s.personas.filter(function (p) { return p.clave === k; })[0]; }
    Array.prototype.forEach.call(caja.querySelectorAll('[data-tg-notoca]'), function (b) {
      b.onclick = async function () {
        var p = persona(b.dataset.tgNotoca);
        if (!p) return;
        var nota = await pedirNota(nombreLimpio(p));
        if (nota === null) return;
        guardar(b, 'apuntar que no le toca', async function () {
          await TareaGrupo.marcar(a, g, [p.clave], 'noToca', nota);
          if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: a ' + nombreLimpio(p) + ' no le toca' + (nota ? ' (' + nota + ')' : ''));
          await TareaGrupo.sincronizar(a, h);
        });
      };
    });
    Array.prototype.forEach.call(caja.querySelectorAll('[data-tg-devolver]'), function (b) {
      b.onclick = function () {
        var p = persona(b.dataset.tgDevolver);
        if (!p) return;
        guardar(b, 'devolverla a «Faltan»', async function () {
          await TareaGrupo.marcar(a, g, [p.clave], 'faltan', '');
          await TareaGrupo.sincronizar(a, h);
        });
      };
    });
    Array.prototype.forEach.call(caja.querySelectorAll('[data-tg-correo]'), function (b) {
      b.onclick = function () {
        var p = persona(b.dataset.tgCorreo);
        if (p && window.PersonasDelGrupo) PersonasDelGrupo.abrirFicha({ categoria: p.categoria, nombre: p.nombre });
      };
    });
  }

  return { debajoHTML: debajoHTML, enganchar: enganchar, pedirNota: pedirNota, nombreLimpio: nombreLimpio };
})();
window.TareaGrupoPintar = TareaGrupoPintar;
