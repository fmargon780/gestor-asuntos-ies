/* ============================================================
   asunto-guia-encendida.js — el interruptor «Guía» en el asunto de una lista de tareas
   (fila 922, docs/922-INTERRUPTOR-GUIA-EN-EL-ASUNTO.md; tema 921, docs/921-LA-GUIA-DESDE-EL-ASUNTO.md;
   pantalla de prueba docs/pantallas/921.html).

   En la franja del panel de un asunto de lista de tareas (js/asunto-sin-hitos.js) hay un interruptor «Guía»:
     - APAGADO: el asunto es el de siempre; «+ Añadir tarea» añade una tarea «solo aquí».
     - ENCENDIDO: la lista enseña la guía entera del tipo, en su orden; las tareas de otros casos (su «Solo si»
       no se cumple) salen en gris y sin casilla. Cada tarea de la guía se escribe en su sitio, se mueve con ↑ y ↓
       y se quita con ✕; «+ Añadir tarea» la añade a la guía, al final, sin «Solo si». Lo escrito se guarda en la
       guía del tipo Y se pone al día en ESTE asunto (sus tareas sin hacer); los demás asuntos abiertos del tipo no
       cambian (ni reciben las tareas nuevas: se apuntan como ya conocidas, js/asunto-sin-hitos-guia.js) salvo que la persona pulse
       «Llevar la guía a los demás asuntos abiertos» (fila 1018: pone al día solo lo sin hacer de los demás).
   Un tipo sin tareas en su guía abre sus asuntos con «Guía» encendido; los demás, apagado. El estado vive mientras
   el asunto está abierto (se olvida al volver a entrar). En «solo consultar», para un directivo y en un asunto
   cerrado, el interruptor no sale.
   ============================================================ */
var AsuntoGuiaEncendida = (function () {

  var mapa = {};   /* clave del asunto -> ¿encendida? (vista, no se guarda) */

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function tipoDe(a) { return (a && ((a.leido && a.leido.tipo) || (a.ficha && a.ficha.tipo))) || ''; }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }

  function pasos(a) { return window.GuiasDelCentro ? GuiasDelCentro.pasosDe(tipoDe(a)) : []; }
  function lineas(a) { return AsuntoSinHitosGuia.lineasDe(pasos(a)); }

  /* ¿Sale el interruptor? Solo en un asunto abierto de un tipo que hoy es «lista de tareas», sin «solo consultar». */
  function disponible(a, abierto) {
    return !!(a && abierto && !soloLectura() && window.GuiasDelCentro && window.AsuntoSinHitosGuia && AsuntoSinHitosGuia.esLista(tipoDe(a)));
  }

  function encendida(a, abierto) {
    if (!disponible(a, abierto)) return false;
    if (!(a.nombre in mapa)) mapa[a.nombre] = !AsuntoSinHitosGuia.tareasDe(pasos(a)).length;   /* sin guía: se abre encendida */
    return mapa[a.nombre];
  }

  /* El estado se olvida al volver a entrar en el asunto (no al repintar la ficha que ya está a la vista). */
  (function () {
    if (!window.App || !App.abrirFicha) return;
    U.envolver(App, 'App.abrirFicha', 'asunto-guia-encendida.js', function (comoEra) {
      return function (a, modo) {
        if (a && a.nombre && !(App.fichaAbierta && App.fichaAbierta() === a.nombre)) delete mapa[a.nombre];
        return comoEra.apply(this, arguments);
      };
    });
  })();

  /* ---------- lo que se pinta ---------- */

  /* El panel con el interruptor al final de su franja. */
  function conInterruptor(panel, a, abierto) {
    if (!disponible(a, abierto)) return panel;
    var on = encendida(a, abierto);
    return panel.replace(/<\/div>$/, '<span class="agi-int"><span>Guía</span><button type="button" class="agi-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on +
      '" aria-label="Guía"></button></span></div>');
  }

  function notaHTML(a, abierto) {
    if (!disponible(a, abierto)) return '';
    return '<p class="nota agi-nota">' + (encendida(a, abierto)
      ? 'Guía encendida: ves la guía entera de ' + esc(tipoDe(a)) + ' y lo que escribas vale para este asunto y para los que nazcan después. Las tareas de otros casos salen en gris.'
      : 'Guía apagada: ves solo las tareas de este asunto. Lo que añadas se queda en este asunto («solo aquí»).') +
      (encendida(a, abierto) && window.GuiaDeshacer ? ' ' + GuiaDeshacer.botonHTML(ambitoDe(a)) : '') + '</p>' + llevarHTML(a, abierto);   /* fila 1023: «Deshacer: …» un minuto */
  }

  /* Fila 1018: con la guía encendida, un botón que la lleva a los demás asuntos abiertos del tipo (solo a petición de la persona). */
  function llevarHTML(a, abierto) {
    if (!encendida(a, abierto)) return '';
    var hay = claveDeOtros(tipoDe(a), a.nombre).length > 0;
    return '<p class="nota agi-llevar"><button type="button" class="agi-llevar-btn"' + (hay ? '' : ' disabled') + '>Llevar la guía a los demás asuntos abiertos</button>' +
      (hay ? '' : ' <span class="agi-llevar-nota">No hay más asuntos abiertos de este tipo</span>') + '</p>';
  }

  function pieHTML(a, abierto) {
    if (!disponible(a, abierto)) return '';
    return '<p class="nota agi-pie">' + (encendida(a, abierto)
      ? 'Con la guía encendida, la tarea nueva va a la guía y nace en «Siempre».'
      : 'Con la guía apagada, la tarea nueva es solo de este asunto.') + '</p>';
  }

  /* Con la guía encendida, las filas de la lista: las de la guía en su orden (en gris las de otros casos) y, detrás,
     las del asunto que no son de la guía («solo aquí», o de una guía que cambió). `base`: las tareas que le tocan al asunto. */
  function filas(a, base, abierto) {
    if (!encendida(a, abierto)) return null;
    var v = window.SoloSi ? SoloSi.valoresDe(a) : null;
    var porGuia = {};
    base.forEach(function (g) { if (g.origenGuia && !porGuia[g.origenGuia]) porGuia[g.origenGuia] = g; });
    var usadas = {}, salida = [], grupo = '', tareas = [], i;
    lineas(a).forEach(function (l) { if (!l.rotulo) tareas.push(l); });
    lineas(a).forEach(function (l) {
      if (l.rotulo) { grupo = l.texto; return; }
      var pos = tareas.indexOf(l);
      var g = porGuia[l.id];
      var cond = window.SoloSi ? SoloSi.normalizar(l.soloSi) : null;
      var gf = { id: l.id, primero: pos === 0, ultimo: pos === tareas.length - 1, cond: cond };
      if (g) { usadas[g.id] = true; g.grupo = grupo; g.guiaFila = gf; g.guiaTexto = l.texto; salida.push(g); return; }
      var quita = cond && v && SoloSi.detalle(cond, v).estado === 'quita';
      gf.gris = true;
      gf.motivo = quita ? 'Otro caso: ' + SoloSi.etiqueta(cond) : 'No está en este asunto';
      salida.push({ id: 'gris-' + l.id, texto: l.texto, guiaTexto: l.texto, hecho: false, noaplica: false, propio: false, deGuia: true, origenGuia: l.id,
                    grupo: grupo, papel: '', soloSi: cond, quien: '', cuando: '', guiaFila: gf });
    });
    base.forEach(function (g) {
      if (usadas[g.id]) return;
      g.grupo = ''; g.guiaFila = { id: '', resto: true }; g.guiaTexto = g.texto;
      salida.push(g);
    });
    return salida;
  }

  /* La frase de una tarea de la guía, escrita ahí mismo (con la casilla, si le toca al asunto). */
  function centroHTML(g, puedeMarcar) {
    return '<div class="ash-linea agi-linea"><input type="checkbox" class="ash-casilla"' + (g.hecho ? ' checked' : '') + (puedeMarcar ? '' : ' disabled') + '>' +
      '<input class="campo agi-frase" data-clave="agi-frase-' + esc(g.guiaFila.id) + '" data-guia="' + esc(g.guiaFila.id) + '" value="' + esc(g.guiaTexto) + '" aria-label="Frase de la tarea"></div>';
  }
  function fraseAparteHTML(g) {
    return '<div class="agi-aparte"><input class="campo agi-frase" data-clave="agi-frase-' + esc(g.guiaFila.id) + '" data-guia="' + esc(g.guiaFila.id) + '" value="' + esc(g.guiaTexto) + '" aria-label="Frase de la tarea"></div>';
  }
  function mandosHTML(gf) {
    return '<span class="agi-mandos"><button type="button" class="agi-subir" title="Subir en la guía" aria-label="Subir"' + (gf.primero ? ' disabled' : '') + '>↑</button>' +
      '<button type="button" class="agi-bajar" title="Bajar en la guía" aria-label="Bajar"' + (gf.ultimo ? ' disabled' : '') + '>↓</button>' +
      '<button type="button" class="agi-debajo" title="Escribir una tarea debajo de esta" aria-label="Añadir una tarea debajo">＋</button>' +   /* fila 924 */
      '<button type="button" class="agi-quitar" title="Quitar de la guía" aria-label="Quitar de la guía">✕</button></span>';
  }
  function motivoHTML(gf) { return gf.motivo ? '<span class="ash-etq agi-motivo">' + esc(gf.motivo) + '</span>' : ''; }

  /* ---------- lo que se guarda ---------- */

  /* Pone la guía en este asunto como al nacer, conservando lo hecho: cambia la frase y el rótulo de las sin hacer, quita las
     que ya no están en la guía, añade las que faltan y las ordena como la guía. Lo de «solo aquí» queda detrás. */
  function ponerAlDia(hh, tareas, a, respetarBorradas) {
    var porId = {}, estado = hh.guionHecho || {};
    tareas.forEach(function (g) { porId[g.id] = g; });
    function hecha(x) { var s = estado[x.id]; return !!(s && (s.hecho || s.noaplica)); }
    var propio = (hh.guionPropio || []).filter(function (x) { return !(x.deGuia && x.origenGuia && !porId[x.origenGuia] && !hecha(x)); });
    propio.forEach(function (x) {
      var g = x.origenGuia && porId[x.origenGuia];
      if (!g || hecha(x)) return;
      x.texto = g.texto;
      if (g.grupo) x.grupo = g.grupo; else delete x.grupo;
      /* Fila 923: la ayuda de la guía llega a la copia que no está hecha. */
      if (g.ayuda) { x.ayuda = JSON.parse(JSON.stringify(g.ayuda)); if (g.ayuda.tipo === 'llamar' || g.ayuda.tipo === 'copiar') { x.accion = g.ayuda.tipo; if (g.ayuda.tipo === 'copiar') x.receta = x.receta || {}; } }
      else if (x.ayuda) { delete x.ayuda; if (x.accion === 'llamar' || x.accion === 'copiar') delete x.accion; }
      if (g.soloSi) x.soloSi = JSON.parse(JSON.stringify(g.soloSi)); else delete x.soloSi;   /* fila 924: «Cuándo se hace» */
    });
    /* Fila 1018: al llevar la guía a otros asuntos, la tarea de la guía que se borró a mano en ese asunto (`tareasBorradas`) no vuelve. */
    var borradas = hh.tareasBorradas || [];
    var faltan = tareas.filter(function (g) { return !propio.some(function (x) { return x.origenGuia === g.id; }) && !(respetarBorradas && borradas.indexOf(g.id) !== -1); });
    hh.guionPropio = propio;
    hh.tareasConocidas = (hh.tareasConocidas || []).filter(function (id) { return !faltan.some(function (g) { return g.id === id; }); });
    AsuntoSinHitosGuia.darTareas(hh, faltan);
    var deGuia = [];
    tareas.forEach(function (g) { var x = hh.guionPropio.filter(function (y) { return y.origenGuia === g.id; })[0]; if (x) deGuia.push(x); });
    var resto = hh.guionPropio.filter(function (x) { return deGuia.indexOf(x) === -1; });
    hh.guionPropio = deGuia.concat(resto);
    hh.guionOrden = hh.guionPropio.map(function (x) { return x.id; });
    if (a && window.AyudasTarea) AyudasTarea.anotarBase(a, hh);   /* fila 923: cuántos documentos había al llegar la ayuda */
  }

  function claveDeOtros(tipo, propia) {
    if (!window.Gestor || typeof Gestor.asuntos !== 'function') return [];
    return Gestor.asuntos().filter(function (x) { return x.nombre !== propia && (App.tipoDeAsunto ? App.tipoDeAsunto(x) : tipoDe(x)) === tipo; }).map(function (x) { return x.nombre; });
  }

  /* Fila 1023: el último cambio de la guía de cada asunto, para «Deshacer» (js/guia-deshacer.js). */
  function ambitoDe(a) { return 'asunto:' + (a && a.nombre); }

  /* Cambia la guía del tipo con `mutar(guion)` (devuelve false para no guardar) y pone al día este asunto. Los demás no se tocan.
     `opciones.sinRegistrar`: es el propio «Deshacer», que no se puede deshacer. */
  async function cambiarGuia(a, mutar, opciones) {
    var tipo = tipoDe(a), nuevas = [], registro = null, D = window.GuiaDeshacer;
    var hecho = await GuiasDelCentro.cambiarPasos(tipo, function (lista) {
      var p = AsuntoSinHitosGuia.pasoLista(lista);
      if (!p) { p = { id: Guias.nuevoId(), titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [] }; lista.push(p); }
      var antes = D ? D.copia(p.guion) : null;
      if (mutar(p.guion, nuevas) === false) return false;
      var norm = Guias.normalizar(lista);
      lista.length = 0;
      norm.forEach(function (x) { lista.push(x); });
      if (antes) { var p2 = AsuntoSinHitosGuia.pasoLista(lista); registro = { antes: antes, despues: D.copia(p2 ? p2.guion : []) }; }
    }, { sinLlevar: true });
    if (!hecho) return;
    var tareas = AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipo));
    var otros = nuevas.length ? claveDeOtros(tipo, a.nombre) : [];
    await Hitos.cambiar(function (d) {
      var e = d.porAsunto[a.nombre], hh = e && AsuntoSinHitos.hitoDe(e.hitos);
      if (hh) ponerAlDia(hh, tareas, a);
      otros.forEach(function (k) {
        var eo = d.porAsunto[k], ho = eo && AsuntoSinHitos.hitoDe(eo.hitos);
        if (ho) AsuntoSinHitosGuia.apuntarConocidas(ho, nuevas);   /* fila 1022: la misma pieza que al guardar desde Ajustes */
      });
      return d;
    });
    if (registro && a && a.nombre && !(opciones && opciones.sinRegistrar)) D.anotar(ambitoDe(a), registro);   /* fila 1023 */
  }

  /* Fila 1023: «Deshacer»: la guía vuelve a como estaba antes del último cambio (solo las tareas que ese cambio tocó) y este asunto se pone al día.
     Si otra persona ha cambiado esas tareas después, no se pisa: aviso ámbar. */
  async function deshacerElUltimo(a, ultimo) {
    var ambito = ambitoDe(a), D = window.GuiaDeshacer, conflicto = false;
    if (!ultimo) { D.quitar(ambito); return; }
    await cambiarGuia(a, function (guion) {
      var nueva = D.aplicar(guion, ultimo);
      if (!nueva) { conflicto = true; return false; }
      guion.length = 0;
      nueva.forEach(function (x) { guion.push(x); });
    }, { sinRegistrar: true });
    D.quitar(ambito);
    if (conflicto) U.accesorio('No lo he deshecho: otra persona ha cambiado esa tarea después');
  }

  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  /* Fila 1018 (docs/1018-LLEVAR-LA-GUIA-A-LOS-ASUNTOS-ABIERTOS.md): pone al día, con la guía de ahora, las tareas sin hacer de los demás
     asuntos abiertos del tipo que son una lista de tareas (la misma `ponerAlDia`; la tarea borrada a mano en un asunto no vuelve). Lo hecho, «No aplica» y «solo aquí» no se tocan. */
  /* Las claves de los asuntos abiertos del tipo que son una lista de tareas, menos `propia` (sin `propia`, todos: fila 1020, desde Ajustes). */
  async function clavesAbiertas(tipo, propia) {
    var claves = [];
    for (var i = 0, otros = claveDeOtros(tipo, propia); i < otros.length; i++) if (AsuntoSinHitos.hitoDe(await Hitos.hitosDe(otros[i]))) claves.push(otros[i]);
    return claves;
  }

  /* Fila 1020: `a` puede ser un asunto mínimo sin nombre (la pantalla de la guía de Ajustes: todos los abiertos del tipo) y `opciones.sinPreguntar`
     salta la ventana de confirmación (esa pantalla ya la pidió dentro de sí misma). */
  async function llevarALosAbiertos(a, opciones) {
    opciones = opciones || {};
    var tipo = tipoDe(a);
    await GuiasDelCentro.ponerAlDia();
    var tareas = AsuntoSinHitosGuia.tareasDe(GuiasDelCentro.pasosDe(tipo));
    var claves = await clavesAbiertas(tipo, a && a.nombre);
    if (!claves.length) { U.accesorio('No hay ' + (a && a.nombre ? 'más ' : '') + 'asuntos abiertos de este tipo.'); return; }
    var ok = opciones.sinPreguntar || await U.preguntar('Llevar la guía', '<p>Hay ' + plural(claves.length, 'asunto abierto', 'asuntos abiertos') + ' de ' + esc(tipo) + ' aparte de este. Se pondrán al día sus tareas sin hacer con la guía de ahora (la frase, la acción, el «Cuándo se hace» y el orden). Las tareas ya hechas no se tocan, ni las que son «solo aquí» de cada asunto. Se añaden las tareas que les falten.</p>', 'Llevar la guía', false, 'Ahora no');
    if (!ok) return;
    var tocados = 0, alDia = 0, fallos = [];
    await CuadroTrabajando.mientras('Poniendo al día…', 'Estoy llevando la guía a los demás asuntos. Un momento.', 'Poniendo al día…', function () {
      return Hitos.cambiar(function (d) {
        tocados = 0; alDia = 0; fallos = [];
        claves.forEach(function (k) {
          var e = d.porAsunto[k], ho = e && AsuntoSinHitos.hitoDe(e.hitos);
          if (!ho) return;
          var antes = JSON.stringify(ho);
          try {
            ponerAlDia(ho, tareas, Gestor.asuntos().filter(function (x) { return x.nombre === k; })[0], true);   /* el asunto de cada uno, no el actual */
            if (JSON.stringify(ho) === antes) alDia++; else tocados++;
          } catch (err) {
            var viejo = JSON.parse(antes);
            Object.keys(ho).forEach(function (c) { delete ho[c]; });
            Object.keys(viejo).forEach(function (c) { ho[c] = viejo[c]; });
            fallos.push(k);
          }
        });
        return d;
      });
    });
    if (fallos.length) U.accesorio('No he podido poner al día: ' + fallos.join(', ') + '. El resto ha quedado hecho.');
    else U.aviso(tocados ? 'La guía ha llegado a ' + plural(tocados, 'asunto abierto', 'asuntos abiertos') + '.' + (alDia ? ' En ' + alDia + ' ya estaba al día.' : '')
                         : 'No ha cambiado nada: en ' + alDia + ' ya estaba al día.', 'bueno');
    if (window.HitosPanel) HitosPanel.programarRepintado();
  }

  function indiceDe(guion, id) { for (var k = 0; k < guion.length; k++) if (guion[k].id === id) return k; return -1; }

  function enganchar(caja, a, abierto) {
    if (!disponible(a, abierto)) return;
    var sw = caja.querySelector('.agi-sw');
    if (sw) sw.onclick = function () { mapa[a.nombre] = !encendida(a, abierto); AsuntoSinHitos.repintar(); };
    if (!encendida(a, abierto)) return;
    var llevar = caja.querySelector('.agi-llevar-btn');
    if (llevar) llevar.onclick = function () { AsuntoSinHitos.guardar(llevar, 'llevar la guía a los demás asuntos', function () { return llevarALosAbiertos(a); }); };
    var guardar = AsuntoSinHitos.guardar;
    if (window.GuiaDeshacer) GuiaDeshacer.enganchar(caja, ambitoDe(a), function (ultimo) {   /* fila 1023 */
      guardar(caja.querySelector('.gd-boton'), 'deshacer el cambio', function () { return deshacerElUltimo(a, ultimo); });
    });
    Array.prototype.forEach.call(caja.querySelectorAll('.agi-frase'), function (campo) {
      campo.onchange = function () {
        var id = campo.dataset.guia, texto = campo.value.trim();
        if (!texto) { AsuntoSinHitos.repintar(); return; }
        guardar(campo, 'cambiar la guía', function () {
          return cambiarGuia(a, function (guion) { var k = indiceDe(guion, id); if (k === -1 || guion[k].texto === texto) return false; guion[k].texto = texto; });
        });
      };
      campo.onkeydown = function (ev) { if (ev.key === 'Escape') { ev.preventDefault(); AsuntoSinHitos.repintar(); } };
    });
    Array.prototype.forEach.call(caja.querySelectorAll('.ash-tarea'), function (el) {
      var f = el.querySelector('.agi-frase');
      if (!f) return;
      var id = f.dataset.guia;
      function mover(delta) {
        return function () {
          if (window.GuiaDeshacer) GuiaDeshacer.pista(id);   /* fila 1023: la frase del «Deshacer» dice cuál se movió */
          guardar(el.querySelector('.agi-mandos'), 'mover la tarea', function () {
            return cambiarGuia(a, function (guion) {
              var k = indiceDe(guion, id), j = k + delta;
              if (k === -1 || j < 0 || j >= guion.length) return false;
              var x = guion[k]; guion[k] = guion[j]; guion[j] = x;
            });
          });
        };
      }
      var s = el.querySelector('.agi-subir'), b = el.querySelector('.agi-bajar'), q = el.querySelector('.agi-quitar');
      if (s) s.onclick = mover(-1);
      if (b) b.onclick = mover(1);
      if (q) q.onclick = function () {
        guardar(q, 'quitar la tarea de la guía', function () {
          return cambiarGuia(a, function (guion) { var k = indiceDe(guion, id); if (k === -1) return false; guion.splice(k, 1); });
        });
      };
    });
    /* «+ Añadir tarea»: va a la guía, al final, y nace en «Siempre». */
    var texto = caja.querySelector('.ash-anadir-texto'), boton = caja.querySelector('.ash-anadir-boton');
    if (texto && boton) {
      var anadir = function () {
        var v = texto.value.trim();
        if (!v) { texto.focus(); return; }
        guardar(boton, 'añadir la tarea a la guía', function () {
          return cambiarGuia(a, function (guion, nuevas) { var id = GuiasGuion.nuevoId(); guion.push({ id: id, texto: v }); nuevas.push(id); }).then(function () { texto.value = ''; });
        });
      };
      boton.onclick = anadir;
      texto.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); anadir(); } };
    }
  }

  return { disponible: disponible, encendida: encendida, conInterruptor: conInterruptor, notaHTML: notaHTML, pieHTML: pieHTML, filas: filas, centroHTML: centroHTML,
           fraseAparteHTML: fraseAparteHTML, mandosHTML: mandosHTML, motivoHTML: motivoHTML, enganchar: enganchar, ponerAlDia: ponerAlDia,
           cambiarGuia: cambiarGuia, llevarALosAbiertos: llevarALosAbiertos, clavesAbiertas: clavesAbiertas, indiceDe: indiceDe, lineas: lineas, tipoDe: tipoDe };
})();
window.AsuntoGuiaEncendida = AsuntoGuiaEncendida;
