/* ============================================================
   notas-fijadas.js — «Importante»: las notas del diario que se dejan
   fijadas arriba (fila 867, 5-dic-2026, docs/867-LO-IMPORTANTE-DEL-ASUNTO.md).

   No hay un sitio nuevo donde escribir: son las notas de siempre del
   diario del asunto (`ficha.notas`). Lo único nuevo es una lista de la
   ficha, `ficha.fijadas`, con sucesos `{ nota, fijada, por, el }`:
   «esta nota quedó fijada (o quitada) por tal persona a tal hora».
   - `nota` es la identidad de la nota: su marca de borrador si la tiene
     (el texto de un borrador cambia mientras se escribe) y, si no, su
     `cuando`, que no cambia aunque se corrija el texto.
   - Fijar o quitar es un suceso NUEVO (nunca se borra ni se cambia uno):
     vale el último por fecha. Como cada suceso es un elemento aparte,
     dos ordenadores que fijan a la vez no se pisan (App.anotarLista).
   - Quitarla de arriba no la borra: la nota sigue en el diario.

   Aquí: qué notas están fijadas, fijar y quitar, escribir una nota ya
   fijada, y la franja amarilla (con o sin botones). Cómo se pinta la
   franja en la ficha y en las ventanas de enviar: js/notas-fijadas-ver.js.
   ============================================================ */
var NotasFijadas = (function () {

  var FICHERO_ASUNTOS = 'asuntos.json';

  function notasDe(a) {
    var n = a && a.ficha && a.ficha.notas;
    return Array.isArray(n) ? n : [];
  }

  function sucesosDe(a) {
    var s = a && a.ficha && a.ficha.fijadas;
    return Array.isArray(s) ? s : [];
  }

  /* La identidad de una nota para fijarla (ver arriba). */
  function refDe(nota) {
    if (!nota) return '';
    return nota.borrador ? 'b:' + nota.borrador : String(nota.cuando || '');
  }

  /* Qué notas están fijadas, por orden de fijado: [{ nota, ref, por, el }].
     Una fijada cuya nota ya no está (borrada) no sale. */
  function fijadasDe(a) {
    var ultimo = {};
    sucesosDe(a).forEach(function (s, i) {
      if (!s || !s.nota) return;
      var antes = ultimo[s.nota];
      if (!antes || String(s.el || '') >= String(antes.s.el || '')) ultimo[s.nota] = { s: s, i: i };
    });
    var salida = [];
    Object.keys(ultimo).forEach(function (ref) {
      var u = ultimo[ref];
      if (!u.s.fijada) return;
      var nota = null;
      notasDe(a).forEach(function (n) { if (n && refDe(n) === ref) nota = n; });
      if (!nota || !String(nota.texto || '').trim()) return;
      salida.push({ nota: nota, ref: ref, por: u.s.por || '', el: u.s.el || '', orden: u.i });
    });
    salida.sort(function (x, y) { return x.el < y.el ? -1 : x.el > y.el ? 1 : x.orden - y.orden; });
    return salida;
  }

  function estaFijada(a, nota) {
    var ref = refDe(nota);
    return fijadasDe(a).some(function (f) { return f.ref === ref; });
  }

  /* ¿Se puede fijar, quitar o añadir? Solo en un asunto abierto y para quien no es directivo. */
  function sePuedeCambiar() {
    var N = window.FichaNucleo;
    if (!N || N.modoActual !== 'abierto') return false;
    return !(window.NotasDirectivos && NotasDirectivos.activa());
  }

  /* Lo fijado, leído del fichero compartido (lo que haya apuntado el otro ordenador cuenta). */
  async function fijadasFrescas(a) {
    try {
      var g = window.Gestor.carpetaGestor();
      if (g) {
        var registro = await Carpetas.leerJson(g, FICHERO_ASUNTOS);
        var ficha = registro && registro.asuntos ? registro.asuntos[a.nombre] : null;
        if (ficha && Array.isArray(ficha.fijadas)) return ficha.fijadas.slice();
      }
    } catch (e) { /* si no se puede leer, se sigue con lo que hay */ }
    return sucesosDe(a).slice();
  }

  async function apuntarSuceso(a, ref, fijada) {
    var suceso = { nota: ref, fijada: !!fijada, por: window.Gestor.usuario() || '', el: U.ahora() };
    await window.Gestor.anotarLista(a.nombre, 'fijadas', { anadir: [suceso] });
  }

  function resumen(texto) {
    var t = String(texto || '').replace(/\s+/g, ' ').trim();
    return t.length > 60 ? t.slice(0, 57) + '…' : t;
  }

  /* Después de cambiar: se vuelve a leer lo guardado y se repinta solo lo que se ve. */
  async function repintar(a) {
    try {
      a.ficha.fijadas = await fijadasFrescas(a);
      a.ficha.notas = await Notas.frescas(a);
    } catch (e) { /* solo pintar */ }
    var N = window.FichaNucleo;
    if (N && N.actual && N.actual.nombre === a.nombre) {
      if (window.NotasFijadasVer) NotasFijadasVer.pintarFranja(a);
      if (N.pintarNotas) N.pintarNotas(a, N.modoActual === 'abierto');
      if (N.apuntarHuella) N.apuntarHuella();
    }
    if (window.HitosPanel && HitosPanel.programarRepintado) HitosPanel.programarRepintado();
  }

  /* «Fijar arriba» / «Quitar de arriba» en una nota del diario. */
  async function alternar(a, nota, fijar) {
    var ref = refDe(nota);
    if (!ref) return;
    try {
      await apuntarSuceso(a, ref, fijar);
    } catch (e) {
      U.fallo(fijar ? 'No he podido fijar la nota' : 'No he podido quitar la nota de arriba', e);
      return;
    }
    try {
      var quien = window.Gestor.usuario() || '';
      await Notas.anadirAuto(a, (fijar ? 'Fijada arriba por ' : 'Quitada de arriba por ') + quien + ': «' + resumen(nota.texto) + '»');
    } catch (e) {
      U.accesorio('No he podido anotarlo en el registro', e);
    }
    await repintar(a);
  }

  /* «+ Añadir» / «Escribir algo importante…»: una nota nueva del diario, ya fijada. */
  async function escribir(a) {
    if (!a || !sePuedeCambiar()) return;
    var ok = await U.preguntar('Escribir algo importante',
      '<p class="explica">Se queda arriba en este asunto, a la vista siempre, y también en el diario.</p>' +
      '<textarea id="importante-texto" class="campo" rows="4" placeholder="Por ejemplo: pide que se le envíe a otro correo"></textarea>',
      'Guardar');
    var campo = document.getElementById('importante-texto');
    var texto = campo ? (campo.value || '').trim() : '';
    if (!ok || !texto) return;
    var cuando = U.ahora();
    try {
      await Notas.anadir(a, texto, { cuando: cuando });
      await apuntarSuceso(a, cuando, true);
    } catch (e) {
      U.fallo('No he podido guardar la nota', e);
      await repintar(a);
      return;
    }
    await repintar(a);
  }

  window.NotasFijadas = {
    refDe: refDe,
    fijadasDe: fijadasDe,
    estaFijada: estaFijada,
    sePuedeCambiar: sePuedeCambiar,
    alternar: alternar,
    escribir: escribir,
    fijadasFrescas: fijadasFrescas,
    repintar: repintar
  };
  return window.NotasFijadas;
})();
