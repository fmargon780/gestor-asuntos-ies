/* ============================================================
   campos-cambiar-resumen.js — lo que se dice antes de guardar un «Cambiar» o de «Unir con otro campo…» (fila 859,
   docs/859-CAMBIAR-Y-UNIR-CAMPOS.md). PURO: devuelve HTML (todo escapado) y no toca la pantalla.

   - `usos(usos)`            «Se cambiará en N plantillas» con la lista de cada una, y «También cambia en:» con lo demás
   - `noEncajan(lista, clase)`  los valores de los asuntos que no encajan en la clase nueva, y qué pasa con ellos
   - `unir(datos)`           el resumen de unir: plantillas, asuntos que pasan, asuntos con los dos rellenos, tipos, clase
   - `etiquetaDeAsunto(clave)`  el asunto como se ve en una lista (sin la fecha del principio)
   ============================================================ */
var CamposCambiarResumen = (function () {

  var MUESTRA = 8;
  function esc(t) { return U.escapar(String(t === undefined || t === null ? '' : t)); }

  function etiquetaDeAsunto(clave) { return String(clave || '').replace(/^\d{6}\s+/, ''); }

  function lista(lineas) {
    var corta = lineas.slice(0, MUESTRA);
    return '<ul class="campos-usos">' + corta.map(function (l) { return '<li>' + l + '</li>'; }).join('') +
      (lineas.length > MUESTRA ? '<li class="suave">y ' + (lineas.length - MUESTRA) + ' más</li>' : '') + '</ul>';
  }

  function usos(u) {
    var h = '';
    if (u.total) h += '<p><strong id="cc-se-cambiara">' + esc(CamposCambiarPlan.textoSeCambiara(u.total)) + '</strong></p>' +
      lista(u.plantillas.map(function (p) { return esc(p.donde); }));
    else h += '<p class="suave" id="cc-se-cambiara">No lo usa ninguna plantilla.</p>';
    if (u.otros && u.otros.length) h += '<p class="pequeno"><strong>También cambia en:</strong></p>' + lista(u.otros.map(esc));
    return h;
  }

  function noEncajan(valores, claseNombre) {
    if (!valores.length) return '';
    return '<p><strong id="cc-no-encajan">Estos valores no encajan en «' + esc(claseNombre) + '»:</strong></p>' +
      lista(valores.map(function (v) { return esc(v.motivo) + ', en el asunto ' + esc(etiquetaDeAsunto(v.asunto)); })) +
      '<p class="suave pequeno">Se puede seguir: esos valores no se tocan y salen en amarillo en su asunto, en «Campos de este asunto», para corregirlos.</p>';
  }

  /* datos: { queda, desaparece (nombres), resumen: { conValor, pasan, losDos }, usos, tipos: [..], claseDistinta: { clase, noEncajan }, faltan: [opciones], appQueda } */
  function unir(d) {
    var h = '<p>«' + esc(d.desaparece) + '» desaparece y todo pasa a «' + esc(d.queda) + '».</p>';
    h += usos(d.usos);
    if (d.tipos.length) h += '<p id="cu-tipos">Los tipos de asunto que pedían «' + esc(d.desaparece) + '» pasan a pedir «' + esc(d.queda) + '»: ' + esc(d.tipos.join(', ')) + '.</p>';
    if (d.appQueda) {
      h += '<p id="cu-asuntos">«' + esc(d.queda) + '» sale solo: los valores de «' + esc(d.desaparece) + '» no pasan a ningún sitio (' + d.resumen.conValor +
        (d.resumen.conValor === 1 ? ' asunto' : ' asuntos') + ') y quedan apuntados en el registro del asunto.</p>';
    } else {
      var n = d.resumen.pasan;
      h += '<p id="cu-asuntos">El valor de «' + esc(d.desaparece) + '» pasa a «' + esc(d.queda) + '» en ' + n + (n === 1 ? ' asunto' : ' asuntos') + '.</p>';
      var l = d.resumen.losDos;
      h += '<p id="cu-los-dos">' + (l ? 'En ' + l + (l === 1 ? ' asunto' : ' asuntos') + ' estaban rellenos los dos: se queda el valor de «' + esc(d.queda) +
        '» y el de «' + esc(d.desaparece) + '» queda apuntado en el registro del asunto.' : 'En ningún asunto estaban rellenos los dos.') + '</p>';
    }
    if (d.faltan && d.faltan.length) h += '<p>Se añaden a «' + esc(d.queda) + '» las opciones que le faltan: ' + esc(d.faltan.join(', ')) + '.</p>';
    if (d.claseDistinta) {
      h += '<p>Son de clase distinta: vale la de «' + esc(d.queda) + '» (' + esc(d.claseDistinta.clase) + ').</p>' + noEncajan(d.claseDistinta.noEncajan, d.claseDistinta.clase);
    }
    return h;
  }

  return { usos: usos, noEncajan: noEncajan, unir: unir, etiquetaDeAsunto: etiquetaDeAsunto };
})();
window.CamposCambiarResumen = CamposCambiarResumen;
