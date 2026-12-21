/* ============================================================
   encargos-claude.js — «Encargos de Claude» (fila 901, docs/901-ENCARGOS-DE-CLAUDE.md; parte del tema 889).

   Claude (en el chat) deja cambios de ajustes ya decididos con Francisco en `datos-biblioteca/encargos.json`, que se publica con la
   app: `{ version: 1, encargos: [ { id, fecha, titulo, porque, que, ...lo suyo } ] }`. La forma de cada clase está en
   docs/contexto/PAQUETES-DE-TIPO.md («Encargos de Claude»). Una lista fija de clases (una nueva es trabajo de programación):
     unirTipos        { desaparece, queda }                    el mismo trabajo de «Unir con otro tipo» (js/tipos-unir.js)
     adjuntarCorreo   { tipo, plantilla, de, a }               la plantilla de correo pasa de adjuntar «de» a adjuntar «a»
     desactivarTipo   { tipo }                                 como «Desactivar» (js/tipos-desactivar.js), sin preguntar
     datoEnAsunto     { asunto, dato, de, a }                  un dato de un asunto abierto (por su nombre o su número) pasa de «de» a «a»
   En la copia de pruebas se lee `encargos-demo.json` y también `encargos.json` (como las guías propuestas, fila 900).

   Lo decidido (hecho o descartado, quién y cuándo) va a `_GESTOR/encargos-decididos.json`, por `ColaGuardado`; lo decidido no vuelve a salir.

   `plan(e)` dice lo que haría, sin tocar nada: { lineas: [{ texto, falta? }], faltas: [texto] }. Una línea con `falta` (algo no casa con lo
   que hay) sale en rojo y «Hacerlo» no deja. `hacer(e)` y `descartar(e)` devuelven { ok: true } o { ok: false, texto }.
   La ventana y el bloque de Ajustes están en js/encargos-claude-vista.js.
   ============================================================ */
var EncargosDeClaude = (function () {

  var RUTA = 'datos-biblioteca/encargos.json';
  var RUTA_DEMO = 'datos-biblioteca/encargos-demo.json';
  var F = 'encargos-decididos.json';
  var CLASES = ['unirTipos', 'adjuntarCorreo', 'desactivarTipo', 'datoEnAsunto'];
  var NO_CASA = 'Este encargo ya no casa con lo que hay: díselo a Claude.';
  var leidos = null, leidosEn = 0;

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function gestor() { return window.Gestor && Gestor.carpetaGestor && Gestor.carpetaGestor(); }
  function enDemo() { return !!(window.Demo && Demo.activo && Demo.activo()); }
  function quien() { return (window.App && App.E && App.E.usuario) || ''; }
  function tipoDe(nombre) { return ((window.App && App.E && App.E.tipos) || []).filter(function (t) { return n(t.tipo) === n(nombre); })[0] || null; }
  function plural(c, uno, varios) { return c + ' ' + (c === 1 ? uno : varios); }

  /* ---------- leer ---------- */

  function normalizar(d) {
    return lista(d && d.encargos).filter(function (e) { return e && typeof e === 'object' && e.id && e.titulo && CLASES.indexOf(e.que) !== -1; });
  }

  function encargos(aLaFuerza) {
    if (!aLaFuerza && leidos && Date.now() - leidosEn < 60000) return leidos;
    leidosEn = Date.now();
    var leerUno = function (ruta) {
      if (location.protocol !== 'file:') ruta += '?v=' + Math.floor(Date.now() / 60000);
      return App.leerFicheroDeLaApp(ruta, 'json').then(normalizar, function () { return []; });   /* sin fichero, ningún encargo */
    };
    leidos = enDemo() ? Promise.all([leerUno(RUTA_DEMO), leerUno(RUTA)]).then(function (x) { return x[0].concat(x[1]); }) : leerUno(RUTA);
    return leidos;
  }

  async function leerDecididos() {
    var g = gestor(), d = null;
    if (g) { try { d = await Carpetas.leerJson(g, F); } catch (e) { d = null; } }
    return lista(d && d.decididos).filter(function (x) { return x && x.id; });
  }

  /* Los encargos por decidir, en el orden del fichero. */
  async function pendientes() {
    var todos = await encargos(), ya = (await leerDecididos()).map(function (x) { return x.id; });
    return todos.filter(function (e) { return ya.indexOf(e.id) === -1; });
  }

  /* ---------- lo que casa con lo que hay ---------- */

  function abiertosDe(nombreTipo) {
    return (App.E.listaAbiertos || []).filter(function (a) { return n(App.tipoDeAsunto(a)) === n(nombreTipo); });
  }

  /* Las plantillas de correo del tipo (las de la lectura más reciente de plantillas.json). */
  async function correosDe(nombreTipo) {
    var datos = await Plantillas.cargar(App.E.gestor);
    return lista(datos.lista).filter(function (p) { return n(p.tipo) === n(nombreTipo); });
  }

  function nombreDelDato(clave) {
    var m = /^propio:(.+)$/.exec(clave);
    if (!m) return clave;
    var p = lista(App.E.campos && App.E.campos.propios).filter(function (x) { return x.id === m[1]; })[0];
    return p ? p.nombre : clave;
  }

  /* El asunto abierto de ese nombre (o de ese número, A26-…) y la clave de su ficha donde está ese dato; null si no están. */
  function asuntoYDato(e) {
    var buscado = n(e.asunto);
    var a = (App.E.listaAbiertos || []).filter(function (x) {
      var num = (x.ficha && x.ficha.numero) || (x.leido && x.leido.numero) || '';
      return n(x.nombre) === buscado || (num && n(num) === buscado) || (x.nombre && n(x.nombre).indexOf(buscado) !== -1 && buscado.length > 8);
    })[0] || null;
    if (!a) return { a: null, clave: null };
    var campos = (a.ficha && a.ficha.campos && !Array.isArray(a.ficha.campos)) ? a.ficha.campos : {};
    var clave = Object.keys(campos).filter(function (k) { return n(nombreDelDato(k)) === n(e.dato); })[0] || null;
    return { a: a, clave: clave };
  }

  /* Lo que haría el encargo con lo que hay ahora, sin tocar nada. */
  async function plan(e) {
    var lineas = [], faltas = [];
    function dice(texto) { lineas.push({ texto: texto }); }
    function falta(texto, rotulo) { lineas.push({ texto: (rotulo || 'Falta') + ': ' + texto, falta: true }); faltas.push(texto); }

    if (e.que === 'unirTipos') {
      var des = tipoDe(e.desaparece), queda = tipoDe(e.queda);
      if (!des) falta('el tipo «' + e.desaparece + '» ya no existe');
      if (!queda) falta('el tipo «' + e.queda + '» no existe');
      if (des && queda && des === queda) falta('los dos tipos son el mismo');
      if (des && queda && des !== queda) {
        var abiertos = abiertosDe(des.tipo).length;
        dice('«' + des.tipo + '» desaparece y todo pasa a «' + queda.tipo + '»');
        dice(plural(abiertos, 'asunto abierto de «', 'asuntos abiertos de «') + des.tipo + '» pasa' + (abiertos === 1 ? '' : 'n') + ' a «' + queda.tipo + '» (su carpeta cambia de nombre)');
        dice('La guía que vale desde ahora es la de «' + queda.tipo + '» (si estuviera vacía, la de «' + des.tipo + '»); sus datos y plantillas pasan a «' + queda.tipo + '»');
        dice('El ARCHIVO no se toca');
      }
    } else if (e.que === 'adjuntarCorreo') {
      var t = tipoDe(e.tipo);
      if (!t) falta('el tipo «' + e.tipo + '» ya no existe');
      var correo = t ? (await correosDe(t.tipo)).filter(function (p) { return n(p.nombre) === n(e.plantilla); })[0] : null;
      if (t && !correo) falta('«' + t.tipo + '» no tiene la plantilla de correo «' + e.plantilla + '»');
      if (correo && n(correo.adjuntar) !== n(e.de)) falta('la plantilla de correo «' + e.plantilla + '» adjunta «' + (correo.adjuntar || 'nada') + '» y el encargo esperaba «' + e.de + '»', 'Ha cambiado');
      if (!lista(App.E.tiposDocumento).some(function (x) { return n(x) === n(e.a); })) falta('el tipo de documento «' + e.a + '» no existe');
      if (!faltas.length) dice('La plantilla de correo «' + e.plantilla + '» de «' + t.tipo + '» pasa a adjuntar «' + e.a + '» (antes, «' + e.de + '»)');
    } else if (e.que === 'desactivarTipo') {
      var d = tipoDe(e.tipo);
      if (!d) falta('el tipo «' + e.tipo + '» ya no existe');
      else if (d.desactivado) falta('«' + d.tipo + '» ya está desactivado', 'Ha cambiado');
      else {
        var ab = abiertosDe(d.tipo).length, rep = window.Recurrentes ? await Recurrentes.contarDeTipo(d.tipo) : 0;
        dice('«' + d.tipo + '» deja de ofrecerse al crear asuntos nuevos; no se borra nada');
        dice(ab ? plural(ab, 'asunto abierto sigue', 'asuntos abiertos siguen') + ' igual' : 'No hay ningún asunto abierto de este tipo');
        if (rep) dice('Se paran sus ' + plural(rep, 'asunto que se repite', 'asuntos que se repiten'));
      }
    } else if (e.que === 'datoEnAsunto') {
      var r = asuntoYDato(e);
      if (!r.a) falta('no encuentro el asunto «' + e.asunto + '» entre los abiertos');
      else if (!r.clave) falta('el asunto no tiene el dato «' + e.dato + '»');
      else {
        var actual = String(r.a.ficha.campos[r.clave].valor == null ? '' : r.a.ficha.campos[r.clave].valor);
        if (n(actual) !== n(e.de)) falta('el dato «' + e.dato + '» vale «' + actual + '» y el encargo esperaba «' + e.de + '»', 'Ha cambiado');
        else dice('En «' + r.a.nombre + '», el dato «' + e.dato + '» pasa de «' + e.de + '» a «' + e.a + '»');
      }
    }
    return { lineas: lineas, faltas: faltas };
  }

  /* ---------- hacer y descartar ---------- */

  async function apuntar(e, que) {
    var g = gestor();
    if (!g) throw new Error('No hay carpeta del Gestor señalada.');
    await ColaGuardado.poner(F, async function () {
      var d = await Carpetas.leerJson(g, F).catch(function () { return null; });
      var decididos = lista(d && d.decididos).filter(function (x) { return x && x.id !== e.id; });
      decididos.push({ id: e.id, titulo: e.titulo, que: que, quien: quien(), dia: U.hoyIso(), cuando: new Date().toISOString() });
      await Copias.guardar(g, F, { version: 1, decididos: decididos });
    });
  }

  function sinSolo() {
    return window.SoloConsulta && SoloConsulta.activo() ? { ok: false, texto: SoloConsulta.textoError ? SoloConsulta.textoError() : 'Solo consulta: no se ha guardado nada.' } : null;
  }

  async function hacerLoQueDice(e) {
    if (e.que === 'unirTipos') {
      var des = tipoDe(e.desaparece), queda = tipoDe(e.queda);
      var res = await TiposUnir.unir(des, queda);
      await TiposUnir.despuesDeUnir(des, queda);
      TiposUnir.avisarUnidos(queda, res);
    } else if (e.que === 'adjuntarCorreo') {
      var t = tipoDe(e.tipo), nombreDoc = lista(App.E.tiposDocumento).filter(function (x) { return n(x) === n(e.a); })[0];
      await Plantillas.guardar(App.E.gestor, function (a) {
        lista(a.lista).forEach(function (p) { if (n(p.tipo) === n(t.tipo) && n(p.nombre) === n(e.plantilla)) p.adjuntar = nombreDoc; });
        return a;
      });
    } else if (e.que === 'desactivarTipo') {
      if (!await TiposDesactivar.desactivarVarios([tipoDe(e.tipo)])) throw new Error('No se ha podido desactivar.');
    } else if (e.que === 'datoEnAsunto') {
      var r = asuntoYDato(e);
      /* Fila 1032: un dato con clase (importe, fecha, cuenta bancaria…) se valida y se guarda en su forma; si no encaja, no se escribe. */
      var valorE = e.a;
      var mp = /^propio:(.+)$/.exec(String(r.clave || ''));
      var pp = mp ? ((App.E.campos && App.E.campos.propios) || []).filter(function (x) { return x && x.id === mp[1]; })[0] : null;
      if (pp && window.CamposClases && CamposClases.esNueva(pp.clase)) {
        var lei = CamposClases.leer(pp.clase, e.a);
        if (!lei.ok) throw new Error('«' + e.dato + '»: ' + CamposClases.avisoDeAmbar(pp.clase, e.a));
        valorE = lei.valor;
      }
      await CampoDesdeElAsuntoEscribir.escribirEnAsunto(r.a, r.clave, { valor: valorE });
      if (App.verAbiertos) await App.verAbiertos();
    }
  }

  /* «Hacerlo»: se vuelve a comprobar lo que hay justo antes; si ya no casa, no se toca nada. */
  async function hacer(e) {
    var s = sinSolo();
    if (s) return s;
    var p = await plan(e);
    if (p.faltas.length) return { ok: false, texto: NO_CASA };
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return { ok: false, texto: 'Hay un guardado en marcha: espera un momento y vuelve a intentarlo.' };
    try {
      await hacerLoQueDice(e);
      await apuntar(e, 'hecho');
      leidos = null;
      return { ok: true };
    } catch (x) {
      return { ok: false, texto: 'No he podido hacerlo: ' + U.mensajeDeError(x) };
    }
  }

  async function descartar(e) {
    var s = sinSolo();
    if (s) return s;
    try { await apuntar(e, 'descartado'); leidos = null; return { ok: true }; }
    catch (x) { return { ok: false, texto: 'No he podido descartarlo: ' + U.mensajeDeError(x) }; }
  }

  function olvidar() { leidos = null; }   /* las pruebas, y quien sepa que Claude acaba de dejar otro */

  return { encargos: encargos, pendientes: pendientes, plan: plan, hacer: hacer, descartar: descartar, olvidar: olvidar, NO_CASA: NO_CASA, CLASES: CLASES, _normalizar: normalizar };
})();
window.EncargosDeClaude = EncargosDeClaude;
