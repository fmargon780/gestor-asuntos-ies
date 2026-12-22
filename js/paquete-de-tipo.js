/* ============================================================
   paquete-de-tipo.js — «Una sola forma de poner al día un tipo de asunto»
   (fila 871, docs/871-PIEZA-APLICAR-UN-PAQUETE.md; forma del paquete y ejemplo: docs/contexto/PAQUETES-DE-TIPO.md).

   Recibe un PAQUETE (un JSON de `datos-biblioteca/`) y lo aplica a un tipo de asunto del centro: tareas de la guía,
   datos del asunto y valores nuevos de una lista, tipos de documento con su recorrido, plantillas y marcas del tipo.
   El cálculo (puro) está en js/paquete-de-tipo-calculo.js; aquí solo se lee y se escribe.

   Reglas, las mismas para todos los paquetes:
   - Una sola vez por centro: la marca `paquete-<id>.json` de `_GESTOR` dice que ya se hizo.
   - Todo se escribe por la cola de guardado de cada fichero; nada con solo consulta ni con un guardado en marcha.
   - Fusiona y no pisa: lo que alguien cambió a mano no se toca, y se dice.
   - Si el paquete necesita algo antes (una marca de otra pasada) o el centro no tiene el tipo, no hace nada y no
     pone la marca: se vuelve a mirar la próxima vez.
   - Se encargan de llamarla las filas que usan un paquete; esta pieza no se engancha sola a «al entrar».
   Devuelve { estado, hecho: [frases], saltado: [frases] } con estado: hecho · ya · espera · sin-tipo · consulta · ocupado.
   ============================================================ */
var PaqueteDeTipo = (function () {

  var C = PaqueteDeTipoCalculo;
  var corriendo = false;

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }
  function enFila(fichero, fn) { return App.enFila ? App.enFila(fichero, fn) : fn(); }
  function marcaDe(paquete) { return 'paquete-' + paquete.id + '.json'; }
  function idNuevo(i) { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36) + i; }
  function fin(estado, hecho, saltado) { return { estado: estado, hecho: hecho || [], saltado: saltado || [] }; }

  async function leerMarca(nombre) {
    try { return await Carpetas.leerJson(gestor(), nombre); } catch (e) { return null; }
  }

  /* Lo que el paquete necesita antes: marcas de `_GESTOR` ya puestas. Devuelve las que faltan. */
  async function faltaAntes(paquete) {
    var faltan = [], marcas = (paquete.necesita && paquete.necesita.marcas) || [];
    for (var i = 0; i < marcas.length; i++) if (!(await leerMarca(marcas[i]))) faltan.push(marcas[i]);
    return faltan;
  }

  /* Los datos del asunto: crea los propios que falten, los cuelga del tipo y añade los valores nuevos a las listas. */
  async function escribirCampos(tipo, plan) {
    if (!plan.nuevos.length && !plan.colgar.length && !plan.valores.length) return;
    var g = App.E.gestor;
    await enFila('campos.json', async function () {
      var config = await Campos.leer(g);
      var propio = function (nombre) { return (config.propios || []).filter(function (p) { return n(p.nombre) === n(nombre); })[0]; };
      for (var i = 0; i < plan.nuevos.length; i++) {
        var c = plan.nuevos[i];
        if (propio(c.nombre)) continue;
        var p = { id: idNuevo(i), nombre: c.nombre, clase: c.clase || 'texto', valores: (c.valores || []).slice() };
        config = await Campos.guardarPropios(g, function (l) { l.push(p); return l; });
      }
      for (var j = 0; j < plan.valores.length; j++) {
        var v = plan.valores[j];
        config = await Campos.guardarPropios(g, function (l) {
          l.forEach(function (x) { if (n(x.nombre) === n(v.nombre)) x.valores = (x.valores || []).concat(v.anadir.filter(function (a) { return (x.valores || []).map(n).indexOf(n(a)) === -1; })); });
          return l;
        });
      }
      var lista = ((config.porTipo || {})[tipo.tipo] || []).slice(), cambia = false;
      plan.colgar.forEach(function (c) {
        var p = propio(c.nombre);
        if (!p || lista.some(function (x) { return x.origen === 'propio' && x.id === p.id; })) return;
        var e = { origen: 'propio', id: p.id, obligatorio: c.obligatorio, enNombre: false };
        if (c.sinPedirAlCrear) e.sinPedirAlCrear = true;
        lista.push(e); cambia = true;
      });
      if (cambia) config = await Campos.guardarConfigDeTipo(g, tipo.tipo, lista);
      App.E.campos = config;
    });
  }

  /* Los tipos de documento nuevos y su recorrido. */
  async function escribirTiposDeDocumento(plan, paquete) {
    if (plan.nuevos.length) {
      for (var i = 0; i < plan.nuevos.length; i++) {
        await Borrados.revivir(App.E.gestor, 'tiposDocumento', plan.nuevos[i]);
        App.E.tiposDocumento.push(plan.nuevos[i]);
      }
      await App.guardarTiposDocumento();
      if (App.pintarTiposDeDocumento) App.pintarTiposDeDocumento();
    }
    for (var j = 0; j < plan.recorridos.length; j++) await RecorridoTipo.poner(plan.recorridos[j].nombre, plan.recorridos[j].recorrido);
    /* Fila 1047: los campos de un tipo de documento, solo si aún no tiene ninguno. */
    var conCampos = (paquete.tiposDocumento || []).filter(function (t) { return (t.campos || []).length; });
    for (var k = 0; k < conCampos.length; k++) {
      await enFila('campos.json', async function () {
        var t = conCampos[k];
        if (Campos.camposDeDocumento(await Campos.leer(App.E.gestor), t.nombre).length) return;
        App.E.campos = await Campos.guardarCamposDeDocumento(App.E.gestor, t.nombre, t.campos);
      });
    }
  }

  /* Las plantillas: las del índice de la biblioteca se dan de alta (sin duplicar) y las que se dicen pasan a este tipo. */
  async function escribirPlantillas(paquete, tipo, r) {
    var p = paquete.plantillas;
    if (!p) return;
    if (p.indice) {
      var c = await PlantillasCentro.cargar({ soloTipo: p.indice, tipoReal: tipo.tipo });
      var nuevas = (c.documentosNuevos || 0) + (c.correoNuevo || 0);
      if (nuevas) r.hecho.push(nuevas + (nuevas === 1 ? ' plantilla nueva' : ' plantillas nuevas')); else r.saltado.push('Plantillas de «' + p.indice + '»: ya estaban');
    }
    if ((p.tipoDocumento || []).length) {   /* fila 807: plantillas que ya estaban y cambian de tipo de documento */
      var cambio = null;
      await Plantillas.guardar(App.E.gestor, function (a) {
        cambio = C.tipoDocumentoDePlantillas((a.documentos || []).concat(a.lista || []), tipo.tipo, p.tipoDocumento);
        cambio.mover.forEach(function (m) { m.plantilla.tipoDocumento = m.a; });
        return a;
      });
      if (cambio) { r.hecho.push.apply(r.hecho, cambio.hecho); r.saltado.push.apply(r.saltado, cambio.saltado); }
    }
    if ((p.adjuntar || []).length) {   /* fila 899: a qué tipo de documento adjunta un correo del tipo */
      var cambioCorreo = null;
      await Plantillas.guardar(App.E.gestor, function (a) {
        cambioCorreo = C.adjuntarDeCorreos(a.lista || [], tipo.tipo, p.adjuntar);
        cambioCorreo.mover.forEach(function (m) { m.plantilla.adjuntar = m.a; });
        return a;
      });
      if (cambioCorreo) { r.hecho.push.apply(r.hecho, cambioCorreo.hecho); r.saltado.push.apply(r.saltado, cambioCorreo.saltado); }
    }
    if ((p.alDia || []).length) await ponerAlDiaPlantillas(p.alDia, tipo, r);   /* fila 809 */
    if ((p.pasan || []).length) {
      var movidas = 0;
      await Plantillas.guardar(App.E.gestor, function (a) {
        p.pasan.forEach(function (q) {
          (a.documentos || []).concat(a.lista || []).forEach(function (x) {
            if (x.nombre === q.nombre && n(x.tipo) === n(q.deTipo)) { x.tipo = tipo.tipo; movidas++; }
          });
        });
        return a;
      });
      if (movidas) r.hecho.push(movidas + (movidas === 1 ? ' plantilla pasa' : ' plantillas pasan') + ' al tipo'); else r.saltado.push('Plantillas que pasan: no hay ninguna que pasar');
    }
  }

  /* Fila 809: las plantillas de Word que cambian y que ya están en el centro. Cada una: { nombre, fichero, huellas: [las de las versiones
     de antes de la app], alLado: { nombre, fichero } }. Si el Word del centro es uno de antes, se sustituye por el de ahora; si alguien lo
     cambió, no se toca, se añade la versión nueva al lado con otro nombre y sale un aviso ámbar. */
  async function ponerAlDiaPlantillas(lista, tipo, r) {
    var carpeta = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
    var propios = window.TiposNombre ? TiposNombre.nombresDe(tipo.tipo) : [n(tipo.tipo)];
    var avisar = [];
    for (var i = 0; i < lista.length; i++) {
      var e = lista[i];
      var a = await Plantillas.cargar(App.E.gestor);
      var doc = (a.documentos || []).filter(function (p) { return p.fichero === e.fichero && n(p.nombre) === n(e.nombre) && propios.indexOf(n(p.tipo)) !== -1; })[0];
      if (!doc) { r.saltado.push('Plantilla «' + e.nombre + '»: no está en el centro'); continue; }
      var actual;
      try { actual = await (await (await carpeta.getFileHandle(doc.fichero)).getFile()).arrayBuffer(); } catch (err) { r.saltado.push('Plantilla «' + e.nombre + '»: no está su fichero'); continue; }
      var nuevo = await App.leerFicheroDeLaApp('plantillas/' + e.fichero, 'binario');
      var que = C.alDiaDePlantilla(C.huella(actual), C.huella(nuevo), e.huellas);
      if (que === 'igual') { r.saltado.push('Plantilla «' + e.nombre + '»: ya está al día'); continue; }
      if (que === 'poner') { await Carpetas.escribirBytes(carpeta, doc.fichero, nuevo); r.hecho.push('Plantilla «' + e.nombre + '» puesta al día'); continue; }
      var lado = e.alLado || {};
      if (!lado.nombre || !lado.fichero || (a.documentos || []).some(function (p) { return p.fichero === lado.fichero || n(p.nombre) === n(lado.nombre); })) {
        r.saltado.push('Plantilla «' + e.nombre + '»: la has cambiado tú, no se toca' + (lado.nombre ? ' (la nueva ya está al lado)' : '')); continue;   /* sin `alLado` (fila 895): ni se añade nada ni se avisa */
      }
      await Carpetas.escribirBytes(carpeta, lado.fichero, nuevo);
      await Plantillas.guardar(App.E.gestor, function (x) {
        x.documentos = (x.documentos || []).concat([{ id: Plantillas.idNuevoDocumento(), tipo: doc.tipo, categoria: doc.categoria, nombre: lado.nombre, fichero: lado.fichero,
          tipoDocumento: doc.tipoDocumento, texto: doc.texto || '', firmante: doc.firmante || '', vistoBueno: doc.vistoBueno || '' }]);
        return x;
      });
      r.hecho.push('Plantilla «' + lado.nombre + '» añadida al lado de la tuya');
      r.saltado.push('Plantilla «' + e.nombre + '»: la has cambiado tú, no se toca');
      avisar.push(e.nombre);
    }
    if (avisar.length && window.U && U.aviso) U.aviso('La plantilla «' + avisar[0] + '» la has cambiado tú: no la he puesto al día. Al lado tienes la nueva, para que la compares.', 'ambar');
  }

  /* La guía: todas las operaciones en una sola escritura. `lista` (fila 807) la escribe antes, si el tipo aún no tiene lista. */
  async function escribirGuia(paquete, tipo, r) {
    if (!(paquete.guia || []).length && !(paquete.lista || []).length) return;
    var ajustes = ((await Hitos.leer()) || {}).ajustes;
    var hacer = function (t) { return MoldeNuevoAplicar._tareaDe(t, ajustes); };
    var calc = null;
    await GuiasDelCentro.cambiarPasos(tipo.tipo, function (pasos) {
      var base = C.listaNueva(pasos, paquete.lista, hacer, Guias.nuevoId, !!paquete.sustituirLista);
      var ops = C.guia(base.pasos, paquete.guia, hacer);
      calc = { cambia: base.cambia || ops.cambia, pasos: ops.pasos, hecho: base.hecho.concat(ops.hecho), saltado: base.saltado.concat(ops.saltado) };
      if (!calc.cambia) return false;
      pasos.length = 0; calc.pasos.forEach(function (x) { pasos.push(x); });
    }, { sinLlevar: true });   /* los asuntos abiertos no cambian: solo los nuevos */
    if (calc) { r.hecho.push.apply(r.hecho, calc.hecho); r.saltado.push.apply(r.saltado, calc.saltado); }
  }

  /* Aplica el paquete. `opciones.forzar`: aunque la marca esté puesta (la copia de pruebas). */
  async function aplicar(paquete, opciones) {
    var forzar = !!(opciones && opciones.forzar);
    if (!paquete || !paquete.id || !paquete.tipo) throw new Error('El paquete no trae «id» ni «tipo».');
    if (window.SoloConsulta && SoloConsulta.activo()) return fin('consulta');
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return fin('ocupado');
    if (corriendo || !gestor() || !App.E || !App.E.tipos) return fin('ocupado');
    corriendo = true;
    try {
      var marca = await leerMarca(marcaDe(paquete));
      if (!forzar && marca && marca.version >= (paquete.version || 1)) return fin('ya');
      var faltan = await faltaAntes(paquete);
      if (faltan.length) return fin('espera', [], ['Falta antes: ' + faltan.join(', ')]);
      var tipo = (App.E.tipos || []).filter(function (t) { return t.tipo === paquete.tipo; })[0];
      if (!tipo) return fin('sin-tipo', [], ['El centro no tiene el tipo «' + paquete.tipo + '»']);

      var r = fin('hecho');
      function sumar(x) { r.hecho.push.apply(r.hecho, x.hecho); r.saltado.push.apply(r.saltado, x.saltado); }

      var m = C.marcas(tipo, paquete.marcas);
      sumar(m);
      if (Object.keys(m.cambios).length) {
        Object.keys(m.cambios).forEach(function (k) { if (m.cambios[k] === undefined) delete tipo[k]; else tipo[k] = m.cambios[k]; });
        await App.guardarTipos();
      }
      var campos = C.campos(await Campos.leer(App.E.gestor), tipo.tipo, paquete.campos, paquete.valores);
      sumar(campos);
      await escribirCampos(tipo, campos);
      var docs = C.tiposDeDocumento(App.E.tiposDocumento || [], paquete.tiposDocumento, function (nombre) { return RecorridoTipo.tiene(nombre); });
      sumar(docs);
      await escribirTiposDeDocumento(docs, paquete);
      await escribirPlantillas(paquete, tipo, r);
      await escribirGuia(paquete, tipo, r);

      await Copias.guardar(gestor(), marcaDe(paquete), { version: paquete.version || 1, aplicado: new Date().toISOString(), hecho: r.hecho.length, saltado: r.saltado.length });
      return r;
    } finally {
      corriendo = false;
    }
  }

  /* Lo mismo, leyendo el paquete de `datos-biblioteca/<nombre>.json`. */
  async function aplicarDe(nombre, opciones) {
    return aplicar(await App.leerFicheroDeLaApp('datos-biblioteca/' + nombre + '.json', 'json'), opciones);
  }

  return { aplicar: aplicar, aplicarDe: aplicarDe, marcaDe: marcaDe };
})();
window.PaqueteDeTipo = PaqueteDeTipo;
