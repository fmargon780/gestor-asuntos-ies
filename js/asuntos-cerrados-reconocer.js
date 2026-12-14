/* ============================================================
   asuntos-cerrados-reconocer.js — los asuntos ya cerrados, a mano para reconocer un correo o un documento
   (fila 869, docs/869-CORREOS-DE-ASUNTOS-CERRADOS.md).

   Desde la fila 64 un asunto archivado deja `_GESTOR/asuntos.json` y su ficha baja a su carpeta del ARCHIVO, así que la
   bandeja y «Por clasificar» (que buscan en `App.E.registro.asuntos`) ya no los encontraban. Esta pieza guarda en
   memoria una copia del índice del ARCHIVO (`IndiceArchivo.leerDisco({ todos: true })`, todos los cursos) y la
   busca sin esperar, para que `js/bandeja-huella.js` la mire cuando no hay ningún asunto abierto que encaje:
     - `porNumero(candidatos)`: las entradas con su número, para el mismo buscador que usan los abiertos;
     - `porNombre()`: las entradas con su nombre, para el asunto del correo;
     - `delHilo(id)` y `deLaMatricula(lista)`: las huellas de hilo que la entrada del índice guarda al archivar (`hilos`).
   Una sola lectura del disco: se vuelve a leer solo después de archivar, reabrir o reconstruir el índice.
   `asegurar(alLlegar)` la lanza si hace falta y llama a `alLlegar` una vez cuando llega (para repintar); nunca guarda nada.
   ============================================================ */
window.CerradosReconocer = (function () {
  var lista = null;        /* las entradas del índice, o null si todavía no se han leído */
  var leyendo = null;      /* la lectura en marcha */
  var intentoEn = 0;       /* cuándo fue el último intento que no pudo leer (no se insiste cada pintada) */
  var esperando = [];      /* quién quiere repintar cuando llegue la lectura */
  var turno = 0;           /* sube con cada cambio del índice: una lectura que empezó antes no vale */

  function enMemoria() { return lista || []; }

  /* La ficha mínima de un asunto cerrado, la que necesitan `Bandeja.reabrirYGuardar` y `App.meterSueltoEnAsuntoElegido`. */
  function fichaDe(e) {
    return { estado: 'cerrado', categoria: e.categoria, tercero: e.tercero, tipo: e.tipo || '', numero: e.numero || '' };
  }

  function numeroDe(e) {
    return String(e.numero || (window.Numeros && Numeros.delNombreDeAsunto ? Numeros.delNombreDeAsunto(e.nombre) : '') || '').trim();
  }

  /* Para `buscarNumero` de js/bandeja-huella.js: [{ nombre, numero, ficha }]. */
  function porNumero() {
    return enMemoria().filter(function (e) { return e && e.nombre; }).map(function (e) {
      return { nombre: e.nombre, numero: numeroDe(e), ficha: fichaDe(e) };
    });
  }

  function porNombre() {
    return enMemoria().filter(function (e) { return e && e.nombre; }).map(function (e) {
      return { nombre: e.nombre, ficha: fichaDe(e) };
    });
  }

  function delHilo(id) {
    if (!id) return null;
    var lo = enMemoria();
    for (var i = 0; i < lo.length; i++) {
      var hilos = Array.isArray(lo[i].hilos) ? lo[i].hilos : [];
      for (var h = 0; h < hilos.length; h++) {
        if (hilos[h] && hilos[h].id === id) {
          return { nombre: lo[i].nombre, ficha: fichaDe(lo[i]), huella: hilos[h], porHuella: true, por: 'responde a nuestro correo' };
        }
      }
    }
    return null;
  }

  function deLaMatricula(matriculas) {
    if (!matriculas || !matriculas.length) return null;
    var lo = enMemoria();
    for (var i = 0; i < lo.length; i++) {
      var hilos = Array.isArray(lo[i].hilos) ? lo[i].hilos : [];
      for (var h = 0; h < hilos.length; h++) {
        var suyas = hilos[h] && hilos[h].matriculas;
        if (!Array.isArray(suyas)) continue;
        if (suyas.some(function (m) { return m && matriculas.indexOf(m) !== -1; })) {
          return { nombre: lo[i].nombre, ficha: fichaDe(lo[i]), huella: hilos[h], porHuella: true, por: 'responde a nuestro correo' };
        }
      }
    }
    return null;
  }

  async function leer() {
    var mio = turno;
    var r;
    try { r = window.IndiceArchivo ? await IndiceArchivo.leerDisco({ todos: true }) : null; } catch (e) { r = null; }
    if (mio !== turno) return 'viejo';               /* mientras se leía, cambió el índice: esta lectura ya no vale */
    leyendo = null;
    if (!r || !r.ok) { intentoEn = Date.now(); return null; }
    lista = (r.datos && r.datos.asuntos) || [];
    return lista;
  }

  /* Si no se ha leído el índice, lo lee (una sola lectura a la vez) y, cuando llega, llama a cada `alLlegar` pendiente, una vez, para repintar. */
  function asegurar(alLlegar) {
    if (lista) return;
    if (typeof alLlegar === 'function' && esperando.indexOf(alLlegar) === -1) esperando.push(alLlegar);
    if (leyendo) return;
    if (intentoEn && Date.now() - intentoEn < 15000) return;
    leyendo = leer().then(function (llegada) {
      if (llegada === 'viejo') return null;           /* `olvidar` ya ha pedido otra lectura si había quien esperara */
      if (llegada) { var avisar = esperando; esperando = []; avisar.forEach(function (f) { try { f(); } catch (e) { /* un repintado que falla no debe parar a los demás */ } }); }
      else esperando = [];
      return llegada;
    });
  }

  /* Una promesa que se cumple cuando la copia está leída (o no se ha podido leer): para quien tiene que mirar ya, como el lector de PDF. */
  function cargado() {
    if (lista) return Promise.resolve(lista);
    if (!leyendo && !(intentoEn && Date.now() - intentoEn < 15000)) asegurar();
    return leyendo || Promise.resolve(null);
  }

  /* Fila 959: un correo nombra un número de asunto (A26-0749) que no está ni entre los abiertos ni en el índice leído: el índice
     no tiene lo que ya está en el ARCHIVO. Se reconstruye UNA vez por sesión (`IndiceArchivo.construir` + `guardar`, lo mismo que
     «Reconstruir el índice», sin que nadie pulse nada; el índice es prescindible) y, al terminar, se vuelve a leer y se repinta. */
  var reconstruido = false;
  async function recuperarSiFalta(textos, alLlegar) {
    if (reconstruido || !lista || !window.IndiceArchivo || !IndiceArchivo.construir || !App.E || !App.E.archivo) return false;
    var registro = (App.E.registro && App.E.registro.asuntos) || {};
    var conocidos = {};
    Object.keys(registro).forEach(function (n) { var x = (registro[n] || {}).numero || (window.Numeros && Numeros.delNombreDeAsunto ? Numeros.delNombreDeAsunto(n) : ''); if (x) conocidos[x] = true; });
    lista.forEach(function (e) { var x = numeroDe(e); if (x) conocidos[x] = true; });
    var falta = false;
    (textos || []).forEach(function (t) {
      (String(t || '').toUpperCase().match(/(?:^|[^A-Z0-9])(A\d{2}-\d{4})(?![A-Z0-9])/g) || []).forEach(function (m) {
        var n = m.replace(/^[^A]*/, '');
        if (!conocidos[n]) falta = true;
      });
    });
    if (!falta) return false;
    reconstruido = true;
    try {
      await IndiceArchivo.guardar(await IndiceArchivo.construir());
    } catch (e) { return false; }                      /* sin permiso o sin carpeta: queda como estaba */
    olvidar();
    asegurar(alLlegar);
    return true;
  }

  /* El índice ha cambiado (se archivó, se reabrió, se reconstruyó): la copia ya no vale. */
  function olvidar() { lista = null; intentoEn = 0; turno++; if (leyendo) { leyendo = null; if (esperando.length) asegurar(); } }

  /* Se enteran solas de que el índice cambia: se apunta después de que el cambio esté escrito. */
  if (window.IndiceArchivo) {
    ['anadirEntrada', 'quitarEntrada', 'guardar', 'cambiarTercero'].forEach(function (clave) {
      var comoEra = IndiceArchivo[clave];
      if (typeof comoEra !== 'function') return;
      IndiceArchivo[clave] = function () {
        var hecho = comoEra.apply(this, arguments);
        Promise.resolve(hecho).then(olvidar, olvidar);
        return hecho;
      };
    });
  }

  return {
    asegurar: asegurar, cargado: cargado, olvidar: olvidar, recuperarSiFalta: recuperarSiFalta, listo: function () { return !!lista; },
    porNumero: porNumero, porNombre: porNombre, delHilo: delHilo, deLaMatricula: deLaMatricula
  };
})();
