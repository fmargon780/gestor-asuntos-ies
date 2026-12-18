/* ============================================================
   cambios-de-datos.js — la historia de cambios de nombre, apellidos, razón social y sexo de cada
   persona (fila 998, docs/998-HISTORIA-DE-CAMBIOS-DE-DATOS.md).

   Se guarda en `_GESTOR/cambios-de-datos.json`, siempre por `ColaGuardado`:
     { lineas:     [{ id, clave, categoria, fecha, cambios: [{ dato, antes, despues }],
                      nombreAntes, nombreDespues, origen: 'seneca'|'a-mano', quien, cuando }],
       pendientes: [{ id, clave, categoria, numero, textoAntes, textoDespues, cambios,
                      faltan, aplicando: { quien, desde } | null }] }
   La clave es la categoría y el número que no cambia (Nº escolar, documento, NIF); sin número, el
   nombre normalizado. `dato` es 'nombre', 'apellidos', 'razon' o 'sexo'.

   Aquí: la comparación de dos listados (pura), apuntar las líneas (de Séneca y a mano) y leer la
   historia. El aviso de Inicio y la ventana: js/cambios-de-datos-aviso.js; la tarjeta de la ficha y
   la búsqueda por el nombre anterior: js/cambios-de-datos-ficha.js.
   ============================================================ */
var CambiosDeDatos = (function () {
  var FICHERO = 'cambios-de-datos.json';
  var NOMBRE_DE_SEXO = { H: 'hombre', M: 'mujer' };
  var cache = null;

  function usuario() { return (window.Gestor && Gestor.usuario && Gestor.usuario()) || (window.App && App.E && App.E.usuario) || ''; }
  function limpio(x) { return String(x || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); }
  /* Lo mismo aunque cambien mayúsculas, tildes o espacios: eso no es un cambio. */
  function igual(a, b) { return U.normalizar(a).replace(/\s+/g, '') === U.normalizar(b).replace(/\s+/g, ''); }

  /* El número que no cambia de una persona (el de su carpeta). */
  function numeroDe(p, categoria) {
    if (!p) return '';
    if (categoria === 'ALUMNADO') return String(p.id || '').trim();
    if (categoria === 'PERSONAL' || categoria === 'TUTORES LEGALES') return limpio(p.documento);
    if (categoria === 'EMPRESAS') return limpio(p.nif);
    return '';
  }

  function claveDe(p, categoria) {
    categoria = categoria || (p && p.categoria) || '';
    var n = numeroDe(p, categoria);
    return categoria + ':' + (n || U.normalizar((p && p.nombre) || ''));
  }

  /* «Cordero Navas, Lucía» -> { apellidos, nombre }. Sin coma, todo es nombre. */
  function partes(nombre) {
    var t = String(nombre || '').trim(), coma = t.indexOf(',');
    return coma === -1 ? { apellidos: '', nombre: t } : { apellidos: t.slice(0, coma).trim(), nombre: t.slice(coma + 1).trim() };
  }

  /* Los cambios de identidad entre dos versiones de una persona (`antes`, `despues`: { nombre, sexo }). */
  function diferencias(categoria, antes, despues) {
    var salida = [];
    if (categoria === 'EMPRESAS' || categoria === 'OTROS' || categoria === 'ADMINISTRACIONES') {
      if (!igual(antes.nombre, despues.nombre)) salida.push({ dato: 'razon', antes: antes.nombre, despues: despues.nombre });
    } else {
      var a = partes(antes.nombre), d = partes(despues.nombre);
      if (!igual(a.apellidos, d.apellidos)) salida.push({ dato: 'apellidos', antes: a.apellidos, despues: d.apellidos });
      if (!igual(a.nombre, d.nombre)) salida.push({ dato: 'nombre', antes: a.nombre, despues: d.nombre });
    }
    if (antes.sexo && despues.sexo && antes.sexo !== despues.sexo) salida.push({ dato: 'sexo', antes: antes.sexo, despues: despues.sexo });
    /* Fila 1003: el documento del alumno (de NIE a DNI). Solo si había uno y hay otro distinto: no tener y pasar a tener no es un cambio. */
    if (antes.documento && despues.documento && limpio(antes.documento) !== limpio(despues.documento)) salida.push({ dato: 'documento', antes: antes.documento, despues: despues.documento });
    return salida;
  }

  /* Fila 1003: un cambio que solo toca el documento deja su línea y no avisa (la carpeta del alumno va por su Nº escolar). */
  function soloDocumento(cambios) { return cambios.every(function (c) { return c.dato === 'documento'; }); }
  function sinDocumento(cambios) { return cambios.filter(function (c) { return c.dato !== 'documento'; }); }

  function sexoDe(p) { return window.Genero && Genero.sexoDelFichero ? Genero.sexoDelFichero(p) : ''; }

  /* Pura. Dos listados de una misma clase, emparejados por número. Solo se miran las personas que
     están en los dos: las altas y las bajas no son cambios. */
  function comparar(listaAntes, listaDespues, categoria) {
    var porNumero = {};
    (listaAntes || []).forEach(function (p) { var n = numeroDe(p, categoria); if (n) porNumero[n] = p; });
    var salida = [];
    (listaDespues || []).forEach(function (p) {
      var n = numeroDe(p, categoria), v = n && porNumero[n];
      if (!v) return;
      var doc = categoria === 'ALUMNADO' && window.Dni ? { a: Dni.de(v), d: Dni.de(p) } : { a: '', d: '' };
      var cambios = diferencias(categoria, { nombre: v.nombre, sexo: sexoDe(v), documento: doc.a }, { nombre: p.nombre, sexo: sexoDe(p), documento: doc.d });
      if (!cambios.length) return;
      salida.push({
        clave: claveDe(p, categoria), categoria: categoria, numero: n, cambios: cambios, sinAviso: soloDocumento(cambios),
        nombreAntes: v.nombre, nombreDespues: p.nombre, sexo: sexoDe(p),
        textoAntes: App.textoTercero(Object.assign({ categoria: categoria }, v)), textoDespues: App.textoTercero(Object.assign({ categoria: categoria }, p))
      });
    });
    return salida;
  }

  /* Fila 1003. Pura. Los tutores legales de dos listados de alumnado (`familias` de `PersonasFamilias.indice(lista, true)`:
     cada tutor, una sola vez aunque sea de dos hermanos), emparejados por su documento. Los que no tienen documento no se
     comparan; si falta el nombre en una de las dos, no se compara el nombre. Las altas y las bajas no son cambios. */
  function compararTutores(familiasAntes, familiasDespues) {
    var CAT = 'TUTORES LEGALES', porNumero = {}, salida = [];
    var nombreDe = function (f) { return f.nombreApellidos || f.nombre || ''; };
    (familiasAntes || []).forEach(function (f) { var n = limpio(f.documento); if (n) porNumero[n] = f; });
    (familiasDespues || []).forEach(function (f) {
      var n = limpio(f.documento), v = n && porNumero[n];
      if (!v) return;
      var a = nombreDe(v), d = nombreDe(f), hayNombres = !!(a && d);
      var cambios = diferencias(CAT, { nombre: hayNombres ? a : '', sexo: v.sexo }, { nombre: hayNombres ? d : '', sexo: f.sexo });
      if (!cambios.length) return;
      salida.push({
        clave: claveDe({ categoria: CAT, documento: f.documento }, CAT), categoria: CAT, numero: n, cambios: cambios, sexo: f.sexo || '',
        nombreAntes: a, nombreDespues: d,
        textoAntes: App.textoTercero({ categoria: CAT, nombre: a, documento: v.documento }), textoDespues: App.textoTercero({ categoria: CAT, nombre: d, documento: f.documento })
      });
    });
    return salida;
  }

  /* ---------- el fichero ---------- */

  async function leer() {
    var g = window.App && App.E && App.E.gestor;
    var d = null;
    if (g) { try { d = await Carpetas.leerJson(g, FICHERO); } catch (e) { d = null; } }
    d = d || {};
    /* Se conservan las claves que aquí no se conocen. Fila 1004: `distintas`. Fila 1024: `noEsCambio` (carpetas apartadas de «Buscar cambios de nombre anteriores»). */
    cache = Object.assign({}, d, { lineas: Array.isArray(d.lineas) ? d.lineas : [], pendientes: Array.isArray(d.pendientes) ? d.pendientes : [],
      distintas: Array.isArray(d.distintas) ? d.distintas : [], noEsCambio: Array.isArray(d.noEsCambio) ? d.noEsCambio : [] });
    return cache;
  }

  /* Leer, cambiar y escribir, de uno en uno. En «solo consulta» no se escribe nada. */
  function cambiar(fn) {
    if (window.SoloConsulta && SoloConsulta.activo()) return Promise.resolve(null);
    return ColaGuardado.poner(FICHERO, async function () {
      var d = await leer();
      await fn(d);
      await Copias.guardar(App.E.gestor, FICHERO, d);
      cache = d;
      return d;
    });
  }

  function nuevaLinea(c, origen) {
    return {
      id: U.nuevoId('c'), clave: c.clave, categoria: c.categoria, fecha: c.fecha || U.hoyIso(), cambios: c.cambios,
      nombreAntes: c.nombreAntes || '', nombreDespues: c.nombreDespues || '', origen: origen, quien: origen === 'seneca' ? '' : usuario(), cuando: U.ahora(), como: c.como || ''
    };
  }

  /* Lo que trae Séneca: una línea y, si toca avisar (`sinAviso` falso), una pendiente (el aviso de Inicio) por persona.
     Una persona que ya tenía una pendiente sin aplicar sigue con ella: se suma lo nuevo y no se duplica.
     El documento del alumno (fila 1003) queda en la línea y no en la pendiente. */
  async function apuntarDeSeneca(cambios) {
    if (!cambios || !cambios.length) return null;
    return cambiar(async function (d) {
      cambios.forEach(function (c) {
        var linea = nuevaLinea(c, 'seneca');
        var previa = d.pendientes.filter(function (p) { return p.clave === c.clave; })[0];
        if (previa && previa.textoDespues === c.textoDespues) return;
        d.lineas.push(linea);
        if (c.sinAviso) return;
        var paraAviso = sinDocumento(c.cambios);
        if (previa) { previa.textoDespues = c.textoDespues; previa.cambios = previa.cambios.concat(paraAviso); if (c.sexo) previa.sexo = c.sexo; return; }
        d.pendientes.push({ id: linea.id, clave: c.clave, categoria: c.categoria, numero: c.numero, textoAntes: c.textoAntes,
          textoDespues: c.textoDespues, nombreDespues: c.nombreDespues, sexo: c.sexo || '', cambios: paraAviso, faltan: 0, aplicando: null });
      });
    });
  }

  /* Un cambio hecho a mano («Cambiar los datos», la casilla Hombre/Mujer). `antes` y `despues`: { nombre, sexo, … }
     con lo que haga falta para la clave (documento, nif, id). */
  async function apuntarAMano(categoria, antes, despues) {
    var cambios = diferencias(categoria, { nombre: antes.nombre, sexo: antes.sexo || '' }, { nombre: despues.nombre, sexo: despues.sexo || '' });
    if (!cambios.length) return null;
    var c = { clave: claveDe(Object.assign({ categoria: categoria }, despues), categoria), categoria: categoria, cambios: cambios,
      nombreAntes: antes.nombre, nombreDespues: despues.nombre };
    return cambiar(async function (d) { d.lineas.push(nuevaLinea(c, 'a-mano')); });
  }

  /* Fila 999: una línea de cambio anterior (`origen` 'anterior' o 'huella'). `c`: { clave, categoria, fecha, cambios,
     nombreAntes, nombreDespues, como }. Devuelve la línea. */
  async function apuntarLinea(c, origen) {
    var linea = null;
    await cambiar(async function (d) { linea = nuevaLinea(c, origen); d.lineas.push(linea); });
    return linea;
  }

  /* Cambiar o borrar una línea por su id (fila 999). `fn(linea)` la cambia en su sitio. */
  async function editarLinea(id, fn) {
    return cambiar(async function (d) { var l = d.lineas.filter(function (x) { return x.id === id; })[0]; if (l) fn(l); });
  }
  async function borrarLinea(id) {
    return cambiar(async function (d) { d.lineas = d.lineas.filter(function (x) { return x.id !== id; }); });
  }

  /* ---------- leer la historia ---------- */

  function lineasDe(d, persona) {
    var clave = claveDe(persona);
    return (d.lineas || []).filter(function (l) { return l.clave === clave; })
      .sort(function (a, b) { return a.fecha === b.fecha ? ((a.cuando || '') < (b.cuando || '') ? 1 : -1) : (a.fecha < b.fecha ? 1 : -1); });
  }

  function textoDelSexo(s) { return NOMBRE_DE_SEXO[s] || s; }

  /* «nombre: Lucía → Leo · sexo: mujer → hombre» */
  function textoDeCambios(cambios) {
    var etiqueta = { nombre: 'nombre', apellidos: 'apellidos', razon: 'razón social', sexo: 'sexo', documento: 'documento', union: 'ficha unida' };
    return (cambios || []).map(function (c) {
      var a = c.dato === 'sexo' ? textoDelSexo(c.antes) : c.antes, d = c.dato === 'sexo' ? textoDelSexo(c.despues) : c.despues;
      return etiqueta[c.dato] + ': ' + a + ' → ' + d;
    }).join(' · ');
  }

  return {
    leer: leer, cambiar: cambiar, comparar: comparar, compararTutores: compararTutores, apuntarDeSeneca: apuntarDeSeneca, apuntarAMano: apuntarAMano, apuntarLinea: apuntarLinea, editarLinea: editarLinea, borrarLinea: borrarLinea,
    claveDe: claveDe, numeroDe: numeroDe, lineasDe: lineasDe, textoDeCambios: textoDeCambios, textoDelSexo: textoDelSexo,
    enMemoria: function () { return cache; }, FICHERO: FICHERO, _diferencias: diferencias, _partes: partes
  };
})();
window.CambiosDeDatos = CambiosDeDatos;
