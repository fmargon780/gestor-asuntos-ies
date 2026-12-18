/* ============================================================
   acciones-datos-editor.js — las dos preguntas de las acciones con datos del asunto, en el panel «+ Acción» de la guía
   (fila 944, docs/944-RELLENAR-DATOS-Y-COMPROBAR.md):
     · Rellenar datos del asunto → «¿Qué datos?»: uno o varios datos del asunto, que se buscan escribiendo; el que no existe se
       crea ahí mismo (avisando de los parecidos) y uno del centro que el tipo no tenía pasa a ser del tipo.
     · Comprobar → «¿Qué datos se enseñan?»: uno o varios datos de la persona o del asunto, buscados escribiendo; o «Ninguno».
   Lo elegido se guarda en la tarea de la guía como una lista de nombres (`ayuda.datos` / `ayuda.ver`). Nada del centro en el código.
   ============================================================ */
var AccionesDatosEditor = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t == null ? '' : t)); }

  var catalogoComprobar = null;   /* [{ nombre }] — se lee del centro la primera vez que se abre una pregunta «Comprobar» */

  /* Los datos que se pueden pedir en Rellenar: los de lista del tipo y los de lista del centro (el id sirve para ponerlos en el tipo). */
  function datosParaRellenar(a) {
    var tipo = window.App && App.tipoDeAsunto ? App.tipoDeAsunto(a) : '';
    var propios = window.TextoCondicional ? TextoCondicional.camposDeLista(tipo) : [];
    var salida = propios.map(function (c) { return { nombre: c.nombre, enTipo: true }; });
    function hay(n) { return salida.some(function (x) { return norm(x.nombre) === norm(n); }); }
    var delTipo = window.ListaNuevoListas ? ListaNuevoListas.nombresDelTipo(tipo).map(norm) : [];
    if (window.ListaNuevoListas) {
      ListaNuevoListas.listaDeCampos(tipo).forEach(function (c) { if (!hay(c.nombre)) salida.push({ nombre: c.nombre, id: c.valor, enTipo: delTipo.indexOf(norm(c.nombre)) !== -1 }); });
    }
    catalogoLeido().forEach(function (c) {   /* los datos libres (fecha, número, texto) que el centro tiene escritos a mano */
      if (c.propioId && !hay(c.nombre)) salida.push({ nombre: c.nombre, id: c.propioId, enTipo: delTipo.indexOf(norm(c.nombre)) !== -1 });
    });
    return salida;
  }

  /* Los datos que ya existen y se parecen a lo escrito (uno dentro del otro, o una palabra que empieza igual). */
  function parecidos(lista, texto) {
    var n = norm(texto), pal = n.split(/\s+/).filter(function (w) { return w.length >= 4; });
    return lista.filter(function (c) {
      var m = norm(c.nombre);
      return (n.length >= 4 && (m.indexOf(n) !== -1 || n.indexOf(m) !== -1)) ||
        pal.some(function (w) { return m.split(/\s+/).some(function (x) { return x.length >= 4 && (x.indexOf(w.slice(0, 5)) === 0 || w.indexOf(x.slice(0, 5)) === 0); }); });
    });
  }

  /* Los datos que se pueden enseñar en Comprobar: los de la persona, los tutores y los del asunto que conoce la aplicación. */
  async function leerCatalogo() {
    if (catalogoComprobar) return catalogoComprobar;
    var lista = [];
    try { lista = window.CamposListaDatos ? await CamposListaDatos.lista() : []; } catch (e) { lista = []; }
    var vistos = {};
    catalogoComprobar = lista.filter(function (c) { return c && c.nombre && c.marca && !vistos[norm(c.nombre)] && (vistos[norm(c.nombre)] = true); })
      .map(function (c) { return { nombre: c.nombre, marca: c.marca, grupo: c.grupo || '', propioId: c.propioId || '' }; });
    return catalogoComprobar;
  }
  function catalogoLeido() { return catalogoComprobar || []; }
  function olvidar() { catalogoComprobar = null; }

  function opcionesDe(campo, a) {
    return campo === 'datos' ? datosParaRellenar(a).map(function (d) { return d.nombre; }) : catalogoLeido().map(function (d) { return d.nombre; });
  }

  function chipsHTML(lista) {
    return (lista || []).filter(function (n) { return n !== AyudasTarea.NINGUNO; }).map(function (n) {
      return '<span class="ay-chip">' + esc(n) + ' <button type="button" class="enlace ay-chip-quitar" data-ay-quitar-dato="' + esc(n) + '" aria-label="Quitar ' + esc(n) + '" title="Quitar">×</button></span>';
    }).join(' ');
  }

  /* El bloque de una pregunta: `h` es el título ya pintado. */
  function preguntaHTML(gid, h, ay, a, campo) {
    var lista = Array.isArray(ay[campo]) ? ay[campo] : [], ninguno = lista.length === 1 && lista[0] === AyudasTarea.NINGUNO;
    leerCatalogo().then(function () {
      var dl = document.getElementById('ay-datos-' + gid + '-' + campo);
      if (dl && dl.children.length < opcionesDe(campo, a).length) dl.innerHTML = opcionesDe(campo, a).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('');
    });
    return h + '<div class="ay-datos" data-ay-datos-campo="' + esc(campo) + '">' + (chipsHTML(lista) || (ninguno ? '' : '<span class="suave">Ninguno elegido todavía.</span>')) + '</div>' +
      (ninguno ? '' : '<input type="text" class="campo ay-doc" list="ay-datos-' + esc(gid) + '-' + esc(campo) + '" data-ay-dato-nuevo="' + esc(campo) + '" placeholder="' +
        (campo === 'datos' ? 'Escribe para buscar un dato o crear uno nuevo' : 'Escribe para buscar el dato que se enseña') + '" aria-label="' + esc(AyudasTarea.tituloDe(campo)) + '">' +
        '<datalist id="ay-datos-' + esc(gid) + '-' + esc(campo) + '">' + opcionesDe(campo, a).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>') +
      (campo === 'ver' ? '<label class="ay-op"><input type="checkbox" data-ay-ninguno="1"' + (ninguno ? ' checked' : '') + '><span><b>Ninguno</b> <span class="suave">— No enseña ningún dato: solo «Está bien» y «Falta algo».</span></span></label>' : '');
  }

  /* Engancha las preguntas de datos del panel. `guardarCampo(a, gid, campo, valor)` es el del editor. */
  function enganchar(panel, a, t, guardar, guardarCampo, repintar, sinVentanas) {
    repintar = repintar || function () { AsuntoSinHitos.repintar(); };   /* fila 1020: en la pantalla grande de la guía, se repinta esa */
    Array.prototype.forEach.call(panel.querySelectorAll('[data-ay-datos-campo]'), function (caja) {
      var campo = caja.dataset.ayDatosCampo, actual = (t.ayuda && Array.isArray(t.ayuda[campo]) ? t.ayuda[campo] : []).slice();
      function poner(lista, control) { guardar(control, 'guardar la acción', function () { return guardarCampo(a, t.id, campo, lista); }); }
      Array.prototype.forEach.call(panel.querySelectorAll('[data-ay-quitar-dato]'), function (b) {
        if (!caja.contains(b)) return;
        b.onclick = function () { poner(actual.filter(function (x) { return x !== b.dataset.ayQuitarDato; }), b); };
      });
      var nuevo = panel.querySelector('[data-ay-dato-nuevo="' + campo + '"]');
      if (nuevo) nuevo.onchange = async function () {
        var texto = nuevo.value.trim();
        if (!texto) return;
        await leerCatalogo();
        var cat = campo === 'datos' ? datosParaRellenar(a) : catalogoLeido();
        var d = cat.filter(function (x) { return norm(x.nombre) === norm(texto); })[0];
        if (!d && sinVentanas) {   /* fila 1020: la pantalla grande de la guía es una ventana; otra encima la cerraría y se perdería lo escrito */
          U.aviso('Ese dato no está en la lista. Créalo desde un asunto con «Guía» encendida y aquí ya lo encontrarás.', 'ambar');
          repintar();
          return;
        }
        if (!d) {   /* algo que se parece a lo escrito: se ofrece usarlo antes de crear uno nuevo */
          var par = parecidos(cat, texto);
          if (par.length && await U.preguntar('Ya hay un dato parecido', '<p>Has escrito «' + esc(texto) + '». ¿Es alguno de estos?</p><p><b>' + par.slice(0, 4).map(function (c) { return esc(c.nombre); }).join('</b>, <b>') + '</b></p>', 'Usar «' + par[0].nombre + '»', false, 'No, crear uno nuevo')) d = par[0];
        }
        var nombre = d ? d.nombre : '';
        if (!d && campo === 'datos' && window.ListaNuevoListas) {   /* crear ahí mismo, con el aviso de los parecidos del propio cuadro */
          var tipo = App.tipoDeAsunto(a), r = null;
          try { r = await ListaNuevoListas.pedirCampoDeLista(tipo, texto); } catch (err) { U.fallo('No he podido crear el dato', err); }
          if (!r) { repintar(); return; }
          U.aviso(r.usado ? 'Dato «' + r.nombre + '» añadido a este tipo.' : 'Dato «' + r.nombre + '» creado.', 'bueno');
          nombre = r.nombre;
        } else if (!d) {
          U.aviso('Ese dato no está entre los que conoce la aplicación.', 'ambar');
          repintar();
          return;
        } else if (campo === 'datos' && !d.enTipo && d.id && window.ListaNuevoListas) {   /* uno del centro que el tipo no tenía pasa a serlo */
          await ListaNuevoListas.escribirCampo(App.tipoDeAsunto(a), { nuevo: false, id: d.id, nombre: d.nombre });
        }
        if (actual.some(function (x) { return norm(x) === norm(nombre); })) { repintar(); return; }
        poner(actual.filter(function (x) { return x !== AyudasTarea.NINGUNO; }).concat([nombre]), nuevo);
      };
      var ning = panel.querySelector('[data-ay-ninguno]');
      if (ning && campo === 'ver') ning.onchange = function () { poner(ning.checked ? [AyudasTarea.NINGUNO] : [], ning); };
    });
  }

  return { preguntaHTML: preguntaHTML, enganchar: enganchar, leerCatalogo: leerCatalogo, catalogoLeido: catalogoLeido, olvidar: olvidar, datosParaRellenar: datosParaRellenar };
})();
window.AccionesDatosEditor = AccionesDatosEditor;
