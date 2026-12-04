/* ============================================================
   refrescar.js — el botón «Refrescar» (fila 857, docs/857-BOTON-REFRESCAR.md).

   Al final del menú de la izquierda, encima de la línea de la sesión. Vuelve a leer de las
   carpetas los datos del centro y los asuntos, y repinta la pantalla que se está viendo, sin
   pasar por la pantalla de entrar, sin recargar la página y sin perder lo escrito
   (U.conservandoLoEscrito). No escribe nada en las carpetas. Con un guardado en marcha,
   espera a que termine. Si falla, un aviso en rojo y lo que se veía se queda como estaba.
   No pone la versión nueva de la aplicación.
   ============================================================ */
(function () {
  'use strict';
  var pie = document.querySelector('.lateral-pie');
  var usuario = document.getElementById('usuario-pie');
  if (!pie || !usuario) return;

  var boton = document.createElement('button');
  boton.type = 'button';
  boton.id = 'btn-refrescar';
  boton.className = 'refrescar-boton';
  boton.title = 'Vuelve a leer los datos y repinta esta pantalla, sin salir de la aplicación';
  boton.innerHTML = '<span class="refrescar-flecha" aria-hidden="true">↻</span><span class="refrescar-texto">Refrescar</span>';
  pie.insertBefore(boton, usuario);

  function texto(t) { boton.querySelector('.refrescar-texto').textContent = t; }
  function esperar(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  /* Un guardado en marcha se espera (hasta 30 s): leer a medias un fichero que se está escribiendo da lecturas falsas. */
  async function esperarGuardados() {
    var limite = Date.now() + 30000;
    while (window.ColaGuardado && ColaGuardado.hayGuardado() && Date.now() < limite) await esperar(100);
  }

  /* La ficha abierta se rehace con el asunto recién leído (el de antes ya no es el de la lista). */
  function repintarFicha() {
    var N = window.FichaNucleo;
    if (!N || !N.actual) return;
    if (N.modoActual === 'abierto') {
      var nuevo = (App.E.listaAbiertos || []).filter(function (a) { return a.nombre === N.actual.nombre; })[0];
      if (nuevo) N.actual = nuevo;
    } else {
      N.actual.ficha = App.E.registro.asuntos[N.actual.nombre] || N.actual.ficha;
    }
    if (N.pintar) N.pintar();
  }

  async function repintarLaPantalla() {
    var cual = window.Navegacion ? Navegacion.pantallaVisible() : '';
    var raiz = document.getElementById('pantalla-' + cual);
    var hacer = null;
    if (cual === 'asunto') hacer = repintarFicha;
    else if (cual === 'archivo') hacer = function () { return App.verArchivo && App.verArchivo(); };
    else if (cual === 'personas') hacer = function () { return App.pintarPersonas && App.pintarPersonas(); };
    else if (cual === 'herramientas') hacer = function () { return App.pintarHerramientas && App.pintarHerramientas(); };
    else if (cual === 'ajustes') hacer = function () {
      var p = App.pintarAjustes && App.pintarAjustes();
      if (App.avisarALosModulos) App.avisarALosModulos();
      return p;
    };
    /* Inicio ya se repinta con App.verAbiertos; «Nuevo asunto» y las demás no se tocan (no se pierde lo que se está rellenando). */
    if (!hacer) return;
    await U.conservandoLoEscrito(raiz, hacer);
  }

  var enMarcha = false;
  boton.onclick = async function () {
    if (enMarcha || !window.App || !App.E || !App.E.abiertos) return;
    enMarcha = true;
    boton.disabled = true;
    boton.classList.add('refrescando');
    texto('Refrescando…');
    var fin = window.Medidas ? Medidas.tiempo('refrescar') : function () {};
    try {
      await esperarGuardados();
      await App.cargarDatosDelCentro();
      await App.verAbiertos();
      await repintarLaPantalla();
      U.aviso('Refrescado', 'bueno');
    } catch (e) {
      U.aviso('No he podido refrescar: ' + U.mensajeDeError(e), 'malo');
    } finally {
      fin();
      enMarcha = false;
      boton.disabled = false;
      boton.classList.remove('refrescando');
      texto('Refrescar');
    }
  };
}());
