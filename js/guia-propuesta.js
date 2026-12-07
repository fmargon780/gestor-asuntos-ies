/* ============================================================
   guia-propuesta.js — «Guía propuesta por Claude» (fila 858, docs/858-GUIA-PROPUESTA-POR-CLAUDE.md; parte del tema 849).

   Claude (en el chat) deja la guía que ha preparado para un tipo en `datos-biblioteca/guias-propuestas.json`, que se publica con
   la app: `{ version: 1, propuestas: [ { id, tipo, fecha, guia: [tareas], campos, valores, tiposDocumento } ] }`. La forma de una
   propuesta es la de un paquete de tipo (docs/contexto/PAQUETES-DE-TIPO.md): `guia` son sus tareas (como `lista` del paquete),
   `campos`, `valores` y `tiposDocumento` como allí. También vale la forma de `molde-nuevo.json` (`tiposDocumentoNuevos` + `recorridos`).
   Si hay varias del mismo tipo, vale la de fecha más reciente. En la copia de pruebas se lee `guias-propuestas-demo.json` y también `guias-propuestas.json`
   (fila 900: las reales, para que Claude y el revisor las vean en pantalla antes de avisar a Francisco; un `clase` opcional dice la clase de tercero del tipo si la demostración lo crea).

   Lo decidido (puesta o descartada, quién y cuándo) va a `_GESTOR/guias-propuestas-decididas.json`, por `ColaGuardado`; una propuesta
   decidida no vuelve a salir, y una nueva del mismo tipo (fecha posterior) sale otra vez.

   «Ponerla» la aplica la pieza común de la fila 871 (`PaqueteDeTipo`, con `sustituirLista`), tras guardar una copia de la guía de antes.
   La vista de solo lectura, con sus dos botones, está en js/guia-propuesta-vista.js. Aquí: leer, decidir y las dos marcas (tarjeta y editor).
   ============================================================ */
var GuiaPropuesta = (function () {

  var RUTA = 'datos-biblioteca/guias-propuestas.json';
  var RUTA_DEMO = 'datos-biblioteca/guias-propuestas-demo.json';
  var F = 'guias-propuestas-decididas.json';
  var leidas = null, leidasEn = 0;   /* las propuestas de la app, leídas una vez por minuto como mucho */

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function gestor() { return window.Gestor && Gestor.carpetaGestor && Gestor.carpetaGestor(); }
  function enDemo() { return !!(window.Demo && Demo.activo && Demo.activo()); }
  function quien() { return (window.App && App.E && App.E.usuario) || ''; }
  function tipoDelCentro(nombre) { return ((window.App && App.E && App.E.tipos) || []).filter(function (t) { return t.tipo === nombre; })[0] || null; }

  /* ---------- leer ---------- */

  function normalizarPropuestas(d) {
    return lista(d && d.propuestas).filter(function (p) {
      return p && typeof p === 'object' && p.id && p.tipo && Array.isArray(p.guia) && p.guia.some(function (t) { return t && t.texto; });
    });
  }

  function propuestas(aLaFuerza) {
    if (!aLaFuerza && leidas && Date.now() - leidasEn < 60000) return leidas;
    leidasEn = Date.now();
    var leerUna = function (ruta) {
      if (location.protocol !== 'file:') ruta += '?v=' + Math.floor(Date.now() / 60000);   /* una copia de hace unos minutos como mucho */
      return App.leerFicheroDeLaApp(ruta, 'json').then(normalizarPropuestas, function () { return []; });   /* sin fichero, ninguna propuesta */
    };
    /* Fila 900: en la demostración salen las inventadas y también las reales por decidir (con sus tipos y plantillas inventados, js/demo/datos-guia-propuesta.js). */
    leidas = enDemo() ? Promise.all([leerUna(RUTA_DEMO), leerUna(RUTA)]).then(function (x) { return x[0].concat(x[1]); }) : leerUna(RUTA);
    return leidas;
  }

  async function leerDecididas() {
    var g = gestor(), d = null;
    if (g) { try { d = await Carpetas.leerJson(g, F); } catch (e) { d = null; } }
    return lista(d && d.decididas).filter(function (x) { return x && x.id; });
  }

  /* La propuesta de este tipo que está por decidir (la de fecha más reciente, si no está ya decidida), o null. */
  async function pendiente(nombreTipo) {
    if (!tipoDelCentro(nombreTipo)) return null;   /* un tipo que el centro no tiene: no sale en ninguna parte */
    var todas = (await propuestas()).filter(function (p) { return p.tipo === nombreTipo; });
    if (!todas.length) return null;
    todas.sort(function (a, b) { return String(b.fecha || '').localeCompare(String(a.fecha || '')); });
    var ya = (await leerDecididas()).some(function (x) { return x.id === todas[0].id; });
    return ya ? null : todas[0];
  }

  /* Todas las propuestas por decidir, una por tipo (la más reciente): las que enseña «Preparado por Claude» en Ajustes (fila 901). */
  async function pendientes() {
    var vistos = {}, r = [];
    (await propuestas()).forEach(function (p) { vistos[p.tipo] = true; });
    for (var t in vistos) { var p = await pendiente(t); if (p) r.push(p); }
    return r;
  }

  /* ---------- lo que la vista y «Ponerla» necesitan saber ---------- */

  function tareasDe(p) { return lista(p.guia).filter(function (t) { return t && (t.texto || t.rotulo); }); }

  /* Los tipos de documento de la propuesta, en la forma del paquete: [{ nombre, recorrido }]. */
  function tiposDocumentoDe(p) {
    var docs = lista(p.tiposDocumento).filter(function (d) { return d && d.nombre; }).map(function (d) { return { nombre: d.nombre, recorrido: d.recorrido || null }; });
    var hay = function (nombre) { return docs.filter(function (d) { return n(d.nombre) === n(nombre); })[0]; };
    lista(p.tiposDocumentoNuevos).forEach(function (nombre) { if (nombre && !hay(nombre)) docs.push({ nombre: nombre, recorrido: null }); });
    Object.keys(p.recorridos || {}).forEach(function (nombre) {
      var d = hay(nombre);
      if (d) { if (!d.recorrido) d.recorrido = p.recorridos[nombre]; } else docs.push({ nombre: nombre, recorrido: p.recorridos[nombre] });
    });
    return docs;
  }

  /* Los datos del asunto que ya existen en el centro (propios o de siempre) con ese nombre. */
  function datoExiste(nombre) {
    var c = (window.App && App.E && App.E.campos) || {};
    return lista(c.propios).some(function (x) { return n(x.nombre) === n(nombre); });
  }

  /* Todo lo que hará «Ponerla» además de escribir las tareas, una frase cada cosa (fila 899: la lista completa está en
     js/guia-propuesta-cambios.js; `ctx` es el de `GuiaPropuestaPasos.contexto`, sin él no salen las plantillas). */
  function aniade(p, ctx) {
    return GuiaPropuestaCambios.de(p, ctx || null).map(function (l) { return l.texto; });
  }

  /* La guía que el tipo tiene ahora, en dos palabras: «2 tareas» (una lista de tareas) o «3 hitos» (una guía con hitos); '' si no tiene. */
  function guiaDeAhora(nombreTipo) {
    var pasos = (window.GuiasDelCentro && GuiasDelCentro.pasosDe(nombreTipo)) || [];
    var l = pasos.filter(function (x) { return x && x.listaDeTareas; })[0];
    var c = l ? lista(l.guion).filter(function (g) { return !g.rotulo; }).length : 0;
    if (c) return c + (c === 1 ? ' tarea' : ' tareas');
    c = pasos.filter(function (x) { return x && !x.listaDeTareas; }).length;
    return c ? c + (c === 1 ? ' hito' : ' hitos') : '';
  }

  /* Los datos que usan los «Solo si» y no existen ni en el tipo ni en la propuesta: [nombre]. Con alguno, no se puede poner. */
  function datosQueFaltan(p) {
    if (window.GuiasCuando) GuiasCuando.ponerTipo(p.tipo, { conClase: true });
    var hay = (window.GuiasCuando ? GuiasCuando.campos() : []).map(function (c) { return n(c.nombre); })
      .concat(lista(p.campos).map(function (c) { return n(c && c.nombre); }));
    var faltan = [];
    tareasDe(p).forEach(function (t) {
      var s = window.SoloSi && !t.rotulo ? SoloSi.normalizar(t.soloSi) : null;
      if (!s) return;
      [{ campo: s.campo }].concat(s.ademas || []).forEach(function (c) {
        if (hay.indexOf(n(c.campo)) === -1 && faltan.indexOf(c.campo) === -1) faltan.push(c.campo);
      });
    });
    return faltan;
  }

  /* ---------- decidir ---------- */

  async function apuntar(p, que) {
    var g = gestor();
    if (!g) throw new Error('No hay carpeta del Gestor señalada.');
    await ColaGuardado.poner(F, async function () {
      var d = await Carpetas.leerJson(g, F).catch(function () { return null; });
      var decididas = lista(d && d.decididas).filter(function (x) { return x && x.id !== p.id; });
      decididas.push({ id: p.id, tipo: p.tipo, que: que, quien: quien(), dia: U.hoyIso(), cuando: new Date().toISOString() });
      await Copias.guardar(g, F, { version: 1, decididas: decididas });
    });
  }

  function dos(x) { return String(x).padStart(2, '0'); }
  function sello() { var d = new Date(); return '' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' + dos(d.getHours()) + dos(d.getMinutes()); }

  /* La propuesta como paquete de la fila 871. El `id` del paquete da el nombre de su marca en `_GESTOR`: solo letras, cifras y guiones. */
  function aPaquete(p) {
    var id = 'guia-' + n(p.id).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    var paquete = { version: 1, id: id, tipo: p.tipo, marcas: { sinHitos: true }, campos: lista(p.campos), valores: lista(p.valores),
      tiposDocumento: tiposDocumentoDe(p), lista: tareasDe(p), sustituirLista: true };
    if (p.plantillas && typeof p.plantillas === 'object') paquete.plantillas = p.plantillas;   /* fila 899: `indice`, `tipoDocumento` y `adjuntar` */
    return paquete;
  }

  /* «Ponerla». Devuelve { ok: true, resumen } o { ok: false, texto } (el texto, en llano, para un aviso rojo). */
  async function poner(p) {
    if (window.SoloConsulta && SoloConsulta.activo()) return { ok: false, texto: SoloConsulta.textoError ? SoloConsulta.textoError() : 'Solo consulta: no se ha guardado nada.' };
    if (!tipoDelCentro(p.tipo)) return { ok: false, texto: 'El centro no tiene el tipo «' + p.tipo + '». Díselo a Claude.' };
    if (datosQueFaltan(p).length) return { ok: false, texto: 'Esta propuesta tiene un fallo: díselo a Claude.' };
    if (GuiaPropuestaPasos.faltasDe(p, await GuiaPropuestaPasos.contexto(p)).length) return { ok: false, texto: 'Esta propuesta tiene un fallo: díselo a Claude.' };   /* fila 899: «Falta» en algún paso */
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return { ok: false, texto: 'Hay un guardado en marcha: espera un momento y vuelve a intentarlo.' };
    try {
      var antes = (window.GuiasDelCentro && GuiasDelCentro.pasosDe(p.tipo)) || [];
      if (antes.length) await Carpetas.guardarJson(gestor(), 'guias-antes-de-la-propuesta-' + sello() + '.json', { tipo: p.tipo, propuesta: p.id, pasos: antes });
      var r = await PaqueteDeTipo.aplicar(aPaquete(p));
      if (r.estado !== 'hecho' && r.estado !== 'ya') {
        var texto = { consulta: 'Solo consulta: no se ha guardado nada.', ocupado: 'Hay un guardado en marcha: espera un momento y vuelve a intentarlo.',
          espera: 'Falta algo antes de ponerla. Díselo a Claude.', 'sin-tipo': 'El centro no tiene el tipo «' + p.tipo + '». Díselo a Claude.' }[r.estado];
        return { ok: false, texto: texto || 'No he podido ponerla.' };
      }
      await apuntar(p, 'puesta');
      return { ok: true, resumen: r };
    } catch (e) {
      return { ok: false, texto: 'No he podido ponerla: ' + U.mensajeDeError(e) };
    }
  }

  /* «Descartarla»: no cambia nada de la guía, solo se apunta. */
  async function descartar(p) {
    if (window.SoloConsulta && SoloConsulta.activo()) return { ok: false, texto: SoloConsulta.textoError ? SoloConsulta.textoError() : 'Solo consulta: no se ha guardado nada.' };
    try { await apuntar(p, 'descartada'); return { ok: true }; }
    catch (e) { return { ok: false, texto: 'No he podido descartarla: ' + U.mensajeDeError(e) }; }
  }

  /* ---------- las dos marcas ---------- */

  function fechaDe(p) {
    var d = new Date(p.fecha);
    return isNaN(d.getTime()) ? '' : dos(d.getDate()) + '/' + dos(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* La tarjeta del tipo en Ajustes: «Guía propuesta por Claude» (un botón que la abre), solo si hay una por decidir. */
  async function marcaDeTarjeta(tipo, alCambiar) {
    var p = await pendiente(tipo.tipo);
    if (!p) return null;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tarjeta-tipo-propuesta';
    b.textContent = 'Guía propuesta por Claude';
    b.onclick = function (e) { e.stopPropagation(); abrir(p, alCambiar); };
    return b;
  }

  /* La franja de arriba del editor de la guía de ese tipo (el abierto ahora). */
  async function franja(nombreTipo, alCambiar) {
    var cuadro = document.querySelector('#capa .cuadro');
    var p = await pendiente(nombreTipo);
    var cuerpo = document.getElementById('cuadro-cuerpo');
    if (!p || !cuadro || !cuerpo || document.querySelector('#capa .cuadro') !== cuadro || cuerpo.querySelector('.gp-franja')) return;
    var f = document.createElement('div');
    f.className = 'gp-franja';
    f.innerHTML = '<span>Guía propuesta por Claude · ' + U.escapar(fechaDe(p)) + '</span>' +
      '<button type="button" class="gp-franja-ver" title="Cierra este editor sin guardar lo que llevas escrito">Verla</button>';
    cuerpo.insertBefore(f, cuerpo.firstChild);
    f.querySelector('button').onclick = function () { abrir(p, alCambiar); };
  }

  /* Abre la propuesta; si se pone, abre el editor con la guía nueva. `alCambiar`: para repintar quien la pidió. */
  async function abrir(p, alCambiar) {
    var r = await GuiaPropuestaVista.abrir(p);
    if (!r) return;
    leidas = null;
    if (alCambiar) alCambiar(r);
    if (r === 'puesta' && window.GuiasDelCentro) {
      var ok = await GuiasDelCentro.escribir(p.tipo);
      if (ok && alCambiar) alCambiar('retocada');
    }
  }

  function olvidar() { leidas = null; }   /* las pruebas, y quien sepa que Claude acaba de dejar otra */

  return { olvidar: olvidar, pendiente: pendiente, pendientes: pendientes, tareasDe: tareasDe, tiposDocumentoDe: tiposDocumentoDe, aniade: aniade, guiaDeAhora: guiaDeAhora, datosQueFaltan: datosQueFaltan,
    poner: poner, descartar: descartar, marcaDeTarjeta: marcaDeTarjeta, franja: franja, abrir: abrir, fechaDe: fechaDe, aPaquete: aPaquete, _normalizar: normalizarPropuestas };
})();
window.GuiaPropuesta = GuiaPropuesta;
