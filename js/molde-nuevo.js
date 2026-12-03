/* ============================================================
   molde-nuevo.js — «Pasar los tipos al molde nuevo»: lo de solo lectura
   (fila 787, docs/787-PASAR-LOS-TIPOS-AL-MOLDE-NUEVO.md; tema 694 y tema 795).

   Un solo botón en Herramientas pasa de una vez los tipos de asunto al molde nuevo
   (lista de tareas, «Sin hitos») con lo que dice `datos-biblioteca/molde-nuevo.json`,
   copiado tal cual de `docs/787-DATOS.json`. Aquí está el cálculo, que NO escribe nada:
   es lo que se enseña antes de pulsar «Pasarlos» (js/molde-nuevo-pantalla.js). Lo que
   escribe está en js/molde-nuevo-aplicar.js.

   Reglas del diseño:
   - Los tipos se buscan por su NOMBRE EXACTO (`t.tipo`), nunca por nombre corto ni alias
     (24 nombres los comparten dos tipos del centro; no vale `AulaConvivencia.buscarTipo`).
   - Los asuntos abiertos no cambian: solo los nuevos.
   - Lo que ya estaba hecho o ya tiene algo escrito se salta (y se dice).
   ============================================================ */
var MoldeNuevo = (function () {

  var VERSION = 1;
  var MARCA = 'molde-nuevo.json';
  var RUTA = 'datos-biblioteca/molde-nuevo.json';
  var datosLeidos = null, marca = null, marcaLeida = false;

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }
  function aplicado() { return !!marca; }
  function pl(x, uno, varios) { return x + ' ' + (x === 1 ? uno : varios); }

  async function leerDatos() {
    if (!datosLeidos) datosLeidos = await App.leerFicheroDeLaApp(RUTA, 'json');
    return datosLeidos;
  }

  async function leerMarca() {
    var g = gestor();
    if (!g) return null;
    try {
      var d = await Carpetas.leerJson(g, MARCA);
      marca = (d && d.version >= VERSION) ? d : null;
      marcaLeida = true;
    } catch (e) { /* sin lectura, se queda como estaba */ }
    return marca;
  }
  function ponerMarca(m) { marca = m; marcaLeida = true; }

  /* El tipo del centro con ese nombre exacto; null si no está. */
  function tipoExacto(nombre) {
    return (App.E.tipos || []).filter(function (t) { return t.tipo === nombre; })[0] || null;
  }

  /* ¿Tiene ya una lista de tareas escrita? (en bruto: los pasos de antes se guardan sin usarse) */
  function tieneLista(pasos) {
    return (pasos || []).some(function (p) { return p && p.listaDeTareas && (p.guion || []).length; });
  }
  function listaDe(pasos) {
    return (pasos || []).filter(function (p) { return p && p.listaDeTareas && (p.guion || []).length; })[0] || null;
  }

  /* De «A quién esperamos»: el id de lo que se llama así (sin mayúsculas ni tildes), o '' si no está. */
  function idDeEspera(nombre, ajustes) {
    var lista = window.EstadoHito ? EstadoHito.aQuienSePuedeEsperar(ajustes) : [];
    var r = lista.filter(function (x) { return n(x.nombre) === n(nombre); })[0];
    return r ? r.id : '';
  }

  /* La guía copiada de otro tipo: sin la tarea (y el «Solo si») del dato que se dice. PURA. */
  function guionCopiado(guion, sinLasQueMiran) {
    var salida = [];
    (guion || []).forEach(function (g) {
      var c = JSON.parse(JSON.stringify(g));
      if (c.soloSi && n(c.soloSi.campo) === n(sinLasQueMiran)) {
        if ((c.soloSi.valores || []).some(function (v) { return n(v) === n('Otra persona'); })) return;
        delete c.soloSi;
      }
      c.id = GuiasGuion.nuevoId();
      salida.push(c);
    });
    return salida;
  }

  /* Cuántas tareas llevará cada tipo y cuáles no se pueden, sin escribir nada. */
  async function calcular(datos) {
    datos = datos || await leerDatos();
    try { await GuiasDelCentro.ponerAlDia(); } catch (e) { /* se sigue con las guías que hay */ }
    var guias = GuiasDelCentro.todas() || {};
    var r = { conGuia: [], vacia: [], unirTipos: [], tiposDocumentoNuevos: [], unirTiposDocumento: [], tiposDocumentoQuitan: [], tiposDocumentoCambian: 0,
              recorridos: 0, camposNuevos: 0, camposColgados: 0, esperasNuevas: [], correosCambian: 0, correosNuevos: 0, sinHitos: 0,
              noEncontrado: [], saltadas: [], siguenUsando: [] };
    var sust = (datos.guiasQueSustituyen || []);

    Object.keys(datos.guias || {}).forEach(function (nombre) {
      var t = tipoExacto(nombre);
      if (!t) { r.noEncontrado.push('El tipo «' + nombre + '» no está en este centro (su guía no se escribe)'); return; }
      if (tieneLista(guias[nombre]) && sust.indexOf(nombre) === -1) { r.saltadas.push('«' + nombre + '» ya tiene una lista de tareas escrita'); return; }
      r.conGuia.push({ tipo: nombre, tareas: datos.guias[nombre].length, sustituye: sust.indexOf(nombre) !== -1 && tieneLista(guias[nombre]) });
    });
    (datos.guiaCopiada || []).forEach(function (c) {
      if (!tipoExacto(c.tipo)) { r.noEncontrado.push('El tipo «' + c.tipo + '» no está en este centro'); return; }
      if (tieneLista(guias[c.tipo])) { r.saltadas.push('«' + c.tipo + '» ya tiene una lista de tareas escrita'); return; }
      var origen = listaDe(guias[c.de]);
      if (!origen) { r.noEncontrado.push('«' + c.de + '» no tiene lista de tareas: «' + c.tipo + '» queda con la guía vacía'); r.vacia.push(c.tipo); return; }
      r.conGuia.push({ tipo: c.tipo, tareas: guionCopiado(origen.guion, c.sinLasQueMiran).length, copiadaDe: c.de });
    });
    (datos.guiasVacias || []).forEach(function (nombre) {
      var t = tipoExacto(nombre);
      if (!t) r.noEncontrado.push('El tipo «' + nombre + '» no está en este centro');
      else if (t.sinHitos) r.saltadas.push('«' + nombre + '» ya está en el molde nuevo');
      else r.vacia.push(nombre);
    });
    r.sinHitos = r.conGuia.length + r.vacia.length;

    (datos.unirTipos || []).forEach(function (u) {
      var a = tipoExacto(u.desaparece), b = tipoExacto(u.seQueda);
      if (!a && b) { r.saltadas.push('«' + u.desaparece + '» ya no está: no se une con «' + u.seQueda + '»'); return; }
      if (!a || !b) { r.noEncontrado.push('No encuentro «' + (a ? u.seQueda : u.desaparece) + '» para unir «' + u.desaparece + '» con «' + u.seQueda + '»'); return; }
      r.unirTipos.push({ desaparece: u.desaparece, seQueda: u.seQueda,
        abiertos: (App.E.listaAbiertos || []).filter(function (x) { return App.tipoDeAsunto(x) === u.desaparece; }).length });
    });

    var docs = App.E.tiposDocumento || [];
    var hay = function (nombre) { return docs.some(function (x) { return n(x) === n(nombre); }); };
    (datos.unirTiposDocumento || []).forEach(function (u) {
      if (hay(u.desaparece)) r.unirTiposDocumento.push(u);
    });
    r.tiposDocumentoNuevos = (datos.tiposDocumentoNuevos || []).filter(function (x) { return !hay(x); });
    var existiran = function (nombre) { return hay(nombre) || r.tiposDocumentoNuevos.indexOf(nombre) !== -1 || (datos.unirTiposDocumento || []).some(function (u) { return u.seQueda === nombre; }); };

    var pl_ = await Plantillas.cargar(App.E.gestor);
    (datos.cambiarTipoDocumento || []).forEach(function (c) {
      var lista = c.clase === 'correo' ? pl_.lista : pl_.documentos, campo = c.campo;
      var p = (lista || []).filter(function (x) { return x.tipo === c.tipo && x.nombre === c.nombre; })[0];
      if (!p) r.noEncontrado.push('Plantilla «' + c.nombre + '» (' + c.tipo + ') no encontrada');
      else if (p[campo] !== c.de) r.noEncontrado.push('Plantilla «' + c.nombre + '»: no dice «' + c.de + '» en «' + campo + '»: se deja como está');
      else r.tiposDocumentoCambian++;
    });
    (datos.borrarTiposDocumento || []).forEach(function (nombre) {
      if (!hay(nombre)) return;
      r.tiposDocumentoQuitan.push(nombre);
      var queda = [];
      var cambiados = (datos.cambiarTipoDocumento || []).map(function (c) { return c.clase + '|' + c.tipo + '|' + c.nombre; });
      (pl_.documentos || []).forEach(function (p) { if (p.tipoDocumento === nombre && cambiados.indexOf('documento|' + p.tipo + '|' + p.nombre) === -1) queda.push('la plantilla «' + p.nombre + '»'); });
      (pl_.lista || []).forEach(function (p) { if (p.adjuntar === nombre && cambiados.indexOf('correo|' + p.tipo + '|' + p.nombre) === -1) queda.push('el correo «' + p.nombre + '»'); });
      Object.keys(guias).forEach(function (t) {
        if (datos.guias && datos.guias[t]) return;   /* su guía se escribe de nuevo */
        if (JSON.stringify(guias[t]).indexOf('"' + nombre + '"') !== -1) queda.push('la guía de «' + t + '»');
      });
      queda.forEach(function (q) { r.siguenUsando.push('Sigue usando ' + nombre + ': ' + q); });
    });

    Object.keys(datos.recorridos || {}).forEach(function (t) {
      if (existiran(t) && !RecorridoTipo.tiene(t)) r.recorridos++;
      else if (!existiran(t)) r.noEncontrado.push('El tipo de documento «' + t + '» no existe: no se le pone recorrido');
    });

    var campos = await Campos.leer(App.E.gestor);
    (datos.campos || []).forEach(function (c) {
      var propio = (campos.propios || []).filter(function (p) { return n(p.nombre) === n(c.nombre); })[0];
      if (c.yaExiste && !propio) { r.noEncontrado.push('El dato «' + c.nombre + '» no existe y no se crea'); return; }
      if (!propio) r.camposNuevos++;
      (c.tipos || []).forEach(function (tn) {
        if (!tipoExacto(tn)) { r.noEncontrado.push('El tipo «' + tn + '» no está para el dato «' + c.nombre + '»'); return; }
        r.camposColgados++;
      });
    });

    var ajustes = ((await Hitos.leer()) || {}).ajustes;
    (datos.aQuienSeEspera || []).forEach(function (nombre) { if (!idDeEspera(nombre, ajustes)) r.esperasNuevas.push(nombre); });

    (datos.correos || []).forEach(function (c) {
      var p = (pl_.lista || []).filter(function (x) { return x.tipo === c.tipo && x.nombre === c.nombre; })[0];
      if (c.nuevo) { if (!p && tipoExacto(c.tipo)) r.correosNuevos++; else if (p) r.saltadas.push('El correo «' + c.nombre + '» ya existe'); return; }
      if (!p) { r.noEncontrado.push('Correo «' + c.nombre + '» (' + c.tipo + ') no encontrado'); return; }
      var cambia = (c.cambiar || []).some(function (par) { return String(p.texto || '').indexOf(par[0]) !== -1; });
      (c.cambiar || []).forEach(function (par) {
        if (String(p.texto || '').indexOf(par[0]) === -1 && String(p.texto || '').indexOf(par[1]) === -1) r.noEncontrado.push('Correo «' + c.nombre + '»: no encuentro «' + par[0] + '»');
      });
      if (cambia || (c.adjuntar && p.adjuntar !== c.adjuntar)) r.correosCambian++;
    });
    return r;
  }

  return {
    VERSION: VERSION, MARCA: MARCA, RUTA: RUTA, leerDatos: leerDatos, leerMarca: leerMarca, ponerMarca: ponerMarca, aplicado: aplicado,
    calcular: calcular, tipoExacto: tipoExacto, tieneLista: tieneLista, listaDe: listaDe, idDeEspera: idDeEspera, guionCopiado: guionCopiado,
    n: n, pl: pl, gestor: gestor, marcaLeida: function () { return marcaLeida; }
  };
})();
window.MoldeNuevo = MoldeNuevo;
