/* ============================================================
   absentismo-meses.js — los meses del oficio de alumnado absentista
   (fila 864, 5-dic-2026, docs/notas-diseno/absentista-oficio-y-listado.md, apartado 2).

   El asunto del tipo «ALUMNADO ABSENTISTA» lleva dos datos, «Primer mes» y «Último mes» (texto, «octubre de 2026»), que la
   app propone al crear el asunto desde un asunto que se repite (`Recurrentes.alCrearFicha`) y que se pueden cambiar. De ellos
   sale el hueco `{meses}` del oficio (`poner(valores)`, que llama `Plantillas.valoresDeAsunto`):
     un mes ................ «al mes de SEPTIEMBRE de 2026»
     dos meses del mismo año  «a los meses de OCTUBRE y NOVIEMBRE de 2026»
     tres o más, mismo año .. «a los meses de OCTUBRE a DICIEMBRE de 2026»
     cruzando de año ........ «a los meses de NOVIEMBRE de 2026 a ENERO de 2027» (con dos: «… DICIEMBRE de 2026 y ENERO de 2027»)
   Lo que propone: desde el mes siguiente al último que cubrió el asunto anterior del tipo (leído con `Base.leer`, abiertos y
   archivados) hasta el mes anterior al de hoy; sin anterior, solo el mes anterior.
   Las funciones de arriba son puras; las dos de abajo (`ultimoCubierto`, `alCrear`) leen y escriben.
   ============================================================ */
var AbsentismoMeses = (function () {

  var TIPO = 'ALUMNADO ABSENTISTA';
  var PRIMERO = 'Primer mes';
  var ULTIMO = 'Último mes';
  var NOMBRES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  function limpio(t) { return String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); }
  function esTipo(nombre) { return limpio(nombre) === limpio(TIPO); }

  /* ---------- un mes: { a, m } (m de 1 a 12) ---------- */

  /* «octubre de 2026», «oct 2026», «10/2026», «2026-10», «2026-10-01» y «01/10/2026» -> { a, m }; si no se entiende, null. */
  function mesDe(texto) {
    var t = limpio(texto).replace(/\s+/g, ' ');
    var r;
    if ((r = /^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/.exec(t))) return valido(+r[1], +r[2]);
    if ((r = /^(\d{1,2})[\/\-.](\d{4})$/.exec(t))) return valido(+r[2], +r[1]);
    if ((r = /^\d{1,2}[\/\-.](\d{1,2})[\/\-.](\d{4})$/.exec(t))) return valido(+r[2], +r[1]);
    if ((r = /^([a-z]+)\.?(?: de)?\s+(\d{4})$/.exec(t))) {
      for (var i = 0; i < 12; i++) {
        if (r[1] === NOMBRES[i] || (r[1].length >= 3 && NOMBRES[i].indexOf(r[1]) === 0) || (i === 8 && r[1] === 'set')) return valido(+r[2], i + 1);
      }
    }
    return null;
  }
  function valido(a, m) { return (m >= 1 && m <= 12 && a >= 2000 && a <= 2100) ? { a: a, m: m } : null; }

  function indice(mes) { return mes.a * 12 + mes.m - 1; }
  function deIndice(i) { return { a: Math.floor(i / 12), m: (i % 12) + 1 }; }
  function sumar(mes, n) { return deIndice(indice(mes) + n); }
  function textoDe(mes) { return mes ? NOMBRES[mes.m - 1] + ' de ' + mes.a : ''; }
  function enMayusculas(mes) { return NOMBRES[mes.m - 1].toUpperCase(); }

  /* ---------- la frase del oficio ---------- */

  /* `primero` y `ultimo` son textos de los datos del asunto. Sin ninguno que se entienda, ''. Con uno solo, ese mes. */
  function frase(primero, ultimo) {
    var p = mesDe(primero), u = mesDe(ultimo);
    if (!p && !u) return '';
    if (!p) p = u;
    if (!u) u = p;
    var n = indice(u) - indice(p) + 1;
    if (n < 1) return '';
    if (n === 1) return 'al mes de ' + enMayusculas(p) + ' de ' + p.a;
    if (p.a === u.a) return 'a los meses de ' + enMayusculas(p) + (n === 2 ? ' y ' : ' a ') + enMayusculas(u) + ' de ' + u.a;
    return 'a los meses de ' + enMayusculas(p) + ' de ' + p.a + (n === 2 ? ' y ' : ' a ') + enMayusculas(u) + ' de ' + u.a;
  }

  function dato(campos, nombre) {
    var k = Object.keys(campos || {}).filter(function (x) { return limpio(x) === limpio(nombre); })[0];
    return k ? String(campos[k] || '').trim() : '';
  }

  /* `Plantillas.valoresDeAsunto` lo llama con lo que lleva ya: el hueco {meses}. Sin dato, vacío (sale en «Faltan datos»). */
  function poner(valores) { valores.meses = frase(dato(valores.campos, PRIMERO), dato(valores.campos, ULTIMO)); }

  /* Fila 837: de qué datos del asunto sale cada hueco (para «Volver a generar» al cambiar un dato). */
  var datosDe = { meses: [PRIMERO, ULTIMO] };

  /* ---------- lo que se propone ---------- */

  /* `hoyIso`: 'AAAA-MM-DD'. `ultimoCubierto`: { a, m } o null. Devuelve { primero, ultimo } (los dos { a, m }). */
  function proponer(hoyIso, ultimoCubierto) {
    var hoy = mesDe(hoyIso);
    var ultimo = sumar(hoy, -1);
    var primero = ultimoCubierto ? sumar(ultimoCubierto, 1) : ultimo;
    if (indice(primero) > indice(ultimo)) primero = ultimo;   /* ya estaba todo cubierto: solo el mes anterior (se puede cambiar) */
    return { primero: primero, ultimo: ultimo };
  }

  /* El último mes que cubre algún asunto de este tipo, de lo que da `Base.leer` (cada asunto con su lista `campos`
     { nombre, valor }). Un asunto con «Primer mes» y sin «Último mes» cuenta con el primero. null si ninguno. */
  function ultimoCubierto(asuntos) {
    var mejor = null;
    (asuntos || []).forEach(function (a) {
      if (!a || !esTipo(a.tipo)) return;
      var campos = {};
      (a.campos || []).forEach(function (c) { campos[c.nombre] = c.valor; });
      var m = mesDe(dato(campos, ULTIMO)) || mesDe(dato(campos, PRIMERO));
      if (m && (!mejor || indice(m) > indice(mejor))) mejor = m;
    });
    return mejor;
  }

  /* Los dos datos como los guarda la ficha: { <clave del campo>: { valor, enNombre } }, o {} si el centro aún no los tiene. */
  function clavesDeLosDatos() {
    var propios = (window.App && App.E && App.E.campos && App.E.campos.propios) || [];
    var salida = {};
    [PRIMERO, ULTIMO].forEach(function (nombre) {
      var p = propios.filter(function (x) { return limpio(x.nombre) === limpio(nombre); })[0];
      if (p) salida[nombre] = Campos.claveDeCampo({ origen: 'propio', id: p.id });
    });
    return salida;
  }

  /* Fila 1046: los meses que cubre este asunto ([{ a, m }], en orden), según sus datos «Primer mes» y «Último mes». */
  function delAsunto(asunto) {
    var claves = clavesDeLosDatos(), campos = (asunto && asunto.ficha && asunto.ficha.campos) || {};
    function de(nombre) { var v = campos[claves[nombre]]; return mesDe(v && typeof v === 'object' ? v.valor : v); }
    var p = de(PRIMERO), u = de(ULTIMO);
    if (!p && !u) return [];
    if (!p) p = u;
    if (!u) u = p;
    var salida = [];
    for (var i = indice(p); i <= indice(u) && salida.length < 24; i++) salida.push(deIndice(i));
    return salida;
  }

  /* Se engancha en `Recurrentes.alCrearFicha`: al nacer un asunto de este tipo desde un asunto que se repite, le pone los meses. */
  async function alCrear(r, ficha, hoyIso) {
    if (!r || !ficha || !esTipo(r.tipo)) return;
    var claves = clavesDeLosDatos();
    if (!claves[PRIMERO] || !claves[ULTIMO]) return;   /* el tipo aún no tiene los datos: se crea sin meses */
    var anterior = null;
    try { anterior = window.Base ? ultimoCubierto((await Base.leer({ conAbiertos: true })).asuntos) : null; }
    catch (e) { U.accesorio('No he podido mirar qué meses cubrió el asunto anterior; propongo solo el mes pasado', e); }
    var p = proponer(hoyIso, anterior);
    ficha.campos = ficha.campos || {};
    ficha.campos[claves[PRIMERO]] = { valor: textoDe(p.primero), enNombre: false };
    ficha.campos[claves[ULTIMO]] = { valor: textoDe(p.ultimo), enNombre: false };
  }

  if (window.Recurrentes && Recurrentes.alCrearFicha) Recurrentes.alCrearFicha.push(alCrear);

  return {
    TIPO: TIPO, PRIMERO: PRIMERO, ULTIMO: ULTIMO, datosDe: datosDe,
    mesDe: mesDe, textoDe: textoDe, frase: frase, proponer: proponer, ultimoCubierto: ultimoCubierto, delAsunto: delAsunto, poner: poner, alCrear: alCrear, esTipo: esTipo
  };
})();
window.AbsentismoMeses = AbsentismoMeses;
