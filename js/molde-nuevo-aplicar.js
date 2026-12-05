/* ============================================================
   molde-nuevo-aplicar.js — lo que escribe «Pasar los tipos al molde nuevo»
   (fila 787, docs/787-PASAR-LOS-TIPOS-AL-MOLDE-NUEVO.md; tema 795). El cálculo
   de solo lectura está en js/molde-nuevo.js; la pantalla, en js/molde-nuevo-pantalla.js.

   Orden (cada fichero de `_GESTOR` por su propia cola, releyendo antes de escribir):
   (1) unir tipos de asunto con `TiposUnir.unir`; (2) unir tipos de documento; (3) tipos de documento nuevos, el cambio de
   tipo en plantillas y correos, y los que se quitan; (4) recorridos, solo a los tipos que no tienen ya uno; (5) a quién se
   espera; (6) datos del asunto; (7) guías; (8) la tarea «Copiar a otra carpeta» va dentro de la guía; (9) correos; (10) la
   casilla «Sin hitos» de cada tipo. Al final, la marca `molde-nuevo.json` en `_GESTOR`.

   Los asuntos abiertos no cambian. Antes de escribir las guías se guarda una copia de `guias.json`.
   ============================================================ */
var MoldeNuevoAplicar = (function () {

  var M = MoldeNuevo, n = M.n;
  var corriendo = false;

  function enFila(fichero, fn) { return App.enFila ? App.enFila(fichero, fn) : fn(); }
  function dos(x) { return String(x).padStart(2, '0'); }
  function sello() { var d = new Date(); return '' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' + dos(d.getHours()) + dos(d.getMinutes()); }
  function aviso(r, texto, e) { r.avisos.push(texto + (e ? ': ' + U.mensajeDeError(e) : '')); }

  /* (1) Unir tipos de asunto. Si una unión falla, ámbar y se sigue con lo demás. */
  async function unirTipos(datos, r) {
    for (var i = 0; i < (datos.unirTipos || []).length; i++) {
      var u = datos.unirTipos[i], a = M.tipoExacto(u.desaparece), b = M.tipoExacto(u.seQueda);
      if (!a || !b) continue;
      try {
        var res = await TiposUnir.unir(a, b);
        r.tiposUnidos++;
        r.asuntosPasados += res.asuntos.pasados;
        (res.asuntos.saltados || []).forEach(function (s) { aviso(r, 'Unión «' + u.desaparece + '» → «' + u.seQueda + '»: ' + s); });
        if (res.asuntos.error) aviso(r, 'Unión «' + u.desaparece + '» → «' + u.seQueda + '»: no se pudieron pasar sus asuntos abiertos', res.asuntos.error);
      } catch (e) { aviso(r, 'No he podido unir «' + u.desaparece + '» con «' + u.seQueda + '»', e); }
    }
  }

  /* (2) y (3) Tipos de documento. */
  async function tiposDeDocumento(datos, r, antes) {
    var gestor = App.E.gestor, lista = App.E.tiposDocumento, cambia = false;
    var esta = function (x) { return lista.some(function (y) { return n(y) === n(x); }); };
    for (var i = 0; i < (datos.unirTiposDocumento || []).length; i++) {
      var u = datos.unirTiposDocumento[i];
      if (!esta(u.desaparece)) continue;
      if (!esta(u.seQueda)) { await Borrados.revivir(gestor, 'tiposDocumento', u.seQueda); lista.push(u.seQueda); }
      App.E.tiposDocumento = lista = lista.filter(function (x) { return n(x) !== n(u.desaparece); });
      await Borrados.marcar(gestor, 'tiposDocumento', u.desaparece);
      if (window.RecorridoTipo) await RecorridoTipo.mover(u.desaparece, u.seQueda);
      await Plantillas.guardar(gestor, function (a) {
        (a.documentos || []).forEach(function (p) { if (n(p.tipoDocumento) === n(u.desaparece)) p.tipoDocumento = u.seQueda; });
        (a.lista || []).forEach(function (p) { if (n(p.adjuntar) === n(u.desaparece)) p.adjuntar = u.seQueda; });
        var ex = a.extractosPorTipo || {};
        if (ex[u.desaparece] !== undefined) { if (ex[u.seQueda] === undefined) ex[u.seQueda] = ex[u.desaparece]; delete ex[u.desaparece]; }
        return a;
      });
      r.tiposDocumentoUnidos++; cambia = true;
    }
    for (var j = 0; j < (datos.tiposDocumentoNuevos || []).length; j++) {
      var nombre = datos.tiposDocumentoNuevos[j];
      if (esta(nombre)) continue;
      await Borrados.revivir(gestor, 'tiposDocumento', nombre);
      lista.push(nombre); r.tiposDocumentoNuevos++; cambia = true;
    }
    if (cambia) { await App.guardarTiposDocumento(); if (App.pintarTiposDeDocumento) App.pintarTiposDeDocumento(); }

    /* El cambio de tipo en las plantillas y los correos que nombran uno viejo. */
    if ((datos.cambiarTipoDocumento || []).length) {
      await Plantillas.guardar(gestor, function (a) {
        datos.cambiarTipoDocumento.forEach(function (c) {
          var l = c.clase === 'correo' ? a.lista : a.documentos;
          var p = (l || []).filter(function (x) { return x.tipo === c.tipo && x.nombre === c.nombre; })[0];
          if (p && p[c.campo] === c.de) { p[c.campo] = c.a; r.tiposDocumentoCambian++; }
        });
        return a;
      });
    }
    /* Lo que se quita, a la papelera, solo si nada lo nombra ya. */
    for (var k = 0; k < (datos.borrarTiposDocumento || []).length; k++) {
      var q = datos.borrarTiposDocumento[k];
      if (!esta(q)) continue;
      if (antes.siguenUsando.some(function (s) { return s.indexOf('Sigue usando ' + q + ':') === 0; })) { aviso(r, 'El tipo de documento «' + q + '» se queda: todavía lo usan otras cosas'); continue; }
      var pos = lista.indexOf(q);
      App.E.tiposDocumento = lista = lista.filter(function (x) { return x !== q; });
      await Borrados.marcar(gestor, 'tiposDocumento', q);
      await App.guardarTiposDocumento();
      await window.Papelera.mandarDato('tipo-documento', q, null, { nombre: q, posicion: pos });
      r.tiposDocumentoQuitados++;
      if (App.pintarTiposDeDocumento) App.pintarTiposDeDocumento();
    }
  }

  /* (4) Los recorridos, solo a los tipos que no tienen ya uno. */
  async function recorridos(datos, r) {
    var docs = App.E.tiposDocumento || [], quitar = (datos.sinRecorridoAProposito || []).map(n);
    var nombres = Object.keys(datos.recorridos || {});
    for (var i = 0; i < nombres.length; i++) {
      var t = nombres[i];
      if (quitar.indexOf(n(t)) !== -1 || RecorridoTipo.tiene(t)) continue;
      if (!docs.some(function (x) { return n(x) === n(t); })) continue;
      await RecorridoTipo.poner(t, datos.recorridos[t]);
      r.recorridos++;
    }
  }

  /* (5) «A quién esperamos»: lo que no esté, se crea como hace «+ Nuevo…». */
  async function esperas(datos, r) {
    var ajustes = ((await Hitos.leer()) || {}).ajustes;
    for (var i = 0; i < (datos.aQuienSeEspera || []).length; i++) {
      var nombre = datos.aQuienSeEspera[i];
      if (M.idDeEspera(nombre, ajustes)) continue;
      var id = 'r' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36) + i;
      await Hitos.anadirResponsable(id, nombre);
      r.esperasNuevas++;
      ajustes = ((await Hitos.leer()) || {}).ajustes;
    }
    return ajustes;
  }

  /* (6) Los datos del asunto: los nuevos se crean y se cuelgan de sus tipos; los que ya existen solo se cuelgan. */
  async function campos(datos, r) {
    var gestor = App.E.gestor;
    await enFila('campos.json', async function () {
      var config = await Campos.leer(gestor);
      for (var i = 0; i < (datos.campos || []).length; i++) {
        var c = datos.campos[i];
        var propio = (config.propios || []).filter(function (p) { return n(p.nombre) === n(c.nombre); })[0];
        if (!propio && c.yaExiste) continue;
        if (!propio) {
          propio = { id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36) + i, nombre: c.nombre, clase: c.clase || 'texto', valores: c.valores || [] };
          config = await Campos.guardarPropios(gestor, function (l) { l.push(propio); return l; });
          r.camposNuevos++;
        }
        for (var j = 0; j < (c.tipos || []).length; j++) {
          var tipo = M.tipoExacto(c.tipos[j]);
          if (!tipo) continue;
          var lista = ((config.porTipo || {})[tipo.tipo] || []).slice(), cambia = false;
          var hay = lista.filter(function (x) { return x.origen === 'propio' && x.id === propio.id; })[0];
          if (!hay) { lista.push({ origen: 'propio', id: propio.id, obligatorio: !!c.obligatorio, enNombre: false }); cambia = true; }
          else if (c.obligatorio && !hay.obligatorio) { hay.obligatorio = true; cambia = true; }
          if (cambia) { config = await Campos.guardarConfigDeTipo(gestor, tipo.tipo, lista); r.camposColgados++; }
        }
      }
      App.E.campos = config;
    });
  }

  /* Una tarea de las del archivo de datos, como la guarda la guía de un tipo «sin hitos». */
  function tareaDe(t, ajustes) {
    var g = { id: GuiasGuion.nuevoId(), texto: t.texto };
    if (t.rotulo) { g.rotulo = true; return g; }   /* fila 809: un rótulo solo nombra el grupo de tareas de debajo (fila 706) */
    if (t.comoSeHace) g.comoSeHace = t.comoSeHace;
    if (t.papel) g.papel = t.papel;
    if (t.soloSi) g.soloSi = { campo: t.soloSi.campo, valores: (t.soloSi.valores || []).slice() };
    if (t.soloSi && (t.soloSi.ademas || []).length) g.soloSi.ademas = t.soloSi.ademas.map(function (y) { return { campo: y.campo, valores: (y.valores || []).slice() }; });   /* fila 844: dos condiciones a la vez */
    if (t.esperaA) { var id = M.idDeEspera(t.esperaA, ajustes); if (id) { g.esperaA = id; if (t.naceEsperando) g.naceEsperando = true; } }   /* fila 864: nace esperando */
    if (t.copiar) { g.accion = 'copiar'; g.receta = { carpeta: '', carpetaId: '', patron: t.copiar.nombre || '' }; }
    return g;
  }

  /* (7) y (8) Las guías, todas en una sola escritura de `guias.json`. Devuelve los tipos que han recibido guía. */
  async function guias(datos, r, ajustes) {
    var g = M.gestor(), todas = JSON.parse(JSON.stringify(GuiasDelCentro.todas() || {}));
    var sust = datos.guiasQueSustituyen || [], hechos = [];
    var nuevas = {};
    function ponerLista(tipo, guion) {
      var pasos = todas[tipo] || [];
      if (M.tieneLista(pasos) && sust.indexOf(tipo) === -1) return;   /* ya dicho en la lista previa */
      var resto = pasos.filter(function (p) { return !(p && p.listaDeTareas); });
      var lista = { id: Guias.nuevoId(), titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion };
      nuevas[tipo] = Guias.normalizar(resto.concat([lista]));
      hechos.push(tipo);
    }
    Object.keys(datos.guias || {}).forEach(function (tipo) {
      if (!M.tipoExacto(tipo)) return;
      ponerLista(tipo, datos.guias[tipo].map(function (t) { return tareaDe(t, ajustes); }));
    });
    (datos.guiaCopiada || []).forEach(function (c) {
      if (!M.tipoExacto(c.tipo)) return;
      var origen = M.listaDe(todas[c.de]);
      if (!origen) return;
      ponerLista(c.tipo, M.guionCopiado(origen.guion, c.sinLasQueMiran));
    });
    if (!hechos.length) return hechos;
    await Carpetas.guardarJson(g, 'guias-antes-del-molde-nuevo-' + sello() + '.json', todas);
    await ColaGuardado.poner('guias.json', async function () {
      var leido = await Carpetas.leerJson(g, 'guias.json');
      var datosG = (leido && typeof leido === 'object') ? leido : {};
      hechos.forEach(function (t) { datosG[t] = nuevas[t]; });
      await Copias.guardar(g, 'guias.json', datosG);
    });
    await GuiasDelCentro.recargar();
    r.guias = hechos.length;
    r.tareas = hechos.reduce(function (s, t) { return s + (M.listaDe(nuevas[t]).guion || []).length; }, 0);
    return hechos;
  }

  /* (9) Los correos: lo que cambia, solo si el trozo está tal cual; el nuevo, solo si no existe. */
  async function correos(datos, r) {
    if (!(datos.correos || []).length) return;
    await Plantillas.guardar(App.E.gestor, function (a) {
      datos.correos.forEach(function (c) {
        var p = (a.lista || []).filter(function (x) { return x.tipo === c.tipo && x.nombre === c.nombre; })[0];
        if (c.nuevo) {
          var t = M.tipoExacto(c.tipo);
          if (p || !t) return;
          var nuevo = { id: Plantillas.idNuevo(), tipo: t.tipo, categoria: Nombres.categoriasDe(t)[0], nombre: c.nombre, texto: c.texto };
          if (c.adjuntar) nuevo.adjuntar = c.adjuntar;
          if (c.para && c.para.length) nuevo.para = c.para.slice();
          a.lista = (a.lista || []).concat([nuevo]);
          r.correosNuevos++;
          return;
        }
        if (!p) return;
        var cambio = false;
        (c.cambiar || []).forEach(function (par) {
          if (String(p.texto || '').indexOf(par[0]) !== -1) { p.texto = String(p.texto).replace(par[0], par[1]); cambio = true; }
        });
        if (c.adjuntar && p.adjuntar !== c.adjuntar) { p.adjuntar = c.adjuntar; cambio = true; }
        if (cambio) r.correosCambian++;
      });
      return a;
    });
  }

  /* El botón «Pasarlos». Devuelve el resumen de lo hecho. */
  async function aplicar() {
    var g = M.gestor();
    if (!g || !App.E || !App.E.tipos) throw new Error('No hay carpeta de ajustes señalada.');
    if (window.SoloConsulta && SoloConsulta.activo()) throw new Error(SoloConsulta.textoError ? SoloConsulta.textoError() : 'Solo consulta: no se ha guardado nada.');
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) throw new Error('Hay un guardado en marcha: espera un momento y vuelve a intentarlo.');
    if (corriendo) throw new Error('Ya se está pasando.');
    corriendo = true;
    try {
      var datos = await M.leerDatos();
      var antes = await M.calcular(datos);
      var r = { tiposUnidos: 0, asuntosPasados: 0, tiposDocumentoUnidos: 0, tiposDocumentoNuevos: 0, tiposDocumentoCambian: 0, tiposDocumentoQuitados: 0,
                recorridos: 0, esperasNuevas: 0, camposNuevos: 0, camposColgados: 0, guias: 0, tareas: 0, saltadas: antes.saltadas.slice(), correosCambian: 0, correosNuevos: 0,
                sinHitos: 0, noEncontrado: antes.noEncontrado.slice(), avisos: [] };
      await unirTipos(datos, r);
      await tiposDeDocumento(datos, r, antes);
      await recorridos(datos, r);
      var ajustes = await esperas(datos, r);
      await campos(datos, r);
      await guias(datos, r, ajustes);
      await correos(datos, r);
      /* (10) «Sin hitos»: los que llevan guía y los de la guía vacía. */
      var marcar = antes.conGuia.map(function (x) { return x.tipo; }).concat(antes.vacia), cambiado = false;
      marcar.forEach(function (nombre) { var t = M.tipoExacto(nombre); if (t && !t.sinHitos) { t.sinHitos = true; r.sinHitos++; cambiado = true; } });
      if (cambiado) await App.guardarTipos();
      await Copias.guardar(g, M.MARCA, { version: M.VERSION, aplicado: new Date().toISOString(), tipos: r.sinHitos, guias: r.guias, tareas: r.tareas });
      M.ponerMarca({ version: M.VERSION, aplicado: new Date().toISOString() });
      if (window.Gestor && Gestor.recargar) { try { await Gestor.recargar(); } catch (e) { /* solo pintar */ } }
      return r;
    } finally {
      corriendo = false;
    }
  }

  return { aplicar: aplicar, _tareaDe: tareaDe };
})();
window.MoldeNuevoAplicar = MoldeNuevoAplicar;
