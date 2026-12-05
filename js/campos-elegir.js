/* ============================================================
   campos-elegir.js — la ventana de «Campo variable» (fila 528,
   docs/528-LISTA-DE-CAMPOS.md, puntos 8 a 10; fila 838,
   docs/838-VENTANA-DE-ELEGIR-CAMPO.md). Sustituye al buscador
   pequeño de js/huecos-buscador.js, que sigue siendo quien monta el
   botón y mete el texto donde estaba el cursor (`HuecosBuscador.montar`).

   Arriba: buscador en todos los grupos (nombre, «Qué es», materia, tabla
   o columna). A la izquierda, los grupos: De este tipo (los campos que ya
   usan las plantillas del tipo; sin tipo, la ventana se abre por Persona),
   Persona, Tutores, Asunto, Documento, Fechas, Centro, Firmantes y Del
   trámite (por materias). En el centro, los campos del grupo, cada uno con
   su nombre, lo que es, un ejemplo y su origen. Primero salen los que sirven
   para la clase de persona del tipo; los demás, tras «Ver N de otra clase de
   persona». Si lo escrito en el buscador no es un campo que exista, la última
   línea es «+ Crear «…»»: los pasos de js/campos-crear-pasos.js (palabra
   genérica sola, campos parecidos, formulario) y el campo queda puesto.
   Crear un campo a partir de otros ya no se ofrece aquí: Ajustes › El centro
   › Campos.

   CamposElegir.abrir({ tipo: 'nombre del tipo' | función, alElegir(campo, para) })

   Fila 530 (desde un asunto, js/campo-elegir-en-asunto.js): `soloGuardables`
   deja solo los campos que se pueden guardar en un asunto (de un fichero,
   calculados, propios y los {campo:…} escritos a mano) y `para`
   ([{ valor, texto }]) pone abajo el desplegable «Para»: su valor llega a
   `alElegir` como segundo argumento.
   ============================================================ */
var CamposElegir = (function () {

  var abierto = null;

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }

  function categoriaDelTipo(nombre) {
    var q = U.normalizar(nombre || '');
    if (!q) return '';
    var t = ((window.App && App.E && App.E.tipos) || []).filter(function (x) { return U.normalizar(x.tipo || '') === q; })[0];
    return t ? t.categoria : '';
  }

  function cerrar() {
    if (!abierto) return;
    var a = abierto;
    abierto = null;
    document.removeEventListener('keydown', a.tecla, true);
    if (a.capa.parentNode) a.capa.parentNode.removeChild(a.capa);
  }

  async function abrir(ctx) {
    cerrar();
    var tipo = typeof ctx.tipo === 'function' ? ctx.tipo() : (ctx.tipo || '');
    var categoria = categoriaDelTipo(tipo);
    var entrada = await CamposListaDatos.entrada();
    var lista = CamposLista.reunir(entrada);
    /* Fila 627: campos que no se ofrecen (el asunto de un correo no lleva los del documento). */
    if (ctx.ocultar && ctx.ocultar.length) lista = lista.filter(function (c) { return ctx.ocultar.indexOf(c.id) === -1; });
    if (ctx.soloGuardables) lista = lista.filter(function (c) { return c.propioId || c.calculadoId || c.escritoAMano || c.id.indexOf('f:') === 0; });
    /* Fila 722: las columnas de la lista pegada de los asuntos de grupo de este tipo, en su grupo «De la lista del asunto». */
    if (window.DatosDeLista && tipo && !ctx.soloGuardables) {
      try { await DatosDeLista.preparar(); } catch (e) { /* sin lista, sin grupo */ }
      lista = lista.concat(CamposLista.deLista(DatosDeLista.columnasDeTipo(tipo)));
    }
    var hayLista = lista.some(function (c) { return c.grupo === CamposLista.GRUPO_LISTA; });
    var personas = await CamposListaDatos.personas(categoria === 'PERSONAL' ? 'PERSONAL' : 'ALUMNADO');
    var persona = personas[0];
    /* Fila 838: «De este tipo», los campos que ya usan las plantillas del tipo; sin tipo, se abre por Persona. */
    var delTipo = tipo ? CamposDeEsteTipo.campos(lista, await CamposDeEsteTipo.textosDelTipo(tipo, categoria)) : [];
    var materias = CamposMaterias.de(entrada.config);
    var textoCrear = ctx.textoCrear || (ctx.soloGuardables ? 'Crear y añadir' : 'Crear y poner');
    var st = { q: '', g: tipo ? CamposLista.GRUPO_DEL_TIPO : 'Persona', verOtros: false, modo: 'lista', sel: 0, para: ctx.para && ctx.para.length ? ctx.para[0].valor : '' };

    var capa = document.createElement('div');
    capa.className = 'capa capa-campos';
    capa.innerHTML = '<div class="cuadro cuadro-campos" role="dialog" aria-modal="true" aria-label="Elegir un campo"></div>';
    document.body.appendChild(capa);
    var cuadro = capa.firstChild;

    function tecla(ev) {
      if (ev.key !== 'Escape') return;
      ev.preventDefault(); ev.stopPropagation();
      cerrar();
    }
    document.addEventListener('keydown', tecla, true);
    abierto = { capa: capa, tecla: tecla };
    capa.addEventListener('mousedown', function (ev) { if (ev.target === capa) cerrar(); });

    /* Fila 806: la tabla de las personas del grupo pide sus columnas (las que no son datos salen en blanco). */
    async function elegir(campo) {
      cerrar();
      if (campo && /^\{\{TABLA PERSONAS DEL GRUPO:/i.test(campo.marca || '')) {
        var inicio = 'Apellidos y nombre | Sí | No | Firma';
        var ok = await U.preguntar('Tabla de las personas del grupo',
          '<p>Columnas, separadas por barras (|)</p><input type="text" id="ce-columnas" class="entrada" value="' + esc(inicio) + '" style="width:100%">' +
          '<p class="ayuda">«Apellidos y nombre», «Nº escolar» y «Unidad» se rellenan solas; las demás columnas salen en blanco.</p>', 'Poner');
        var caja = document.getElementById('ce-columnas');
        var cols = ok && caja ? caja.value.split('|').map(function (x) { return x.trim(); }).filter(Boolean) : null;
        if (!ok) return;
        campo = Object.assign({}, campo, { marca: '{{TABLA PERSONAS DEL GRUPO: ' + (cols && cols.length ? cols.join(' | ') : inicio) + '}}' });
      }
      ctx.alElegir(campo, st.para);
    }
    function porId(id) { return lista.filter(function (c) { return c.id === id; })[0]; }

    /* Los ejemplos se calculan una vez, al abrir: así filtrar al escribir es inmediato y Enter elige siempre lo que se ve. */
    var ejemplos = {};
    for (var i = 0; i < lista.length; i++) ejemplos[lista[i].id] = await CamposListaDatos.ejemplo(lista[i], persona);

    function pintar() {
      var q = st.q.trim();
      var visibles = q ? CamposLista.buscar(lista, q) : (st.g === CamposLista.GRUPO_DEL_TIPO ? delTipo : lista.filter(function (c) { return c.grupo === st.g; }));
      var buenos = visibles.filter(function (c) { return CamposLista.sirveParaClase(c, categoria); });
      var otros = visibles.filter(function (c) { return !CamposLista.sirveParaClase(c, categoria); });
      var puedeCrear = !!q && !CamposParecidos.existe(q, lista);
      function fila(c) {
        var ej = ejemplos[c.id];
        return '<button type="button" class="campos-fila-campo" data-id="' + esc(c.id) + '"><span class="campos-fila-nombre">' + esc(c.nombre) +
          (q ? ' <span class="suave pequeno">· ' + esc(c.grupo) + (c.materia ? ' · ' + esc(c.materia) : '') + '</span>' : '') +
          (c.que ? '<span class="campos-fila-que suave pequeno">' + esc(c.que) + '</span>' : '') + '</span>' +
          '<span class="campos-fila-ej suave pequeno">' + (ej ? '→ ' + esc(ej) : '<em>sin dato</em>') + '</span>' +
          '<span class="campos-etq' + (c.origen === 'Manual' ? ' etq-manual' : c.origen === 'Calculado' ? ' etq-calculado' : '') + '">' + esc(CamposLista.rutaCorta(c) || c.origen) + '</span></button>';
      }
      /* «Del trámite» sin buscar: por materias, cada una con su rótulo. */
      var porMaterias = !q && st.g === 'Del trámite' ? CamposMaterias.agrupar(buenos, materias) : null;
      var buenosEnOrden = porMaterias ? porMaterias.reduce(function (t, m) { return t.concat(m.campos); }, []) : buenos;
      var vacio = q ? 'Ningún campo con ese nombre.' : (st.g === CamposLista.GRUPO_DEL_TIPO ? 'Las plantillas de este tipo todavía no usan ningún campo.' : 'Este grupo no tiene campos.');
      var centro;
      if (st.modo === 'crear') centro = '<div id="ce-crear" class="campos-elegir-crear"></div>';
      else {
        centro = (st.g === CamposLista.GRUPO_DEL_TIPO && !q && tipo ? '<p class="suave pequeno" style="margin:2px 6px 6px">Los que ya usan las plantillas de ' + esc(tipo) + '</p>' : '') +
          (q ? '<p class="suave pequeno" style="margin:2px 6px 6px">' + visibles.length + ' en todos los grupos (busca en el nombre y en «Qué es»)</p>' : '') +
          (porMaterias ? porMaterias.map(function (m) { return '<h4 class="campos-materia">' + esc(m.nombre) + '</h4>' + m.campos.map(fila).join(''); }).join('')
            : buenos.map(fila).join('')) +
          (!buenos.length && !otros.length ? '<p class="suave" style="margin:6px" id="ce-vacio">' + vacio + '</p>' : '') +
          (otros.length ? (st.verOtros ? '<p class="suave pequeno" style="margin:10px 6px 2px">Son de otra clase de persona: en este tipo pueden salir vacíos.</p>' + otros.map(fila).join('')
            : '<button type="button" class="boton" id="ce-ver-otros" style="margin-top:8px">Ver ' + otros.length + ' de otra clase de persona</button>') : '') +
          (puedeCrear ? '<button type="button" class="campos-crear-linea" id="ce-crear-linea"><span>+ Crear «' + esc(q) + '»</span><span class="suave pequeno">Un dato nuevo que se escribe en el asunto</span></button>' : '');
      }
      cuadro.innerHTML =
        '<div class="campos-elegir-cab"><div class="campos-elegir-titulo"><h3>Elegir un campo</h3>' + (tipo ? '<span class="suave pequeno">para ' + esc(tipo) + '</span>' : '') +
        '<button type="button" class="boton" id="ce-cerrar" style="margin-left:auto">Cerrar</button></div>' +
        (st.modo === 'crear' ? '' : '<input type="search" id="ce-buscar" class="campo" placeholder="Busca por nombre o por lo que es, o escribe el nombre de un campo nuevo" aria-label="Buscar un campo, o escribir el nombre de uno nuevo" autocomplete="off" value="' + esc(st.q) + '">') + '</div>' +
        (st.modo === 'crear' ? '<div class="campos-elegir-cuerpo campos-elegir-cuerpo-crear"><div class="campos-elegir-centro" id="ce-centro">' + centro + '</div></div>' :
        '<div class="campos-elegir-cuerpo"><div class="campos-elegir-grupos">' +
        CamposLista.GRUPOS.concat(hayLista ? [CamposLista.GRUPO_LISTA] : []).map(function (g) {
          var de = g === CamposLista.GRUPO_DEL_TIPO ? delTipo : lista.filter(function (c) { return c.grupo === g; });
          var n = de.filter(function (c) { return CamposLista.sirveParaClase(c, categoria); }).length;
          return '<button type="button" class="campos-grupo' + (!q && st.g === g && st.modo === 'lista' ? ' on' : '') + '" data-g="' + esc(g) + '"><span>' + esc(g) + '</span><span>' + n + '</span></button>';
        }).join('') + '</div><div class="campos-elegir-centro" id="ce-centro">' + centro + '</div></div>') +
        '<div class="campos-elegir-pie">' +
        (ctx.para && ctx.para.length > 1 ? '<span class="campos-elegir-para"><label class="suave pequeno" for="ce-para">Para</label> <select id="ce-para" class="campo">' +
          ctx.para.map(function (o) { return '<option value="' + esc(o.valor) + '"' + (o.valor === st.para ? ' selected' : '') + '>' + esc(o.texto) + '</option>'; }).join('') + '</select></span>' : '') +
        '<span class="suave pequeno">' + (persona ? 'Ejemplos con ' + esc(persona.nombre) : '') + '</span>' +
        '<span class="suave pequeno" id="ce-pie-ajustes">Crear un campo a partir de otros: Ajustes › El centro › Campos</span></div>';

      cuadro.querySelector('#ce-cerrar').onclick = cerrar;
      var paraSel = cuadro.querySelector('#ce-para');
      if (paraSel) paraSel.onchange = function () { st.para = paraSel.value; };
      if (st.modo === 'crear') {
        CamposCrearPasos.pintar(cuadro.querySelector('#ce-crear'), {
          nombre: q,
          textoCrear: textoCrear,
          lista: function () { return lista; },
          materias: function () { return materias; },
          alElegir: elegir,
          alCrear: function (p) { cerrar(); ctx.alElegir({ nombre: p.nombre, marca: CamposLista.marcaDeCampo(p.nombre), id: 'p:' + p.id, propioId: p.id }, st.para); },
          alCancelar: function () { st.modo = 'lista'; pintar.yaEnfocado = false; pintar(); }
        });
        return;
      }
      var b = cuadro.querySelector('#ce-buscar');
      b.oninput = function () { st.q = b.value; st.modo = 'lista'; st.sel = 0; pintar(); var n = cuadro.querySelector('#ce-buscar'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
      var ordenVisible = buenosEnOrden.concat(st.verOtros ? otros : []);
      var filas = cuadro.querySelectorAll('.campos-fila-campo');
      function marcar(i) {
        if (!ordenVisible.length) return;
        st.sel = (i + ordenVisible.length) % ordenVisible.length;
        Array.prototype.forEach.call(filas, function (f, n) { f.classList.toggle('elegido', n === st.sel); });
        if (filas[st.sel] && filas[st.sel].scrollIntoView) filas[st.sel].scrollIntoView({ block: 'nearest' });
      }
      marcar(st.sel < ordenVisible.length ? st.sel : 0);
      function crear() { st.modo = 'crear'; pintar(); }
      b.onkeydown = function (ev) {
        if (ev.key === 'ArrowDown') { ev.preventDefault(); marcar(st.sel + 1); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); marcar(st.sel - 1); }
        else if (ev.key === 'Enter') { ev.preventDefault(); if (ordenVisible[st.sel]) elegir(ordenVisible[st.sel]); else if (puedeCrear) crear(); }
      };
      Array.prototype.forEach.call(cuadro.querySelectorAll('[data-id]'), function (x) { x.onclick = function () { elegir(porId(x.getAttribute('data-id'))); }; });
      Array.prototype.forEach.call(cuadro.querySelectorAll('.campos-grupo'), function (x) { x.onclick = function () { st.g = x.getAttribute('data-g'); st.q = ''; st.modo = 'lista'; st.verOtros = false; st.sel = 0; pintar(); }; });
      var vo = cuadro.querySelector('#ce-ver-otros');
      if (vo) vo.onclick = function () { st.verOtros = true; pintar(); };
      var cl = cuadro.querySelector('#ce-crear-linea');
      if (cl) cl.onclick = crear;
      var enfocar = cuadro.querySelector('#ce-buscar');
      if (enfocar && !pintar.yaEnfocado) { enfocar.focus(); pintar.yaEnfocado = true; }
    }
    pintar();
  }

  return { abrir: abrir, cerrar: cerrar, categoriaDelTipo: categoriaDelTipo };
})();
window.CamposElegir = CamposElegir;
