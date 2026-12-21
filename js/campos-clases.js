/* ============================================================
   campos-clases.js — las clases de un campo propio: Texto libre, Lista
   cerrada, Importe en euros, Número y Fecha (1-oct-2026, fila 244,
   docs/CAMPOS-IMPORTE-NUMERO-FECHA.md).

   Todo lo que lee o enseña el valor de un campo propio pasa por aquí
   (`leer`, `mostrar`): nadie formatea por su cuenta. FUNCIONES PURAS.

   - Importe en euros: solo cifras, coma o punto como separador decimal,
     signo menos permitido. Se guarda con dos decimales (`1234.50`) y se ve
     siempre `1.234,50 €`.
   - Número: igual, con decimales y negativos, sin ceros de sobra. Se guarda
     `1234.5` y se ve `1.234,5`.
   - Fecha: se guarda `AAAA-MM-DD` y se ve `01/10/2026`.
   - Cuenta bancaria (IBAN) (21-dic-2026, fila 1032): largo y dígitos de control comprobados; se guarda
     sin espacios y en mayúsculas (`ES0000000000000000000000`) y se ve en grupos de cuatro.
   - Vacío vale en todas.

   Un valor que no encaja con su clase (por ejemplo «unos 30 euros» en un
   campo que antes era texto) NO se borra: se queda tal cual y se enseña en
   ámbar para corregirlo.
   ============================================================ */
var CamposClases = (function () {

  var CLASES = [
    { id: 'texto', nombre: 'Texto libre' },
    { id: 'lista', nombre: 'Lista cerrada' },
    { id: 'importe', nombre: 'Importe en euros' },
    { id: 'numero', nombre: 'Número' },
    { id: 'fecha', nombre: 'Fecha' },
    { id: 'iban', nombre: 'Cuenta bancaria (IBAN)' },   /* fila 1032 */
    { id: 'personaAsunto', nombre: 'Una persona del asunto' }   /* fila 747, js/persona-del-asunto.js */
  ];

  function esValida(clase) { return CLASES.some(function (c) { return c.id === clase; }); }
  function esNueva(clase) { return clase === 'importe' || clase === 'numero' || clase === 'fecha' || clase === 'iban'; }
  function nombreDe(clase) {
    var c = CLASES.filter(function (x) { return x.id === clase; })[0];
    return c ? c.nombre : 'Texto libre';
  }

  /* «12», «12,50», «12,50 €», «1.234,56», «1.200», «125.50», «-80» → número; si no, null. */
  function numeroDe(texto) {
    var t = String(texto === null || texto === undefined ? '' : texto)
      .replace(/€|euros?/gi, '').replace(/[\s ]/g, '').replace(/−/g, '-');
    if (!t) return null;
    var n;
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) n = t.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d+(,\d+)?$/.test(t)) n = t.replace(',', '.');
    else if (/^-?\d+\.\d+$/.test(t)) n = t;
    else return null;
    var v = parseFloat(n);
    return isFinite(v) ? v : null;
  }

  /* ---------- Cuenta bancaria (IBAN), fila 1032 (la usan también las filas 1033 y 1034) ---------- */

  /* Sin espacios ni signos, en mayúsculas. */
  function ibanLimpio(texto) {
    return String(texto === null || texto === undefined ? '' : texto).toUpperCase().replace(/[^0-9A-Z]/g, '');
  }
  /* El resto de dividir entre 97 las letras pasadas a cifras (A=10 … Z=35), sin números enormes. */
  function resto97(s) {
    var r = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      var d = c >= 65 ? String(c - 55) : s.charAt(i);
      for (var j = 0; j < d.length; j++) r = (r * 10 + (+d.charAt(j))) % 97;
    }
    return r;
  }
  /* '' si la cuenta está bien; si no, el motivo exacto, ya escrito para la persona. Vacío vale: ''. */
  function motivoIban(texto) {
    var s = ibanLimpio(texto);
    if (!s) return '';
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return 'No es un IBAN completo';
    if (s.indexOf('ES') === 0 && s.length !== 24) return 'Un IBAN español tiene 24 caracteres; este tiene ' + s.length;
    if (resto97(s.slice(4) + s.slice(0, 4)) !== 1) return 'Cuenta mal copiada: no cuadran sus dígitos de control';
    return '';
  }
  /* En grupos de cuatro: «ES00 0000 0000 0000 0000 0000». */
  function ibanEnGrupos(texto) { return ibanLimpio(texto).replace(/(.{4})(?=.)/g, '$1 '); }

  function dos(n) { return (n < 10 ? '0' : '') + n; }

  /* «2026-10-01», «1/10/2026», «01-10-26» → 'AAAA-MM-DD' de una fecha que existe; si no, ''. */
  function fechaDe(texto) {
    var t = String(texto === null || texto === undefined ? '' : texto).trim();
    var a, m, d;
    var iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    var es = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})$/);
    if (iso) { a = +iso[1]; m = +iso[2]; d = +iso[3]; }
    else if (es) { d = +es[1]; m = +es[2]; a = es[3].length === 2 ? 2000 + (+es[3]) : +es[3]; }
    else return '';
    var f = new Date(a, m - 1, d);
    if (f.getFullYear() !== a || f.getMonth() !== m - 1 || f.getDate() !== d) return '';
    return a + '-' + dos(m) + '-' + dos(d);
  }

  /* Una cifra al estilo español: punto de miles, coma decimal. `decimales`: número fijo; null = sin ceros de sobra. */
  function formatoEs(n, decimales) {
    var negativo = n < 0;
    var s = Math.abs(n).toFixed(decimales === null ? 10 : decimales);
    if (decimales === null) s = s.replace(/\.?0+$/, '');
    var partes = s.split('.');
    var entero = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (negativo && +s !== 0 ? '-' : '') + entero + (partes[1] ? ',' + partes[1] : '');
  }

  /* { ok, valor } — `valor` ya en la forma que se guarda. Vacío es válido. */
  function leer(clase, texto) {
    var t = String(texto === null || texto === undefined ? '' : texto).trim();
    if (!esNueva(clase) || !t) return { ok: true, valor: t };
    if (clase === 'fecha') {
      var iso = fechaDe(t);
      return iso ? { ok: true, valor: iso } : { ok: false, valor: t };
    }
    if (clase === 'iban') return motivoIban(t) ? { ok: false, valor: t } : { ok: true, valor: ibanLimpio(t) };
    var n = numeroDe(t);
    if (n === null) return { ok: false, valor: t };
    return { ok: true, valor: clase === 'importe' ? n.toFixed(2) : String(+n.toFixed(10)) };
  }

  /* Lo que se ve: `1.234,50 €`, `1.234,5`, `01/10/2026`. Lo que no encaja, tal cual. */
  function mostrar(clase, valor) {
    var t = String(valor === null || valor === undefined ? '' : valor).trim();
    var r = leer(clase, t);
    if (!esNueva(clase) || !t || !r.ok) return t;
    if (clase === 'fecha') { var p = r.valor.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
    if (clase === 'iban') return ibanEnGrupos(r.valor);
    return clase === 'importe' ? formatoEs(parseFloat(r.valor), 2) + ' €' : formatoEs(parseFloat(r.valor), null);
  }

  /* ¿Un valor escrito que no encaja con su clase? (el ámbar) */
  function noEncaja(clase, valor) {
    var t = String(valor === null || valor === undefined ? '' : valor).trim();
    return esNueva(clase) && !!t && !leer(clase, t).ok;
  }

  /* El aviso en ámbar y su ayuda al pasar el ratón. */
  function avisoDeAmbar(clase, texto) {
    if (clase === 'iban') return motivoIban(texto) || 'Escribe una cuenta bancaria completa, por ejemplo ES00 0000 0000 0000 0000 0000';
    if (clase === 'fecha') return 'Escribe una fecha, por ejemplo 01/10/2026';
    return 'Escribe solo la cifra, por ejemplo 125,50';
  }
  function ayudaDeAmbar(clase) {
    if (clase === 'importe') return 'No es un importe: corrígelo';
    if (clase === 'numero') return 'No es un número: corrígelo';
    if (clase === 'iban') return 'No es una cuenta bancaria válida: corrígela';
    return 'No es una fecha: corrígela';
  }

  /* Al cambiar un campo a otra clase: el valor ya convertido si se entiende, tal cual si no.
     `valores`: la lista de la clase «lista» nueva, si lo es. { valor, entendido } */
  function convertir(claseNueva, valorViejo, valores) {
    var t = String(valorViejo === null || valorViejo === undefined ? '' : valorViejo).trim();
    if (!t) return { valor: t, entendido: true };
    if (claseNueva === 'lista') {
      var enLista = (valores || []).filter(function (v) { return v === t; })[0];
      return enLista !== undefined ? { valor: t, entendido: true } : { valor: valorViejo, entendido: false };
    }
    var r = leer(claseNueva, t);
    return r.ok ? { valor: r.valor, entendido: true } : { valor: valorViejo, entendido: false };
  }

  /* ---------- el control de un campo en pantalla (Nuevo asunto, Cambiar el asunto, el paso del valor de la fila 245) ---------- */

  /* El HTML del control: lista → desplegable; fecha → calendario; importe y número →
     caja con teclado numérico; texto → caja. `valor`: lo guardado. */
  function htmlControl(id, clase, valores, valor) {
    var t = String(valor === null || valor === undefined ? '' : valor);
    if (clase === 'lista' || clase === 'personaAsunto') {
      return '<select id="' + id + '" class="campo"><option value="">Sin elegir</option>' +
        (valores || []).map(function (v) {
          return '<option value="' + U.escapar(v) + '"' + (v === t ? ' selected' : '') + '>' + U.escapar(v) + '</option>';
        }).join('') + '</select>';
    }
    if (clase === 'fecha') {
      var iso = fechaDe(t);
      return '<input id="' + id + '" type="date" class="campo" value="' + (iso || '') + '">';
    }
    var visto = esNueva(clase) ? mostrar(clase, t) : t;
    return '<input id="' + id + '" class="campo" autocomplete="off"' + (clase === 'importe' || clase === 'numero' ? ' inputmode="decimal"' : '') + (clase === 'iban' ? ' spellcheck="false" autocapitalize="characters"' : '') +
      ' value="' + U.escapar(visto) + '">';
  }

  /* Lo escrito en el control: { ok, valor (como se guarda), texto (como se ve, para el nombre) }. */
  function leerControl(el, clase) {
    var bruto = el ? String(el.value || '') : '';
    if (clase === 'fecha') {
      var iso = fechaDe(bruto);
      return { ok: true, valor: iso, texto: iso ? mostrar('fecha', iso) : '' };
    }
    var r = leer(clase, bruto);
    return { ok: r.ok, valor: r.ok ? r.valor : '', texto: r.ok ? mostrar(clase, r.valor) : bruto.trim() };
  }

  /* Importe y número: al salir de la caja se reescribe ya formateada; si no se entiende, la
     caja se pone en ámbar con su aviso. `alCambiar` (opcional) se llama tras cada cambio. */
  function engancharControl(el, clase, alCambiar) {
    if (!el || (clase !== 'importe' && clase !== 'numero' && clase !== 'iban')) return;
    function aviso() {
      var a = el.nextElementSibling;
      return (a && a.classList.contains('campo-aviso-ambar')) ? a : null;
    }
    function repintar(alSalir, sinAvisar) {
      var r = leer(clase, el.value);
      if (r.ok) {
        el.classList.remove('campo-ambar'); el.title = '';
        var a = aviso(); if (a) a.remove();
        if (alSalir && r.valor) el.value = mostrar(clase, r.valor);
      } else {
        el.classList.add('campo-ambar'); el.title = ayudaDeAmbar(clase);
        var av = aviso();
        if (av) av.textContent = avisoDeAmbar(clase, el.value);   /* el motivo cambia con lo escrito */
        else {
          var s = document.createElement('div');
          s.className = 'campo-aviso-ambar';
          s.textContent = avisoDeAmbar(clase, el.value);
          el.parentNode.insertBefore(s, el.nextSibling);
        }
      }
      if (alCambiar && !sinAvisar) alCambiar();
    }
    /* Un valor ya guardado que no encaja sale en ámbar desde el principio. */
    if (noEncaja(clase, el.value)) repintar(false, true);
    el.addEventListener('blur', function () { repintar(true); });
    el.addEventListener('input', function () { if (el.classList.contains('campo-ambar')) repintar(false); });
  }

  return {
    htmlControl: htmlControl, leerControl: leerControl, engancharControl: engancharControl,
    CLASES: CLASES, esValida: esValida, esNueva: esNueva, nombreDe: nombreDe,
    numeroDe: numeroDe, fechaDe: fechaDe, formatoEs: formatoEs,
    leer: leer, mostrar: mostrar, noEncaja: noEncaja,
    avisoDeAmbar: avisoDeAmbar, ayudaDeAmbar: ayudaDeAmbar,
    motivoIban: motivoIban, ibanLimpio: ibanLimpio, ibanEnGrupos: ibanEnGrupos, convertir: convertir
  };
})();
window.CamposClases = CamposClases;
