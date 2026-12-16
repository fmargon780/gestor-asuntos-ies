/* ============================================================
   abrir-asunto-siguiente.js — la acción «Abrir otro asunto» de una tarea de la guía (fila 964, docs/964-ABRIR-EL-ASUNTO-SIGUIENTE.md; tema 946).

   Una tarea de la guía con la acción `abrirAsunto` lleva `ayuda: { tipo: 'abrirAsunto', tipoNuevo }` (`tipoNuevo`: el nombre del tipo del asunto que viene después).
   En el asunto, la tarea sin hacer ofrece «Abrir el asunto»: abre «Nuevo asunto» con la fecha de hoy, ese tipo y la misma persona (sin persona si el tipo
   no admite su clase). `App.E.nuevo.origenSiguiente = { nombre, numero, hito, tarea, campos }` es el origen: lo lleva `App.nuevoAsuntoCon`.
   - Los datos que los dos tipos tienen con la misma clave salen escritos con el valor del primero y un aviso ámbar «Viene de …: revísalo» con «Está bien».
   - Al crear el asunto (gancho `Gestor.alCrearAsunto`) quedan unidos POR NÚMERO de asunto: `ficha.sigueEn: [numero]` en el primero y `ficha.vieneDe: numero` en el
     nuevo (un asunto antiguo sin número guarda su nombre, y `alMoverAsunto` lo pone al día si se renombra). La tarea queda hecha con «Abierto <TIPO> <nº> · fecha · quién».
   - Con un asunto abierto igual, el recuadro de «Nuevo asunto» ofrece «Unir con ese» (`unirCon`): no crea nada y une los dos.
   - La cabecera de la ficha enseña «Sigue en: …» y «Viene de: …» (`pintarLineas`); cada uno se pulsa y lleva al otro, también al archivado.
   - Si el asunto unido ya no existe (papelera), la línea desaparece y la tarea vuelve a sin hacer (`sincronizar`).
   ============================================================ */
var AbrirAsunto = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t || '')); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function quien() { return (window.Hitos && Hitos._guionInterno && Hitos._guionInterno.quien && Hitos._guionInterno.quien()) || (window.App && App.E && App.E.usuario) || ''; }
  function fechaLarga(iso) { return window.TareaHecha ? TareaHecha.fechaLarga(iso) : String(iso || '').slice(0, 10); }
  function fichaDe(a) { return (a && a.ficha) || (App.E.registro && App.E.registro.asuntos && App.E.registro.asuntos[a && a.nombre]) || {}; }
  function numeroDe(a) { return fichaDe(a).numero || (a && a.leido && a.leido.numero) || ''; }
  function tipoDe(a) { return fichaDe(a).tipo || (a && a.leido && a.leido.tipo) || ''; }
  function nombreDeLaLista(nombre) { return (App.E.listaAbiertos || []).filter(function (x) { return x.nombre === nombre; })[0] || null; }
  function etiqueta(tipo, numero) { return (tipo ? tipo + ' ' : '') + numero; }
  function elTipo(nombre) { return (App.E.tipos || []).filter(function (t) { return t.tipo === nombre; })[0] || null; }

  /* ---------- el panel de la guía: «¿De qué tipo es el asunto nuevo?» ---------- */

  function preguntaHTML(gid, h, ay) {
    var tipos = (App.E.tipos || []).slice().sort(function (x, y) { return norm(x.tipo) < norm(y.tipo) ? -1 : 1; });
    var ops = tipos.map(function (t) {
      return '<label class="ay-op" data-ay-busca-t="' + esc(norm(t.tipo)) + '"><input type="radio" name="ay-q-' + esc(gid) + '-tipoNuevo" data-ay-q="tipoNuevo" value="' + esc(t.tipo) + '"' + (ay.tipoNuevo === t.tipo ? ' checked' : '') + '>' +
        '<span><b>' + esc(t.tipo) + '</b></span></label>';
    }).join('');
    return h + '<input type="text" class="campo ay-doc" data-ay-busca-tipo="1" placeholder="Escribe para buscar el tipo" aria-label="Buscar el tipo del asunto nuevo">' + ops;
  }

  /* Filtra los tipos del panel por lo escrito (sin tildes ni mayúsculas). */
  function enganchar(panel) {
    var campo = panel.querySelector('[data-ay-busca-tipo]');
    if (!campo) return;
    campo.oninput = function () {
      var t = norm(campo.value);
      Array.prototype.forEach.call(panel.querySelectorAll('[data-ay-busca-t]'), function (l) { l.style.display = !t || l.getAttribute('data-ay-busca-t').indexOf(t) !== -1 ? '' : 'none'; });
    };
  }

  /* Lo que falta para que la tarea funcione en este asunto: el tipo ya no existe. */
  function faltaDe(ay) {
    if (!ay || !ay.tipoNuevo) return '';
    return elTipo(ay.tipoNuevo) ? '' : 'el tipo del asunto nuevo («' + ay.tipoNuevo + '» ya no existe)';
  }

  function esGrupo(a) { return !!(window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a)); }

  /* ---------- buscar un asunto por su número ---------- */

  var indice = null, indiceEn = 0;
  async function leerIndice() {
    if (indice && Date.now() - indiceEn < 30000) return indice;
    try { var l = await Base.leer(); indice = (l && l.asuntos) || []; indiceEn = Date.now(); return indice; }
    catch (e) { return null; }
  }
  function olvidarIndice() { indice = null; }

  /* { abierto: true, a, tipo } · { archivado: true, nombre, tipo, categoria } · null (no está) · undefined (no se ha podido leer el ARCHIVO). */
  async function buscar(numero) {
    if (!numero) return null;
    var ab = (App.E.listaAbiertos || []).filter(function (x) { return numeroDe(x) === numero || x.nombre === numero; })[0];
    if (ab) return { abierto: true, a: ab, tipo: tipoDe(ab) };
    var cerrado = (App.E.listaArchivo || []).filter(function (x) { return x.nombre === numero || (numero && x.nombre.indexOf(numero) !== -1); })[0];
    if (cerrado) return { archivado: true, nombre: cerrado.nombre, tipo: (cerrado.leido && cerrado.leido.tipo) || '', categoria: '' };
    var ind = await leerIndice();
    if (!ind) return undefined;
    var f = ind.filter(function (x) { return (x.numero && x.numero === numero) || x.clave === numero || x.nombre === numero; })[0];
    return f ? { archivado: true, nombre: f.clave || f.nombre || '', tipo: f.tipo || '', categoria: f.categoria || '' } : null;
  }

  /* Pulsar «Sigue en» / «Viene de»: la ficha del otro (la del archivado, en solo consulta). */
  async function ir(numero) {
    var r = await buscar(numero);
    if (!r) { U.aviso('Ese asunto ya no está.', 'ambar'); return; }
    if (r.abierto) { if (!(window.Navegacion && Navegacion.abrirAbierto(r.a.nombre)) && App.abrirFicha) App.abrirFicha(r.a, 'abierto'); return; }
    try {
      var leido = Nombres.leer(r.nombre, App.E.tipos), tercero = leido && leido.resto ? Nombres.terceroDeResto(leido.resto) : '';
      var objeto = window.OtrosDelTercero && OtrosDelTercero.montarArchivado ? await OtrosDelTercero.montarArchivado(r.nombre, r.categoria || (leido && leido.categoria) || '', tercero) : null;
      if (objeto && App.abrirFicha) { App.abrirFicha(objeto, 'archivado'); return; }
    } catch (e) { /* se sigue con la búsqueda del ARCHIVO */ }
    App.ir('archivo');
    var campo = $('buscar-archivo');
    if (campo) campo.value = numero;
    if (App.E.listaArchivo && App.E.listaArchivo.length) App.pintarArchivo(); else if (App.verArchivo) App.verArchivo();
  }

  /* ---------- las líneas de la cabecera: «Sigue en» y «Viene de» ---------- */

  async function pintarLineas(caja, a) {
    if (!caja) return;
    var f = fichaDe(a), sigue = Array.isArray(f.sigueEn) ? f.sigueEn : [], viene = f.vieneDe || '';
    caja.dataset.para = a.nombre;
    if (!sigue.length && !viene) { caja.innerHTML = ''; return; }
    async function resolver(lista) {
      var s = [];
      for (var i = 0; i < lista.length; i++) { var r = await buscar(lista[i]); if (r !== null) s.push({ numero: lista[i], tipo: r ? r.tipo : '' }); }
      return s;
    }
    var s1 = await resolver(sigue), s2 = await resolver(viene ? [viene] : []);
    if (caja.dataset.para !== a.nombre || !caja.isConnected) return;
    function enlaces(l) { return l.map(function (x) { return '<button type="button" class="enlace" data-unido="' + esc(x.numero) + '">' + esc(etiqueta(x.tipo, x.numero)) + '</button>'; }).join(', '); }
    caja.innerHTML = (s1.length ? '<p class="nota ficha-unido">Sigue en: ' + enlaces(s1) + '</p>' : '') + (s2.length ? '<p class="nota ficha-unido">Viene de: ' + enlaces(s2) + '</p>' : '');
    Array.prototype.forEach.call(caja.querySelectorAll('[data-unido]'), function (b) { b.onclick = function () { ir(b.dataset.unido); }; });
  }

  /* ---------- el botón «Abrir el asunto» ---------- */

  async function buscarPersona(a) {
    var f = fichaDe(a), categoria = f.categoria || (a.leido && a.leido.categoria) || '', quien = f.tercero || (a.leido && a.leido.resto && Nombres.terceroDeResto(a.leido.resto)) || '';
    if (!categoria || !quien || !App.E.datos || esGrupo(a)) return null;
    var fuente = await Datos.cargar(App.E.datos, categoria);
    var lista = Datos.porNumeroDelTexto(fuente.lista, quien);   /* fila 997 */
    if (!lista.length) lista = Datos.buscar(fuente.lista, quien, 1);
    if (!lista.length) lista = Datos.buscar(fuente.lista, quien.replace(/[\s\d]+$/, ''), 1);
    if (!lista.length) lista = Datos.buscar(fuente.lista, String(quien).replace(/\s+\S*\d\S*\s*$/, '').trim(), 1);
    return lista.length ? Object.assign({}, lista[0], { categoria: lista[0].categoria || categoria }) : null;
  }

  async function abrir(a, h, g) {
    if (soloLectura() || esGrupo(a)) return;
    var ay = AyudasTarea.efectiva(g), tipo = ay && elTipo(ay.tipoNuevo);
    if (!tipo) { U.aviso('No encuentro el tipo «' + (ay && ay.tipoNuevo) + '».', 'ambar'); return; }
    var persona = null;
    try { persona = await buscarPersona(a); } catch (e) { persona = null; }
    var f = fichaDe(a);
    var origen = { nombre: a.nombre, numero: numeroDe(a), hito: h.id, tarea: g.id, campos: JSON.parse(JSON.stringify(f.campos || {})), tipo: tipoDe(a) };
    var op = { tipo: tipo.tipo, fecha: U.hoyIso(), origenSiguiente: origen };
    if (persona && App.tipoEncajaConTercero(tipo, persona)) op.tercero = persona;   /* un tipo que no admite su clase sale sin persona */
    App.nuevoAsuntoCon(op);
  }

  /* El origen de lo que se está abriendo en «Nuevo asunto», o null. */
  function deOrigen() { return (App.E && App.E.nuevo && App.E.nuevo.origenSiguiente) || null; }

  /* ---------- los datos comunes, en ámbar ---------- */

  /* Gancho de `App.alFijarTercero`: tras pintar los datos del tipo, los que el primer asunto también tiene salen escritos, cada uno con su aviso. */
  function alFijarTercero() {
    var o = deOrigen(), cont = $('campos-lista-nuevo'), items = (App.E.nuevo && App.E.nuevo.configCampos) || [];
    if (!o || !cont || !items.length) return;
    o.confirmados = o.confirmados || {};
    items.forEach(function (item, i) {
      var c = o.campos && o.campos[item.clave], v = c && c.valor != null ? String(c.valor) : '';
      if (!v || !cont.children[i]) return;
      item.valorInicial = v;
      var fila = App.filaCampoNuevo(item);
      cont.replaceChild(fila, cont.children[i]);
      if (o.confirmados[item.clave]) return;
      var aviso = document.createElement('div');
      aviso.className = 'campo-aviso-ambar origen-aviso';
      aviso.innerHTML = 'Viene de ' + esc(etiqueta(o.tipo, o.numero || o.nombre)) + ': revísalo <button type="button" class="boton boton-chico" data-origen-bien="1">Está bien</button>';
      fila.appendChild(aviso);
      function quitar() { o.confirmados[item.clave] = true; if (aviso.parentNode) aviso.parentNode.removeChild(aviso); }
      aviso.querySelector('[data-origen-bien]').onclick = quitar;
      item.entradaEl.addEventListener('input', quitar);
      item.entradaEl.addEventListener('change', quitar);
    });
  }

  /* ---------- unir y marcar ---------- */

  /* Une los dos asuntos y deja hecha la tarea del primero. `nuevo`: { nombre, numero, tipo }. */
  async function unir(o, nuevo) {
    var idNuevo = nuevo.numero || nuevo.nombre, idViejo = o.numero || o.nombre;
    await App.anotar(nuevo.nombre, { vieneDe: idViejo });
    await App.anotarLista(o.nombre, 'sigueEn', { anadir: [idNuevo] });
    var origen = nombreDeLaLista(o.nombre) || { nombre: o.nombre };
    var f = fichaDe(origen);
    if (f && Array.isArray(f.sigueEn) && f.sigueEn.indexOf(idNuevo) === -1) f.sigueEn.push(idNuevo);
    if (window.RegistroAsunto) {
      try { await RegistroAsunto.auto({ nombre: nuevo.nombre }, 'Viene de ' + etiqueta(o.tipo, idViejo)); } catch (e0) { /* accesorio */ }
    }
    await marcar(origen, o, idNuevo, etiqueta(nuevo.tipo, idNuevo));
  }

  async function marcar(origen, o, idNuevo, texto) {
    if (!window.Hitos || !window.AsuntoSinHitos) return;
    var hitos = await Hitos.hitosDe(o.nombre), h = Hitos.buscar(hitos, o.hito) || AsuntoSinHitos.hitoDe(hitos);
    if (!h) return;
    var g = Hitos.guionDe(origen, h).filter(function (x) { return x.id === o.tarea; })[0];
    if (!g) return;
    if (o.persona && window.TareaGrupo) { await TareaGrupo.marcar(origen, g, [o.persona], 'hecho', 'Abierto ' + texto); return; }   /* fila 966: en un grupo, cada asunto marca a su persona; la tarea queda hecha con todas (TareaGrupo.sincronizar) */
    if (g.hecho) return;
    var hoy = U.hoyIso();
    await Hitos.marcarConDatos(o.nombre, h.id, g.id, { fecha: hoy, numeroUnido: idNuevo, texto: 'Abierto ' + texto + ' · ' + fechaLarga(hoy) + ' · ' + quien() });
    if (window.RegistroAsunto) await RegistroAsunto.auto(origen, 'Tarea «' + g.texto + '»: abierto ' + texto);
    if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(origen, h, g, true);
  }

  /* «Unir con ese» (js/duplicados-aviso.js): no se crea nada; se une con el asunto abierto que ya tiene la persona. */
  async function unirCon(nombre) {
    var o = deOrigen(), b = nombreDeLaLista(nombre);
    if (!o || !b || soloLectura()) return;
    try {
      await unir(o, { nombre: b.nombre, numero: numeroDe(b), tipo: tipoDe(b) });
      U.aviso('Los dos asuntos quedan unidos.', 'bueno');
      App.E.nuevo = App.nuevoEnBlanco();
      if (App.verAbiertos) await App.verAbiertos();
      var origen = nombreDeLaLista(o.nombre);
      if (!(origen && window.Navegacion && Navegacion.abrirAbierto(o.nombre))) App.ir('abiertos');
    } catch (e) { U.fallo('No he podido unir los dos asuntos', e); }
  }

  /* ---------- al crear el asunto, y si el unido desaparece ---------- */

  async function alCrear(nombre, datos) {
    var o = deOrigen();
    if (!o) return;
    try { await unir(o, { nombre: nombre, numero: (datos && datos.numero) || '', tipo: (datos && datos.tipo) || '' }); }
    catch (e) { U.accesorio('El asunto está creado, pero no he podido unirlo con el anterior', e); }
  }

  function lineaHTML(g) {
    if (!g || !g.ayuda || g.ayuda.tipo !== 'abrirAsunto' || !g.hecho || !g.hechoCon || !g.hechoCon.texto) return '';
    return '<div class="guion-hecha-linea ay-hecha-linea">' + esc(g.hechoCon.texto) + '</div>';
  }

  /* ¿Sigue existiendo el asunto con ese número? true / false / null (no se sabe). */
  async function existe(numero) {
    if (!(App.E.listaAbiertos && App.E.listaAbiertos.length)) return null;
    var r = await buscar(numero);
    return r === undefined ? null : !!r;
  }

  /* Una tarea hecha cuyo asunto unido ya no existe (la papelera) vuelve a sin hacer, y su «Sigue en» se quita. Devuelve si cambió algo. */
  async function sincronizar(a, h) {
    if (soloLectura() || !a || !h || !window.Hitos) return false;
    var tareas = Hitos.guionDe(a, h).filter(function (g) { return g.ayuda && g.ayuda.tipo === 'abrirAsunto' && g.hecho && g.hechoCon && g.hechoCon.numeroUnido; });
    var cambio = false;
    for (var i = 0; i < tareas.length; i++) {
      var g = tareas[i], num = g.hechoCon.numeroUnido;
      if (await existe(num) !== false) continue;
      await Hitos.marcarGuion(a.nombre, h.id, g.id, { hecho: false });
      await App.anotarLista(a.nombre, 'sigueEn', { quitar: [num] });
      var f = fichaDe(a);
      if (Array.isArray(f.sigueEn)) f.sigueEn = f.sigueEn.filter(function (x) { return x !== num; });
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: el asunto ' + num + ' ya no está; vuelve a sin hacer');
      cambio = true;
    }
    return cambio;
  }

  /* Un asunto antiguo sin número guardó su nombre en la unión: si se renombra, se pone al día (js/asunto-renombrar.js). */
  async function alMoverAsunto(claveVieja, claveNueva) {
    if (claveVieja === claveNueva) return;
    await App.guardarRegistroFresco(async function (registro) {
      Object.keys(registro.asuntos || {}).forEach(function (k) {
        var f = registro.asuntos[k] || {};
        if (Array.isArray(f.sigueEn) && f.sigueEn.indexOf(claveVieja) !== -1) f.sigueEn = f.sigueEn.map(function (x) { return x === claveVieja ? claveNueva : x; });
        if (f.vieneDe === claveVieja) f.vieneDe = claveNueva;
      });
    });
  }

  if (window.App && App.alFijarTercero) App.alFijarTercero.push(alFijarTercero);
  if (window.Gestor && Gestor.alCrearAsunto) Gestor.alCrearAsunto.push(alCrear);

  return { preguntaHTML: preguntaHTML, enganchar: enganchar, faltaDe: faltaDe, esGrupo: esGrupo, abrir: abrir, deOrigen: deOrigen, unirCon: unirCon, lineaHTML: lineaHTML,
           pintarLineas: pintarLineas, sincronizar: sincronizar, unir: unir, elTipo: elTipo, numeroDe: numeroDe, tipoDe: tipoDe, fichaDe: fichaDe, alMoverAsunto: alMoverAsunto, buscar: buscar, olvidarIndice: olvidarIndice, ir: ir };
})();
window.AbrirAsunto = AbrirAsunto;
