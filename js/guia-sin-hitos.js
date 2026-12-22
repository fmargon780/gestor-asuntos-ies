/* ============================================================
   guia-sin-hitos.js — el editor de la guía de un tipo «sin hitos»
   (18-nov-2026, fila 701, docs/701-GUIA-COMO-LISTA-DE-TAREAS.md).

   La guía de un tipo con la casilla «Sin hitos» es solo una lista de frases: sin hitos, fases,
   responsables, plazos, «Qué se hace», «Dónde se hace» ni «A quién». Cada frase puede llevar «Cuándo
   se hace» (js/guias-cuando.js): «Siempre» o «Solo si» un dato de lista del asunto vale tal cosa o el
   tercero es de tal clase. Fila 703: un papel (tipo de documento). Fila 706 (docs/706-ROTULOS.md): rótulos
   (`rotulo: true`) que solo nombran el grupo de tareas de debajo. Fila 707 (docs/707-COMO-SE-HACE.md): «Cómo se
   hace» (`comoSeHace`), texto libre y opcional.

   Fila 737 (docs/737-GUIA-A-TODA-LA-PANTALLA.md): el editor ocupa toda la pantalla. A la izquierda, la guía de un
   vistazo (una línea por tarea: asa, número, frase y sus marcas; Intro crea otra debajo, borrar en una frase
   vacía la quita, el «+» del borde mete una, y se arrastran por el asa). A la derecha, la tarea elegida en grande
   (frase, papel con su recorrido, «Cuándo se hace» y «Cómo se hace»). Fila 925: debajo de la tarea elegida, el mapa de la guía
   (js/guia-mapa-dibujo.js), que se vuelve a dibujar con cada cambio (ya no hay «Ver la guía para:»). Lo escrito se guarda en `tareas` al momento; no hay nada que «recoger» de la pantalla.

   Se guarda como UN paso de la guía del tipo (`listaDeTareas: true`, sus frases en `guion`). Los demás
   pasos que el tipo tuviera (una guía con hitos de antes de marcar la casilla) se dejan como están,
   sin usarse. Lo reparte a los asuntos js/asunto-sin-hitos-guia.js.

   `GuiaSinHitos.editar(tipo, pasos, opciones)` devuelve la guía entera ya normalizada, o null si se cancela.
   `opciones.aviso`: el texto de arriba («Vale para todos los asuntos de X, no solo para este.»).
   Fila 1020 (docs/1020-ACCION-DESDE-AJUSTES.md, js/guia-sin-hitos-accion.js): la tarea elegida ofrece «+ Acción», como en el asunto con «Guía»
   encendida (ya no el desplegable «Papel» ni la casilla de copiar, salvo en una tarea que ya los tiene), y la cabecera lleva «Guardar y llevar a
   los asuntos abiertos» (pone `opciones.llevar` a true para quien guarda: js/guias-enganche.js).
   Fila 1023 (docs/1023-DESHACER-EN-LA-GUIA.md, js/guia-deshacer.js): junto a «Cancelar», «Deshacer: …» deja la lista de tareas como estaba antes del
   último cambio, durante un minuto (`cambio()` compara la lista con la última foto cada vez que se pinta o se sale de un campo).
   ============================================================ */
var GuiaSinHitos = (function () {

  var G = window.Guias || Guias;

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function $(id) { return document.getElementById(id); }

  function editar(nombreTipo, pasos, opciones) {
    opciones = opciones || {};
    var todos = G.normalizar(pasos);
    var paso = todos.filter(function (p) { return p.listaDeTareas; })[0] || null;
    var resto = todos.filter(function (p) { return !p.listaDeTareas; });
    var tareas = ((paso && paso.guion) || []).filter(function (g) { return !g.pregunta; }).map(function (g) { return Object.assign({}, g); });
    var elegida = 0, arrastrada = null, mostrada = null;
    var D = window.GuiaDeshacer, ambito = 'ajustes:' + nombreTipo, base = D ? D.copia(tareas) : null;   /* fila 1023: la última foto de la lista, para saber qué cambió */
    var A = window.GuiaSinHitosAccion, asunto = A ? A.asuntoDe(nombreTipo) : null;   /* fila 1020 */
    if (window.AyudasTareaEditor) { AyudasTareaEditor.olvidarEstado(); AyudasTareaEditor.alRepintar(function () { pintarTodo(); }); }
    if (window.GuiasCuando) GuiasCuando.ponerTipo(nombreTipo, { conClase: true });
    /* Fila 824: los cambios hechos en los asuntos de este tipo, para repasarlos aquí (js/cambios-asuntos-repaso.js). */
    var R = window.CambiosAsuntosRepaso && window.CambiosAsuntos ? CambiosAsuntosRepaso.crear(nombreTipo, {
      tareas: tareas, nuevoId: GuiasGuion.nuevoId,
      elegirTarea: function (i) { elegida = i; pintarTodo(); },
      alEnseniar: function () { pintarDetalle(); },
      cerrarEditor: function () { $('cuadro-cancelar').click(); }
    }) : null;

    var cuadro = document.querySelector('#capa .cuadro');
    var esperar = U.preguntar('Guía de ' + nombreTipo,
      (opciones.aviso ? '<p class="nota guia-aviso">' + esc(opciones.aviso) + '</p>' : '') +
      '<div class="gsh-cab"><h3 class="gsh-cab-titulo">Guía de ' + esc(nombreTipo) + '</h3>' +
        '<p class="nota gsh-cab-nota">Una frase por tarea, en el orden en que salen en el asunto. Un rótulo nombra el grupo de tareas que tiene debajo. Lo que guardes aquí vale para los asuntos que nazcan después. Para ponerlo también en los asuntos abiertos de este tipo, pulsa «Guardar y llevar a los asuntos abiertos».</p>' +
        '<div class="gsh-cab-herr"><span id="gsh-deshacer"></span><button type="button" class="boton" id="gsh-cancelar">Cancelar</button>' +
        '<button type="button" class="boton boton-principal" id="gsh-guardar">Guardar</button>' + (A ? A.botonHTML() : '') + '</div></div>' +
      '<div class="gsh-dos"><div class="gsh-izq">' +
        '<div class="gsh-cambios oculto" id="gsh-cambios"></div><div id="gsh-lista" class="gsh-lista"></div>' +
        '<div class="gsh-anadir"><button type="button" class="boton" id="gsh-anadir">+ Añadir una tarea</button>' +
        '<button type="button" class="boton" id="gsh-anadir-rotulo">+ Añadir rótulo</button></div></div>' +   /* fila 706 */
      '<div class="gsh-der-col"><div class="gsh-der" id="gsh-der"></div><div class="gsh-mapa" id="gsh-mapa"></div></div></div>',
      'Guardar');
    if (cuadro) cuadro.classList.add('cuadro-gsh');
    if (A) A.prepararBoton(nombreTipo, cuadro, function () { opciones.llevar = true; $('cuadro-aceptar').click(); });   /* fila 1020 */

    /* Fila 1023: si la lista ya no es como la última foto, eso es un cambio: se apunta con su frase y se enseña «Deshacer». */
    function pintarDeshacer() {
      var sitio = $('gsh-deshacer');
      if (!sitio) return;
      sitio.innerHTML = D.botonHTML(ambito, 'boton');
      D.enganchar(sitio, ambito, function (ultimo) { deshacerAqui(ultimo); });
    }
    function cambio() {
      if (!D || D.igual(tareas, base)) return;
      var antes = base;
      base = D.copia(tareas);
      if (D.anotar(ambito, { antes: antes, despues: base })) pintarDeshacer();
    }
    function deshacerAqui(ultimo) {
      if (!ultimo) return;
      tareas.length = 0;
      ultimo.antes.forEach(function (g) { tareas.push(D.copia(g)); });
      base = D.copia(tareas);
      D.quitar(ambito);
      if (R) R.deja();
      elegida = Math.max(0, Math.min(elegida, tareas.length - 1));
      pintarTodo();
    }

    function numeroDe(i) { var n = 0; for (var k = 0; k <= i; k++) if (!tareas[k].rotulo) n++; return n; }

    /* La tarea de encima de la que está en `i` (los rótulos no cuentan). */
    function encima(i) {
      for (var k = i - 1; k >= 0; k--) if (!tareas[k].rotulo) return tareas[k];
      return null;
    }

    function marcasHTML(g) {
      if (g.rotulo) return '';
      var m = [], c = window.SoloSi ? SoloSi.normalizar(g.soloSi) : null;
      if (g.papel) m.push('<span class="gsh-marca gsh-marca-papel">📄 ' + esc(g.papel) + '</span>');
      if (A && g.ayuda) m.push(A.marcaHTML(g));   /* fila 1020: «Registrar · CERTIFICADO» */
      if (g.accion === 'copiar') {   /* fila 783: copia el papel de la tarea de encima */
        var previa = encima(tareas.indexOf(g));
        m.push(previa && previa.papel ? '<span class="gsh-marca gsh-marca-copiar">📁 Copia el papel de «' + esc(previa.texto) + '»' + (g.receta && g.receta.carpeta ? ' a ' + esc(g.receta.carpeta) : '') + '</span>'
          : '<span class="gsh-marca gsh-marca-aviso">📁 Encima no hay una tarea de papel: no copia</span>');
      }
      if (c) m.push('<span class="gsh-marca gsh-marca-solo-si">' + esc(SoloSi.etiqueta(c)) + '</span>');
      if (window.GuiaEsperaA && GuiaEsperaA.etiqueta(g)) m.push('<span class="gsh-marca gsh-marca-espera">' + esc(GuiaEsperaA.etiqueta(g)) + '</span>');   /* fila 785 */
      if (g.abrir) m.push('<span class="gsh-marca gsh-marca-donde">' + (g.abrir.tipo === 'seneca' ? 'Séneca' : 'Página de internet') + '</span>');   /* fila 1052 */
      if (String(g.comoSeHace || '').trim()) m.push('<span class="gsh-marca">Cómo se hace</span>');
      return m.length ? '<div class="gsh-marcas">' + m.join('') + '</div>' : '';
    }

    /* Fila 925: el mapa de la guía, debajo de la tarea elegida. Pulsar una caja elige esa tarea en la lista. */
    function valoresDelDato(campo) {
      var c = (window.GuiasCuando ? GuiasCuando.campos() : []).filter(function (x) { return U.normalizar(x.nombre) === U.normalizar(campo); })[0];
      return c ? c.valores.slice() : [];
    }
    function pintarMapa() {
      var caja = $('gsh-mapa');
      if (!caja || !window.GuiaMapaDibujo) return;
      caja.innerHTML = GuiaMapaDibujo.cajaHTML(tareas, nombreTipo, { valores: valoresDelDato });
      GuiaMapaDibujo.enganchar(caja, function (id) {
        for (var i = 0; i < tareas.length; i++) if (tareas[i].id === id) { elegir(i); return; }
      });
    }

    function meter(pos, rotulo) {
      cambio();
      tareas.splice(pos, 0, rotulo ? { id: GuiasGuion.nuevoId(), texto: '', rotulo: true } : { id: GuiasGuion.nuevoId(), texto: '' });
      elegida = pos;
      pintarTodo(pos);
    }
    function mover(desde, destino) {   /* `destino`: el sitio, contando la tarea aún en su lugar */
      if (desde < 0 || desde >= tareas.length) return;
      cambio();
      if (D && tareas[desde]) D.pista(tareas[desde].id);
      var g = tareas.splice(desde, 1)[0];
      if (destino > desde) destino--;
      destino = Math.max(0, Math.min(tareas.length, destino));
      tareas.splice(destino, 0, g);
      elegida = destino;
      pintarTodo();
    }
    function elegir(i) {
      var venia = !!(R && R.mostrando);   /* fila 824: si se enseñaban los cambios de los asuntos, ahora se enseña la tarea */
      if (R) R.deja();
      if (elegida === i && !venia) return;
      elegida = i;
      Array.prototype.forEach.call(document.querySelectorAll('#gsh-lista .gsh-fila'), function (f) { f.classList.toggle('elegida', +f.dataset.pos === i); });
      pintarDetalle();
    }

    function pintarLista(foco) {
      cambio();
      pintarMapa();
      var caja = $('gsh-lista');
      if (!caja) return;
      caja.innerHTML = '';
      if (!tareas.length) caja.innerHTML = '<p class="vacio">Todavía no hay tareas. Añade la primera.</p>';
      var n = 0;
      tareas.forEach(function (g, i) {
        if (!g.rotulo) n++;
        var f = document.createElement('div');
        f.className = 'gsh-fila' + (g.rotulo ? ' gsh-rotulo' : '') + (i === elegida ? ' elegida' : '');
        f.dataset.pos = i;
        f.draggable = true;
        f.innerHTML = '<span class="gsh-asa" title="Arrastra para cambiarla de sitio" aria-hidden="true">⠿</span>' +
          '<span class="gsh-num">' + (g.rotulo ? '' : n) + '</span>' +
          '<div class="gsh-cuerpo"><input class="campo gsh-texto" value="' + esc(g.texto) + '" placeholder="' + (g.rotulo ? 'Escribe el rótulo' : 'Escribe la tarea') + '" aria-label="' + (g.rotulo ? 'Rótulo' : 'Tarea ' + n) + '">' + marcasHTML(g) + '</div>' +
          '<button type="button" class="gsh-meter" title="Meter una tarea aquí debajo" aria-label="Meter una tarea debajo">+</button>';
        var caja2 = f.querySelector('.gsh-texto');
        f.addEventListener('click', function (e) { if (!e.target.classList.contains('gsh-meter')) elegir(i); });
        caja2.addEventListener('focus', function () { elegir(i); });
        caja2.addEventListener('input', function () { g.texto = caja2.value; var d = $('gsh-d-frase'); if (d && elegida === i) d.value = caja2.value; pintarMapa(); });
        caja2.addEventListener('change', cambio);   /* fila 1023: todo lo escrito hasta salir del campo es un solo cambio */
        caja2.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); meter(i + 1, false); }
          else if (e.key === 'Backspace' && !caja2.value && tareas.length > 1) { e.preventDefault(); cambio(); tareas.splice(i, 1); elegida = Math.max(0, i - 1); pintarTodo(elegida); }
        });
        f.querySelector('.gsh-meter').addEventListener('click', function (e) { e.stopPropagation(); meter(i + 1, false); });
        f.addEventListener('dragstart', function (e) { arrastrada = i; f.classList.add('arrastrando'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); });
        f.addEventListener('dragend', function () { arrastrada = null; pintarLista(); });
        f.addEventListener('dragover', function (e) {
          if (arrastrada === null) return;
          e.preventDefault();
          var r = f.getBoundingClientRect(), antes = e.clientY < r.top + r.height / 2;
          f.classList.toggle('encima-antes', antes); f.classList.toggle('encima-despues', !antes);
        });
        f.addEventListener('dragleave', function () { f.classList.remove('encima-antes', 'encima-despues'); });
        f.addEventListener('drop', function (e) {
          e.preventDefault();
          if (arrastrada === null) return;
          var r = f.getBoundingClientRect(), desde = arrastrada;
          arrastrada = null;
          mover(desde, i + (e.clientY < r.top + r.height / 2 ? 0 : 1));
        });
        caja.appendChild(f);
      });
      if (foco != null) { var c = caja.querySelectorAll('.gsh-texto')[foco]; if (c) c.focus(); }
    }

    /* La tarea elegida, en grande. Lo escrito aquí se apunta en `g` al momento y se repinta solo lo que cambia a la izquierda. */
    function guardarCopiaMostrada() {   /* fila 783: lo escrito en el formulario de la carpeta pasa a la tarea que se estaba viendo */
      var f = $('gsh-copiar-form');
      if (mostrada && mostrada.accion === 'copiar' && f && f.querySelector('.tcp-form')) mostrada.receta = TareaCopiarEditor.leer(f) || {};
    }

    function pintarDetalle() {
      guardarCopiaMostrada();
      cambio();
      var caja = $('gsh-der'), g = tareas[elegida];
      if (R && R.mostrando && caja) { mostrada = null; R.pintarDetalle(caja); return; }
      mostrada = g || null;
      if (!caja) return;
      if (!g) { caja.innerHTML = '<p class="vacio">Elige una tarea de la lista para verla entera.</p>'; return; }
      var rot = !!g.rotulo, antigua = !A || A.conPapelAntiguo(g);   /* fila 1020: sin papel ni casilla, la tarea ofrece «+ Acción» */
      caja.innerHTML = '<h4 class="gsh-der-titulo">' + (rot ? 'Rótulo' : 'Tarea ' + numeroDe(elegida)) + '</h4>' +
        '<div class="gsh-grupo"><label class="etiqueta" for="gsh-d-frase">' + (rot ? 'Rótulo' : 'Frase') + '</label><input class="campo" id="gsh-d-frase" value="' + esc(g.texto) + '"></div>' +
        (rot ? '' : '<div class="gsh-dos-grupos">' + (antigua ? '<div class="gsh-grupo"><label class="etiqueta">Papel</label>' +
          (window.TareaPapelPintar ? TareaPapelPintar.selectorHTML('gsh-papel', g.papel, 'Papel de la tarea ' + numeroDe(elegida)) : '') +
          '<div id="gsh-recorrido"></div></div>' : A.bloqueHTML(g, asunto)) + '<div class="gsh-grupo"><div id="gsh-cuando-sitio"></div>' +
          (window.GuiaEsperaA ? '<div class="gsh-espera">' + GuiaEsperaA.selectorHTML(g) + '</div>' : '') +   /* fila 785: «Después se espera a» */
          (window.AbrirPagina ? '<div class="gsh-donde ap-donde"><span class="etiqueta">Dónde se hace</span>' + AbrirPagina.opcionesHTML(AbrirPagina.limpiar(g.abrir), 'gsh-ap') + '</div>' : '') +   /* fila 1052 */
          '</div></div>' +
          '<div class="gsh-grupo"><label class="etiqueta" for="gsh-d-como">Cómo se hace <span class="gsh-opcional">(opcional)</span></label>' +   /* fila 707 */
          '<textarea class="campo gsh-como" id="gsh-d-como" placeholder="Explicación, pasos, ruta de Séneca o normativa">' + esc(g.comoSeHace) + '</textarea></div>' +
          (antigua && window.TareaCopiarEditor ? '<div class="gsh-grupo"><label class="rt-opcion"><input type="checkbox" id="gsh-d-copiar"' + (g.accion === 'copiar' ? ' checked' : '') + '> Copia a otra carpeta el papel de la tarea de encima</label>' +
            '<div id="gsh-copiar-form"></div></div>' : '')) +
        '<div class="gsh-mandos"><button type="button" class="boton" id="gsh-subir"' + (elegida === 0 ? ' disabled' : '') + '>↑ Subir</button>' +
        '<button type="button" class="boton" id="gsh-bajar"' + (elegida === tareas.length - 1 ? ' disabled' : '') + '>↓ Bajar</button>' +
        '<button type="button" class="boton boton-peligro" id="gsh-quitar">' + (rot ? 'Quitar este rótulo' : 'Quitar esta tarea') + '</button></div>';
      var pos = elegida;
      $('gsh-d-frase').oninput = function () {
        g.texto = this.value;
        var c = document.querySelectorAll('#gsh-lista .gsh-texto')[pos];
        if (c) c.value = this.value;
        pintarMapa();
      };
      $('gsh-d-frase').addEventListener('change', cambio);   /* fila 1023 */
      if (!rot) {
        var papel = caja.querySelector('.gsh-papel');
        var pintarRecorrido = function () { var r = $('gsh-recorrido'); if (r) r.innerHTML = window.GuiaSinHitosMapa ? GuiaSinHitosMapa.recorridoHTML(g.papel) : ''; };
        pintarRecorrido();
        if (!antigua) A.enganchar(caja, g, asunto, tareas, function () { pintarTodo(); });   /* fila 1020 */
        if (papel) papel.onchange = function () {
          if (papel.value) g.papel = papel.value; else delete g.papel;
          if (A && !A.conPapelAntiguo(g)) pintarDetalle(); else pintarRecorrido();   /* sin papel, sale «+ Acción» */
          pintarLista();
        };
        if (window.GuiasCuando) {
          var bloque = null;
          var alCambiarCuando = function () { if (bloque) { g.soloSi = GuiasCuando.leer(bloque); pintarLista(); } };
          bloque = GuiasCuando.bloque(g.soloSi, 'gsh-cuando', alCambiarCuando);
          $('gsh-cuando-sitio').appendChild(bloque);
          bloque.addEventListener('change', alCambiarCuando);
        }
        if (window.GuiaEsperaA) GuiaEsperaA.enganchar($('gsh-d-espera'), g, pintarLista);
        var donde = caja.querySelector('.gsh-donde');
        if (donde) AbrirPagina.engancharOpciones(donde, function (nuevo, control, porTipo) {
          if (nuevo) g.abrir = nuevo; else delete g.abrir;
          if (!porTipo) { cambio(); return; }   /* lo escrito no repinta: no se pierde el foco ni la pulsación de «Guardar» */
          pintarTodo();
          var marcado = document.querySelector('#gsh-der [data-ap-tipo="' + (nuevo ? nuevo.tipo : '') + '"]');
          if (marcado) marcado.focus();
        });
        var cop = $('gsh-d-copiar');
        if (cop) {
          var ponerForm = function () {
            var f = $('gsh-copiar-form');
            f.innerHTML = g.accion === 'copiar' ? TareaCopiarEditor.formularioHTML(g.receta, 'El papel de la tarea de encima, cuando queda registrado.') : '';
            if (g.accion === 'copiar') TareaCopiarEditor.enganchar(f);
          };
          ponerForm();
          cop.onchange = function () {
            if (cop.checked) { g.accion = 'copiar'; g.receta = g.receta || {}; delete g.papel; } else { delete g.accion; delete g.receta; }
            pintarDetalle(); pintarLista();
          };
        }
        $('gsh-d-como').oninput = function () { var tenia = !!String(g.comoSeHace || '').trim(); g.comoSeHace = this.value; if (tenia !== !!this.value.trim()) pintarLista(); };
        $('gsh-d-como').addEventListener('change', cambio);   /* fila 1023 */
      }
      $('gsh-subir').onclick = function () { mover(pos, pos - 1); };
      $('gsh-bajar').onclick = function () { mover(pos, pos + 2); };
      $('gsh-quitar').onclick = function () { cambio(); tareas.splice(pos, 1); elegida = Math.max(0, Math.min(pos, tareas.length - 1)); pintarTodo(); };
    }

    function pintarTodo(foco) { pintarLista(foco); pintarDetalle(); }

    /* Lo que se guarda: cada tarea con lo suyo (un rótulo solo lleva su texto). */
    function limpias() {
      guardarCopiaMostrada();
      tareas.forEach(function (g) {
        g.texto = String(g.texto || '').trim();
        if (window.GuiaEsperaA) GuiaEsperaA.limpiar(g);
        if (g.rotulo) { delete g.papel; delete g.comoSeHace; delete g.soloSi; delete g.ayuda; delete g.abrir; return; }
        var como = String(g.comoSeHace || '').trim();
        if (como) g.comoSeHace = como; else delete g.comoSeHace;
        var si = window.SoloSi ? SoloSi.normalizar(g.soloSi) : null;
        if (si) g.soloSi = si; else delete g.soloSi;
        if (!g.papel) delete g.papel;
        if (g.accion === 'copiar') delete g.papel;   /* fila 783: la que copia no es de papel */
      });
    }

    $('gsh-anadir').onclick = function () { meter(tareas.length, false); };
    $('gsh-anadir-rotulo').onclick = function () { meter(tareas.length, true); };   /* fila 706 */
    $('gsh-cancelar').onclick = function () { $('cuadro-cancelar').click(); };
    $('gsh-guardar').onclick = function () { $('cuadro-aceptar').click(); };
    pintarTodo();
    if (R) R.cargar($('gsh-cambios'));

    return esperar.then(function (ok) {
      if (cuadro) cuadro.classList.remove('cuadro-gsh');
      if (D) D.quitar(ambito);   /* fila 1023: al cerrar la pantalla no queda nada que deshacer aquí */
      if (window.AyudasTareaEditor) { AyudasTareaEditor.alRepintar(null); AyudasTareaEditor.olvidarEstado(); }   /* fila 1020 */
      Array.prototype.forEach.call(document.querySelectorAll('#capa .gsh-confirma'), function (c) { c.remove(); });
      if (R) R.alTerminar(!!ok);
      if (!ok) return null;
      limpias();
      var guion = GuiasGuion.normalizar(tareas);   /* sin frase, la tarea no se guarda */
      if (!guion.length) return resto;
      var nuevo = paso ? Object.assign({}, paso, { guion: guion }) : { id: G.nuevoId(), titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion };
      return G.normalizar(resto.concat([nuevo]));
    });
  }

  return { editar: editar };
})();
window.GuiaSinHitos = GuiaSinHitos;
