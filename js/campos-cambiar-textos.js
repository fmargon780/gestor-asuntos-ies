/* ============================================================
   campos-cambiar-textos.js — cambiar el nombre de un campo (o el texto de una de sus opciones) en todo lo que lo
   nombra (fila 859, docs/859-CAMBIAR-Y-UNIR-CAMPOS.md). Las marcas las cambia `CamposCambioMarcas` (puro).

   Qué se cambia, y dónde:
     - plantillas de correo y de Séneca (`asunto`, `texto`, `textoSeneca`, `saludo`, `firma`) y de documento (`texto`);
     - el .docx de cada plantilla de Word, en su XML, también con la marca partida en carreras (`DocxParrafo`, fila 873);
     - el asunto general y el extracto (`plantillas.json`), y el «Texto por defecto» de cada tipo de documento (`campos.json`);
     - los «Solo si» de las guías y de la biblioteca de hitos;
     - los textos condicionales `{si:Campo=Valor}`, que van dentro de los textos de arriba.
   Los documentos ya hechos no se tocan.

   - `usos(plan)`       { plantillas: [{ id, nombre, clase, donde, fichero }], otros: [texto], total }: lo que cambiaría, sin escribir nada
   - `aplicar(plan)`    escribe; { pendientes: [{ fichero, nombres, motivo }] }: los Word que no se han podido escribir (el resto ya está cambiado)
   - `reintentar(pendientes, plan)`  vuelve a escribir esos Word; devuelve los que siguen sin poder
   - `cambiarEnPlantillas(datos, plan)`  PURA: cambia en su sitio los textos de `plantillas.json`; devuelve cuántas marcas cambió
   `plan`: el de `CamposCambioMarcas` (`{ de, a, marca, hermanos, opciones }`).
   Guardar: `plantillas.json` y `campos.json` por su cola (`App.enFila`), las guías por la suya (`GuiasDelCentro`).
   ============================================================ */
var CamposCambiarTextos = (function () {

  var TEXTOS_DE_CORREO = ['asunto', 'texto', 'textoSeneca', 'saludo', 'firma'];
  var RE_WORD = /^word\/(document|footer\d*)\.xml$/i;

  function cambiarCadena(plan, obj, clave) {
    if (!obj || typeof obj[clave] !== 'string') return 0;
    var r = CamposCambioMarcas.cambiarTexto(obj[clave], plan);
    if (r.veces) obj[clave] = r.texto;
    return r.veces;
  }

  /* Cambia en su sitio los textos de `plantillas.json` (correo, documentos, asunto general y extractos). */
  function cambiarEnPlantillas(datos, plan) {
    var n = 0;
    ((datos && datos.lista) || []).forEach(function (p) { TEXTOS_DE_CORREO.forEach(function (k) { n += cambiarCadena(plan, p, k); }); });
    ((datos && datos.documentos) || []).forEach(function (p) { n += cambiarCadena(plan, p, 'texto'); });
    n += cambiarCadena(plan, datos, 'asuntoGeneral');
    n += cambiarCadena(plan, datos, 'extractoGeneral');
    Object.keys((datos && datos.extractosPorTipo) || {}).forEach(function (k) { n += cambiarCadena(plan, datos.extractosPorTipo, k); });
    return n;
  }

  function copia(x) { return JSON.parse(JSON.stringify(x)); }

  function hayEnCorreo(p, plan) {
    return TEXTOS_DE_CORREO.some(function (k) { return typeof p[k] === 'string' && CamposCambioMarcas.hayCambio(p[k], plan); });
  }

  async function guiasConCambio(plan) {
    var salida = [];
    if (!window.GuiasDelCentro) return salida;
    try { await GuiasDelCentro.recargar(); } catch (e) { /* se sigue con lo que hay */ }
    var todas = GuiasDelCentro.todas() || {};
    Object.keys(todas).forEach(function (tipo) {
      if (CamposCambioMarcas.cambiarSoloSi(copia(todas[tipo]), plan)) salida.push(tipo);
    });
    return salida;
  }

  async function modelosConCambio(plan) {
    if (!window.HitosBiblioteca) return [];
    try {
      var d = await HitosBiblioteca.leer();
      return (d.modelos || []).filter(function (m) { return CamposCambioMarcas.cambiarSoloSi(copia(m), plan); });
    } catch (e) { return []; }
  }

  async function usos(plan) {
    var salida = { plantillas: [], otros: [], total: 0 };
    if (!plan || !window.Plantillas || !App.E.gestor) return salida;
    var datos = await Plantillas.cargar(App.E.gestor);
    (datos.lista || []).forEach(function (p) {
      if (hayEnCorreo(p, plan)) salida.plantillas.push({ id: p.id, nombre: p.nombre || p.tipo, clase: 'correo', donde: 'Correo «' + (p.nombre || p.tipo) + '»', fichero: '' });
    });
    if (window.DatosDePlantilla) DatosDePlantilla.olvidar();
    for (var i = 0; i < (datos.documentos || []).length; i++) {
      var d = datos.documentos[i], cambia = typeof d.texto === 'string' && CamposCambioMarcas.hayCambio(d.texto, plan);
      if (!cambia && d.fichero && window.DatosDePlantilla) {
        try { cambia = CamposCambioMarcas.hayCambio(await DatosDePlantilla.textoDeWord(d), plan); } catch (e) { /* un Word que no se lee no cuenta */ }
      }
      if (cambia) salida.plantillas.push({ id: d.id, nombre: d.nombre || d.tipo, clase: 'word', donde: 'Documento «' + (d.nombre || d.tipo) + '»', fichero: d.fichero || '' });
    }
    salida.total = salida.plantillas.length;
    if (CamposCambioMarcas.hayCambio(datos.asuntoGeneral, plan)) salida.otros.push('El asunto general');
    if (CamposCambioMarcas.hayCambio(datos.extractoGeneral, plan)) salida.otros.push('El extracto general de Séneca');
    Object.keys(datos.extractosPorTipo || {}).forEach(function (k) {
      if (CamposCambioMarcas.hayCambio(datos.extractosPorTipo[k], plan)) salida.otros.push('El extracto de «' + k + '»');
    });
    var porDoc = (App.E.campos && App.E.campos.textoPorTipoDocumento) || {};
    Object.keys(porDoc).forEach(function (k) { if (CamposCambioMarcas.hayCambio(porDoc[k], plan)) salida.otros.push('Texto por defecto de «' + k + '»'); });
    (await guiasConCambio(plan)).forEach(function (t) { salida.otros.push('La guía de «' + t + '» («Solo si»)'); });
    (await modelosConCambio(plan)).forEach(function (m) { salida.otros.push('El modelo de la biblioteca «' + (m.titulo || m.id) + '» («Solo si»)'); });
    return salida;
  }

  async function reescribirWord(fichero, plan) {
    var dir = await PlantillasDocumento._interno.carpetaDePlantillas(), r = null, hubo = 0;
    try {   /* un Word que no se puede leer no se toca ni se cuenta como pendiente: no es de esta tarea */
      var h = await dir.getFileHandle(fichero);
      var buffer = await (await h.getFile()).arrayBuffer();
      r = await DocxSustituir.reescribir(buffer, function (nombre) { return RE_WORD.test(nombre); }, function (xml) {
        var x = CamposCambioMarcas.cambiarDocumentoXml(xml, plan);
        hubo += x.veces;
        return x.xml;
      });
    } catch (e) { return 0; }
    if (hubo) await PlantillasDocumento._interno.guardarBlobEnCarpeta(dir, fichero, r.blob);   /* si esto falla, queda pendiente */
    return hubo;
  }

  async function losWord(pendientes, plan) {
    var quedan = [];
    for (var i = 0; i < pendientes.length; i++) {
      try { await reescribirWord(pendientes[i].fichero, plan); }
      catch (e) { quedan.push(Object.assign({}, pendientes[i], { motivo: U.mensajeDeError(e) })); }
    }
    if (window.DatosDePlantilla) DatosDePlantilla.olvidar();
    return quedan;
  }

  async function reintentar(pendientes, plan) { return losWord(pendientes, plan); }

  async function aplicar(plan) {
    var gestor = App.E.gestor;
    /* 1. Los textos de plantillas.json, por su cola; solo se escribe si hay algo que cambiar. */
    await App.enFila('plantillas.json', async function () {
      var fresco = await Plantillas.cargar(gestor);
      if (!cambiarEnPlantillas(copia(fresco), plan)) return;
      await Plantillas.guardar(gestor, function (actual) { cambiarEnPlantillas(actual, plan); return actual; });
    });
    /* 2. El «Texto por defecto» de cada tipo de documento (campos.json), por su cola. */
    await App.enFila('campos.json', async function () {
      var actual = await Campos.leer(gestor), mapa = actual.textoPorTipoDocumento || {};
      var tocados = Object.keys(mapa).filter(function (k) { return CamposCambioMarcas.hayCambio(mapa[k], plan); });
      for (var i = 0; i < tocados.length; i++) {
        await Campos.guardarTextoPorDefectoDeDocumento(gestor, tocados[i], CamposCambioMarcas.cambiarTexto(mapa[tocados[i]], plan).texto);
      }
      if (tocados.length) App.E.campos = await Campos.leer(gestor);
    });
    /* 3. Los «Solo si» de las guías y de la biblioteca. */
    var tipos = await guiasConCambio(plan);
    for (var t = 0; t < tipos.length; t++) {
      await GuiasDelCentro.cambiarPasos(tipos[t], function (pasos) { return CamposCambioMarcas.cambiarSoloSi(pasos, plan) ? true : false; }, { sinLlevar: true });
    }
    if ((await modelosConCambio(plan)).length) {
      await HitosBiblioteca.cambiar(function (d) { (d.modelos || []).forEach(function (m) { CamposCambioMarcas.cambiarSoloSi(m, plan); }); return d; });
    }
    /* 4. Los Word: cada fichero una vez; el que no se puede escribir queda como pendiente, sin dejar nada a medias. */
    var datos = await Plantillas.cargar(gestor), porFichero = {};
    (datos.documentos || []).forEach(function (d) {
      if (!d.fichero || Plantillas.esPdf(d)) return;   /* fila 1042: un PDF no se reescribe */
      (porFichero[d.fichero] = porFichero[d.fichero] || []).push(d.nombre || d.tipo);
    });
    var lista = Object.keys(porFichero).map(function (f) { return { fichero: f, nombres: porFichero[f] }; });
    return { pendientes: await losWord(lista, plan) };
  }

  return { usos: usos, aplicar: aplicar, reintentar: reintentar, cambiarEnPlantillas: cambiarEnPlantillas };
})();
window.CamposCambiarTextos = CamposCambiarTextos;
