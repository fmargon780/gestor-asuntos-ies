/* ============================================================
   documento-nuevo.js — fila 1004 (docs/1004-CAMBIO-DE-DOCUMENTO.md): reconocer a la misma persona cuando
   cambia de documento (de NIE a DNI), en el personal y en los tutores legales.

   Séneca la trae con otro documento y la app, que la identifica por él, la vería como una persona nueva:
   su carpeta cambiaría de número. Aquí:
     - `parejas(antes, despues, categoria)` (pura): quién parece la misma persona.
         PERSONAL: desaparece una y aparece otra con exactamente el mismo nombre (solo si hay una sola así).
         TUTORES LEGALES: en el listado de alumnado, el mismo alumno tiene en el mismo puesto (tutor 1 o 2) a
         alguien con el mismo nombre y otro documento, que antes no estaba y cuyo documento viejo ya no está.
     - `detectar(clase, listaAntes, listaDespues)`: lo llama `CambiosDeDatosDetectar.despues`. Un tutor sin
       carpetas se une solo; el personal y un tutor con carpetas dejan una pendiente (tipo 'documento') en
       `_GESTOR/cambios-de-datos.json` y su aviso (js/documento-nuevo-aviso.js).
     - `unir(pareja, origen, plan)`: las carpetas toman el número nuevo (`TerceroRenombrar`), la historia y la
       casilla Hombre/Mujer pasan a la clave nueva, el tutor guardado en tutores.csv cambia de documento y queda
       la línea «documento: A → B».
     - `distintas`: parejas que la persona dijo que no lo son; no se vuelven a proponer.
   ============================================================ */
var DocumentoNuevo = (function () {
  var CAT_TUTORES = 'TUTORES LEGALES';

  function limpio(x) { return String(x || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }
  function igual(a, b) { return U.normalizar(a).replace(/\s+/g, '') === U.normalizar(b).replace(/\s+/g, ''); }
  function claveDe(categoria, documento) { return categoria + ':' + limpio(documento); }
  function textoDe(categoria, nombre, documento) { return App.textoTercero({ categoria: categoria, nombre: nombre, documento: documento }); }

  function pareja(categoria, nombreAntes, documentoAntes, nombre, documentoDespues) {
    return {
      categoria: categoria, nombre: nombre, nombreAntes: nombreAntes, documentoAntes: documentoAntes, documentoDespues: documentoDespues,
      claveAntes: claveDe(categoria, documentoAntes), claveDespues: claveDe(categoria, documentoDespues),
      textoAntes: textoDe(categoria, nombreAntes, documentoAntes), textoDespues: textoDe(categoria, nombre, documentoDespues)
    };
  }

  /* ---------- emparejar (puro) ---------- */

  function parejasDelPersonal(antes, despues) {
    var hay = function (lista) { var m = {}; (lista || []).forEach(function (p) { if (limpio(p.documento)) m[limpio(p.documento)] = p; }); return m; };
    var a = hay(antes), d = hay(despues), porNombre = {}, salida = [];
    function grupo(p) { var k = U.normalizar(p.nombre || '').replace(/\s+/g, ''); return k ? (porNombre[k] = porNombre[k] || { fuera: [], dentro: [] }) : null; }
    Object.keys(a).forEach(function (n) { if (!d[n]) { var g = grupo(a[n]); if (g) g.fuera.push(a[n]); } });
    Object.keys(d).forEach(function (n) { if (!a[n]) { var g = grupo(d[n]); if (g) g.dentro.push(d[n]); } });
    Object.keys(porNombre).forEach(function (k) {
      var g = porNombre[k];
      if (g.fuera.length === 1 && g.dentro.length === 1) salida.push(pareja('PERSONAL', g.fuera[0].nombre, g.fuera[0].documento, g.dentro[0].nombre, g.dentro[0].documento));
    });
    return salida;
  }

  function tutoresDeAlumnos(lista) {
    var porAlumno = {}, docs = {};
    (lista || []).forEach(function (al) {
      if (!al.id || !Datos.tutoresDe) return;
      porAlumno[al.id] = {};
      Datos.tutoresDe(al).forEach(function (t) {
        var n = limpio(t.documento);
        if (!n) return;
        porAlumno[al.id][t.numero] = { nombre: t.nombreApellidos || t.nombre, documento: t.documento, n: n };
        docs[n] = true;
      });
    });
    return { porAlumno: porAlumno, docs: docs };
  }

  function parejasDeTutores(antes, despues) {
    var a = tutoresDeAlumnos(antes), d = tutoresDeAlumnos(despues), vistas = {}, salida = [];
    Object.keys(d.porAlumno).forEach(function (id) {
      var viejos = a.porAlumno[id];
      if (!viejos) return;
      Object.keys(d.porAlumno[id]).forEach(function (num) {
        var nuevo = d.porAlumno[id][num], viejo = viejos[num];
        if (!viejo || viejo.n === nuevo.n || !igual(viejo.nombre, nuevo.nombre)) return;
        if (d.docs[viejo.n] || a.docs[nuevo.n]) return;
        var k = viejo.n + '>' + nuevo.n;
        if (vistas[k]) return;
        vistas[k] = true;
        salida.push(pareja(CAT_TUTORES, viejo.nombre, viejo.documento, nuevo.nombre, nuevo.documento));
      });
    });
    return salida;
  }

  function parejas(antes, despues, categoria) {
    if (categoria === 'PERSONAL') return parejasDelPersonal(antes, despues);
    if (categoria === 'ALUMNADO') return parejasDeTutores(antes, despues);
    return [];
  }

  /* ---------- unir ---------- */

  /* tutores.csv: la fila del documento viejo pasa al nuevo (si ya hay una con el nuevo, se quita la vieja). */
  async function cambiarEnTutoresCsv(docAntes, docDespues) {
    var g = App.E.datos, FICHERO = 'tutores.csv';
    await ColaGuardado.poner(FICHERO, async function () {
      var texto = await Carpetas.leerTexto(g, FICHERO);
      if (!texto) return;
      var t = Datos.aTabla(texto).filas, cab = (t[0] || []).map(function (x) { return String(x).trim(); }), ic = cab.indexOf('Documento');
      if (ic === -1) return;
      var viejo = limpio(docAntes), nuevo = limpio(docDespues), hayNuevo = t.slice(1).some(function (f) { return limpio(f[ic]) === nuevo; }), tocado = false;
      var filas = t.slice(1).filter(function (f) {
        if (limpio(f[ic]) !== viejo) return true;
        tocado = true;
        if (hayNuevo) return false;
        f[ic] = docDespues;
        return true;
      });
      if (!tocado) return;
      try {
        var copias = await Carpetas.crear(App.E.gestor, 'copias'), nombre = 'tutores-antes-de-unir-' + U.hoyIso() + '.csv';
        if (!(await Carpetas.existeFichero(copias, nombre))) await Carpetas.escribirTexto(copias, nombre, texto);
      } catch (e) { /* la copia no para el guardado */ }
      await Carpetas.escribirTexto(g, FICHERO, Datos.aCsv(cab, filas));
      delete Datos._interno.CACHE[CAT_TUTORES];
      delete Datos._interno.CACHE[CAT_TUTORES + '_MANUAL'];
    });
  }

  function infoDe(p) { return { categoria: p.categoria, textoAntes: p.textoAntes, textoDespues: p.textoDespues }; }

  async function planDe(p) {
    if (p.textoAntes === p.textoDespues) return { afectados: [], archivo: null };
    try { return await TerceroRenombrar.preparar(infoDe(p)); } catch (e) { return { afectados: [], archivo: null }; }
  }

  /* Une la pareja: carpetas, historia, casilla Hombre/Mujer, tutores.csv y la línea del documento.
     Devuelve { renombrados, saltados, fallos } de las carpetas. `origen`: 'seneca' o 'a-mano'. */
  async function unir(p, origen, plan) {
    var res = { renombrados: 0, saltados: [], fallos: [] };
    if (p.textoAntes !== p.textoDespues) {
      try { res = await TerceroRenombrar.aplicar(infoDe(p), plan || await planDe(p)); }
      catch (e) { res.fallos.push(U.mensajeDeError(e)); }
    }
    if (res.saltados.length || res.fallos.length) return res;   /* sin carpetas completas no se mueve nada más: la pendiente queda con «faltan» */
    var antes = { documento: p.documentoAntes, nombre: p.nombreAntes }, despues = { documento: p.documentoDespues, nombre: p.nombre };
    await CambiosDeDatos.cambiar(async function (d) {
      d.lineas.forEach(function (l) { if (l.clave === p.claveAntes) l.clave = p.claveDespues; });
      d.pendientes.forEach(function (x) { if (x.clave === p.claveAntes) x.clave = p.claveDespues; });
    });
    try { if (window.Genero && Genero.moverClave) await Genero.moverClave(antes, despues, p.categoria); } catch (e1) { U.accesorio('No he podido pasar su casilla Hombre/Mujer al documento nuevo', e1); }
    if (p.categoria === CAT_TUTORES) {
      try { await cambiarEnTutoresCsv(p.documentoAntes, p.documentoDespues); } catch (e2) { U.accesorio('No he podido cambiar su documento en los tutores guardados', e2); }
    }
    await CambiosDeDatos.apuntarLinea({ clave: p.claveDespues, categoria: p.categoria, cambios: [{ dato: 'documento', antes: p.documentoAntes, despues: p.documentoDespues }],
      nombreAntes: p.nombreAntes, nombreDespues: p.nombre, como: origen === 'a-mano' ? 'unido' : '' }, origen);
    try { Datos.olvidar(); } catch (e3) { /* se pondrá al día al recargar */ }
    return res;
  }

  /* ---------- lo que se guarda ---------- */

  function mismaPareja(a, b) { return a.claveAntes === b.claveAntes && a.claveDespues === b.claveDespues; }

  async function marcarDistintas(p) {
    await CambiosDeDatos.cambiar(async function (d) {
      d.distintas = d.distintas || [];
      if (!d.distintas.some(function (x) { return x.claveA === p.claveAntes && x.claveB === p.claveDespues; })) {
        d.distintas.push({ claveA: p.claveAntes, claveB: p.claveDespues, quien: (window.App && App.E && App.E.usuario) || '', cuando: U.ahora() });
      }
      d.pendientes = d.pendientes.filter(function (x) { return x.tipo !== 'documento' || !mismaPareja(x, p); });
    });
  }

  /* Una pendiente de documento nueva por pareja (sin repetir), salvo las que ya se dijo que son distintas. */
  async function apuntarPendientes(nuevas) {
    if (!nuevas.length) return;
    await CambiosDeDatos.cambiar(async function (d) {
      d.distintas = d.distintas || [];
      nuevas.forEach(function (p) {
        if (d.distintas.some(function (x) { return (x.claveA === p.claveAntes && x.claveB === p.claveDespues) || (x.claveA === p.claveDespues && x.claveB === p.claveAntes); })) return;
        if (d.pendientes.some(function (x) { return x.tipo === 'documento' && mismaPareja(x, p); })) return;
        d.pendientes.push(Object.assign({ id: U.nuevoId('d'), tipo: 'documento', faltan: 0, aplicando: null }, p));
      });
    });
  }

  async function yaDichasDistintas(lista) {
    var d = await CambiosDeDatos.leer(), dist = d.distintas || [];
    return lista.filter(function (p) { return !dist.some(function (x) { return x.claveA === p.claveAntes && x.claveB === p.claveDespues; }); });
  }

  /* Lo llama `CambiosDeDatosDetectar.despues` con las dos fotos de la clase. */
  async function detectar(clase, antes, despues) {
    var lista = await yaDichasDistintas(parejas(antes, despues, clase)), avisar = [];
    for (var i = 0; i < lista.length; i++) {
      var p = lista[i];
      if (p.categoria === CAT_TUTORES) {
        var plan = await planDe(p);
        if (!plan.afectados.length && !plan.archivo) { await unir(p, 'seneca', plan); continue; }   /* sin carpetas: se une sola, sin aviso */
      }
      avisar.push(p);
    }
    await apuntarPendientes(avisar);
    if (window.DocumentoNuevoAviso) await DocumentoNuevoAviso.recalcular(true);
    return lista.length;
  }

  return {
    parejas: parejas, detectar: detectar, unir: unir, planDe: planDe, infoDe: infoDe, pareja: pareja, marcarDistintas: marcarDistintas,
    claveDe: claveDe, _cambiarEnTutoresCsv: cambiarEnTutoresCsv
  };
})();
window.DocumentoNuevo = DocumentoNuevo;
