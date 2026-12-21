/* ============================================================
   campos-lista.js — la lista única de campos (fila 528, 5-nov-2026,
   docs/528-LISTA-DE-CAMPOS.md; tema 518).

   Hoy los datos que usan las plantillas viven en cuatro sitios: los
   huecos de `Plantillas.HUECOS`, el catálogo de `Campos` (columnas de
   los ficheros, calculados y propios), las tablas de datos
   ({DATO tabla: columna}) y los `{campo:Nombre}` escritos a mano. Aquí
   se reúnen en una sola lista, una línea por dato, con su grupo, de
   dónde sale (origen, tabla y columna) y dónde se usa. No mueve ningún
   dato ni cambia la forma de las marcas de las plantillas.

   `reunir(entrada)` es una función pura (sin disco ni pantalla):

     entrada = {
       huecos:   [{ clave, etiqueta }],          Plantillas.HUECOS
       bd:       [{ clave, etiqueta }],          AlumnadoBDVer.huecos()
       tablas:   [{ nombre, columnas: [..] }],   tablas de datos con sus columnas
       cabeceras:{ ALUMNADO: [..], PERSONAL: [..] },  columnas de los ficheros
       config:   Campos.leer(): propios, calculados, porTipo
       textos:   [{ donde, texto }],             textos de las plantillas
       ficheros: { ALUMNADO: 'RegAlum…csv' }     opcional
     }

   Cada campo: { id, nombre, grupo, origen, tabla, columna, marca,
   clases: ['ALUMNADO'…] ([] = vale para todos), clase, opciones,
   propioId, calculadoId, usos: [..], dondeSePide: [..] }.
   ============================================================ */
var CamposLista = (function () {

  /* Fila 838: los grupos de la ventana de elegir, en este orden. «De este tipo» no es un grupo guardado: se calcula con las plantillas del tipo. */
  var GRUPO_DEL_TIPO = 'De este tipo';
  var GRUPOS_GUARDABLES = ['Persona', 'Tutores', 'Asunto', 'Documento', 'Fechas', 'Centro', 'Firmantes', 'Del trámite'];
  var GRUPOS = [GRUPO_DEL_TIPO].concat(GRUPOS_GUARDABLES);
  var GRUPO_LISTA = 'De la lista del asunto';   /* fila 722: las columnas de la lista pegada para formar el grupo */
  var ORIGENES = ['Centro de datos', 'El asunto', 'Ajustes del centro', 'Tabla de datos', 'Calculado', 'Manual'];
  var CLASES_PERSONA = { ALUMNADO: 'alumnado', PERSONAL: 'personal', EMPRESAS: 'empresas', OTROS: 'otros' };
  var AL = ['ALUMNADO'];

  /* Los huecos de siempre: [grupo, origen, tabla, columna, clases]. Sin entrada: «Asunto» · «El asunto». */
  var MAPA = {
    nombre: ['Persona', 'Centro de datos', 'RegAlum o RelPerCen', 'Alumno/a o Empleado/a'],
    nombreNatural: ['Persona', 'Centro de datos', 'RegAlum o RelPerCen', 'Alumno/a o Empleado/a'],
    grupo: ['Persona', 'Centro de datos', 'RegAlum', 'Unidad', AL],
    referencia: ['Persona', 'Centro de datos', 'RegAlum', 'Nº Id. Escolar', AL],
    dni: ['Persona', 'Centro de datos', 'RegAlum o RelPerCen', 'DNI/Pasaporte', ['ALUMNADO', 'PERSONAL']],
    telefono: ['Persona', 'Centro de datos', 'RegAlum o RelPerCen', 'Teléfono'],
    correo: ['Persona', 'Centro de datos', 'RegAlum o RelPerCen', 'Correo'],
    tutor1: ['Tutores', 'Centro de datos', 'RegAlum', 'Primer tutor', AL],
    tutor1telefono: ['Tutores', 'Centro de datos', 'RegAlum', 'Teléfono Primer tutor', AL],
    tutor1correo: ['Tutores', 'Centro de datos', 'RegAlum', 'Correo Primer tutor', AL],
    tutor2: ['Tutores', 'Centro de datos', 'RegAlum', 'Segundo tutor', AL],
    tutor2telefono: ['Tutores', 'Centro de datos', 'RegAlum', 'Teléfono Segundo tutor', AL],
    tutor2correo: ['Tutores', 'Centro de datos', 'RegAlum', 'Correo Segundo tutor', AL],
    'tipo de documento': ['Asunto', 'El asunto', 'El documento', 'Tipo de documento'],   /* fila 627 */
    'fecha del documento': ['Asunto', 'El asunto', 'El documento', 'Fecha'],
    'numero del documento': ['Asunto', 'El asunto', 'El documento', 'Número del documento'],
    firmante: ['Firmantes', 'Ajustes del centro', 'Cargos del centro', 'Quien firma según el cargo'],
    'cargo firmante': ['Firmantes', 'Ajustes del centro', 'Cargos del centro', 'Cargo'],
    'tratamiento firmante': ['Firmantes', 'Ajustes del centro', 'Cargos del centro', 'Tratamiento'],
    'visto bueno': ['Firmantes', 'Ajustes del centro', 'Cargos del centro', 'Quien da el visto bueno'],
    'cargo visto bueno': ['Firmantes', 'Ajustes del centro', 'Cargos del centro', 'Cargo del visto bueno'],
    'tratamiento visto bueno': ['Firmantes', 'Ajustes del centro', 'Cargos del centro', 'Tratamiento del visto bueno'],
    especialidad: ['Persona', 'Centro de datos', 'RelPerCen', 'Puesto', ['PERSONAL']],
    'especialidad firmante': ['Firmantes', 'Centro de datos', 'RelPerCen', 'Puesto'],
    'especialidad visto bueno': ['Firmantes', 'Centro de datos', 'RelPerCen', 'Puesto'],
    consejeria: ['Centro', 'Ajustes del centro', 'Ajustes del centro', 'Consejería'],
    usuario: ['Firmantes', 'Ajustes del centro', 'Ajustes del centro', 'Quien firma'],
    cargo: ['Firmantes', 'Ajustes del centro', 'Ajustes del centro', 'Cargo de quien firma'],
    firma: ['Firmantes', 'Ajustes del centro', 'Ajustes del centro', 'Firma'],
    centro: ['Centro', 'Ajustes del centro', 'Ajustes del centro', 'Nombre del centro'],
    localidad: ['Centro', 'Ajustes del centro', 'Ajustes del centro', 'Localidad'],
    provincia: ['Centro', 'Ajustes del centro', 'Ajustes del centro', 'Provincia'],
    direccionCentro: ['Centro', 'Ajustes del centro', 'Ajustes del centro', 'Dirección'],
    codigoCentro: ['Centro', 'Ajustes del centro', 'Ajustes del centro', 'Código del centro'],
    'telefono del centro': ['Centro', 'Centro de datos', 'Datos del centro', 'Teléfono'],
    'correo del centro': ['Centro', 'Centro de datos', 'Datos del centro', 'Correo común'],
    'horario de atencion': ['Centro', 'Centro de datos', 'Datos del centro', 'Horario de atención al público'],
    'horario lectivo': ['Centro', 'Centro de datos', 'Datos del centro', 'Horario lectivo'],
    /* Fila 806: la tabla de las personas del asunto de grupo (una página por unidad); sus columnas se escriben al ponerla. */
    '{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Nº escolar | Unidad}': ['Asunto', 'El asunto', 'Personas del grupo', 'Una página por unidad. «Apellidos y nombre», «Nº escolar» y «Unidad» se rellenan solas; las demás columnas salen en blanco']
  };

  /* Fila 629: los cinco datos de siempre del asunto, que cada tipo pide (o no) al crear (`datosAlCrear`). */
  var AL_CREAR = { 'h:curso': 'curso', 'h:descripcion': 'descripcion', 'h:limite': 'limite', 'h:quienlopide': 'lopide', 'h:quienlopidevia': 'via' };

  function norm(t) { return window.U && U.normalizar ? U.normalizar(String(t || '')) : String(t || '').toLowerCase(); }
  function marcaDeClave(clave) { return '{' + clave + '}'; }
  function marcaDeCampo(nombre) { return '{campo:' + nombre + '}'; }

  /* Estas dos no son un campo: son el modelo de cómo se escribe una marca a mano, y ya no se escribe a mano. */
  var MODELOS = ['{DATO tabla: columna}', '{TABLA tabla: columna | columna}'];

  function deHueco(h) {
    var m = MAPA[h.clave] || ['Asunto', 'El asunto', 'Ficha del asunto', h.etiqueta];
    return { id: 'h:' + h.clave, nombre: h.etiqueta, grupo: m[0], origen: m[1], tabla: m[2], columna: m[3],
      marca: marcaDeClave(h.clave), clases: m[4] || [] };
  }

  /* Los {DATO tabla: columna} y {TABLA tabla}: del Centro de datos o de las tablas de datos. */
  function deDato(h) {
    var m = /^\{?(DATO|TABLA)\s+(.+?)(?::\s*(.*))?\}?$/.exec(String(h.clave).replace(/^\{|\}$/g, ''));
    var tabla = m ? m[2] : '', columna = m && m[3] ? m[3] : '';
    var esTabla = m && m[1] === 'TABLA';
    return { id: 'd:' + h.clave, nombre: h.etiqueta, grupo: 'Persona', origen: 'Tabla de datos', tabla: tabla, columna: columna || (esTabla ? '(tabla entera)' : ''),
      marca: marcaDeClave(h.clave), clases: AL };
  }

  function deColumna(categoria, columna, fichero) {
    return { id: 'f:' + categoria + ':' + columna, nombre: columna, grupo: 'Persona', origen: 'Centro de datos',
      tabla: categoria === 'ALUMNADO' ? 'RegAlum' : (categoria === 'PERSONAL' ? 'RelPerCen' : categoria), columna: columna,
      marca: marcaDeCampo(columna), clases: [categoria], fichero: fichero || '' };
  }

  function grupoDeCalculado(c) {
    if (c.grupo && GRUPOS_GUARDABLES.indexOf(c.grupo) !== -1) return c.grupo;   /* fila 529: el que se eligió al crearlo */
    return (c.categorias || []).some(function (x) { return x === 'ALUMNADO' || x === 'PERSONAL'; }) ? 'Persona' : 'Asunto';
  }

  /* Los {campo:Nombre} de las plantillas que no son de ningún campo conocido: entran en la lista tal cual. */
  function camposEscritosAMano(textos, conocidos) {
    var vistos = {}, salida = [];
    (textos || []).forEach(function (t) {
      var re = /\{campo:([^}]+)\}/g, m;
      while ((m = re.exec(String(t.texto || '')))) {
        var n = m[1].trim(), k = norm(n);
        if (conocidos[k] || vistos[k]) continue;
        vistos[k] = true;
        salida.push({ id: 'a:' + k, nombre: n, grupo: 'Asunto', origen: 'Manual', tabla: 'Se escribe a mano', columna: '',
          marca: marcaDeCampo(n), clases: [], clase: 'texto', escritoAMano: true });
      }
    });
    return salida;
  }

  function escaparRe(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  /* Un campo se usa si su marca sale en un texto, si un texto lleva `{si:Nombre=…}` o si un «Solo si» (`soloSi`) de una guía o un hito lo nombra. */
  function usosDe(campo, textos, todos, soloSi) {
    var usos = [];
    var marca = norm(campo.marca), nombre = norm(campo.nombre);
    var reSi = nombre ? new RegExp('\\{si:\\s*' + escaparRe(nombre) + '\\s*=') : null;
    function ya(d) { return usos.indexOf(d) !== -1; }
    (textos || []).forEach(function (t) {
      var n = norm(t.texto);
      if ((n.indexOf(marca) !== -1 || (reSi && reSi.test(n))) && !ya(t.donde)) usos.push(t.donde);
    });
    (soloSi || []).forEach(function (x) { if (nombre && norm(x.campo) === nombre && !ya(x.donde)) usos.push(x.donde); });
    return usos;
  }

  /* [{ tipo, donde: 'crear' | 'general' | 'hito', hito: marca }]: una línea por tipo que usa el campo. */
  function detalleDeDonde(config, campo) {
    var salida = [];
    Object.keys(config.porTipo || {}).forEach(function (tipo) {
      (config.porTipo[tipo] || []).forEach(function (x) {
        var es = (campo.propioId && x.origen === 'propio' && x.id === campo.propioId) || (campo.calculadoId && x.origen === 'calculado' && x.id === campo.calculadoId);
        if (es) salida.push({ tipo: tipo, donde: x.hito ? 'hito' : (x.sinPedirAlCrear ? 'general' : 'crear'), hito: x.hito || '' });
      });
    });
    return salida;
  }

  /* La frase de una línea de `dondeDetalle`; `tituloDeHito`: el título del hito, si se sabe. */
  function textoDonde(d, tituloDeHito) {
    if (d.donde === 'hito') return d.tipo + ': hito «' + (tituloDeHito || 'del tipo') + '»';
    return d.tipo + ': ' + (d.donde === 'general' ? 'en la parte general, sin pedirlo al crear' : 'al crear el asunto');
  }

  function reunir(e) {
    e = e || {};
    var config = e.config || {};
    var lista = [], conocidos = {};
    function anadir(c) { lista.push(c); conocidos[norm(c.nombre)] = true; }

    (e.huecos || []).forEach(function (h) {
      if (MODELOS.indexOf(h.clave) !== -1) return;
      var c = /^\{(DATO|TABLA) /.test(h.clave) && !MAPA[h.clave] ? deDato(h) : deHueco(h);   /* fila 806: la de las personas del grupo lleva su sitio en MAPA */
      if (c.origen === 'Tabla de datos') c.clases = [];
      anadir(c);
    });
    (e.bd || []).forEach(function (h) { anadir(deDato(h)); });
    (e.tablas || []).forEach(function (t) {
      (t.columnas || []).forEach(function (col) {
        var clave = 'DATO ' + t.nombre + ': ' + col;
        if (lista.some(function (c) { return c.id === 'd:' + clave; })) return;
        lista.push({ id: 'd:' + clave, nombre: col + ' (' + t.nombre + ')', grupo: 'Persona', origen: 'Tabla de datos', tabla: t.nombre, columna: col,
          marca: marcaDeClave(clave), clases: [] });
      });
    });
    Object.keys(e.cabeceras || {}).forEach(function (cat) {
      (e.cabeceras[cat] || []).forEach(function (col) {
        if (!col) return;
        var c = deColumna(cat, col, (e.ficheros || {})[cat]);
        /* Una columna que ya sale con otro nombre (Unidad = Grupo, Nº Id. Escolar = Nº escolar…) no se repite. */
        var repetida = lista.some(function (x) { return x.origen === 'Centro de datos' && norm(x.columna) === norm(col) && x.tabla.indexOf(c.tabla) === 0; });
        if (!repetida) lista.push(c);
        conocidos[norm(col)] = true;
      });
    });
    ((config.calculados) || []).forEach(function (c) {
      anadir({ id: 'c:' + c.id, nombre: c.nombre, grupo: grupoDeCalculado(c), origen: 'Calculado', tabla: 'Se calcula', columna: 'de ' + ((c.origen && (c.origen.columna || c.origen.clase)) || '?'),
        marca: marcaDeCampo(c.nombre), clases: c.categorias || [], calculadoId: c.id, que: c.que || '', materia: c.materia || '' });
    });
    ((config.propios) || []).forEach(function (p) {
      anadir({ id: 'p:' + p.id, nombre: p.nombre, grupo: GRUPOS_GUARDABLES.indexOf(p.grupo) !== -1 ? p.grupo : 'Asunto', origen: 'Manual', tabla: 'Se escribe a mano', columna: '',
        marca: marcaDeCampo(p.nombre), clases: [], clase: p.clase || 'texto', opciones: p.valores || [], propioId: p.id, que: p.que || '', materia: p.materia || '' });
    });
    camposEscritosAMano(e.textos, conocidos).forEach(function (c) { lista.push(c); });

    lista.forEach(function (c) {
      /* Fila 838: «Qué es» y materia. Los del código salen de su tabla (la rellena la fila 841); sin ella, vacíos. */
      var delCodigo = !c.propioId && !c.calculadoId && window.CamposDelCodigo ? CamposDelCodigo.de(c.id) : null;
      if (delCodigo) { c.que = delCodigo.que || ''; c.materia = delCodigo.materia || ''; if (delCodigo.grupo) c.grupo = delCodigo.grupo; }
      c.que = c.que || ''; c.materia = c.materia || '';
      c.usos = usosDe(c, e.textos, lista, e.soloSi);
      c.dondeSePide = c.propioId && window.Campos ? Campos.tiposQueUsanPropio(config, c.propioId) : [];
      if (c.calculadoId && window.Campos) c.dondeSePide = Campos.tiposQueUsanCalculado(config, c.calculadoId);
      /* Fila 530: lo que hace cada tipo con el campo (al crear, en la parte general sin pedirlo al crear, o un hito). */
      c.dondeDetalle = detalleDeDonde(config, c);
      if (AL_CREAR[c.id]) {
        c.pideAlCrear = AL_CREAR[c.id];
        c.dondeSePide = Object.keys(config.datosAlCrear || {}).filter(function (t) { return config.datosAlCrear[t].indexOf(c.pideAlCrear) !== -1; });
        c.dondeDetalle = c.dondeSePide.map(function (t) { return { tipo: t, donde: 'crear', hito: '' }; });
      }
      c.enTipos = c.dondeSePide.length;
      c.dondeSePide.forEach(function (t) { c.usos.push('Tipo de asunto «' + t + '»'); });
      if (c.propioId && window.ListadoPagoProtege && ListadoPagoProtege.usaListado(c.propioId)) c.usos.push(ListadoPagoProtege.USO);   /* fila 1033: lo usa el listado para el pago */
    });
    /* Los calculados que dependen de otro campo cuentan como uso de ese campo. */
    ((config.calculados) || []).forEach(function (c) {
      var base = c.origen && c.origen.columna ? norm(c.origen.columna) : '';
      if (!base) return;
      lista.forEach(function (x) { if (norm(x.nombre) === base && x.calculadoId !== c.id) x.usos.push('Campo calculado «' + c.nombre + '»'); });
    });
    return lista;
  }

  /* Se puede quitar solo un campo manual o calculado que nadie usa. */
  function sePuedeQuitar(c) {
    return !!(c.propioId || c.calculadoId) && !c.usos.length;
  }

  function dondeSePide(c) {
    if (c.pideAlCrear) return !c.enTipos ? 'Sale solo' : (c.enTipos === 1 ? 'Al crear, en 1 tipo' : 'Al crear, en ' + c.enTipos + ' tipos');
    if (c.origen !== 'Manual') return 'Sale solo';
    if (!c.enTipos) return 'Al usarlo';
    return c.enTipos === 1 ? 'En 1 tipo' : 'En ' + c.enTipos + ' tipos';
  }

  function camino(c) {
    if (c.origen === 'Centro de datos') return 'Centro de datos → ' + c.tabla + (c.columna ? ' → columna ' + c.columna : '');
    if (c.origen === 'Tabla de datos') return 'Tabla de datos → ' + c.tabla + (c.columna ? ' → columna ' + c.columna : '');
    if (c.origen === 'El asunto') return 'La ficha del asunto → ' + c.columna;
    if (c.origen === 'Ajustes del centro') return 'Ajustes → El centro → ' + c.columna;
    if (c.origen === 'Calculado') return 'Se calcula ' + c.columna;
    return 'Se escribe a mano';
  }

  function rutaCorta(c) {
    if (c.origen === 'Centro de datos' || c.origen === 'Tabla de datos') return c.tabla + (c.columna ? ' › ' + c.columna : '');
    if (c.origen === 'Calculado') return c.tabla + ' ' + c.columna;
    if (c.origen === 'Manual') return c.tabla;
    return '';
  }

  function sirveParaClase(c, categoria) { return !c.clases.length || !categoria || c.clases.indexOf(categoria) !== -1; }

  /* Fila 722: un campo por cada columna guardada de la lista de un asunto de grupo (`{campo:Columna}`). */
  function deLista(columnas) {
    return (columnas || []).map(function (c) {
      return { id: 'l:' + c, nombre: c, grupo: GRUPO_LISTA, origen: 'El asunto', tabla: 'Lista pegada del grupo', columna: c,
        marca: marcaDeCampo(c), clases: [], usos: [], dondeSePide: [], dondeDetalle: [], enTipos: 0 };
    });
  }

  function buscar(lista, texto, grupo, origenOTabla) {
    var q = norm(texto);
    return lista.filter(function (c) {
      if (grupo && c.grupo !== grupo) return false;
      if (origenOTabla && c.origen !== origenOTabla && c.tabla !== origenOTabla) return false;
      return !q || norm(c.nombre + ' ' + (c.que || '') + ' ' + (c.materia || '') + ' ' + c.tabla + ' ' + c.columna + ' ' + c.origen).indexOf(q) !== -1;   /* fila 838: también «Qué es» y la materia */
    });
  }

  return {
    GRUPOS: GRUPOS, GRUPOS_GUARDABLES: GRUPOS_GUARDABLES, GRUPO_DEL_TIPO: GRUPO_DEL_TIPO, GRUPO_LISTA: GRUPO_LISTA, deLista: deLista, ORIGENES: ORIGENES, CLASES_PERSONA: CLASES_PERSONA,
    reunir: reunir, textoDonde: textoDonde, sePuedeQuitar: sePuedeQuitar, dondeSePide: dondeSePide, camino: camino, rutaCorta: rutaCorta,
    sirveParaClase: sirveParaClase, buscar: buscar, marcaDeCampo: marcaDeCampo
  };
})();
window.CamposLista = CamposLista;
