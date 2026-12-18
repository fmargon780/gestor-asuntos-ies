/* ============================================================
   asunto-guia-cuando.js — «Cuándo se hace» de cada tarea, desde el asunto
   (fila 924, docs/924-CUANDO-SE-HACE-DESDE-EL-ASUNTO.md; tema 921, docs/921-LA-GUIA-DESDE-EL-ASUNTO.md;
   pantalla de prueba docs/pantallas/921.html).

   Con «Guía» encendido (js/asunto-guia-encendida.js), bajo la frase de cada tarea de la guía hay un botón con su condición:
   «Siempre» o «Solo si <dato>: <valores>». Pulsarlo abre, sin ventana, «¿Cuándo se hace esta tarea?»:
     - Siempre: sale en todos los asuntos del tipo.
     - Solo si…: sale solo cuando un dato del asunto vale lo que se marque. El dato se BUSCA ESCRIBIENDO: sin escribir se ofrecen
       los del tipo y tres de siempre («Por qué vía», «Clase del tercero», «Enseñanza del alumno»); al escribir, también los demás
       datos de lista del centro que coinciden; y, si no existe, «+ Crear el dato «…»» (con el cuadro de siempre de
       js/lista-nuevo-listas.js, que avisa de los parecidos). Elegido el dato, sus valores salen como casillas.
   La condición se guarda en la guía del tipo y se pone al día en este asunto (AsuntoGuiaEncendida.cambiarGuia). Con «Guía» apagado
   se ve la condición, sin botón, solo si no es «Siempre». «＋» de cada tarea escribe una debajo: nace con la condición de las dos de
   su lado si es la misma; al final de la lista, en «Siempre». Condiciones con dos datos a la vez: las que ya hay se enseñan y se
   respetan; ponerlas no se puede en ningún sitio.
   ============================================================ */
var AsuntoGuiaCuando = (function () {

  var panel = {};     /* clave -> { modo: 'siempre' | 'solo', dato, q } mientras el panel está a la vista (vista, no se guarda) */
  var debajo = {};    /* clave -> true: la línea de «escribir una tarea debajo» está a la vista */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function norm(t) { return U.normalizar(String(t == null ? '' : t)); }
  function clave(a, id) { return a.nombre + '|' + id; }
  function GE() { return window.AsuntoGuiaEncendida; }
  function puedeEscribir(a, abierto) { return !!(abierto && GE() && GE().encendida(a, abierto)); }

  /* ---------- los datos que se pueden elegir ---------- */

  function delTipo(tipo) { return window.TextoCondicional ? TextoCondicional.camposDeLista(tipo) : []; }

  function fijos(tipo) {
    return [{ nombre: SoloSi.CAMPO_VIA, valores: SoloSi.viasDeLoPide() },
            { nombre: SoloSi.CAMPO_TERCERO, valores: SoloSi.clasesDelTipo(tipo) },
            { nombre: SoloSi.CAMPO_ENSENANZA, valores: SoloSi.ENSENANZAS.slice() }];
  }

  /* Los demás datos de lista del centro (los que este tipo aún no tiene), con el id para ponerlos en el tipo. */
  function delCentro(tipo) {
    if (!window.ListaNuevoListas) return [];
    var propios = delTipo(tipo).map(function (c) { return norm(c.nombre); });
    return ListaNuevoListas.listaDeCampos(tipo).filter(function (c) { return propios.indexOf(norm(c.nombre)) === -1; })
      .map(function (c) { return { nombre: c.nombre, valores: c.valores, id: c.valor }; });
  }

  function buscarDato(tipo, nombre) {
    return delTipo(tipo).concat(fijos(tipo), delCentro(tipo)).filter(function (c) { return norm(c.nombre) === norm(nombre); })[0] || null;
  }

  /* Los que llevan lo escrito en el nombre, y los que se le parecen (palabras enteras, como avisa «Nuevo campo de lista»). */
  function filtrar(lista, q) {
    var n = norm(q);
    return lista.filter(function (c) { return !n || norm(c.nombre).indexOf(n) !== -1 || (window.ListaNuevo && ListaNuevo.parecido(q, c.nombre)); });
  }

  function boton(c) {
    return '<button type="button" class="boton boton-chico agc-dato" data-dato="' + esc(c.nombre) + '">' + esc(c.nombre) +
      ' <span class="suave">(' + esc(c.valores.join(', ')) + ')</span></button>';
  }
  function grupo(titulo, lista) { return lista.length ? '<div class="suave agc-grupo">' + titulo + '</div>' + lista.map(boton).join('') : ''; }

  /* Lo que ofrece el buscador para lo escrito: { html, n (cuántos datos), primero }. */
  function sugerencias(tipo, q) {
    q = String(q || '').trim();
    var tipos = filtrar(delTipo(tipo), q);
    var nombresTipo = delTipo(tipo).map(function (c) { return norm(c.nombre); });
    var siempre = filtrar(fijos(tipo), q).filter(function (c) { return nombresTipo.indexOf(norm(c.nombre)) === -1; });
    var otros = q ? filtrar(delCentro(tipo), q) : [];
    var html = grupo('De este tipo de asunto', tipos) + grupo('Siempre disponibles', siempre) + grupo('Otros datos de lista del centro', otros);
    if (!q) html += '<div class="suave agc-grupo">Los demás datos del centro salen al escribir.</div>';
    var n = tipos.length + siempre.length + otros.length;
    if (q && !buscarDato(tipo, q)) {
      html += '<div class="agc-crear"><button type="button" class="boton boton-chico agc-crear-boton">+ Crear el dato «' + esc(q) + '»</button>' +
        (n ? ' <span class="suave">Mira antes si alguno de los de arriba ya sirve.</span>' : '') + '</div>';
    }
    return { html: html, n: n, primero: tipos[0] || siempre[0] || otros[0] || null };
  }

  /* ---------- lo que se pinta ---------- */

  function condDe(g) { return g && g.guiaFila ? g.guiaFila.cond || null : null; }

  /* Con «Guía» apagado: la condición, sin botón, solo si no es «Siempre». */
  function apagadaHTML(g) {
    var c = g && g.soloSi && window.SoloSi ? SoloSi.etiqueta(g.soloSi) : '';
    return c ? '<div class="agc-apagada suave">' + esc(c) + '</div>' : '';
  }

  function ademasHTML(c) {
    return c && (c.ademas || []).length ? '<p class="nota agc-nota">Además, solo si ' + c.ademas.map(function (x) { return esc(x.campo + ': ' + x.valores.join(' o ')); }).join(' y ') +
      '. Esto se cambia en la pantalla grande de la guía.</p>' : '';
  }

  function panelHTML(a, g, st, c) {
    var id = g.guiaFila.id, tipo = GE().tipoDe(a), nombre = 'agc-' + esc(clave(a, id));
    var h = '<div class="agc-panel"><h4>¿Cuándo se hace esta tarea?</h4>' +
      '<label class="agc-op"><input type="radio" name="' + nombre + '" class="agc-modo" value="siempre"' + (st.modo === 'siempre' ? ' checked' : '') + '> <b>Siempre</b> <span class="suave">— sale en todos los asuntos de este tipo.</span></label>' +
      '<label class="agc-op"><input type="radio" name="' + nombre + '" class="agc-modo" value="solo"' + (st.modo === 'solo' ? ' checked' : '') + '> <b>Solo si…</b> <span class="suave">— sale solo cuando un dato del asunto vale lo que marques; con el dato sin rellenar sale en amarillo.</span></label>';
    if (st.modo === 'solo') {
      h += '<div class="agc-solo">';
      if (st.dato) {
        var d = buscarDato(tipo, st.dato);
        var valores = (d ? d.valores : []).slice();
        var marcados = c && norm(c.campo) === norm(st.dato) ? c.valores : [];
        marcados.forEach(function (v) { if (!valores.some(function (x) { return norm(x) === norm(v); })) valores.push(v); });   /* un valor que ya no está se sigue enseñando para quitarlo */
        h += 'Dato: <b>' + esc(st.dato) + '</b> <button type="button" class="boton boton-chico agc-cambiar">Cambiar</button>' +
          '<div class="agc-valores">Vale: ' + valores.map(function (v) {
            return '<label class="agc-valor"><input type="checkbox" class="agc-valor-caja" value="' + esc(v) + '"' + (marcados.some(function (x) { return norm(x) === norm(v); }) ? ' checked' : '') + '> ' + esc(v) + '</label>';
          }).join('') + '</div>' + (marcados.length ? '' : '<p class="nota agc-nota">Marca al menos un valor; si no, la tarea queda en «Siempre».</p>');
      } else {
        h += '<input type="text" class="campo agc-buscar" data-clave="agc-buscar-' + esc(clave(a, id)) + '" placeholder="Escribe para buscar el dato (por ejemplo: vía, baja, factura)" autocomplete="off" aria-label="Buscar el dato" value="' + esc(st.q) + '">' +
          '<div class="agc-sug"></div>';
      }
      h += ademasHTML(c) + '</div>';
    }
    return h + '<p><button type="button" class="boton boton-chico boton-principal agc-hecho">Hecho</button></p></div>';
  }

  /* La condición que hereda una tarea escrita después de la de la posición `k`: la de las dos de su lado si es la misma. */
  function heredada(lista, k) {
    var antes = lista[k], despues = lista[k + 1];
    if (!antes || !despues || !antes.soloSi || !despues.soloSi) return null;
    var x = SoloSi.normalizar(antes.soloSi), y = SoloSi.normalizar(despues.soloSi);
    return x && y && JSON.stringify(x) === JSON.stringify(y) ? x : null;
  }

  /* Con «Guía» encendido: el botón de la condición y, si está abierto, su panel y la línea de «escribir una tarea debajo». */
  function debajoHTML(g, a, abierto) {
    if (!g || !g.guiaFila || !g.guiaFila.id || !puedeEscribir(a, abierto)) return '';
    var id = g.guiaFila.id, k = clave(a, id), c = condDe(g), st = panel[k];
    var h = '<div class="agc" data-guia="' + esc(id) + '"><button type="button" class="agc-boton' + (c ? ' con' : '') + '" aria-expanded="' + !!st + '" title="¿Cuándo se hace esta tarea?">' +
      esc(c && window.SoloSi ? SoloSi.etiqueta(c) : 'Siempre') + '</button>' +
      (window.AsuntoGuiaMas ? AsuntoGuiaMas.botonesHTML(g, a) : '') + '</div>';   /* fila 1021: «Cómo se hace» y «Después se espera a», en la misma línea */
    if (st) h += panelHTML(a, g, st, c);
    if (window.AsuntoGuiaMas) h += AsuntoGuiaMas.panelesHTML(g, a);
    if (debajo[k]) {
      var lineas = GE().lineas(a);
      var her = heredada(lineas, lineas.map(function (l) { return l.id; }).indexOf(id));
      h += '<div class="agc-insertar"><input type="text" class="campo agc-ins-texto" data-clave="agc-ins-' + esc(k) + '" placeholder="Tarea nueva debajo de esta" aria-label="Tarea nueva debajo de esta">' +
        '<button type="button" class="boton boton-chico agc-ins-boton">Añadir</button><button type="button" class="enlace agc-ins-cancelar">Cancelar</button>' +
        '<p class="nota agc-nota">' + (her ? 'Nace con la condición de las de su lado: ' + esc(SoloSi.etiqueta(her)) + '.' : 'Nace en «Siempre».') + '</p></div>';
    }
    return h;
  }

  /* ---------- lo que se guarda ---------- */

  function guardarCondicion(a, id, cond, control) {
    return AsuntoSinHitos.guardar(control, 'cambiar cuándo se hace la tarea', function () {
      return GE().cambiarGuia(a, function (guion) {
        var k = GE().indiceDe(guion, id);
        if (k === -1) return false;
        if (JSON.stringify(guion[k].soloSi || null) === JSON.stringify(cond || null)) return false;
        if (cond) guion[k].soloSi = cond; else delete guion[k].soloSi;
      });
    });
  }

  /* El buscador: al escribir solo se rehacen las sugerencias (no la lista entera, que le quitaría el cursor). */
  function engancharBuscador(el, a, st, tipo, repintar) {
    var buscar = el.querySelector('.agc-buscar'), sug = el.querySelector('.agc-sug');
    if (!buscar || !sug) return;
    function elegir(nombre) {
      var d = buscarDato(tipo, nombre);
      if (!d) return;
      /* Un dato de lista del centro que el tipo aún no tiene se pone en el tipo al elegirlo. */
      if (d.id && window.ListaNuevoListas && !delTipo(tipo).some(function (x) { return norm(x.nombre) === norm(d.nombre); })) {
        AsuntoSinHitos.guardar(buscar, 'poner el dato en el tipo', function () {
          return ListaNuevoListas.escribirCampo(tipo, { nuevo: false, id: d.id, nombre: d.nombre }).then(function () { st.dato = d.nombre; st.q = ''; });
        });
        return;
      }
      st.dato = d.nombre; st.q = '';
      repintar();
    }
    async function crear() {
      var r;
      try { r = await ListaNuevoListas.pedirCampoDeLista(tipo, buscar.value.trim()); }
      catch (err) { U.fallo('No he podido crear el dato', err); return; }
      if (!r) return;
      U.aviso(r.usado ? 'Dato «' + r.nombre + '» añadido a este tipo.' : 'Dato «' + r.nombre + '» creado.', 'bueno');
      st.dato = r.nombre; st.q = '';
      repintar();
    }
    function ponerSugerencias() {
      sug.innerHTML = sugerencias(tipo, buscar.value).html;
      Array.prototype.forEach.call(sug.querySelectorAll('.agc-dato'), function (b) { b.onclick = function () { elegir(b.dataset.dato); }; });
      var cr = sug.querySelector('.agc-crear-boton');
      if (cr) cr.onclick = crear;
    }
    ponerSugerencias();
    buscar.oninput = function () { st.q = buscar.value; ponerSugerencias(); };
    buscar.onkeydown = function (ev) {
      if (ev.key !== 'Enter') return;
      ev.preventDefault();
      var s = sugerencias(tipo, buscar.value);
      if (s.n === 1 && s.primero) elegir(s.primero.nombre);
    };
    if (!buscar.dataset.enfocado) { buscar.dataset.enfocado = '1'; buscar.focus(); }
  }

  function enganchar(caja, a, abierto) {
    if (!puedeEscribir(a, abierto)) return;
    var tipo = GE().tipoDe(a);
    var lineas = GE().lineas(a);
    Array.prototype.forEach.call(caja.querySelectorAll('.ash-tarea'), function (el) {
      var marca = el.querySelector('.agc');
      var id = marca ? marca.dataset.guia : '';
      if (!id) return;
      var k = clave(a, id);
      var c = null;
      lineas.forEach(function (l) { if (l.id === id) c = SoloSi.normalizar(l.soloSi); });
      var repintar = function () { AsuntoSinHitos.repintar(); };

      var bt = el.querySelector('.agc-boton');
      if (bt) bt.onclick = function () {
        if (panel[k]) delete panel[k]; else panel[k] = { modo: c ? 'solo' : 'siempre', dato: c ? c.campo : '', q: '' };
        repintar();
      };
      var st = panel[k];
      if (st) {
        Array.prototype.forEach.call(el.querySelectorAll('.agc-modo'), function (r) {
          r.onchange = function () {
            if (r.value === 'siempre') { st.modo = 'siempre'; st.dato = ''; st.q = ''; if (c) guardarCondicion(a, id, null, r); else repintar(); }
            else { st.modo = 'solo'; if (!st.dato) st.dato = c ? c.campo : ''; repintar(); }
          };
        });
        var hecho = el.querySelector('.agc-hecho');
        if (hecho) hecho.onclick = function () { delete panel[k]; repintar(); };
        var cambiar = el.querySelector('.agc-cambiar');
        if (cambiar) cambiar.onclick = function () { st.dato = ''; st.q = ''; repintar(); };
        Array.prototype.forEach.call(el.querySelectorAll('.agc-valor-caja'), function (caja2) {
          caja2.onchange = function () {
            var valores = Array.prototype.map.call(el.querySelectorAll('.agc-valor-caja:checked'), function (x) { return x.value; });
            var nueva = valores.length ? { campo: st.dato, valores: valores } : null;
            if (nueva && c && norm(c.campo) === norm(st.dato) && (c.ademas || []).length) nueva.ademas = c.ademas;   /* lo de dos datos a la vez se respeta */
            guardarCondicion(a, id, SoloSi.normalizar(nueva), caja2);
          };
        });
        engancharBuscador(el, a, st, tipo, repintar);
      }

      var mas = el.querySelector('.agi-debajo');
      if (mas) mas.onclick = function () { if (debajo[k]) delete debajo[k]; else debajo[k] = true; repintar(); };
      var texto = el.querySelector('.agc-ins-texto');
      if (texto) {
        var anadir = function () {
          var v = texto.value.trim();
          if (!v) { texto.focus(); return; }
          AsuntoSinHitos.guardar(texto, 'añadir la tarea a la guía', function () {
            return GE().cambiarGuia(a, function (guion, nuevas) {
              var i = GE().indiceDe(guion, id);
              if (i === -1) return false;
              var her = heredada(guion, i), nid = GuiasGuion.nuevoId(), n = { id: nid, texto: v };
              if (her) n.soloSi = JSON.parse(JSON.stringify(her));
              guion.splice(i + 1, 0, n);
              nuevas.push(nid);
            }).then(function () { delete debajo[k]; });
          });
        };
        var bi = el.querySelector('.agc-ins-boton');
        if (bi) bi.onclick = anadir;
        var bc = el.querySelector('.agc-ins-cancelar');
        if (bc) bc.onclick = function () { delete debajo[k]; repintar(); };
        texto.onkeydown = function (ev) {
          if (ev.key === 'Enter') { ev.preventDefault(); anadir(); }
          else if (ev.key === 'Escape') { ev.preventDefault(); delete debajo[k]; repintar(); }
        };
        if (!texto.dataset.enfocado) { texto.dataset.enfocado = '1'; texto.focus(); }
      }
    });
  }

  return { debajoHTML: debajoHTML, apagadaHTML: apagadaHTML, enganchar: enganchar, heredada: heredada, sugerencias: sugerencias, _interno: { panel: panel, debajo: debajo } };
})();
window.AsuntoGuiaCuando = AsuntoGuiaCuando;
