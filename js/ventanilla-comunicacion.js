/* ============================================================
   ventanilla-comunicacion.js — lo que devuelve la Ventanilla Electrónica (fila 826, docs/826-COMUNICACION-DE-LA-VENTANILLA.md).

   Al firmar Dirección, la Ventanilla envía y registra de salida, y Administración descarga dos PDF con el mismo número de registro:
   la comunicación («es el correo») y el documento («el adjunto»). Esta pieza los reconoce como del mismo envío por el sello de registro
   de salida, coloca cada uno en su sitio sin preguntar y deja la comunicación en el Registro del asunto, sin atarla a ninguna tarea.

   - `emparejar(pdfs, ficha, candidatos)` es la parte pura. `pdfs`: [{nombre, sello, texto, paginas}] (los PDF con sello de la carpeta);
     `candidatos`: [{numero, nombre, texto}] (documentos de la aplicación aún sin registro de salida). Devuelve
     [{documento: pdf|null, original, comunicacion: pdf, numeroDoc}]: `documento` es null si el documento ya estaba registrado.
   - `alDetectar(a, detectados)`: lo que llama la ficha (js/ficha-sellos.js) antes de preguntar «¿De qué documento es el registro?».
   - `asuntoDelRegistro(sello)` y `guardarSuelto(s, asunto)`: «Por clasificar» (js/documentos-sueltos-numero.js).
   - `cambiar(asuntoNombre, numeroDoc)`: «Es el documento, no la comunicación»: los dos ficheros se cambian de sitio, sin borrar ninguno.
   Nunca se guarda nada que no sea un PDF con sello de salida cuyo registro ya tiene un documento del asunto, o dos PDF con el mismo sello.
   ============================================================ */
window.VentanillaComunicacion = (function () {

  var RX = /^\d{6} COMUNICACION VENTANILLA(\s|\.)/;

  function esComunicacion(nombre) { return RX.test(String(nombre || '')); }

  function codigoDe(s) { return Nombres.codigoRegistro({ ano: s.anio, sentido: s.tipo, modo: s.serie, numero: s.numero }); }

  /* Los códigos de salida de un sello (un PDF puede traer varios: `sello.todos`). */
  function salidas(sello) {
    var todos = sello && sello.todos && sello.todos.length ? sello.todos : (sello ? [sello] : []);
    return todos.filter(function (x) { return x && x.tipo === 'S'; }).map(codigoDe).filter(Boolean);
  }

  /* Cuánto se parecen dos textos: palabras de cuatro letras o más en común sobre las del más corto (0 si falta alguno). */
  function parecido(a, b) {
    var pal = function (t) {
      var r = {};
      U.normalizar(String(t || '')).split(/[^a-z0-9ñ]+/).forEach(function (p) { if (p.length >= 4) r[p] = true; });
      return r;
    };
    var x = pal(a), y = pal(b), nx = Object.keys(x).length, ny = Object.keys(y).length;
    if (!nx || !ny) return 0;
    var comunes = Object.keys(x).filter(function (p) { return y[p]; }).length;
    return comunes / Math.min(nx, ny);
  }

  /* Los registros de salida que la ficha ya tiene apuntados: código → número del documento. */
  function registradosDe(ficha) {
    var salida = {};
    var docs = (ficha && ficha.documentos) || {};
    Object.keys(docs).forEach(function (n) {
      ((docs[n] && docs[n].registros) || []).forEach(function (r) {
        if (r && r.codigo && (r.sentido === 'S' || /^\d{2}S/.test(r.codigo))) salida[r.codigo] = n;
      });
    });
    return salida;
  }

  function emparejar(pdfs, ficha, candidatos) {
    var hechos = [], usados = {};
    var registrados = registradosDe(ficha);
    pdfs = (pdfs || []).filter(function (p) { return p && salidas(p.sello).length; });

    /* 1. Un PDF con el registro de salida de un documento ya registrado: es la comunicación. */
    pdfs.forEach(function (p) {
      var c = salidas(p.sello).filter(function (x) { return registrados[x]; })[0];
      if (!c) return;
      usados[p.nombre] = true;
      hechos.push({ documento: null, original: '', comunicacion: p, numeroDoc: registrados[c] });
    });

    /* 2. Dos PDF con el mismo registro de salida: el que se parece al documento que hicimos es el documento. */
    var grupos = {};
    pdfs.filter(function (p) { return !usados[p.nombre]; }).forEach(function (p) {
      var c = salidas(p.sello)[0];
      (grupos[c] = grupos[c] || []).push(p);
    });
    Object.keys(grupos).forEach(function (c) {
      var g = grupos[c];
      if (g.length < 2 || !(candidatos || []).length) return;
      var mejor = null;
      g.forEach(function (p) {
        candidatos.forEach(function (k) {
          var puntos = parecido(p.texto, k.texto) + (k.numero && p.nombre.indexOf(k.numero) !== -1 ? 1 : 0);
          if (!mejor || puntos > mejor.puntos) mejor = { p: p, k: k, puntos: puntos };
        });
      });
      var doc, cand;
      if (mejor && mejor.puntos > 0) { doc = mejor.p; cand = mejor.k; }
      else if (candidatos.length === 1) {
        /* Sin nada que comparar: el de más páginas es el documento. */
        doc = g.slice().sort(function (x, y) { return (y.paginas || 0) - (x.paginas || 0); })[0];
        cand = candidatos[0];
      } else return;
      var otro = g.filter(function (p) { return p !== doc; })[0];
      hechos.push({ documento: doc, original: cand.nombre, comunicacion: otro, numeroDoc: cand.numero });
    });
    return hechos;
  }

  /* ---------- la parte con disco ---------- */

  function aaMmDd(sello) {
    var iso = window.FechaDeRegistro && sello && sello.fecha ? FechaDeRegistro.isoDeSello(sello.fecha) : '';
    if (!iso) iso = new Date().toISOString().slice(0, 10);
    return iso.slice(2, 4) + iso.slice(5, 7) + iso.slice(8, 10);
  }

  async function leer(p, handles) {
    var f = await handles[p.nombre].getFile();
    var paginas = [];
    try { paginas = RegistroLector.textoPorPagina ? await RegistroLector.textoPorPagina(f, 40) : []; } catch (e) { paginas = []; }
    return { nombre: p.nombre, sello: p.sello, texto: paginas.join(' '), paginas: paginas.length };
  }

  /* Deja la comunicación en el asunto: nombre propio, datos del documento y línea del Registro (sin hito ni tarea). */
  async function guardarComunicacion(a, nombreActual, numeroDoc, sello, nombreDelDocumento, dir) {
    var codigo = salidas(sello)[0] || '';
    var ficheros = await Carpetas.ficheros(dir || a.handle);
    var nombres = ficheros.map(function (f) { return f.nombre; });
    var nuevo = RegistroSellado.nombreLibreEntre(nombres, aaMmDd(sello) + ' COMUNICACION VENTANILLA ' + numeroDoc + '.pdf');
    return { nuevo: nuevo, codigo: codigo, nombreDoc: nombreDelDocumento };
  }

  async function apuntar(a, numeroDoc, nuevo, codigo, nombreDoc) {
    await DocumentosDatos.anotar(a.nombre, numeroDoc, { comunicacion: nuevo });
    if (window.Notas) {
      await window.Notas.sustituir(a, 'Comunicación de la Ventanilla del ' + nombreDoc + ' · registro ' + codigo,
        'comunicacionVentanilla', numeroDoc, {
          auto: true,
          abrir: [{ texto: 'Abrir la comunicación', fichero: nuevo },
                  { texto: 'Es el documento, no la comunicación', cambiar: numeroDoc }]
        });
    }
    U.aviso('Guardada la comunicación de la Ventanilla del ' + nombreDoc, 'bueno');
  }

  /* Lo que llama la ficha: coloca lo reconocido y devuelve solo los PDF que siguen necesitando la pregunta de siempre. */
  async function alDetectar(a, detectados) {
    try {
      if (!(detectados || []).some(function (d) { return salidas(d.sello).length; })) return detectados;
      var lista = await Carpetas.ficheros(a.handle);
      var handles = {};
      lista.forEach(function (f) { handles[f.nombre] = f.handle; });
      var pdfs = [];
      for (var i = 0; i < detectados.length; i++) {
        if (salidas(detectados[i].sello).length && handles[detectados[i].nombre]) pdfs.push(await leer(detectados[i], handles));
      }
      var registrados = registradosDe(a.ficha);
      var conSalida = {};
      Object.keys(registrados).forEach(function (c) { conSalida[registrados[c]] = true; });
      var candidatos = [];
      for (var j = 0; j < lista.length; j++) {
        var n = lista[j].nombre;
        if (!/\.(pdf|docx?)$/i.test(n) || esComunicacion(n) || !Documentos.pareceDeLaAplicacion(n)) continue;
        var numero = (Documentos.leerNombre(n, a.ficha) || {}).numero;
        if (!numero || conSalida[numero]) continue;
        var texto = '';
        if (/\.pdf$/i.test(n)) { try { texto = (await RegistroLector.textoPorPagina(await lista[j].handle.getFile(), 40)).join(' '); } catch (e1) { texto = ''; } }
        candidatos.push({ numero: numero, nombre: n, texto: texto });
      }
      var hechos = emparejar(pdfs, a.ficha, candidatos), colocados = {};
      for (var k = 0; k < hechos.length; k++) {
        var h = hechos[k];
        var nombreDoc = h.original || (lista.filter(function (f) { return f.nombre.indexOf(h.numeroDoc) !== -1 && !esComunicacion(f.nombre); })[0] || {}).nombre || h.numeroDoc;
        try {
          if (h.documento) {
            var puesto = await RegistroSellado.asociar(a, h.documento.nombre, h.original, h.documento.sello);
            if (!puesto) continue;   /* ya ha avisado: los dos PDF siguen con la pregunta de siempre */
            colocados[h.documento.nombre] = true;
          }
          var c = await guardarComunicacion(a, h.comunicacion.nombre, h.numeroDoc, h.comunicacion.sello, nombreDoc);
          await Carpetas.renombrarFichero(a.handle, h.comunicacion.nombre, c.nuevo);
          await apuntar(a, h.numeroDoc, c.nuevo, c.codigo, nombreDoc);
          colocados[h.comunicacion.nombre] = true;
        } catch (e2) { U.accesorio('No he podido guardar la comunicación de la Ventanilla', e2); }
      }
      return detectados.filter(function (d) { return !colocados[d.nombre]; });
    } catch (e) { return detectados; }
  }

  /* «Por clasificar»: el asunto abierto que tiene un documento con el registro de salida de este sello, o null. */
  function asuntoDelRegistro(sello) {
    var cods = salidas(sello);
    if (!cods.length) return null;
    var registro = (window.App && App.E.registro && App.E.registro.asuntos) || {};
    var hallado = null;
    Object.keys(registro).forEach(function (nombre) {
      var ficha = registro[nombre] || {};
      if (hallado || ficha.estado === 'cerrado') return;
      var reg = registradosDe(ficha);
      var c = cods.filter(function (x) { return reg[x]; })[0];
      if (c) hallado = { nombre: nombre, ficha: ficha, numeroDoc: reg[c], codigo: c };
    });
    return hallado;
  }

  /* «Guardar en ese asunto» de un suelto que es la comunicación: va a la carpeta del asunto, sin preguntar, con su nombre y su línea. */
  async function guardarSuelto(s, asunto) {
    var dir = await ElegirAsunto.carpetaDelAsunto(asunto.nombre, asunto.ficha);
    var fichero = await s.handle.getFile();
    var sello = await RegistroLector.leerSello(fichero);
    var ficheros = await Carpetas.ficheros(dir);
    var nombreDoc = (ficheros.filter(function (f) { return f.nombre.indexOf(asunto.numeroDoc) !== -1 && !esComunicacion(f.nombre); })[0] || {}).nombre || asunto.numeroDoc;
    var nuevo = RegistroSellado.nombreLibreEntre(ficheros.map(function (f) { return f.nombre; }), aaMmDd(sello) + ' COMUNICACION VENTANILLA ' + asunto.numeroDoc + '.pdf');
    await Carpetas.moverFichero(App.E.abiertos, s.nombre, dir, nuevo);
    await apuntar({ nombre: asunto.nombre, ficha: asunto.ficha, handle: dir }, asunto.numeroDoc, nuevo, asunto.codigo, nombreDoc);
    if (App.pintarSueltos) App.pintarSueltos();
  }

  /* «Es el documento, no la comunicación»: los dos PDF se cambian de nombre entre sí. No se borra ninguno. */
  async function cambiar(asuntoNombre, numeroDoc) {
    var ficha = (App.E.registro.asuntos || {})[asuntoNombre] || {};
    var dir = await ElegirAsunto.carpetaDelAsunto(asuntoNombre, ficha);
    var comunicacion = (ficha.documentos && ficha.documentos[numeroDoc] || {}).comunicacion;
    var ficheros = await Carpetas.ficheros(dir);
    var nombres = ficheros.map(function (f) { return f.nombre; });
    var documento = nombres.filter(function (n) { return n.indexOf(numeroDoc) !== -1 && /\.pdf$/i.test(n) && !esComunicacion(n); })[0];
    if (!comunicacion || !documento || nombres.indexOf(comunicacion) === -1) { U.aviso('No encuentro los dos PDF en la carpeta del asunto.', 'ambar'); return; }
    var tmp = RegistroSellado.nombreLibreEntre(nombres, 'cambiando ' + numeroDoc + '.pdf');
    await Carpetas.renombrarFichero(dir, comunicacion, tmp);
    await Carpetas.renombrarFichero(dir, documento, comunicacion);
    await Carpetas.renombrarFichero(dir, tmp, documento);
    if (window.Notas) await window.Notas.anadirAuto({ nombre: asuntoNombre, ficha: ficha }, 'Cambiados de sitio el documento y la comunicación de la Ventanilla de ' + numeroDoc + '. No se ha borrado ninguno.');
    U.aviso('Cambiados: ahora «' + documento + '» es la comunicación.', 'bueno');
  }

  return { emparejar: emparejar, alDetectar: alDetectar, asuntoDelRegistro: asuntoDelRegistro, guardarSuelto: guardarSuelto, cambiar: cambiar,
           esComunicacion: esComunicacion, salidas: salidas, parecido: parecido };
})();
/* «Ver la comunicación», en la tarea de papel: abre el PDF (un solo oyente de clics, como el del Registro). */
document.addEventListener('click', async function (ev) {
  var b = ev.target && ev.target.closest ? ev.target.closest('[data-ver-comunicacion]') : null;
  if (!b) return;
  ev.stopPropagation();
  var caja = b.closest('[data-clave]');
  var a = window.FichaNucleo && FichaNucleo.actual;
  var asunto = (caja && caja.dataset.clave) || (a && a.nombre) || '';
  try {
    var dir = await ElegirAsunto.carpetaDelAsunto(asunto, (App.E.registro.asuntos || {})[asunto] || {});
    var fichero = await (await dir.getFileHandle(b.dataset.verComunicacion)).getFile();
    var url = URL.createObjectURL(fichero);
    window.open(url, '_blank');
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  } catch (e) { U.aviso('No he podido abrir la comunicación: ' + U.mensajeDeError(e), 'malo'); }
}, true);
