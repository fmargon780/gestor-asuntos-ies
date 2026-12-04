/* ============================================================
   campos-de-este-tipo.js — el grupo «De este tipo» de la ventana de elegir un
   campo (fila 838, docs/838-VENTANA-DE-ELEGIR-CAMPO.md).

   No es un grupo guardado: son los campos de la lista que ya usan las
   plantillas del tipo (las de correo y Séneca, con su asunto y sus textos, y
   las de Word, con el texto de su documento). Sustituye a las pastillas «Los
   más usados en este tipo».

   `textosDelTipo(tipo, categoria)` da los textos; `campos(lista, textos)`
   (PURA) los campos de `lista` cuya marca sale en alguno, de más a menos usados.
   ============================================================ */
var CamposDeEsteTipo = (function () {

  function norm(t) { return window.U && U.normalizar ? U.normalizar(String(t || '')) : String(t || '').toLowerCase(); }

  /* Los textos de las plantillas del tipo (solo las que dicen su tipo, no las generales). */
  async function textosDelTipo(tipo, categoria) {
    var textos = [];
    if (!tipo || !window.Plantillas || !window.App || !App.E || !App.E.gestor) return textos;
    try {
      var datos = await Plantillas.cargar(App.E.gestor);
      Plantillas.deTipo(datos, categoria, tipo).filter(function (p) { return !!p.tipo; }).forEach(function (p) {
        textos.push((p.asunto || '') + '\n' + (p.texto || '') + '\n' + (p.textoSeneca || ''));
      });
      var docs = Plantillas.documentosDeTipo(datos, categoria, tipo);
      for (var i = 0; i < docs.length; i++) {
        textos.push(docs[i].texto || '');
        if (docs[i].fichero && window.DatosDePlantilla) {
          try { textos.push(await DatosDePlantilla.textoDeWord(docs[i])); } catch (e) { /* un Word que no se lee no cuenta */ }
        }
      }
    } catch (e) { /* sin plantillas, sin campos de este tipo */ }
    return textos;
  }

  /* Las marcas de un texto, sin llaves, sin espacios ni mayúsculas: {nombre}, {{NOMBRE NATURAL}} y {campo:Importe} valen igual que al rellenar. */
  function clave(t) { return norm(String(t || '').replace(/^\{+|\}+$/g, '')).replace(/\s+/g, ''); }
  function clavesDe(texto) {
    var salida = {}, re = /\{+([^{}]+)\}+/g, m;
    while ((m = re.exec(String(texto || '')))) salida[clave(m[1])] = true;
    return salida;
  }

  function campos(lista, textos) {
    var claves = (textos || []).map(clavesDe);
    return (lista || []).map(function (c) {
      var k = clave(c.marca);
      return { c: c, n: claves.filter(function (x) { return x[k]; }).length };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.n - a.n; }).map(function (x) { return x.c; });
  }

  return { textosDelTipo: textosDelTipo, campos: campos };
})();
window.CamposDeEsteTipo = CamposDeEsteTipo;
