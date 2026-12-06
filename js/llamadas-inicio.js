/* ============================================================
   llamadas-inicio.js — el botón «Apuntar llamada» de la cabecera de Inicio (6-dic-2026, fila 843,
   docs/843-LLAMADA-SIN-ASUNTO.md).

   Junto al tablón, con el mismo icono del teléfono de la fila 639, sin texto («Apuntar llamada» al pasar el ratón). Abre la
   ventana de js/llamadas-ventana.js con «Me han llamado» elegido (js/llamadas-sin-asunto-ventana.js). Con asunto, la llamada
   queda como si se hubiera apuntado desde su cabecera; sin asunto, queda «por clasificar». Los directivos no lo ven
   (css/estilos.css) y en «solo consulta» no apunta nada.
   ============================================================ */
(function () {
  if (typeof window.Llamadas === 'undefined' || typeof window.LlamadasSinAsunto === 'undefined') return;

  function consulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  async function apuntar() {
    if (consulta() || LlamadasSinAsunto.directivo()) return;
    var res = await LlamadasSinAsuntoVentana.abrir('apuntar');
    if (!res) return;
    try {
      if (res.asunto) {
        var tarea = res.tarea;
        await Llamadas.apuntar(res.asunto, res.r, tarea);
        var marcada = false;
        try { marcada = await Llamadas.marcarSiHablado(res.asunto, tarea, res.r.resultado); }
        catch (e1) { U.accesorio('Llamada apuntada, pero no he podido marcar la tarea', e1); }
        U.aviso(Llamadas.avisoDe(tarea, marcada, !tarea || tarea.delActual), 'bueno');
        Llamadas.repintar(res.asunto);
      } else {
        var p = res.persona;
        await LlamadasSinAsunto.apuntar(res.r, p ? { nombre: p.nombreLista, categoria: p.categoria } : null);
        U.aviso('Llamada apuntada. Está en Por clasificar.', 'bueno');
      }
    } catch (e) { U.fallo('No he podido apuntar la llamada', e); }
  }

  function poner() {
    var hueco = document.getElementById('inicio-llamada-hueco');
    if (!hueco || hueco.querySelector('#btn-llamada-inicio')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-llamada-inicio'; b.className = 'boton ll-boton ll-boton-inicio';
    b.title = 'Apuntar llamada'; b.setAttribute('aria-label', 'Apuntar llamada');
    b.innerHTML = Llamadas.ICONO;
    b.addEventListener('click', function () { apuntar(); });
    hueco.appendChild(b);
  }

  /* En «solo consulta» el botón se ve y no apunta nada (como el de la cabecera del asunto). */
  function alRefrescar() {
    var b = document.getElementById('btn-llamada-inicio');
    if (!b) { poner(); b = document.getElementById('btn-llamada-inicio'); }
    if (!b) return;
    var c = consulta();
    b.disabled = c;
    if (c) b.setAttribute('data-motivo-clave', 'consulta'); else b.removeAttribute('data-motivo-clave');
  }

  poner();
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alRefrescar);
  window.LlamadasInicio = { apuntar: apuntar };
})();
