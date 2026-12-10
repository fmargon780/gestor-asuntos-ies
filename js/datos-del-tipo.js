/* ============================================================
   datos-del-tipo.js — «Datos del asunto» de un tipo: qué datos usan las plantillas del tipo y cómo se reparten en las dos tablas
   (fila 840, docs/840-DATOS-DEL-TIPO-Y-DEL-ASUNTO.md; pantalla docs/pantallas/822.html, pestaña «2 · En el tipo de asunto»).

   Todo lo de aquí es PURO (no lee ni escribe nada; lo que lee de disco está en js/datos-del-tipo-leer.js y lo que escribe, en
   js/datos-del-tipo-guardar.js). Dos tablas:

     «Los que usan sus plantillas»  `usos`: los campos de la lista única (CamposLista.reunir) cuya marca sale en una plantilla del tipo
                                    (Word, correo o Séneca), o que nombra un «Solo si» de su guía. No se editan: cambian solas.
     «Añadidos a mano»              los que el tipo quiere aunque ninguna plantilla los use (para consultar, sumar o exportar).

   «Pedir al crear el asunto» = el dato tiene entrada en `porTipo` sin `sinPedirAlCrear` (y sin hito). Las entradas llevan una marca de dónde
   salen: `dePlantilla` (se marcó la casilla de un dato de plantilla) o `aMano` (añadido a mano o ya estaba antes de esta fila). Los cinco
   «datos de siempre» (año académico, descripción corta, fecha límite, quién lo pide, por qué vía) no son campos de `porTipo`: se piden con
   `datosAlCrear` (lo que ya leen «Nuevo asunto» y la ficha) y, si el tipo los tiene sin pedirlos, con `datosAnadidos`.

     usos(lista, plantillas, soloSi)           [{ campo, usadoPor: [nombres] }], en el orden en que salen en las plantillas
     clasificar(o)                             { plantillas: [fila], aMano: [fila] } (cada fila, con su casilla y de dónde sale)
     migrar(lista, usadas)                     { lista, cambio }: marca las entradas de antes (una sola vez, sin cambiar lo que se pide)
     ponerPide / anadir / quitar               lo que se hace con el estado { lista, pide, anadidos } de un tipo (devuelven uno nuevo)
     filasDeAsunto(datos, vistos, abierto)     las filas de «Datos» de un asunto que salen solas de las plantillas del tipo
   ============================================================ */
var DatosDelTipo = (function () {

  /* Los cinco de siempre: clave de `datosAlCrear`, nombre, id en la lista única de campos y si se escribe en el asunto (el año académico sale solo). */
  var CINCO = [
    { k: 'curso', nombre: 'Año académico', lista: 'h:curso', manual: false },
    { k: 'descripcion', nombre: 'Descripción corta', lista: 'h:descripcion', manual: true },
    { k: 'limite', nombre: 'Fecha límite', lista: 'h:limite', manual: true },
    { k: 'lopide', nombre: 'Quién lo pide', lista: 'h:quienlopide', manual: true },
    { k: 'via', nombre: 'Por qué vía', lista: 'h:quienlopidevia', manual: true }
  ];

  function norm(t) { return U.normalizar(String(t === undefined || t === null ? '' : t)); }
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function escaparRe(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function cincoDeLista(id) { return CINCO.filter(function (x) { return x.lista === id; })[0] || null; }
  function cincoDeClave(k) { return CINCO.filter(function (x) { return x.k === k; })[0] || null; }

  /* ---------- qué datos usan las plantillas ---------- */

  /* `plantillas`: [{ nombre, texto }] (una por Word, por correo y por Séneca del tipo). `soloSi`: [{ campo, donde }] de la guía del tipo. */
  function usos(lista, plantillas, soloSi) {
    var salida = [];
    var textos = (plantillas || []).map(function (p) { return { nombre: p.nombre, n: norm(p.texto) }; });
    (lista || []).forEach(function (c) {
      if (!c || !c.nombre || String(c.id).indexOf('l:') === 0) return;
      var marca = norm(c.marca), nombre = norm(c.nombre);
      var reSi = nombre ? new RegExp('\\{si:\\s*' + escaparRe(nombre) + '\\s*=') : null;
      var por = [], primera = -1;
      textos.forEach(function (t, i) {
        if (((marca && t.n.indexOf(marca) !== -1) || (reSi && reSi.test(t.n))) && por.indexOf(t.nombre) === -1) { por.push(t.nombre); if (primera === -1) primera = i; }
      });
      var enGuia = (soloSi || []).some(function (x) { return nombre && norm(x.campo) === nombre; });
      if (enGuia) { por.push('La guía'); if (primera === -1) primera = textos.length; }
      if (por.length) salida.push({ campo: c, usadoPor: por, orden: primera });
    });
    /* Por el orden en que salen en las plantillas; a igual sitio, el de la lista única. */
    return salida.map(function (x, i) { x.i = i; return x; })
      .sort(function (a, b) { return a.orden - b.orden || a.i - b.i; })
      .map(function (x) { return { campo: x.campo, usadoPor: x.usadoPor }; });
  }

  /* ---------- las dos tablas ---------- */

  /* La entrada de `porTipo` de un campo de la lista única (null si no se puede guardar en un tipo: huecos, tablas de datos, etc.). */
  function entradaDe(c) {
    if (c.propioId) return { origen: 'propio', id: c.propioId };
    if (c.calculadoId) return { origen: 'calculado', id: c.calculadoId };
    if (String(c.id).indexOf('f:') === 0) return { origen: 'fichero', columna: c.columna };
    return null;
  }

  function claveDe(e) { return window.Campos ? Campos.claveDeCampo(e) : (e.origen + ':' + (e.id || e.columna)); }

  function deDonde(c) {
    if (c.origen === 'Manual') return 'Se escribe en el asunto';
    if (c.origen === 'Centro de datos' || c.origen === 'Tabla de datos') return 'Centro de datos' + (c.tabla ? ' · ' + c.tabla : '');
    return c.origen || 'El asunto';
  }

  function deDondeEntrada(e) {
    return e.origen === 'propio' ? 'Se escribe en el asunto' : (e.origen === 'fichero' ? 'Centro de datos' : 'Calculado');
  }

  /* `o`: { usados (lo de `usos`), lista (`porTipo` del tipo), pide ([claves de datosAlCrear]), anadidos ([claves]), config (campos.json), tituloDeHito(id) }.
     Cada fila: { clave, nombre, de, vieneSolo, usadoPor, entrada, cinco, escritoAMano, pide, hito, tituloHito, casilla }. */
  function clasificar(o) {
    var lista = o.lista || [], pide = o.pide || [], anadidos = o.anadidos || [], config = o.config || {};
    var porClave = {};
    lista.forEach(function (e) { var k = claveDe(e); if (!porClave[k]) porClave[k] = e; });
    var titulo = o.tituloDeHito || function () { return ''; };
    var vistas = {}, usadasCinco = {};
    var plantillas = (o.usados || []).map(function (u) {
      var c = u.campo, cinco = cincoDeLista(c.id), entrada = cinco ? null : entradaDe(c);
      var e = entrada ? porClave[claveDe(entrada)] : null;
      var vieneSolo = cinco ? !cinco.manual : c.origen !== 'Manual';
      var hito = (e && e.hito) || '';
      var guardable = !!(cinco || entrada || c.escritoAMano);
      if (entrada) vistas[claveDe(entrada)] = true;
      if (cinco) usadasCinco[cinco.k] = true;
      return {
        clave: cinco ? 'cinco:' + cinco.k : (entrada ? claveDe(entrada) : 'a:' + norm(c.nombre)),
        nombre: c.nombre, de: cinco ? (cinco.manual ? 'Se escribe en el asunto' : 'El asunto') : deDonde(c), vieneSolo: vieneSolo, usadoPor: u.usadoPor,
        entrada: entrada, cinco: cinco ? cinco.k : '', escritoAMano: !!c.escritoAMano,
        pide: cinco ? pide.indexOf(cinco.k) !== -1 : !!(e && !e.sinPedirAlCrear && !e.hito),
        hito: hito, tituloHito: hito ? titulo(hito) : '',
        casilla: !hito && guardable && (!vieneSolo || !!e || !!cinco)
      };
    });
    var aMano = [];
    CINCO.forEach(function (x) {
      if (usadasCinco[x.k] || (pide.indexOf(x.k) === -1 && anadidos.indexOf(x.k) === -1)) return;
      aMano.push({ clave: 'cinco:' + x.k, nombre: x.nombre, de: x.manual ? 'Se escribe en el asunto' : 'El asunto', vieneSolo: false, usadoPor: [], entrada: null,
        cinco: x.k, escritoAMano: false, pide: pide.indexOf(x.k) !== -1, hito: '', tituloHito: '', casilla: true });
    });
    lista.forEach(function (e) {
      var k = claveDe(e);
      if (vistas[k]) return;
      vistas[k] = true;
      aMano.push({ clave: k, nombre: window.Campos ? Campos.nombreDeCampo(e, config) : k, de: deDondeEntrada(e), vieneSolo: false, usadoPor: [], entrada: { origen: e.origen, id: e.id, columna: e.columna },
        cinco: '', escritoAMano: false, pide: !e.sinPedirAlCrear && !e.hito, hito: e.hito || '', tituloHito: e.hito ? titulo(e.hito) : '', casilla: !e.hito });
    });
    return { plantillas: plantillas, aMano: aMano };
  }

  /* ---------- la migración de lo que ya había (solo marca; lo que se pide al crear no cambia) ---------- */

  /* `usadas`: [claves de porTipo que usan las plantillas]. Una entrada sin marca y sin hito pasa a `dePlantilla` si una plantilla la usa y a `aMano` si no. */
  function migrar(lista, usadas) {
    var cambio = false;
    var salida = (lista || []).map(function (e) {
      if (e.aMano || e.dePlantilla || e.hito) return e;
      var n = Object.assign({}, e);
      if ((usadas || []).indexOf(claveDe(e)) !== -1) n.dePlantilla = true; else n.aMano = true;
      cambio = true;
      return n;
    });
    return { lista: ordenar(salida, usadas), cambio: cambio };
  }

  /* Primero los de las plantillas (en su orden), después los demás, cada uno en su orden de antes. El orden es el de «Nuevo asunto». */
  function ordenar(lista, usadas) {
    var us = usadas || [];
    var con = [], sin = [];
    (lista || []).forEach(function (e) { (!e.hito && us.indexOf(claveDe(e)) !== -1 ? con : sin).push(e); });
    con.sort(function (a, b) { return us.indexOf(claveDe(a)) - us.indexOf(claveDe(b)); });
    return con.concat(sin);
  }

  /* ---------- lo que se hace con un tipo: estado { lista, pide, anadidos } ---------- */

  function estadoNuevo(est) { return { lista: copia(est.lista || []), pide: (est.pide || []).slice(), anadidos: (est.anadidos || []).slice() }; }
  function sin(arr, k) { return arr.filter(function (x) { return x !== k; }); }
  function mas(arr, k) { return arr.indexOf(k) === -1 ? arr.concat([k]) : arr; }

  /* La casilla «Pedir al crear el asunto» de una fila de las tablas. `entrada`: la de la fila si hay que crearla (un {campo:…} escrito a mano). */
  function ponerPide(est, fila, valor, usadas, entrada) {
    var n = estadoNuevo(est);
    if (fila.cinco) {
      n.pide = valor ? mas(n.pide, fila.cinco) : sin(n.pide, fila.cinco);
      n.anadidos = valor ? sin(n.anadidos, fila.cinco) : mas(n.anadidos, fila.cinco);
      return n;
    }
    var en = fila.entrada || entrada;
    if (!en) return n;
    var clave = claveDe(en), i = -1;
    n.lista.forEach(function (e, k) { if (claveDe(e) === clave) i = k; });
    var marca = fila.usadoPor && fila.usadoPor.length ? 'dePlantilla' : 'aMano';
    if (valor) {
      if (i === -1) { var nueva = { origen: en.origen, obligatorio: false, enNombre: false }; if (en.origen === 'fichero') nueva.columna = en.columna; else nueva.id = en.id; nueva[marca] = true; n.lista.push(nueva); }
      else { delete n.lista[i].sinPedirAlCrear; }
    } else if (i !== -1) {
      var e = n.lista[i];
      if (e.dePlantilla && !e.aMano && !e.hito) n.lista.splice(i, 1); else e.sinPedirAlCrear = true;
    }
    n.lista = ordenar(n.lista, (usadas || []).indexOf(clave) === -1 && fila.usadoPor && fila.usadoPor.length ? (usadas || []).concat([clave]) : usadas);
    return n;
  }

  /* «+ Añadir dato»: un dato más en «Añadidos a mano», sin pedirlo al crear. { estado, yaEstaba }. */
  function anadir(est, entrada, cinco, usadas) {
    var n = estadoNuevo(est);
    if (cinco) {
      if (n.pide.indexOf(cinco) !== -1 || n.anadidos.indexOf(cinco) !== -1) return { estado: n, yaEstaba: true };
      n.anadidos.push(cinco);
      return { estado: n, yaEstaba: false };
    }
    var clave = claveDe(entrada);
    if (n.lista.some(function (e) { return claveDe(e) === clave; })) return { estado: n, yaEstaba: true };
    var nueva = { origen: entrada.origen, obligatorio: false, enNombre: false, sinPedirAlCrear: true, aMano: true };
    if (entrada.origen === 'fichero') nueva.columna = entrada.columna; else nueva.id = entrada.id;
    n.lista.push(nueva);
    n.lista = ordenar(n.lista, usadas);
    return { estado: n, yaEstaba: false };
  }

  /* La ✕ de «Añadidos a mano»: sale del tipo (los asuntos que ya lo tienen conservan su valor). */
  function quitar(est, fila) {
    var n = estadoNuevo(est);
    if (fila.cinco) { n.pide = sin(n.pide, fila.cinco); n.anadidos = sin(n.anadidos, fila.cinco); return n; }
    n.lista = n.lista.filter(function (e) { return claveDe(e) !== fila.clave; });
    return n;
  }

  /* ---------- en un asunto ---------- */

  /* Las filas de «Datos» de un asunto que salen solas de las plantillas del tipo. `datos`: [{ nombre, valor, falta, info }] (js/datos-de-plantilla.js);
     `vistos`: nombres que el bloque ya tiene (el tipo y los «solo aquí»); `abierto`: el asunto se puede cambiar. Cada fila: la de un dato que viene solo,
     la de un valor ya escrito o la de uno vacío que se escribe ahí mismo (`falta`, con su clase y sus opciones). Uno vacío con el asunto cerrado no sale. */
  function filasDeAsunto(datos, vistos, abierto) {
    var ya = {};
    (vistos || []).forEach(function (n) { ya[norm(n)] = true; });
    var salida = [];
    (datos || []).forEach(function (d) {
      var k = norm(d.nombre);
      if (!k || ya[k]) return;
      ya[k] = true;
      var info = d.info || {};
      if (d.falta) {
        if (abierto) salida.push({ titulo: d.nombre, falta: true, nombre: d.nombre, clase: info.clase || 'texto', valores: info.valores || null, delPlantilla: true });
        return;
      }
      if (!String(d.valor === undefined || d.valor === null ? '' : d.valor).trim()) return;
      salida.push({ titulo: d.nombre, valor: String(d.valor), vieneSolo: !info.guardado, delPlantilla: true });
    });
    return salida;
  }

  return { CINCO: CINCO, cincoDeClave: cincoDeClave, cincoDeLista: cincoDeLista, usos: usos, entradaDe: entradaDe, claveDe: claveDe, clasificar: clasificar, migrar: migrar,
    ordenar: ordenar, ponerPide: ponerPide, anadir: anadir, quitar: quitar, filasDeAsunto: filasDeAsunto };
})();
window.DatosDelTipo = DatosDelTipo;
