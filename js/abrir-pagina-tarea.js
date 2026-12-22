/* ============================================================
   abrir-pagina-tarea.js — «Dónde se hace»: llevar a la pantalla de Séneca o a la página de internet de una tarea (fila 965, docs/965-LLEVAR-A-LA-PAGINA-DONDE-SE-HACE.md; tema 946).

   No es una acción: cualquier tarea de la guía puede llevar, además de su acción, `abrir: { tipo: 'seneca', ruta: [nombres del menú] }` o `abrir: { tipo: 'web', url }`
   (en la guía, fuera de `ayuda`, que ya usa `donde` para «¿Dónde queda el papel?»). Con «Guía» encendida, la línea de botones de la tarea (js/asunto-guia-mas.js) lleva el último, «Dónde se hace: Ninguno · Séneca · Página de internet» (fila 1038, docs/1038-DONDE-SE-HACE-EN-LA-LINEA-DE-BOTONES.md):
   al pulsarlo se abre debajo «Ninguno · Una pantalla de Séneca · Una página de internet», con «Ruta» (los nombres del menú tal como salen en Séneca, separados por «›») o «Dirección».
   En el asunto, junto a la frase, un botón pequeño «Abrir en Séneca» o «Abrir la página» (también en las tareas hechas, para consultar). Abrir no marca la tarea.
   - «Abrir la página»: la dirección, en una pestaña nueva (solo http o https; sin dar acceso a la pestaña de origen).
   - «Abrir en Séneca»: el robot (RobotSeneca.ir) pasa la pestaña de Séneca al frente y pulsa los menús de la ruta. Sin Séneca abierto o sin sesión: «Abre Séneca y entra;
     después vuelve a pulsar». Sin el robot (o con uno antiguo): se abre la página de entrada de Séneca y la ruta queda escrita bajo la tarea. Si un nombre no está en el
     menú, el robot se para ahí y la app dice en qué paso. Si el robot está registrando, se espera a que acabe y se dice en una línea.
   La tarea se lee de la guía al pintar (no se copia al asunto), como «Cómo se hace».
   ============================================================ */
var AbrirPagina = (function () {

  var ENTRADA_SENECA = 'https://seneca.juntadeandalucia.es/';
  var mensajes = {};   /* id de la tarea → texto de la línea que se ve bajo ella */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function tipoDe(a) { return (a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo) || ''; }

  /* ---------- parte pura ---------- */

  /* Función pura. «Alumnado › Matrícula › Anular» → ['Alumnado', 'Matrícula', 'Anular']. */
  function rutaDeTexto(texto) {
    return String(texto || '').split(/[›>]/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 12);
  }
  function textoDeRuta(ruta) { return (ruta || []).join(' › '); }
  function esWeb(url) { return /^https?:\/\/\S+$/i.test(String(url || '').trim()); }

  /* Función pura. Lo que se guarda: { tipo, ruta } o { tipo, url }, o null (Ninguno o algo que no se entiende). Una ruta o dirección vacía vale: se está escribiendo. */
  function limpiar(x) {
    if (!x || typeof x !== 'object') return null;
    if (x.tipo === 'seneca') return { tipo: 'seneca', ruta: (Array.isArray(x.ruta) ? x.ruta : rutaDeTexto(x.ruta)).map(function (n) { return String(n == null ? '' : n).trim(); }).filter(Boolean).slice(0, 12) };
    if (x.tipo === 'web') return { tipo: 'web', url: String(x.url || '').trim().slice(0, 500) };
    return null;
  }
  /* Función pura. ¿Está completo (ruta con algo, o dirección http/https)? */
  function completo(ab) { return !!ab && (ab.tipo === 'seneca' ? ab.ruta.length > 0 : esWeb(ab.url)); }

  /* ---------- la tarea ---------- */

  function idGuia(g) { return (g && (g.origenGuia || (g.guiaFila && g.guiaFila.id))) || ''; }
  function deTarea(a, g) {
    var id = idGuia(g);
    var t = id && window.AyudasTareaEditor ? AyudasTareaEditor.tareaDeGuia(a, id) : null;
    return limpiar(t && t.abrir);
  }

  function botonHTML(g, a) {
    var ab = deTarea(a, g);
    if (!completo(ab)) return '';
    return '<button type="button" class="boton boton-chico ap-boton" data-ap-abrir="1" title="' + esc(ab.tipo === 'seneca' ? textoDeRuta(ab.ruta) : ab.url) + '">' + (ab.tipo === 'seneca' ? 'Abrir en Séneca' : 'Abrir la página') + '</button>';
  }

  /* ---------- lo que se ve bajo la tarea: lo que ha pasado al pulsar, y la línea de la guía ---------- */

  /* Fila 1038: el botón «Dónde se hace: …» de la línea de botones y su panel (se pinta desde AsuntoGuiaMas, solo con «Guía» encendida; abierto o cerrado solo se ve, no se guarda). */
  var abiertos = {};   /* clave del asunto y de la tarea de la guía → true mientras el panel está a la vista */
  function claveDe(a, g) { return a.nombre + '|' + idGuia(g); }
  function puedeEditar(g) { var gf = g && g.guiaFila; return !!(gf && gf.id && !gf.gris && !gf.resto && !soloLectura()); }

  function botonDondeHTML(g, a) {
    if (!puedeEditar(g)) return '';
    var ab = deTarea(a, g), t = ab ? ab.tipo : '';
    return '<button type="button" class="agm-boton ap-donde-boton' + (t ? ' con' : '') + '" aria-expanded="' + !!abiertos[claveDe(a, g)] + '" title="Dónde se hace esta tarea">Dónde se hace: ' +
      (t === 'seneca' ? 'Séneca' : t === 'web' ? 'Página de internet' : 'Ninguno') + '</button>';
  }

  /* Fila 1052: las tres opciones con su casilla, iguales en el asunto y en la guía a toda la pantalla (js/guia-sin-hitos.js). `n`: el nombre de los botones de opción. */
  function opcionesHTML(ab, n) {
    var t = ab ? ab.tipo : '', no = soloLectura() ? ' disabled' : '';
    function op(valor, texto) { return '<label class="ay-op ap-op"><input type="radio" name="' + n + '" data-ap-tipo="' + valor + '"' + (t === valor ? ' checked' : '') + no + '> ' + texto + '</label>'; }
    return op('', 'Ninguno') + op('seneca', 'Una pantalla de Séneca') + op('web', 'Una página de internet') +
      (t === 'seneca' ? ' <label>Ruta <input type="text" class="campo ap-ruta" value="' + esc(textoDeRuta(ab.ruta)) + '" placeholder="Los nombres del menú tal como salen en Séneca, separados por ›" aria-label="Ruta en Séneca"' + no + '></label>' : '') +
      (t === 'web' ? ' <label>Dirección <input type="text" class="campo ap-url" value="' + esc(ab.url) + '" placeholder="https://…" aria-label="Dirección de la página"' + no + '></label>' : '');
  }

  /* `alElegir(nuevo, control, porTipo)`: lo que queda puesto (o null), al cambiar la opción o lo escrito. Una dirección mala no se apunta. */
  function engancharOpciones(donde, alElegir) {
    Array.prototype.forEach.call(donde.querySelectorAll('[data-ap-tipo]'), function (r) {
      r.onchange = function () { var t = r.dataset.apTipo; alElegir(t ? limpiar({ tipo: t, ruta: [], url: '' }) : null, r, true); };
    });
    var ruta = donde.querySelector('.ap-ruta');
    if (ruta) ruta.onchange = function () { alElegir(limpiar({ tipo: 'seneca', ruta: rutaDeTexto(ruta.value) }), ruta); };
    var url = donde.querySelector('.ap-url');
    if (url) url.onchange = function () {
      var v = url.value.trim();
      if (v && !esWeb(v)) { U.aviso('La dirección tiene que empezar por http:// o https://.', 'ambar'); return; }
      alElegir(limpiar({ tipo: 'web', url: v }), url);
    };
  }

  function panelDondeHTML(g, a) {
    if (!puedeEditar(g) || !abiertos[claveDe(a, g)]) return '';
    return '<div class="agm-panel ap-donde" data-ap-guia="' + esc(idGuia(g)) + '">' + opcionesHTML(deTarea(a, g), 'ap-' + esc(g.id)) + '</div>';
  }

  function debajoHTML(g) {
    return mensajes[g.id] ? '<div class="ap-mensaje suave">' + esc(mensajes[g.id]) + '</div>' : '';
  }

  function decir(g, texto) {
    if (texto) mensajes[g.id] = texto; else delete mensajes[g.id];
    if (window.AsuntoSinHitos) AsuntoSinHitos.repintar();
  }

  /* ---------- los botones ---------- */

  function abrirWeb(url) {
    if (!esWeb(url)) { U.aviso('La dirección tiene que empezar por http:// o https://.', 'ambar'); return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function abrirEntradaDeSeneca() { window.open(ENTRADA_SENECA, '_blank', 'noopener,noreferrer'); }

  var viajando = {};
  async function abrirSeneca(g, ab) {
    if (viajando[g.id] || !window.RobotSeneca) return;
    viajando[g.id] = true;
    var ruta = ab.ruta, esperas = 0;
    try {
      var r = await RobotSeneca.ir(ruta, function (m) { viajando[g.id] = false; decir(g, m.fase === 'llegado' ? 'Séneca está en: ' + textoDeRuta(ruta) : m.mensaje); });
      while (r.estado === 'ocupado' && esperas < 100) {   /* el robot está registrando: se espera a que acabe */
        if (!esperas) decir(g, 'Séneca está registrando un documento. Espero a que acabe para llevarte a la pantalla.');
        esperas++;
        await new Promise(function (ok) { setTimeout(ok, 1500); });
        r = await RobotSeneca.ir(ruta, function (m) { viajando[g.id] = false; decir(g, m.fase === 'llegado' ? 'Séneca está en: ' + textoDeRuta(ruta) : m.mensaje); });
      }
      if (r.estado === 'mandado') { decir(g, 'Llevando Séneca a: ' + textoDeRuta(ruta) + '…'); return; }
      viajando[g.id] = false;
      if (r.estado === 'sinSeneca') { decir(g, 'Abre Séneca y entra; después vuelve a pulsar.'); return; }
      if (r.estado === 'ocupado') { decir(g, 'Séneca sigue registrando un documento. Vuelve a pulsar cuando acabe.'); return; }
      abrirEntradaDeSeneca();   /* sin el robot, o con uno antiguo: la entrada de Séneca y la ruta escrita para seguirla a mano */
      decir(g, (r.estado === 'antiguo' ? 'El robot de este ordenador es antiguo. ' : '') + 'Sigue la ruta a mano en Séneca: ' + textoDeRuta(ruta));
    } catch (e) {
      viajando[g.id] = false;
      U.aviso('No he podido llevar Séneca a la pantalla: ' + U.mensajeDeError(e), 'ambar');
    }
  }

  /* ---------- engancharlo ---------- */

  function guardarEnGuia(a, gid, nuevo, control) {
    return AsuntoSinHitos.guardar(control, 'cambiar la guía', function () {
      return AsuntoGuiaEncendida.cambiarGuia(a, function (guion) {
        for (var k = 0; k < guion.length; k++) if (guion[k].id === gid) {
          if (nuevo) guion[k].abrir = nuevo; else if (guion[k].abrir) delete guion[k].abrir; else return false;
          return;
        }
        return false;
      });
    });
  }

  function enganchar(el, a, h, g) {
    var boton = el.querySelector('[data-ap-abrir]');
    if (boton) boton.onclick = function () {
      var ab = deTarea(a, g);
      if (!completo(ab)) return;
      if (ab.tipo === 'web') abrirWeb(ab.url); else abrirSeneca(g, ab);
    };
    var botonDonde = el.querySelector('.ap-donde-boton');
    if (botonDonde) botonDonde.onclick = function () {
      var k = claveDe(a, g);
      if (abiertos[k]) delete abiertos[k]; else abiertos[k] = true;
      AsuntoSinHitos.repintar();
    };
    var donde = el.querySelector('.ap-donde');
    if (!donde) return;
    var gid = donde.dataset.apGuia;
    engancharOpciones(donde, function (nuevo, control) { guardarEnGuia(a, gid, nuevo, control); });
  }

  return { limpiar: limpiar, rutaDeTexto: rutaDeTexto, textoDeRuta: textoDeRuta, completo: completo, esWeb: esWeb, deTarea: deTarea, botonHTML: botonHTML,
           debajoHTML: debajoHTML, opcionesHTML: opcionesHTML, engancharOpciones: engancharOpciones, botonDondeHTML: botonDondeHTML, panelDondeHTML: panelDondeHTML, enganchar: enganchar };
})();
window.AbrirPagina = AbrirPagina;
