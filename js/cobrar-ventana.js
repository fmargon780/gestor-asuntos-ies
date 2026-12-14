/* ============================================================
   cobrar-ventana.js — la ventana de «Cobrado» de una tarea de la guía (fila 943, docs/943-COBRAR-CON-LISTA-DE-PRECIOS.md).

   Concepto (el de la guía; con «Se elige en cada asunto», se busca escribiendo), Fecha (hoy), Precio por unidad (el vigente en la fecha del
   cobro, según la lista de precios de Ajustes; si se cambia la fecha, se vuelve a proponer; sin precio en esa fecha dice «Sin precio en esa fecha»
   y lo deja vacío), Unidades (1), Importe (unidades × precio, calculado al momento y se puede cambiar a mano), Forma (Efectivo, Tarjeta,
   Transferencia) y Nota. Ningún dato es obligatorio. `abrir(a, h, g)` devuelve una promesa de { fecha, concepto, conceptoId, precioId, precio, unidades,
   importe, forma, nota } o null si se cancela. Lo guarda js/tarea-hecha.js (accion «cobrado»); lo cobrado no cambia nunca al cambiar la lista:
   el cobro guarda el concepto, las unidades, el precio y el importe.
   ============================================================ */
var CobrarVentana = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  /* 0,1 → «0,10» (dos decimales, coma decimal). */
  function coma(n) { return n == null ? '' : Number(n).toFixed(2).replace('.', ','); }
  function unidadesDe(t) {
    var s = String(t == null ? '' : t).replace(',', '.').trim();
    if (!s) return null;
    var n = parseFloat(s);
    return isNaN(n) || !isFinite(n) || n < 0 ? null : n;
  }

  async function abrir(a, h, g) {
    try { await PreciosGuardado.cargar(); } catch (e) { /* con lo que haya */ }
    var inicial = g.conceptoId ? Precios.concepto(Precios.datos(), g.conceptoId) : null;
    return new Promise(function (resolver) {
      var previo = document.activeElement;
      var capa = document.createElement('div');
      capa.className = 'capa th-capa';
      var conceptos = Precios.activos(Precios.datos());
      capa.innerHTML = '<div class="cuadro th-cuadro" role="dialog" aria-modal="true" aria-labelledby="th-titulo"><h3 id="th-titulo">Cobrado · ' + esc(g.texto) + '</h3><div class="th-cuerpo">' +
        '<label class="th-rotulo" for="cv-concepto">Concepto</label><input type="text" class="campo" id="cv-concepto" list="cv-conceptos" autocomplete="off" placeholder="Escribe para buscar el concepto" value="' + esc(inicial ? inicial.nombre : '') + '">' +
        '<datalist id="cv-conceptos">' + conceptos.map(function (c) { return '<option value="' + esc(c.nombre) + '">'; }).join('') + '</datalist>' +
        '<p class="suave" id="cv-no-esta" hidden><span id="cv-no-esta-texto"></span> <button type="button" class="boton boton-chico" id="cv-crear">Crearlo</button></p>' +
        '<label class="th-rotulo" for="th-fecha">Fecha</label><input type="date" class="campo" id="th-fecha">' +
        '<label class="th-rotulo" for="cv-precio">Precio por unidad, en euros</label><input type="text" class="campo" id="cv-precio" inputmode="decimal" placeholder="1,12" autocomplete="off">' +
        '<p class="suave" id="cv-sin-precio" hidden>Sin precio en esa fecha</p>' +
        '<label class="th-rotulo" for="cv-unidades">Unidades</label><input type="text" class="campo" id="cv-unidades" inputmode="decimal" value="1" autocomplete="off">' +
        '<label class="th-rotulo" for="th-importe">Importe en euros</label><input type="text" class="campo" id="th-importe" inputmode="decimal" placeholder="1,12" autocomplete="off">' +
        '<label class="th-rotulo" for="th-forma">Forma</label><select class="campo" id="th-forma"><option value="">Sin decir</option><option>Efectivo</option><option>Tarjeta</option><option>Transferencia</option></select>' +
        '<label class="th-rotulo" for="th-nota">Nota</label><textarea class="campo" id="th-nota" rows="3" placeholder="Opcional"></textarea>' +
        '</div><div class="cuadro-botones"><button type="button" class="boton" id="th-no">Cancelar</button><button type="button" class="boton boton-principal" id="th-ok">Guardar y marcar hecha</button></div></div>';
      document.body.appendChild(capa);
      function $(id) { return capa.querySelector('#' + id); }
      $('th-fecha').value = (window.U && U.hoyIso && U.hoyIso()) || '';
      var importeAMano = false, linea = null;

      function conceptoElegido() { return Precios.dePalabras(Precios.datos(), $('cv-concepto').value); }
      /* Propone el precio vigente en la fecha del cobro. */
      function proponerPrecio() {
        var c = conceptoElegido(), v = c ? Precios.vigente(c, $('th-fecha').value) : null;
        linea = v;
        $('cv-precio').value = v ? coma(v.precio) : '';
        $('cv-sin-precio').hidden = !(c && !v);
        pintarNoEsta(false);
        recalcular();
      }
      /* Fila 961: un concepto escrito que no está en la lista se ofrece crear; con `rojo`, es que se pulsó «Guardar» sin elegir uno. */
      function pintarNoEsta(rojo) {
        var texto = $('cv-concepto').value.trim(), hay = !!texto && !conceptoElegido();
        $('cv-no-esta').hidden = !hay;
        $('cv-no-esta').style.color = hay && rojo ? '#b3261e' : '';
        $('cv-no-esta-texto').textContent = hay ? '«' + texto + '» no está en la lista de precios' + (rojo ? ': elige uno de la lista o créalo.' : '.') : '';
      }
      async function crearConcepto() {
        var nuevo = await PreciosVentana.nuevoConcepto({ nombre: $('cv-concepto').value.trim(), desde: $('th-fecha').value || undefined });
        if (!nuevo) { try { $('cv-concepto').focus(); } catch (e) { /* sin foco */ } return; }
        var dl = $('cv-conceptos');
        var op = document.createElement('option'); op.value = nuevo.nombre; dl.appendChild(op);
        $('cv-concepto').value = nuevo.nombre;
        importeAMano = false;
        proponerPrecio();
        try { $('cv-unidades').focus(); } catch (e) { /* sin foco */ }
      }
      function recalcular() {
        if (importeAMano) return;
        var p = TareaHecha.importeDe($('cv-precio').value), u = unidadesDe($('cv-unidades').value);
        $('th-importe').value = p != null && u != null ? coma(Math.round(p * u * 100) / 100) : '';
      }
      $('cv-concepto').oninput = $('cv-concepto').onchange = proponerPrecio;
      $('th-fecha').onchange = proponerPrecio;
      $('cv-precio').oninput = recalcular;
      $('cv-unidades').oninput = recalcular;
      $('th-importe').oninput = function () { importeAMano = $('th-importe').value.trim() !== ''; if (!importeAMano) recalcular(); };   /* vacío: vuelve a calcularse solo */
      proponerPrecio();

      var cerrado = false;
      function cerrar(valor) {
        if (cerrado) return;
        cerrado = true;
        document.removeEventListener('keydown', alTeclear, true);
        if (capa.parentNode) capa.parentNode.removeChild(capa);
        try { if (previo && previo.focus && document.contains(previo)) previo.focus(); } catch (e) { /* sin foco que devolver */ }
        resolver(valor);
      }
      function alTeclear(ev) {
        if (ev.key !== 'Escape') return;
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        cerrar(null);
      }
      document.addEventListener('keydown', alTeclear, true);
      function aceptar() {
        var c = conceptoElegido(), texto = $('cv-concepto').value.trim();
        if (texto && !c) { pintarNoEsta(true); return; }   /* fila 961: un concepto que no existe no se guarda */
        var precio = TareaHecha.importeDe($('cv-precio').value), importe = TareaHecha.importeDe($('th-importe').value), unidades = unidadesDe($('cv-unidades').value);
        if (($('cv-precio').value.trim() && precio == null) || ($('th-importe').value.trim() && importe == null)) { U.aviso('El importe no es un número: escríbelo como 1,12.', 'ambar'); return; }
        var r = { fecha: $('th-fecha').value || '', concepto: c ? c.nombre : texto, forma: $('th-forma').value, nota: $('th-nota').value.trim() };
        if (c) r.conceptoId = c.id;
        if (precio != null) r.precio = precio;
        if (linea && precio != null && linea.precio === precio && c) r.precioId = linea.id;   /* solo si el precio es el de la lista; uno cambiado a mano no cuenta como «usado» */
        if (unidades != null) r.unidades = unidades;
        if (importe != null) r.importe = importe;
        cerrar(r);
      }
      capa.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (!b) return;
        if (b.id === 'th-no') cerrar(null);
        else if (b.id === 'th-ok') aceptar();
        else if (b.id === 'cv-crear') crearConcepto();
      });
      $('cv-concepto').focus();
    });
  }

  return { abrir: abrir };
})();
window.CobrarVentana = CobrarVentana;
