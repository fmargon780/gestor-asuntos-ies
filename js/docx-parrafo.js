/* ============================================================
   docx-parrafo.js — escribir dentro de un párrafo del Word sin romper
   su formato (fila 873, docs/873-PIEZA-ESCRIBIR-EN-UN-PARRAFO.md).

   Pieza común y PURA (sin DOM, sin estado, sin depender de js/docx.js):
   recibe el XML de UN párrafo (`<w:p …>…</w:p>`, o `<w:p/>`) y devuelve
   XML. La usarán la fila 839 (poner un campo con un clic) y la 859
   (cambiar el nombre de un campo en las plantillas).

   Word reparte el texto de un párrafo en varias carreras (`<w:r>`) y
   cada una en `<w:t>`. Aquí un «trozo» es un `<w:t>`; el texto del
   párrafo es el de todos los trozos unidos, sin etiquetas ni entidades.

   API (todo en `window.DocxParrafo`):

   - `leer(xml)` -> { texto, trozos, mapa }
       texto : el párrafo como texto seguido (entidades ya decodificadas).
       trozos: [{ inicio, fin, texto, carrera }] en orden; `inicio`/`fin`
               son posiciones del `<w:t>` dentro del XML y `carrera` el
               número de la carrera `<w:r>` a la que pertenece (-1 si no
               está en ninguna).
       mapa  : mapa[i] = índice del trozo que lleva la letra i del texto.
   - `insertar(xml, posicion, texto)` -> xml
       Mete `texto` en la posición (0 = principio, texto.length = final;
       se recorta a ese rango). Toma el formato de la letra anterior (en
       la posición 0, el de la primera). Un párrafo vacío (también
       `<w:p/>`) recibe una carrera nueva, con el formato de la marca de
       párrafo (`<w:pPr><w:rPr>`) si lo tiene.
   - `sustituir(xml, viejo, nuevo, opciones)` -> { xml, veces }
       Cambia TODAS las apariciones de `viejo` por `nuevo`, aunque estén
       partidas en varias carreras. Opciones: `sinTildes`, `sinMayusculas`
       (por defecto, búsqueda exacta). Busca el texto tal cual (sin
       recortar espacios; no exige palabra entera). El trozo de la primera
       letra sustituida manda el formato de `nuevo`; los demás trozos del
       tramo se recortan o quedan vacíos (el `<w:t>` se conserva, vacío).
       Si `viejo` está vacío o no aparece, devuelve el mismo xml y 0.

   Todo texto que se escribe se escapa (`& < >`) y el `<w:t>` lleva
   `xml:space="preserve"`. Los saltos de línea de `texto` no se tratan.
   ============================================================ */
var DocxParrafo = (function () {

  var RE_TEXTO = /<w:t\b(?:[^>\/]|\/(?!>))*>[\s\S]*?<\/w:t>/g;
  var RE_CARRERA = /<w:r\b(?:[^>\/]|\/(?!>))*>[\s\S]*?<\/w:r>/g;

  function decodificar(t) {
    return String(t || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  }
  function escapar(t) {
    return String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function etiquetaT(texto) { return '<w:t xml:space="preserve">' + escapar(texto) + '</w:t>'; }

  /* Del mismo largo que el texto (letra a letra), para que las posiciones valgan en el original. */
  function normalizar(texto, sinTildes, sinMayusculas) {
    var s = String(texto), salida = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (sinTildes) { var b = c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (b.length === 1) c = b; }
      if (sinMayusculas) { var m = c.toLowerCase(); if (m.length === 1) c = m; }
      salida += c;
    }
    return salida;
  }

  function leer(xml) {
    xml = String(xml || '');
    var carreras = [], m;
    RE_CARRERA.lastIndex = 0;
    while ((m = RE_CARRERA.exec(xml))) carreras.push({ ini: m.index, fin: m.index + m[0].length });
    var trozos = [], mapa = [], texto = '';
    RE_TEXTO.lastIndex = 0;
    while ((m = RE_TEXTO.exec(xml))) {
      var dentro = decodificar(m[0].replace(/^<w:t\b[^>]*>/, '').replace(/<\/w:t>$/, ''));
      var pos = m.index, carrera = -1;
      for (var k = 0; k < carreras.length; k++) if (pos >= carreras[k].ini && pos < carreras[k].fin) { carrera = k; break; }
      trozos.push({ inicio: pos, fin: pos + m[0].length, texto: dentro, carrera: carrera });
      for (var j = 0; j < dentro.length; j++) mapa.push(trozos.length - 1);
      texto += dentro;
    }
    return { texto: texto, trozos: trozos, mapa: mapa };
  }

  /* Reescribe en el xml los trozos cuyo texto ha cambiado (de atrás adelante, para no mover posiciones). */
  function reescribir(xml, trozos, textos) {
    var salida = xml;
    for (var i = trozos.length - 1; i >= 0; i--) {
      if (textos[i] === trozos[i].texto) continue;
      salida = salida.slice(0, trozos[i].inicio) + etiquetaT(textos[i]) + salida.slice(trozos[i].fin);
    }
    return salida;
  }

  /* Párrafo sin ningún `<w:t>`: una carrera nueva (o el texto en la última carrera vacía que haya). */
  function insertarEnVacio(xml, texto) {
    var carreras = xml.match(RE_CARRERA);
    if (carreras) {
      var ultima = carreras[carreras.length - 1], pos = xml.lastIndexOf(ultima);
      var nueva = ultima.replace(/<\/w:r>$/, etiquetaT(texto) + '</w:r>');
      return xml.slice(0, pos) + nueva + xml.slice(pos + ultima.length);
    }
    var marca = /<w:pPr\b[\s\S]*?<w:rPr\b[^>]*>([\s\S]*?)<\/w:rPr>[\s\S]*?<\/w:pPr>/.exec(xml);
    var rpr = marca ? '<w:rPr>' + marca[1].replace(/<w:(ins|del|moveFrom|moveTo|rPrChange)\b[\s\S]*?(\/>|<\/w:\1>)/g, '') + '</w:rPr>' : '';
    var run = '<w:r>' + rpr + etiquetaT(texto) + '</w:r>';
    if (/^<w:p\b[^>]*\/>$/.test(xml)) return xml.replace(/\s*\/>$/, '>' + run + '</w:p>');
    var pPr = /<\/w:pPr>/.exec(xml);
    if (pPr) return xml.slice(0, pPr.index + pPr[0].length) + run + xml.slice(pPr.index + pPr[0].length);
    return xml.replace(/^(<w:p\b[^>]*>)/, '$1' + run);
  }

  function insertar(xml, posicion, texto) {
    xml = String(xml || '');
    if (texto === undefined || texto === null || texto === '') return xml;
    var p = leer(xml);
    if (!p.trozos.length) return insertarEnVacio(xml, String(texto));
    var pos = Math.max(0, Math.min(+posicion || 0, p.texto.length));
    var i = pos === 0 ? 0 : p.mapa[pos - 1];
    var textos = p.trozos.map(function (t) { return t.texto; });
    var desde = 0;
    for (var k = 0; k < i; k++) desde += textos[k].length;
    var corte = pos - desde;
    textos[i] = textos[i].slice(0, corte) + String(texto) + textos[i].slice(corte);
    return reescribir(xml, p.trozos, textos);
  }

  function sustituir(xml, viejo, nuevo, opciones) {
    xml = String(xml || '');
    var o = opciones || {};
    viejo = String(viejo === undefined || viejo === null ? '' : viejo);
    if (!viejo) return { xml: xml, veces: 0 };
    var p = leer(xml);
    var t = normalizar(p.texto, o.sinTildes, o.sinMayusculas), b = normalizar(viejo, o.sinTildes, o.sinMayusculas);
    var hallados = [], desde = 0, h;
    while ((h = t.indexOf(b, desde)) !== -1) { hallados.push(h); desde = h + b.length; }
    if (!hallados.length) return { xml: xml, veces: 0 };
    var textos = p.trozos.map(function (x) { return x.texto; }), inicios = [], acc = 0;
    textos.forEach(function (x) { inicios.push(acc); acc += x.length; });
    for (var n = hallados.length - 1; n >= 0; n--) {
      var ini = hallados[n], fin = ini + b.length;
      var i = p.mapa[ini], j = p.mapa[fin - 1];
      var antes = textos[i].slice(0, ini - inicios[i]), despues = textos[j].slice(fin - inicios[j]);
      if (i === j) { textos[i] = antes + String(nuevo) + despues; continue; }
      textos[i] = antes + String(nuevo);
      for (var q = i + 1; q < j; q++) textos[q] = '';
      textos[j] = despues;
    }
    return { xml: reescribir(xml, p.trozos, textos), veces: hallados.length };
  }

  return { leer: leer, insertar: insertar, sustituir: sustituir };
})();
window.DocxParrafo = DocxParrafo;
