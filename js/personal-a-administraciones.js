/* ============================================================
   personal-a-administraciones.js — fila 1008 (docs/1008-PASAR-A-ADMINISTRACIONES-DESDE-LA-FICHA.md): una ficha del
   Personal HECHA A MANO por error (en realidad un organismo, un centro o uno de sus departamentos) pasa a
   Administraciones con sus asuntos.
     - `planear(manual, destino)`: qué se movería y qué lo impediría (asuntos abiertos en otro ordenador, nombres de
       carpeta que chocarían, una Administración que ya existe con ese nombre). Todo se comprueba ANTES de mover nada.
     - `pasar(manual, destino, plano)`: da de alta la Administración (si es nueva), pasa los asuntos abiertos
       (`TerceroRenombrar.aplicar` con `categoriaNueva`: carpeta, ficha con su departamento, relacionados, grupos y
       recurrentes), pasa las carpetas archivadas a `ARCHIVO/ADMINISTRACIONES/<ella>` y quita la fila de personal.csv.
   `destino` es { org, dep } (una que ya existe; `dep` puede ser null) o { nueva: { clase, corto, codigo } }.
   Nunca de Séneca ni de alumnado. La ventana y el botón: js/personal-a-administraciones-ventana.js.
   ============================================================ */
var PersonalAAdministraciones = (function () {
  var A = window.Administraciones;
  var CAT = 'PERSONAL', DEST = 'ADMINISTRACIONES';

  function textoAntes(p) { return App.textoTercero({ categoria: CAT, nombre: p.nombre, documento: p.documento || '' }); }
  function textoDespues(destino) {
    return destino.org ? A.tercero(destino.org)
      : Nombres.terceroAdministracion({ clase: destino.nueva.clase, corto: destino.nueva.corto, codigoCentro: destino.nueva.codigo });
  }
  function cambiarFinal(nombre, antes, despues) {
    return nombre.slice(-antes.length) === antes ? nombre.slice(0, nombre.length - antes.length) + despues : nombre;
  }
  /* Solo las hechas a mano del Personal y fuera de «solo consulta». */
  function sePuede(p) { return !!p && p.categoria === CAT && p.deSeneca === false && !(window.SoloConsulta && SoloConsulta.activo()); }

  function datoDe(p, patron) {
    var campos = (p && p.campos) || {};
    var k = Object.keys(campos).filter(function (x) { return patron.test(U.normalizar(x)); })[0];
    return k ? campos[k] : '';
  }

  async function carpetaDe(categoria, texto) {
    try {
      var dir = await App.E.archivo.getDirectoryHandle(categoria);
      var nombres = (await Carpetas.subcarpetas(dir)).map(function (c) { return c.nombre; });
      return { dir: dir, nombres: nombres, nombre: nombres.indexOf(texto) !== -1 ? texto : Nombres.carpetaDeTercero(texto, nombres) };
    } catch (e) { return null; }
  }

  async function planear(manual, destino) {
    var antes = textoAntes(manual), despues = textoDespues(destino), problemas = [];
    var abiertas = (await Carpetas.subcarpetas(App.E.abiertos)).map(function (c) { return c.nombre; })
      .filter(function (n) { return n.charAt(0) !== '_' && TerceroRenombrar._esDelTercero(n, antes); });
    try { if (window.Presencia && Presencia.refrescarCache) await Presencia.refrescarCache(); } catch (e) { /* se usa la caché */ }
    if (destino.nueva) {
      var d = A.enMemoria();
      if (!U.limpiarNombre(destino.nueva.corto)) problemas.push('Hace falta el nombre corto.');
      else if (destino.nueva.clase === 'centro' && !/^\d{8}$/.test(String(destino.nueva.codigo || '').replace(/\D/g, ''))) problemas.push('El código de centro son 8 cifras.');
      else {
        var igual = d.organismos.filter(function (o) { return U.normalizar(A.tercero(o)) === U.normalizar(despues) || (destino.nueva.clase !== 'centro' && o.clase !== 'centro' && U.normalizar(o.corto) === U.normalizar(destino.nueva.corto)); })[0];
        if (igual) problemas.push('Ya hay una Administración que se llama «' + A.tercero(igual) + '»: elige «A una que ya existe».');
      }
    }
    for (var i = 0; i < abiertas.length; i++) {
      var viejo = abiertas[i], nuevo = cambiarFinal(viejo, antes, despues);
      var quien = (App.E.ocupados && App.E.ocupados[viejo] && 'otro ordenador') || (window.Presencia && Presencia.ocupantePor(viejo)) || '';
      if (quien) problemas.push('El asunto «' + viejo + '» lo tiene abierto ' + (typeof quien === 'string' ? quien : 'otro ordenador') + '.');
      else if (nuevo !== viejo && await Carpetas.existe(App.E.abiertos, nuevo)) problemas.push('Ya hay un asunto abierto que se llama «' + nuevo + '».');
    }
    var origen = await carpetaDe(CAT, antes), subs = [], destinoCarpeta = null;
    if (origen && origen.nombres.indexOf(origen.nombre) !== -1) {
      subs = (await Carpetas.subcarpetas(await origen.dir.getDirectoryHandle(origen.nombre))).map(function (c) { return c.nombre; });
      var dc = await carpetaDe(DEST, despues);
      destinoCarpeta = dc ? dc.nombre : despues;
      if (dc && dc.nombres.indexOf(dc.nombre) !== -1) {
        var ya = (await Carpetas.subcarpetas(await dc.dir.getDirectoryHandle(dc.nombre))).map(function (c) { return c.nombre; });
        subs.forEach(function (s) { if (ya.indexOf(cambiarFinal(s, antes, despues)) !== -1) problemas.push('En el archivo de «' + despues + '» ya hay una carpeta «' + cambiarFinal(s, antes, despues) + '».'); });
      }
    }
    return { antes: antes, despues: despues, afectados: abiertas, abiertos: abiertas.length, archivadas: subs.length, subs: subs,
      origen: origen && origen.nombre, destinoCarpeta: destinoCarpeta, problemas: problemas };
  }

  async function moverArchivadas(manual, plano, res) {
    if (!plano.subs.length) return;
    var dirOrigen = await (await App.E.archivo.getDirectoryHandle(CAT)).getDirectoryHandle(plano.origen);
    var destino = await Carpetas.bajar(App.E.archivo, [DEST, plano.destinoCarpeta], true);
    for (var i = 0; i < plano.subs.length; i++) {
      var nombre = plano.subs[i], nuevo = cambiarFinal(nombre, plano.antes, plano.despues);
      try {
        await Carpetas.trasladar(dirOrigen, nombre, destino, nuevo);
        res.archivadas++;
        try {
          var h = await destino.getDirectoryHandle(nuevo);
          var ficha = window.FichaArchivo ? await FichaArchivo.leer(h) : null;
          if (ficha) await FichaArchivo.escribir(h, Object.assign(ficha, { categoria: DEST, tercero: plano.despues }));
        } catch (e2) { /* la carpeta ya está en su sitio; su ficha se completa al abrirla */ }
      } catch (e) { res.fallos.push(nombre + ': ' + U.mensajeDeError(e)); }
    }
    try {
      var queda = await Carpetas.contenido(dirOrigen);
      if (!queda.carpetas.length && !queda.ficheros.length) await (await App.E.archivo.getDirectoryHandle(CAT)).removeEntry(plano.origen);
    } catch (e3) { /* una carpeta vacía de más no estorba */ }
    try { if (window.IndiceArchivo && IndiceArchivo.construir) await IndiceArchivo.guardar(await IndiceArchivo.construir()); }
    catch (e4) { res.fallos.push('el índice del archivo (Reconstruir el índice lo arregla): ' + U.mensajeDeError(e4)); }
  }

  /* Pasa. Devuelve { organismo, abiertos, archivadas, fallos, saltados }. Quien llama ha mirado antes `planear`. */
  async function pasar(manual, destino, plano) {
    var res = { organismo: destino.org || null, abiertos: 0, archivadas: 0, fallos: [], saltados: [] };
    if (plano.problemas.length) throw new Error(plano.problemas[0]);
    if (!sePuede(manual)) throw new Error('Esta ficha no se puede pasar a Administraciones.');
    if (destino.nueva) {
      res.organismo = await A.alta(App.E.datos, { clase: destino.nueva.clase, corto: destino.nueva.corto, codigoCentro: destino.nueva.codigo,
        oficial: manual.nombre, correo: datoDe(manual, /correo|e-?mail/), telefono: datoDe(manual, /telefono|movil/) });
      plano = Object.assign({}, plano, { despues: A.tercero(res.organismo) });
    }
    var dep = destino.dep && res.organismo ? A.departamentoParaFicha(res.organismo, destino.dep.id) : null;
    var info = { categoria: CAT, categoriaNueva: DEST, textoAntes: plano.antes, textoDespues: plano.despues, departamento: dep };
    var r = await TerceroRenombrar.aplicar(info, { afectados: plano.afectados, archivo: null });
    res.abiertos = r.renombrados; res.saltados = r.saltados; res.fallos = res.fallos.concat(r.fallos);
    if (r.saltados.length || res.fallos.length) return res;
    await moverArchivadas(manual, plano, res);
    if (res.fallos.length) return res;
    await Datos.quitarDeLista(App.E.datos, CAT, manual.nombre, manual.documento || '');
    Datos.olvidar(CAT); Datos.olvidar(DEST);
    return res;
  }

  return { sePuede: sePuede, planear: planear, pasar: pasar, textoAntes: textoAntes, textoDespues: textoDespues };
})();
window.PersonalAAdministraciones = PersonalAAdministraciones;
