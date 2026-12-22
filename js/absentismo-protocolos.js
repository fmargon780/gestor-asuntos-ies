/* ============================================================
   absentismo-protocolos.js — los protocolos de absentismo, cada uno con su alumno
   (fila 1047, docs/1047-PROTOCOLOS-DE-ABSENTISMO.md).

   La lista no se guarda aparte: sale de `ficha.documentos` (tipo «PROTOCOLO ABSENTISMO») y de que el fichero siga en
   la carpeta (`AbsentismoProtocolos.de(a)`, que usa también la fila 1048). El alumno es el campo «Alumno o alumna» del
   tipo de documento (clase «Persona de las listas», solo de la lista). Se ve bajo la tarea «Revisar y escanear los
   protocolos», con «+ Añadir un protocolo» y, si el envío pasa de 20 MB, el aviso con «Reducir el tamaño».
   ============================================================ */
var AbsentismoProtocolos = (function () {

  var TIPO_DOC = 'PROTOCOLO ABSENTISMO';
  var CAMPO = 'Alumno o alumna';
  var TAREA = 'Revisar y escanear los protocolos';
  var AVISO_PESO = 'Gmail no admite más de 20 MB por correo.';

  var vistos = {};   /* asunto.nombre → { lista, peso }: lo último pintado, para no parpadear */
  var turno = 0;

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function maximo() { return CorreoAdjuntos.MAXIMO_BYTES; }

  /* Los documentos de la carpeta de un tipo, con lo que se guardó de cada uno en la ficha, del más reciente al más antiguo. */
  async function deTipo(a, tipo) {
    var salida = (await Carpetas.ficheros(a.handle)).map(function (f) {
      var d = Documentos.leerNombre(f.nombre, a.ficha);
      var datos = d.numero && window.DocumentosDatos ? DocumentosDatos.de(a.ficha, d.numero) : null;
      return { nombre: f.nombre, handle: f.handle, numero: d.numero || '', fecha: d.fecha || '', datos: datos, tipo: (datos && datos.tipo) || d.tipo };
    }).filter(function (d) { return n(d.tipo) === n(tipo); });
    salida.sort(function (x, y) { return (y.fecha + y.numero).localeCompare(x.fecha + x.numero); });
    return salida;
  }

  function idDelCampo() {
    var c = (window.DocCampos ? DocCampos.campos(TIPO_DOC) : []).filter(function (x) { return n(x.nombre) === n(CAMPO); })[0];
    return c ? c.id : '';
  }

  /* [{ nombre, handle, numero, alumno (visible), tercero (como en los relacionados) }] */
  async function de(a) {
    var id = idDelCampo();
    return (await deTipo(a, TIPO_DOC)).map(function (d) {
      var v = d.datos && d.datos.valores ? d.datos.valores[id] : null;
      return { nombre: d.nombre, handle: d.handle, numero: d.numero,
        alumno: v ? DocCampos.textoDe(v) : String((d.datos && d.datos.campos && d.datos.campos[0]) || ''),
        tercero: v && typeof v === 'object' ? (v.nombre || '') : '' };
    });
  }

  async function tamano(d) { return (await d.handle.getFile()).size; }

  /* Lo que pesa el envío: los protocolos, el oficio en PDF y el informe (si no va ya dentro del oficio). */
  async function peso(a) {
    var protocolos = await deTipo(a, TIPO_DOC);
    var informe = (await deTipo(a, 'INFORME ABSENTISMO')).filter(function (d) { return /\.pdf$/i.test(d.nombre); })[0];
    var oficio = (await deTipo(a, 'OFICIO')).filter(function (d) { return /\.pdf$/i.test(d.nombre); })[0];
    var dentro = oficio && oficio.datos && oficio.datos.absentismo && informe && oficio.datos.absentismo.informe === informe.numero;
    var lista = protocolos.concat(oficio ? [oficio] : [], informe && !dentro ? [informe] : []);
    var total = 0;
    for (var i = 0; i < lista.length; i++) total += await tamano(lista[i]);
    return total;
  }

  /* ---------- reducir ---------- */

  /* Comprime los protocolos (guardando el original en versiones previas; nunca uno con firma electrónica).
     Devuelve { total, reducidos, firmados }. */
  async function reducir(a) {
    var lista = await deTipo(a, TIPO_DOC);
    var total = await peso(a);
    var deProtocolos = 0, pesos = [];
    for (var i = 0; i < lista.length; i++) { pesos.push(await tamano(lista[i])); deProtocolos += pesos[i]; }
    var hueco = Math.max(0, maximo() - (total - deProtocolos));
    var reducidos = 0, firmados = 0;
    for (var j = 0; j < lista.length && total > maximo(); j++) {
      var d = lista[j];
      if (!/\.pdf$/i.test(d.nombre)) continue;
      var bytes = new Uint8Array(await (await d.handle.getFile()).arrayBuffer());
      if (PdfMargenes.pareceFirmado(bytes)) { firmados++; continue; }
      var meta = Math.max(200 * 1024, Math.floor(pesos[j] * hueco / (deProtocolos || 1) * 0.95));
      var r;
      try {
        r = await PdfComprimir.comprimir(bytes, { umbral: meta });
        if (!r.comprimido) r = await PdfComprimir.comprimir(bytes, { umbral: 1, aTope: true });
      } catch (e) { continue; }   /* uno que no se puede abrir se queda como está */
      if (!r.comprimido) continue;
      await VersionesPrevias.mover(a.handle, d.nombre);
      try { await Carpetas.escribirBytes(a.handle, d.nombre, r.bytes, 'application/pdf'); }
      catch (e2) { await VersionesPrevias.sacar(a.handle, d.nombre); throw e2; }
      total -= pesos[j] - r.bytes.length;
      reducidos++;
    }
    return { total: total, reducidos: reducidos, firmados: firmados };
  }

  async function reducirYDecir(a, boton) {
    var r;
    try { await U.mientrasGuarda(boton, async function () { r = await reducir(a); }); }
    catch (e) { U.fallo('No he podido reducir el tamaño', e); return null; }
    if (r.total <= maximo()) U.aviso('Reducido: ahora pesa ' + PdfComprimir.pesoLegible(r.total) + '. Los originales quedan en versiones previas.', 'bueno');
    else U.aviso('No baja de 20 MB: se queda en ' + PdfComprimir.pesoLegible(r.total) + '.' +
      (r.firmados ? ' Lo que lleva firma electrónica no se toca.' : ''), 'ambar', { fijo: true });
    refrescar(a);
    var actual = App.asuntoDeLaFicha && App.asuntoDeLaFicha();
    if (actual && actual.nombre === a.nombre && window.FichaDocumentos) FichaDocumentos.pintar(actual);
    return r;
  }

  function pesoHTML(total) {
    return '<div class="aviso aviso-ambar abs-peso">' + AVISO_PESO + ' Entre todos pesan ' + PdfComprimir.pesoLegible(total) + '. ' +
      (soloLectura() ? '' : '<button type="button" class="boton boton-chico abs-reducir">Reducir el tamaño</button>') + '</div>';
  }

  /* Al guardar uno (js/documentos-guardar.js): si ya no cabe en un correo, se dice ahí mismo. */
  async function alGuardar(a, tipo) {
    if (soloLectura() || !window.AbsentismoListado || !AbsentismoListado.esDelTipo(a)) return;
    if ([TIPO_DOC, 'INFORME ABSENTISMO', 'OFICIO'].map(n).indexOf(n(tipo)) === -1) return;
    refrescar(a);
    try {
      var total = await peso(a);
      if (total <= maximo()) return;
      var capa = document.createElement('div');
      capa.className = 'capa capa-absentismo';
      capa.innerHTML = '<div class="cuadro" role="dialog" aria-modal="true" aria-label="Pesa demasiado"><h3>Pesa demasiado</h3>' +
        pesoHTML(total) + '<div class="cuadro-botones"><button type="button" class="boton abs-cerrar">Cerrar</button></div></div>';
      document.body.appendChild(capa);
      var cerrar = function () { if (capa.parentNode) capa.parentNode.removeChild(capa); };
      capa.querySelector('.abs-cerrar').onclick = cerrar;
      var b = capa.querySelector('.abs-reducir');
      if (b) b.onclick = async function () { await reducirYDecir(a, b); cerrar(); };
    } catch (e) { U.accesorio('Documento guardado, pero no he podido mirar cuánto pesa el envío', e); }
  }

  /* ---------- bajo la tarea ---------- */

  function unidadDe(lista, tercero) {
    var p = lista.filter(function (x) { return n(App.textoTercero(x)) === n(tercero); })[0];
    return p ? (p.unidad || p.unidadUltima || '') : '';
  }

  function interiorHTML(v, puede) {
    var h = '';
    if (v.lista.length) {
      h += '<ul class="abs-lista-prot">' + v.lista.map(function (d, i) {
        return '<li class="abs-prot"><span class="abs-prot-alumno">' + esc(d.alumno || 'Sin alumno o alumna') + '</span>' +
          (d.unidad ? ' <span class="suave">· ' + esc(d.unidad) + '</span>' : '') +
          ' <button type="button" class="enlace abs-prot-doc" data-i="' + i + '">' + esc(d.nombre) + '</button></li>';
      }).join('') + '</ul>';
    }
    if (v.total > maximo()) h += pesoHTML(v.total);
    if (puede) h += '<button type="button" class="boton boton-chico abs-mas">+ Añadir un protocolo</button>';
    return h;
  }

  function sale(g, a) { return n(g.texto) === n(TAREA) && window.AbsentismoListado && AbsentismoListado.esDelTipo(a); }

  function debajoHTML(g, a, puede) {
    if (!sale(g, a)) return '';
    var v = vistos[a.nombre];
    return '<div class="abs-protocolos" data-puede="' + (puede && !soloLectura() ? '1' : '') + '">' + (v ? interiorHTML(v, puede && !soloLectura()) : '') + '</div>';
  }

  function enganchado(caja, a) {
    var v = vistos[a.nombre];
    if (!v) return;
    Array.prototype.forEach.call(caja.querySelectorAll('.abs-prot-doc'), function (b) {
      b.onclick = function () { var d = v.lista[+b.dataset.i]; FichaDocumentos._interno.abrirDocumento({ nombre: d.nombre, handle: d.handle }, a); };
    });
    var mas = caja.querySelector('.abs-mas');
    if (mas) mas.onclick = async function () {
      await Documentos.abrir(a, { irDirectoAAnadir: true, tipoDocumento: TIPO_DOC });
      refrescar(a);
    };
    var red = caja.querySelector('.abs-reducir');
    if (red) red.onclick = function () { reducirYDecir(a, red); };
  }

  /* Relee la carpeta y repinta el bloque que esté a la vista (el último gana). */
  async function refrescar(a) {
    if (!window.AbsentismoListado || !AbsentismoListado.esDelTipo(a)) return;
    var mio = ++turno;
    try {
      var lista = await de(a);
      var alumnado = lista.length ? (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista : [];
      lista.forEach(function (d) { d.unidad = d.tercero ? unidadDe(alumnado, d.tercero) : ''; });
      var total = await peso(a);
      if (mio !== turno) return;
      vistos[a.nombre] = { lista: lista, total: total };
    } catch (e) { return; }   /* accesorio: la carpeta se volverá a leer en el siguiente repintado */
    var actual = App.asuntoDeLaFicha && App.asuntoDeLaFicha();
    if (!actual || actual.nombre !== a.nombre) return;
    Array.prototype.forEach.call(document.querySelectorAll('.abs-protocolos'), function (caja) {
      caja.innerHTML = interiorHTML(vistos[a.nombre], !!caja.dataset.puede);
      enganchado(caja, a);
    });
  }

  function enganchar(el, a) {
    var caja = el.querySelector('.abs-protocolos');
    if (!caja) return;
    enganchado(caja, a);
    refrescar(a);
  }

  return { TIPO_DOC: TIPO_DOC, CAMPO: CAMPO, TAREA: TAREA, de: de, deTipo: deTipo, peso: peso, reducir: reducir,
    alGuardar: alGuardar, debajoHTML: debajoHTML, enganchar: enganchar, refrescar: refrescar };
})();
window.AbsentismoProtocolos = AbsentismoProtocolos;
