/* ============================================================
   notas-fijadas-ver.js — cómo se ve «Importante» (fila 867,
   docs/867-LO-IMPORTANTE-DEL-ASUNTO.md). Los datos y lo que hace
   cada botón, en js/notas-fijadas.js.
   - La franja amarilla con el título «Importante», debajo de la
     cabecera de la ficha (`#ficha-importante`): cada nota con su texto
     entero, quién la escribió y cuándo. Sin notas fijadas, no hay franja.
   - Con botones («Quitar de arriba», «+ Añadir») solo en un asunto
     abierto y para quien no es directivo; si no, sin botones.
   - La misma franja sin botones, arriba de la ventana de enviar un
     correo o un mensaje de Séneca (`html(a, { botones: false })`).
   - «Fijar arriba» / «Quitar de arriba» en cada nota escrita a mano del
     diario (`botonHtml`, lo llama js/registro-asunto.js).
   - La opción «Escribir algo importante…» del menú «⋯» de la cabecera,
     que solo se enseña mientras no hay franja.
   ============================================================ */
var NotasFijadasVer = (function () {

  function asuntoActual() { return window.FichaNucleo && FichaNucleo.actual; }

  function notaHtml(f, conBotones) {
    var n = f.nota;
    return '<div class="importante-nota" data-ref="' + U.escapar(f.ref) + '">' +
      '<div class="importante-texto">' + U.escapar(n.texto) + '</div>' +
      '<div class="importante-pie">' +
        '<span class="importante-quien">' + U.escapar(n.quien || '') + '</span>' +
        '<span class="importante-cuando">' + U.escapar(window.Notas ? Notas.cuando(n.cuando) : n.cuando) + '</span>' +
        (conBotones ? '<button type="button" class="boton importante-quitar" data-ref="' + U.escapar(f.ref) + '">Quitar de arriba</button>' : '') +
      '</div>' +
    '</div>';
  }

  /* La franja; '' si no hay nada fijado. `o.botones`: false para la de las ventanas de enviar. */
  function html(a, o) {
    var lista = NotasFijadas.fijadasDe(a);
    if (!lista.length) return '';
    var botones = !(o && o.botones === false) && NotasFijadas.sePuedeCambiar();
    return '<section class="importante-franja" aria-label="Importante">' +
      '<div class="importante-cabeza"><strong class="importante-titulo">Importante</strong>' +
        (botones ? '<button type="button" class="boton importante-anadir">+ Añadir</button>' : '') +
      '</div>' +
      lista.map(function (f) { return notaHtml(f, botones); }).join('') +
    '</section>';
  }

  function hayFranja(a) { return NotasFijadas.fijadasDe(a).length > 0; }

  /* «Escribir algo importante…» solo se enseña sin franja y si se puede escribir. */
  function sincronizarMenu() {
    var a = asuntoActual();
    var it = document.querySelector('.ficha-nombre [data-clave="escribir-importante"]');
    if (it) it.hidden = !(a && NotasFijadas.sePuedeCambiar() && !hayFranja(a));
  }

  /* Pinta (o vacía) la franja de la ficha abierta. */
  function pintarFranja(a) {
    var caja = document.getElementById('ficha-importante');
    if (!caja) return;
    caja.innerHTML = html(a || asuntoActual());
    sincronizarMenu();
  }

  /* El botón de una nota del diario; solo para las escritas a mano y abiertas (lo decide quien llama). */
  function botonHtml(nota) {
    var a = asuntoActual();
    if (!a || !nota || !NotasFijadas.sePuedeCambiar()) return '';
    var fijada = NotasFijadas.estaFijada(a, nota);
    return '<button type="button" class="boton nota-fijar" data-ref="' + U.escapar(NotasFijadas.refDe(nota)) + '">' +
      (fijada ? 'Quitar de arriba' : 'Fijar arriba') + '</button>';
  }

  function notaPorRef(a, ref) {
    var hallada = null;
    ((a.ficha && a.ficha.notas) || []).forEach(function (n) { if (n && NotasFijadas.refDe(n) === ref) hallada = n; });
    return hallada;
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target : null;
    if (!t) return;
    var a = asuntoActual();
    if (!a) return;
    var anadir = t.closest('.importante-anadir');
    if (anadir) { ev.preventDefault(); NotasFijadas.escribir(a); return; }
    var quitar = t.closest('.importante-quitar'), fijar = t.closest('.nota-fijar');
    var boton = quitar || fijar;
    if (!boton) return;
    ev.preventDefault();
    var nota = notaPorRef(a, boton.dataset.ref);
    if (!nota) return;
    var yaFijada = NotasFijadas.estaFijada(a, nota);
    boton.disabled = true;
    NotasFijadas.alternar(a, nota, !yaFijada);
  });

  return { html: html, pintarFranja: pintarFranja, botonHtml: botonHtml, sincronizarMenu: sincronizarMenu, hayFranja: hayFranja };
})();
window.NotasFijadasVer = NotasFijadasVer;
