/* ============================================================
   tablon-nota-abierta.js — una nota abierta entera, en su cuadro (fila
   815, docs/815-TABLON-MAS-COMODO.md).

   Pulsar una nota del tablón la abre aquí: todo su texto, quién y
   cuándo, el día y la hora si los tiene, y sus botones a la vista
   («Hecha», «Cambiar», «A asunto» y «Borrar»; «Devolver» y «Borrar» si
   ya está hecha). «Cambiar» abre la nota para escribir en este mismo
   cuadro, con las casillas del «Más». Se cierra con ✕, Esc o pulsando
   fuera.

   Cuelga de <body>, no de #tablon ni de #pantalla-abiertos: no lo
   destruyen los repintados de Inicio (docs/TABLON-NO-SE-BORRA.md). Se
   rehace cuando cambia la nota, salvo mientras se está cambiando: ahí no
   se toca, para no perder lo escrito. El papel de dentro es `I.papel`
   (js/tablon-compacto.js).
   ============================================================ */
var TablonCompactoNucleo = TablonCompactoNucleo || {};
(function () {

  var I = TablonCompactoNucleo;
  I.S = I.S || {};
  function pintar() { return I.pintar.apply(this, arguments); }
  function papel() { return I.papel.apply(this, arguments); }

  var fondo = null;

  function laNota() {
    var id = I.S.verNota;
    if (!id) return null;
    var hallada = null;
    Tablon.notas().forEach(function (n) { if (n.id === id && Tablon.laVeo(n)) hallada = n; });
    return hallada;
  }

  function quitar() {
    if (fondo && fondo.parentNode) fondo.parentNode.removeChild(fondo);
    fondo = null;
    document.removeEventListener('mousedown', fuera, true);
    document.removeEventListener('keydown', escape, true);
  }

  function cerrar() {
    var habia = !!I.S.verNota;
    I.S.verNota = '';
    I.S.editando = '';
    quitar();
    if (habia) pintar();
  }

  function abrir(id) {
    I.S.verNota = id;
    I.S.editando = '';
    pintarNotaAbierta();
  }

  function fuera(ev) {
    if (!fondo) return;
    if (ev.target.closest && ev.target.closest('.tablon-nota-caja, .capa')) return;   /* «Borrar» pregunta en su propio cuadro */
    cerrar();
  }

  function escape(ev) {
    if (ev.key !== 'Escape' || !fondo) return;
    if (document.querySelector('.capa:not(.oculto)')) return;   /* Esc cierra primero la pregunta de «Borrar» */
    ev.preventDefault();
    ev.stopPropagation();
    cerrar();
  }

  /* Se llama desde cada repintado del tablón y al abrir una nota. */
  function pintarNotaAbierta() {
    var n = laNota();
    if (!n) {
      if (I.S.verNota || fondo) { I.S.verNota = ''; I.S.editando = ''; quitar(); }
      return;
    }
    var modo = I.S.editando === n.id ? 'edicion' : 'ver';
    if (fondo && modo === 'edicion' && fondo.dataset.modo === 'edicion') return;   /* no se pisa lo que se escribe */

    var nuevo = !fondo;
    if (nuevo) {
      fondo = document.createElement('div');
      fondo.id = 'tablon-nota-fondo';
      fondo.className = 'tablon-nota-fondo';
      document.body.appendChild(fondo);
      document.addEventListener('mousedown', fuera, true);
      document.addEventListener('keydown', escape, true);
    }
    fondo.dataset.modo = modo;
    fondo.innerHTML = '';

    var caja = document.createElement('div');
    caja.className = 'tablon-nota-caja';
    caja.setAttribute('role', 'dialog');
    caja.setAttribute('aria-modal', 'true');
    caja.setAttribute('aria-label', 'Nota del tablón');

    var cerrarBtn = document.createElement('button');
    cerrarBtn.type = 'button';
    cerrarBtn.id = 'tablon-nota-cerrar';
    cerrarBtn.className = 'tablon-overlay-cerrar tablon-nota-cerrar';
    cerrarBtn.setAttribute('data-ayuda-clave', 'cerrar');
    cerrarBtn.setAttribute('aria-label', 'Cerrar');
    cerrarBtn.textContent = '✕';
    cerrarBtn.onclick = cerrar;
    caja.appendChild(cerrarBtn);

    caja.appendChild(papel(n));
    fondo.appendChild(caja);

    var campo = caja.querySelector('textarea.campo');
    if (modo === 'edicion' && campo) campo.focus();
    else if (nuevo) cerrarBtn.focus();
  }

  I.abrirNota = abrir;
  I.cerrarNota = cerrar;
  I.pintarNotaAbierta = pintarNotaAbierta;
  I.notaAbiertaVisible = function () { return !!fondo; };
})();
