/* ============================================================
   aula-aviso-pantalla.js — «Crear varios desde una lista» en «Nuevo asunto», solo con el tipo
   «EXPULSIÓN AULA CONVIVENCIA» (fila 724; rehecha en la fila 1036, 21-dic-2026,
   docs/1036-LEER-CUALQUIER-REDACCION-DEL-AULA.md).

   Se pega un texto (el aviso de la intranet o un correo de Jefatura, con cualquier redacción) y se lee:
   a la izquierda el texto entero con los nombres señalados; a la derecha una fila por alumno con lo que se
   ha entendido y la frase de la que sale. Lo que no se entiende, o no cuadra, sale en amarillo, sin marcar.
   «Crear» hace un asunto por fila marcada por el MISMO camino que «Nuevo asunto» (App.nuevoAsuntoCon y
   App.crearAsuntoDelFormulario), uno detrás de otro. No se crea nada sin pulsar.

   Entrada reutilizable (la usa la fila 1037, los correos de Jefatura):
     AulaAvisoPantalla.abrir({ texto, fecha, origen, alTerminar })
   `fecha`: el día del texto (AAAA-MM-DD, de ahí el año). `origen`: cómo se llama el texto en la pantalla
   («El texto», «El correo»). `alTerminar({ creadas, cambiadas, pendientes })`: al cerrar, cada una con
   { persona, frase, desde, dias, asunto }.
   Lee con js/aula-aviso-leer.js; las filas se pintan con js/aula-aviso-filas.js.
   ============================================================ */
var AulaAvisoPantalla = (function () {

  var TIPO = { nombre: 'EXPULSIÓN AULA CONVIVENCIA', alias: ['EXPULSIÓN AULA CONVICENCIA', 'EXPULSIÓN CASA'] };
  var AF = AulaAvisoFilas;
  var sitio = null, panel = null, filas = [], texto = '', ajustes = {}, lista = [], cx = null, opciones = {}, leido = null, trabajando = false, cerradas = {};

  function tipoAula() { return window.AulaConvivencia ? AulaConvivencia.buscarTipo(TIPO) : null; }
  function e(t) { return U.escapar(String(t)); }
  function nombrePersona(p) { return AulaNombres.nombreDe(p); }

  /* ---------- leer ---------- */

  async function datosPropios() {
    var campos = await Campos.leer(App.E.gestor);
    var buscar = function (nombre) { return (campos.propios || []).filter(function (p) { return U.normalizar(p.nombre) === nombre; })[0]; };
    return { primer: buscar('primer dia'), dias: buscar('dias lectivos') };
  }

  async function existentes() {
    var tipo = tipoAula(), d = await datosPropios();
    var clave = d.primer ? Campos.claveDeCampo({ origen: 'propio', id: d.primer.id }) : '';
    cerradas = await AF.cerradosDe(tipo);
    return { abiertos: function () { return AF.abiertosDe(tipo, clave); }, clave: clave };
  }

  function contexto(ex) { return { ajustes: ajustes, existentes: AF.unir(ex.abiertos(), cerradas) }; }

  async function reconocer() {
    var caja = panel.querySelector('#aa-resultado');
    texto = panel.querySelector('#aa-texto').value;
    if (!texto.trim()) { caja.innerHTML = '<div class="explica">Pega primero el texto.</div>'; return; }
    caja.innerHTML = '<div class="explica">Leyendo…</div>';
    try { lista = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || []; } catch (e1) { lista = []; }
    try { ajustes = ((await Hitos.leer()) || {}).ajustes || {}; } catch (e2) { ajustes = {}; }
    var ex = await existentes();
    leido = AulaAviso.leer(texto, { lista: lista, ajustes: ajustes, referencia: opciones.fecha || '' });
    filas = leido.filas;
    cx = contexto(ex); cx.ex = ex;
    filas.forEach(function (f) { AF.evaluar(f, cx); f.marcada = f.listo; });
    panel.classList.add('aa-leido');
    pintar();
  }

  /* ---------- pintar ---------- */

  function encontrados() { return filas.filter(function (f) { return f.persona; }).length; }

  function pintar() {
    var caja = panel.querySelector('#aa-resultado');
    panel.querySelector('#aa-texto-leido').innerHTML = AF.htmlTexto(texto, filas);
    if (!filas.length) { caja.innerHTML = '<div class="explica">No he encontrado ningún alumno en el texto.</div>'; return; }
    var n = encontrados(), esp = leido.esperados;
    var cuenta = 'Alumnos encontrados: ' + n;
    var dudoso = esp && esp !== n;
    if (dudoso) cuenta += n < esp ? ' de los ' + esp + ' que dice el texto' : ' (el texto dice ' + esp + ')';
    var marcadas = filas.filter(function (f) { return f.marcada; }).length;
    caja.innerHTML = '<div class="aa-contados' + (dudoso ? ' aa-ambar' : '') + '">' + e(cuenta) + '</div>' +
      filas.map(AF.htmlFila).join('') +
      '<div class="lp-fila"><button type="button" class="boton" id="aa-anadir">+ Añadir un alumno</button></div>' +
      '<div class="lp-pie"><button type="button" class="boton" id="aa-cerrar-pie">Cancelar</button> ' +
      '<button type="button" class="boton boton-principal" id="aa-crear"' + (marcadas ? '' : ' disabled') + '>' +
      (marcadas === 1 ? 'Crear 1 asunto' : 'Crear ' + marcadas + ' asuntos') + '</button></div>';
    Array.prototype.forEach.call(caja.querySelectorAll('.aa-fila'), function (el) { enganchar(el, filas[+el.dataset.i]); });
    caja.querySelector('#aa-crear').onclick = function () { return U.mientrasGuarda(caja.querySelector('#aa-crear'), crear); };
    caja.querySelector('#aa-cerrar-pie').onclick = cerrar;
    caja.querySelector('#aa-anadir').onclick = anadir;
  }

  function revisarTodo(f) { AF.evaluar(f, cx); f.marcada = f.listo; pintar(); }

  function elegirPersona(f, p) {
    f.persona = p; f.candidatas = []; f.buscando = false;
    f.avisos = f.avisos.filter(function (a) { return a.tipo !== 'alumno'; });
    revisarTodo(f);
  }

  function anadir() {
    filas.push({ persona: null, candidatas: [], mencion: null, texto: 'Alumno nuevo', frase: 'Añadido a mano', grupo: '', desde: '', hasta: '', dias: '', diasEscritos: 0,
      seguidos: true, avisos: [], marcada: false, ya: false, listo: false, buscando: true, orden: 1e9 });
    AF.evaluar(filas[filas.length - 1], cx);
    pintar();
  }

  function enganchar(el, f) {
    el.querySelector('.aa-marca').onchange = function (ev) { f.marcada = ev.target.checked; pintar(); };
    /* Corregir a mano un dato borra los avisos de fechas: quien lo corrige decide. */
    function corregido() {
      f.avisos = f.avisos.filter(function (a) { return ['semana', 'dias', 'sueltos'].indexOf(a.tipo) === -1; });
      f.seguidos = true; f.cercanoOk = false;
      revisarTodo(f);
    }
    el.querySelector('.aa-desde').onchange = function (ev) { f.desde = ev.target.value; f.hasta = f.desde; f.dowDesde = f.dowHasta = ''; corregido(); };
    el.querySelector('.aa-dias').onchange = function (ev) { f.dias = ev.target.value.trim(); corregido(); };
    Array.prototype.forEach.call(el.querySelectorAll('.aa-opcion'), function (b) {
      b.onclick = function () {
        var a = f.avisos[+b.dataset.k], o = a.opciones[+b.dataset.j];
        if (o.elegir !== undefined) { if (f.candidatas[o.elegir]) elegirPersona(f, f.candidatas[o.elegir]); return; }
        if (o.cambiar) { cambiarFechas(f, o.cambiar); return; }
        if (o.aceptar === 'grupo') { f.grupoOk = true; revisarTodo(f); return; }
        if (o.aceptar === 'cercano') { f.cercanoOk = true; revisarTodo(f); return; }
        if (o.aceptar === 'sueltos') { f.avisos.splice(+b.dataset.k, 1); revisarTodo(f); return; }
        f.desde = o.desde; f.hasta = o.hasta || o.desde; f.dias = o.dias; f.dowDesde = f.dowHasta = ''; corregido();
      };
    });
    var otro = el.querySelector('.aa-otro');
    if (otro) otro.onclick = function () { f.buscando = true; pintar(); var q = panel.querySelector('.aa-fila[data-i="' + filas.indexOf(f) + '"] .aa-buscar-texto'); if (q) q.focus(); };
    var cand = el.querySelector('.aa-candidatos'), buscar = el.querySelector('.aa-buscar-texto');
    if (cand && buscar) {
      var rellenar = function (pers) {
        f.busqueda = pers;
        cand.innerHTML = '<option value="">' + (pers.length ? 'Elige…' : '—') + '</option>' + pers.map(function (p, k) {
          return '<option value="' + k + '">' + e(nombrePersona(p) + (p.unidad ? ' · ' + p.unidad : '')) + '</option>'; }).join('');
      };
      rellenar(f.busqueda || f.candidatas || []);
      cand.onchange = function () { if (cand.value !== '' && f.busqueda[+cand.value]) elegirPersona(f, f.busqueda[+cand.value]); };
      buscar.oninput = function () { rellenar(U.normalizar(buscar.value).length < 2 ? [] : Datos.buscar(lista.filter(function (p) { return p.matriculado; }), buscar.value, 8)); };
    }
  }

  /* ---------- «Cambiar sus fechas» ---------- */

  async function cambiarFechas(f, nombre) {
    var a = (App.E.listaAbiertos || []).filter(function (x) { return x.nombre === nombre; })[0];
    if (!a || !f.desde) return;
    var antesF = (a.ficha && a.ficha.campos) || (App.E.registro.asuntos[nombre] || {}).campos || {};
    var d = await datosPropios();
    var cambios = [['Primer día', 'fecha', f.desde, antesF[Campos.claveDeCampo({ origen: 'propio', id: d.primer.id })]],
                   ['Días lectivos', 'numero', String(f.dias), antesF[Campos.claveDeCampo({ origen: 'propio', id: d.dias.id })]]];
    try {
      for (var i = 0; i < cambios.length; i++) {
        var c = cambios[i], antes = c[3] && c[3].valor ? String(c[3].valor) : '';
        if (antes === c[2]) continue;
        var r = await DatosDelAsunto.guardar(a, c[0], c[2]);
        if (r && r.ok === false) { f.error = r.aviso || 'No he podido cambiar «' + c[0] + '».'; pintar(); return; }
        if (window.Notas) { try { await Notas.anadirAuto(a, c[0] + ': de ' + (antes ? CamposClases.mostrar(c[1], antes) : 'sin dato') + ' a ' + CamposClases.mostrar(c[1], c[2])); } catch (e1) { U.accesorio('Guardado, pero no he podido anotarlo en el registro', e1); } }
      }
      if (window.DatosDelAsuntoVista) DatosDelAsuntoVista.alGuardarAlgo(a);
      var docs = [];
      for (var k = 0; k < cambios.length; k++) { try { docs = docs.concat(await CambiarDato.documentosQueUsan(a, cambios[k][0])); } catch (e2) { /* sin aviso de documentos */ } }
      if (docs.length) {
        f.avisoNota = 'La nota de este asunto lleva las fechas antiguas.';
        try { await CambiarDato.avisarDeDocumentos(a, cambios[0][0]); } catch (e3) { U.accesorio('No he podido avisar de los documentos del asunto', e3); }
      }
    } catch (err) { f.error = 'No he podido cambiar las fechas: ' + U.mensajeDeError(err); pintar(); return; }
    f.hecha = 'Fechas cambiadas'; f.marcada = false; f.asuntoCambiado = nombre; f.error = ''; f.avisos = []; f.listo = false;
    pintar();
  }

  /* ---------- crear ---------- */

  function esperarCampos() {
    return new Promise(function (ok) {
      var t0 = Date.now();
      (function mirar() {
        var items = App.E.nuevo.configCampos || [];
        var pd = items.filter(function (x) { return U.normalizar(x.nombre) === 'primer dia'; })[0];
        var dl = items.filter(function (x) { return U.normalizar(x.nombre) === 'dias lectivos'; })[0];
        if ((pd && dl) || Date.now() - t0 > 3000) return ok(pd && dl ? { pd: pd, dl: dl } : null);
        setTimeout(mirar, 40);
      })();
    });
  }

  /* El asunto recién creado de esta persona con ese primer día, comprobado por su nombre; undefined si no está. */
  function creadoDe(f, ex) {
    var tipo = tipoAula(), texto1 = App.textoTercero(f.persona);
    return (App.E.listaAbiertos || []).filter(function (a) {
      var ficha = a.ficha || (App.E.registro.asuntos || {})[a.nombre] || {};
      return AF.nombresDelTipo(tipo).indexOf(U.normalizar(ficha.tipo)) !== -1 && ficha.tercero === texto1 &&
        ficha.campos && ficha.campos[ex.clave] && ficha.campos[ex.clave].valor === f.desde;
    })[0];
  }

  async function crearUna(f, tipo, ex) {
    App.nuevoAsuntoCon({ tipo: tipo.tipo, tercero: f.persona });
    var c = await esperarCampos();
    if (!c) throw new Error('el tipo aún no pide «Primer día» y «Días lectivos»');
    c.pd.entradaEl.value = f.desde;
    c.dl.entradaEl.value = String(f.dias);
    await App.crearAsuntoDelFormulario();
    var a = creadoDe(f, ex);
    if (!a) throw new Error('no se ha creado el asunto de ' + nombrePersona(f.persona));
    return a;
  }

  async function crear() {
    var tipo = tipoAula();
    if (!tipo || trabajando) return;
    trabajando = true;
    /* El documento suelto y el correo de la bandeja que esperan asunto no son de ningún alumno: se apartan y se devuelven. */
    var docSuelto = App.E.pendiente, correo = window.BandejaNucleo ? BandejaNucleo.pendiente() : null;
    App.E.pendiente = null; if (window.BandejaNucleo) BandejaNucleo.ponerPendiente(null);
    var hechos = 0, fallos = 0;
    try {
      var ex = await existentes();   /* otra persona pudo crear alguno mientras tanto */
      cx = contexto(ex); cx.ex = ex;
      var marcadas = filas.filter(function (f) { return f.marcada && f.listo; });
      for (var i = 0; i < marcadas.length; i++) {
        var f = marcadas[i];
        cx.existentes = AF.unir(ex.abiertos(), cerradas);
        AF.evaluar(f, cx);
        if (!f.listo) { f.error = 'Ya no se puede crear: míralo de nuevo.'; fallos++; continue; }
        f.error = '';
        try {
          var a = await crearUna(f, tipo, ex);
          f.hecha = 'Creado'; f.marcada = false; f.asuntoCreado = a.nombre; hechos++;
        } catch (err) { f.error = 'No se ha creado: ' + U.mensajeDeError(err); fallos++; }
      }
    } finally {
      trabajando = false;
      if (docSuelto) { App.E.pendiente = docSuelto; try { App.pintarPendiente(); } catch (e1) { /* sin aviso */ } }
      if (correo && window.BandejaNucleo) BandejaNucleo.ponerPendiente(correo);
    }
    if (hechos) U.aviso(hechos === 1 ? 'Asunto creado.' : 'Asuntos creados: ' + hechos + '.', 'bueno');
    if (!fallos && panel) {
      var quedan = filas.some(function (x) { return !x.hecha && x.marcada; });
      if (!quedan) { cerrar(); try { App.ir('abiertos'); } catch (e2) { /* la lista ya está */ } return; }
    }
    if (panel) { filas.forEach(function (x) { if (!x.hecha) AF.evaluar(x, cx); }); pintar(); }
  }

  /* ---------- el cuadro y el botón ---------- */

  function resumen() {
    function datos(f) { return { persona: f.persona, frase: f.frase, desde: f.desde, dias: f.dias, asunto: f.asuntoCreado || f.asuntoCambiado || '' }; }
    return {
      creadas: filas.filter(function (f) { return f.hecha === 'Creado'; }).map(datos),
      cambiadas: filas.filter(function (f) { return f.hecha === 'Fechas cambiadas'; }).map(datos),
      pendientes: filas.filter(function (f) { return !f.hecha; }).map(datos),
      /* Fila 1037: todas atendidas (creadas, con las fechas cambiadas o que ya existían): el correo ya no tiene nada por hacer. */
      todas: filas.length > 0 && filas.every(function (f) { return f.hecha || f.ya; })
    };
  }

  function cerrar() {
    if (!panel) return;
    var al = opciones.alTerminar, r = resumen();
    if (panel.parentNode) panel.parentNode.removeChild(panel);
    panel = null; filas = []; opciones = {}; texto = ''; leido = null;
    if (al) { try { al(r); } catch (err) { U.accesorio('No he podido avisar de lo que se hizo con el texto', err); } }
  }

  function abrir(op) {
    if (panel || (window.SoloConsulta && SoloConsulta.activo())) return;
    opciones = op || {};
    panel = document.createElement('div');
    panel.className = 'aa-pantalla';
    panel.innerHTML =
      '<div class="aa-caja"><div class="aa-barra"><h2>Crear varios asuntos del aula de convivencia</h2><button type="button" class="boton" id="aa-cancelar">Cancelar</button></div>' +
      '<div class="aa-columnas"><section class="aa-izq"><h3>' + e(opciones.origen || 'El texto') + '</h3>' +
      '<label class="etiqueta aa-pegar" for="aa-texto">Pega aquí el texto entero: el aviso de la intranet o el correo de Jefatura.</label>' +
      '<textarea id="aa-texto" class="campo aa-area" rows="12" spellcheck="false"></textarea>' +
      '<div id="aa-texto-leido" class="aa-texto-leido"></div>' +
      '<div class="lp-fila"><button type="button" class="boton boton-principal" id="aa-leer">Leer</button> ' +
      '<button type="button" class="boton aa-editar" id="aa-editar">Cambiar el texto</button></div></section>' +
      '<section class="aa-der"><div id="aa-resultado"><div class="explica">Aquí saldrá una fila por cada alumno que encuentre.</div></div></section></div></div>';
    document.body.appendChild(panel);
    panel.querySelector('#aa-leer').onclick = reconocer;
    panel.querySelector('#aa-cancelar').onclick = cerrar;
    panel.querySelector('#aa-editar').onclick = function () { panel.classList.remove('aa-leido'); panel.querySelector('#aa-texto').focus(); };
    if (opciones.texto) { panel.querySelector('#aa-texto').value = opciones.texto; reconocer(); }
    else panel.querySelector('#aa-texto').focus();
  }

  function montar() {
    if (sitio) return true;
    var antes = document.querySelector('.vista-previa-nuevo');
    if (!antes || !antes.parentNode) return false;
    sitio = document.createElement('div');
    sitio.id = 'aula-aviso-sitio';
    sitio.className = 'aa-sitio oculto';
    sitio.innerHTML = '<button type="button" class="boton" id="aa-abrir">Crear varios desde una lista</button>';
    antes.parentNode.insertBefore(sitio, antes);
    sitio.querySelector('#aa-abrir').onclick = function () { abrir({}); };
    return true;
  }

  /* Cada vez que se repinta «Nuevo asunto»: el botón solo con este tipo y fuera de solo consulta. */
  function alRefrescar() {
    if (!montar()) return;
    var tipo = tipoAula();
    var ver = !!(tipo && App.E.nuevo && App.E.nuevo.tipo === tipo.tipo && !(window.SoloConsulta && SoloConsulta.activo()));
    sitio.classList.toggle('oculto', !ver);
  }

  var refrescar = App.refrescarVista;
  App.refrescarVista = function () { var r = refrescar.apply(this, arguments); try { alRefrescar(); } catch (err) { /* el botón no es esencial */ } return r; };

  return { abrir: abrir, alRefrescar: alRefrescar, tipoAula: tipoAula, _filas: function () { return filas; } };
})();
window.AulaAvisoPantalla = AulaAvisoPantalla;
