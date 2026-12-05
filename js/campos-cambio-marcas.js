/* ============================================================
   campos-cambio-marcas.js — cambiar el nombre de un campo (y el texto de sus
   opciones) en todo lo que lo nombra (fila 859, docs/859-CAMBIAR-Y-UNIR-CAMPOS.md).

   PURO (sin DOM, sin disco). Un `plan` dice qué cambia:

     { de: 'Nombre viejo', a: 'Nombre nuevo',
       marca: '{firmante}'                  opcional: la marca completa que sustituye a `{campo:Viejo}`
                                            (cuando el campo que se queda es de la app y no se escribe `{campo:…}`),
       hermanos: true                       opcional: también `{campo:Viejo (DNI)}` y hermanos (una persona del asunto),
       opciones: [{ de, a }] }              opcional: opciones de la lista que cambian de texto

   Las marcas que se cambian (sin distinguir tildes ni mayúsculas, como `usosDe` de `CamposLista`):
     {campo:Nombre}  y  {{campo:Nombre}}     el nombre
     {si:Campo=Valor}                        el nombre del campo y, si cambia, el texto de la opción

   - `escanear(texto, plan)`          [{ ini, fin, viejo, nuevo }] de cada marca que cambia
   - `cambiarTexto(texto, plan)`      { texto, veces }
   - `cambiarParrafoXml(xml, plan)`   { xml, veces }: un `<w:p>` de Word, también con la marca partida en carreras
                                      (con `DocxParrafo.sustituir`, fila 873)
   - `cambiarDocumentoXml(xml, plan)` { xml, veces }: todos los párrafos de un `word/document.xml` o pie
   - `cambiarSoloSi(objeto, plan)`    cambia en su sitio los `soloSi` de una guía (cualquier forma); devuelve las veces
   - `hayCambio(texto, plan)`         ¿cambiaría algo?
   ============================================================ */
var CamposCambioMarcas = (function () {

  var RE_CAMPO = /\{(\{?)\s*campo\s*:\s*([^{}]*?)\s*\}(\}?)/gi;
  var RE_SI = /\{si:\s*([^=}]*?)\s*=\s*([^}]*?)\s*\}/gi;
  var RE_PARRAFO = /<w:p\b(?:[^>]*[^\/>])?>[\s\S]*?<\/w:p>/g;

  function norm(t) { return window.U && U.normalizar ? U.normalizar(String(t === undefined || t === null ? '' : t).trim()) : String(t || '').trim().toLowerCase(); }

  function cambiaElNombre(plan) { return !!plan && String(plan.de || '') !== String(plan.a === undefined ? plan.de : plan.a); }

  /* El nuevo texto de una opción, o el mismo si no cambia. */
  function opcionNueva(plan, valor) {
    var o = ((plan && plan.opciones) || []).filter(function (x) { return norm(x.de) === norm(valor); })[0];
    return o ? o.a : valor;
  }

  /* Las marcas de `texto` que cambian: [{ ini, fin, viejo, nuevo }], en orden. */
  function escanear(texto, plan) {
    var t = String(texto === undefined || texto === null ? '' : texto), salida = [], m;
    if (!plan || !plan.de) return salida;
    var renombra = cambiaElNombre(plan);
    var base = norm(plan.de);

    if (renombra && /campo/i.test(t)) {
      RE_CAMPO.lastIndex = 0;
      while ((m = RE_CAMPO.exec(t))) {
        var dentro = m[2], nuevo = null;
        if (norm(dentro) === base) nuevo = plan.marca ? plan.marca : '{' + m[1] + 'campo:' + plan.a + '}' + m[3];
        else if (plan.hermanos) {
          var h = /^(.*\S)\s*(\([^()]+\))\s*$/.exec(dentro);
          if (h && norm(h[1]) === base) nuevo = '{' + m[1] + 'campo:' + plan.a + ' ' + h[2] + '}' + m[3];
        }
        if (nuevo !== null) salida.push({ ini: m.index, fin: m.index + m[0].length, viejo: m[0], nuevo: nuevo });
      }
    }

    if (/\{si:/i.test(t)) {
      RE_SI.lastIndex = 0;
      while ((m = RE_SI.exec(t))) {
        if (norm(m[1]) !== base) continue;
        var campo = renombra ? plan.a : m[1];
        var valor = opcionNueva(plan, m[2]);
        var nueva = '{si:' + campo + '=' + valor + '}';
        if (renombra || valor !== m[2]) salida.push({ ini: m.index, fin: m.index + m[0].length, viejo: m[0], nuevo: nueva });
      }
    }
    return salida.sort(function (x, y) { return x.ini - y.ini; });
  }

  function hayCambio(texto, plan) { return escanear(texto, plan).length > 0; }

  function cambiarTexto(texto, plan) {
    var t = String(texto === undefined || texto === null ? '' : texto);
    var hallados = escanear(t, plan);
    for (var i = hallados.length - 1; i >= 0; i--) t = t.slice(0, hallados[i].ini) + hallados[i].nuevo + t.slice(hallados[i].fin);
    return { texto: t, veces: hallados.length };
  }

  /* Un párrafo de Word: cada marca distinta (tal como está escrita) se sustituye con la pieza de la fila 873, que la encuentra aunque esté partida. */
  function cambiarParrafoXml(xml, plan) {
    xml = String(xml || '');
    if (!window.DocxParrafo) return { xml: xml, veces: 0 };
    var texto = DocxParrafo.leer(xml).texto;
    var hallados = escanear(texto, plan), hechas = {};
    hallados.forEach(function (h) {
      if (hechas[h.viejo]) return;
      hechas[h.viejo] = true;
      xml = DocxParrafo.sustituir(xml, h.viejo, h.nuevo).xml;
    });
    return { xml: xml, veces: hallados.length };
  }

  function cambiarDocumentoXml(xml, plan) {
    var veces = 0;
    var salida = String(xml || '').replace(RE_PARRAFO, function (p) {
      var r = cambiarParrafoXml(p, plan);
      veces += r.veces;
      return r.xml;
    });
    return { xml: salida, veces: veces };
  }

  /* `soloSi: { campo, valores, ademas: [{ campo, valores }] }` donde sea que esté dentro de `objeto` (guías, hitos, tareas, respuestas). */
  function cambiarUnSoloSi(c, plan) {
    var veces = 0;
    if (!c || typeof c !== 'object') return 0;
    if (typeof c.campo === 'string' && norm(c.campo) === norm(plan.de)) {
      var hay = false;
      if (Array.isArray(c.valores)) {
        c.valores = c.valores.map(function (v) { var n = opcionNueva(plan, v); if (n !== v) hay = true; return n; });
      }
      if (cambiaElNombre(plan)) { c.campo = plan.a; hay = true; }
      if (hay) veces++;
    }
    (Array.isArray(c.ademas) ? c.ademas : []).forEach(function (x) { veces += cambiarUnSoloSi(x, plan); });
    return veces;
  }

  function cambiarSoloSi(objeto, plan) {
    var veces = 0;
    if (!plan || !plan.de) return 0;
    (function recorrer(x) {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach(recorrer); return; }
      Object.keys(x).forEach(function (k) {
        if (k === 'soloSi') veces += cambiarUnSoloSi(x[k], plan);
        else recorrer(x[k]);
      });
    })(objeto);
    return veces;
  }

  return { escanear: escanear, hayCambio: hayCambio, cambiarTexto: cambiarTexto, cambiarParrafoXml: cambiarParrafoXml,
    cambiarDocumentoXml: cambiarDocumentoXml, cambiarSoloSi: cambiarSoloSi, opcionNueva: opcionNueva, cambiaElNombre: cambiaElNombre };
})();
window.CamposCambioMarcas = CamposCambioMarcas;
