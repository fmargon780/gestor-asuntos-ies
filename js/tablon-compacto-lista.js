/* ============================================================
   tablon-compacto-lista.js — las notas en lista, la cabecera plegada y la casilla «solo para mí» (fila 536: trozo de js/tablon-compacto.js, que sigue
   siendo el que explica el conjunto; mismas funciones, solo cambian de
   fichero). Se carga antes de js/tablon-compacto.js.
   ============================================================ */
var TablonCompactoNucleo = TablonCompactoNucleo || {};
(function () {

  var I = TablonCompactoNucleo;
  I.S = I.S || {};
  function alternarPliegue() { return I.alternarPliegue.apply(this, arguments); }
  function legible() { return I.legible.apply(this, arguments); }
  function urgencia() { return I.urgencia.apply(this, arguments); }
  function alternarTodas() { return I.alternarTodas.apply(this, arguments); }
  function pintar() { return I.pintar.apply(this, arguments); }
  function marcarHecha() { return I.marcarHecha.apply(this, arguments); }

  /* ---------- cada fila compacta ----------

     Fila 815 (docs/815-TABLON-MAS-COMODO.md): delante, una casilla («Hecha»,
     con un clic); el texto, hasta tres renglones (css/tablon.css) y, debajo,
     en pequeño, quién la escribió y cuándo. Pulsar la nota la abre entera
     en su cuadro (js/tablon-nota-abierta.js), con «Hecha», «Cambiar»,
     «A asunto» y «Borrar» a la vista: ya no hay menú ⋮. */
  function filaCompacta(n) {
    var fila = document.createElement('div');
    fila.className = 'tablon-fila-compacta color-' + n.color + (n.hecha ? ' tablon-fila-hecha' : '');
    fila.dataset.nota = n.id;
    fila.tabIndex = 0;
    fila.setAttribute('role', 'button');
    fila.setAttribute('aria-label', 'Abrir la nota: ' + String(n.texto).replace(/\s+/g, ' ').slice(0, 60));

    var casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.className = 'tablon-fila-compacta-casilla';
    casilla.checked = !!n.hecha;
    casilla.title = n.hecha ? 'Hecha: pulsa para devolverla al tablón' : 'Hecha';
    casilla.setAttribute('aria-label', n.hecha ? 'Hecha (devolverla al tablón)' : 'Hecha');
    casilla.onchange = function () { if (casilla.checked) marcarHecha(n); else I.devolverNota(n); };
    fila.appendChild(casilla);

    var cuerpo = document.createElement('div');
    cuerpo.className = 'tablon-fila-compacta-cuerpo';

    if (n.para || n.privada) {
      var cab = document.createElement('div');
      cab.className = 'tablon-fila-compacta-cab';
      if (n.para) {
        var u = urgencia(n);
        var marca = document.createElement('span');
        marca.className = 'tablon-fila-compacta-fecha' + (u === 0 ? ' papel-atrasada' : (u === 1 ? ' papel-hoy' : ''));
        marca.textContent = u === 0 ? 'Atrasada' : (u === 1 ? 'Hoy' : legible(n.para));
        /* Fila 372: con hora, relojito y hora; pasada, en gris y sin «Atrasada». */
        if (n.hora) {
          marca.textContent = TablonHora.marca(n);
          marca.className = 'tablon-fila-compacta-fecha' + (TablonHora.pasada(n) ? ' tablon-pasada' : (u === 1 ? ' papel-hoy' : ''));
        }
        cab.appendChild(marca);
      }
      if (n.privada) {
        var candado = document.createElement('span');
        candado.className = 'tablon-fila-compacta-privada';
        candado.setAttribute('data-ayuda-clave', 'solo-para-mi');
        candado.textContent = '🔒';
        cab.appendChild(candado);
      }
      cuerpo.appendChild(cab);
    }

    var texto = document.createElement('div');
    texto.className = 'tablon-fila-compacta-texto';
    texto.textContent = n.texto;
    cuerpo.appendChild(texto);

    var quien = I.cuandoTexto(n);
    if (quien) {
      var pie = document.createElement('div');
      pie.className = 'tablon-fila-compacta-quien';
      pie.textContent = quien;
      cuerpo.appendChild(pie);
    }
    fila.appendChild(cuerpo);

    fila.onclick = function (ev) {
      if (ev.target.closest('input, button, label')) return;
      I.abrirNota(n.id);
    };
    fila.onkeydown = function (ev) {
      if (ev.target !== fila || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      ev.preventDefault();
      I.abrirNota(n.id);
    };
    return fila;
  }

  /* ---------- la lista entera, por encima de la página ---------- */

  function overlayTodas(pendientes, hechas) {
    var ov = document.createElement('div');
    ov.className = 'tablon-overlay';

    var cab = document.createElement('div');
    cab.className = 'tablon-overlay-cabecera';
    var titulo = document.createElement('span');
    titulo.className = 'tablon-titulo';
    titulo.textContent = 'Tablón';
    cab.appendChild(titulo);
    var cerrar = document.createElement('button');
    cerrar.type = 'button';
    cerrar.className = 'tablon-overlay-cerrar';
    cerrar.setAttribute('data-ayuda-clave', 'cerrar');
    cerrar.setAttribute('aria-label', 'Cerrar');
    cerrar.textContent = '✕';
    cerrar.onclick = alternarTodas;
    cab.appendChild(cerrar);
    ov.appendChild(cab);

    if (!pendientes.length) {
      var vacio = document.createElement('div');
      vacio.className = 'tablon-vacio';
      vacio.textContent = 'Sin notas pendientes.';
      ov.appendChild(vacio);
    } else {
      pendientes.forEach(function (n) { ov.appendChild(filaCompacta(n)); });
    }

    if (hechas.length) {
      var ver = document.createElement('button');
      ver.type = 'button';
      ver.className = 'enlace tablon-ver-hechas';
      ver.textContent = I.S.verHechas
        ? 'Esconder las hechas (' + hechas.length + ')'
        : 'Ver las hechas (' + hechas.length + ')';
      ver.onclick = function () { I.S.verHechas = !I.S.verHechas; pintar(); };
      ov.appendChild(ver);
      if (I.S.verHechas) {
        hechas.slice().reverse().forEach(function (n) { ov.appendChild(filaCompacta(n)); });
      }
    }
    return ov;
  }

  function cabecera(cuantas) {
    var h = document.createElement('div');
    h.className = 'tablon-cabecera';
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'tablon-pliega';
    b.className = 'tablon-pliega';
    b.setAttribute('data-ayuda-clave', 'plegar-el-tablon');
    b.setAttribute('aria-expanded', 'true');
    b.innerHTML = '<span class="tablon-titulo">Tablón</span>' +
                  '<span class="cuenta-lista">' + cuantas + '</span><span>▾</span>';
    b.onclick = alternarPliegue;
    h.appendChild(b);
    return h;
  }

  /* La línea de cuando está plegado: «Tablón (N) ▸» y el texto, recortado,
     de la nota pendiente más reciente (la de creación más nueva) que ve
     este usuario. */
  function lineaPlegada(pendientes) {
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'tablon-plegado';
    b.className = 'tablon-plegado';
    b.setAttribute('aria-expanded', 'false');
    var mas = null;
    pendientes.forEach(function (n) {
      if (!mas || (n.creado || '') > (mas.creado || '')) mas = n;
    });
    var t = document.createElement('span');
    t.className = 'tablon-titulo';
    t.textContent = 'Tablón (' + pendientes.length + ') ▸';
    b.appendChild(t);
    if (mas) {
      var x = document.createElement('span');
      x.className = 'tablon-plegado-texto';
      x.textContent = String(mas.texto).replace(/\s+/g, ' ');
      b.appendChild(x);
    }
    b.onclick = alternarPliegue;
    return b;
  }

  /* ---------- escribir una nota ---------- */

  /* La casilla de "Solo para mí". Se usa en dos sitios: al escribir una
     nota nueva y al cambiar una que ya está puesta. */
  function casillaSoloParaMi(id, marcada, alCambiar) {
    var etiqueta = document.createElement('label');
    etiqueta.className = 'tablon-solo-mia';
    etiqueta.setAttribute('data-ayuda-clave', 'la-veras-solo-tu-en-este');

    var casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.id = id;
    casilla.checked = !!marcada;
    if (alCambiar) casilla.onchange = function () { alCambiar(casilla.checked); };
    etiqueta.appendChild(casilla);

    var texto = document.createElement('span');
    texto.textContent = 'Solo para mí';
    etiqueta.appendChild(texto);
    return etiqueta;
  }

  I.filaCompacta = filaCompacta;
  I.overlayTodas = overlayTodas;
  I.cabecera = cabecera;
  I.lineaPlegada = lineaPlegada;
  I.casillaSoloParaMi = casillaSoloParaMi;
})();
