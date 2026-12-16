/* ============================================================
   cambios-de-datos-aviso.js — fila 998 (docs/998-HISTORIA-DE-CAMBIOS-DE-DATOS.md): el aviso de Inicio por
   cada persona a la que Séneca ha cambiado el nombre, los apellidos o el sexo, y la ventana con sus
   carpetas («Adelante»: se renombran con `TerceroRenombrar`, el mismo camino de «Cambiar los datos»).
   Con más de diez pendientes, un solo aviso con la lista y «Aplicarlos todos». Nada se renombra sin pulsar.
   Las pendientes viven en `_GESTOR/cambios-de-datos.json` (js/cambios-de-datos.js): el aviso sale en
   todos los ordenadores y, mientras uno aplica, el otro lo ve («Lo está aplicando …»).
   ============================================================ */
var CambiosDeDatosAviso = (function () {
  var MUCHAS = 10;
  var CADUCA_MS = 15 * 60 * 1000;
  var CADA_MS = 20 * 1000;
  var puestos = [];
  var ultima = 0;

  function usuario() { return (window.Gestor && Gestor.usuario && Gestor.usuario()) || (window.App && App.E && App.E.usuario) || ''; }
  function esc(t) { return U.escapar(String(t)); }
  function ocupadaPor(p) { return p.aplicando && Date.now() - Number(p.aplicando.desde || 0) < CADUCA_MS ? p.aplicando.quien || 'otro ordenador' : ''; }
  function deNombre(p) { return p.tipo !== 'documento'; }   /* fila 1004: las de documento son de js/documento-nuevo-aviso.js */
  function sinPermiso() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  function textoAviso(p) {
    var quien = p.categoria === 'ALUMNADO' ? 'un alumno' : (p.categoria === 'PERSONAL' ? 'una persona del personal' : (p.categoria === 'TUTORES LEGALES' ? (p.sexo === 'M' ? 'una tutora legal' : 'un tutor legal') : 'una persona'));   /* fila 1003: tutores */
    var num = p.categoria === 'ALUMNADO' && p.numero ? ' (Nº ' + p.numero + ')' : (p.categoria === 'TUTORES LEGALES' && p.numero ? ' (DNI ' + p.numero + ')' : '');
    var antes = (p.cambios || []).map(function (c) { return c.dato === 'sexo' ? CambiosDeDatos.textoDelSexo(c.antes) : c.antes; }).join(', ');
    return 'Han cambiado los datos de ' + quien + ': ' + (p.nombreDespues || p.textoDespues) + num + '. Antes: ' + antes + '.' +
      (p.faltan ? ' Faltan ' + p.faltan + (p.faltan === 1 ? ' carpeta' : ' carpetas') + '.' : '');
  }

  function registrarAvisos(pendientes) {
    var ahora = {};
    if (pendientes.length > MUCHAS) {
      ahora['cambio-datos'] = { texto: 'Séneca parece haber cambiado su forma de escribir los nombres (' + pendientes.length + ' personas)', abrir: abrirMuchas };
    } else {
      pendientes.forEach(function (p) { ahora['cambio-datos-' + p.id] = { texto: textoAviso(p), abrir: function () { return abrir(p.id); } }; });
    }
    puestos.forEach(function (id) { if (!ahora[id]) AvisosLinea.registrar(id, ''); });
    puestos = Object.keys(ahora);
    puestos.forEach(function (id) { AvisosLinea.registrar(id, ahora[id].texto, false, ahora[id].abrir); });
  }

  async function recalcular(forzar) {
    if (!window.AvisosLinea || !window.App || !App.E || !App.E.gestor) return;
    if (!forzar && Date.now() - ultima < CADA_MS) return;
    ultima = Date.now();
    var d = await CambiosDeDatos.leer();
    registrarAvisos(d.pendientes.filter(deNombre));
  }

  /* ---------- la ventana de una persona ---------- */

  async function planDe(info) {
    try { return await TerceroRenombrar.preparar(info); } catch (e) { return { afectados: [], archivo: null }; }
  }

  function infoDe(p) { return { categoria: p.categoria, textoAntes: p.textoAntes, textoDespues: p.textoDespues }; }

  function cuerpoDe(p, plan, ocupada) {
    var cambios = '<ul style="margin:4px 0 10px;padding-left:20px">' + (p.cambios || []).map(function (c) {
      var etiqueta = { nombre: 'nombre', apellidos: 'apellidos', razon: 'razón social', sexo: 'sexo' }[c.dato];
      var a = c.dato === 'sexo' ? CambiosDeDatos.textoDelSexo(c.antes) : c.antes, d = c.dato === 'sexo' ? CambiosDeDatos.textoDelSexo(c.despues) : c.despues;
      return '<li><b>' + esc(etiqueta) + '</b>: ' + esc(a) + ' → ' + esc(d) + '</li>';
    }).join('') + '</ul>';
    var carpetas = plan.afectados.map(function (n) { return '<li>' + esc(n) + '</li>'; });
    if (plan.archivo) carpetas.push('<li>ARCHIVO › ' + esc(p.categoria) + ' › ' + esc(plan.archivo.viejo) + '</li>');
    return '<label class="etiqueta">Qué ha cambiado</label>' + cambios +
      '<label class="etiqueta">Carpetas que toman el nombre nuevo</label>' +
      (carpetas.length ? '<ul class="lista-carpetas" style="margin:4px 0 10px;padding-left:20px">' + carpetas.join('') + '</ul>' : '<p class="explica">No tiene carpetas que cambien.</p>') +
      (ocupada ? '<p class="explica"><b>Lo está aplicando ' + esc(ocupada) + '.</b></p>' : '') +
      '<p class="explica">El cambio ya queda apuntado en su ficha, pulses lo que pulses.</p>' +
      (window.CambiosDocumento && !ocupada && !sinPermiso() ? '<button type="button" class="boton" id="cd-colgar">Colgar el documento…</button> <span id="cd-colgado" class="explica"></span>' : '');
  }

  /* Renombrar las carpetas de una pendiente. Devuelve cuántas se cambiaron. */
  async function aplicar(p, plan) {
    var info = infoDe(p), res = { renombrados: 0, saltados: [], fallos: [] };
    await CambiosDeDatos.cambiar(async function (d) { var x = d.pendientes.filter(function (q) { return q.id === p.id; })[0]; if (x) x.aplicando = { quien: usuario(), desde: Date.now() }; });
    try { res = await TerceroRenombrar.aplicar(info, plan || await planDe(info)); }
    catch (e) { res.fallos.push(U.mensajeDeError(e)); }
    var faltan = res.saltados.length + res.fallos.length;
    await CambiosDeDatos.cambiar(async function (d) {
      var x = d.pendientes.filter(function (q) { return q.id === p.id; })[0];
      if (!x) return;
      if (faltan) { x.aplicando = null; x.faltan = faltan; } else d.pendientes = d.pendientes.filter(function (q) { return q.id !== p.id; });
    });
    try { Datos.olvidar(); if (App.verAbiertos) await App.verAbiertos(); } catch (e2) { /* se pondrá al día al recargar */ }
    await recalcular(true);
    if (!faltan) U.aviso(res.renombrados ? 'Datos cambiados. ' + res.renombrados + ' carpeta' + (res.renombrados === 1 ? '' : 's') + ' con el nombre nuevo.' : 'Datos cambiados.', 'bueno');
    return res.renombrados;
  }

  async function abrir(id) {
    var d = await CambiosDeDatos.leer();
    var p = d.pendientes.filter(function (q) { return q.id === id; })[0];
    if (!p) { await recalcular(true); return; }
    var plan = await planDe(infoDe(p));
    var otro = ocupadaPor(p), sinBotones = sinPermiso() || !!otro;
    var promesa = U.preguntar('Cambian los datos de ' + (p.nombreDespues || p.textoDespues), cuerpoDe(p, plan, otro),
      sinBotones ? 'Cerrar' : 'Adelante', sinBotones, 'Ahora no');
    var colgar = document.getElementById('cd-colgar');
    if (colgar) colgar.onclick = async function () {
      /* Fila 999: el documento cuelga de la línea de historia de este cambio (la que tiene el mismo id). */
      var linea = (await CambiosDeDatos.leer()).lineas.filter(function (l) { return l.id === p.id; })[0];
      if (!linea) return;
      try { if (await CambiosDocumento.colgar(linea)) document.getElementById('cd-colgado').textContent = 'Documento colgado.'; }
      catch (e) { U.fallo('No he podido colgar el documento', e); }
    };
    var ok = await promesa;
    if (ok && !sinBotones) await aplicar(p, plan);
  }

  /* ---------- más de diez a la vez ---------- */

  async function abrirMuchas() {
    var d = await CambiosDeDatos.leer();
    var lista = d.pendientes.filter(deNombre);
    if (!lista.length) { await recalcular(true); return; }
    var sinBotones = sinPermiso();
    var filas = lista.map(function (p) {
      return '<li data-id="' + esc(p.id) + '" style="margin:4px 0"><b>' + esc(p.nombreDespues || p.textoDespues) + '</b> · ' + esc(CambiosDeDatos.textoDeCambios(p.cambios)) +
        (sinBotones ? '' : ' <button type="button" class="boton" data-adelante="' + esc(p.id) + '">Adelante</button>') + '</li>';
    }).join('');
    var promesa = U.preguntar('Séneca ha cambiado su forma de escribir los nombres',
      '<p class="explica">Estas ' + lista.length + ' personas traen otro nombre o apellidos en el último listado. Nada se renombra hasta que pulses «Adelante» en cada una o «Aplicarlos todos».</p>' +
      '<ul style="padding-left:20px;max-height:22em;overflow-y:auto">' + filas + '</ul>', sinBotones ? 'Cerrar' : 'Aplicarlos todos', sinBotones, 'Cerrar');
    document.querySelectorAll('#cuadro-cuerpo [data-adelante]').forEach(function (b) {
      b.onclick = async function () {
        b.disabled = true;
        var p = lista.filter(function (q) { return q.id === b.dataset.adelante; })[0];
        try { await aplicar(p); b.textContent = 'Hecho'; } catch (e) { b.disabled = false; U.fallo('No he podido cambiar las carpetas', e); }
      };
    });
    var todos = await promesa;
    if (!todos || sinBotones) return;
    for (var i = 0; i < lista.length; i++) {
      var vivo = (await CambiosDeDatos.leer()).pendientes.filter(function (q) { return q.id === lista[i].id; })[0];
      if (vivo) await aplicar(vivo);
    }
  }

  function enganchar() {
    if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(function () { recalcular(false).catch(function () { /* un aviso roto no tumba la pantalla */ }); });
  }
  enganchar();

  return { recalcular: recalcular, abrir: abrir, abrirMuchas: abrirMuchas, aplicar: aplicar, textoAviso: textoAviso, _MUCHAS: MUCHAS };
})();
window.CambiosDeDatosAviso = CambiosDeDatosAviso;
