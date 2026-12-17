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
    var cambios = CambiosDeDatos.textoDeCambios(l.cambios), f = fechaLarga(l.fecha), t;
    if (l.como === 'ficha-a-mano') return f + ' · se unió la ficha hecha a mano «' + l.nombreAntes + '» · a mano';   /* fila 1007 */
    if (l.origen === 'seneca') t = f + ' · ' + cambios + ' · lo trajo Séneca';
    else if (l.origen === 'huella') t = 'antes del ' + f + ' · ' + cambios + ' · encontrado en sus carpetas';
    else if (l.origen === 'anterior') t = f + ' · ' + cambios + (l.como ? ' · ' + l.como : '') + ' · apuntado a mano por ' + (l.quien || 'alguien') + ' el ' + fechaLarga(l.cuando);
    else t = f + ' · ' + cambios + (l.como === 'unido' ? ' · unido a mano' : ' · cambiado a mano') + (l.quien ? ' por ' + l.quien : '');   /* fila 1004: «unido a mano» */
    var c = (l.correcciones || [])[(l.correcciones || []).length - 1];
    if (c) t += ' · corregido por ' + (c.quien || 'alguien') + ' el ' + fechaLarga(c.cuando);
    return t + (l.documento ? ' · con documento' : '');
  }

  /* Fila 999: puede quien puede usar «Cambiar los datos» (todos menos «solo consulta»). Apuntar el pasado de un alumno
     de Séneca también vale: lo que no se puede cambiar es su dato de hoy, no su historia. */
  function puedeEscribir() {
    return !(window.SoloConsulta && SoloConsulta.activo());
  }

  function boton(texto, hacer) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = texto;
    b.onclick = hacer;
    return b;
  }

  /* El «⋯» de una línea: corregir y borrar (las de Séneca no), y el documento (todas). */
  function menuDe(p, l, caja) {
    var escribe = puedeEscribir(p), otra = function () { return pintar(p, caja); };
    var envolver = function (f) { return async function () { try { if (await f()) await otra(); } catch (e) { U.fallo('No he podido hacerlo', e); } }; };
    var botones = [];
    if (escribe && l.origen !== 'seneca') {
      botones.push(boton('Corregir', envolver(function () { return CambiosAnterioresVentana.abrir(p, l); })));
      botones.push(boton('Borrar', envolver(function () { return CambiosAnterioresVentana.borrar(l); })));
    }
    if (l.documento) {
      botones.push(boton('Ver el documento', function () { CambiosDocumento.ver(l); }));
      if (escribe) {
        botones.push(boton('Cambiar el documento…', envolver(function () { return CambiosDocumento.colgar(l); })));
        botones.push(boton('Quitar el documento', envolver(function () { return CambiosDocumento.quitar(l); })));
      }
    } else if (escribe) {
      botones.push(boton('Colgar el documento…', envolver(function () { return CambiosDocumento.colgar(l); })));
    }
    if (!botones.length) return null;
    var menu = U.menuDeAcciones(botones);
    var tres = menu.querySelector('.fila-menu-btn');
    if (tres) { tres.textContent = '⋯'; tres.setAttribute('aria-label', 'Opciones de este cambio'); }
    return menu;
  }

  async function pintar(p, caja) {
    ['cambios', 'cambios-enlace'].forEach(function (t) { var v = caja.querySelector('[data-tarjeta="' + t + '"]'); if (v) v.remove(); });
    var d = await CambiosDeDatos.leer();
    var lineas = CambiosDeDatos.lineasDe(d, p);
    var sitio = caja.querySelector('.fp-tarjetas') || caja;
    var apuntar = function () {
      return U.mientrasGuarda(null, function () { return CambiosAnterioresVentana.abrir(p); }).then(function (ok) { if (ok) return pintar(p, caja); });
    };
    if (!lineas.length) {
      if (!puedeEscribir(p) || !window.CambiosAnterioresVentana) return;
      var aparte = document.createElement('div');
      aparte.dataset.tarjeta = 'cambios-enlace';
      aparte.style.cssText = 'margin:6px 0';
      var enlace = boton('Apuntar un cambio anterior', apuntar);
      enlace.className = 'boton';
      aparte.appendChild(enlace);
      sitio.appendChild(aparte);
      return;
    }
    var det = document.createElement('details');
    det.className = 'fp-tarjeta';
    det.dataset.tarjeta = 'cambios';
    det.open = true;
    det.innerHTML = '<summary><span class="fp-titulo">Cambios de sus datos</span><span class="fp-resumen">' +
      U.escapar(lineas.length + (lineas.length === 1 ? ' cambio' : ' cambios')) + '</span></summary>';
    var cuerpo = document.createElement('div');
    cuerpo.className = 'fp-cuerpo';
    lineas.forEach(function (l) {
      var fila = document.createElement('div');
      fila.className = 'cambio-de-datos';
      fila.dataset.linea = l.id;
      fila.style.cssText = 'display:flex;gap:6px;align-items:flex-start;justify-content:space-between;margin:4px 0';
      var texto = document.createElement('span');
      texto.textContent = textoDeLinea(l);
      fila.appendChild(texto);
      var menu = menuDe(p, l, caja);
      if (menu) fila.appendChild(menu);
      cuerpo.appendChild(fila);
    });
    if (puedeEscribir(p) && window.CambiosAnterioresVentana) {
      var mas = boton('Apuntar un cambio anterior', apuntar);
      mas.className = 'boton';
      cuerpo.appendChild(mas);
    }
    det.appendChild(cuerpo);
    sitio.appendChild(det);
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
