/* ============================================================
   personal-unir.js — fila 1007 (docs/1007-UNIR-FICHA-A-MANO.md): unir una ficha del personal hecha a mano a la
   persona buena (por ejemplo, la que se hizo con una errata y después trajo Séneca bien escrita).

     - `candidatas(manual)`: las demás fichas del Personal (de Séneca o a mano, también las que ya no están).
     - `planear(manual, elegida)`: qué se movería (asuntos abiertos, carpetas archivadas) y qué lo impediría. Todo
       se comprueba ANTES de mover nada: carpetas que chocarían, o un asunto abierto en otro ordenador.
     - `unir(manual, elegida, plano)`: los asuntos abiertos y las carpetas del ARCHIVO pasan a la elegida
       (`TerceroRenombrar`, y la carpeta del archivo asunto a asunto), la ficha hecha a mano queda marcada
       «Unida a» en personal.csv (no se borra), su historia pasa a la elegida y queda la línea «se unió la ficha».
   La ventana y el botón: js/personal-unir-ventana.js.
   ============================================================ */
var PersonalUnir = (function () {
  var CAT = 'PERSONAL';

  function textoDe(p) { return App.textoTercero({ categoria: CAT, nombre: p.nombre, documento: p.documento || '' }); }
  function cambiarFinal(nombre, antes, despues) {
    return nombre.slice(-antes.length) === antes ? nombre.slice(0, nombre.length - antes.length) + despues : nombre;
  }
  function esLaMisma(a, b) {
    return U.normalizar(a.nombre) === U.normalizar(b.nombre) && U.normalizar(a.documento || '') === U.normalizar(b.documento || '') && !!a.deSeneca === !!b.deSeneca;
  }

  /* Las demás fichas del Personal, con su situación. */
  async function candidatas(manual) {
    var lista = ((await Datos.cargar(App.E.datos, CAT)).lista || []).filter(function (p) { return !esLaMisma(p, manual); });
    return lista;
  }

  function situacionDe(p) {
    var trozos = [p.puesto, p.deSeneca === false ? 'hecha a mano' : 'Séneca'];
    if (p.documento) trozos.push(p.documento);
    if (!p.enElCentro) trozos.push(Datos.soloRepetida(p) ? 'repetida con Séneca' : 'ya no está en el centro');
    return trozos.filter(Boolean).join(' · ');
  }

  /* Lo que haría falta mover y lo que lo impide. */
  async function planear(manual, elegida) {
    var info = { categoria: CAT, textoAntes: textoDe(manual), textoDespues: textoDe(elegida), personaNueva: elegida };
    var plan = info.textoAntes === info.textoDespues ? { afectados: [], archivo: null } : await TerceroRenombrar.preparar(info);
    var problemas = [], subs = [], destinoSubs = [];
    try { if (window.Presencia && Presencia.refrescarCache) await Presencia.refrescarCache(); } catch (e) { /* se usa la caché */ }
    for (var i = 0; i < plan.afectados.length; i++) {
      var viejo = plan.afectados[i], nuevo = TerceroRenombrar._nuevoNombre(viejo, info.textoAntes, info.textoDespues);   /* fila 1040: entera o acortada */
      var quien = (App.E.ocupados && App.E.ocupados[viejo] && 'otro ordenador') || (window.Presencia && Presencia.ocupantePor(viejo)) || '';
      if (quien) problemas.push('El asunto «' + viejo + '» lo tiene abierto ' + (typeof quien === 'string' ? quien : 'otro ordenador') + '.');
      else if (nuevo !== viejo && await Carpetas.existe(App.E.abiertos, nuevo)) problemas.push('Ya hay un asunto abierto que se llama «' + nuevo + '».');
    }
    if (plan.archivo) {
      var origen = await plan.archivo.dirCategoria.getDirectoryHandle(plan.archivo.viejo);
      subs = (await Carpetas.subcarpetas(origen)).map(function (c) { return c.nombre; });
      if (plan.archivo.nuevoYaExiste) {
        var destino = await plan.archivo.dirCategoria.getDirectoryHandle(plan.archivo.nuevo);
        destinoSubs = (await Carpetas.subcarpetas(destino)).map(function (c) { return c.nombre; });
      }
      subs.forEach(function (s) {
        var n = cambiarFinal(s, info.textoAntes, info.textoDespues);
        if (destinoSubs.indexOf(n) !== -1) problemas.push('En el archivo de ' + elegida.nombre + ' ya hay una carpeta «' + n + '».');
      });
    }
    return { info: info, plan: plan, abiertos: plan.afectados.length, archivadas: subs.length, subs: subs, problemas: problemas,
      tieneContacto: !!(manual.campos && (manual.campos['Teléfono'] || manual.campos['Correo'])) };
  }

  /* Las carpetas archivadas, una a una, a la carpeta de la elegida (con su nombre corregido y su `_ficha.json`). */
  async function moverArchivadas(plano, resultado) {
    var a = plano.plan.archivo;
    if (!a) return;
    var origen = await a.dirCategoria.getDirectoryHandle(a.viejo);
    var destino = await a.dirCategoria.getDirectoryHandle(a.nuevo, { create: true });
    var movidas = [];
    for (var i = 0; i < plano.subs.length; i++) {
      var nombre = plano.subs[i], nuevo = cambiarFinal(nombre, plano.info.textoAntes, plano.info.textoDespues);
      try {
        await Carpetas.trasladar(origen, nombre, destino, nuevo);
        resultado.archivadas++; movidas.push({ viejo: nombre, nuevo: nuevo });
        try {
          var h = await destino.getDirectoryHandle(nuevo);
          var ficha = window.FichaArchivo ? await FichaArchivo.leer(h) : null;
          if (ficha) await FichaArchivo.escribir(h, Object.assign(ficha, { tercero: plano.info.textoDespues }));
        } catch (e2) { /* la carpeta ya está en su sitio; su ficha se completa al abrirla */ }
      } catch (e) { resultado.fallos.push(nombre + ': ' + U.mensajeDeError(e)); }
    }
    /* Fila 1016: el índice y la carpeta vieja van después de enseñar el resultado: quien llama ejecuta `despues()` cuando quiera. */
    resultado.despues = function () {
      return CarpetaVieja.despues({ categoria: CAT, tercero: a.nuevo, dirDestino: destino, movidas: movidas,
        padreViejo: a.viejo !== a.nuevo ? a.dirCategoria : null, nombreViejo: a.viejo });
    };
  }

  /* Une. Devuelve { abiertos, archivadas, fallos, saltados, despues } (`despues()`: el índice del archivo y la carpeta vieja, fila 1016). Nada se mueve sin haber mirado antes `planear`. */
  async function unir(manual, elegida, plano) {
    var res = { abiertos: 0, archivadas: 0, fallos: [], saltados: [] };
    if (plano.problemas.length) throw new Error(plano.problemas[0]);
    if (window.SoloConsulta && SoloConsulta.activo()) throw new Error('Estás en «solo consulta»: no se puede unir.');
    /* Los asuntos abiertos y todo lo que los nombra (relacionados, grupos, recurrentes). La carpeta del archivo va aparte. */
    var r = await TerceroRenombrar.aplicar(plano.info, { afectados: plano.plan.afectados, soloFicha: plano.plan.soloFicha, archivo: null });
    res.abiertos = r.renombrados; res.saltados = r.saltados; res.fallos = res.fallos.concat(r.fallos);
    if (r.saltados.length) return res;
    await moverArchivadas(plano, res);
    if (res.fallos.length) return res;
    /* La marca: la ficha hecha a mano deja de salir en las listas, pero no se borra. */
    await Datos.marcarUnida(App.E.datos, manual, plano.info.textoDespues);
    /* Su historia pasa a la elegida y queda la línea de la unión. */
    var claveAntes = DocumentoNuevo.claveDe(CAT, manual.documento), claveDespues = DocumentoNuevo.claveDe(CAT, elegida.documento);
    if (manual.documento && claveAntes !== claveDespues) {
      await CambiosDeDatos.cambiar(async function (d) {
        d.lineas.forEach(function (l) { if (l.clave === claveAntes) l.clave = claveDespues; });
        d.pendientes.forEach(function (x) { if (x.clave === claveAntes) x.clave = claveDespues; });
      });
    }
    try { if (window.Genero && Genero.moverClave) await Genero.moverClave(manual, elegida, CAT); } catch (e1) { U.accesorio('No he podido pasar su casilla Hombre/Mujer a la ficha elegida', e1); }
    await CambiosDeDatos.apuntarLinea({ clave: claveDespues, categoria: CAT, cambios: [{ dato: 'union', antes: manual.nombre, despues: elegida.nombre }],
      nombreAntes: manual.nombre, nombreDespues: elegida.nombre, como: 'ficha-a-mano' }, 'a-mano');
    try { Datos.olvidar(); } catch (e2) { /* se pondrá al día al recargar */ }
    return res;
  }

  /* El teléfono, el correo y el puesto de las fichas hechas a mano unidas a esta persona (solo lo que tengan). */
  async function delasUnidas(persona) {
    var unidas = await Datos.unidasA(textoDe(persona));
    return unidas.map(function (u) {
      var c = u.campos || {};
      return { nombre: u.nombre, puesto: u.puesto || c['Puesto'] || '', telefono: c['Teléfono'] || '', correo: c['Correo'] || '' };
    }).filter(function (u) { return u.puesto || u.telefono || u.correo; });
  }

  /* Otro ordenador puede haber unido ya esta ficha: se vuelve a leer y, si es así, se da la elegida (o null). */
  async function siSeUnio(manual) {
    Datos.olvidar('PERSONAL');
    var f = await Datos.cargar(App.E.datos, CAT);
    var unida = (f.unidas || []).filter(function (u) { return U.normalizar(u.nombre) === U.normalizar(manual.nombre) && U.normalizar(u.documento || '') === U.normalizar(manual.documento || ''); })[0];
    if (!unida) return null;
    return (f.lista || []).filter(function (p) { return textoDe(p) === unida.unidaA; })[0] || null;
  }

  return { siSeUnio: siSeUnio, candidatas: candidatas, situacionDe: situacionDe, planear: planear, unir: unir, delasUnidas: delasUnidas, textoDe: textoDe };
})();
window.PersonalUnir = PersonalUnir;
