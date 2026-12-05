/* ============================================================
   datos-del-tipo-leer.js — lo que se lee de disco para «Datos del asunto» de un tipo y de sus asuntos (fila 840,
   docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md). El cálculo está en js/datos-del-tipo.js (puro); aquí solo se juntan los textos.

     plantillas(tipo)       [{ nombre, texto }]: una por cada plantilla de Word, de correo y de Séneca del tipo (solo las que dicen su tipo y
                            están en uso), con el texto del Word leído de su fichero; un Word que no se lee no cuenta
     soloSi(tipo)           [{ campo, donde }]: los datos que nombra algún «Solo si» de la guía del tipo
     leerDelTipo(tipo)      { lista, usados }: la lista única de campos y los que usan las plantillas y la guía de este tipo
     datosDelAsunto(a)      los datos de las plantillas y de la guía del tipo de este asunto, con su valor o «falta» (para «Datos» del asunto)
   ============================================================ */
var DatosDelTipoLeer = (function () {

  function objetoDeTipo(tipo) {
    return ((window.App && App.E && App.E.tipos) || []).filter(function (t) { return t.tipo === tipo; })[0] || null;
  }

  function categoriasDe(tipo) {
    var t = objetoDeTipo(tipo);
    return window.Nombres ? Nombres.categoriasDe(t || { categoria: 'OTROS' }) : ['OTROS'];
  }

  function nombreDe(p) { return String(p.nombre || p.tipo || 'Sin nombre').trim(); }

  async function plantillas(tipo) {
    var salida = [];
    if (!tipo || !window.Plantillas || !window.App || !App.E || !App.E.gestor) return salida;
    try {
      var datos = await Plantillas.cargar(App.E.gestor);
      var cats = categoriasDe(tipo);
      var vistas = {};
      cats.forEach(function (cat) {
        Plantillas.deTipo(datos, cat, tipo).filter(function (p) { return !!p.tipo; }).forEach(function (p) {
          var k = 'c|' + (p.id || nombreDe(p));
          if (vistas[k]) return;
          vistas[k] = true;
          salida.push({ nombre: nombreDe(p), texto: (p.asunto || '') + '\n' + (p.texto || '') + '\n' + (p.textoSeneca || '') });
        });
      });
      for (var c = 0; c < cats.length; c++) {
        var docs = Plantillas.documentosDeTipo(datos, cats[c], tipo);
        for (var i = 0; i < docs.length; i++) {
          var k = 'd|' + (docs[i].id || nombreDe(docs[i]));
          if (vistas[k]) continue;
          vistas[k] = true;
          var texto = docs[i].texto || '';
          if (docs[i].fichero && window.DatosDePlantilla) {
            try { texto += '\n' + await DatosDePlantilla.textoDeWord(docs[i]); } catch (e) { /* un Word que no se lee no cuenta */ }
          }
          salida.push({ nombre: nombreDe(docs[i]), texto: texto });
        }
      }
    } catch (e) { /* sin plantillas, sin datos de plantilla */ }
    return salida;
  }

  function soloSi(tipo) {
    try {
      var guia = window.GuiasDelCentro ? (GuiasDelCentro.todas() || {})[tipo] : null;
      return guia && window.CamposListaDatos ? CamposListaDatos.camposDeSoloSi(guia, 'La guía', []) : [];
    } catch (e) { return []; }
  }

  async function leerDelTipo(tipo) {
    var entrada = await CamposListaDatos.entrada();
    var lista = CamposLista.reunir(entrada);
    var usados = DatosDelTipo.usos(lista, await plantillas(tipo), soloSi(tipo));
    return { lista: lista, usados: usados, entrada: entrada };
  }

  /* Los datos de las plantillas y de la guía del tipo del asunto, con los valores de este asunto: [{ nombre, valor, falta, info }]. */
  async function datosDelAsunto(a) {
    var tipo = window.DatosDelAsunto ? DatosDelAsunto.tipoDe(a) : '';
    if (!tipo || !window.DatosDePlantilla) return [];
    var textos = (await plantillas(tipo)).map(function (p) { return p.texto; });
    var valores = await Plantillas.valoresDeAsunto(a, { conLoQueFalta: false });
    var datos = DatosDePlantilla.datosDeTextos(textos, valores, a);
    soloSi(tipo).forEach(function (x) {
      var n = DatosDelAsunto.norm(x.campo);
      if (!n || datos.some(function (d) { return DatosDelAsunto.norm(d.nombre) === n; })) return;
      var clave = Object.keys((valores && valores.campos) || {}).filter(function (k) { return DatosDelAsunto.norm(k) === n; })[0];
      var valor = clave === undefined ? '' : String(valores.campos[clave] || '');
      if (/^(clase del tercero|ensenanza del alumno)$/.test(n)) return;   /* salen solos de la clase del tercero y de la unidad */
      datos.push({ nombre: x.campo, valor: valor, falta: !valor.trim(), info: DatosDelAsunto.infoDe(x.campo, a, valores) });
    });
    return datos;
  }

  return { plantillas: plantillas, soloSi: soloSi, leerDelTipo: leerDelTipo, datosDelAsunto: datosDelAsunto, objetoDeTipo: objetoDeTipo };
})();
window.DatosDelTipoLeer = DatosDelTipoLeer;
