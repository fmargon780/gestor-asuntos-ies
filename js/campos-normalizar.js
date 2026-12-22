/* ============================================================
   campos-normalizar.js — las constantes y cómo se normaliza lo leído de campos.json (fila 536: trozo de js/campos.js, que sigue
   siendo el que explica el conjunto; mismas funciones, solo cambian de
   fichero). Se carga antes de js/campos.js.
   ============================================================ */
var CamposNucleo = CamposNucleo || {};
(function () {

  var I = CamposNucleo;
  var FICHERO = 'campos.json';

  /* Fila 838: los grupos en los que se guarda un campo («De este tipo» no es uno: se calcula) y las materias de partida de «Del trámite». */
  var GRUPOS_GUARDABLES = ['Persona', 'Tutores', 'Asunto', 'Documento', 'Fechas', 'Centro', 'Firmantes', 'Del trámite'];
  var MATERIAS_DE_PARTIDA = ['Actividades extraescolares', 'Certificados', 'Compras y facturas', 'Convivencia', 'Matrícula'];
  var CLAVES_CONOCIDAS = ['propios', 'calculados', 'porTipo', 'datosAlCrear', 'datosAnadidos', 'porTipoDocumento', 'textoPorTipoDocumento', 'materias'];

  /* Las claves que esta versión no conoce se dejan tal cual: al guardar no se pierden (fila 838). */
  function conservarDesconocidas(origen, salida) {
    if (origen && typeof origen === 'object') Object.keys(origen).forEach(function (k) { if (!(k in salida)) salida[k] = origen[k]; });
    return salida;
  }

  function textoLimpio(t) { return typeof t === 'string' ? t.trim() : ''; }

  function normalizarMaterias(lista) {
    var vistas = {}, salida = [];
    (Array.isArray(lista) ? lista : []).forEach(function (m) {
      var n = textoLimpio(m), k = n.toLowerCase();
      if (n && !vistas[k]) { vistas[k] = true; salida.push(n); }
    });
    return salida;
  }

  /* ---------- leer y normalizar ---------- */

  function normalizarPropio(p) {
    var salida = {
      id: String((p && p.id) || ''),
      nombre: String((p && p.nombre) || ''),
      clase: (p && window.CamposClases && CamposClases.esValida(p.clase)) ? p.clase : ((p && p.clase === 'lista') ? 'lista' : 'texto'),   /* fila 244: cinco clases */
      valores: (p && Array.isArray(p.valores)) ? p.valores.map(String).filter(Boolean) : [],
      grupo: (p && GRUPOS_GUARDABLES.indexOf(p.grupo) !== -1) ? p.grupo : 'Asunto'   /* fila 528: el grupo de la lista de campos */
    };
    /* Fila 838: «Qué es» y materia, solo si los hay. */
    if (p && textoLimpio(p.que)) salida.que = textoLimpio(p.que);
    if (p && textoLimpio(p.materia)) salida.materia = textoLimpio(p.materia);
    return conservarDesconocidas(p, salida);
  }

  /* Los campos calculados que crea Francisco (fila 56, 18-sep-2026,
     docs/CAMPOS-CATALOGO-Y-CALCULADOS.md), hermanos de los propios:
     la receta que evalúa `js/campos-calculo.js` (`Calculo.evaluar`).
     Se descartan las que no traigan id, nombre u operación conocida
     (`Calculo.OPERACIONES`), y las repetidas por id (se queda la
     primera: protege el alta del "curso" de fábrica contra una
     carrera de dos sesiones leyendo a la vez, ver `leer()`). */
  function normalizarCalculado(c) {
    var salida = {
      id: String((c && c.id) || ''),
      nombre: String((c && c.nombre) || ''),
      categorias: (c && Array.isArray(c.categorias)) ? c.categorias.filter(Boolean) : [],
      origen: (c && c.origen && typeof c.origen === 'object') ? c.origen : null,
      operacion: String((c && c.operacion) || ''),
      parametros: (c && c.parametros && typeof c.parametros === 'object') ? c.parametros : {}
    };
    /* Fila 529: un campo creado por pasos lleva su lista de pasos y el grupo en el que sale. */
    if (salida.operacion === 'pasos') salida.pasos = (c && Array.isArray(c.pasos)) ? c.pasos.filter(function (x) { return x && typeof x === 'object' && x.op; }) : [];
    if (c && GRUPOS_GUARDABLES.indexOf(c.grupo) !== -1) salida.grupo = c.grupo;
    if (c && textoLimpio(c.que)) salida.que = textoLimpio(c.que);   /* fila 838 */
    if (c && textoLimpio(c.materia)) salida.materia = textoLimpio(c.materia);
    return salida;
  }

  function normalizarListaCalculados(lista) {
    var vistos = {};
    return (Array.isArray(lista) ? lista : [])
      .map(normalizarCalculado)
      .filter(function (c) {
        if (!c.id || !c.nombre || !c.origen || !(window.Calculo && Calculo.OPERACIONES[c.operacion])) return false;
        if (vistos[c.id]) return false;
        vistos[c.id] = true;
        return true;
      });
  }

  function normalizarCampoDeTipo(c) {
    var origen = (c && c.origen) || '';
    var salida = { origen: origen };
    if (origen === 'fichero') salida.columna = String((c && c.columna) || '');
    else salida.id = String((c && c.id) || '');
    /* Fila 255: `hito` (opcional) es el `id` del paso de la guía al que pertenece el campo. */
    var hito = String((c && c.hito) || '');
    if (hito) salida.hito = hito;
    /* Fila 530: `sinPedirAlCrear` (opcional): de la parte general, pero no se pide al crear el asunto. */
    var sinPedir = !!(c && c.sinPedirAlCrear) && !hito;
    if (sinPedir) salida.sinPedirAlCrear = true;
    salida.obligatorio = !!(c && c.obligatorio) && !hito && !sinPedir;   /* un campo de un hito, o sin pedirlo al crear, no se pide al crear */
    salida.enNombre = !!(c && c.enNombre);
    /* Fila 840: `aMano` (añadido a mano en «Datos del asunto») y `dePlantilla` (marcado «Pedir al crear» desde un dato que usan las plantillas). */
    if (c && c.aMano) salida.aMano = true;
    if (c && c.dePlantilla) salida.dePlantilla = true;
    return salida;
  }

  function normalizarCampoDeDocumento(c) {
    var clase = (c && (c.clase === 'lista' || c.clase === 'fecha' || c.clase === 'persona')) ? c.clase : 'texto';
    var salida = {
      id: String((c && c.id) || '') || U.nuevoId('d'),
      nombre: String((c && c.nombre) || '').trim(),
      clase: clase,
      valores: (clase === 'lista' && c && Array.isArray(c.valores))
        ? c.valores.map(function (v) { return String(v).trim(); }).filter(Boolean) : [],
      obligatorio: !!(c && c.obligatorio)
    };
    /* Fila 435: «Persona de las listas» guarda en qué categorías de terceros busca. */
    if (clase === 'persona') {
      if (c && c.soloDeLista) salida.soloDeLista = true;   /* fila 1047: no vale lo escrito a mano */
      var validas = (window.Nombres && Nombres.CATEGORIAS) || null;
      var vistas = {};
      salida.listas = ((c && Array.isArray(c.listas)) ? c.listas : []).filter(function (k) {
        if (typeof k !== 'string' || vistas[k] || (validas && validas.indexOf(k) === -1)) return false;
        vistas[k] = true;
        return true;
      });
    }
    return salida;
  }

  function normalizarListaDeDocumento(lista) {
    return (Array.isArray(lista) ? lista : []).map(normalizarCampoDeDocumento)
      .filter(function (c) { return c.nombre; });
  }

  /* Fila 629 (docs/629-NUEVO-ASUNTO-MAS-SIMPLE.md): los cinco datos de siempre del asunto
     (año académico, descripción corta, fecha límite, quién lo pide, por qué vía) que cada tipo
     pide al crear. `datosAlCrear[tipo]` = lista de esas claves; un tipo sin entrada no pide ninguno. */
  var DATOS_AL_CREAR = ['curso', 'descripcion', 'limite', 'lopide', 'via'];

  function normalizarDatosAlCrear(origen) {
    var salida = {};
    var mapa = (origen && typeof origen === 'object') ? origen : {};
    Object.keys(mapa).forEach(function (tipo) {
      var claves = (Array.isArray(mapa[tipo]) ? mapa[tipo] : []).filter(function (k, i, todas) {
        return DATOS_AL_CREAR.indexOf(k) !== -1 && todas.indexOf(k) === i;
      });
      claves.sort(function (a, b) { return DATOS_AL_CREAR.indexOf(a) - DATOS_AL_CREAR.indexOf(b); });
      if (claves.length) salida[tipo] = claves;
    });
    return salida;
  }

  function normalizar(leido) {
    var c = leido || {};
    var propios = (Array.isArray(c.propios) ? c.propios : [])
      .map(normalizarPropio)
      .filter(function (p) { return p.id && p.nombre; });

    var calculados = normalizarListaCalculados(c.calculados);

    var porTipo = {};
    var origen = (c.porTipo && typeof c.porTipo === 'object') ? c.porTipo : {};
    Object.keys(origen).forEach(function (tipo) {
      var lista = Array.isArray(origen[tipo]) ? origen[tipo] : [];
      porTipo[tipo] = lista.map(normalizarCampoDeTipo).filter(function (x) {
        return x.origen === 'fichero' ? !!x.columna : !!x.id;
      });
    });

    var salida = { propios: propios, calculados: calculados, porTipo: porTipo };

    /* Fila 838: las materias de «Del trámite», solo si el fichero las trae (sin ellas valen las de partida). */
    if (Array.isArray(c.materias)) salida.materias = normalizarMaterias(c.materias);

    /* Solo si hay alguno, para no cambiar la forma del fichero de nadie que no lo use. */
    var datosAlCrear = normalizarDatosAlCrear(c.datosAlCrear);
    if (Object.keys(datosAlCrear).length) salida.datosAlCrear = datosAlCrear;
    /* Fila 840: los de siempre que un tipo tiene añadidos a mano pero no pide al crear (misma forma que `datosAlCrear`). */
    var datosAnadidos = normalizarDatosAlCrear(c.datosAnadidos);
    if (Object.keys(datosAnadidos).length) salida.datosAnadidos = datosAnadidos;

    /* Fila 96: solo si hay alguno, para no cambiar la forma del
       fichero de nadie que no lo use. */
    var origenDoc = (c.porTipoDocumento && typeof c.porTipoDocumento === 'object') ? c.porTipoDocumento : {};
    var porTipoDocumento = {};
    Object.keys(origenDoc).forEach(function (tipoDoc) {
      var lista = normalizarListaDeDocumento(origenDoc[tipoDoc]);
      if (lista.length) porTipoDocumento[tipoDoc] = lista;
    });
    if (Object.keys(porTipoDocumento).length) salida.porTipoDocumento = porTipoDocumento;

    /* Fila 201 (docs/NOMBRE-DE-DOCUMENTO-PROPUESTO.md, apartado 1): el
       «Texto por defecto» de un tipo de documento, con los mismos
       huecos que una plantilla ({nombre}, {curso}, {grupo}, {tipo},
       {campo:...}…). Solo se propone cuando el hito no trae ya el suyo
       propio (ver js/documentos-formulario.js). Solo si hay alguno,
       como `porTipoDocumento`. */
    var origenTextoDoc = (c.textoPorTipoDocumento && typeof c.textoPorTipoDocumento === 'object') ? c.textoPorTipoDocumento : {};
    var textoPorTipoDocumento = {};
    Object.keys(origenTextoDoc).forEach(function (tipoDoc) {
      var t = String(origenTextoDoc[tipoDoc] || '').trim();
      if (t) textoPorTipoDocumento[tipoDoc] = t;
    });
    if (Object.keys(textoPorTipoDocumento).length) salida.textoPorTipoDocumento = textoPorTipoDocumento;
    /* Fila 838: lo que esta versión no conoce se conserva (otra versión de la app puede haber escrito claves nuevas). */
    Object.keys(c).forEach(function (k) { if (CLAVES_CONOCIDAS.indexOf(k) === -1 && !(k in salida)) salida[k] = c[k]; });
    return salida;
  }

  /* La receta de fábrica del calculado "curso" (fila 56, 18-sep-2026,
     docs/CAMPOS-CATALOGO-Y-CALCULADOS.md, 7): antes vivía solo en
     `CALCULADOS`, escrita en el código; ahora es una receta más, que
     Francisco ve y puede cambiar. Misma cuenta que hacía
     `calcularCurso` sobre el grupo compacto: por eso `CALCULADOS` se
     deja tal cual, como respaldo (más abajo). */
  var RECETA_CURSO_DE_FABRICA = {
    id: 'curso', nombre: 'Curso', categorias: ['ALUMNADO'],
    origen: { clase: 'grupo' }, operacion: 'quitarFinal', parametros: { n: 1, soloSiEsLetra: true }
  };

  I.FICHERO = FICHERO;
  I.normalizarListaCalculados = normalizarListaCalculados;
  I.normalizarCampoDeTipo = normalizarCampoDeTipo;
  I.normalizarListaDeDocumento = normalizarListaDeDocumento;
  I.normalizar = normalizar;
  I.GRUPOS_GUARDABLES = GRUPOS_GUARDABLES;
  I.MATERIAS_DE_PARTIDA = MATERIAS_DE_PARTIDA;
  I.normalizarMaterias = normalizarMaterias;
  I.DATOS_AL_CREAR = DATOS_AL_CREAR;
  I.normalizarDatosAlCrear = normalizarDatosAlCrear;
  I.RECETA_CURSO_DE_FABRICA = RECETA_CURSO_DE_FABRICA;
})();
