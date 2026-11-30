/* ============================================================
   word-paginar.js — el Word, partido en hojas como en Word
   (30-nov-2026, fila 818, docs/818-WORD-POR-PAGINAS.md).

   docx-preview (js/lib/docx-preview.min.js) solo cambia de hoja con un salto puesto a mano: un Word de
   varias páginas salía como una sola hoja larguísima. `WordPaginar.paginar(contenedor)` se llama
   después de pintar el Word y lo reparte:

     - hojas del tamaño de la página del Word, según lo que cabe entre el encabezado y el pie;
     - un párrafo que no cabe se parte por líneas (dos como mínimo a cada lado, salvo «conservar
       líneas juntas»); un hueco `{…}` no se parte entre dos hojas;
     - una fila de tabla pasa entera a la hoja siguiente y la fila de títulos se repite arriba;
     - un párrafo «conservar con el siguiente» no se queda solo al pie;
     - el encabezado y el pie salen en cada hoja (el «par», si el Word los distingue) y los campos
       PAGE, NUMPAGES y SECTIONPAGES dicen el número de esa hoja;
     - los tabuladores (izquierda, centrado, derecha, decimal) caen en su sitio, con su relleno.

   Mide con la propia pantalla (rectángulos del navegador), así que sirve en el visor, en la muestra de
   una plantilla, en «Retocar» y en el PDF de «Generar para todos». Si algo falla, el Word queda como lo
   pintó la librería. Las marcas que lee (`data-tab`, `data-campo`, `data-encabezado`…) las pone la
   librería (comentarios «CAMBIO PROPIO … fila 818» en js/lib/docx-preview.min.js).
   ============================================================ */
var WordPaginar = (function () {

  var TOL = 1;   /* px de margen al medir */
  var RELLENO = { dot: '.', hyphen: '-', underscore: '_', heavy: '_', middleDot: '·' };

  function aPx(v) {
    var m = /^(-?[\d.]+)\s*(pt|px|cm|mm|in|)$/i.exec(String(v || '').trim());
    if (!m) return 0;
    var n = parseFloat(m[1]), u = m[2].toLowerCase();
    return n * (u === 'pt' ? 96 / 72 : u === 'cm' ? 96 / 2.54 : u === 'mm' ? 96 / 25.4 : u === 'in' ? 96 : 1);
  }
  function lista(x) { return Array.prototype.slice.call(x); }
  function escalaDe(el) {
    var h = el.offsetHeight, r = el.getBoundingClientRect().height;
    return h && r ? r / h : 1;
  }

  async function esperar(cont) {
    try { void cont.offsetHeight; if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) { /* sin tipos de letra que esperar */ }
    var pend = lista(cont.querySelectorAll('img')).filter(function (i) { return !i.complete; });
    if (!pend.length) return;
    await Promise.race([
      Promise.all(pend.map(function (i) { return new Promise(function (r) { i.addEventListener('load', r); i.addEventListener('error', r); }); })),
      new Promise(function (r) { setTimeout(r, 4000); })
    ]);
  }

  /* ---------- tabuladores ---------- */

  function tramo(sp) {
    var p = sp.closest('p'), r = document.createRange();
    r.setStartAfter(sp);
    var todos = lista(p.querySelectorAll('span[data-tab]')), sig = todos[todos.indexOf(sp) + 1];
    if (sig) r.setEndBefore(sig); else r.setEnd(p, p.childNodes.length);
    return r;
  }
  function anchoDe(r, esc) {
    var rs = lista(r.getClientRects()).filter(function (x) { return x.height > 0; });
    if (!rs.length) return 0;
    var t0 = rs[0].top, mismos = rs.filter(function (x) { return Math.abs(x.top - t0) < 4; });
    return (Math.max.apply(null, mismos.map(function (x) { return x.right; })) - Math.min.apply(null, mismos.map(function (x) { return x.left; }))) / esc;
  }
  /* Lo que mide el tramo hasta la primera coma o punto (tabulador decimal); todo, si no hay. */
  function anchoHastaDecimal(sp, esc) {
    var r = tramo(sp), idx = r.toString().search(/[.,]/);
    if (idx < 0) return anchoDe(r, esc);
    var cuenta = 0, rec = document.createTreeWalker(sp.closest('p'), NodeFilter.SHOW_TEXT, null), n, fin = null;
    while ((n = rec.nextNode())) {
      if (!(sp.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) || !r.intersectsNode(n)) continue;
      var desde = n === r.startContainer ? r.startOffset : 0;
      var largo = n.nodeValue.length - desde;
      if (idx < cuenta + largo) { fin = [n, desde + idx - cuenta]; break; }
      cuenta += largo;
    }
    if (!fin) return anchoDe(r, esc);
    var r2 = r.cloneRange(); r2.setEnd(fin[0], fin[1]);
    return anchoDe(r2, esc);
  }

  function resolverTab(sp) {
    var p = sp.closest('p');
    if (!p) return;
    var esc = escalaDe(sp.closest('section') || p);
    var org = sp.closest('td,th') || sp.closest('article') || p;
    var cs = getComputedStyle(org), oR = org.getBoundingClientRect();
    var origen = oR.left + (org.matches('td,th') ? (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) * esc : 0);
    var x = (sp.getBoundingClientRect().left - origen) / esc;
    var propias = [];
    try { propias = JSON.parse(sp.getAttribute('data-tabs') || '[]'); } catch (e) { propias = []; }
    var cand = propias.filter(function (t) { return t.style !== 'clear' && t.style !== 'bar'; })
      .map(function (t) { return { pos: aPx(t.position), tipo: t.style || 'left', lider: t.leader }; })
      .sort(function (a, b) { return a.pos - b.pos; });
    var ultima = cand.length ? cand[cand.length - 1].pos : 0;
    cand = cand.filter(function (t) { return t.pos > x + 0.5; });
    var def = aPx(sp.getAttribute('data-tab-def')) || 48;
    for (var g = Math.floor(Math.max(x, ultima) / def) + 1, k = 0; k < 60; k++, g++) { if (g * def > x + 0.5) cand.push({ pos: g * def, tipo: 'left' }); }
    var elegido = null, w = 0;
    for (var i = 0; i < cand.length && !elegido; i++) {
      var c = cand[i], v;
      if (c.tipo === 'center') v = c.pos - x - anchoDe(tramo(sp), esc) / 2;
      else if (c.tipo === 'right') v = c.pos - x - anchoDe(tramo(sp), esc);
      else if (c.tipo === 'decimal') v = c.pos - x - anchoHastaDecimal(sp, esc);
      else v = c.pos - x;
      if (v >= -0.5) { elegido = c; w = Math.max(0, v); }
    }
    if (!elegido) return;
    sp.style.display = 'inline-block';
    sp.style.width = w.toFixed(2) + 'px';
    var ch = RELLENO[elegido.lider];
    if (ch && w > 4) {
      sp.setAttribute('data-lider', '1');
      sp.style.setProperty('--lider', '"' + new Array(Math.ceil(w / 2.5) + 3).join(ch) + '"');
    }
  }

  function resolverTabs(raiz) {
    lista(raiz.querySelectorAll('span[data-tab]:not([data-tab-hecho])')).forEach(function (sp) {
      try { resolverTab(sp); } catch (e) { /* un tabulador sin colocar */ }
      sp.setAttribute('data-tab-hecho', '1');
    });
  }

  /* ---------- repartir en hojas ---------- */

  /* Dónde acaba el cuerpo de la hoja (y dónde empieza), medido en una hoja vacía con su encabezado y su pie. */
  function limites(P) {
    var sonda = P.cloneNode(false);
    sonda.style.cssText += ';position:absolute;left:0;top:0;visibility:hidden';
    lista(P.children).forEach(function (h) { if (h.tagName === 'HEADER') sonda.appendChild(h.cloneNode(true)); });
    var art = document.createElement('article');
    sonda.appendChild(art);
    var pie = null;
    lista(P.children).forEach(function (h) { if (h.tagName === 'FOOTER') { pie = h.cloneNode(true); sonda.appendChild(pie); } });
    P.parentNode.insertBefore(sonda, P);
    var r = { top: art.offsetTop, bottom: pie ? pie.offsetTop : sonda.offsetHeight - parseFloat(getComputedStyle(sonda).paddingBottom) };
    sonda.remove();
    return r;
  }

  function bloques(P) {
    var r = [];
    lista(P.children).forEach(function (a) {
      if (a.tagName !== 'ARTICLE') return;
      if (a.style.columnCount && a.style.columnCount !== '1') { r.push({ el: a, art: null }); return; }
      lista(a.children).forEach(function (b) { r.push({ el: b, art: a }); });
    });
    return r;
  }

  function textoDe(p) {
    var nodos = [], total = 0, rec = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null), n;
    while ((n = rec.nextNode())) { nodos.push({ n: n, ini: total }); total += n.nodeValue.length; }
    return { nodos: nodos, total: total };
  }
  /* Cada línea del párrafo: dónde empieza (posición en su texto) y dónde acaba (y de la pantalla). */
  function lineasDe(t) {
    var lineas = [], r = document.createRange(), cur = null;
    t.nodos.forEach(function (nd) {
      var v = nd.n.nodeValue;
      for (var i = 0; i < v.length; i++) {
        r.setStart(nd.n, i); r.setEnd(nd.n, i + 1);
        var rs = r.getClientRects();
        if (!rs.length || !rs[0].height) continue;
        var q = rs[0];
        if (!cur || q.top >= cur.bottom - 1) { cur = { ini: nd.ini + i, bottom: q.bottom }; lineas.push(cur); }
        else cur.bottom = Math.max(cur.bottom, q.bottom);
      }
    });
    return lineas;
  }
  function equilibrado(texto) { return texto.split('{').length === texto.split('}').length; }

  function dividirParrafo(p, limite, primero) {
    if (p.querySelector('img,svg,table')) return null;
    var t = textoDe(p);
    if (!t.total) return null;
    var lineas = lineasDe(t), n = lineas.length;
    if (n < 2) return null;
    var cab = lineas.filter(function (l) { return l.bottom <= limite; }).length;
    var texto = t.nodos.map(function (x) { return x.n.nodeValue; }).join('');
    var c = cab;
    if (n >= 4 && !p.hasAttribute('data-conservar-lineas')) {
      if (n - c < 2) c = n - 2;
      while (c >= 2 && !equilibrado(texto.slice(0, lineas[c].ini))) c--;
      if (c < 2) c = 0;
    } else c = 0;
    if (!c && primero && cab >= 1 && cab < n) c = cab;
    if (!c) return null;
    var off = lineas[c].ini, nd = t.nodos[0];
    t.nodos.forEach(function (x) { if (x.ini <= off) nd = x; });
    var r = document.createRange();
    r.setStart(nd.n, off - nd.ini);
    r.setEnd(p, p.childNodes.length);
    var p2 = p.cloneNode(false);
    p2.appendChild(r.extractContents());
    p2.classList.add('docx-sigue');
    p2.style.textIndent = '0'; p2.style.marginTop = '0';
    p.style.marginBottom = '0';
    p.removeAttribute('data-conservar-sig');
    return p2;
  }

  function dividirTabla(t, limite, primero) {
    var filas = lista(t.rows);
    var j = -1, i;
    for (i = 0; i < filas.length; i++) { if (filas[i].getBoundingClientRect().bottom > limite) { j = i; break; } }
    if (j < 0) return null;
    var cab = 0;
    while (cab < filas.length && filas[cab].hasAttribute('data-encabezado')) cab++;
    if (j <= cab) { if (primero && filas.length > cab + 1) j = cab + 1; else return null; }
    var t2 = t.cloneNode(false);
    lista(t.children).forEach(function (h) { if (h.tagName === 'COLGROUP') t2.appendChild(h.cloneNode(true)); });
    var padres = new Map();
    function poner(fila, copia) {
      var pad = t2;
      if (fila.parentNode !== t) {
        pad = padres.get(fila.parentNode);
        if (!pad) { pad = fila.parentNode.cloneNode(false); padres.set(fila.parentNode, pad); t2.appendChild(pad); }
      }
      pad.appendChild(copia);
    }
    for (i = 0; i < cab; i++) { var cp = filas[i].cloneNode(true); poner(filas[i], cp); }
    for (i = j; i < filas.length; i++) poner(filas[i], filas[i]);
    return t2;
  }

  /* Lo que pasa a la hoja siguiente: lista de { el, art }, o null si todo cabe. */
  function cortar(P, bl, lim) {
    var esc = escalaDe(P), limite = P.getBoundingClientRect().top + lim.bottom * esc + TOL;
    var i = -1;
    for (var j = 0; j < bl.length; j++) { if (bl[j].el.getBoundingClientRect().bottom > limite) { i = j; break; } }
    if (i < 0) return null;
    var b = bl[i], resto = null;
    if (b.art && b.el.tagName === 'P') resto = dividirParrafo(b.el, limite, i === 0);
    else if (b.art && b.el.tagName === 'TABLE') resto = dividirTabla(b.el, limite, i === 0);
    if (resto) return [{ el: resto, art: b.art }].concat(bl.slice(i + 1));
    if (i === 0) return bl.length > 1 ? bl.slice(1) : null;
    var k = i;
    while (k > 0 && bl[k - 1].el.hasAttribute('data-conservar-sig')) k--;
    if (k === 0) k = i;
    return bl.slice(k);
  }

  function nuevaPagina(P, g) {
    var S2 = P.cloneNode(false), v = P.__hfv;
    S2.__hfv = v;
    if (v) {
      var par = v.par && g % 2 === 1;
      var h = (par && v.h.even) || v.h.default, f = (par && v.f.even) || v.f.default;
      if (h) S2.appendChild(h.cloneNode(true));
      if (f) S2.appendChild(f.cloneNode(true));
    } else {
      lista(P.children).forEach(function (x) { if (x.tagName === 'HEADER' || x.tagName === 'FOOTER') S2.appendChild(x.cloneNode(true)); });
    }
    return S2;
  }

  function mover(cosas, P2) {
    var pie = lista(P2.children).filter(function (x) { return x.tagName === 'FOOTER'; })[0] || null;
    var mapa = new Map();
    cosas.forEach(function (x) {
      if (!x.art) { P2.insertBefore(x.el, pie); return; }
      var d = mapa.get(x.art);
      if (!d) { d = x.art.cloneNode(false); mapa.set(x.art, d); P2.insertBefore(d, pie); }
      d.appendChild(x.el);
    });
  }

  function repartir(S, base) {
    var paginas = [S], P = S;
    if (!(parseFloat(getComputedStyle(S).minHeight) > 200)) return paginas;   /* sin alto de hoja que respetar (el sitio no da el tamaño de página): se deja como está */
    var extras = lista(S.children).filter(function (x) { return !/^(HEADER|ARTICLE|FOOTER)$/.test(x.tagName); });
    extras.forEach(function (x) { x.remove(); });
    for (var vuelta = 0; vuelta < 400; vuelta++) {
      var resto = cortar(P, bloques(P), limites(P));
      if (!resto || !resto.length) break;
      var P2 = nuevaPagina(P, base + paginas.length);
      P.parentNode.insertBefore(P2, P.nextSibling);
      mover(resto, P2);
      lista(P.children).forEach(function (a) { if (a.tagName === 'ARTICLE' && !a.children.length) a.remove(); });
      var primero = P2.querySelector('article > *');
      if (primero && primero.tagName === 'P') primero.style.marginTop = '0';
      paginas.push(P2); P = P2;
    }
    var pieUltima = lista(P.children).filter(function (x) { return x.tagName === 'FOOTER'; })[0] || null;
    extras.forEach(function (x) { P.insertBefore(x, pieUltima); });
    return paginas;
  }

  function numerar(cont, grupos) {
    var todas = lista(cont.querySelectorAll('section.docx')), total = todas.length;
    grupos.forEach(function (g) {
      g.forEach(function (pag) {
        lista(pag.querySelectorAll('[data-campo]')).forEach(function (sp) {
          var c = sp.getAttribute('data-campo');
          sp.textContent = c === 'PAGE' ? String(todas.indexOf(pag) + 1) : c === 'NUMPAGES' ? String(total) : c === 'SECTIONPAGES' ? String(g.length) : '';
        });
      });
    });
  }

  async function paginar(cont) {
    try {
      var envoltorio = cont.querySelector('.docx-wrapper') || cont;
      var fuentes = lista(envoltorio.children).filter(function (x) { return x.tagName === 'SECTION'; });
      if (!fuentes.length || !fuentes[0].offsetHeight) return;
      await esperar(cont);
      resolverTabs(cont);
      var grupos = [], base = 0;
      fuentes.forEach(function (S) { var g = repartir(S, base); grupos.push(g); base += g.length; });
      numerar(cont, grupos);
      resolverTabs(cont);
      cont.setAttribute('data-hojas', String(base));
    } catch (e) {
      if (window.console) console.warn('El Word se enseña sin repartir en hojas:', e);
    }
  }

  return { paginar: paginar };
})();
window.WordPaginar = WordPaginar;
