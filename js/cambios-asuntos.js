/* ============================================================
   cambios-asuntos.js — lo que se cambia en un asunto de lista de tareas se apunta, para repasarlo en la guía
   (3-dic-2026, fila 824, docs/824-CAMBIOS-DE-LOS-ASUNTOS-A-REPASAR.md; parte del tema 694).

   Un fichero nuevo en `_GESTOR`, `cambios-asuntos.json`, siempre por `ColaGuardado` y releído justo antes de escribir:
     { cambios: [ { id, tipo, asunto, clase, tarea, origen, clave, antes, despues, papel, entrada, quien, dia,
                    repasado: { quien, dia, eleccion: 'pasar' | 'dejar' } } ] }
   `clase`: 'tarea-anadida' | 'frase-cambiada' | 'tarea-borrada' | 'dato-anadido' | 'plantilla-usada'.
   Se apunta al hacer el cambio, nunca comparando después con la guía. Un cambio repasado no se borra.
   Solo cuentan los asuntos de lista de tareas (`esDeLista`). Marcar hecha, esperar, anotar, ordenar o una tarea que no
   sale por su «Solo si» no son cambios. Cambiar dos veces la frase deja un solo cambio; borrar lo que se acababa de añadir
   quita el cambio.

   Lo que enseña el repaso (el editor de la guía) está en js/cambios-asuntos-repaso.js; lo que pasa a la guía, en
   js/cambios-asuntos-pasar.js. Si apuntar falla, el cambio del asunto ya está hecho: sale un aviso ámbar y nada más.
   ============================================================ */
var CambiosAsuntos = (function () {

  var F = 'cambios-asuntos.json';
  var CLASES = ['tarea-anadida', 'frase-cambiada', 'tarea-borrada', 'dato-anadido', 'plantilla-usada'];

  function texto(v) { return String(v == null ? '' : v).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function idNuevo() { return 'ca' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function quien() { return (window.App && App.E && App.E.usuario) || ''; }

  /* Un fichero a medias o raro no rompe nada. */
  function normalizar(d) {
    var cambios = lista(d && d.cambios).filter(function (c) { return c && c.id && CLASES.indexOf(c.clase) !== -1 && c.tipo && c.asunto; });
    return { cambios: cambios };
  }

  /* ---------- el disco ---------- */

  function gestor() { return window.Gestor && Gestor.carpetaGestor && Gestor.carpetaGestor(); }
  function enFila(fn) { return window.ColaGuardado ? ColaGuardado.poner(F, fn) : fn(); }

  async function leer() {
    var g = gestor(), d = null;
    if (g) { try { d = await Carpetas.leerJson(g, F); } catch (e) { d = null; } }
    return normalizar(d);
  }

  /* Lee, aplica `hacer` sobre lo que hay AHORA en el disco y escribe solo si `hacer` cambió algo (devuelve true). */
  function cambiar(hacer) {
    var g = gestor();
    if (!g) return Promise.reject(new Error('No hay carpeta del Gestor señalada.'));
    return enFila(async function () {
      var datos = normalizar(await Carpetas.leerJson(g, F).catch(function () { return null; }));
      var antes = JSON.stringify(datos);
      var r = hacer(datos);
      if (JSON.stringify(datos) === antes) return r;
      await Copias.guardar(g, F, datos);
      cuentas = null;
      return r;
    });
  }

  /* ---------- quién cuenta ---------- */

  function tipoDe(a) {
    if (window.DondeSeGuarda && DondeSeGuarda.tipoDe) { try { return DondeSeGuarda.tipoDe(a) || ''; } catch (e) { /* se prueba la ficha */ } }
    return (a && ((a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo))) || '';
  }

  /* ¿Es un asunto de lista de tareas (lleva el hito oculto de las tareas)? */
  function esDeLista(a) {
    if (!a || !window.AsuntoSinHitos || !window.Hitos || !Hitos.ultimosLeidos) return false;
    var d = Hitos.ultimosLeidos();
    var e = d && d.porAsunto ? d.porAsunto[a.nombre] : null;
    return !!(e && AsuntoSinHitos.es(e.hitos));
  }

  /* ---------- apuntar (cada una avisa en ámbar si no puede, sin romper lo ya hecho) ---------- */

  function sinRepasar(c) { return !c.repasado; }
  function buscar(d, a, clase, f) {
    return d.cambios.filter(function (c) { return sinRepasar(c) && c.asunto === a.nombre && c.clase === clase && f(c); })[0] || null;
  }
  function quitar(d, c) { d.cambios = d.cambios.filter(function (x) { return x !== c; }); }
  function nuevo(a, clase, datos) {
    return Object.assign({ id: idNuevo(), tipo: tipoDe(a), asunto: a.nombre, clase: clase, quien: quien(), dia: U.hoyIso() }, datos);
  }

  function apuntar(a, que, hacer) {
    if (!tipoDe(a) || !esDeLista(a)) return Promise.resolve(false);
    return cambiar(hacer).then(function () { return true; }, function (e) {
      U.accesorio('El cambio está hecho, pero no he podido apuntarlo para repasarlo en la guía (' + que + ')', e);
      return false;
    });
  }

  /* Una tarea nueva «solo aquí»: `g` = { id, texto, papel? }. */
  function tareaAnadida(a, g) {
    return apuntar(a, 'tarea añadida', function (d) {
      var c = nuevo(a, 'tarea-anadida', { tarea: g.id, despues: texto(g.texto) });
      if (g.papel) c.papel = g.papel;
      d.cambios.push(c);
    });
  }

  /* Cambiar la frase de la tarea `g` (tal como estaba) a `nuevaFrase`. */
  function fraseCambiada(a, g, nuevaFrase) {
    var frase = texto(nuevaFrase);
    return apuntar(a, 'frase cambiada', function (d) {
      if (!g.origenGuia) {   /* una tarea «solo aquí»: lo apuntado al añadirla lleva la frase nueva */
        var propia = buscar(d, a, 'tarea-anadida', function (c) { return c.tarea === g.id; });
        if (propia) propia.despues = frase;
        return;
      }
      var previa = buscar(d, a, 'frase-cambiada', function (c) { return c.tarea === g.id; });
      var antes = previa ? previa.antes : texto(g.texto);
      if (previa) quitar(d, previa);
      if (frase && frase !== antes) d.cambios.push(nuevo(a, 'frase-cambiada', { tarea: g.id, origen: g.origenGuia, antes: antes, despues: frase }));
    });
  }

  /* Borrar la tarea `g`. */
  function tareaBorrada(a, g) {
    return apuntar(a, 'tarea borrada', function (d) {
      var propia = buscar(d, a, 'tarea-anadida', function (c) { return c.tarea === g.id; });
      if (propia) { quitar(d, propia); return; }   /* se acababa de añadir: no es un cambio nuevo */
      if (!g.origenGuia) return;
      var previa = buscar(d, a, 'frase-cambiada', function (c) { return c.tarea === g.id; });
      var antes = previa ? previa.antes : texto(g.texto);
      if (previa) quitar(d, previa);
      d.cambios.push(nuevo(a, 'tarea-borrada', { tarea: g.id, origen: g.origenGuia, antes: antes }));
    });
  }

  /* Un dato que el tipo no tiene, añadido solo a este asunto. `entrada`: la del campo (`ficha.camposPropiosDelAsunto`). */
  function datoAnadido(a, entrada, nombre) {
    var clave = window.Campos ? Campos.claveDeCampo(entrada) : '';
    if (!clave) return Promise.resolve(false);
    return apuntar(a, 'dato añadido', function (d) {
      if (buscar(d, a, 'dato-anadido', function (c) { return c.clave === clave; })) return;
      d.cambios.push(nuevo(a, 'dato-anadido', { clave: clave, despues: texto(nombre) || clave, entrada: JSON.parse(JSON.stringify(entrada)) }));
    });
  }

  /* Quitar de este asunto un dato «solo aquí»: lo apuntado sin repasar se va. */
  function datoQuitado(a, clave) {
    return apuntar(a, 'dato quitado', function (d) {
      var c = buscar(d, a, 'dato-anadido', function (x) { return x.clave === clave; });
      if (c) quitar(d, c);
    });
  }

  /* Un papel generado con una plantilla que no es de su tipo (`p`: la plantilla de documento). */
  function plantillaUsada(a, p) {
    if (!p || !p.id) return Promise.resolve(false);
    return apuntar(a, 'plantilla usada', function (d) {
      if (buscar(d, a, 'plantilla-usada', function (c) { return c.clave === p.id; })) return;
      d.cambios.push(nuevo(a, 'plantilla-usada', { clave: p.id, despues: texto(p.nombre) || p.id }));
    });
  }

  /* ---------- lo apuntado, para repasar ---------- */

  /* Líneas del repaso de un tipo: los cambios iguales juntos. [{ clave, clase, antes, despues, cambios: [..] }] */
  function lineas(datos, tipo) {
    var salida = [], porClave = {};
    datos.cambios.filter(function (c) { return sinRepasar(c) && c.tipo === tipo; }).forEach(function (c) {
      var k = [c.clase, c.antes || '', c.despues || '', c.clave || ''].join('|');
      if (!porClave[k]) { porClave[k] = { clave: k, clase: c.clase, antes: c.antes || '', despues: c.despues || '', cambios: [] }; salida.push(porClave[k]); }
      porClave[k].cambios.push(c);
    });
    return salida;
  }

  async function deTipo(tipo) { return lineas(await leer(), tipo); }

  /* Cuántas líneas por repasar tiene cada tipo ({ tipo: n }); lo leído vale unos segundos para pintar muchas tarjetas. */
  var cuentas = null, cuentasEl = 0;
  function cuentasPorTipo() {
    if (cuentas && Date.now() - cuentasEl < 4000) return cuentas;
    cuentasEl = Date.now();
    cuentas = leer().then(function (d) {
      var m = {};
      d.cambios.filter(sinRepasar).forEach(function (c) { m[c.tipo] = true; });
      var r = {};
      Object.keys(m).forEach(function (t) { r[t] = lineas(d, t).length; });
      return r;
    }, function () { return {}; });
    return cuentas;
  }

  /* «N cambios por repasar» de la tarjeta de un tipo, o '' si no hay ninguno. */
  async function rotulo(tipo) {
    var n = (await cuentasPorTipo())[tipo] || 0;
    return n ? (n === 1 ? '1 cambio por repasar' : n + ' cambios por repasar') : '';
  }

  /* Marca como repasados los cambios `ids`, con lo que se eligió. */
  function repasar(ids, eleccion) {
    return cambiar(function (d) {
      d.cambios.forEach(function (c) {
        if (ids.indexOf(c.id) !== -1 && !c.repasado) c.repasado = { quien: quien(), dia: U.hoyIso(), eleccion: eleccion };
      });
    });
  }

  return {
    FICHERO: F, normalizar: normalizar, leer: leer, esDeLista: esDeLista, tipoDe: tipoDe,
    tareaAnadida: tareaAnadida, fraseCambiada: fraseCambiada, tareaBorrada: tareaBorrada,
    datoAnadido: datoAnadido, datoQuitado: datoQuitado, plantillaUsada: plantillaUsada,
    lineas: lineas, deTipo: deTipo, rotulo: rotulo, repasar: repasar
  };
})();
window.CambiosAsuntos = CambiosAsuntos;
