/* ============================================================
   nucleo.js — el corazón de la aplicación.

   Aquí están el estado, el arranque, los ficheros de configuración de
   _GESTOR y el cambio de pantalla.

   Todo lo demás cuelga del objeto App, que se crea aquí. Cada fichero
   añade sus funciones a App, y así se llaman entre ellos sin que
   ninguno tenga que ser gigante.
   ============================================================ */

/* Todo cuelga de aquí. */
var App = {};

App.E = {
  abiertos: null,      /* carpeta de asuntos abiertos */
  archivo: null,       /* carpeta ARCHIVO */
  gestor: null,        /* _GESTOR, dentro de la de abiertos */
  datos: null,         /* _GESTOR/datos */
  usuario: '',
  tipos: [],
  tiposDocumento: [],
  estados: [],         /* estados de tramitación, compartidos en _GESTOR */
  campos: { propios: [], porTipo: {} },   /* los campos de cada tipo de asunto, ver js/campos.js */
  registro: { asuntos: {} },
  listaAbiertos: [],
  vista: 'departamento',   /* cuál de las tres tarjetas está elegida */
  listaArchivo: [],
  sueltos: [],         /* documentos sueltos en la carpeta de abiertos */
  reciales: {},        /* los que han llegado con la aplicación abierta */
  recienArchivados: {},
  ocupados: {},         /* asuntos con una acción larga en marcha: archivar, reabrir, renombrar, unir (fila 100) */  /* claves archivadas por este ordenador hace un instante (fila 90) */
  pendiente: null,     /* el suelto que se va a meter en el asunto que se está creando */
  nuevo: { tipo: null, categoria: null, tercero: null },
  /* Cuántas veces se ha preparado "Nuevo asunto" desde cero en esta
     sesión (fila 220, docs/CREAR-ASUNTO-DESDE-TODOS-LOS-SITIOS.md):
     App.prepararNuevo la sube en cada visita; lo mira quien complete
     algo en segundo plano para ese formulario (la lectura de un
     adjunto de correo, js/bandeja-adjuntos-lector.js) para no tocar un
     formulario que ya es de otra visita. */
  nuevoVisita: 0,
  archivoVisitado: false   /* fila 175: el Archivo carga solo la primera vez de la sesión */
};

/* Sale de la lista única de js/nombres.js (fila 166). */
App.DESCRIPCION_CATEGORIA = {};
if (typeof Nombres !== 'undefined') Nombres.CATEGORIAS.forEach(function (c) { App.DESCRIPCION_CATEGORIA[c] = Nombres.textoCategoria(c, 'descripcion'); });

App.CARPETA_GESTOR = '_GESTOR';
App.FICHERO_TIPOS = 'tipos.json';
App.FICHERO_TIPOS_DOC = 'tipos-documento.json';
App.FICHERO_ASUNTOS = 'asuntos.json';
App.FICHERO_ESTADOS = 'estados.json';
App.FICHERO_CAMPOS = 'campos.json';

App.TITULO = 'Gestor de Asuntos';
App.SEGUNDOS_ENTRE_MIRADAS = 20;

/* App.VERSION vive en js/version.js, cargado justo después de este
   fichero: así cambiar la versión no obliga a resubir nucleo.js
   entero, que es de los ficheros más grandes. */

/* El atajo de siempre para coger un elemento de la página. Es global
   para todos los ficheros de la aplicación, y también cuelga de App
   para que lo use el puente. */
function $(id) { return document.getElementById(id); }
App.$ = $;

/* ==========================================================
   ARRANQUE
   ========================================================== */

App.arrancar = async function () {
  if (!Carpetas.soportado()) {
    $('aviso-navegador').classList.remove('oculto');
    $('paso-carpetas').classList.add('oculto');
    return;
  }
  var a = await Almacen.leer('abiertos');
  var b = await Almacen.leer('archivo');
  var u = await Almacen.leer('usuario');
  if (a) { App.E.abiertos = a; App.marcarCarpeta('estado-abiertos', a.name); }
  if (b) { App.E.archivo = b; App.marcarCarpeta('estado-archivo', b.name); }
  if (u) { App.E.usuario = u; $('campo-usuario').value = u; }
  App.ponerVersion();
  App.revisarArranque();
  App.pintarListaUsuarios();
};

/* ---------- la lista de nombres de quien entra (19-sep-2026, fila 72; fila 814, docs/814-NOMBRE-FIJO-DE-CADA-USUARIO.md) ----------

   Con nombres en `_GESTOR/usuarios.json`, el nombre se ELIGE del desplegable: no hay «Otro…» ni casilla para escribir, y
   los nombres unidos a otro (Ajustes › El centro › «Quién usa la aplicación») no salen. Sin ningún nombre (la primera
   vez de todas) o sin poder leer la lista, se escribe en la casilla, como siempre. `#campo-usuario` sigue siendo la
   fuente de verdad que lee btn-entrar: el desplegable solo le escribe el valor elegido. */
App.pintarListaUsuarios = async function () {
  var lista = $('campo-usuario-lista');
  var campo = $('campo-usuario');
  if (!lista || !campo || !App.E.abiertos) return;
  var sinLista = function () { lista.classList.add('oculto'); campo.classList.remove('oculto'); };
  var tienePermiso = await Carpetas.permiso(App.E.abiertos, false);
  if (!tienePermiso) return sinLista();

  /* Fila 459: sin crear `_GESTOR`. Si las carpetas se pasaron a Drive desde otro ordenador, aquí (Dropbox) ya no
     debe aparecer nada; en una carpeta recién señalada, sin `_GESTOR` no hay usuarios que enseñar. */
  var gestor;
  try { gestor = await App.E.abiertos.getDirectoryHandle(App.CARPETA_GESTOR); }
  catch (e) { return sinLista(); }
  await Usuarios.cargar(gestor);
  var nombres = Usuarios.nombresParaEntrar();
  if (!nombres.length) return sinLista();

  lista.innerHTML = '';
  var elige = document.createElement('option');
  elige.value = '';
  elige.textContent = 'Elige tu nombre';
  lista.appendChild(elige);
  nombres.forEach(function (n) {
    var op = document.createElement('option');
    op.value = n;
    op.textContent = n;
    lista.appendChild(op);
  });

  /* El nombre que recordaba este ordenador, si se ha unido a otro, sale ya como el bueno. */
  var recordado = Usuarios.principalDe(campo.value.trim());
  var vale = nombres.indexOf(recordado) !== -1;
  lista.value = vale ? recordado : '';
  campo.value = vale ? recordado : '';
  campo.classList.add('oculto');
  lista.classList.remove('oculto');
  lista.onchange = function () { campo.value = lista.value; };
};

/* El texto de la versión, con «· copia sin internet» añadido cuando
   se abre desde el disco (file://, fila 89, docs/COPIA-SIN-INTERNET.md),
   para saber cuál se está usando. Una sola función para las dos
   pantallas que pintan App.VERSION, en vez de repetir la condición. */
App.textoVersion = function () {
  return App.VERSION + (location.protocol === 'file:' ? ' · copia sin internet' : '');
};

/* La versión, también en la pantalla de entrada. Así se puede ver sin
   entrar si el navegador se ha quedado con una copia vieja. */
App.ponerVersion = function () {
  var nota = document.querySelector('#paso-carpetas .nota');
  if (!nota || nota.querySelector('.version')) return;
  var v = document.createElement('span');
  v.className = 'version suave';
  v.textContent = 'Versión ' + App.textoVersion();
  nota.appendChild(document.createElement('br'));
  nota.appendChild(v);
};

App.marcarCarpeta = function (id, nombre) {
  var d = $(id);
  d.textContent = nombre;
  d.classList.add('puesta');
};

App.revisarArranque = function () {
  /* Fila 856: mientras la página abre (window.GestorAbriendo, js/abriendo.js), «Entrar» sigue apagado. */
  $('btn-entrar').disabled = !(App.E.abiertos && App.E.archivo) || !!(window.GestorAbriendo && window.GestorAbriendo.activo);
};

/* Fila 609 (docs/609-AVISO-SI-LA-CARPETA-NO-QUEDA.md): si al pulsar el botón
   de una carpeta esta no queda señalada, sale siempre un aviso en rojo con lo
   que dice Chrome tal cual, también si dice «cancelado» (AbortError). Si sí
   queda señalada pero no se puede recordar, aviso ámbar y se entra igual. */
App.textoDeChrome = function (e) {
  return (e && e.name ? e.name + ': ' : '') + ((e && e.message) || String(e));
};

App.pedirCarpeta = async function (cual, idCuadro, idEstado) {
  var h;
  try {
    h = await Carpetas.elegir(idCuadro);
  } catch (e) {
    console.warn('Carpeta no señalada', e);
    if (e && e.name === 'AbortError') {
      U.aviso('La carpeta no ha quedado señalada. Chrome dice: ' + App.textoDeChrome(e) +
        '. Si has cerrado el cuadro tú, no pasa nada; si no, manda este aviso con el botón «Soporte».', 'malo');
    } else {
      U.aviso('No he podido usar esa carpeta: ' + U.mensajeDeError(e) + ' Chrome dice: ' + App.textoDeChrome(e), 'malo');
    }
    return;
  }
  App.E[cual] = h;
  App.marcarCarpeta(idEstado, h.name);
  App.revisarArranque();
  try {
    await Almacen.guardar(cual, h);
  } catch (e) {
    console.warn('Carpeta señalada pero no recordada', e);
    U.aviso('La carpeta está señalada, pero este navegador no la va a recordar. Chrome dice: ' + App.textoDeChrome(e), 'ambar');
  }
};

$('btn-abiertos').onclick = async function () {
  await App.pedirCarpeta('abiertos', 'gestor-abiertos', 'estado-abiertos');
  App.pintarListaUsuarios();
};

$('btn-archivo').onclick = function () {
  App.pedirCarpeta('archivo', 'gestor-archivo', 'estado-archivo');
};

/* Fila 857 (docs/857-BOTON-REFRESCAR.md): leer de _GESTOR los datos del centro. Lo usan «Entrar» y «Refrescar» (js/refrescar.js). */
App.cargarDatosDelCentro = async function () {
  await App.cargarTipos();
  await App.cargarTiposDocumento();
  if (window.TiposDocumentoCortos) await TiposDocumentoCortos.cargar();   /* fila 239 */
  if (window.RecorridoTipo) await RecorridoTipo.cargar();   /* fila 698 */
  await App.cargarCampos();
  if (window.Grupos) await Grupos.cargar();
  await App.cargarRegistro();
  if (window.InicioColumnas) await InicioColumnas.cargar();   /* fila 368: el orden de columnas de esta persona, antes del primer pintado */
};

$('btn-entrar').onclick = async function () {
  /* Fila 814: con la lista de nombres a la vista, no se entra sin elegir uno. */
  var listaNombres = $('campo-usuario-lista');
  if (listaNombres && !listaNombres.classList.contains('oculto') && !$('campo-usuario').value.trim()) {
    U.aviso('Elige tu nombre en la lista para entrar.', 'malo');
    return;
  }
  var M = window.Medidas ? Medidas.tiempo : function () { return function () {}; };   /* fila 332: cuánto tarda entrar */
  var paso = function (t) { if (window.EntrarPasos) EntrarPasos.paso(t); };   /* fila 740: dice en qué se ha quedado */
  if (window.EntrarPasos) EntrarPasos.empezar();
  try {
    /* Fila 287 (docs/PERFIL-DIRECTIVO.md): el perfil se lee ANTES de proteger nada y sin crear nada. */
    paso('Leyendo quién eres…');
    if (window.Perfil) await Perfil.leerAntes(App.E.abiertos, $('campo-usuario').value.trim());
    /* Fila 260: en solo consulta, las dos carpetas van protegidas (js/solo-consulta.js). */
    if (window.SoloConsulta) {
      App.E.abiertos = SoloConsulta.proteger(App.E.abiertos);
      App.E.archivo = SoloConsulta.proteger(App.E.archivo);
    }
    paso('Pidiendo permiso para la carpeta de asuntos abiertos…');
    var ok1 = await Carpetas.permiso(App.E.abiertos, true);
    paso('Pidiendo permiso para la carpeta del archivo…');
    var ok2 = await Carpetas.permiso(App.E.archivo, true);
    if (!ok1 || !ok2) {
      U.aviso('Sin permiso sobre alguna de las dos carpetas. Vuelve a elegirla.', 'malo');
      if (window.EntrarPasos) EntrarPasos.fallo('Sin permiso sobre alguna de las dos carpetas (' + (ok1 ? '' : 'asuntos abiertos') + (!ok1 && !ok2 ? ' y ' : '') + (ok2 ? '' : 'archivo') + '). Vuelve a elegirla.');
      return;
    }
    /* Fila 459 (docs/PASAR-A-DRIVE.md): antes de crear nada, ¿las carpetas se pasaron a Drive desde otro ordenador, o esta
       es la copia sin internet vieja? Sale una franja y la entrada se para hasta señalar las de Drive. */
    paso('Mirando si las carpetas están en Drive…');
    if (window.CarpetasEnDrive && await CarpetasEnDrive.alEntrar(App.E.abiertos)) return;
    paso('Pidiendo permiso para las carpetas recordadas…');
    if (window.PermisosCarpetas) await PermisosCarpetas.pedirAlEntrar();   /* fila 318: el permiso de las carpetas recordadas */
    paso('Mirando si hay versión nueva…');
    if (window.ActualizarCopia && ActualizarCopia.alEntrar && await ActualizarCopia.alEntrar()) return;   /* fila 325 */
    /* Fila 458 (docs/PASAR-A-DRIVE.md): si otro ordenador está pasando las carpetas a Drive, aquí solo se consulta. */
    paso('Mirando si otro ordenador está pasando las carpetas a Drive…');
    if (window.PasarADrive && await PasarADrive.alEntrar(App.E.abiertos) && window.SoloConsulta) {
      App.E.abiertos = SoloConsulta.proteger(App.E.abiertos);
      App.E.archivo = SoloConsulta.proteger(App.E.archivo);
    }
    var finTotal = M('entrar.total');   /* después de los permisos y de la actualización (ahí espera a una persona) */
    App.E.usuario = $('campo-usuario').value.trim();
    await Almacen.guardar('usuario', App.E.usuario);

    paso('Abriendo la carpeta de datos del centro…');
    App.E.gestor = await Carpetas.crear(App.E.abiertos, App.CARPETA_GESTOR);
    App.E.datos = await Carpetas.crear(App.E.gestor, 'datos');

    /* Fila 458: tras «Pasar a Drive», las fechas de modificación de antes de la copia (js/fechas-de-origen.js). */
    if (window.FechasOrigen && await FechasOrigen.cargar(App.E.gestor)) {
      App.E.abiertos = FechasOrigen.envolver(App.E.abiertos, 'abiertos/');
      App.E.archivo = FechasOrigen.envolver(App.E.archivo, 'archivo/');
      App.E.gestor = FechasOrigen.envolver(App.E.gestor, 'abiertos/' + App.CARPETA_GESTOR + '/');
      App.E.datos = FechasOrigen.envolver(App.E.datos, 'abiertos/' + App.CARPETA_GESTOR + '/datos/');
    }

    /* Fila 177 (docs/ARCHIVO-POR-CURSO-Y-RUTAS.md, punto 2): se lee
       `_GESTOR/rutas.json` ya de entrada, sin esperar a que alguien
       pulse el botón «Ruta» o abra Ajustes → El centro, para que
       `Nombres.topes()` pueda usar la ruta real desde el primer nombre
       que se proponga. Si falla, no pasa nada: los topes se quedan
       fijos, como siempre. */
    if (window.RutaCarpetas) RutaCarpetas.cargarComun().catch(function () { /* se queda con los topes fijos */ });

    var finComprobar = M('entrar.comprobar');
    paso('Comprobando los ficheros de datos…');
    var rotos = await Copias.comprobarTodos(App.E.gestor);
    finComprobar();
    if (rotos.length) {
      App.avisoFicherosRotos(rotos);
      return;
    }
    $('aviso-roto').classList.add('oculto');

    /* Después de comprobarTodos, nunca antes ni en paralelo: si esto
       escribiera a la vez que comprobarTodos lee, podría pillar
       usuarios.json a medio escribir y darlo por roto (pasó de
       verdad, fila 72). Se espera, para no dejarlo escribiendo de
       fondo mientras ya se está leyendo el resto de ficheros. */
    /* Fila 814: entrar ya no apunta nombres nuevos. Solo con la lista vacía (la primera vez de todas) queda apuntado el
       primero; con nombres en la lista, el de quien entra tiene que ser uno de ellos (no el de un repetido). */
    if (window.Usuarios) {
      var enLista = await Usuarios.cargar(App.E.gestor);
      if (!enLista.length) {
        if (!(window.SoloConsulta && SoloConsulta.activo())) await Usuarios.anadirSiHaceFalta(App.E.gestor, App.E.usuario);   /* fila 260: en solo consulta no se apunta el nombre */
      } else if (Usuarios.nombresParaEntrar().indexOf(App.E.usuario) === -1) {
        App.E.usuario = '';
        await Almacen.guardar('usuario', '');
        $('campo-usuario').value = '';
        App.pintarListaUsuarios();
        U.aviso('Elige tu nombre en la lista para entrar.', 'malo');
        if (window.EntrarPasos) EntrarPasos.fallo('Tu nombre no está en la lista de quien usa la aplicación. Elige uno de la lista; si no sales, que Administración te dé de alta en Ajustes.');
        return;
      }
    }

    var finCargar = M('entrar.cargar');
    paso('Leyendo los datos del centro…');
    await App.cargarDatosDelCentro();
    finCargar();

    Documentos.configurar({
      tipos: function () { return App.E.tiposDocumento; },
      curso: function (fecha) { return U.cursoDeFecha(fecha); },
      /* Para poder crear un tipo de documento desde el propio cuadro,
         sin ir a Ajustes. Se guarda en _GESTOR, así que lo ve todo el
         que abra la aplicación. */
      crearTipo: async function (nombre) {
        await Borrados.revivir(App.E.gestor, 'tiposDocumento', nombre);
        if (App.E.tiposDocumento.indexOf(nombre) === -1) App.E.tiposDocumento.push(nombre);
        await App.guardarTiposDocumento();
        return nombre;
      }
    });

    if (window.EntrarPasos) EntrarPasos.fin();
    $('arranque').classList.add('oculto');
    $('aplicacion').classList.remove('oculto');
    $('usuario-pie').textContent = (App.E.usuario ? 'Sesión de ' + App.E.usuario + '  ·  ' : '') +
                                   'versión ' + App.textoVersion();
    App.E.vista = App.vistaGuardada();
    var finLista = M('entrar.lista');
    if (window.Medidas) Medidas.entrando = true;   /* esta lista es la de entrar, no un repintado */
    await App.verAbiertos();
    if (window.Medidas) Medidas.entrando = false;
    finLista();
    App.irVista(App.E.vista);
    finTotal();
    App.vigilarLaCarpeta();
    if (window.SoloConsulta) SoloConsulta.alEntrar();   /* fila 260 */
    if (window.NovedadesVentana) {   /* fila 248 */
      NovedadesVentana.hacerPulsable();
      NovedadesVentana.alEntrar();
    }
  } catch (e) {
    U.aviso('No he podido entrar: ' + U.mensajeDeError(e), 'malo');
    if (window.EntrarPasos) EntrarPasos.fallo('No he podido entrar: ' + U.mensajeDeError(e));
  } finally {
    if (window.EntrarPasos) EntrarPasos.fin();
  }
};
