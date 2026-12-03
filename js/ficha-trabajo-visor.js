/* ============================================================
   ficha-trabajo-visor.js — el documento abierto, en la columna central de
   la vista del asunto (22-oct-2026, fila 425; reformada el 29-nov-2026, fila 804,
   docs/804-VER-EL-DOCUMENTO-SIN-TAPAR-LOS-DATOS.md).

   El visor (`#visor-lateral`, js/visor.js) y el Word en grande
   (`#word-visor`, js/word-visor.js) cuelgan de <body>: uno es una columna
   fija a la derecha de la pantalla y el otro una capa a pantalla completa.
   Con la vista del asunto a la vista, este módulo los mete en `#trabajo-doc`,
   una columna central propia: la vista pasa a tres columnas (tareas · documento
   · bloques, con «Datos» abierto). «Cerrar el documento» (el botón que llevan
   los dos) lo cierra y la vista vuelve a las dos columnas. Fuera de la ficha son
   lo de siempre.

   - `ubicar()`: pone cada panel abierto donde toca (lo llaman el visor,
     el Word y la ficha al cambiar de pantalla).
   - «Solo el documento»: esconde las columnas de los lados (y «Ver tareas y
     datos» las devuelve).
   - Pantalla estrecha (se mide la ventana de la ficha, no la pantalla): las
     tareas pasan a una tira «Tareas» (por debajo de 1500 px) y los bloques a una
     tira «Datos» (por debajo de 1100 px); pulsarlas las abre por encima del
     documento, y se pliegan al pulsar otra vez la tira o fuera.
   - La fila del documento abierto, en «Documentos de la carpeta», sale marcada.
   - `soltar()`: los devuelve a <body> (antes de rehacer la ficha entera, y
     al imprimir, que esconde todo lo que no sea el Word).
   ============================================================ */
var FichaTrabajoVisor = (function () {

  var PANELES = ['visor-lateral', 'word-visor'];
  var ANCHO_TIRA_TAREAS = 1500;   /* por debajo, las tareas son una tira */
  var ANCHO_TIRA_DATOS = 1100;    /* por debajo, también los bloques */
  var habia = false;              /* ya había un documento a la vista en la columna central */
  var solo = false;               /* «Solo el documento» */
  var observada = null;           /* la lista de documentos que se vigila para repintar la marca */
  var medida = null;              /* la caja de columnas cuyo ancho se vigila */

  function $(id) { return document.getElementById(id); }

  function aQueLaVista() {
    var c = $('trabajo-columnas');
    return !!(c && c.offsetParent);
  }

  function abierto(p) { return !!p && !p.classList.contains('oculto'); }

  /* El botón «Solo el documento», en la barra de cada panel (se crea al colocarlo). */
  function botonSolo(p) {
    var b = p.querySelector('.boton-solo-doc');
    if (b) return b;
    var barra = p.querySelector('.visor-cabecera, .word-visor-barra');
    if (!barra) return null;
    b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton boton-solo-doc';
    b.setAttribute('data-ayuda-clave', 'solo-el-documento');
    b.onclick = function () { solo = !solo; ubicar(); };
    var delante = barra.querySelector('.visor-botones, .word-visor-botones');
    barra.insertBefore(b, delante || null);
    return b;
  }

  function nombreAbierto() {
    if (abierto($('word-visor')) && window.WordVisor && WordVisor.nombre) return WordVisor.nombre();
    if (abierto($('visor-lateral')) && window.Visor && Visor.nombreAbierto) return Visor.nombreAbierto();
    return '';
  }

  /* La fila del documento abierto, marcada en «Documentos de la carpeta». */
  function marcarFila() {
    var caja = $('ficha-documentos');
    if (!caja) return;
    var nombre = habia ? nombreAbierto() : '';
    Array.prototype.forEach.call(caja.querySelectorAll('.ficha-documento-fila'), function (f) {
      f.classList.toggle('documento-abierto', !!nombre && f.dataset.doc === nombre);
    });
    if (caja !== observada) {
      observada = caja;
      new MutationObserver(function () { marcarFila(); }).observe(caja, { childList: true });
    }
  }

  /* Tiras según el ancho de la ficha. */
  function medir() {
    var c = $('trabajo-columnas');
    if (!c) return;
    if (c !== medida && window.ResizeObserver) {   /* el ancho se asienta después de colocar el documento: se mide también cuando cambia */
      medida = c;
      new ResizeObserver(function () { medir(); }).observe(c);
    }
    var ancho = c.clientWidth;
    var tiraIzq = ancho < ANCHO_TIRA_TAREAS, tiraDer = ancho < ANCHO_TIRA_DATOS;
    c.classList.toggle('tira-izq', tiraIzq);
    c.classList.toggle('tira-der', tiraDer);
    if (!tiraIzq) plegarTira('izq');
    if (!tiraDer) plegarTira('der');
  }

  function plegarTira(lado) {
    var c = $('trabajo-columnas');
    if (!c) return;
    c.classList.remove(lado + '-abierta');
    var t = $('trabajo-tira-' + lado);
    if (t) t.setAttribute('aria-expanded', 'false');
  }

  function alternarTira(lado) {
    var c = $('trabajo-columnas');
    if (!c) return;
    var abre = !c.classList.contains(lado + '-abierta');
    plegarTira('izq'); plegarTira('der');
    if (abre) {
      c.classList.add(lado + '-abierta');
      var t = $('trabajo-tira-' + lado);
      if (t) t.setAttribute('aria-expanded', 'true');
    }
  }

  function ubicar() {
    var col = $('trabajo-doc');
    var cols = $('trabajo-columnas');
    var aqui = aQueLaVista();
    var hay = false;
    PANELES.forEach(function (id) {
      var p = $(id);
      if (!p) return;
      var dentro = !!col && col.contains(p);
      if (abierto(p) && aqui && col) {
        if (!dentro) col.appendChild(p);
        p.classList.add('en-trabajo');
        hay = true;
      } else if (dentro) {
        document.body.appendChild(p);
        p.classList.remove('en-trabajo');
      } else if (p.classList.contains('en-trabajo')) {
        p.classList.remove('en-trabajo');
      }
    });
    if (!hay) solo = false;
    if (hay && !habia && window.FichaTarjetas && FichaTarjetas.abrir) FichaTarjetas.abrir('datos');   /* «Datos» a la vista, sin tocar los demás bloques */
    habia = hay;
    if (cols) {
      cols.classList.toggle('con-doc', hay);
      cols.classList.toggle('solo-doc', hay && solo);
      if (!hay) { plegarTira('izq'); plegarTira('der'); }
    }
    PANELES.forEach(function (id) {
      var p = $(id);
      var b = p && p.classList.contains('en-trabajo') ? botonSolo(p) : null;
      if (b) b.textContent = solo ? 'Ver tareas y datos' : 'Solo el documento';
    });
    document.body.classList.toggle('visor-en-trabajo', hay);
    medir();
    marcarFila();
    if (window.FichaTarjetas && FichaTarjetas.ajustarAlto) FichaTarjetas.ajustarAlto();
    /* El ancho de la ficha se asienta un instante después de colocar el documento: se vuelve a medir con la página ya compuesta. */
    if (hay && window.requestAnimationFrame) requestAnimationFrame(function () { medir(); if (window.FichaTarjetas && FichaTarjetas.ajustarAlto) FichaTarjetas.ajustarAlto(); });
  }

  /* Un solo documento en la columna central: al abrir uno, se cierra el otro (el PDF o imagen si entra un Word, y al revés). */
  function alAbrir(quien) {
    var otro = quien === 'word-visor' ? $('visor-lateral') : quien === 'visor-lateral' ? $('word-visor') : null;
    if (otro && abierto(otro) && otro.classList.contains('en-trabajo')) {
      if (otro.id === 'word-visor' && window.WordVisor) WordVisor.cerrar();
      else if (window.Visor) Visor.cerrar();
    }
    ubicar();
  }

  /* Se conserva por quien lo llamaba al cambiar de pestaña a mano; ya no hay nada que olvidar. */
  function olvidar() {}

  function soltar() {
    PANELES.forEach(function (id) {
      var p = $(id);
      if (p && p.parentNode !== document.body) document.body.appendChild(p);
      if (p) p.classList.remove('en-trabajo');
    });
    var c = $('trabajo-columnas');
    if (c) c.classList.remove('con-doc', 'solo-doc');
    habia = false;
    document.body.classList.remove('visor-en-trabajo');
  }

  /* Las tiras, y plegarlas al pulsar fuera. */
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('#trabajo-tira-izq, #trabajo-tira-der') : null;
    if (t) { alternarTira(t.id === 'trabajo-tira-izq' ? 'izq' : 'der'); return; }
    var c = $('trabajo-columnas');
    if (!c || !(c.classList.contains('izq-abierta') || c.classList.contains('der-abierta'))) return;
    /* Solo cuenta el panel que está abierto por encima del documento: pulsar en el otro lado lo pliega. */
    var abierto = c.classList.contains('izq-abierta') ? '#trabajo-izq' : '';
    if (c.classList.contains('der-abierta')) abierto += (abierto ? ', ' : '') + '#trabajo-der';
    if (ev.target.closest && ev.target.closest(abierto + ', #capa, .capa')) return;
    plegarTira('izq'); plegarTira('der');
  });
  window.addEventListener('resize', function () { medir(); });
  /* Pulsar dentro del PDF (un marco aparte) no llega a la página: se nota porque la ventana pierde el foco. */
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var f = document.activeElement;
      if (f && f.tagName === 'IFRAME' && f.closest && f.closest('#trabajo-doc')) { plegarTira('izq'); plegarTira('der'); }
    }, 0);
  });

  /* Al salir de la ficha (otra pantalla), lo que estaba en la columna vuelve a <body>: el documento no se esconde con la
     ficha, sigue al lado, como siempre. */
  var pantalla = $('pantalla-asunto');
  if (pantalla) new MutationObserver(function () { ubicar(); }).observe(pantalla, { attributes: true, attributeFilter: ['class'] });

  /* Imprimir un Word esconde todo lo que no cuelga de <body> (css/word-visor.css). */
  window.addEventListener('beforeprint', soltar);
  window.addEventListener('afterprint', function () { ubicar(); });

  return { ubicar: ubicar, alAbrir: alAbrir, soltar: soltar, olvidar: olvidar };
})();
window.FichaTrabajoVisor = FichaTrabajoVisor;
