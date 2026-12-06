/* ============================================================
   tablon-mas.js — el cuadro «Más» de la nota nueva y las casillas con
   nombre que comparte con «Cambiar» (fila 815,
   docs/815-TABLON-MAS-COMODO.md).

   Escribir una nota ya no despliega nada debajo de la línea: al final
   de ella hay un botón «Más» que abre un cuadro que flota por encima de
   la página (como el de los avisos de Inicio), con «Día», «Hora»,
   «Avisar», «Solo para mí», «Color» y «Pegar la nota». El cuadro cuelga
   de <body>, no de #tablon ni de #pantalla-abiertos: no lo destruyen los
   repintados de Inicio (docs/TABLON-NO-SE-BORRA.md). Lo elegido en él
   se guarda en el borrador (`I.S.borrador*`), que es lo que lee
   `pegarNota`. Se cierra al pegar la nota, con Esc, al pulsar fuera y al
   encogerse la cabecera fija.

   `camposMas` dibuja las mismas casillas, con su nombre, para la nota
   que se está cambiando (js/tablon-nota-abierta.js, js/tablon-compacto.js).
   Se carga junto a los demás trozos del tablón.
   ============================================================ */
var TablonCompactoNucleo = TablonCompactoNucleo || {};
(function () {

  var I = TablonCompactoNucleo;
  I.S = I.S || {};
  var COLORES = I.COLORES;
  function $() { return I.$.apply(this, arguments); }
  function casillaSoloParaMi() { return I.casillaSoloParaMi.apply(this, arguments); }
  function pegarNota() { return I.pegarNota.apply(this, arguments); }

  var panel = null;
  var vigilante = null;

  function avisosDeWindowsApagados() {
    return typeof Notification !== 'undefined' && Notification.permission === 'denied';
  }

  /* ---------- las casillas con su nombre ----------

     `pre`: 'tablon' (la nota nueva) o 'papel' (la que se cambia): los ids
     son `<pre>-para`, `<pre>-hora`, `<pre>-antes` y `<pre>-solo-mia`.
     `v`: {dia, hora, antes, privada, color}. `alCambiar(valores)` se llama
     con cada cambio. `.valores()` devuelve lo que hay puesto. */
  function camposMas(pre, v, alCambiar) {
    var caja = document.createElement('div');
    caja.className = 'tablon-mas-campos';
    var est = {
      dia: v.dia || '', privada: !!v.privada,
      color: COLORES.indexOf(v.color) === -1 ? 'amarillo' : v.color
    };
    var horaCtl = null;

    function valores() {
      var h = horaCtl ? horaCtl.valores() : { hora: '', antes: 0 };
      return {
        dia: est.dia, hora: est.dia ? h.hora : '', antes: h.antes,
        privada: est.privada, color: est.color
      };
    }
    var aviso = null;   /* «Los avisos de Windows están desactivados…» */
    function avisar() {
      if (aviso) aviso.hidden = !avisosDeWindowsApagados() || !valores().hora;
      if (alCambiar) alCambiar(valores());
    }

    var dia = document.createElement('label');
    dia.className = 'tablon-mas-campo';
    var rotuloDia = document.createElement('span');
    rotuloDia.textContent = 'Día';
    dia.appendChild(rotuloDia);
    var para = document.createElement('input');
    para.type = 'date';
    para.id = pre + '-para';
    para.className = 'campo tablon-fecha';
    para.setAttribute('data-ayuda-clave', 'para-que-dia-es-si-tiene');
    para.value = est.dia;
    dia.appendChild(para);
    caja.appendChild(dia);

    horaCtl = TablonHora.controles(pre + '-hora', pre + '-antes', v.hora || '', typeof v.antes === 'number' && v.hora ? v.antes : null, function () {
      avisar();
    });
    horaCtl.fijarFecha(est.dia);
    caja.appendChild(horaCtl);

    para.onchange = para.oninput = function () {
      est.dia = para.value;
      horaCtl.fijarFecha(para.value);
      avisar();
    };

    aviso = document.createElement('div');
    aviso.className = 'tablon-mas-windows';
    aviso.textContent = 'Los avisos de Windows están desactivados en este ordenador';
    aviso.hidden = !avisosDeWindowsApagados() || !valores().hora;
    caja.appendChild(aviso);

    caja.appendChild(casillaSoloParaMi(pre + '-solo-mia', est.privada, function (valor) {
      est.privada = valor;
      avisar();
    }));

    var color = document.createElement('div');
    color.className = 'tablon-mas-campo';
    var rotuloColor = document.createElement('span');
    rotuloColor.textContent = 'Color';
    color.appendChild(rotuloColor);
    var colores = document.createElement('div');
    colores.className = 'tablon-colores';
    colores.setAttribute('role', 'group');
    colores.setAttribute('aria-label', 'Color');
    COLORES.forEach(function (col) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tablon-color color-' + col + (col === est.color ? ' elegido' : '');
      b.title = 'Color ' + col;
      b.setAttribute('aria-label', 'Color ' + col);
      b.setAttribute('aria-pressed', col === est.color ? 'true' : 'false');
      b.onclick = function () {
        est.color = col;
        Array.prototype.forEach.call(colores.children, function (x) {
          var es = x === b;
          x.classList.toggle('elegido', es);
          x.setAttribute('aria-pressed', es ? 'true' : 'false');
        });
        avisar();
      };
      colores.appendChild(b);
    });
    color.appendChild(colores);
    caja.appendChild(color);

    caja.valores = valores;
    return caja;
  }

  /* ---------- el cuadro flotante ---------- */

  function boton() { return $('tablon-mas'); }

  function estaAbierto() { return !!panel; }

  /* Debajo del botón «Más», alineado a su derecha, sin salirse de la ventana. */
  function colocar() {
    var b = boton();
    if (!panel || !b) return;
    var r = b.getBoundingClientRect();
    panel.style.maxHeight = '';
    var arriba = Math.round(r.bottom + 6);
    panel.style.top = arriba + 'px';
    panel.style.maxHeight = Math.max(160, Math.floor(window.innerHeight - arriba - 12)) + 'px';
    var ancho = panel.offsetWidth;
    var izq = Math.min(Math.max(8, Math.round(r.right - ancho)), Math.max(8, window.innerWidth - ancho - 8));
    panel.style.left = izq + 'px';
  }

  function marcarBoton() {
    var b = boton();
    if (!b) return;
    b.setAttribute('aria-expanded', panel ? 'true' : 'false');
    b.classList.toggle('con-datos', !!(I.S.borradorFecha || I.S.soloParaMi));
  }

  function abrir() {
    if (panel) return;
    panel = document.createElement('div');
    panel.id = 'tablon-mas-panel';
    panel.className = 'tablon-mas-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Más opciones de la nota');

    var campos = camposMas('tablon', {
      dia: I.S.borradorFecha, hora: I.S.borradorHora, antes: I.S.borradorAntes,
      privada: I.S.soloParaMi, color: I.S.colorElegido
    }, function (v) {
      I.S.borradorFecha = v.dia;
      I.S.borradorHora = v.hora;
      I.S.borradorAntes = v.antes;
      I.S.soloParaMi = v.privada;
      I.S.colorElegido = v.color;
      marcarBoton();
    });
    panel.appendChild(campos);

    var pegar = document.createElement('button');
    pegar.type = 'button';
    pegar.id = 'tablon-pegar';
    pegar.className = 'boton boton-principal tablon-pegar';
    pegar.textContent = 'Pegar la nota';
    pegar.onclick = function () { pegarNota(); };
    panel.appendChild(pegar);

    document.body.appendChild(panel);
    I.S.masAbierto = true;
    colocar();
    marcarBoton();
    document.addEventListener('mousedown', fuera, true);
    document.addEventListener('keydown', escape, true);
    window.addEventListener('resize', colocar);
    var cab = document.querySelector('#pantalla-abiertos > header.cabecera');
    if (cab && window.MutationObserver) {
      vigilante = new MutationObserver(function () { if (cab.classList.contains('encogida')) cerrar(); });
      vigilante.observe(cab, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function cerrar() {
    if (!panel) return;
    if (panel.parentNode) panel.parentNode.removeChild(panel);
    panel = null;
    I.S.masAbierto = false;
    document.removeEventListener('mousedown', fuera, true);
    document.removeEventListener('keydown', escape, true);
    window.removeEventListener('resize', colocar);
    if (vigilante) { vigilante.disconnect(); vigilante = null; }
    marcarBoton();
  }

  function alternar() { if (panel) cerrar(); else abrir(); }

  function fuera(ev) {
    if (!panel || panel.contains(ev.target)) return;
    if (ev.target.closest && ev.target.closest('#tablon-mas')) return;   /* el propio botón lo alterna */
    cerrar();
  }

  function escape(ev) {
    if (ev.key !== 'Escape' || !panel) return;
    ev.preventDefault();
    ev.stopPropagation();
    cerrar();
  }

  /* Tras cada repintado del tablón el botón es otro: se vuelve a colocar el cuadro. Si ya no hay botón
     (el tablón se plegó, se salió de Inicio), el cuadro se cierra. */
  function reanclar() {
    if (!panel) { marcarBoton(); return; }
    if (!boton()) { cerrar(); return; }
    colocar();
    marcarBoton();
  }

  I.camposMas = camposMas;
  I.abrirMas = abrir;
  I.cerrarMas = cerrar;
  I.alternarMas = alternar;
  I.masEstaAbierto = estaAbierto;
  I.reanclarMas = reanclar;
  I.marcarMas = marcarBoton;
})();
