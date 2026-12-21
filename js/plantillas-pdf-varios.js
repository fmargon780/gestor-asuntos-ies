/* ============================================================
   plantillas-pdf-varios.js — «Traer varios PDF…» (fila 1042,
   docs/1042-FORMULARIOS-DEL-CENTRO-EN-PDF.md).

   Junto a «+ Nueva plantilla» de Herramientas › Plantillas › Documentos.
   Se eligen varios PDF a la vez y sale una tabla con una línea por
   fichero: fichero, tipo de asunto (se busca escribiendo), nombre
   (propuesto con el del fichero) y tipo de documento (se busca
   escribiendo). «Guardar» da de alta las líneas completas; las
   incompletas se quedan en la tabla diciendo qué falta. Una línea se
   puede quitar. Los ficheros van a `_GESTOR/PLANTILLAS` con un nombre
   libre (nunca se pisa uno) y las plantillas se apuntan de una vez.
   ============================================================ */
var PlantillasPdfVarios = (function () {

  var filas = [];       /* [{ id, file, nombre, tipo, tipoDoc, error, falta }] */
  var contador = 0;
  var alTerminarActual = null;

  function $(id) { return document.getElementById(id); }
  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function n(t) { return U.normalizar(String(t || '')); }

  /* Elige varios PDF del ordenador. Devuelve la lista de File (vacía si se cierra el cuadro sin elegir). */
  function elegirVarios() {
    return new Promise(function (resolver) {
      var entrada = document.createElement('input');
      entrada.type = 'file';
      entrada.accept = '.pdf';
      entrada.multiple = true;
      entrada.style.display = 'none';
      var hecho = false;
      function fin(v) { if (hecho) return; hecho = true; if (entrada.parentNode) entrada.parentNode.removeChild(entrada); resolver(v); }
      entrada.addEventListener('change', function () { fin(Array.prototype.slice.call(entrada.files || [])); });
      entrada.addEventListener('cancel', function () { fin([]); });
      document.body.appendChild(entrada);
      entrada.click();
    });
  }

  /* El texto con el que se busca un tipo de asunto: «TIPO» o, si el nombre está en dos categorías, «TIPO · CATEGORÍA». */
  function etiquetasDeTipos() {
    var tipos = App.E.tipos || [], cuenta = {};
    tipos.forEach(function (t) { cuenta[n(t.tipo)] = (cuenta[n(t.tipo)] || 0) + 1; });
    return tipos.map(function (t) { return { tipo: t, texto: cuenta[n(t.tipo)] > 1 ? t.tipo + ' · ' + t.categoria : t.tipo }; });
  }

  function tipoDeTexto(texto) {
    var buscado = n(texto).trim();
    if (!buscado) return null;
    var hay = etiquetasDeTipos().filter(function (e) { return n(e.texto) === buscado; })[0];
    return hay ? hay.tipo : null;
  }

  function tipoDocValido(texto) {
    var t = String(texto || '').trim();
    return !!t;
  }

  function cuerpoHtml() {
    var tiposLista = etiquetasDeTipos().map(function (e) { return '<option value="' + esc(e.texto) + '">'; }).join('');
    var docsLista = (App.E.tiposDocumento || []).map(function (d) { return '<option value="' + esc(d) + '">'; }).join('');
    return '<p class="explica">Cada PDF se guarda tal cual, sin rellenar nada. Escribe para buscar el tipo de asunto y el tipo de documento.</p>' +
      '<datalist id="pv-tipos">' + tiposLista + '</datalist><datalist id="pv-docs">' + docsLista + '</datalist>' +
      '<div id="pv-tabla"></div>' +
      '<p><button type="button" class="boton boton-principal" id="pv-guardar">Guardar</button></p>' +
      '<div id="pv-resultado"></div>';
  }

  function pintarTabla() {
    var caja = $('pv-tabla');
    if (!caja) return;
    if (!filas.length) { caja.innerHTML = '<p class="explica">No queda ningún PDF por guardar.</p>'; return; }
    caja.innerHTML = '<table class="pt-tabla pv-tabla"><thead><tr><th>Fichero</th><th>Tipo de asunto</th><th>Nombre</th><th>Tipo de documento</th><th></th></tr></thead><tbody>' +
      filas.map(function (f) {
        return '<tr data-id="' + esc(f.id) + '"' + (f.error ? ' class="pv-mal"' : '') + '>' +
          '<td class="pv-fichero">' + esc(f.file.name) + (f.error ? '<div class="pt-ambar">' + esc(f.error) + '</div>' : '') +
            (f.falta ? '<div class="pt-ambar pv-falta">' + esc(f.falta) + '</div>' : '') + '</td>' +
          '<td data-rotulo="Tipo de asunto"><input class="campo pv-tipo" aria-label="Tipo de asunto" list="pv-tipos" value="' + esc(f.tipoTexto) + '" placeholder="Escribe para buscar"></td>' +
          '<td data-rotulo="Nombre"><input class="campo pv-nombre" aria-label="Nombre" value="' + esc(f.nombre) + '"></td>' +
          '<td data-rotulo="Tipo de documento"><input class="campo pv-doc" aria-label="Tipo de documento" list="pv-docs" value="' + esc(f.tipoDoc) + '" placeholder="Escribe para buscar"></td>' +
          '<td><button type="button" class="boton pv-quitar">Quitar</button></td></tr>';
      }).join('') + '</tbody></table>';
    Array.prototype.forEach.call(caja.querySelectorAll('tbody tr'), function (tr) {
      var f = filas.filter(function (x) { return x.id === tr.dataset.id; })[0];
      tr.querySelector('.pv-tipo').oninput = function () { f.tipoTexto = this.value; };
      tr.querySelector('.pv-nombre').oninput = function () { f.nombre = this.value; };
      tr.querySelector('.pv-doc').oninput = function () { f.tipoDoc = this.value; };
      tr.querySelector('.pv-quitar').onclick = function () { filas = filas.filter(function (x) { return x !== f; }); pintarTabla(); };
    });
  }

  /* Lo que le falta a una línea, o ''. */
  function faltaDe(f) {
    if (f.error) return f.error;
    var piezas = [];
    if (!tipoDeTexto(f.tipoTexto)) piezas.push('el tipo de asunto');
    if (!String(f.nombre || '').trim()) piezas.push('el nombre');
    if (!tipoDocValido(f.tipoDoc)) piezas.push('el tipo de documento');
    return piezas.length ? 'Falta ' + piezas.join(', ') + '.' : '';
  }

  async function guardar() {
    var boton = $('pv-guardar');
    var completas = [];
    filas.forEach(function (f) { var m = faltaDe(f); f.falta = f.error ? '' : m; if (!m) completas.push(f); });
    if (!completas.length) { pintarTabla(); U.aviso('Ninguna línea está completa: mira lo que falta en cada una.', 'ambar'); return; }
    if (boton) boton.disabled = true;
    var guardadas = [], fallos = [];
    try {
      var dir = await PlantillasDocumento._interno.carpetaDePlantillas();
      for (var i = 0; i < completas.length; i++) {
        var f = completas[i];
        try {
          var nombreFichero = await PlantillasFichero.ficheroLibre(dir, PlantillasFichero.baseDe(f.file.name), '.pdf');
          await PlantillasDocumento._interno.guardarBlobEnCarpeta(dir, nombreFichero, f.file);
          guardadas.push({ fila: f, fichero: nombreFichero });
        } catch (e) { f.falta = 'No he podido guardarlo: ' + U.mensajeDeError(e); fallos.push(f); }
      }
      if (guardadas.length) {
        await Plantillas.guardar(App.E.gestor, function (actual) {
          guardadas.forEach(function (g) {
            var t = tipoDeTexto(g.fila.tipoTexto);
            actual.documentos.push({ id: Plantillas.idNuevoDocumento(), tipo: t.tipo, categoria: t.categoria, nombre: String(g.fila.nombre).trim(),
              fichero: g.fichero, tipoDocumento: String(g.fila.tipoDoc).trim(), texto: '', firmante: '', vistoBueno: '', conLogoCentro: true });
          });
          return actual;
        });
        var hechas = guardadas.map(function (g) { return g.fila; });
        filas = filas.filter(function (f) { return hechas.indexOf(f) === -1; });
        U.aviso(guardadas.length === 1 ? 'Plantilla en PDF creada.' : 'Plantillas en PDF creadas: ' + guardadas.length + '.', 'bueno');
        if (alTerminarActual) alTerminarActual();
      }
    } catch (e) {
      U.aviso('No he podido guardar las plantillas: ' + U.mensajeDeError(e), 'malo');
    } finally {
      if (boton) boton.disabled = false;
    }
    pintarTabla();
  }

  /* Elige los PDF y abre la tabla. `tipoInicial`: el tipo que ya esté filtrado en la pantalla (sale puesto en cada línea). */
  async function abrir(tipoInicial, alTerminar) {
    var ficheros = await elegirVarios();
    if (!ficheros.length) return;
    alTerminarActual = alTerminar || null;
    var puesto = '';
    if (tipoInicial) {
      var e = etiquetasDeTipos().filter(function (x) { return n(x.tipo.tipo) === n(tipoInicial); })[0];
      puesto = e ? e.texto : '';
    }
    filas = [];
    for (var i = 0; i < ficheros.length; i++) {
      var c = await PlantillasFichero.comprobarPdf(ficheros[i]);
      filas.push({ id: 'pv' + (++contador), file: ficheros[i], nombre: PlantillasFichero.baseDe(ficheros[i].name), tipoTexto: puesto, tipoDoc: '',
        error: c.ok ? '' : 'No sirve: ' + c.motivo + '.', falta: '' });
    }
    var promesa = U.preguntar('Traer varios PDF', cuerpoHtml(), 'Cerrar', true);
    var cuadro = document.querySelector('#capa .cuadro');
    if (cuadro) cuadro.classList.add('cuadro-ancho');   /* cinco columnas: en el cuadro normal no caben */
    pintarTabla();
    $('pv-guardar').onclick = guardar;
    await promesa;
    if (cuadro) cuadro.classList.remove('cuadro-ancho');
    filas = []; alTerminarActual = null;
  }

  return { abrir: abrir, _interno: { faltaDe: faltaDe, tipoDeTexto: tipoDeTexto } };
})();
window.PlantillasPdfVarios = PlantillasPdfVarios;
