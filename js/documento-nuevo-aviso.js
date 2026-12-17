/* ============================================================
   documento-nuevo-aviso.js — fila 1004 (docs/1004-CAMBIO-DE-DOCUMENTO.md): el aviso de Inicio «Ha cambiado el
   documento de …», la ventana «¿Es la misma persona?» y el botón «Es la misma persona que…» de la ficha del
   personal y de los tutores legales. La unión la hace `DocumentoNuevo.unir` (js/documento-nuevo.js).
   Las pendientes viven en `_GESTOR/cambios-de-datos.json` (tipo 'documento'): el aviso sale en todos los
   ordenadores y, mientras uno aplica, el otro lo ve («Lo está aplicando …»). Nada se une sin pulsar.
   ============================================================ */
var DocumentoNuevoAviso = (function () {
  var CADUCA_MS = 15 * 60 * 1000;
  var CADA_MS = 20 * 1000;
  var puestos = [];
  var ultima = 0;

  function usuario() { return (window.Gestor && Gestor.usuario && Gestor.usuario()) || (window.App && App.E && App.E.usuario) || ''; }
  function esc(t) { return U.escapar(String(t)); }
  function sinPermiso() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function ocupadaPor(p) { return p.aplicando && Date.now() - Number(p.aplicando.desde || 0) < CADUCA_MS ? p.aplicando.quien || 'otro ordenador' : ''; }
  function etiqueta(doc) {
    var t = String(doc || '').replace(/[\s.\-]/g, '').toUpperCase();
    return /^[XYZ]\d{7}[A-Z]$/.test(t) ? 'NIE' : (/^\d{8}[A-Z]$/.test(t) ? 'DNI' : 'Documento');
  }

  function textoAviso(p) {
    return 'Ha cambiado el documento de ' + p.nombre + (p.faltan ? '. Faltan ' + p.faltan + (p.faltan === 1 ? ' carpeta' : ' carpetas') + '.' : '');
  }

  async function recalcular(forzar) {
    if (!window.AvisosLinea || !window.App || !App.E || !App.E.gestor) return;
    if (!forzar && Date.now() - ultima < CADA_MS) return;
    ultima = Date.now();
    var d = await CambiosDeDatos.leer();
    var ahora = {};
    d.pendientes.filter(function (p) { return p.tipo === 'documento'; }).forEach(function (p) {
      ahora['cambio-datos-documento-' + p.id] = { texto: textoAviso(p), abrir: function () { return abrir(p.id); } };
    });
    puestos.forEach(function (id) { if (!ahora[id]) AvisosLinea.registrar(id, ''); });
    puestos = Object.keys(ahora);
    puestos.forEach(function (id) { AvisosLinea.registrar(id, ahora[id].texto, false, ahora[id].abrir); });
  }

  /* ---------- la ventana ---------- */

  function cuerpoDe(p, plan, ocupada, aMano, sinBotones) {
    var carpetas = plan.afectados.map(function (n) { return '<li>' + esc(n) + '</li>'; });
    if (plan.archivo) carpetas.push('<li>ARCHIVO › ' + esc(p.categoria) + ' › ' + esc(plan.archivo.viejo) + '</li>');
    return '<label class="etiqueta">Antes</label><p class="explica" style="margin:2px 0 8px">' + esc(p.nombreAntes) + ' · ' + etiqueta(p.documentoAntes) + ' ' + esc(p.documentoAntes) + '</p>' +
      '<label class="etiqueta">Ahora</label><p class="explica" style="margin:2px 0 8px">' + esc(p.nombre) + ' · ' + etiqueta(p.documentoDespues) + ' ' + esc(p.documentoDespues) + '</p>' +
      '<label class="etiqueta">Carpetas que toman el número nuevo</label>' +
      (carpetas.length ? '<ul class="lista-carpetas" style="margin:4px 0 10px;padding-left:20px">' + carpetas.join('') + '</ul>' : '<p class="explica">No tiene carpetas que cambien.</p>') +
      (ocupada ? '<p class="explica"><b>Lo está aplicando ' + esc(ocupada) + '.</b></p>' : '') +
      (!aMano && !ocupada && !sinBotones ? '<button type="button" class="boton" id="dn-distintas">Son personas distintas</button>' : '');
  }

  /* Pregunta si es la misma persona. Devuelve 'si', 'distintas' o 'no' (ahora no / cancelar). */
  async function preguntar(p, plan, ocupada, aMano) {
    var sinBotones = sinPermiso() || !!ocupada, eligio = '';
    var promesa = U.preguntar('¿Es la misma persona?', cuerpoDe(p, plan, ocupada, aMano, sinBotones),
      sinBotones ? 'Cerrar' : 'Es la misma persona', sinBotones, aMano ? 'Cancelar' : 'Ahora no');
    var d = document.getElementById('dn-distintas');
    if (d) d.onclick = function () { eligio = 'distintas'; document.getElementById('cuadro-cancelar').click(); };
    var ok = await promesa;
    if (eligio) return eligio;
    return ok && !sinBotones ? 'si' : 'no';
  }

  /* Une y deja la pendiente como corresponda (quitada, o con las carpetas que faltan). */
  async function aplicar(p, plan, origen) {
    if (p.id) await CambiosDeDatos.cambiar(async function (d) { var x = d.pendientes.filter(function (q) { return q.id === p.id; })[0]; if (x) x.aplicando = { quien: usuario(), desde: Date.now() }; });
    var res = await DocumentoNuevo.unir(p, origen, plan);
    var faltan = res.saltados.length + res.fallos.length;
    if (p.id) {
      await CambiosDeDatos.cambiar(async function (d) {
        var x = d.pendientes.filter(function (q) { return q.id === p.id; })[0];
        if (!x) return;
        if (faltan) { x.aplicando = null; x.faltan = faltan; } else d.pendientes = d.pendientes.filter(function (q) { return q.id !== p.id; });
      });
    }
    try { Datos.olvidar(); if (App.verAbiertos) await App.verAbiertos(); } catch (e) { /* se pondrá al día al recargar */ }
    await recalcular(true);
    if (!faltan) U.aviso('Documento cambiado. ' + res.renombrados + ' carpeta' + (res.renombrados === 1 ? '' : 's') + ' con el número nuevo.', 'bueno');
    return res;
  }

  async function abrir(id) {
    var d = await CambiosDeDatos.leer();
    var p = d.pendientes.filter(function (q) { return q.id === id && q.tipo === 'documento'; })[0];
    if (!p) { await recalcular(true); return; }
    var plan = await DocumentoNuevo.planDe(p), otro = ocupadaPor(p);
    var r = await preguntar(p, plan, otro, false);
    try {
      if (r === 'si') await aplicar(p, plan, 'seneca');
      else if (r === 'distintas') { await DocumentoNuevo.marcarDistintas(p); await recalcular(true); }
    } catch (e) { U.fallo('No he podido cambiar las carpetas', e); }
  }

  /* ---------- a mano: «Es la misma persona que…» ---------- */

  async function elegir(persona) {
    var lista = ((await Datos.cargar(App.E.datos, persona.categoria)).lista || []).filter(function (q) { return q !== persona && q.documento && q.documento !== persona.documento; });
    var promesa = U.preguntar('¿Es la misma persona que…?',
      '<p class="explica">Escribe el nombre de la persona que tenía el documento de antes.</p>' +
      '<input type="text" class="campo" id="dn-buscar" autocomplete="off" placeholder="Escribe para buscar"><ul id="dn-resultados" style="margin:8px 0;padding-left:0;list-style:none;max-height:16em;overflow-y:auto"></ul>',
      'Cancelar', true);
    var elegida = null, caja = document.getElementById('dn-resultados'), campo = document.getElementById('dn-buscar');
    function pintar() {
      var q = U.normalizar(campo.value).trim(), palabras = q.split(/\s+/).filter(Boolean);
      caja.innerHTML = '';
      if (q.length < 2) return;
      lista.filter(function (x) { var n = U.normalizar(x.nombre + ' ' + x.documento); return palabras.every(function (w) { return n.indexOf(w) !== -1; }); }).slice(0, 30).forEach(function (x) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.className = 'enlace'; b.textContent = x.nombre + ' · ' + etiqueta(x.documento) + ' ' + x.documento;
        b.onclick = function () { elegida = x; document.getElementById('cuadro-aceptar').click(); };
        li.appendChild(b); caja.appendChild(li);
      });
    }
    campo.oninput = pintar;
    campo.focus();
    await promesa;
    return elegida;
  }

  async function aMano(persona) {
    var otra = await elegir(persona);
    if (!otra) return;
    var p = DocumentoNuevo.pareja(persona.categoria, otra.nombre, otra.documento, persona.nombre, persona.documento);
    var plan = await DocumentoNuevo.planDe(p);
    if (await preguntar(p, plan, '', true) !== 'si') return;
    try { await aplicar(p, plan, 'a-mano'); }
    catch (e) { U.fallo('No he podido unir a las dos personas', e); }
    if (window.App && App.verFicha) { try { var l = (await Datos.cargar(App.E.datos, persona.categoria)).lista.filter(function (x) { return x.documento === persona.documento; })[0]; if (l) App.verFicha(l); } catch (e2) { /* la ficha se repinta al volver */ } }
  }

  function botonDeFicha(p) {
    var hechaAMano = p.categoria === 'PERSONAL' && p.deSeneca === false;   /* fila 1007: la ficha hecha a mano se une aunque no tenga documento */
    if ((p.categoria !== 'PERSONAL' && p.categoria !== 'TUTORES LEGALES') || sinPermiso() || (!p.documento && !hechaAMano)) return;
    var acciones = document.getElementById('ficha-persona-acciones');
    if (!acciones || acciones.querySelector('#es-la-misma-persona')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'es-la-misma-persona'; b.className = 'boton'; b.style.marginLeft = '8px';
    b.textContent = 'Es la misma persona que…';
    b.onclick = function () { (hechaAMano && window.PersonalUnirVentana ? PersonalUnirVentana.abrir(p) : aMano(p)).catch(function (e) { U.fallo('No he podido mirar a las personas', e); }); };
    acciones.appendChild(b);
  }

  if (window.App && App.trasPintarFicha) App.trasPintarFicha.push(function (p) { try { botonDeFicha(p); } catch (e) { /* sin botón, la ficha sigue */ } });
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(function () { recalcular(false).catch(function () { /* un aviso roto no tumba la pantalla */ }); });

  return { recalcular: recalcular, abrir: abrir, aMano: aMano, aplicar: aplicar, textoAviso: textoAviso };
})();
window.DocumentoNuevoAviso = DocumentoNuevoAviso;
