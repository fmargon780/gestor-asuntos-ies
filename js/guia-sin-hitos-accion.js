/* ============================================================
   guia-sin-hitos-accion.js — la acción de la tarea y «Guardar y llevar a los asuntos abiertos» en la pantalla grande de la guía
   (fila 1020, docs/1020-ACCION-DESDE-AJUSTES.md; la pantalla es js/guia-sin-hitos.js).

   Con la guía de un tipo «sin hitos» abierta desde Ajustes (o «⋯» › «Cambiar la guía…»), la tarea elegida enseña lo mismo que
   en un asunto con «Guía» encendida: «+ Acción» y su panel (js/ayudas-tarea-editor.js, el mismo panel y las mismas preguntas).
   Aquí no hay asunto y nada se guarda al momento: lo elegido cambia la lista de tareas de la pantalla y llega a la guía del
   tipo solo con «Guardar». Una tarea que ya tiene papel o la casilla «Copia a otra carpeta…» los sigue enseñando como antes.

   En la cabecera, junto a «Guardar», «Guardar y llevar a los asuntos abiertos»: antes pide confirmar (una capa dentro de la
   propia pantalla: abrir otra ventana encima la cerraría y se perdería lo escrito). Lo que se pone al día en cada asunto es
   lo de la fila 1018 (AsuntoGuiaEncendida.llevarALosAbiertos).
   ============================================================ */
var GuiaSinHitosAccion = (function () {

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  /* Un asunto mínimo con el tipo (y su categoría): lo único que piden las preguntas del panel. */
  function asuntoDe(tipo) {
    var info = ((window.App && App.E && App.E.tipos) || []).filter(function (t) { return t.tipo === tipo; })[0];
    var categoria = (info && info.categoria) || '';
    return { nombre: '', leido: { tipo: tipo, categoria: categoria }, ficha: { tipo: tipo, categoria: categoria } };
  }

  /* ¿Lleva el papel de siempre o la casilla de copiar? Entonces sigue como antes y no ofrece «+ Acción». */
  function conPapelAntiguo(g) { return !!(g.papel || g.accion === 'copiar'); }

  /* La marca de la lista de la izquierda: «Registrar · CERTIFICADO». */
  function marcaHTML(g) {
    var d = g.ayuda && window.AyudasTarea ? AyudasTarea.de(g.ayuda.tipo) : null;
    if (!d) return '';
    return '<span class="gsh-marca gsh-marca-accion">' + esc(d.nombre + (g.ayuda.doc ? ' · ' + g.ayuda.doc : '')) + '</span>';
  }

  /* El bloque de la acción, a la derecha, donde antes estaba «Papel». */
  function bloqueHTML(g, a) {
    var E = window.AyudasTareaEditor, cuerpo;
    if (soloLectura()) {
      cuerpo = g.ayuda ? '<p class="suave">' + esc(AyudasTarea.resumen(g.ayuda)) + '</p>' : '<p class="suave">Sin acción.</p>';
    } else if (g.ayuda) {
      cuerpo = E.panelHTML(a, g, { sinHecho: true });
    } else if (E.estaAbierta(g.id)) {
      cuerpo = E.panelHTML(a, g);
    } else {
      cuerpo = '<button type="button" class="enlace ay-mas" id="gsh-mas-accion">+ Acción</button>';
    }
    return '<div class="gsh-grupo gsh-accion"><label class="etiqueta">Acción</label>' + cuerpo + '</div>';
  }

  /* Engancha el bloque. `tareas`: la lista de la pantalla; `repintar`: vuelve a pintar la lista y la tarea elegida. */
  function enganchar(caja, g, a, tareas, repintar) {
    var E = window.AyudasTareaEditor;
    var mas = caja.querySelector('#gsh-mas-accion');
    if (mas) mas.onclick = function () { E.abrir(g.id); repintar(); };
    if (!caja.querySelector('.ay-panel')) return;
    var cambia = function (aplicar) { return function () { try { aplicar.apply(null, arguments); } catch (e) { U.fallo('No he podido cambiar la acción', e); } repintar(); }; };
    E.enganchar(caja, a, g, function (control, queNo, hacer) { try { hacer(); } catch (e) { U.fallo('No he podido ' + queNo, e); } }, {
      poner: cambia(function (gid, tipo) { E.aplicarPoner(tareas, gid, tipo); }),
      campo: cambia(function (gid, campo, valor) { E.aplicarCampo(tareas, gid, campo, valor); }),
      quitar: cambia(function (gid) { E.aplicarQuitar(tareas, gid); }),
      repintar: repintar,
      sinVentanas: true
    });
  }

  /* ---------- «Guardar y llevar a los asuntos abiertos» ---------- */

  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  /* Cuántos asuntos abiertos del tipo se pueden poner al día; `alTener(n)` cuando se sabe. */
  function contar(tipo, alTener) {
    var G = window.AsuntoGuiaEncendida;
    if (!G || !G.clavesAbiertas) { alTener(0); return; }
    G.clavesAbiertas(tipo).then(function (claves) { alTener(claves.length); }, function () { alTener(0); });
  }

  /* La confirmación, dentro de la pantalla grande. Resuelve true con «Guardar y llevar», false con «Ahora no». */
  function confirmar(cuadro, tipo, n) {
    return new Promise(function (resolver) {
      var capa = document.createElement('div');
      capa.className = 'gsh-confirma';
      capa.innerHTML = '<div class="gsh-confirma-caja" role="dialog" aria-label="Guardar y llevar"><h4>Guardar y llevar</h4>' +
        '<p>Se guardará la guía y se pondrá al día ' + (n === 1 ? 'el asunto abierto' : 'los ' + n + ' asuntos abiertos') + ' de ' + esc(tipo) + ': sus tareas sin hacer con la guía de ahora ' +
        '(la frase, la acción, el «Cuándo se hace» y el orden). Las tareas ya hechas no se tocan, ni las que son «solo aquí» de cada asunto. Se añaden las tareas que les falten.</p>' +
        '<div class="gsh-confirma-botones"><button type="button" class="boton" id="gsh-llevar-no">Ahora no</button>' +
        '<button type="button" class="boton boton-principal" id="gsh-llevar-si">Guardar y llevar</button></div></div>';
      cuadro.appendChild(capa);
      function fin(v) { if (capa.parentNode) capa.parentNode.removeChild(capa); resolver(v); }
      capa.querySelector('#gsh-llevar-no').onclick = function () { fin(false); };
      capa.querySelector('#gsh-llevar-si').onclick = function () { fin(true); };
      capa.querySelector('#gsh-llevar-si').focus();
    });
  }

  /* El botón de la cabecera, ya pintado: se enciende si hay asuntos abiertos; si no, dice por qué no. */
  function prepararBoton(tipo, cuadro, alElegir) {
    var b = document.getElementById('gsh-guardar-llevar');
    if (!b) return;
    b.disabled = true;
    contar(tipo, function (n) {
      if (!document.getElementById('gsh-guardar-llevar')) return;   /* la pantalla ya se cerró */
      if (!n) { var nota = document.getElementById('gsh-llevar-nota'); if (nota) nota.textContent = 'No hay asuntos abiertos de este tipo'; return; }
      b.disabled = false;
    });
    b.onclick = function () {
      contar(tipo, function (n) {
        if (!n) return;
        confirmar(cuadro, tipo, n).then(function (si) { if (si) alElegir(); });
      });
    };
  }

  function botonHTML() {
    if (soloLectura()) return '';
    return '<button type="button" class="boton boton-principal" id="gsh-guardar-llevar" disabled>Guardar y llevar a los asuntos abiertos</button>' +
      '<span class="nota gsh-llevar-nota" id="gsh-llevar-nota"></span>';
  }

  return { asuntoDe: asuntoDe, conPapelAntiguo: conPapelAntiguo, marcaHTML: marcaHTML, bloqueHTML: bloqueHTML, enganchar: enganchar,
           botonHTML: botonHTML, prepararBoton: prepararBoton, confirmar: confirmar, plural: plural };
})();
window.GuiaSinHitosAccion = GuiaSinHitosAccion;
