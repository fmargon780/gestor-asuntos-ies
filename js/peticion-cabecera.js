/* ============================================================
   peticion-cabecera.js — «Apuntar petición de palabra» desde la cabecera del asunto (fila 990, docs/990-PETICION-DESDE-LA-CABECERA.md;
   tema 989; ventana de la fila 988 en js/peticion-ventana.js, «¿Es de una tarea?» en js/peticion-tarea.js).

   - El botón: un bocadillo 💬 de un solo color, sin texto («Apuntar petición de palabra» al pasar el ratón), a la derecha del teléfono
     y antes de «Ruta», en los dos moldes de asunto. En «solo consulta» se ve y no apunta nada. Un solo oyente en el documento.
   - `PeticionCabecera.apuntar(a, r, o)`: lo que se hace al pulsar «Apuntar». `r`: { fecha, hora, aQuien, nota, tarea: { h, g } | null }.
     · Con una tarea de la acción «Recibir una petición de palabra» sin hacer: la tarea queda hecha con su línea verde y su línea en el
       Registro, exactamente como desde su botón «Apuntar la petición» (js/acciones-sin-documento.js › TareaHecha.aplicar).
     · En cualquier otro caso (sin tarea, otra tarea, o esa misma ya hecha): una sola línea en el Registro del asunto,
       «Petición de <persona> · <día hora> · <quién la apunta> · <lo que pidió> [· tarea: <frase>]», con el día y la hora escritos en la
       ventana (`cuando` de la nota), sin marcar nada.
     `o` ({ cuando (ISO), quien, id }) pone el momento y la persona que la apuntó cuando se lleva a un asunto una petición de Inicio (fila 991).
     Si el asunto se ha cerrado, lanza AsuntoCerrado antes de escribir nada.
   Una petición apuntada no se corrige ni se borra desde aquí.
   ============================================================ */
var PeticionCabecera = (function () {

  var ICONO = '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="display:block">' +
    '<path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-4.3 3.6A.8.8 0 0 1 3.4 21V18H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/></svg>';
  var TEXTO = 'Apuntar petición de palabra';

  function consulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  /* El botón de la cabecera del asunto (se ve siempre). */
  function boton() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton ll-boton pc-boton-cabecera';   /* sin «ll-boton-cabecera»: ese lo atiende el oyente de las llamadas */
    b.title = TEXTO;
    b.setAttribute('aria-label', TEXTO);
    b.innerHTML = ICONO;
    if (consulta()) { b.disabled = true; b.setAttribute('data-motivo-clave', 'consulta'); }
    return b;
  }

  function momento(r) { return window.TareaHecha ? TareaHecha.fechaLarga(r.fecha) + (r.hora ? ' ' + r.hora : '') : ''; }

  /* La línea del Registro: «Petición de María López (madre) · 15-dic-2026 10:40 · Francisco · cambiar el teléfono · tarea: Recibir la petición». */
  function textoDe(r, quien, tareaTexto) {
    var cuando = r.fecha ? momento(r) : '';
    return [r.aQuien ? 'Petición de ' + r.aQuien : 'Petición de palabra', cuando, quien, r.nota, tareaTexto ? 'tarea: ' + tareaTexto : ''].filter(Boolean).join(' · ');
  }

  /* ¿La tarea es de la acción «Recibir una petición de palabra»? */
  function esDePeticion(a, g) {
    try { return !!(g && window.AccionesSinDocumento && AccionesSinDocumento.esDeVentana(g) && AccionesSinDocumento.comoTarea(a, g).accion === 'peticion'); }
    catch (e) { return false; }
  }

  /* Escribe la petición. Devuelve { marcada: bool }. */
  async function apuntar(a, r, o) {
    o = o || {};
    r = r || {};
    await App.comprobarNoCerrado(a.nombre);   /* AsuntoCerrado: nada se escribe */
    var tarea = r.tarea || null;
    var quien = o.quien || (window.Llamadas ? Llamadas.quien() : '');
    if (tarea && !tarea.g.hecho && esDePeticion(a, tarea.g)) {
      var t = AccionesSinDocumento.comoTarea(a, tarea.g);
      await TareaHecha.aplicar(a, tarea.h, t, 'peticion', { fecha: r.fecha, hora: r.hora, aQuien: r.aQuien, nota: r.nota }, { enLaLibreta: true, quien: o.quien });
      if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, tarea.h, tarea.g, true);   /* como el botón: la última tarea pasa el asunto a Por liquidar */
      return { marcada: true };
    }
    var cuando = o.cuando || (window.Llamadas && Llamadas.isoDe(r.fecha, r.hora)) || new Date().toISOString();
    var nota = { texto: textoDe(r, quien, tarea ? tarea.g.texto : ''), quien: quien, cuando: cuando, auto: true,
      peticion: { persona: r.aQuien || '', nota: r.nota || '', tarea: tarea ? tarea.g.id : '', id: o.id || '' } };
    await window.Gestor.anotarLista(a.nombre, 'notas', { anadir: [nota], extra: { notaEl: U.ahora(), notaPor: quien } });
    return { marcada: false };
  }

  function repintar(a) {
    if (window.Llamadas && Llamadas.repintar) Llamadas.repintar(a);
    if (window.AsuntoSinHitos && AsuntoSinHitos.repintar) { try { AsuntoSinHitos.repintar(); } catch (e) { /* solo pintar */ } }
  }

  /* El aviso verde de después de apuntar. */
  function avisoDe(marcada) { return marcada ? 'Petición de palabra apuntada y tarea marcada.' : 'Petición de palabra apuntada.'; }

  /* Pulsar el botón: la ventana, y al «Apuntar» la escritura. El aviso verde y el repintado, cuando se cierra. */
  async function abrirDeCabecera(a) {
    if (consulta() || !window.PeticionVentana) return;
    var res = { marcada: false };
    var r = await PeticionVentana.abrir(a, null, null, { cabecera: true, guardar: async function (x) { res = await apuntar(a, x); } });
    if (!r) return;
    U.aviso(avisoDe(res.marcada), 'bueno');
    repintar(a);
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.pc-boton-cabecera:not([disabled])') : null;
    var a = window.FichaNucleo && FichaNucleo.actual;
    if (b && a) { ev.preventDefault(); abrirDeCabecera(a); }
  });

  return { ICONO: ICONO, TEXTO: TEXTO, boton: boton, apuntar: apuntar, textoDe: textoDe, esDePeticion: esDePeticion, avisoDe: avisoDe, repintar: repintar, abrirDeCabecera: abrirDeCabecera };
})();
window.PeticionCabecera = PeticionCabecera;
