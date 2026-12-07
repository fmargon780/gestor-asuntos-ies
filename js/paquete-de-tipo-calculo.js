/* ============================================================
   paquete-de-tipo-calculo.js — lo que SOLO calcula la pieza «Poner al día un tipo de asunto con un paquete»
   (fila 871, docs/871-PIEZA-APLICAR-UN-PAQUETE.md; forma del paquete: docs/contexto/PAQUETES-DE-TIPO.md).

   Funciones puras: no leen ni escriben nada del centro. Reciben lo que hay y devuelven lo que habría que
   cambiar, con lo hecho y lo saltado en una frase cada uno. Quien escribe es js/paquete-de-tipo.js.
   Regla común: fusiona y no pisa. Lo que alguien ha cambiado a mano no se toca.
   ============================================================ */
var PaqueteDeTipoCalculo = (function () {

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function igual(a, b) { return JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b); }
  function vacio(x) { return x == null || x === '' || (typeof x === 'object' && !Object.keys(x).length); }
  function clon(x) { return JSON.parse(JSON.stringify(x)); }

  /* La lista de tareas de los pasos de la guía de un tipo (el paso con `listaDeTareas`), o null. */
  function listaDe(pasos) {
    return (pasos || []).filter(function (p) { return p && p.listaDeTareas && Array.isArray(p.guion); })[0] || null;
  }

  /* ¿Cuadra lo que hay con lo que el paquete esperaba encontrar? Sin `antes`, solo se cambia lo que está vacío. */
  function sePuedeCambiar(actual, antes, tiene) {
    if (tiene) return igual(actual, antes);
    return vacio(actual);
  }

  /* Las operaciones de la guía sobre una COPIA de los pasos.
     `operaciones`: [{ accion: 'anadir'|'cambiar'|'quitar', ... }] (ver el documento de la forma).
     `hacerTarea(t)`: convierte una tarea del paquete en una de la guía (la pone quien llama: usa los ids y «A quién esperamos»).
     Devuelve { pasos, cambia, hecho: [frase], saltado: [frase] }. */
  function guia(pasos, operaciones, hacerTarea) {
    var copia = clon(pasos || []), r = { pasos: copia, cambia: false, hecho: [], saltado: [] };
    var lista = listaDe(copia);
    (operaciones || []).forEach(function (op) {
      if (!lista) { r.saltado.push('«' + (op.texto || (op.tarea && op.tarea.texto) || op.accion) + '»: el tipo no tiene lista de tareas'); return; }
      var g = lista.guion;
      var pos = function (texto) { for (var i = 0; i < g.length; i++) if (n(g[i].texto) === n(texto)) return i; return -1; };
      if (op.accion === 'anadir') {
        var t = op.tarea || {};
        if (pos(t.texto) !== -1) { r.saltado.push('«' + t.texto + '»: ya está'); return; }
        var detras = op.detras ? pos(op.detras) : g.length - 1;
        if (op.detras && detras === -1) { r.saltado.push('«' + t.texto + '»: no está la tarea «' + op.detras + '», detrás de la que iba'); return; }
        /* Fila 864: `antesDe` pone la tarea delante de otra (con `detras`, manda `detras`). */
        if (op.antesDe && !op.detras) {
          var delante = pos(op.antesDe);
          if (delante === -1) { r.saltado.push('«' + t.texto + '»: no está la tarea «' + op.antesDe + '», delante de la que iba'); return; }
          detras = delante - 1;
        }
        g.splice(detras + 1, 0, hacerTarea(t));
        r.cambia = true; r.hecho.push('Tarea «' + t.texto + '» añadida');
      } else if (op.accion === 'cambiar') {
        var i = pos(op.texto);
        if (i === -1) { r.saltado.push('«' + op.texto + '»: la tarea no está'); return; }
        var antes = op.antes || {}, toca = [];
        ['soloSi', 'comoSeHace'].forEach(function (campo) {
          if (!(campo in op)) return;
          var nuevo = op[campo] === null ? undefined : op[campo];
          if (igual(g[i][campo], nuevo)) return;   /* ya está como se pide */
          if (!sePuedeCambiar(g[i][campo], antes[campo], campo in antes)) { r.saltado.push('«' + op.texto + '»: «' + (campo === 'soloSi' ? 'Solo si' : 'Cómo se hace') + '» lo ha cambiado alguien, no se toca'); return; }
          if (nuevo === undefined) delete g[i][campo]; else g[i][campo] = nuevo;
          toca.push(campo === 'soloSi' ? 'Solo si' : 'Cómo se hace');
        });
        if (toca.length) { r.cambia = true; r.hecho.push('Tarea «' + op.texto + '»: cambia ' + toca.join(' y ')); }
      } else if (op.accion === 'quitar') {
        var q = pos(op.texto);
        if (q === -1) { r.saltado.push('«' + op.texto + '»: la tarea no está'); return; }
        g.splice(q, 1); r.cambia = true; r.hecho.push('Tarea «' + op.texto + '» quitada');
      } else r.saltado.push('Operación de guía desconocida: «' + op.accion + '»');
    });
    return r;
  }

  /* Fila 807: la lista de tareas del tipo cuando todavía no tiene ninguna (un tipo con hitos que pasa a «Sin hitos»).
     `tareas`: las del paquete (`lista`); `hacerTarea(t)` las convierte; `nuevoId()` da el id del paso. Los pasos de antes se
     quedan donde estaban, sin usarse (como en la fila 787). Si ya hay una lista con tareas, no se toca y se dice.
     Devuelve { pasos, cambia, hecho, saltado }. */
  function listaNueva(pasos, tareas, hacerTarea, nuevoId, sustituir) {
    var copia = clon(pasos || []), r = { pasos: copia, cambia: false, hecho: [], saltado: [] };
    if (!(tareas || []).length) return r;
    var hay = listaDe(copia);
    /* Fila 858: `sustituir` (la guía propuesta por Claude) cambia la lista que haya por la del paquete. */
    if (hay && (hay.guion || []).length && !sustituir) { r.saltado.push('La guía ya tiene una lista de tareas escrita: no se toca'); return r; }
    var guion = tareas.map(hacerTarea);
    if (hay && (hay.guion || []).length) r.hecho.push('Sustituye a la guía de ' + hay.guion.filter(function (g) { return !g.rotulo; }).length + ' tareas que tenía');
    if (hay) hay.guion = guion;
    else copia.push({ id: nuevoId(), titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion });
    r.cambia = true; r.hecho.push('Guía de ' + guion.length + (guion.length === 1 ? ' tarea' : ' tareas') + ' escrita');
    return r;
  }

  /* Fila 807: cambiar el tipo de documento de plantillas que ya están en el centro.
     `plantillas`: las del centro (`{ nombre, tipo, tipoDocumento }`); `cambios`: [{ nombre, de, a }]. Solo las del tipo de asunto
     dado y solo si su tipo de documento es `de` (si alguien lo cambió, no se toca). Devuelve { mover: [{ plantilla, a }], hecho, saltado }. */
  function tipoDocumentoDePlantillas(plantillas, tipoAsunto, cambios) {
    var r = { mover: [], hecho: [], saltado: [] };
    (cambios || []).forEach(function (c) {
      var p = (plantillas || []).filter(function (x) { return x.nombre === c.nombre && n(x.tipo) === n(tipoAsunto); })[0];
      if (!p) { r.saltado.push('Plantilla «' + c.nombre + '»: no está'); return; }
      if (n(p.tipoDocumento) === n(c.a)) { r.saltado.push('Plantilla «' + c.nombre + '»: ya es de «' + c.a + '»'); return; }
      if (n(p.tipoDocumento) !== n(c.de)) { r.saltado.push('Plantilla «' + c.nombre + '»: su tipo de documento lo ha cambiado alguien, no se toca'); return; }
      r.mover.push({ plantilla: p, a: c.a }); r.hecho.push('Plantilla «' + c.nombre + '» pasa a «' + c.a + '»');
    });
    return r;
  }

  /* Fila 899: cambiar a qué tipo de documento adjunta una plantilla de correo del tipo (el campo `adjuntar`).
     `correos`: las del centro (`{ nombre, tipo, adjuntar }`); `cambios`: [{ nombre, de, a }]. Solo las del tipo de asunto dado y solo si lo
     que adjunta hoy es `de` (si ya es `a`, nada; si es otra cosa, lo cambió alguien y no se toca). Devuelve { mover: [{ plantilla, a }], hecho, saltado }. */
  function adjuntarDeCorreos(correos, tipoAsunto, cambios) {
    var r = { mover: [], hecho: [], saltado: [] };
    (cambios || []).forEach(function (c) {
      var p = (correos || []).filter(function (x) { return x.nombre === c.nombre && n(x.tipo) === n(tipoAsunto); })[0];
      if (!p) { r.saltado.push('Correo «' + c.nombre + '»: no está'); return; }
      if (n(p.adjuntar) === n(c.a)) { r.saltado.push('Correo «' + c.nombre + '»: ya adjunta «' + c.a + '»'); return; }
      if (n(p.adjuntar) !== n(c.de)) { r.saltado.push('Correo «' + c.nombre + '»: lo que adjunta lo ha cambiado alguien, no se toca'); return; }
      r.mover.push({ plantilla: p, a: c.a }); r.hecho.push('Correo «' + c.nombre + '» pasa a adjuntar «' + c.a + '»');
    });
    return r;
  }

  /* Fila 809: la huella de unos bytes (largo y suma FNV-1a), la misma que usa la pasada del aula de convivencia (fila 836). */
  function huella(buffer) {
    var v = new Uint8Array(buffer), h = 0x811c9dc5;
    for (var i = 0; i < v.length; i++) { h ^= v[i]; h = Math.imul(h, 16777619) >>> 0; }
    return v.length + ':' + h.toString(16);
  }

  /* Fila 809: qué hacer con el Word de una plantilla que cambia y que ya está en el centro.
     `actual`, `nueva`: las huellas del que hay y del de ahora; `anteriores`: las de las versiones de antes de la app.
     'igual' (ya es el de ahora, nada) · 'poner' (es uno de antes de la app, nadie lo tocó: se sustituye) · 'lado' (alguien lo cambió:
     no se toca y se añade el nuevo al lado). */
  function alDiaDePlantilla(actual, nueva, anteriores) {
    if (actual === nueva) return 'igual';
    return (anteriores || []).indexOf(actual) !== -1 ? 'poner' : 'lado';
  }

  /* Los datos del asunto. `config` es lo que devuelve `Campos.leer` (`propios`, `porTipo`).
     `campos`: [{ nombre, clase, valores, obligatorio, sinPedirAlCrear }]; `valores`: [{ campo, anadir: [..] }].
     Devuelve { nuevos: [campo del paquete sin propio], colgar: [{ nombre, obligatorio, sinPedirAlCrear }],
                valores: [{ nombre, anadir }], hecho, saltado }. Los `nuevos` y los `colgar` se escriben después, en ese orden. */
  function campos(config, tipo, camposPaquete, valoresPaquete) {
    var propios = (config && config.propios) || [], lista = ((config && config.porTipo) || {})[tipo] || [];
    var r = { nuevos: [], colgar: [], valores: [], hecho: [], saltado: [] };
    var propio = function (nombre) { return propios.filter(function (p) { return n(p.nombre) === n(nombre); })[0]; };
    (camposPaquete || []).forEach(function (c) {
      var p = propio(c.nombre);
      if (!p) { r.nuevos.push(c); r.hecho.push('Dato «' + c.nombre + '» creado'); }
      var puesto = p && lista.some(function (x) { return x.origen === 'propio' && x.id === p.id; });
      if (!puesto) { r.colgar.push({ nombre: c.nombre, obligatorio: !!c.obligatorio, sinPedirAlCrear: !!c.sinPedirAlCrear }); r.hecho.push('Dato «' + c.nombre + '» puesto en el tipo'); }
      else r.saltado.push('Dato «' + c.nombre + '»: ya está en el tipo');
    });
    (valoresPaquete || []).forEach(function (v) {
      var p = propio(v.campo), nuevo = (camposPaquete || []).filter(function (c) { return n(c.nombre) === n(v.campo); })[0];
      if (!p && !nuevo) { r.saltado.push('Valores de «' + v.campo + '»: el dato no existe'); return; }
      if (p && p.clase !== 'lista') { r.saltado.push('Valores de «' + v.campo + '»: no es una lista'); return; }
      var hay = ((p && p.valores) || (nuevo && nuevo.valores) || []).map(n);
      var faltan = (v.anadir || []).filter(function (x) { return hay.indexOf(n(x)) === -1; });
      if (!faltan.length) { r.saltado.push('Valores de «' + v.campo + '»: ya están'); return; }
      r.valores.push({ nombre: v.campo, anadir: faltan }); r.hecho.push('«' + v.campo + '»: valores nuevos ' + faltan.join(', '));
    });
    return r;
  }

  /* Los tipos de documento: los que faltan en la lista, y los que faltan con su recorrido. [{ nombre, recorrido }] */
  function tiposDeDocumento(existentes, pedidos, tienenRecorrido) {
    var r = { nuevos: [], recorridos: [], hecho: [], saltado: [] };
    (pedidos || []).forEach(function (d) {
      var esta = (existentes || []).some(function (x) { return n(x) === n(d.nombre); });
      if (!esta) { r.nuevos.push(d.nombre); r.hecho.push('Tipo de documento «' + d.nombre + '» creado'); } else r.saltado.push('Tipo de documento «' + d.nombre + '»: ya está');
      if (!d.recorrido) return;
      if (tienenRecorrido(d.nombre)) { r.saltado.push('«' + d.nombre + '»: ya tiene recorrido, no se toca'); return; }
      r.recorridos.push(d); r.hecho.push('Recorrido de «' + d.nombre + '» puesto');
    });
    return r;
  }

  /* Las marcas del tipo: { sinHitos, activar }. `tipo` es el objeto del centro. Devuelve { cambios: {campo: valor}, hecho, saltado }. */
  function marcas(tipo, pedidas) {
    var r = { cambios: {}, hecho: [], saltado: [] };
    pedidas = pedidas || {};
    if (pedidas.sinHitos) { if (tipo.sinHitos) r.saltado.push('«Sin hitos»: ya estaba'); else { r.cambios.sinHitos = true; r.hecho.push('Tipo pasado a «Sin hitos»'); } }
    if (pedidas.activar) { if (tipo.desactivado) { r.cambios.desactivado = undefined; r.hecho.push('Tipo vuelto a activar'); } else r.saltado.push('Activar: el tipo ya estaba activo'); }
    return r;
  }

  return { huella: huella, alDiaDePlantilla: alDiaDePlantilla, guia: guia, listaNueva: listaNueva, tipoDocumentoDePlantillas: tipoDocumentoDePlantillas, adjuntarDeCorreos: adjuntarDeCorreos, campos: campos, tiposDeDocumento: tiposDeDocumento, marcas: marcas, listaDe: listaDe };
})();
window.PaqueteDeTipoCalculo = PaqueteDeTipoCalculo;
