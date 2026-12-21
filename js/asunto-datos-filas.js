/* ============================================================
   asunto-datos-filas.js — «Datos» de un asunto: salen solos los datos de las plantillas del tipo y lo vacío se escribe ahí mismo
   (fila 840, docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md; pantalla docs/pantallas/822.html, pestaña «3 · En el asunto»).

   - Un dato vacío que se escribe en el asunto sale en amarillo con su casilla («Falta: escríbelo aquí»): un dato del tipo, uno de las plantillas
     y uno «solo aquí» (que conserva su ⋮). Al terminar de escribir se guarda en el asunto (`DatosDelAsunto.guardar`, aviso «Guardado en el asunto.»)
     y el registro del asunto lo apunta. Una lista cerrada lleva su desplegable y una fecha su calendario (`U.alTerminarFecha`).
   - Un dato que viene solo enseña su valor y «· viene solo».
   - No llevan casilla los de un hito (se rellenan en su hito), los calculados, los de «Una persona del asunto», ni nada en solo consulta o en el archivo.
   - Los datos de las plantillas del tipo se leen aparte (`DatosDelTipoLeer.datosDelAsunto`) y se guardan en memoria; cuando cambian, se repinta «Datos».

     paraRellenar(cfg, clase)       { clase, valores } si ese campo del asunto vacío lleva casilla; null si no
     filasDePlantillas(a, vistos)   las filas que salen de las plantillas y no están ya en el bloque
     esDePlantilla(a, nombre)       el dato lo usan las plantillas del tipo (no se enseña como «solo aquí»)
     cargar(a, alCambiar)           lee los datos de las plantillas; si cambian, llama a `alCambiar`
     filaHtml(f) / alPintar(caja, a)
   ============================================================ */
var AsuntoDatosFilas = (function () {

  var cache = {};    /* nombre del asunto -> { json, datos } */
  var turnos = {};
  var contador = 0;

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return DatosDelAsunto.norm(t); }

  function abierto() {
    var N = window.FichaNucleo;
    return !!N && N.modoActual === 'abierto' && !(window.SoloConsulta && SoloConsulta.activo());
  }

  /* Un campo propio del asunto, con valor vacío y en un asunto abierto: lleva casilla. Lo de un hito, los calculados, los de un fichero y las personas, no. */
  function paraRellenar(cfg, clase) {
    if (!cfg || !abierto() || cfg.hito || cfg.origen !== 'propio' || clase === 'personaAsunto') return null;
    var propio = window.Campos ? Campos.propioDe(cfg.id, App.E.campos) : null;
    return { clase: clase || 'texto', valores: (propio && propio.valores) || null };
  }

  function esDePlantilla(a, nombre) {
    var c = a && cache[a.nombre];
    return !!(c && c.datos.some(function (d) { return norm(d.nombre) === norm(nombre); }));
  }

  function filasDePlantillas(a, vistos) {
    var c = a && cache[a.nombre];
    if (!c || !window.DatosDelTipo) return [];
    var nombres = (vistos || []).concat(DatosDelAsunto.camposDelAsunto(a).map(function (x) { return x.nombre; }));
    return DatosDelTipo.filasDeAsunto(c.datos, nombres, abierto());
  }

  /* Lee los datos de las plantillas y la guía del tipo; si no son los mismos que ya había, los guarda y llama a `alCambiar` (una sola vez por cambio). */
  async function cargar(a, alCambiar) {
    if (!a || !window.DatosDelTipoLeer) return;
    var k = a.nombre, mio = turnos[k] = (turnos[k] || 0) + 1;
    var datos = [];
    try { datos = await DatosDelTipoLeer.datosDelAsunto(a); }
    catch (e) { U.accesorio('No he podido leer los datos de las plantillas de este asunto', e); return; }
    if (mio !== turnos[k]) return;
    var compactos = datos.map(function (d) { return { nombre: d.nombre, valor: d.valor, falta: !!d.falta, info: d.info }; });
    var json = JSON.stringify(compactos);
    if (cache[k] && cache[k].json === json) return;
    cache[k] = { json: json, datos: compactos };
    if (alCambiar) alCambiar();
  }

  /* ---------- la fila ---------- */

  function controlHtml(f) {
    var d = { nombre: f.nombre, valor: '', falta: true, info: { clase: f.clase || 'texto', valores: f.valores || null } };
    var id = 'adf-' + (++contador);
    var html = DatosDelAsuntoVista.controlHtml(d, id).replace('dap-control', 'adf-control');
    return html.replace('class="campo adf-control"', 'class="campo adf-control" data-clase="' + esc(d.info.clase) + '" data-valores="' + esc(JSON.stringify(d.info.valores || [])) + '"')
      .replace('placeholder="Escríbelo aquí"', 'placeholder="Falta: escríbelo aquí"');
  }

  function filaHtml(f) {
    if (!f.falta) {
      return '<div class="ficha-dato"><span>' + esc(f.titulo) + '</span><span>' + esc(f.valor) + ' <span class="suave">· viene solo</span></span></div>';
    }
    var marca = f.soloAqui ? ' <span class="marca-solo-aqui">solo aquí</span>' : '';
    var menu = f.soloAqui ? ' <button type="button" class="campo-aqui-menu" data-clave="' + esc(f.clave || '') + '" data-nombre="' + esc(f.titulo) + '" data-ayuda-clave="mas-opciones">⋮</button>' : '';
    return '<div class="ficha-dato ficha-dato-falta' + (f.soloAqui ? ' ficha-dato-aqui' : '') + '" title="Falta: escríbelo aquí"><span>' + esc(f.titulo) + marca + '</span><span>' + controlHtml(f) + menu + '</span></div>';
  }

  /* ---------- escribir lo que falta ---------- */

  async function guardar(a, el, valor) {
    var nombre = el.dataset.nombre;
    var opciones = [];
    try { opciones = JSON.parse(el.dataset.valores || '[]'); } catch (e) { opciones = []; }
    var r = await DatosDelAsunto.guardar(a, nombre, valor, opciones.length ? opciones : undefined);
    if (!r.ok) { el.classList.add('campo-ambar'); U.aviso(r.aviso, 'ambar'); return false; }
    el.classList.remove('campo-ambar');
    if (r.sinCambio) return true;
    U.aviso('Guardado en el asunto.', 'bueno');
    if (window.Notas && r.valor) {
      try { await Notas.anadirAuto(a, el.dataset.clase === 'iban' ? 'Cuenta bancaria cambiada' : nombre + ': ' + r.valor); }   /* fila 1032: sin las cifras */
      catch (e2) { U.accesorio('Guardado, pero no he podido anotarlo en el registro', e2); }
    }
    if (window.DatosDelAsuntoVista) DatosDelAsuntoVista.alGuardarAlgo(a);
    return true;
  }

  function alPintar(caja, a) {
    Array.prototype.forEach.call(caja.querySelectorAll('.adf-control'), function (el) {
      var clase = el.dataset.clase || 'texto';
      if (window.CamposClases) CamposClases.engancharControl(el, clase);
      if (clase === 'fecha' && U.alTerminarFecha) {
        U.alTerminarFecha(el, function (v) { return guardar(a, el, v).catch(function (e) { U.fallo('No he podido guardar «' + el.dataset.nombre + '»', e); return false; }); });
        return;
      }
      el.onkeydown = function (ev) { if (ev.key === 'Enter' && el.tagName === 'INPUT') { ev.preventDefault(); el.blur(); } };
      el.onchange = async function () {
        if (el.dataset.guardando || !String(el.value || '').trim()) return;
        el.dataset.guardando = '1';
        try { await guardar(a, el, el.value); }
        catch (e) { U.fallo('No he podido guardar «' + el.dataset.nombre + '»', e); }
        finally { delete el.dataset.guardando; }
      };
    });
  }

  return { paraRellenar: paraRellenar, filasDePlantillas: filasDePlantillas, esDePlantilla: esDePlantilla, cargar: cargar, filaHtml: filaHtml, alPintar: alPintar, _cache: cache };
})();
window.AsuntoDatosFilas = AsuntoDatosFilas;
