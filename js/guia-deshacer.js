/* ============================================================
   guia-deshacer.js — «Deshacer» el último cambio de la guía, durante un minuto
   (fila 1023, docs/1023-DESHACER-EN-LA-GUIA.md; tema 921).

   Una sola pieza para las dos pantallas de la guía de un tipo «sin hitos»: la de Ajustes (js/guia-sin-hitos.js) y la del asunto con «Guía»
   encendida (js/asunto-guia-encendida.js, `cambiarGuia`). Guarda el último cambio como dos fotos de la lista de tareas, la de antes y la
   de después, con la frase del botón («quitar «…»», «mover «…»»…) y la hora hasta la que vale (un minuto). Un cambio nuevo sustituye al
   anterior: solo se deshace el último.

   `describir(antes, despues, idMovido)`: la frase del cambio, o null si no cambió nada.
   `aplicar(actual, cambio)`: la lista de ahora con ese cambio deshecho, o null si otra persona ha cambiado esas tareas después
   (nunca pisa lo suyo). `anotar(ambito, cambio)` / `vigente(ambito)` / `quitar(ambito)`: el último cambio de cada pantalla.
   `botonHTML(ambito)`: el botón «Deshacer: …» (vacío si ya pasó el minuto); al caducar se quita solo de la pantalla.
   `avisarGuardada(tipo, antes, despues, texto)`: tras «Guardar» en Ajustes, el aviso con «Deshacer» que deja la guía del tipo como estaba.
   ============================================================ */
var GuiaDeshacer = (function () {

  var DURACION = 60000;   /* un minuto */
  var ultimos = {};       /* ámbito -> { antes, despues, texto, hasta } */
  var relojes = {};
  var pistaMovida = null;

  function copia(x) { return JSON.parse(JSON.stringify(x == null ? null : x)); }
  function canon(x) {
    if (Array.isArray(x)) return '[' + x.map(canon).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().filter(function (k) { return x[k] !== undefined; }).map(function (k) { return JSON.stringify(k) + ':' + canon(x[k]); }).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  function igual(a, b) { return canon(a) === canon(b); }
  function porId(lista) { var m = {}; (lista || []).forEach(function (g) { m[g.id] = g; }); return m; }
  function ids(lista) { return lista.map(function (g) { return g.id; }); }

  /* La frase de la tarea, entre comillas latinas y cortada a 40 caracteres. */
  function corto(t) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 40 ? t.slice(0, 40).replace(/\s+$/, '') + '…' : t; }
  function que(g) { return (g.rotulo ? 'el rótulo ' : '') + '«' + corto(g.texto) + '»'; }

  function accion(g) { return { ayuda: g.ayuda, accion: g.accion, receta: g.receta }; }
  function sinAccion(g) { return !g.ayuda && !g.accion; }

  /* Qué cambió dentro de una misma tarea (la primera cosa que difiere). */
  function describirTarea(a, d) {
    if (String(a.texto || '') !== String(d.texto || '')) {
      if (!String(a.texto || '').trim()) return 'escribir ' + que(d);
      return (d.rotulo ? 'cambiar el rótulo «' : 'cambiar la frase de «') + corto(a.texto) + '»';
    }
    if (!igual(accion(a), accion(d))) return (sinAccion(a) ? 'poner' : sinAccion(d) ? 'quitar' : 'cambiar') + ' la acción de ' + que(d);
    if (!igual(a.soloSi, d.soloSi)) return 'cambiar cuándo se hace ' + que(d);
    if (!igual(a.comoSeHace, d.comoSeHace)) return 'cambiar cómo se hace ' + que(d);
    if (!igual([a.esperaA, a.esperaAlEnviar, a.naceEsperando], [d.esperaA, d.esperaAlEnviar, d.naceEsperando])) return 'cambiar a quién se espera después de ' + que(d);
    if (!igual(a.abrir, d.abrir)) return 'cambiar dónde se hace ' + que(d);
    if (!igual(a.papel, d.papel)) return 'cambiar el papel de ' + que(d);
    return 'cambiar ' + que(d);
  }

  function describir(antes, despues, idMovido) {
    antes = antes || []; despues = despues || [];
    var A = porId(antes), D = porId(despues);
    var quitadas = antes.filter(function (g) { return !D[g.id]; }), nuevas = despues.filter(function (g) { return !A[g.id]; });
    if (quitadas.length === 1 && !nuevas.length) return 'quitar ' + que(quitadas[0]);
    if (nuevas.length === 1 && !quitadas.length) return String(nuevas[0].texto || '').trim() ? 'añadir ' + que(nuevas[0]) : (nuevas[0].rotulo ? 'añadir un rótulo nuevo' : 'añadir una tarea nueva');
    if (quitadas.length || nuevas.length) return 'el último cambio';
    var cambiadas = despues.filter(function (g) { return !igual(g, A[g.id]); });
    if (cambiadas.length === 1) return describirTarea(A[cambiadas[0].id], cambiadas[0]);
    if (cambiadas.length > 1) return 'el último cambio';
    if (igual(ids(antes), ids(despues))) return null;
    var movida = idMovido && D[idMovido] ? D[idMovido] : null;
    if (!movida) {   /* la que más se ha movido; si empatan, la que ha subido */
      var mejor = -1;
      despues.forEach(function (g, i) {
        var salto = Math.abs(i - ids(antes).indexOf(g.id));
        if (salto > mejor || (salto === mejor && i < ids(antes).indexOf(g.id))) { mejor = salto; movida = g; }
      });
    }
    return 'mover ' + que(movida);
  }

  /* La lista de ahora con el cambio deshecho, o null si otra persona ha tocado esas tareas después. */
  function aplicar(actual, cambio) {
    var antes = cambio.antes, despues = cambio.despues;
    var A = porId(antes), D = porId(despues), C = porId(actual);
    var i, g;
    for (i = 0; i < despues.length; i++) {   /* lo añadido o cambiado tiene que seguir como quedó */
      g = despues[i];
      if ((!A[g.id] || !igual(g, A[g.id])) && !(C[g.id] && igual(C[g.id], g))) return null;
    }
    for (i = 0; i < antes.length; i++) if (!D[antes[i].id] && C[antes[i].id]) return null;   /* lo quitado tiene que seguir quitado */
    var ordenAntes = ids(antes.filter(function (x) { return D[x.id]; })), ordenDespues = ids(despues.filter(function (x) { return A[x.id]; }));
    var reordenado = !igual(ordenAntes, ordenDespues);
    if (reordenado && !igual(ids(actual.filter(function (x) { return A[x.id] && D[x.id]; })), ordenDespues)) return null;
    var lista = copia(actual).filter(function (x) { return !(D[x.id] && !A[x.id]); }).map(function (x) {
      return (D[x.id] && A[x.id] && !igual(A[x.id], D[x.id])) ? copia(A[x.id]) : x;
    });
    if (reordenado) {
      var sitios = [];
      lista.forEach(function (x, k) { if (A[x.id] && D[x.id]) sitios.push(k); });
      var porNombre = porId(lista);
      ordenAntes.forEach(function (id, n) { lista[sitios[n]] = porNombre[id]; });
    }
    antes.forEach(function (x, k) {   /* lo quitado vuelve a su sitio: detrás de la tarea que tenía encima */
      if (D[x.id]) return;
      var donde = 0;
      for (var j = k - 1; j >= 0; j--) {
        var pos = ids(lista).indexOf(antes[j].id);
        if (pos !== -1) { donde = pos + 1; break; }
      }
      lista.splice(donde, 0, copia(x));
    });
    return lista;
  }

  /* ---------- el último cambio de cada pantalla ---------- */

  /* Una tarea o un rótulo recién metido, vacío, y lo siguiente que se hace es escribir su frase: es todo un solo cambio («añadir …»). */
  function sumarAlAnadido(previo, cambio) {
    if (!previo) return cambio;
    var A = porId(previo.antes), P = porId(previo.despues);
    var vacias = previo.despues.filter(function (g) { return !A[g.id] && !String(g.texto || '').trim(); });
    if (vacias.length !== 1 || previo.despues.length !== previo.antes.length + 1 || !igual(ids(previo.despues), ids(cambio.despues))) return cambio;
    var sola = cambio.despues.every(function (g) { return g.id === vacias[0].id || igual(g, P[g.id]); });
    return sola ? { antes: previo.antes, despues: cambio.despues } : cambio;
  }

  function anotar(ambito, cambio) {
    cambio = sumarAlAnadido(vigente(ambito), cambio);
    var texto = describir(cambio.antes, cambio.despues, pistaMovida);
    pistaMovida = null;
    if (!texto) return false;
    quitar(ambito);
    ultimos[ambito] = { antes: copia(cambio.antes), despues: copia(cambio.despues), texto: texto, hasta: Date.now() + DURACION };
    relojes[ambito] = setTimeout(function () { quitar(ambito); }, DURACION);
    return true;
  }
  function vigente(ambito) {
    var u = ultimos[ambito];
    if (u && u.hasta <= Date.now()) { quitar(ambito); u = null; }
    return u || null;
  }
  /* Olvida el cambio y quita su botón de la pantalla. */
  function quitar(ambito) {
    if (relojes[ambito]) { clearTimeout(relojes[ambito]); delete relojes[ambito]; }
    delete ultimos[ambito];
    Array.prototype.forEach.call(document.querySelectorAll('.gd-boton'), function (b) { if (b.dataset.ambito === ambito) b.remove(); });
  }
  /* El asunto o la pantalla en la que se acaba de pulsar «subir» o «bajar» una tarea: la frase dice cuál se movió. */
  function pista(id) { pistaMovida = id || null; }

  function botonHTML(ambito, clase) {
    var u = vigente(ambito);
    if (!u) return '';
    var t = 'Deshacer: ' + u.texto;
    return '<button type="button" class="' + (clase || 'enlace') + ' gd-boton" data-ambito="' + U.escapar(ambito) + '" title="' + U.escapar(t) + '">' + U.escapar(t) + '</button>';
  }
  function enganchar(raiz, ambito, alPulsar) {
    Array.prototype.forEach.call(raiz.querySelectorAll('.gd-boton'), function (b) {
      if (b.dataset.ambito === ambito) b.onclick = function () { alPulsar(vigente(ambito)); };
    });
  }

  /* ---------- tras «Guardar» en Ajustes ---------- */

  function guionDe(pasos) {
    var p = (pasos || []).filter(function (x) { return x && x.listaDeTareas; })[0];
    return p && p.guion ? p.guion : [];
  }

  async function deshacerGuardado(tipo, antes, despues) {
    var conflicto = false;
    try {
      await GuiasDelCentro.cambiarPasos(tipo, function (lista) {
        if (!igual(guionDe(lista), guionDe(despues))) { conflicto = true; return false; }
        lista.length = 0;
        copia(antes).forEach(function (p) { lista.push(p); });
      }, { sinLlevar: true });
    } catch (e) { U.fallo('No he podido deshacerlo', e); return; }
    if (conflicto) U.accesorio('No lo he deshecho: otra persona ha cambiado la guía después');
    else U.aviso('He dejado la guía como estaba.', 'bueno');
  }

  /* El aviso verde de después de guardar la guía de un tipo «sin hitos», con «Deshacer» un minuto si guardar cambió algo. */
  function avisarGuardada(tipo, antes, despues, texto) {
    if (igual(guionDe(antes), guionDe(despues))) { U.aviso(texto, 'bueno'); return; }
    var guardado = copia(despues), previo = copia(antes);
    U.aviso(texto, 'bueno', { boton: 'Deshacer', duracion: DURACION, alPulsar: function () { deshacerGuardado(tipo, previo, guardado); } });
  }

  return { describir: describir, aplicar: aplicar, anotar: anotar, vigente: vigente, quitar: quitar, pista: pista, botonHTML: botonHTML, enganchar: enganchar,
           avisarGuardada: avisarGuardada, copia: copia, igual: igual, DURACION: DURACION };
})();
window.GuiaDeshacer = GuiaDeshacer;
