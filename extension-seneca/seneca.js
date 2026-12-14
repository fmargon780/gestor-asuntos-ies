/* seneca.js — va en las páginas de Séneca (después de seneca-base.js). Sin IA: sigue los pasos de un guion fijo, uno por vez, y los apunta
   en chrome.storage.local ('robot.trabajo') porque cada paso recarga la página (fila 953, docs/953-ROBOT-RECORRIDO-ENTERO.md).

     abrir     → va al libro que toca (Comunicaciones › Registro electrónico › Libro de entrada/salida) y pulsa «Nuevo»;
     rellenar  → pone las casillas que manda la app, en su orden (el tipo antes que el número: hasta entonces está apagado);
     guardar   → espera, sin límite de tiempo, a que la PERSONA pulse «Aceptar». El robot NUNCA pulsa «Aceptar», ni «Aceptar e ir a
                 nuevo asiento», ni el botón redondo de abajo; si la persona sale del asiento sin guardar, el registro se cancela solo;
     adjuntar  → clip › #RUTA_FICHERO › «Adjuntar»; vale cuando la tabla de adjuntos enseña el fichero;
     volver    → deja Séneca en la lista del libro;
     sellado   → en esa lista, la fila del número recién guardado › «Ver documentación» y se hace con los bytes del PDF con el sello.
     ir        → (fila 965) recorre la ruta de menús que manda la app, un nombre tras otro, y deja Séneca en esa pantalla: no rellena ni pulsa nada más.
   Si algo no se encuentra, lo dice en la app con el paso en que se ha parado: nunca se queda callado. */
(function () {
  'use strict';
  var RS = window.__RS;
  if (!RS || window.__robotSeneca) return;
  window.__robotSeneca = true;

  var T = window.__robotSenecaTiempos || {};   /* solo para las pruebas */
  var ESPERA_MENU = T.menu || 25000, ESPERA_CASILLA = T.casilla || 4000, ESPERA_NUMERO = T.numero || 8000, ESPERA_ADJUNTAR = T.adjuntar || 30000;
  var ESPERA_LISTA = T.lista || 15000, ESPERA_SELLADO = T.sellado || 40000, ESPERA_FUERA = T.fuera || 4000, ESPERA_LUPA = T.lupa || 4000, PULSO_VIVO = T.pulso || 2500;
  var FINALES = ['hecho', 'fallo', 'cancelado'], PULSO = 'robot.pulso', PDF = 'robot.pdf';
  var ultimoClic = {}, errores = 0;

  function leerTodo() { return new Promise(function (ok) { chrome.storage.local.get([RS.TRABAJO, PULSO, PDF], function (r) { ok(r); }); }); }
  function latir(t) { var o = {}; o[PULSO] = { id: t.id, instancia: RS.instancia, cuando: Date.now() }; chrome.storage.local.set(o); }
  function clic(clave, el, ms) { var ahora = Date.now(); if (ultimoClic[clave] && ahora - ultimoClic[clave] < (ms || 4000)) return false; ultimoClic[clave] = ahora; el.click(); return true; }
  async function esperar(fn, ms) { var fin = Date.now() + ms, r; while (Date.now() < fin) { r = fn(); if (r) return r; await RS.pausa(100); } return fn(); }
  async function pasar(t, fase) { t.fase = fase; t.faseEn = Date.now(); await RS.guardar(t); }
  async function fallo(t, mensaje) { t.fase = 'fallo'; await RS.guardar(t); await RS.decir(t, 'fallo', mensaje); }
  var libroDe = function (t) { return t.sentido === 'entrada' ? 'Libro de entrada' : 'Libro de salida'; };

  /* El número de registro del asiento ya guardado: de la casilla «Nº de registro»; si no, del texto de la pantalla. */
  function leerNumero() {
    var nombre = /^n(º|°|o|umero|úmero)\.? ?(de )?registro:?$/;
    var et = Array.prototype.filter.call(document.querySelectorAll('label,th,td,span,div'), function (e) { return e.children.length === 0 && nombre.test(RS.norm(e.textContent)); })[0];
    if (et) {
      var c = et.control || (et.htmlFor && document.getElementById(et.htmlFor)) || (et.nextElementSibling && (et.nextElementSibling.matches('input') ? et.nextElementSibling : et.nextElementSibling.querySelector('input')));
      var v = c ? (c.value || c.textContent) : (et.nextElementSibling ? et.nextElementSibling.textContent : '');
      if (String(v).trim()) return String(v).trim();
    }
    var m = /\b\d{4}\/\d{3,}\/[MA]\d{6,}\b/.exec(document.body.innerText || '');
    return m ? m[0] : '';
  }
  function filasDeAdjuntos() { return Array.prototype.slice.call(document.querySelectorAll('[id^="T_NOM_ADJ_"]')); }
  /* La fila de la lista del libro cuyo primer dato es ese número (igual, o uno acaba como el otro: el número lleva delante la serie). */
  function filaDe(numero) {
    var n = RS.norm(numero).replace(/\s/g, '');
    return Array.prototype.filter.call(document.querySelectorAll('tr'), function (f) {
      var celda = f.querySelector('td,th'); if (!celda) return false;
      var x = RS.norm(celda.textContent).replace(/\s/g, '');
      return x && (x === n || (Math.min(x.length, n.length) >= 8 && (x.slice(-n.length) === n || n.slice(-x.length) === x)));
    })[0] || null;
  }
  function verDocumentacion(fila) {
    var dentro = Array.prototype.filter.call(fila.querySelectorAll('*'), function (e) { return RS.visible(e) && e.children.length === 0 && RS.norm(e.textContent || e.getAttribute('aria-label')) === 'ver documentacion'; })[0];
    if (dentro) return dentro;
    var global = RS.porTexto('Ver documentación');
    if (global) return global;
    var botones = Array.prototype.filter.call(fila.querySelectorAll('button,a,[aria-haspopup]'), RS.visible);
    if (botones.length) clic('menu-fila', botones[botones.length - 1], 3000);   /* el menú de la fila: «Detalle, Anular, Borrar, Ver documentación…» */
    return null;
  }
  /* El visor del PDF dentro de la página: si Séneca lo abre como `blob:`, se leen sus bytes. */
  async function pdfDelVisor() {
    var v = Array.prototype.filter.call(document.querySelectorAll('iframe,embed,object'), function (e) { return /^blob:/.test(e.src || e.data || ''); })[0];
    if (!v) return '';
    try { var r = await fetch(v.src || v.data), b = await r.arrayBuffer(); return b.byteLength > 100 ? RS.aBase64(b) : ''; } catch (e) { return ''; }
  }
  function cerrarVisor() {
    var x = RS.boton('Cerrar') || RS.porTexto('Cerrar');
    if (x) x.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }

  async function abrir(t) {
    var p = RS.pagina(), libro = libroDe(t);
    if (p.tipo === 'asiento' && p.libro === t.sentido) {
      if (RS.boton('Adjuntar documentación')) { var v = RS.boton('Volver'); if (v) clic('volver-previo', v); return; }   /* un asiento ya guardado: no es este; se sale */
      if (RS.activo(RS.porId('T_RESUMEN'))) { await pasar(t, 'rellenar'); return; }
      if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'Me he detenido al abrir el asiento nuevo: no encuentro la casilla del extracto (T_RESUMEN) en el ' + libro + ' de Séneca. Rellénalo a mano.');
      return;   /* el asiento se está cargando */
    }
    if (p.tipo === 'lista' && p.libro === t.sentido) {
      var nuevo = RS.boton('Nuevo');
      if (nuevo) { clic('nuevo', nuevo, 8000); return; }
      if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'Me he detenido al abrir el asiento nuevo: no encuentro el botón «Nuevo» en el ' + libro + ' de Séneca. Ábrelo y rellénalo a mano.');
      return;
    }
    var paso = RS.porTexto(libro) || RS.porTexto('Registro electrónico') || RS.porTexto('Comunicaciones');
    if (paso) { clic('menu-' + RS.norm(paso.getAttribute('aria-label') || paso.textContent), paso, 5000); return; }
    if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'Me he detenido al ir al ' + libro + ': no encuentro «Comunicaciones», «Registro electrónico» ni «' + libro + '» en el menú de Séneca. Entra en el libro y vuelve a pulsar Registrar.');
  }

  /* La persona ha salido del asiento (o Séneca está en otra pantalla): pasado un momento, el registro se cancela solo, sin aviso de fallo. */
  async function fuera(t) {
    if (!t.fuera) { t.fuera = Date.now(); await RS.guardar(t); return; }
    if (Date.now() - t.fuera > ESPERA_FUERA) { await pasar(t, 'cancelado'); await RS.decir(t, 'cancelado', ''); }
  }

  /* Fila 955: la lupa de la casilla del número (o del código de centro), que trae el nombre de la persona. Sin lupa que pulsar o sin respuesta, `false`. */
  var TRAIDOS = ['T_EMPRESA', 'T_APELLIDO1', 'T_APELLIDO2', 'T_NOMBRE', 'DENOMINACION'];
  function traido() { return TRAIDOS.some(function (i) { var e = RS.porId(i); return e && String(e.value || '').trim(); }); }
  function lupaDe(el) {
    var cerca = Array.prototype.filter.call((el.parentElement || document).querySelectorAll('button,a,[role="button"]'), function (b) { return b !== el && RS.visible(b); });
    return cerca[0] || RS.boton('Buscar') || null;
  }
  async function pulsarLupa(el) {
    var lupa = lupaDe(el);
    if (!lupa) return false;
    lupa.click();
    return !!(await esperar(traido, ESPERA_LUPA));
  }

  async function rellenar(t) {
    var p = RS.pagina();
    if (p.tipo === 'asiento' && RS.boton('Adjuntar documentación')) { t.numero = leerNumero(); delete t.fuera; await pasar(t, 'adjuntar'); return; }   /* la persona guardó sin esperar a que acabara de rellenar */
    if (!(p.tipo === 'asiento' && p.libro === t.sentido && RS.activo(RS.porId('T_RESUMEN')))) { await fuera(t); return; }
    if (t.fuera) delete t.fuera;
    await pasar(t, 'rellenando');
    var faltan = [], noEncuentra = false, vivo = async function () { var a = (await leerTodo())[RS.TRABAJO]; return !!a && a.id === t.id && a.fase === 'rellenando' && a.duenio === RS.instancia; };
    for (var i = 0; i < (t.casillas || []).length; i++) {
      var c = t.casillas[i];
      if (!c.valor) continue;
      if (!(await vivo())) return;
      var el = await esperar(function () { var e = RS.porId(c.id); return RS.activo(e) ? e : null; }, c.esperar ? ESPERA_NUMERO : ESPERA_CASILLA);
      if (!el || !RS.poner(el, c.valor)) faltan.push(c.nombre || c.id);
      else if (c.lupa && !(await pulsarLupa(el))) {   /* Séneca no la ha encontrado: el nombre va en «Descripción» */
        noEncuentra = true;
        if (c.siNo) {
          var d = await esperar(function () { var e = RS.porId(c.siNo.id); return RS.activo(e) ? e : null; }, ESPERA_CASILLA);
          if (!d || !RS.poner(d, c.siNo.valor)) faltan.push(c.siNo.nombre || c.siNo.id);
        }
      }
      await RS.pausa(150);   /* Séneca enciende o apaga otras casillas al elegir */
    }
    var fresco = (await leerTodo())[RS.TRABAJO];
    if (!fresco || fresco.id !== t.id || fresco.fase !== 'rellenando') return;
    await pasar(fresco, 'guardar');
    await RS.decir(fresco, 'rellenado', '', { faltan: faltan, libro: libroDe(fresco), noEncuentra: noEncuentra });
  }

  async function esperarGuardado(t) {
    var p = RS.pagina();
    if (p.tipo === 'asiento' && RS.boton('Adjuntar documentación')) { t.numero = leerNumero(); delete t.fuera; await pasar(t, 'adjuntar'); return; }   /* el clip se ha encendido: la persona ha guardado */
    if (p.tipo === 'asiento') { if (t.fuera) { delete t.fuera; await RS.guardar(t); } return; }
    await fuera(t);   /* salió sin guardar: se cancela */
  }

  async function adjuntar(t, pdf) {
    var p = RS.pagina();
    if (p.tipo === 'asiento') {
      var clip = RS.boton('Adjuntar documentación');
      if (clip) clic('clip', clip, 4000);
      else if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'El asiento está guardado, pero no encuentro el clip para adjuntar el PDF. Adjúntalo tú.');
      return;
    }
    if (p.tipo === 'adjuntos') {
      if (!t.numero) t.numero = leerNumero();
      var fichero = RS.porId('RUTA_FICHERO'), boton = RS.boton('Adjuntar');
      if (!t.adjuntando) {
        if (!fichero || !boton) { if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'Me he detenido al adjuntar el PDF: no encuentro ' + (!fichero ? 'el campo del fichero (RUTA_FICHERO)' : 'el botón «Adjuntar»') + '. Adjúntalo tú.'); return; }
        t.adjuntando = Date.now(); t.antes = filasDeAdjuntos().length; await RS.guardar(t);
        var dt = new DataTransfer();
        dt.items.add(new File([RS.aBytes(pdf)], t.nombrePdf || 'documento.pdf', { type: 'application/pdf' }));
        fichero.files = dt.files;
        fichero.dispatchEvent(new Event('change', { bubbles: true }));
        boton.click();
        return;
      }
      var nombre = RS.norm(t.nombrePdf), filas = filasDeAdjuntos();
      if (filas.some(function (f) { return RS.norm(f.textContent).indexOf(nombre) !== -1; }) || filas.length > (t.antes || 0)) { await pasar(t, 'volver'); return; }
      if (Date.now() - t.adjuntando > ESPERA_ADJUNTAR) await fallo(t, 'Me he detenido al adjuntar el PDF: tras pulsar «Adjuntar», la tabla de adjuntos no enseña el fichero. Mira si ha quedado adjunto y, si no, adjúntalo tú.');
      return;
    }
    if (Date.now() - t.faseEn > ESPERA_ADJUNTAR) await fallo(t, 'Me he detenido al adjuntar el PDF: Séneca está en una pantalla que no reconozco. Adjúntalo tú con el clip.');
  }

  async function volver(t) {
    var p = RS.pagina();
    if (p.tipo === 'lista' && p.libro === t.sentido) { await pasar(t, 'sellado'); return; }
    var v = RS.boton('Volver');
    if (v) clic('volver', v, 2500);
    if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'El PDF está adjunto, pero no he podido volver a la lista del ' + libroDe(t) + ' para traer el sellado. Descárgalo y guárdalo encima del documento como siempre.');
  }

  async function sellado(t) {
    var por = ' Descárgalo y guárdalo encima del documento como siempre.';
    if (!t.numero) { await fallo(t, 'El PDF está adjunto, pero no he podido leer el número de registro del asiento, así que no traigo el sellado (podría ser el de otro asiento).' + por); return; }
    if (RS.pagina().tipo !== 'lista') { if (Date.now() - t.faseEn > ESPERA_LISTA) await pasar(t, 'volver'); return; }
    if (!t.pidiendo) {
      var fila = filaDe(t.numero);
      if (!fila) { if (Date.now() - t.faseEn > ESPERA_LISTA) await fallo(t, 'El PDF está adjunto, pero no encuentro el asiento ' + t.numero + ' en la lista del ' + libroDe(t) + ', así que no traigo el sellado (podría ser el de otro asiento).' + por); return; }
      var ver = verDocumentacion(fila);
      if (!ver) { if (Date.now() - t.faseEn > ESPERA_LISTA) await fallo(t, 'El PDF está adjunto, pero no encuentro «Ver documentación» en el menú del asiento ' + t.numero + '.' + por); return; }
      t.pidiendo = Date.now(); await RS.guardar(t);
      RS.pdf = null;
      ver.click();
      return;
    }
    var b64 = RS.pdf && RS.pdf.cuando >= t.pidiendo ? RS.pdf.b64 : await pdfDelVisor();
    if (b64) {
      cerrarVisor();
      await pasar(t, 'hecho');
      await RS.decir(t, 'sellado', '', { sellado: b64 });
      return;
    }
    if (Date.now() - t.pidiendo > ESPERA_SELLADO) await fallo(t, 'El PDF está adjunto, pero Séneca no me ha dado el documento con el sello tras pulsar «Ver documentación».' + por);
  }

  /* Fila 965: llevar Séneca a una pantalla. `t.paso` es el nombre de la ruta que toca pulsar; cada pulsación puede recargar la página y el trabajo sigue. */
  async function ir(t) {
    var ruta = t.ruta || [], paso = t.paso || 0;
    if (!t.alFrente) { t.alFrente = true; await RS.guardar(t); try { chrome.runtime.sendMessage({ tipo: 'alFrente' }); } catch (e) { /* sin pasar la pestaña al frente */ } }
    if (paso >= ruta.length) { await pasar(t, 'hecho'); await RS.decir(t, 'llegado', '', { ruta: ruta }); return; }
    var el = RS.porTexto(ruta[paso]);
    if (el) { if (clic('ir-' + paso, el, 1500)) { t.paso = paso + 1; t.faseEn = Date.now(); await RS.guardar(t); } return; }
    if (Date.now() - t.faseEn > ESPERA_MENU) await fallo(t, 'Me he parado en el paso ' + (paso + 1) + ' de ' + ruta.length + ' de la ruta: no encuentro «' + ruta[paso] + '» en Séneca. He dejado Séneca donde está; sigue tú a mano o corrige la ruta en la guía.');
  }

  var FASES = { abrir: abrir, rellenar: rellenar, guardar: esperarGuardado, adjuntar: adjuntar, volver: volver, sellado: sellado, ir: ir };

  async function paso() {
    var r = await leerTodo(), t = r[RS.TRABAJO];
    if (!t || FINALES.indexOf(t.fase) !== -1) return;
    var p = r[PULSO];
    if (p && p.id === t.id && p.instancia !== RS.instancia && Date.now() - p.cuando < PULSO_VIVO) return;   /* otra página de Séneca lleva el trabajo */
    if (t.duenio !== RS.instancia) {
      t.duenio = RS.instancia;
      if (t.fase === 'rellenando') t.fase = 'rellenar';   /* la página que lo rellenaba se recargó: se empieza otra vez */
      await RS.guardar(t);
    }
    latir(t);
    t.faseEn = t.faseEn || t.inicio || Date.now();
    var f = FASES[t.fase];
    if (f) await f(t, r[PDF]);
    errores = 0;
  }

  /* Al salir de la página, se suelta el mando: la página siguiente sigue el trabajo sin esperar. */
  window.addEventListener('pagehide', function () { chrome.storage.local.remove(PULSO); });

  var ocupado = false;
  setInterval(function () {
    if (ocupado) return;
    ocupado = true;
    paso().catch(function (e) {
      errores++;
      if (errores < 8) return;   /* se vuelve a intentar */
      errores = 0;
      RS.leer().then(function (t) { if (t && FINALES.indexOf(t.fase) === -1) return fallo(t, 'Me he parado en el paso «' + t.fase + '»: ' + ((e && e.message) || e) + '. Sigue tú a mano.'); });
    }).then(function () { ocupado = false; });
  }, 600);
})();
