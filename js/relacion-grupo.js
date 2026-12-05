/* ============================================================
   relacion-grupo.js — la relación del grupo para firmar (fila 806, 5-dic-2026,
   docs/806-RELACION-DEL-GRUPO-PARA-FIRMAR.md; tema 533, idea 527).

   Un Word con una página por unidad, con las personas de un asunto de grupo y columnas en blanco para marcar y firmar.
   La tabla la hace la pieza común de la fila 872 (js/tabla-personas.js); aquí está lo propio de esta fila:

   1. El hueco `{{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Sí | No | Firma}}` (sin columnas, «Apellidos y nombre | Nº escolar |
      Unidad»), con las personas del asunto de grupo (`AsuntoDeGrupo.personasDe`), cortado por unidad. Fuera de un asunto de
      grupo sale en amarillo «[falta: Personas del grupo]» (js/tablas-datos.js).
   2. Una plantilla con ese campo, en un asunto de grupo, se hace UNA vez (es la relación de todos): `sinLasDelGrupo` la quita del
      menú «Generar para todos ▾» de «Personas del grupo» y `alPintarMesa` quita su «… para cada relacionado (N)» de la mesa del hito.
      Las demás plantillas siguen igual (un documento por persona, tema 393).
   3. La plantilla de Word «Relación del grupo para firmar» (`plantillas/relacion-del-grupo-para-firmar.docx`, que hace
      `scripts/hacer-plantillas.mjs` desde `scripts/plantillas-propias/`): la app la pone sola, una vez, al entrar, sin tipo. Si ya hay
      una con ese nombre no se toca. La marca `relacion-grupo.json` de `_GESTOR` dice que ya se hizo. Nunca con solo consulta ni con un
      guardado en marcha.
   ============================================================ */
var RelacionGrupo = (function () {

  var VERSION = 1;
  var MARCA = 'relacion-grupo.json';
  var NOMBRE = 'Relación del grupo para firmar';
  var FICHERO = 'relacion-del-grupo-para-firmar.docx';
  var ID = 'pd-centro-relacion-grupo-para-firmar';
  var HUECO = 'PERSONAS DEL GRUPO';
  var RE_HUECO = /TABLA\s+(?:PERSONAS\s+DEL\s+GRUPO|ALUMNADO\s+ABSENTISTA)/i;   /* fila 864: el listado del alumnado absentista también se hace una sola vez */
  var corriendo = false;
  var porClave = {};   /* fichero|tamaño|fecha -> ¿lleva el hueco? (no se vuelve a abrir un Word que no ha cambiado) */
  var porId = {};      /* id de plantilla -> lo último que se supo, para pintar sin esperar */

  function n(t) { return U.normalizar(String(t || '')).trim(); }
  function gestor() { return window.Gestor && window.Gestor.carpetaGestor(); }
  function esGrupo(a) { return !!(window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a)); }
  /* Fila 864: un asunto de grupo, o uno de alumnado absentista (con su listado de contacto), hace UNA vez una plantilla con ese hueco. */
  function seHaceUnaVez(a) { return esGrupo(a) || !!(window.AbsentismoListado && AbsentismoListado.esDelTipo(a)); }

  /* ---------- 1. el hueco ---------- */

  /* Las personas del asunto de grupo con sus datos; `null` si el asunto no es de grupo (el hueco sale en amarillo). */
  async function personas(asunto) {
    if (!esGrupo(asunto)) return null;
    return TablaPersonas.personasDeRelacionados(asunto);
  }

  if (window.TablaPersonas) {
    TablaPersonas.registrar(HUECO, { personas: personas, columnas: ['Apellidos y nombre', 'Nº escolar', 'Unidad'], porUnidad: true, falta: 'Personas del grupo' });
  }

  /* ---------- 2. una plantilla con el hueco se hace una sola vez ---------- */

  /* ¿El Word de esta plantilla lleva el hueco de la relación del grupo? Lo mira en la carpeta de plantillas. */
  async function esDelGrupo(p) {
    if (!p || !p.fichero || !window.PlantillasDocumento || !window.Docx || !Docx.textoDelDocumento) return false;
    try {
      var carpeta = await PlantillasDocumento._interno.carpetaDePlantillas();
      var f = await (await carpeta.getFileHandle(p.fichero)).getFile();
      var clave = p.fichero + '|' + f.size + '|' + f.lastModified;
      if (!(clave in porClave)) porClave[clave] = RE_HUECO.test(await Docx.textoDelDocumento(await f.arrayBuffer()));
      porId[p.id] = porClave[clave];
      return porClave[clave];
    } catch (e) { return false; }
  }

  /* Lo último que se supo de una plantilla (sin esperar): para decidir al pintar. */
  function sabidaDelGrupo(p) { return !!(p && porId[p.id]); }

  /* `lista` sin las plantillas con el hueco, si el asunto es de grupo; si no, tal cual. */
  async function sinLasDelGrupo(lista, a) {
    if (!seHaceUnaVez(a)) return lista;
    var salida = [];
    for (var i = 0; i < lista.length; i++) { if (!(await esDelGrupo(lista[i]))) salida.push(lista[i]); }
    return salida;
  }

  /* En la mesa del hito de un asunto de grupo: sin «… para cada relacionado (N)» en las plantillas con el hueco. */
  async function alPintarMesa(caja, a, plantillas) {
    if (!caja || !seHaceUnaVez(a)) return;
    for (var i = 0; i < (plantillas || []).length; i++) {
      var p = plantillas[i];
      if (!(await esDelGrupo(p))) continue;
      Array.prototype.forEach.call(caja.querySelectorAll('.mesa-plantilla'), function (fila) {
        if (fila.dataset.id !== p.id) return;
        Array.prototype.forEach.call(fila.querySelectorAll('.mesa-plantilla-cada'), function (b) { b.remove(); });
      });
    }
  }

  /* ---------- 3. la plantilla de Word ---------- */

  async function leerMarca() {
    try { var m = await Carpetas.leerJson(gestor(), MARCA); return (m && m.version >= VERSION) ? m : null; }
    catch (e) { return null; }
  }

  /* Pone la plantilla si no hay ya una con ese nombre. Devuelve { puesta } o null si no ha corrido. */
  async function pasada(opciones) {
    var forzar = !!(opciones && opciones.forzar);
    if (corriendo) return null;
    if (window.SoloConsulta && SoloConsulta.activo()) return null;
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return null;
    if (!gestor() || !window.App || !App.E || !App.E.gestor) return null;
    corriendo = true;
    try {
      if (!forzar && await leerMarca()) return null;
      var datos = await Plantillas.cargar(App.E.gestor);
      var hay = (datos.documentos || []).some(function (d) { return n(d.nombre) === n(NOMBRE); });
      var puesta = false;
      if (!hay) {
        var bytes = await App.leerFicheroDeLaApp('plantillas/' + FICHERO, 'binario');
        var carpeta = await Carpetas.crear(App.E.gestor, 'PLANTILLAS');
        var libre = !(await Carpetas.ficheros(carpeta)).some(function (f) { return f.nombre === FICHERO; });
        if (libre) await Carpetas.escribirBytes(carpeta, FICHERO, bytes);
        await Plantillas.guardar(App.E.gestor, function (actual) {
          var ids = (actual.documentos || []).map(function (d) { return d.id; });
          actual.documentos = (actual.documentos || []).concat([{
            id: ids.indexOf(ID) === -1 ? ID : Plantillas.idNuevoDocumento(), tipo: '', categoria: '', nombre: NOMBRE,
            fichero: FICHERO, tipoDocumento: 'RELACION', texto: 'del grupo', firmante: '', vistoBueno: ''
          }]);
          return actual;
        });
        puesta = true;
      }
      await Copias.guardar(gestor(), MARCA, { version: VERSION, aplicado: new Date().toISOString() });
      return { puesta: puesta };
    } finally {
      corriendo = false;
    }
  }

  /* Al entrar: en segundo plano, nunca con un guardado en marcha; si falla, solo ámbar. */
  var yaMirado = false;
  function alEntrar() {
    if (yaMirado || !window.App || !App.E || !App.E.gestor || !window.Gestor || !Gestor.carpetaGestor()) return;
    yaMirado = true;
    var intentos = 0;
    (function turno() {
      setTimeout(async function () {
        if (window.ColaGuardado && ColaGuardado.hayGuardado() && ++intentos < 10) return turno();
        if (window.Demo && Demo.montando) return;
        /* La copia de pruebas y los navegadores automáticos solo la llevan con ?relacion=1 (para no mover los recuentos de otras pruebas). */
        if ((/[?&]demo=1/.test(location.search) || navigator.webdriver) && !/[?&]relacion=1/.test(location.search)) return;
        try { await pasada(); }
        catch (e) { U.accesorio('No he podido poner la plantilla «' + NOMBRE + '»', e); }
      }, 5500);
    })();
  }
  if (window.Gestor && Gestor.alRefrescar) Gestor.alRefrescar.push(alEntrar);

  return {
    VERSION: VERSION, MARCA: MARCA, NOMBRE: NOMBRE, FICHERO: FICHERO, pasada: pasada,
    esDelGrupo: esDelGrupo, seHaceUnaVez: seHaceUnaVez, sabidaDelGrupo: sabidaDelGrupo, sinLasDelGrupo: sinLasDelGrupo, alPintarMesa: alPintarMesa,
    _alEntrar: function () { yaMirado = false; alEntrar(); }
  };
})();
window.RelacionGrupo = RelacionGrupo;
