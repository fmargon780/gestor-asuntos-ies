/* ============================================================
   recurrentes.js — los asuntos que se repiten.

   Hay gestiones que vuelven cada mes, cada trimestre o cada curso: la
   misma factura del mismo proveedor, el mismo parte, la misma revisión.
   Aquí se apuntan una vez y la aplicación avisa cuando toca.

   Las carpetas NO se crean solas. La aplicación dice "toca crear esto"
   y hasta que no se pulsa el botón no se crea nada: crear carpetas en
   silencio en un Dropbox compartido llenaría el sitio de carpetas
   vacías que nadie ha pedido.

   Se cuelga de window.Gestor y no toca app.js.
   ============================================================ */
(function () {

  var FICHERO = 'recurrentes.json';

  /* "Ocultar por hoy" (fila 75, docs/HUECOS-ENCONTRADOS-FILA-69.md, 2:
     el hueco que dejó la fila 69 entre lo que pedía el encargo de
     avisos y lo que tenía de verdad este panel). Mismo patrón que
     js/avisos.js: una clave de localStorage con la fecha de hoy, de
     este ordenador, comprobada antes de pintar el panel. No cambia
     nada de qué toca crear: solo esconde el aviso el resto del día. */
  var CLAVE_CERRADO = 'recurrentes-cerrado-el';

  function hoyParaCerrar() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
           '-' + String(d.getDate()).padStart(2, '0');
  }

  function cerradoHoy() {
    try { return window.localStorage.getItem(CLAVE_CERRADO) === hoyParaCerrar(); } catch (e) { return false; }
  }

  function cerrarPorHoy() {
    try { window.localStorage.setItem(CLAVE_CERRADO, hoyParaCerrar()); } catch (e) {}
  }

  /* Cada cuánto vuelve un asunto. El día se guarda aparte. */
  var PERIODOS = [
    { clave: 'mensual',    texto: 'Cada mes' },
    { clave: 'trimestral', texto: 'Cada tres meses' },
    { clave: 'anual',      texto: 'Una vez al año' }
  ];

  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
               'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  var lista = [];
  var yaLeido = false;
  var alCrearFicha = [];   /* fila 864: funciones (r, ficha, hoyIso) que ponen datos a la ficha de un asunto nuevo */

  function $(id) { return document.getElementById(id); }

  function textoPeriodo(clave) {
    for (var i = 0; i < PERIODOS.length; i++) {
      if (PERIODOS[i].clave === clave) return PERIODOS[i].texto;
    }
    return clave || '';
  }

  /* ---------- las cuentas de cuándo toca ----------

     Cada recurrente guarda la última vez que se creó. A partir de ahí
     se calcula el siguiente. Si nunca se ha creado, el siguiente es el
     primero que caiga desde el día en que se apuntó (fila 863). */

  function fechaIso(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') +
           '-' + String(d.getDate()).padStart(2, '0');
  }

  function deIso(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return null;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }

  /* El día del mes que toca, sin salirse del mes: si alguien pide el 31
     y el mes tiene 30, se queda en el 30. */
  function conDia(ano, mes, dia) {
    var ultimo = new Date(ano, mes + 1, 0).getDate();
    return new Date(ano, mes, Math.min(dia || 1, ultimo));
  }

  function saltoEnMeses(periodo) {
    if (periodo === 'mensual') return 1;
    if (periodo === 'trimestral') return 3;
    return 12;
  }

  /* La próxima fecha en que toca crear este asunto.

     Fila 422: si su tipo se ha vuelto a activar (`r.noAntesDe` es el día
     en que se activó), la fecha tiene que ser posterior a ese día: no se
     crea ninguno ese día ni los que «se habrían creado» mientras estuvo
     apagado. */
  function proxima(r) {
    var f = proximaSinPausa(r);
    var desde = deIso(r.noAntesDe);
    if (f && desde) {
      var dia = parseInt(r.dia, 10) || 1;
      while (f <= desde) f = conDia(f.getFullYear(), f.getMonth() + saltoEnMeses(r.periodo), dia);
    }
    return f;
  }

  /* Fila 863: el día desde el que se cuenta la primera fecha de un asunto
     que nunca se ha creado: el día en que se apuntó (`r.desde`). Los
     apuntados antes de esta fila no lo llevan: se saca del propio id
     ('r' + Date.now()); si no es un número, hoy. */
  function desdeDe(r) {
    var d = deIso(r.desde);
    if (d) return d;
    var m = /^r(\d{10,})$/.exec(String(r.id || ''));
    if (m) {
      var x = new Date(+m[1]);
      if (!isNaN(x.getTime())) return new Date(x.getFullYear(), x.getMonth(), x.getDate());
    }
    var hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  }

  function proximaSinPausa(r) {
    var dia = parseInt(r.dia, 10) || 1;

    var ultima = deIso(r.ultima);
    if (ultima) {
      /* Ya se creó alguna vez: el siguiente sale de sumar el periodo. */
      var f = conDia(ultima.getFullYear(), ultima.getMonth() + saltoEnMeses(r.periodo), dia);
      if (r.periodo === 'anual' && r.mes) {
        f = conDia(ultima.getFullYear() + 1, parseInt(r.mes, 10) - 1, dia);
      }
      return f;
    }

    /* Nunca se ha creado: la primera fecha que caiga desde el día en que se
       apuntó (el mismo día cuenta). Desde ahí se queda hasta que se crea. */
    var desde = desdeDe(r);
    if (r.periodo === 'anual') {
      var mes = (parseInt(r.mes, 10) || 1) - 1;
      var f1 = conDia(desde.getFullYear(), mes, dia);
      if (f1 < desde) f1 = conDia(desde.getFullYear() + 1, mes, dia);
      return f1;
    }
    var f2 = conDia(desde.getFullYear(), desde.getMonth(), dia);
    if (f2 < desde) f2 = conDia(desde.getFullYear(), desde.getMonth() + saltoEnMeses(r.periodo), dia);
    return f2;
  }

  /* Fila 422: ¿está desactivado el tipo de este asunto que se repite? */
  function tipoDesactivado(nombre) {
    var lista = (window.App && App.E && App.E.tipos) || [];
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].tipo === nombre) return !!lista[i].desactivado;
    }
    return false;
  }

  /* Los que ya tocan hoy o antes. */
  function pendientes() {
    var hoy = new Date();
    hoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    return lista.filter(function (r) {
      if (r.parado) return false;
      if (tipoDesactivado(r.tipo)) return false;   /* fila 422 */
      var f = proxima(r);
      return f && f <= hoy;
    });
  }

  /* ---------- guardar y leer la lista ---------- */

  async function cargar() {
    var g = window.Gestor.carpetaGestor();
    if (!g) return;
    try {
      var leido = await Carpetas.leerJson(g, FICHERO);
      lista = (leido && leido.length) ? leido : [];
    } catch (e) {
      lista = [];
      U.aviso('No he podido leer los asuntos que se repiten: ' + U.mensajeDeError(e), 'malo');
    }
  }

  async function guardar() {
    var g = window.Gestor.carpetaGestor();
    if (!g) return;
    lista = await App.fusionarConDisco(FICHERO, lista, function (r) { return r.id; });
    /* fila 77, docs/DETALLES-DE-MANTENIMIENTO.md, punto 3: respeta un
       "Quitar" hecho desde el otro ordenador aunque este todavía lo
       tenga en memoria. No hace falta Borrados.revivir en la alta: el
       id de un recurrente nuevo siempre es fresco ('r' + Date.now()),
       nunca reutiliza uno ya borrado. */
    lista = await Borrados.filtrarActivos(g, 'recurrentes', lista, function (r) { return r.id; });
    await Copias.guardar(g, FICHERO, lista);
  }

  /* ---------- crear el asunto que toca ---------- */

  /* El nombre se monta igual que los demás: la fecha del día en que se
     crea, el tipo, el año académico si el recurrente lo lleva, el texto
     libre y el tercero al final. */
  function nombreDe(r, fecha, numero) {
    /* El nombre corto del tipo (20-sep-2026, fila 79, apartado 4.9):
       `r.tipo` se queda con el nombre de siempre (es el que guarda el
       propio recurrente y el que se usa luego para crear el asunto,
       vía App.crearAsuntoDesdeRecurrente más abajo); solo el nombre de
       la carpeta pasa por Nombres.tipoParaCarpeta. */
    var tipoObj = (window.App && App.E && App.E.tipos || []).filter(function (t) { return t.tipo === r.tipo; })[0];
    return Nombres.montar({
      fecha: fecha,
      tipo: tipoObj ? Nombres.tipoParaCarpeta(tipoObj) : r.tipo,
      curso: r.curso || U.cursoDeFecha(fecha),
      grupo: '',
      descripcion: r.descripcion || '',
      tercero: r.tercero,
      numero: numero || '',   /* fila 239: estructura fija con el número del asunto */
      categoria: r.categoria
    });
  }

  async function crearUno(r) {
    var hoy = U.hoyIso();
    /* Fila 239: cada asunto nuevo lleva su número; se gasta al crearlo. */
    var numero = (await Numeros.reservar('asuntos', '')).numero;
    var nombre = nombreDe(r, hoy, numero);
    if (!nombre) throw new Error('el nombre sale vacío');

    var abiertos = window.Gestor.carpetaAbiertos();
    if (await Carpetas.existe(abiertos, nombre)) {
      throw new Error('ya hay un asunto abierto con ese nombre');
    }
    await Carpetas.crear(abiertos, nombre);

    var ficha = {
      estado: 'abierto', tipo: r.tipo, categoria: r.categoria,
      tercero: r.tercero, curso: r.curso || U.cursoDeFecha(hoy),
      grupo: '', descripcion: r.descripcion || '',
      numero: numero,   /* fila 239 */
      via: '', viaDato: '',
      recurrente: r.id,
      abiertoEl: U.ahora(), abiertoPor: window.Gestor.usuario()
    };
    if (r.plazo) ficha.limite = Plazos.sumarDias(hoy, r.plazo);
    /* Fila 864: lo que un tipo pone al nacer desde un asunto que se repite (los meses del absentismo, js/absentismo-meses.js). */
    for (var k = 0; k < alCrearFicha.length; k++) {
      try { await alCrearFicha[k](r, ficha, hoy); } catch (eFicha) { U.accesorio('El asunto se crea, pero no he podido ponerle sus datos de partida', eFicha); }
    }
    await window.Gestor.anotar(nombre, ficha);

    r.ultima = hoy;
    return nombre;
  }

  async function crearLosQueTocan() {
    var toca = pendientes();
    if (!toca.length) return;

    var hechos = 0, fallos = [], ultimo = '';
    for (var i = 0; i < toca.length; i++) {
      try {
        ultimo = await crearUno(toca[i]);
        hechos++;
      } catch (e) {
        fallos.push(toca[i].tipo + ' ' + toca[i].tercero + ': ' + U.mensajeDeError(e));
      }
    }
    await guardar();
    await window.Gestor.recargar();
    pintarPanel();
    pintarTabla();

    if (fallos.length) {
      U.aviso('Creados ' + hechos + '. No se han podido crear ' + fallos.length + '.', 'malo');
    } else {
      U.aviso(hechos === 1 ? 'Asunto creado.' : hechos + ' asuntos creados.', 'bueno');
      /* Fila 119: uno solo, se abre su ficha; varios de golpe, no se abre nada. */
      if (toca.length === 1 && hechos === 1 && window.Navegacion) Navegacion.abrirAbierto(ultimo);
    }
  }

  /* ---------- el trozo de la franja de avisos ----------

     Fila 193, apartado 1: ya no pinta su propia caja. Un solo trozo
     ("recurrentes") en js/avisos-linea.js; pulsarlo hace lo que hacía
     el botón principal de antes, "Crear los N", con guarda para no
     lanzar una segunda creación mientras la primera todavía está en
     marcha (antes lo hacía deshabilitando el propio botón). Fila 292:
     pulsarlo abre un cuadro con la lista, «Crear N asuntos» y «Cancelar»;
     ya no los crea sin avisar. */

  var creandoDesdeLaLinea = false;

  function pintarPanel() {
    if (!window.AvisosLinea) return;
    var toca = pendientes();
    var texto = toca.length
      ? (toca.length === 1 ? '1 asunto que se repite toca crearlo' : toca.length + ' asuntos que se repiten toca crearlos')
      : '';
    AvisosLinea.registrar('recurrentes', texto, false, function () {
      if (creandoDesdeLaLinea) return;
      creandoDesdeLaLinea = true;
      /* Fila 292 (docs/PROBLEMAS-QUE-SE-PUEDEN-ARREGLAR.md, 5): primero se dice qué se va a crear. */
      var lista = pendientes();
      if (!lista.length) { creandoDesdeLaLinea = false; return; }
      U.preguntar(lista.length === 1 ? 'Crear 1 asunto' : 'Crear ' + lista.length + ' asuntos',
        '<p>Estos asuntos se repiten y les toca crearse ahora:</p><ul class="recurrentes-lista">' +
        lista.map(function (r) { return '<li>' + U.escapar(r.tipo + ' · ' + r.tercero) + '</li>'; }).join('') + '</ul>',
        lista.length === 1 ? 'Crear 1 asunto' : 'Crear ' + lista.length + ' asuntos')
        .then(function (ok) { return ok ? crearLosQueTocan() : null; })
        .finally(function () { creandoDesdeLaLinea = false; });
    });
  }

  /* ---------- la tabla de Ajustes ----------

     `filaDeRecurrente` es la misma fila tanto para esta tabla (que ya
     no tiene sitio en el HTML, pero se deja funcionando por si algún
     módulo la sigue llamando) como para la lista filtrada por tipo que
     pinta la sección "Se repite" de la pantalla de un tipo (17-sep-
     2026, fila 39, js/ajustes-tipo.js): una sola función, para no
     acabar con dos filas que hacen lo mismo. `alRefrescar` son las
     funciones a llamar después de parar/quitar uno, además de
     `pintarPanel` (que siempre hay que refrescar). */

  function hoyLocal() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function filaDeRecurrente(r, alRefrescar) {
    var f = document.createElement('div');
    f.className = 'fila-tipo';

    var cuando = proxima(r);
    var pie = textoPeriodo(r.periodo) +
      (r.periodo === 'anual' && r.mes ? ' en ' + MESES[parseInt(r.mes, 10) - 1] : '') +
      ', día ' + (r.dia || 1) +
      (!r.ultima && cuando && cuando < hoyLocal()
        ? '  ·  toca desde el ' + Plazos.legible(fechaIso(cuando))
        : '  ·  siguiente: ' + (cuando ? Plazos.legible(fechaIso(cuando)) : '—')) +
      (r.ultima ? '  ·  última vez: ' + Plazos.legible(r.ultima) : '  ·  nunca creado');

    f.innerHTML = '<span class="nombre-tipo">' +
      U.escapar(r.tipo + '  ·  ' + r.tercero) + '</span>' +
      '<span class="suave recurrente-pie">' + U.escapar(pie) + '</span>';

    function refrescarTodo() {
      pintarPanel();
      (alRefrescar || []).forEach(function (fn) { fn(); });
    }

    var parar = document.createElement('button');
    parar.className = 'boton' + (r.parado ? '' : ' boton-marcado');
    parar.textContent = r.parado ? 'Parado' : 'Activo';
    parar.title = r.parado ? 'Volver a activarlo' : 'Dejarlo en pausa sin borrarlo';
    parar.onclick = async function () {
      r.parado = !r.parado;
      await guardar();
      refrescarTodo();
    };
    f.appendChild(parar);

    var quitar = document.createElement('button');
    quitar.className = 'boton boton-peligro';
    quitar.textContent = 'Quitar';
    quitar.onclick = async function () {
      var ok = await U.preguntar('Quitar el asunto recurrente',
        '<p>Se quita <strong>' + U.escapar(r.tipo + ' · ' + r.tercero) + '</strong> ' +
        'de la lista de los que se repiten.</p>' +
        '<p class="nota">Las carpetas que ya se crearon no se tocan.</p>', 'Quitar');
      if (!ok) return;
      lista = lista.filter(function (x) { return x.id !== r.id; });
      var g = window.Gestor.carpetaGestor();
      if (g) await Borrados.marcar(g, 'recurrentes', r.id);
      await guardar();
      refrescarTodo();
      U.aviso('Quitado de la lista.', 'bueno');
    };
    f.appendChild(quitar);

    return f;
  }

  function pintarTabla() {
    var caja = $('tabla-recurrentes');
    if (!caja) return;
    caja.innerHTML = '';
    if (!lista.length) {
      caja.innerHTML = '<div class="vacio">Todavía no hay ningún asunto recurrente.</div>';
      return;
    }
    lista.forEach(function (r) { caja.appendChild(filaDeRecurrente(r, [pintarTabla])); });
  }

  /* ---------- la sección "Se repite" de la pantalla de un tipo ----------

     Solo las filas de ESE tipo, más un botón para añadir uno nuevo ya
     con el tipo puesto (17-sep-2026, fila 39). Varias filas si son
     varios terceros, como pide la ficha del encargo. */
  function pintarEnContenedor(contenedor, filtroTipo) {
    if (!contenedor) return;
    var deEsteTipo = lista.filter(function (r) { return r.tipo === filtroTipo; });

    var caja = document.createElement('div');
    caja.className = 'lista';
    if (tipoDesactivado(filtroTipo)) {
      var parado = document.createElement('p');
      parado.className = 'nota recurrente-tipo-parado';
      parado.textContent = 'Parado porque el tipo está desactivado.';
      caja.appendChild(parado);
    }
    if (!deEsteTipo.length) {
      caja.insertAdjacentHTML('beforeend', '<div class="vacio">Todavía no se repite ningún asunto de este tipo.</div>');
    } else {
      deEsteTipo.forEach(function (r) {
        caja.appendChild(filaDeRecurrente(r, [function () { pintarEnContenedor(contenedor, filtroTipo); }]));
      });
    }

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton';
    boton.style.marginTop = '8px';
    boton.textContent = '+ Añadir uno';
    boton.onclick = function () {
      alta(filtroTipo, function () { pintarEnContenedor(contenedor, filtroTipo); });
    };

    contenedor.innerHTML = '';
    contenedor.appendChild(caja);
    contenedor.appendChild(boton);
  }

  /* ---------- alta de un recurrente ---------- */

  /* `tipoPreset`: desde la sección "Se repite" de la pantalla de un
     tipo (js/ajustes-tipo.js) se abre ya con ese tipo elegido, para no
     tener que buscarlo en el desplegable. `alGuardar` se llama además
     de `pintarTabla`/`pintarPanel` cuando se guarda, para que esa
     sección se repinte con la fila nueva. */
  async function alta(tipoPreset, alGuardar, previo) {
    previo = previo || {};
    /* Fila 422: sin los desactivados, salvo el que llega ya elegido desde su pantalla de Ajustes. */
    var tipos = window.Gestor.tipos().filter(function (t) { return !t.desactivado || t.tipo === tipoPreset; });
    if (!tipos.length) {
      U.aviso('Primero hacen falta tipos de asunto, aquí mismo en Ajustes.', 'malo');
      return;
    }

    var opciones = '';
    Nombres.CATEGORIAS.forEach(function (cat) {
      var deEsta = tipos.filter(function (t) { return t.categoria === cat; });
      if (!deEsta.length) return;
      opciones += '<optgroup label="' + cat + '">' +
        deEsta.map(function (t) {
          return '<option value="' + U.escapar(t.tipo) + '">' + U.escapar(t.tipo) + '</option>';
        }).join('') + '</optgroup>';
    });

    var meses = MESES.map(function (m, i) {
      return '<option value="' + (i + 1) + '">' + m + '</option>';
    }).join('');

    var promesa = U.preguntar('Asunto que se repite',
      '<p class="explica">La aplicación avisará cuando toque. La carpeta no se crea ' +
      'sola: se crea cuando pulses el botón del aviso.</p>' +
      '<label class="etiqueta">Tipo de asunto</label>' +
      '<select id="rec-tipo" class="campo">' + opciones + '</select>' +
      '<label class="etiqueta">Tercero</label>' +
      '<div id="rec-tercero-sitio"></div>' +   /* fila 746: se elige, ya no se escribe */
      '<label class="etiqueta">Descripción corta <span class="suave">(opcional)</span></label>' +
      '<input id="rec-descripcion" class="campo">' +
      '<div class="dos-columnas">' +
        '<div><label class="etiqueta">Cada cuánto</label>' +
        '<select id="rec-periodo" class="campo">' +
        PERIODOS.map(function (p) {
          return '<option value="' + p.clave + '">' + p.texto + '</option>';
        }).join('') + '</select></div>' +
        '<div><label class="etiqueta">Día del mes</label>' +
        '<input id="rec-dia" type="number" min="1" max="31" class="campo" value="1"></div>' +
      '</div>' +
      '<div id="rec-bloque-mes" class="oculto">' +
        '<label class="etiqueta">Mes</label>' +
        '<select id="rec-mes" class="campo">' + meses + '</select>' +
      '</div>' +
      '<label class="etiqueta">Días de plazo <span class="suave">(opcional)</span></label>' +
      '<input id="rec-plazo" type="number" min="0" class="campo" placeholder="En blanco, sin fecha límite">' +
      '<div class="vista-previa">' +
        '<div class="vista-rotulo">Se llamará, si se creara hoy</div>' +
        '<div id="rec-vista" class="vista-nombre"></div>' +
      '</div>', 'Guardar');

    /* Fila 746: el tercero elegido. Con el tipo se cambian las clases que se pueden elegir. */
    var elegido = previo.elegido || null;
    var pedidoAlta = null;
    function pintarTercero() {
      var t = tipos.filter(function (x) { return x.tipo === $('rec-tipo').value; })[0];
      elegido = RecurrenteTercero.montar($('rec-tercero-sitio'), {
        tipo: t, elegido: elegido,
        alCambiar: function (e) { elegido = e; refrescar(); },
        alPedirAlta: function (categoria, texto) {
          /* Un solo cuadro a la vez: se cierra este, se da de alta y se vuelve a abrir como estaba. */
          pedidoAlta = { categoria: categoria, texto: texto };
          $('cuadro-cancelar').click();
        }
      });
    }

    function refrescar() {
      var esAnual = $('rec-periodo').value === 'anual';
      $('rec-bloque-mes').classList.toggle('oculto', !esAnual);
      $('rec-vista').textContent = nombreDe({
        tipo: $('rec-tipo').value,
        tercero: elegido ? elegido.tercero : '',
        descripcion: $('rec-descripcion').value.trim()
      }, U.hoyIso());
    }

    if (tipoPreset && tipos.some(function (t) { return t.tipo === tipoPreset; })) {
      $('rec-tipo').value = tipoPreset;
    }

    ['rec-tipo', 'rec-descripcion', 'rec-periodo']
      .forEach(function (id) { $(id).oninput = refrescar; $(id).onchange = refrescar; });
    $('rec-tipo').onchange = function () { pintarTercero(); refrescar(); };
    if (previo.descripcion) $('rec-descripcion').value = previo.descripcion;
    if (previo.periodo) $('rec-periodo').value = previo.periodo;
    if (previo.dia) $('rec-dia').value = previo.dia;
    if (previo.mes) $('rec-mes').value = previo.mes;
    if (previo.plazo) $('rec-plazo').value = previo.plazo;
    pintarTercero();
    refrescar();

    /* Con el cuadro cerrado, se guarda lo escrito, se da de alta y se vuelve a abrir. */
    function conLoEscrito() {
      return { tipo: $('rec-tipo').value, descripcion: $('rec-descripcion').value, periodo: $('rec-periodo').value,
               dia: $('rec-dia').value, mes: $('rec-mes').value, plazo: $('rec-plazo').value };
    }
    var escrito = null;
    $('cuadro-cancelar').addEventListener('click', function () { if (pedidoAlta) escrito = conLoEscrito(); }, { once: true });

    var ok = await promesa;
    if (!ok) {
      if (!pedidoAlta) return;
      var nuevo = await RecurrenteTercero.darDeAlta(pedidoAlta.categoria, pedidoAlta.texto);
      escrito.elegido = nuevo || elegido;
      return alta(escrito.tipo, alGuardar, escrito);
    }

    if (!elegido) { U.aviso('Hace falta el tercero: va siempre al final del nombre.', 'malo'); return; }
    var tercero = elegido.tercero;

    var tipo = $('rec-tipo').value;
    var plazo = parseInt($('rec-plazo').value, 10);

    lista.push({
      id: 'r' + Date.now(),
      tipo: tipo,
      categoria: elegido.categoria,
      tercero: tercero,
      descripcion: $('rec-descripcion').value.trim(),
      periodo: $('rec-periodo').value,
      dia: parseInt($('rec-dia').value, 10) || 1,
      mes: $('rec-periodo').value === 'anual' ? parseInt($('rec-mes').value, 10) : null,
      plazo: (!isNaN(plazo) && plazo > 0) ? plazo : null,
      ultima: '',
      desde: U.hoyIso(),   /* fila 863: de aquí se cuenta la primera fecha */
      parado: false
    });

    await guardar();
    pintarTabla();
    pintarPanel();
    if (typeof alGuardar === 'function') alGuardar();
    U.aviso('Asunto recurrente guardado.', 'bueno');
  }

  /* ---------- arranque ---------- */

  async function arrancar() {
    if (!window.Gestor || !window.Gestor.carpetaGestor()) return;
    yaLeido = true;
    await cargar();
    pintarTabla();
    pintarPanel();
  }

  function enganchar() {
    if (!window.Gestor) return;
    var boton = $('btn-anadir-recurrente');
    if (boton) boton.onclick = function () { alta(); };

    /* La primera vez que la aplicación pinta la lista de asuntos ya hay
       carpetas abiertas, que es cuando se puede leer _GESTOR. */
    window.Gestor.alRefrescar.push(function () {
      if (!yaLeido && window.Gestor.carpetaGestor()) arrancar();
      else pintarPanel();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enganchar);
  } else {
    enganchar();
  }

  /* Público, para la sección "Se repite" de la pantalla de un tipo
     (17-sep-2026, fila 39, js/ajustes-tipo.js). */
  /* Fila 422 (js/tipos-desactivar.js): cuántos asuntos que se repiten de
     este tipo están en marcha, y qué hacer al volver a activar el tipo. */
  async function contarDeTipo(nombre) {
    if (!yaLeido) await cargar();
    return lista.filter(function (r) { return r.tipo === nombre && !r.parado; }).length;
  }

  async function alActivarTipo(nombre) {
    if (!yaLeido) await cargar();
    var propios = lista.filter(function (r) { return r.tipo === nombre; });
    if (!propios.length) return;
    var hoy = fechaIso(new Date());
    propios.forEach(function (r) { r.noAntesDe = hoy; });
    await guardar();
    pintarPanel();
  }

  window.Recurrentes = {
    pintarEnContenedor: pintarEnContenedor,
    contarDeTipo: contarDeTipo,
    alActivarTipo: alActivarTipo,
    alta: alta,
    alCrearFicha: alCrearFicha,
    /* para pruebas/recurrentes.mjs (fila 69, docs/PRUEBAS-QUE-FALTAN.md, 2.3;
       fila 75, docs/HUECOS-ENCONTRADOS-FILA-69.md, 2) */
    _cargar: cargar,
    _pendientes: pendientes,
    _proxima: proxima,
    _crearLosQueTocan: crearLosQueTocan,
    _pintarPanel: pintarPanel,
    _cerradoHoy: cerradoHoy,
    _cerrarPorHoy: cerrarPorHoy
  };
})();
