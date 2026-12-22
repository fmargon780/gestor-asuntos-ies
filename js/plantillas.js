/* ============================================================
   plantillas.js — plantillas de correo, de mensaje de Séneca y de
   documento de Word (16-sep-2026, docs/PLANTILLAS-DE-CORREO.md y
   docs/PLANTILLAS-DE-DOCUMENTO.md).

   Una plantilla de correo es solo el cuerpo del medio: el saludo y la
   firma los sigue poniendo js/correo.js, solos. La misma plantilla
   sirve para el correo y para el mensaje de Séneca. Se crean en
   Ajustes, pegadas al tipo de asunto, y se guardan en
   _GESTOR/plantillas.json, compartido con el compañero.

   Desde la fila 17 de docs/COLA.md, el mismo fichero y el mismo motor
   de huecos sirven también para las plantillas de documento de Word
   (`js/docx.js` y `js/plantillas-documento.js`, que cuelgan de la
   clave `documentos`): es el gemelo en papel de las de correo, con la
   misma sintaxis de una sola llave.

   Este fichero solo trae el módulo `Plantillas`: leer y guardar
   `plantillas.json`, montar los valores de un asunto y rellenar los
   huecos de un texto. Lo usan js/correo.js, js/docx.js y
   js/plantillas-documento.js. El bloque "Plantillas de correo" de
   Ajustes vive en js/plantillas-ajustes.js, y el bloque "Plantillas
   de documento" en js/plantillas-documento.js: los dos aparte, para
   no hacer crecer más este fichero. Desde la fila 133
   (docs/PARTIR-FICHEROS-GRANDES.md), los valores de un asunto
   (`valoresDeAsunto`) viven en js/plantillas-valores.js.
   ============================================================ */
var Plantillas = (function () {

  var ARCHIVO = 'plantillas.json';
  var POR_DEFECTO_FIRMA = 'Un saludo.\n{usuario}\n{centro}';
  var POR_DEFECTO_CENTRO = 'IES Fuente Lucena';
  /* Fila 411 (docs/CORREO-DESDE-LA-CUENTA-COMUN.md): el nombre que ve quien recibe un correo del Gestor, y la
     cuenta común de Administración desde la que el Gestor recoge y envía. Se cambian en Ajustes → El centro. */
  var POR_DEFECTO_REMITENTE = 'Administración · IES Fuente Lucena';
  var POR_DEFECTO_CUENTA_ADMIN = '29700692.administracion@g.educaand.es';
  /* 20-sep-2026, fila 79, apartado 4.7: la dirección base del sistema
     de normativa del centro, para montar el enlace de una referencia.
     Vacía, las citas se ven sin enlace y no se rompe nada. */
  var POR_DEFECTO_NORMATIVA = 'https://normativa.fmargon.com';   /* fila 232: la red del IES bloquea vercel.app */

  /* Fila 232 (docs/ENLACE-A-NORMATIVA-CORRECTO.md): quien ya tenga guardada la
     dirección vieja de `vercel.app` la ve sustituida por la buena. PURA. */
  function direccionDeNormativa(valor) {
    var v = String(valor || '').trim();
    return /^https?:\/\/normativa-escolarizacion\.vercel\.app(?:[\/?#]|$)/i.test(v) ? POR_DEFECTO_NORMATIVA : v;
  }
  /* Fila 149 (docs/MEMBRETE-LETRA-DEL-MANUAL.md): la Consejería del
     membrete, si Ajustes la deja vacía (nombre vigente desde julio de 2026). */
  var POR_DEFECTO_CONSEJERIA = 'Consejería de Educación';

  /* Los huecos que se conocen, con el nombre en cristiano que se
     enseña en Ajustes y en el aviso de "Faltan datos". `{campo:LO QUE
     SEA}` es aparte: vale para cualquier campo propio del tipo.

     Desde la fila 17, sirve también para las plantillas de documento:
     `Plantillas.valoresDeAsunto` monta el valor de cada uno. */
  var HUECOS = [
    { clave: 'nombre', etiqueta: 'Nombre del tercero' },
    { clave: 'nombreNatural', etiqueta: 'Nombre del tercero, en orden normal' },
    { clave: 'grupo', etiqueta: 'Grupo' },
    { clave: 'curso', etiqueta: 'Año académico' },
    { clave: 'tipo', etiqueta: 'Tipo de asunto' },
    { clave: 'referencia', etiqueta: 'Nº escolar, documento o NIF del tercero' },
    { clave: 'dni', etiqueta: 'DNI del alumnado o del personal' },
    { clave: 'telefono', etiqueta: 'Teléfono del tercero' },
    { clave: 'correo', etiqueta: 'Correo del tercero' },
    { clave: 'tutor1', etiqueta: 'Nombre del primer tutor' },
    { clave: 'tutor1telefono', etiqueta: 'Teléfono del primer tutor' },
    { clave: 'tutor1correo', etiqueta: 'Correo del primer tutor' },
    { clave: 'tutor2', etiqueta: 'Nombre del segundo tutor' },
    { clave: 'tutor2telefono', etiqueta: 'Teléfono del segundo tutor' },
    { clave: 'tutor2correo', etiqueta: 'Correo del segundo tutor' },
    { clave: 'descripcion', etiqueta: 'Descripción del asunto' },
    { clave: 'estado', etiqueta: 'Estado de tramitación' },
    { clave: 'registro', etiqueta: 'Nº de registro de Séneca del asunto' },
    { clave: 'fecha de registro', etiqueta: 'Fecha de registro de ese mismo documento' },   /* fila 573 */
    /* Fila 627 (docs/627-ASUNTO-Y-EXTRACTO.md): el número del asunto y los datos del documento, para el asunto y el extracto
       que compone la app (js/asunto-extracto.js). Los del documento solo tienen valor al copiar el extracto de un documento. */
    { clave: 'numero del asunto', etiqueta: 'Número del asunto' },
    { clave: 'tipo de documento', etiqueta: 'Tipo de documento' },
    { clave: 'fecha del documento', etiqueta: 'Fecha del documento' },
    { clave: 'numero del documento', etiqueta: 'Número del documento' },
    { clave: 'hoy', etiqueta: 'Fecha de hoy' },
    { clave: 'hoyLargo', etiqueta: 'Fecha de hoy, en letra' },
    { clave: 'lugarYFecha', etiqueta: 'Lugar y fecha, en letra' },
    /* Fila 723 (js/aula-convivencia-texto.js): del tipo «EXPULSIÓN AULA CONVIVENCIA»; salen de sus datos «Primer día» y «Días lectivos». */
    { clave: 'primer día', etiqueta: 'Primer día' },
    { clave: 'duración', etiqueta: 'Días lectivos' },
    { clave: 'comenzarán', etiqueta: 'El verbo «comenzará» o «comenzarán», según los días lectivos' },
    { clave: 'limite', etiqueta: 'Fecha límite' },
    { clave: 'usuario', etiqueta: 'Quien firma' },
    { clave: 'centro', etiqueta: 'Nombre del centro' },
    { clave: 'localidad', etiqueta: 'Localidad del centro' },
    { clave: 'provincia', etiqueta: 'Provincia del centro' },
    { clave: 'direccionCentro', etiqueta: 'Dirección del centro' },
    { clave: 'codigoCentro', etiqueta: 'Código del centro' },
    /* Fila 375 (docs/TELEFONO-Y-CORREO-DEL-CENTRO.md): los del centro, del Centro de datos. No son `telefono` ni `correo`, que son de la persona del asunto. */
    { clave: 'telefono del centro', etiqueta: 'Teléfono del centro (del Centro de datos)' },
    { clave: 'correo del centro', etiqueta: 'Correo común del centro (del Centro de datos)' },
    /* Fila 805: los horarios del centro, del Centro de datos. */
    { clave: 'horario de atencion', etiqueta: 'Horario de atención' },
    { clave: 'horario lectivo', etiqueta: 'Horario lectivo' },
    { clave: 'cargo', etiqueta: 'Cargo de quien firma' },
    { clave: 'firma', etiqueta: 'Firma completa, ya rellena' },
    /* Administraciones (fila 167): el departamento elegido en el asunto. */
    { clave: 'departamento', etiqueta: 'Departamento del organismo' },
    { clave: 'departamentocorreo', etiqueta: 'Correo del departamento' },
    { clave: 'organismooficial', etiqueta: 'Nombre oficial del organismo o del centro' },
    { clave: 'organismodireccion', etiqueta: 'Dirección del organismo' },   /* fila 864 */
    { clave: 'organismocorreo', etiqueta: 'Correo del organismo' },
    /* "Lo pide" (17-sep-2026, fila 28, docs/LO-PIDE.md): quién ha
       pedido esta gestión, si se ha apuntado. */
    { clave: 'quienlopide', etiqueta: 'Quien lo pide' },
    { clave: 'quienlopiderelacion', etiqueta: 'Quien lo pide: qué es del interesado' },
    { clave: 'quienlopidevia', etiqueta: 'Quien lo pide: por dónde lo pidió' },
    { clave: 'quienlopidefecha', etiqueta: 'Quien lo pide: fecha' },
    { clave: 'quienlopidecontacto', etiqueta: 'Quien lo pide: contacto apuntado' },   /* fila 305 */
    { clave: 'quienlopidetelefono', etiqueta: 'Quien lo pide: teléfono' },
    { clave: 'quienlopidecorreo', etiqueta: 'Quien lo pide: correo' },
    /* «Avisar a quien lo pide» (27-sep-2026, fila 195,
       docs/AVISOS-A-QUIEN-LO-PIDE.md): el número del hito actual y
       cuántos hay en total, para las plantillas "Aviso de avance" y
       "Aviso de cierre". Solo se rellenan cuando se avisa desde un
       hito concreto (`Plantillas.valoresDeAsunto(a, {hito})`). */
    { clave: 'hiton', etiqueta: 'Número del hito actual' },
    { clave: 'hitosm', etiqueta: 'Total de hitos del asunto' },
    /* Fila 309 (docs/ACTIVIDADES-EXTRAESCOLARES-AVISO.md): los datos de la actividad de un asunto que lleva
       `ficha.actividad`. Sin actividad, como cualquier hueco sin dato. Los pone js/actividades-informe.js. */
    { clave: 'actividad', etiqueta: 'Nombre de la actividad extraescolar' },
    { clave: 'actividad fechas', etiqueta: 'Fechas de la actividad extraescolar' },
    { clave: 'actividad lugar', etiqueta: 'Lugar de la actividad extraescolar' },
    { clave: 'actividad departamento', etiqueta: 'Departamento que organiza la actividad' },
    { clave: 'actividad salida', etiqueta: 'Hora de salida de la actividad' },
    { clave: 'actividad regreso', etiqueta: 'Hora de regreso de la actividad' },
    { clave: 'actividad alumnado', etiqueta: 'Cuántos alumnos y alumnas van a la actividad' },
    { clave: 'actividad profesorado', etiqueta: 'Profesorado que va a la actividad' },
    /* "Pedir lo que falta" (18-sep-2026, fila 59, docs/REQUISITOS-DE-HITO.md,
       sección 7): un hueco distinto, con doble llave a propósito, para
       que se note que no es un dato del asunto como los demás, sino un
       bloque de varias líneas que solo tiene texto cuando se abre el
       cuadro de Correo o de Séneca desde el botón "Pedir lo que falta"
       de un hito. Fuera de ese camino se sustituye por nada, nunca se
       deja escrito: ver `tieneLoQueFalta` y `rellenar`, más abajo. Su
       `clave` lleva ya las llaves para que el botón "Insertar hueco"
       (js/huecos-buscador.js, que lee este mismo catálogo) meta el
       texto exacto sin tocar ese fichero. */
    { clave: '{LO QUE FALTA}', etiqueta: 'Lo que hay que reunir, sin marcar (desde un hito)' },
    /* Los firmantes y el membrete (20-sep-2026, fila 81,
       docs/FIRMANTES-Y-MEMBRETE.md): con doble llave, como {{LO QUE
       FALTA}}, porque se resuelven aparte (`resolverHuecosDobles`, más
       abajo) antes de que la sustitución normal los vea; así un
       nombre con espacio ("CARGO FIRMANTE") no deja restos de llave
       suelta. {{MEMBRETE}} no está en este catálogo: no es un dato de
       texto, lo consume `Docx.ponerImagen` antes de llegar aquí. */
    /* Desde un hito (23-sep-2026, fila 102, docs/DOCUMENTOS-DESDE-EL-HITO.md):
       fuera de ese camino se sustituyen por nada y no cuentan como dato
       que falta (SIN_FALTA, más abajo). `{hecho:TÍTULO DE OTRO HITO}`
       va aparte, como `{campo:...}`. */
    { clave: 'hito', etiqueta: 'El hito desde el que se genera o se comunica' },
    { clave: 'plazo del hito', etiqueta: 'La fecha límite de ese hito' },
    { clave: 'firmante', etiqueta: 'Quien firma el documento (según el cargo, en su fecha)' },
    { clave: 'cargo firmante', etiqueta: 'El cargo de quien firma' },
    { clave: 'tratamiento firmante', etiqueta: 'El tratamiento de quien firma ("El Director")' },
    { clave: 'visto bueno', etiqueta: 'Quien da el visto bueno' },
    { clave: 'cargo visto bueno', etiqueta: 'El cargo del visto bueno' },
    { clave: 'tratamiento visto bueno', etiqueta: 'El tratamiento del visto bueno' },
    { clave: 'consejeria', etiqueta: 'El nombre de la Consejería, para el membrete' },
    /* 20-sep-2026, fila 83, docs/PLANTILLAS-DEL-CENTRO.md, parte 3:
       los formularios oficiales del tipo y de los hitos del asunto
       (fila 82), uno por línea. Doble llave, como el resto de este
       grupo. */
    { clave: 'formularios', etiqueta: 'Los formularios oficiales del tipo y de sus hitos, uno por línea' },
    /* Las tablas de datos (24-sep-2026, fila 110, docs/TABLAS-DE-DATOS.md,
       js/tablas-datos.js): la especialidad (el puesto en los RelPerCen) y
       la tabla de periodos de tutoría del tercero. Los generales,
       {{DATO <tabla>: <columna>}} y {{TABLA <tabla>: <col1> | <col2>}}, van
       aparte, como {campo:...}. Sin dato, «[falta: …]» en amarillo. */
    { clave: 'especialidad', etiqueta: 'Especialidad del profesor (del RelPerCen)' },
    /* Fila 123 (docs/CERTIFICADO-TUTORIA-DEL-CENTRO.md): la de quien firma y
       la de quien da el visto bueno, buscados en el personal por su nombre. */
    { clave: 'especialidad firmante', etiqueta: 'Especialidad de quien firma (del RelPerCen)' },
    { clave: 'especialidad visto bueno', etiqueta: 'Especialidad de quien da el visto bueno (del RelPerCen)' },
    { clave: '{TABLA CONSEJO ESCOLAR}', etiqueta: 'Tabla de periodos como miembro del Consejo Escolar: sector, cargo, nombramiento y cese' },
    { clave: '{TABLA ACTIVIDADES EXTRAESCOLARES}', etiqueta: 'Tabla de las actividades extraescolares realizadas: fecha, actividad, lugar y participación (y horas)' },
    /* Fila 864 (js/absentismo-meses.js): la frase de los meses del oficio del alumnado absentista, de «Primer mes» y «Último mes». */
    { clave: 'meses', etiqueta: 'Meses' },
    /* Fila 1048 (js/absentismo-envio.js): vacío sin protocolos, y su párrafo desaparece. */
    { clave: 'protocolos absentismo', etiqueta: 'Cuántos protocolos de absentismo se adjuntan' },
    { clave: 'actividades periodo', etiqueta: 'El periodo de «Actividades desde» y «Actividades hasta»: «, entre el … y el …»' },
    { clave: '{TABLA PERSONAS DEL GRUPO: Apellidos y nombre | Nº escolar | Unidad}', etiqueta: 'Tabla de las personas del grupo' },
    { clave: '{TABLA ALUMNADO ABSENTISTA}', etiqueta: 'Listado de contacto del alumnado absentista: alumno, unidad, tutores y teléfonos' },   /* fila 864 */
    { clave: '{TABLA TUTORIAS}', etiqueta: 'Tabla de periodos de tutoría: cargo, curso, toma de posesión y cese' },
    { clave: '{DATO tabla: columna}', etiqueta: 'Un dato suelto de una tabla de datos (el de su curso más reciente)' },
    { clave: '{TABLA tabla: columna | columna}', etiqueta: 'Una tabla de datos entera, con esas columnas' }
  ];

  var cache = null;

  function limpio(leido) {
    var l = (leido && typeof leido === 'object') ? leido : {};
    return {
      firma: l.firma || POR_DEFECTO_FIRMA,
      centro: l.centro || POR_DEFECTO_CENTRO,
      remitente: l.remitente || POR_DEFECTO_REMITENTE,
      cuentaAdministracion: l.cuentaAdministracion || POR_DEFECTO_CUENTA_ADMIN,
      localidad: l.localidad || '',
      direccion: l.direccion || '',
      codigo: l.codigo || '',
      /* 20-sep-2026, fila 84, docs/FORMULARIOS-CON-LOS-DATOS-DEL-CENTRO.md:
         para el hueco {{PROVINCIA}} de un impreso oficial. Solo se usa
         ahí (no entra en Plantillas.HUECOS: los impresos rellenan
         casillas de PDF por su nombre, no huecos de texto). */
      provincia: l.provincia || '',
      /* Fila 805: los horarios del centro, del Centro de datos. */
      horarioAtencion: l.horarioAtencion || '',
      horarioLectivo: l.horarioLectivo || '',
      cargo: l.cargo || '',
      direccionNormativa: (typeof l.direccionNormativa === 'string') ? direccionDeNormativa(l.direccionNormativa) : POR_DEFECTO_NORMATIVA,
      /* El membrete (fila 149): lo dibuja entero js/membrete.js; aquí solo
         el nombre de la Consejería (el del centro es `centro`). Las claves
         `membreteCaja` que queden de la fila 81 se ignoran. */
      consejeria: l.consejeria || '',
      lista: Array.isArray(l.lista) ? l.lista : [],
      /* Fila 627: el asunto general, el extracto general y el extracto propio de cada tipo de documento
         (js/asunto-extracto.js). Vacíos: salen los modelos de partida. */
      asuntoGeneral: typeof l.asuntoGeneral === 'string' ? l.asuntoGeneral : '',
      extractoGeneral: typeof l.extractoGeneral === 'string' ? l.extractoGeneral : '',
      extractosPorTipo: (l.extractosPorTipo && typeof l.extractosPorTipo === 'object' && !Array.isArray(l.extractosPorTipo)) ? l.extractosPorTipo : {},
      /* Plantillas de documento de Word (docs/PLANTILLAS-DE-DOCUMENTO.md,
         3.4): { id, categoria, tipo, nombre, fichero, tipoDocumento,
         texto }. Un fichero viejo sin esta clave sigue cargando igual. */
      documentos: Array.isArray(l.documentos) ? l.documentos : []
    };
  }

  /* Si el fichero no existe todavía, sale lo de siempre (la firma y el
     centro que hasta hoy estaban escritos en js/correo.js) y no falla
     nada: se crea de verdad al primer guardado.

     Se relee cada vez, sin guardar en caché entre llamadas: es un
     fichero compartido con el compañero, y el cuadro de Correo lo pide
     una vez por apertura, así que releerlo no cuesta nada y evita que
     un cambio suyo se quede sin ver. `cache` solo sirve para que el
     propio bloque de Ajustes, mientras está abierto, no tenga que
     volver a leer el fichero en cada tecla de su buscador. */
  async function cargar(gestor) {
    var leido = null;
    try { leido = gestor ? await Carpetas.leerJson(gestor, ARCHIVO) : null; } catch (e) { leido = null; }
    cache = limpio(leido);
    cacheEl = Date.now();
    return cache;
  }

  /* Para lo que se pregunta a menudo y solo PINTA (el botón «Generar
     documento» de la ficha, que antes releía el fichero en cada tanda
     de cambios de la pantalla): lo leído hace menos de `ms`, sin
     volver al disco (fila 101, docs/REPINTAR-SOLO-LO-QUE-CAMBIA.md).
     Guardar lo pone al día; `olvidar` lo tira. */
  var cacheEl = 0;
  function cargarReciente(gestor, ms) {
    if (cache && Date.now() - cacheEl < (ms || 60000)) return Promise.resolve(cache);
    return cargar(gestor);
  }

  function olvidar() { cache = null; cacheEl = 0; }

  /* Como Campos.guardarPropios: relee lo de verdad (no lo que hubiera
     en caché, que puede estar viejo si el compañero ha guardado algo
     mientras tanto), aplica `mutar` y guarda. */
  async function guardar(gestor, mutar) {
    var leido = null;
    try { leido = await Carpetas.leerJson(gestor, ARCHIVO); } catch (e) { leido = null; }
    var actual = limpio(leido);
    var nuevo = mutar(actual) || actual;
    await Copias.guardar(gestor, ARCHIVO, nuevo);
    cache = nuevo;
    cacheEl = Date.now();
    return nuevo;
  }

  /* Fila 126: casa con el tipo por cualquiera de sus nombres (el de hoy,
     el corto o uno de antes, js/tipos-nombre.js). */
  function nombresDelTipo(tipo) {
    return window.TiposNombre ? TiposNombre.nombresDe(tipo) : [U.normalizar(tipo || '')];
  }

  /* Fila 195 (docs/AVISOS-A-QUIEN-LO-PIDE.md): una plantilla sin
     categoría ni tipo ("Aviso de avance", "Aviso de cierre") vale para
     cualquier asunto — ninguna plantilla de antes de esta fila se
     queda nunca sin categoría o sin tipo, así que esto no cambia lo
     que ya había. */
  /* Fila 321 (docs/PLANTILLAS-FUERA-DE-USO.md): una plantilla «fuera de uso» lleva `fueraDeUso: { desde, por }`.
     Una sola función dice si está en uso: nadie mira la clave por su cuenta. */
  function enUso(p) { return !(p && p.fueraDeUso); }

  /* Una plantilla (de correo o de Word) por su id, con lo último que se leyó; null si no existe o no se ha leído. */
  function porId(id) {
    if (!id || !cache) return null;
    return (cache.documentos || []).concat(cache.lista || []).filter(function (p) { return p.id === id; })[0] || null;
  }

  /* La plantilla fuera de uso que lleva una tarea del guion (`receta.plantilla`), o null. Síncrona, para pintar. */
  function fueraDeUsoDeLaTarea(g) {
    var p = porId(g && g.receta && g.receta.plantilla);
    return p && !enUso(p) ? p : null;
  }

  /* El aviso ámbar de una tarea cuya plantilla está fuera de uso. */
  function avisoFueraDeUso(p) {
    U.aviso('La plantilla «' + p.nombre + '» está fuera de uso. Vuelve a activarla en Herramientas → Plantillas, o pon otra en la tarea.', 'ambar');
  }

  /* Para OFRECER plantillas (desplegables, «Generar documento», el cuadro de Correo…) las fuera de uso no salen.
     `todas` (true): las listas de Ajustes y la pantalla de plantillas las piden todas. */
  function deTipo(datos, categoria, tipo, todas) {
    var nombres = nombresDelTipo(tipo);
    return ((datos && datos.lista) || []).filter(function (p) {
      if (!todas && !enUso(p)) return false;
      if (p.categoria && p.categoria !== categoria) return false;
      return !p.tipo || p.tipo === tipo || nombres.indexOf(U.normalizar(p.tipo || '')) !== -1;
    });
  }

  /* Las plantillas de documento de Word colgadas de un tipo. Una misma
     plantilla puede colgar de varios tipos, cada uno con su fila en
     `documentos` (docs/PLANTILLAS-DE-DOCUMENTO.md, 3.4). */
  /* Una plantilla de documento por su id, con lo último que se leyó
     (síncrona, para pintar). `undefined` si todavía no se ha leído
     nada; `null` si no existe (borrada). Fila 102. */
  function documentoPorId(id) {
    if (!cache) return undefined;
    return (cache.documentos || []).filter(function (d) { return d.id === id; })[0] || null;
  }

  function documentosDeTipo(datos, categoria, tipo, todas) {
    var nombres = nombresDelTipo(tipo);
    return ((datos && datos.documentos) || []).filter(function (p) {
      if (!todas && !enUso(p)) return false;
      /* Sin tildes ni mayúsculas (fila 123): «DESEMPEÑO FUNCION TUTORIAL»
         casa con la plantilla de «DESEMPEÑO FUNCIÓN TUTORIAL». */
      return p.categoria === categoria && nombres.indexOf(U.normalizar(p.tipo || '')) !== -1;
    });
  }

  function idNuevo() { return 'pl-' + Date.now() + Math.floor(Math.random() * 1000); }
  function idNuevoDocumento() { return 'pd-' + Date.now() + Math.floor(Math.random() * 1000); }

  function nombreDeHueco(clave) {
    var h = HUECOS.filter(function (x) { return x.clave === clave; })[0];
    return h ? h.etiqueta : clave;
  }

  /* Las llaves se comparan sin mayúsculas ni acentos, nunca al
     sustituir: el valor que trae el campo se escribe tal cual. */
  function buscarCampo(campos, nombre) {
    var normal = U.normalizar(nombre);
    var clave = Object.keys(campos || {}).filter(function (k) { return U.normalizar(k) === normal; })[0];
    return clave ? campos[clave] : '';
  }

  /* Sustituye {hueco} y {campo:LO QUE SEA} de un texto.

     `valores` trae lo que se sepa del asunto: nombre, grupo, curso,
     tipo, hoy, limite, usuario, centro, y `campos` (un objeto nombre
     de campo -> valor). Un hueco sin valor se deja vacío —nunca se
     escribe {grupo} en lo que le llega al tercero— y se apunta en
     `faltan`; uno que no se reconozca se deja tal cual (para no
     romper nada) y también se apunta. */
  /* Los huecos "conocidos" son todos los del catálogo: así, añadir uno
     a HUECOS basta para que rellenar() lo trate como tal (vacío si no
     hay dato, nunca dejado tal cual). */
  var CONOCIDOS = HUECOS.map(function (h) { return h.clave; });

  /* `{{LO QUE FALTA}}` (18-sep-2026, fila 59, sección 7 del encargo):
     va con dos llaves a propósito, para poder sustituirlo ANTES que el
     resto (con una sola pasada de regex nunca se distinguiría de un
     hueco corriente que se llamase "LO QUE FALTA"), y para poder
     sustituirlo siempre —incluso por nada, cuando `valores.loQueFalta`
     no llega— sin que cuente como un dato que falta. */
  function reLoQueFalta(conG) {
    return new RegExp('\\{\\{\\s*LO QUE FALTA\\s*\\}\\}', 'i' + (conG ? 'g' : ''));
  }

  function tieneLoQueFalta(texto) {
    return reLoQueFalta(false).test(String(texto || ''));
  }

  /* Resuelve un hueco ya reconocido (o "{campo:...}"), y apunta en
     `faltan` si no hay dato. Común a la llave sencilla y a la doble
     (`resolverHuecosDobles`, más abajo). */
  var SIN_FALTA = ['protocolos absentismo', 'comenzarán', 'tipo de documento', 'fecha del documento', 'numero del documento', 'telefono del centro', 'correo del centro', 'hito', 'plazo del hito', 'hiton', 'hitosm', 'actividad salida', 'actividad regreso', 'actividades periodo'];

  /* Fila 155 (docs/WORD-DENTRO-DE-LA-APP.md, A): lo escrito a mano en
     «Faltan datos para este documento», por el mismo nombre con el que
     salió en `faltan` (el hueco tal cual, o el campo sin «campo:»).
     Solo para ese documento: no se guarda en ninguna ficha. */
  function escritoAMano(clave, valores) {
    var aMano = valores && valores.aMano;
    if (!aMano) return null;
    var candidatos = [clave, clave.replace(/^campo\s*:/i, '').trim()];
    for (var i = 0; i < candidatos.length; i++) {
      if (Object.prototype.hasOwnProperty.call(aMano, candidatos[i]) && String(aMano[candidatos[i]]).trim()) return String(aMano[candidatos[i]]);
    }
    return null;
  }

  var HORARIOS_POR_CAMPO = { 'horario de atencion al publico': 'horario de atencion', 'horario lectivo': 'horario lectivo' };

  function resolverUnHueco(clave, valores, faltan) {
    var escrito = escritoAMano(clave, valores);
    if (escrito !== null) return { encontrado: true, valor: escrito };
    /* {hecho:TÍTULO} (fila 102): la fecha en que se marcó hecho otro
       hito del asunto, buscado por su título sin mayúsculas ni tildes.
       Fuera del camino de un hito (sin `valores.hechos`), vacío y sin
       contar como dato que falta. */
    if (/^hecho\s*:/i.test(clave)) {
      var titulo = clave.replace(/^hecho\s*:/i, '').trim();
      if (!valores.hechos) return { encontrado: true, valor: '' };
      var fechaHecho = valores.hechos[U.normalizar(titulo)] || '';
      if (!fechaHecho) faltan.push('hecho: ' + titulo);
      return { encontrado: true, valor: fechaHecho };
    }
    /* Las tablas de datos (fila 110): js/tablas-datos.js ya las ha
       resuelto en `valores.datosTablas` (o metido la tabla en su sitio).
       Fuera de un documento, nada y sin contar como falta. */
    if (/^(dato|tabla)\s/i.test(clave)) {
      return { encontrado: true, valor: (valores.datosTablas && valores.datosTablas[U.normalizar(clave)]) || '' };
    }
    if (/^campo\s*:/i.test(clave)) {
      var nombreCampo = clave.replace(/^campo\s*:/i, '').trim();
      var valorCampo = buscarCampo(valores.campos, nombreCampo);
      /* Fila 805: sin ese dato en el asunto, el horario del centro (así valen las plantillas ya cargadas, sin editarlas). Vacío en el centro: se pregunta como siempre. */
      if (!valorCampo && HORARIOS_POR_CAMPO[U.normalizar(nombreCampo)]) valorCampo = valores[HORARIOS_POR_CAMPO[U.normalizar(nombreCampo)]] || '';
      /* Fila 773: `{campo:Quién (DNI)}` y hermanos valen sin el campo entero: se pide la persona (una vez) y su DNI o «en calidad de». */
      var hermano = window.PersonaDelAsunto ? PersonaDelAsunto.hermano(nombreCampo) : null;
      if (hermano) {
        var delHermano = PersonaDelAsunto.resolverHermano(hermano, valorCampo, nombreCampo, valores, faltan);
        if (delHermano !== null) return { encontrado: true, valor: delHermano };
      }
      /* Fila 747: «Una persona del asunto» sin DNI: se pide «DNI de <campo>». */
      var sinDni = valorCampo && valores.campos && valores.campos.sinDni && valores.campos.sinDni[U.normalizar(nombreCampo)];
      if (sinDni) {
        var dniAMano = escritoAMano('DNI de ' + sinDni, valores);
        if (dniAMano !== null) valorCampo = valorCampo + ', con DNI ' + dniAMano.trim();
        else faltan.push('DNI de ' + sinDni);
      }
      if (!valorCampo) faltan.push(nombreCampo);
      return { encontrado: true, valor: valorCampo || '' };
    }
    /* Sin espacios en ninguno de los dos lados: así "{{NOMBRE NATURAL}}"
       (20-sep-2026, fila 83, la forma en la que se escriben los huecos
       en las plantillas del centro, con doble llave y en mayúsculas
       sueltas) encuentra la clave `nombreNatural` del catálogo, sin
       tener que mantener dos formas del mismo nombre. */
    function sinEspacios(t) { return U.normalizar(t).replace(/\s+/g, ''); }
    var real = CONOCIDOS.filter(function (c) { return sinEspacios(c) === sinEspacios(clave); })[0];
    if (!real) return { encontrado: false, valor: '' };
    var valor = valores[real] || '';
    /* Fila 155: sin dato, lo escrito a mano con el nombre con el que salió en `faltan`. */
    if (!valor) { var aMano = escritoAMano(nombreDeHueco(real), valores); if (aMano !== null) valor = aMano; }
    /* Fila 530: un dato que se escribió en el asunto (js/datos-del-asunto.js) con el nombre de este hueco. */
    if (!valor) valor = buscarCampo(valores.campos, nombreDeHueco(real));
    if (!valor && SIN_FALTA.indexOf(real) === -1) faltan.push(nombreDeHueco(real));
    return { encontrado: true, valor: valor };
  }

  /* {{FIRMANTE}}, {{CARGO FIRMANTE}}, {{CONSEJERIA}}... (20-sep-2026,
     fila 81) y, más adelante, {{FORMULARIOS}} (fila 82): con doble
     llave, resueltos ANTES de la llave sencilla. Así un nombre con
     espacio ("CARGO FIRMANTE") no deja las llaves de fuera sueltas en
     el papel: si no se reconoce, se deja tal cual (por si algún día
     queda una llave doble sin resolver, como {{MEMBRETE}} si se
     escribiera en un sitio que no sea `word/document.xml`). */
  function resolverHuecosDobles(texto, valores, faltan) {
    return String(texto || '').replace(/\{\{([^{}]+)\}\}/g, function (todo, dentro) {
      var r = resolverUnHueco(dentro.trim(), valores, faltan);
      return r.encontrado ? r.valor : todo;
    });
  }

  /* `opciones.sinCondicionales`: js/docx.js ya ha resuelto las marcas {si:…} de cada párrafo del Word. */
  function rellenar(texto, valores, opciones) {
    valores = valores || {};
    var conLoQueFalta = String(texto || '').replace(reLoQueFalta(true), function () {
      return valores.loQueFalta || '';
    });
    var faltan = [];
    /* Fila 510: los párrafos con {si:Campo=Valor} salen o no ANTES de resolver los campos variables. */
    if (window.TextoCondicional && !(opciones && opciones.sinCondicionales)) conLoQueFalta = TextoCondicional.procesarCorreo(conLoQueFalta, valores, faltan);
    /* Fila 111 (js/genero.js): con los sexos del asunto, «alumno/a» se
       queda en la forma que toca; sin el dato, tal cual y en `faltan`. */
    if (valores.sexos && window.Genero) {
      var g = Genero.resolver(conLoQueFalta, valores.sexos);
      conLoQueFalta = g.texto;
      Object.keys(g.sinResolver).forEach(function (q) { faltan.push(Genero.dondePonerlo(q, valores.categoria)); });
    }
    var conDobles = resolverHuecosDobles(conLoQueFalta, valores, faltan);
    var salida = conDobles.replace(/\{([^{}]+)\}/g, function (todo, dentro) {
      var clave = dentro.trim();
      var r = resolverUnHueco(clave, valores, faltan);
      if (!r.encontrado) { faltan.push(clave); return todo; }
      return r.valor;
    });
    return { texto: salida, faltan: faltan };
  }


  /* Fila 320: borrar una plantilla a la Papelera, igual desde la tarjeta de un tipo que desde la pantalla «Plantillas».
     `clase`: 'documento' (Word) o 'correo'. Pregunta antes; devuelve true si se ha borrado. */
  async function borrarConPapelera(p, clase) {
    var esDoc = clase === 'documento';
    var ok = await Papelera.preguntarBorrar(p.nombre);
    if (!ok) return false;
    try {
      await Papelera.mandarDato(esDoc ? 'plantilla-documento' : 'plantilla', p.nombre, { categoria: p.categoria, tipo: p.tipo }, { plantilla: p });
      await guardar(App.E.gestor, function (actual) {
        if (esDoc) actual.documentos = actual.documentos.filter(function (x) { return x.id !== p.id; });
        else actual.lista = actual.lista.filter(function (x) { return x.id !== p.id; });
        return actual;
      });
      U.aviso(esDoc ? 'Plantilla de documento mandada a la papelera.' : 'Plantilla mandada a la papelera.', 'bueno');
      return true;
    } catch (e) {
      U.aviso('No he podido borrarla: ' + U.mensajeDeError(e), 'malo');
      return false;
    }
  }

  var API = {
    borrarConPapelera: borrarConPapelera, enUso: enUso, porId: porId, fueraDeUsoDeLaTarea: fueraDeUsoDeLaTarea, avisoFueraDeUso: avisoFueraDeUso,
    ARCHIVO: ARCHIVO, HUECOS: HUECOS,
    POR_DEFECTO_FIRMA: POR_DEFECTO_FIRMA, POR_DEFECTO_CENTRO: POR_DEFECTO_CENTRO,
    POR_DEFECTO_REMITENTE: POR_DEFECTO_REMITENTE, POR_DEFECTO_CUENTA_ADMIN: POR_DEFECTO_CUENTA_ADMIN,
    POR_DEFECTO_NORMATIVA: POR_DEFECTO_NORMATIVA, direccionDeNormativa: direccionDeNormativa, POR_DEFECTO_CONSEJERIA: POR_DEFECTO_CONSEJERIA,
    cargar: cargar, cargarReciente: cargarReciente, olvidar: olvidar, guardar: guardar,
    documentoPorId: documentoPorId, enMemoria: function () { return cache; },
    deTipo: deTipo, idNuevo: idNuevo, rellenar: rellenar, tieneLoQueFalta: tieneLoQueFalta,
    documentosDeTipo: documentosDeTipo, idNuevoDocumento: idNuevoDocumento,
    /* Fila 1042: una plantilla en PDF se entrega tal cual (su fichero acaba en .pdf; sin clave nueva en plantillas.json). */
    conMarca: function (p) { return (p && p.nombre || '') + (p && /\.pdf$/i.test(String(p.fichero || '')) ? ' · PDF' : ''); },   /* fila 1042: el nombre con la marca «PDF» en los menús */
    esPdf: function (p) { return !!(p && /\.pdf$/i.test(String((p && p.fichero) || ''))); },
    /* Fila 133: lo que usa js/plantillas-valores.js (valoresDeAsunto, que
       vive allí y se cuelga de este mismo objeto con su nombre de siempre). */
    _interno: {
      POR_DEFECTO_CENTRO: POR_DEFECTO_CENTRO, POR_DEFECTO_CONSEJERIA: POR_DEFECTO_CONSEJERIA, POR_DEFECTO_FIRMA: POR_DEFECTO_FIRMA,
      cargar: cargar, limpio: limpio, rellenar: rellenar
    }
  };

  /* El bloque "Plantillas de correo" de Ajustes vive en
     js/plantillas-ajustes.js: este fichero creció con el motor de las
     plantillas de documento (fila 17 de docs/COLA.md) y pasaba de las
     450 líneas, así que el bloque de pantalla se sacó de aquí sin
     cambiar lo que hace. El bloque "Plantillas de documento" es
     hermano, en js/plantillas-documento.js. */

  return API;
})();
