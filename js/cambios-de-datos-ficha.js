/* ============================================================
   cambios-de-datos-ficha.js — fila 998: la tarjeta «Cambios de sus datos» al final de la ficha de una persona
   (solo si tiene alguna línea; la ven todos, también en «solo consulta») y la búsqueda de «Personas y
   empresas» por cualquier nombre anterior («antes: Cordero Navas, Lucía» debajo del nombre).
   ============================================================ */
var CambiosDeDatosFicha = (function () {
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  function fechaLarga(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? m[3] + '-' + MESES[+m[2] - 1] + '-' + m[1] : '';
  }

  function textoDeLinea(l) {
    var origen = l.origen === 'seneca' ? 'lo trajo Séneca' : 'cambiado a mano' + (l.quien ? ' por ' + l.quien : '');
    return fechaLarga(l.fecha) + ' · ' + CambiosDeDatos.textoDeCambios(l.cambios) + ' · ' + origen;
  }

  async function pintar(p, caja) {
    var viejo = caja.querySelector('[data-tarjeta="cambios"]');
    if (viejo) viejo.remove();
    var d = await CambiosDeDatos.leer();
    var lineas = CambiosDeDatos.lineasDe(d, p);
    if (!lineas.length) return;
    var det = document.createElement('details');
    det.className = 'fp-tarjeta';
    det.dataset.tarjeta = 'cambios';
    det.open = true;
    det.innerHTML = '<summary><span class="fp-titulo">Cambios de sus datos</span><span class="fp-resumen">' +
      U.escapar(lineas.length + (lineas.length === 1 ? ' cambio' : ' cambios')) + '</span></summary>';
    var cuerpo = document.createElement('div');
    cuerpo.className = 'fp-cuerpo';
    cuerpo.innerHTML = lineas.map(function (l) { return '<p class="cambio-de-datos">' + U.escapar(textoDeLinea(l)) + '</p>'; }).join('');
    det.appendChild(cuerpo);
    (caja.querySelector('.fp-tarjetas') || caja).appendChild(det);
  }

  /* Los nombres anteriores de cada persona de la lista se suman a lo que busca el buscador. */
  async function anotarEn(lista) {
    var d = await CambiosDeDatos.leer();
    if (!d.lineas.length) return;
    var antes = {};
    d.lineas.forEach(function (l) {
      if (!l.nombreAntes) return;
      (antes[l.clave] = antes[l.clave] || []).push(l.nombreAntes);
    });
    (lista || []).forEach(function (p) {
      var nombres = antes[CambiosDeDatos.claveDe(p)];
      if (!nombres || p.nombresAnteriores) return;
      p.nombresAnteriores = nombres;
      p.busca = (p.busca || '') + ' ' + U.normalizar(nombres.join(' '));
    });
  }

  /* «antes: …» si lo escrito en el buscador encaja con un nombre anterior y no con el de ahora. */
  function lineaAntes(p, texto) {
    if (!p.nombresAnteriores || U.normalizar(texto).length < 2) return '';
    var trozos = U.normalizar(texto).split(' ').filter(Boolean);
    var encaja = function (t) { var n = U.normalizar(t); return trozos.every(function (z) { return n.indexOf(z) !== -1; }); };
    if (encaja(p.nombre)) return '';
    var hallado = p.nombresAnteriores.filter(encaja)[0];
    return hallado ? 'antes: ' + hallado : '';
  }

  if (window.App && App.trasPintarFicha) App.trasPintarFicha.push(function (p, caja) { pintar(p, caja).catch(function () { /* sin historia, sin tarjeta */ }); });

  return { pintar: pintar, anotarEn: anotarEn, lineaAntes: lineaAntes, _textoDeLinea: textoDeLinea };
})();
window.CambiosDeDatosFicha = CambiosDeDatosFicha;
