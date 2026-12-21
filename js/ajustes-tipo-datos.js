/* ============================================================
   ajustes-tipo-datos.js — el bloque «Datos del asunto» de la pantalla de un tipo (fila 840, docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md;
   pantalla docs/pantallas/822.html, pestaña «2 · En el tipo de asunto»). Sustituye a «Campos» y a «Datos de siempre que pide al crear el asunto».

   Dos tablas: «Los que usan sus plantillas» (sale sola de las plantillas y la guía del tipo, no se edita; la casilla «Pedir al crear el asunto»
   solo en los datos que se escriben en el asunto) y «Añadidos a mano» (con su ✕ y «+ Añadir dato», que abre la ventana de elegir un campo).
   El cálculo es de js/datos-del-tipo.js; lo que se escribe, de js/datos-del-tipo-guardar.js. Nada lleva botón «Guardar»: cada cambio se guarda solo.
   Lo que ya había se marca solo la primera vez que se abre el tipo (DatosDelTipo.migrar): lo que se pedía al crear se sigue pidiendo.
   ============================================================ */
var AjustesTipoDatos = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function tituloDeHito(tipo) {
    var pasos = [];
    try { pasos = window.CamposDeHito ? CamposDeHito.pasosDeLaGuia(tipo) : []; } catch (e) { pasos = []; }
    return function (id) {
      var p = pasos.filter(function (x) { return x.id === id; })[0];
      return p ? p.titulo : '';
    };
  }

  function lineaDeHito(f) { return f.hito ? '<div class="suave pequeno">en el hito ' + (f.tituloHito ? '«' + esc(f.tituloHito) + '»' : 'de la guía') + '</div>' : ''; }

  function filaPlantilla(f, i) {
    return '<tr data-clave="' + esc(f.clave) + '"><td>' + esc(f.nombre) + lineaDeHito(f) + '</td><td class="suave">' + esc(f.de) + '</td><td class="suave">' + esc(f.usadoPor.join(', ')) + '</td><td>' +
      (f.casilla ? '<input type="checkbox" class="dt-pide" data-t="p" data-i="' + i + '" aria-label="Pedir «' + esc(f.nombre) + '» al crear el asunto"' + (f.pide ? ' checked' : '') + '>'
        : (f.vieneSolo ? '<span class="suave">viene solo</span>' : '')) + '</td></tr>';
  }

  function filaMano(f, i) {
    return '<tr data-clave="' + esc(f.clave) + '"><td>' + esc(f.nombre) + lineaDeHito(f) + '</td><td class="suave">' + esc(f.de) + '</td><td>' +
      (f.casilla ? '<input type="checkbox" class="dt-pide" data-t="m" data-i="' + i + '" aria-label="Pedir «' + esc(f.nombre) + '» al crear el asunto"' + (f.pide ? ' checked' : '') + '>' : '') +
      '</td><td><button type="button" class="dt-quitar" data-i="' + i + '" title="Quitar del tipo" aria-label="Quitar «' + esc(f.nombre) + '» del tipo">✕</button></td></tr>';
  }

  async function construir(tipo, seccion) {
    var b = seccion('campos', 'Datos del asunto', 'Los que usan las plantillas de este tipo salen solos. Debajo, los que añadas para consultar o sumar.');
    var cuerpo = b.cuerpo;
    var turno = 0;
    var tablas = null, usadas = [];

    function claveDeUsado(u) { var e = DatosDelTipo.entradaDe(u.campo); return e ? DatosDelTipo.claveDe(e) : ''; }

    async function pintar() {
      var mio = ++turno;
      var hay = null;
      try { hay = await DatosDelTipoLeer.leerDelTipo(tipo.tipo); }
      catch (e) { U.accesorio('No he podido leer las plantillas de ' + tipo.tipo, e); hay = { lista: [], usados: [] }; }
      if (mio !== turno) return;
      usadas = hay.usados.map(claveDeUsado).filter(Boolean);
      try { await DatosDelTipoGuardar.migrar(tipo.tipo, usadas); }
      catch (e2) { U.accesorio('No he podido poner al día los datos de ' + tipo.tipo, e2); }
      if (mio !== turno) return;
      var est = DatosDelTipoGuardar.estadoDe(App.E.campos, tipo.tipo);
      tablas = DatosDelTipo.clasificar({ usados: hay.usados, lista: est.lista, pide: est.pide, anadidos: est.anadidos, config: App.E.campos, tituloDeHito: tituloDeHito(tipo.tipo) });
      b.sec.datosContados = tablas.plantillas.length + tablas.aMano.length;   /* el resumen «N campos» cuenta las filas de las dos tablas */
      U.conservandoLoEscrito(cuerpo, function () { dibujar(); });
      if (window.AjustesPlegado && document.body.contains(cuerpo)) AjustesPlegado.resumirTipo();
    }

    function dibujar() {
      cuerpo.innerHTML =
        '<h4 class="dt-titulo">Los que usan sus plantillas</h4>' +
        '<table class="dt-tabla" id="dt-plantillas"><thead><tr><th>Dato</th><th>De dónde sale</th><th>Lo usa</th><th>Pedir al crear el asunto</th></tr></thead><tbody>' +
        (tablas.plantillas.length ? tablas.plantillas.map(filaPlantilla).join('') : '<tr><td colspan="4" class="suave">Ninguna plantilla ni la guía de este tipo usa todavía ningún dato.</td></tr>') + '</tbody></table>' +
        '<h4 class="dt-titulo">Añadidos a mano</h4>' +
        '<table class="dt-tabla" id="dt-mano"><thead><tr><th>Dato</th><th>De dónde sale</th><th>Pedir al crear el asunto</th><th></th></tr></thead><tbody>' +
        (tablas.aMano.length ? tablas.aMano.map(filaMano).join('') : '<tr><td colspan="4" class="suave">Ninguno.</td></tr>') + '</tbody></table>' +
        '<p style="margin-top:10px"><button type="button" class="boton" id="dt-anadir">+ Añadir dato</button></p>' +
        '<p class="nota">Un dato que viene solo (de Séneca, del centro o de la propia app) no se pide: se rellena solo.</p>';
      Array.prototype.forEach.call(cuerpo.querySelectorAll('.dt-pide'), function (c) {
        c.onchange = function () { alMarcar(c.dataset.t === 'p' ? tablas.plantillas[c.dataset.i] : tablas.aMano[c.dataset.i], c.checked, c); };
      });
      Array.prototype.forEach.call(cuerpo.querySelectorAll('.dt-quitar'), function (x) {
        x.onclick = function () { alQuitar(tablas.aMano[x.dataset.i]); };
      });
      cuerpo.querySelector('#dt-anadir').onclick = alAnadir;
    }

    async function alMarcar(fila, valor, caja) {
      caja.disabled = true;
      try {
        var entrada = fila.entrada;
        if (!entrada && !fila.cinco && fila.escritoAMano) entrada = (await DatosDelAsunto.entradaDe(fila.nombre, null)).entrada;   /* un {campo:…} escrito a mano: se crea el campo */
        await DatosDelTipoGuardar.cambiar(tipo.tipo, function (est) { return DatosDelTipo.ponerPide(est, fila, valor, usadas, entrada); });
        U.aviso(valor ? 'Se pedirá «' + fila.nombre + '» al crear un asunto de ' + tipo.tipo + '.' : '«' + fila.nombre + '» ya no se pide al crear el asunto: se escribe después en su ficha.', 'bueno');
      } catch (e) { U.aviso('No he podido guardarlo: ' + U.mensajeDeError(e), 'malo'); }
      pintar();
    }

    async function alQuitar(fila) {
      var motivo = window.ListadoPagoProtege ? ListadoPagoProtege.motivoDeQuitar(tipo.tipo, fila.entrada) : '';   /* fila 1033: lo usa el listado para el pago */
      if (motivo) { U.aviso(motivo + '.', 'ambar'); return; }
      try {
        await DatosDelTipoGuardar.cambiar(tipo.tipo, function (est) { return DatosDelTipo.quitar(est, fila); });
        U.aviso('Quitado del tipo. Los asuntos que ya lo tienen lo conservan.', 'bueno');
      } catch (e) { U.aviso('No he podido quitarlo: ' + U.mensajeDeError(e), 'malo'); }
      pintar();
    }

    /* La ventana de elegir un campo (fila 838). Uno de los cinco de siempre se añade a su sitio; uno de un fichero, calculado o propio, a `porTipo`;
       uno que viene solo (un hueco, una tabla de datos) ya está en todas las plantillas y no se añade. */
    function alAnadir() {
      CamposElegir.abrir({
        tipo: tipo.tipo, textoCrear: 'Crear y añadir',
        alElegir: function (campo) { poner(campo).catch(function (e) { U.fallo('No he podido añadir el dato', e); }); }
      });
    }

    async function poner(campo) {
      var cinco = DatosDelTipo.cincoDeLista(campo.id);
      var entrada = cinco ? null : DatosDelTipo.entradaDe(campo);
      if (!cinco && !entrada) {
        if (campo.escritoAMano) entrada = (await DatosDelAsunto.entradaDeCampoDeLista(campo, null));
        else { U.aviso('«' + campo.nombre + '» viene solo: ya sale en las plantillas sin añadirlo.', 'ambar'); return; }
      }
      var ya = false;
      await DatosDelTipoGuardar.cambiar(tipo.tipo, function (est) {
        var r = DatosDelTipo.anadir(est, entrada, cinco ? cinco.k : '', usadas);
        ya = r.yaEstaba;
        return r.yaEstaba ? null : r.estado;
      });
      if (ya) U.aviso('Ese dato ya está en el tipo.', 'ambar');
      else U.aviso('«' + campo.nombre + '» añadido a ' + tipo.tipo + '.', 'bueno');
      pintar();
    }

    b.sec.repintarCampos = function () { pintar(); };   /* la casilla «Sin hitos» cambia dónde se ven los datos de un hito */
    await pintar();
    return b.sec;
  }

  return { construir: construir };
})();
window.AjustesTipoDatos = AjustesTipoDatos;
