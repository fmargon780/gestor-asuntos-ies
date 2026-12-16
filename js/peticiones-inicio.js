/* ============================================================
   peticiones-inicio.js — el botón «Apuntar petición de palabra» de la cabecera de Inicio (fila 991, docs/991-PETICION-SIN-ASUNTO.md).

   A la derecha del teléfono de Inicio (junto al tablón), con el bocadillo de la fila 990, sin texto («Apuntar petición de palabra» al pasar el
   ratón). Abre la ventana de js/peticiones-sin-asunto-ventana.js. Con asunto, la petición queda como si se hubiera apuntado desde su cabecera
   (js/peticion-cabecera.js); sin asunto, queda «por clasificar». Los directivos no lo ven (su hueco, css/estilos.css) y en «solo consulta» no
   apunta nada.
   ============================================================ */
(function () {
  if (typeof window.PeticionCabecera === 'undefined' || typeof window.PeticionesSinAsunto === 'undefined') return;

  function consulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  async function apuntar() {
    if (consulta() || PeticionesSinAsunto.directivo()) return;
    var hecho = { marcada: false };
    var res = await PeticionesSinAsuntoVentana.abrir('apuntar', {
      guardar: async function (x) {
        if (x.asunto) hecho = await PeticionCabecera.apuntar(x.asunto, { fecha: x.r.fecha, hora: x.r.hora, aQuien: x.r.persona, nota: x.r.nota, tarea: x.tarea });
        else await PeticionesSinAsunto.apuntar(x.r);
      }
    });
    if (!res) return;
    if (res.asunto) { U.aviso(PeticionCabecera.avisoDe(hecho.marcada), 'bueno'); PeticionCabecera.repintar(res.asunto); }
    else U.aviso('Petición de palabra apuntada. Está en Por clasificar.', 'bueno');
  }

  function poner() {
    var hueco = document.getElementById('inicio-llamada-hueco');
    if (!hueco || hueco.querySelector('#btn-peticion-inicio')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'btn-peticion-inicio'; b.className = 'boton ll-boton ll-boton-inicio';
    b.title = PeticionCabecera.TEXTO; b.setAttribute('aria-label', PeticionCabecera.TEXTO);
    b.innerHTML = PeticionCabecera.ICONO;
    b.addEventListener('click', function () { apuntar(); });
    hueco.appendChild(b);
  }

  /* En «solo consulta» el botón se ve y no apunta nada (como el de la cabecera del asunto). */
  function alRefrescar() {
    var b = document.getElementById('btn-peticion-inicio');
    if (!b) { poner(); b = document.getElementById('btn-peticion-inicio'); }
    if (!b) return;
    var c = consulta();
    b.disabled = c;
    if (c) b.setAttribute('data-motivo-clave', 'consulta'); else b.removeAttribute('data-motivo-clave');
  }

  poner();
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alRefrescar);
  window.PeticionesInicio = { apuntar: apuntar };
})();
