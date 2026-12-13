/* ============================================================
   acciones-datos.js — «Rellenar datos del asunto» y «Comprobar» en la tarea de la guía de un asunto de lista de tareas
   (fila 944, docs/944-RELLENAR-DATOS-Y-COMPROBAR.md; las preguntas de la guía, en js/acciones-datos-editor.js).

   · Rellenar: bajo la frase de la tarea salen los datos elegidos para rellenarlos ahí mismo (un dato con respuestas fijas, su
     desplegable; uno libre, su casilla: son los controles de «Datos del asunto», js/datos-del-asunto-vista.js). Lo rellenado es
     el dato del asunto. La tarea se marca sola cuando todos tienen valor (se rellenen aquí o desde otro sitio) y, una vez hecha,
     vaciar un dato no la desmarca. Línea verde: «✔ Motivo: Traslado · 12-dic-2026 · Francisco».
   · Comprobar: la tarea sin hacer enseña los datos elegidos con su valor de este asunto («(sin dato)» donde no hay) y dos botones:
     «Está bien» (hecha, «✔ Comprobado») y «Falta algo» (pide la nota; sigue sin hacer, en rojo, con «Falta: …»). Las dos cosas van al
     Registro. Los botones, la nota y las líneas son los de las tareas de Comprobar de los asuntos con hitos (js/tarea-hecha.js).
   Nada del centro en el código: los datos se leen de la aplicación.
   ============================================================ */
var AccionesDatos = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t == null ? '' : t)); }
  function GE() { return window.AsuntoGuiaEncendida; }

  /* 'rellenar' | 'comprobar' | '' para la tarea del asunto; solo si su acción ya tiene contestada la pregunta. */
  function tipoDe(g) {
    var ay = g && g.ayuda;
    if (!ay || !window.AyudasTarea || AyudasTarea.falta(ay)) return '';
    return AyudasTarea.datosDe(ay);
  }
  function nombresDe(g) { var ay = g.ayuda, l = ay && (ay.datos || ay.ver); return Array.isArray(l) ? l.filter(function (n) { return n !== AyudasTarea.NINGUNO; }) : []; }

  /* La tarea como la entienden los botones y la nota de «Comprobar» de las tareas con hitos. */
  function comoTarea(g) { return Object.assign({}, g, { accion: 'comprobar' }); }

  function valoresDe(a) { return Plantillas.valoresDeAsunto(a, { conLoQueFalta: false }); }

  /* Los datos de la tarea Rellenar con lo que tienen ahora en este asunto: [{ nombre, valor, falta, info }]. */
  async function datosDeRellenar(a, nombres) {
    var valores = await valoresDe(a);
    return DatosDePlantilla.datosDeTextos(nombres.map(function (n) { return '{si: ' + n + '=x}'; }), valores, a);
  }

  /* «DNI: 12345678Z · Fecha de nacimiento: (sin dato)» para los datos de Comprobar. */
  async function lineaDeDatos(a, nombres) {
    var cat = await AccionesDatosEditor.leerCatalogo(), valores = await valoresDe(a);
    return nombres.map(function (n) {
      var c = cat.filter(function (x) { return norm(x.nombre) === norm(n); })[0], v = '';
      if (c) { var r = Plantillas.rellenar(c.marca, valores); v = r.faltan.length ? '' : String(r.texto || '').trim(); }
      return n + ': ' + (v || '(sin dato)');
    }).join(' · ');
  }

  /* ---------- lo que se pinta ---------- */

  /* El hueco bajo la frase de la tarea (se rellena al engancharlo, porque leer los datos es asíncrono). */
  function cajaHTML(g, a) {
    var tipo = tipoDe(g);
    if (!tipo || g.noaplica) return '';
    if (tipo === 'rellenar') {
      if (g.hecho) return g.hechoCon && g.hechoCon.texto ? '<div class="guion-hecha-linea ay-hecha-linea">' + esc(g.hechoCon.texto) + '</div>' : '';
      return '<div class="ad-caja" data-ad="rellenar"></div>';
    }
    if (g.hecho) return window.TareaHecha ? TareaHecha.lineaHTML(comoTarea(g)) : '';
    return '<div class="ad-caja ad-comprobar" data-ad="comprobar"></div>' + (window.TareaHecha ? TareaHecha.lineaHTML(comoTarea(g)) : '');
  }

  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  /* Rellena el hueco de la tarea `g` (dentro de `el`) y engancha sus controles. */
  async function montar(el, a, h, g, guardar) {
    var caja = el.querySelector('.ad-caja');
    if (!caja) return;
    var tipo = caja.dataset.ad, nombres = nombresDe(g);
    if (tipo === 'rellenar') {
      var ds = await datosDeRellenar(a, nombres);
      if (!caja.isConnected) return;
      var html = '<div class="dap" data-prefijo="ad-' + esc(g.id) + '">' + ds.map(function (d, i) { return filaDe(a, d, g.id, i); }).join('') + '</div>';
      U.conservandoLoEscrito(caja, function () { caja.innerHTML = html; });
      DatosDelAsuntoVista.enganchar(caja, a, ds, { alCambiar: function () { alCambiarUnDato(a, h); } });
      Array.prototype.forEach.call(caja.querySelectorAll('[data-ad-valor]'), function (b) {   /* un dato con respuestas fijas: un botón por respuesta */
        b.onclick = function () {
          if (soloLectura()) return;
          var nombre = b.closest('.dap-fila').dataset.nombre, d = ds.filter(function (x) { return x.nombre === nombre; })[0];
          guardar(b, 'guardar «' + nombre + '»', async function () {
            var r = await DatosDelAsunto.guardar(a, nombre, b.dataset.adValor, d && d.info && d.info.valores);
            if (!r.ok) { U.aviso(r.aviso, 'ambar'); return; }
            DatosDelAsuntoVista.alGuardarAlgo(a);
            await sincronizar(a, h);
          });
        };
      });
      return;
    }
    /* Comprobar: los datos con su valor y los dos botones. */
    var linea = nombres.length ? await lineaDeDatos(a, nombres) : '';
    if (!caja.isConnected) return;
    var botones = window.TareaHecha ? TareaHecha.botonesHTML(comoTarea(g), false) : '';
    caja.innerHTML = (linea ? '<div class="ad-datos-linea">' + esc(linea) + '</div>' : '') + '<div class="ad-botones">' + botones + '</div>';
    Array.prototype.forEach.call(caja.querySelectorAll('[data-hecha]'), function (b) {
      b.onclick = function () {
        if (soloLectura()) return;
        var t = comoTarea(g), que = b.dataset.hecha;
        guardar(b, que === 'falta' ? 'apuntar lo que falta' : 'apuntar la comprobación', async function () {
          var r = await TareaHecha.pedir(a, h, t, que);
          if (!r) return;   /* «Cancelar»: la tarea sigue como estaba */
          await TareaHecha.aplicar(a, h, t, que, r, { enLaLibreta: true });
          if (que !== 'falta' && window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);
        });
      };
    });
  }

  /* Una fila de Rellenar: un dato con respuestas fijas se contesta con botones (el elegido resaltado); los demás, con su casilla de «Datos del asunto». */
  function filaDe(a, d, gid, i) {
    var info = d.info || {};
    if (info.clase === 'lista' && info.valores && info.valores.length) {
      var actual = d.falta ? '' : d.valor;
      return '<div class="dap-fila' + (d.falta ? ' dap-falta' : '') + '" data-nombre="' + esc(d.nombre) + '"><span class="dap-nombre">' + esc(d.nombre) + '</span><span class="dap-valor">' +
        info.valores.map(function (v) { return '<button type="button" class="boton boton-chico ad-respuesta' + (v === actual ? ' boton-principal' : '') + '" data-ad-valor="' + esc(v) + '" aria-pressed="' + (v === actual) + '">' + esc(v) + '</button>'; }).join(' ') + '</span><span></span></div>';
    }
    return DatosDelAsuntoVista.filaHtml(d, 'ad-' + gid, i, {});
  }

  /* Un dato se ha escrito en este asunto (desde la tarea, «Campos de este asunto» o donde sea): las tareas Rellenar con todo puesto se marcan y la lista se repinta. */
  async function alGuardarDato(a) {
    try {
      if (soloLectura() || !a || !window.Hitos || !window.AsuntoSinHitos) return;
      var h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(a.nombre));
      if (h && await sincronizar(a, h)) AsuntoSinHitos.repintar();
    } catch (e) { /* un dato guardado no se pierde porque la tarea no se marque ahora: se marcará al volver a abrir el asunto */ }
  }

  /* Tras guardar un dato desde la tarea: se marcan las que ya tienen todo y la lista se repinta (salen o se van las tareas «Solo si»). */
  async function alCambiarUnDato(a, h) {
    try { await sincronizar(a, h); } catch (e) { U.accesorio('Guardado, pero no he podido marcar la tarea', e); }
    if (window.AsuntoSinHitos) AsuntoSinHitos.repintar();
  }

  /* ---------- marcarse sola ---------- */

  /* Pone hecha cada tarea Rellenar sin hacer cuyos datos ya tienen valor. Devuelve true si ha cambiado algo. */
  var colas = {};   /* un solo marcado a la vez por asunto: así una tarea no se marca (ni se apunta en el Registro) dos veces */
  function sincronizar(a, h) {
    var p = (colas[a.nombre] || Promise.resolve()).then(function () { return sincronizarUna(a, h); });
    colas[a.nombre] = p.catch(function () { /* el siguiente sigue */ });
    return p;
  }
  async function sincronizarUna(a, h) {
    if (soloLectura() || !a || !h || !window.DatosDePlantilla) return false;
    var hs = await Hitos.hitosDe(a.nombre), hito = Hitos.buscar(hs, h.id) || h, cambio = false;
    var pend = Hitos.guionDe(a, hito).filter(function (g) { return !g.hecho && !g.noaplica && tipoDe(g) === 'rellenar' && nombresDe(g).length; });
    for (var i = 0; i < pend.length; i++) {
      var g = pend[i], ds = await datosDeRellenar(a, nombresDe(g));
      if (ds.length < nombresDe(g).length || ds.some(function (d) { return d.falta; })) continue;
      var quien = (Hitos._guionInterno && Hitos._guionInterno.quien && Hitos._guionInterno.quien()) || (App.E && App.E.usuario) || '';
      var hoy = U.hoyIso();
      var texto = '✔ ' + ds.map(function (d) { return d.nombre + ': ' + d.valor; }).join(' · ') + ' · ' + TareaHecha.fechaLarga(hoy) + (quien ? ' · ' + quien : '');
      await Hitos.marcarConDatos(a.nombre, h.id, g.id, { fecha: hoy, datos: ds.map(function (d) { return { nombre: d.nombre, valor: d.valor }; }), texto: texto });
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea hecha: ' + g.texto + ' — ' + ds.map(function (d) { return d.nombre + ': ' + d.valor; }).join(' · '));
      if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);
      cambio = true;
    }
    return cambio;
  }

  /* Marcar a mano la casilla de una tarea Comprobar equivale a «Está bien»: línea verde «✔ Comprobado» y apunte en el Registro (decidido el 12-dic-2026).
     Devuelve true si la ha marcado así; false si la tarea no es de Comprobar y la casilla sigue su camino de siempre. Desmarcarla ya quita la línea (Hitos.marcarGuion). */
  async function alMarcarAMano(a, h, g) {
    if (tipoDe(g) !== 'comprobar' || !window.TareaHecha) return false;
    await TareaHecha.aplicar(a, h, comoTarea(g), 'esta-bien', { fecha: U.hoyIso() }, { enLaLibreta: true });
    if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);
    return true;
  }

  return { tipoDe: tipoDe, cajaHTML: cajaHTML, montar: montar, sincronizar: sincronizar, alGuardarDato: alGuardarDato, alMarcarAMano: alMarcarAMano };
})();
window.AccionesDatos = AccionesDatos;
