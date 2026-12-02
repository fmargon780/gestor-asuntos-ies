/* ============================================================
   alumnado-bd.js — el alumnado de la base de datos de alumnado: el
   `ALUMNADO-BD.json` que llega del Centro de datos (fila 312; el acuerdo
   entre las aplicaciones, versión 2, en docs/ACUERDO-ALUMNADO.md). Desde la
   fila 189 del Centro de datos (2-dic-2026) el gestor lo coge solo de allí:
   ya no lee la carpeta de BD Alumnado (docs/ALUMNADO-BD-DESDE-DRIVE.md, fila
   144, queda como historia). Aquí no hay `fetch`, ni dirección, ni clave.

   - Traer: lo hace `CentroDeDatos.traer` (al entrar, cada 5 minutos con la
     pestaña visible y con «Traer el alumnado ahora»), que llama a `aceptar`:
     si el archivo es más nuevo (`generado`) que la copia, se valida y se
     copia a `_GESTOR/datos/ALUMNADO-BD.json` por ColaGuardado. El
     compañero usa esa misma copia, que sale de la nube.
   - Todo genérico, guiado por `campos`: ningún dato con nombre propio,
     salvo `idEscolar` y `matriculado`. La copia se lee una vez y queda
     en memoria.
   - Unir (lo llama js/datos-alumnado.js): el RegAlum sigue siendo la
     base; el archivo suma datos por Nº escolar y, si no es más viejo
     que el RegAlum, manda en `matriculado` y en las columnas del RegAlum
     que se llamen igual que una `etiqueta`.
   - Lo que se ve (tarjetas por apartado, huecos, grupos), en
     js/alumnado-bd-ver.js.
   ============================================================ */
var AlumnadoBD = (function () {

  var FICHERO = 'ALUMNADO-BD.json';
  var ACUERDO = 2;
  var memoria = null;       /* la copia válida, leída una vez: { datos } o { datos: null } */

  function $(id) { return document.getElementById(id); }

  /* ---------- validar (puro) ---------- */

  function validar(datos) {
    if (!datos || typeof datos !== 'object') return { ok: false, motivo: 'no es un archivo de la base de datos de alumnado' };
    if (datos.acuerdo !== ACUERDO) return { ok: false, motivo: 'viene con el acuerdo ' + datos.acuerdo + ', y este gestor conoce el ' + ACUERDO };
    if (!Array.isArray(datos.campos)) return { ok: false, motivo: 'no trae la lista de campos' };
    if (!Array.isArray(datos.alumnos)) return { ok: false, motivo: 'no trae la lista de alumnos' };
    var sinId = datos.alumnos.filter(function (a) { return !a || !String(a.idEscolar || '').trim(); }).length;
    if (sinId) return { ok: false, motivo: sinId + (sinId === 1 ? ' alumno viene' : ' alumnos vienen') + ' sin Nº de identificación escolar' };
    return { ok: true };
  }

  /* Plan del núcleo (fila 323): quién hizo la copia. Solo dice «Centro de datos»
     si `origen` es `centro-de-datos-ies`; con otro valor, o ninguno, '' (como hoy). */
  function hechoPor(datos) {
    return datos && datos.origen === 'centro-de-datos-ies' ? 'Centro de datos' : '';
  }

  function fecha(iso) {
    var f = new Date(iso || '');
    return isNaN(f.getTime()) ? null : f;
  }

  function fechaLegible(iso) {
    var s = String(iso || '').slice(0, 10).split('-');
    return s.length === 3 ? s[2] + '-' + s[1] + '-' + s[0] : '';
  }

  /* ---------- la copia del Dropbox, en memoria ---------- */

  async function leer() {
    if (memoria) return memoria.datos;
    var dir = App.E && App.E.datos;
    if (!dir) return null;
    var datos = null;
    try { datos = await Carpetas.leerJson(dir, FICHERO); } catch (e) { datos = null; }
    memoria = { datos: datos && validar(datos).ok ? datos : null };
    return memoria.datos;
  }

  /* Lo que ya esté en memoria, sin leer (para lo que no puede esperar). */
  function enMemoria() { return memoria ? memoria.datos : null; }

  function olvidar() {
    memoria = null;
    if (window.Datos && Datos.olvidar) Datos.olvidar('ALUMNADO');
    if (window.TablasDatos && TablasDatos.olvidar) TablasDatos.olvidar();
  }

  async function guardar(datos) {
    var dir = App.E.datos;
    if (!dir) throw new Error('No está señalada la carpeta de datos.');
    var hacer = function () { return Carpetas.escribirTexto(dir, FICHERO, JSON.stringify(datos)); };
    await (window.ColaGuardado ? ColaGuardado.poner(FICHERO, hacer) : hacer());
    olvidar();
    memoria = { datos: datos };
  }

  /* ---------- traer ---------- */

  /* Fila 319: por dónde llegó la copia (js/datos-que-tengo.js). La fecha y la marca son su `generado`. */
  function apuntarOrigen(nuevo, origen) {
    if (!window.DatosQueTengo) return Promise.resolve();
    return DatosQueTengo.apuntar(FICHERO, Object.assign({ fechaOriginal: nuevo.generado, marca: nuevo.generado }, origen));
  }

  /* Fila 312: un archivo ya leído (de la carpeta del Centro de datos): misma validación, misma copia y
     nunca uno más viejo que el que hay. Devuelve { copiado, cuantos, generado }; si no vale, lanza. */
  async function aceptar(nuevo, origen) {
    var v = validar(nuevo);
    if (!v.ok) throw new Error('el archivo no vale: ' + v.motivo);
    var copia = await leer();
    var fn = fecha(nuevo.generado), fc = copia && fecha(copia.generado);
    if (copia && fc && fn && fn <= fc) return { copiado: false, cuantos: copia.alumnos.length, generado: copia.generado };
    await guardar(nuevo);
    await apuntarOrigen(nuevo, origen || { via: 'centro-de-datos' });
    return { copiado: true, cuantos: nuevo.alumnos.length, generado: nuevo.generado };
  }

  /* La fila 142 guardaba una dirección en asuntos.json: fuera. */
  function quitarDireccionVieja() {
    var r = App.E.registro;
    if (!r || !r.ajustesAlumnadoBD) return;
    Promise.resolve(App.guardarRegistroFresco(function (registro) { delete registro.ajustesAlumnadoBD; })).catch(function () {});
  }

  var yaMirado = false;
  function alEntrar() {
    if (yaMirado || !App.E || !App.E.datos || !App.E.registro) return;
    yaMirado = true;
    quitarDireccionVieja();
    setTimeout(function () { leer(); }, 1500);
  }

  /* ---------- unir con el RegAlum (lo llama js/datos-alumnado.js) ---------- */

  function porClave(datos) {
    var m = {};
    ((datos && datos.campos) || []).forEach(function (c) { if (c && c.clave) m[c.clave] = c; });
    return m;
  }

  /* `lista` y `porId` de js/datos-alumnado.js; `fechaRegAlum`, la del
     RegAlum (o null). Devuelve { generado, unidos, cuantos, manda } o null. */
  async function unir(lista, porId, fechaRegAlum) {
    var datos = await leer();
    if (!datos) return null;
    var fg = fecha(datos.generado);
    var manda = !fechaRegAlum || isNaN(fechaRegAlum.getTime()) || !fg || fg >= fechaRegAlum;
    var campos = porClave(datos);
    var unidos = 0;
    datos.alumnos.forEach(function (a) {
      var p = porId && porId[String(a.idEscolar).trim()];
      if (!p) return;
      unidos++;
      p.bd = a.datos || {};
      p.bdGenerado = datos.generado || '';
      if (manda && typeof a.matriculado === 'boolean' && a.matriculado !== p.matriculado) {
        p.matriculado = a.matriculado;
        if (!a.matriculado) { p.unidad = ''; p.curso = ''; }
      }
      /* Las columnas del RegAlum que se llaman igual que un dato. */
      var columnas = {};
      Object.keys(p.campos || {}).forEach(function (k) { columnas[U.normalizar(k)] = k; });
      Object.keys(p.bd).forEach(function (clave) {
        var c = campos[clave], v = p.bd[clave];
        if (!c || v === null || v === undefined || typeof v === 'object') return;
        var col = columnas[U.normalizar(c.etiqueta || '')];
        if (col && (manda || !p.campos[col])) p.campos[col] = String(v);
      });
    });
    return { generado: datos.generado || '', unidos: unidos, cuantos: datos.alumnos.length, manda: manda };
  }

  /* La fecha `generado`, para el aviso de frescura. */
  async function fechaGenerado() {
    var d = await leer();
    return d ? fecha(d.generado) : null;
  }

  /* ---------- Ajustes ---------- */

  async function pintarAjustes() {
    /* Fila 200, apartado 7: este botón no tiene su propio <details> en Ajustes → Mantenimiento; se cuelga,
       sin envoltorio propio, dentro del bloque "Traer el alumnado" de Herramientas (junto al botón de Séneca
       de js/traer-datos.js). Desde la fila 189 del Centro de datos trae lo del Centro de datos. */
    var mant = $('herramientas-traer-alumnado-bd');
    if (mant && !$('bloque-alumnado-bd-traer')) {
      var envoltorio = document.createElement('div');
      envoltorio.id = 'bloque-alumnado-bd-traer';
      envoltorio.innerHTML = '<button type="button" class="boton" id="alumnado-bd-traer">Traer el alumnado ahora</button>';
      mant.appendChild(envoltorio);
      $('alumnado-bd-traer').onclick = function () {
        return U.mientrasGuarda($('alumnado-bd-traer'), async function () {
          if (window.CentroDeDatos) await CentroDeDatos.traer({ avisar: true, pedir: true });
          pintarCopia();
        });
      };
    }
    pintarCopia();
  }

  function pintarCopia() {
    if (window.DatosQueTengoVer) DatosQueTengoVer.repintar();   /* fila 319: la tabla de Herramientas */
  }

  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    FICHERO: FICHERO, ACUERDO: ACUERDO, validar: validar,
    leer: leer, enMemoria: enMemoria, olvidar: olvidar, guardar: guardar, aceptar: aceptar,
    hechoPor: hechoPor, unir: unir, porClave: porClave, fechaGenerado: fechaGenerado, fechaLegible: fechaLegible,
    pintarAjustes: pintarAjustes
  };
})();
window.AlumnadoBD = AlumnadoBD;
