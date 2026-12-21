/* ============================================================
   cambios-anteriores.js — fila 999 (docs/999-CAMBIOS-ANTERIORES-Y-DOCUMENTO.md): Herramientas › «Buscar cambios
   de nombre anteriores». Mira los nombres de las carpetas de los asuntos abiertos y de las personas del ARCHIVO
   (alumnado y personal), encuentra las que llevan el número de una persona de hoy pero con otro nombre, y por
   cada una ofrece tres botones (fila 1024, docs/1024-ERRATA-O-CAMBIO-DE-NOMBRE.md): «Está mal escrito» (renombra las
   carpetas con `TerceroRenombrar`, el mismo camino de «Cambiar los datos», sin apuntar nada en la historia), «Es un cambio
   de nombre» (además añade una línea `origen: 'huella'` a su historia, js/cambios-de-datos.js) y «Dejarla como está» (la
   aparta en `noEsCambio` de `_GESTOR/cambios-de-datos.json` y no vuelve a salir). Nada se cambia sin pulsar. En «solo
   consulta» se ve la lista y no sale ningún botón.
   ============================================================ */
var CambiosAnteriores = (function () {
  var CLASES = ['ALUMNADO', 'PERSONAL'];

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function sinPermiso() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function norm(t) { return U.normalizar(t).replace(/\s+/g, ' ').trim(); }
  function sinNumero(texto) { return String(texto || '').trim().replace(/\s+\S+$/, ''); }
  function apellidosDe(nombre) { var i = String(nombre || '').indexOf(','); return i === -1 ? '' : nombre.slice(0, i); }

  /* Sin la coma ni los espacios de más: «Aguilar Ponce,Lucía» y «Aguilar Ponce, Lucía» son lo mismo. */
  function mismoNombre(a, b) {
    var x = norm(a).replace(/,\s*/g, ' '), y = norm(b).replace(/,\s*/g, ' ');
    return x === y || y.indexOf(x) === 0 || x.indexOf(y) === 0;
  }

  function sinComa(t) { return norm(t).replace(/,\s*/g, ' '); }
  function terminaEn(texto, final) {
    var x = sinComa(texto), y = sinComa(final);
    return !!y && (x === y || x.slice(-(y.length + 1)) === ' ' + y);
  }

  /* Los textos de tercero que hay en las carpetas: { texto, categoria|'' , donde: 'asunto'|'archivo' }. */
  async function textosDeCarpetas() {
    var salida = [];
    (App.E.listaAbiertos || []).forEach(function (a) {
      var leido = Nombres.leer(a.nombre, App.E.tipos);
      var t = leido && leido.resto ? Nombres.terceroDeResto(leido.resto) : '';
      if (t) salida.push({ texto: t, categoria: (leido && leido.categoria) || '', donde: 'asunto' });
    });
    for (var i = 0; i < CLASES.length; i++) {
      var dir = null;
      try { dir = App.E.archivo ? await App.E.archivo.getDirectoryHandle(CLASES[i]) : null; } catch (e) { dir = null; }
      if (!dir) continue;
      (await Carpetas.subcarpetas(dir)).forEach(function (c) { salida.push({ texto: c.nombre, categoria: CLASES[i], donde: 'archivo' }); });
    }
    return salida;
  }

  /* Pura en lo que importa: dado el texto de una carpeta y la lista de una clase, la persona de hoy y el nombre
     antiguo si la carpeta lleva su número con otro nombre; si no, null. */
  function huella(texto, clase, lista, donde) {
    var p = Datos.porNumeroDelTexto(lista, texto)[0];
    if (!p) return null;
    var antes = sinNumero(texto);
    if (mismoNombre(antes, p.nombre)) return null;
    /* Fila 1024: un asunto abierto del formato antiguo lleva el grupo o un texto libre DELANTE del tercero («ESO E Pérez García, Juan 1234567»):
       si, quitado eso, es el nombre y el número de hoy, el nombre está bien y no sale. En las carpetas del ARCHIVO sí sale. */
    var entero = App.textoTercero(Object.assign({ categoria: clase }, p));
    if (donde === 'asunto' && terminaEn(texto, entero)) return null;
    /* Fila 1039: la app escribe en las carpetas el nombre acortado cuando el de pila pasa de 40 caracteres (docs/NOMBRES-DE-PILA-LARGOS.md): esa carpeta
       está bien, no es un cambio de nombre. Se compara por igualdad con el acortado de hoy, no por comienzo: al acortado al que le falta una inicial sí se le avisa. */
    var corto = window.Nombres ? Nombres.acortarNombrePila(entero) : entero;
    if (corto !== entero && (sinComa(texto) === sinComa(corto) || (donde === 'asunto' && terminaEn(texto, corto)))) return null;
    /* Personal: el número son solo cuatro caracteres, así que además se pide que compartan algún apellido. */
    if (clase === 'PERSONAL') {
      var a = norm(apellidosDe(antes)).split(' '), b = norm(apellidosDe(p.nombre)).split(' ');
      if (!a.some(function (w) { return w && b.indexOf(w) !== -1; })) return null;
    }
    return { persona: p, nombreAntes: antes };
  }

  /* [{ clave, categoria, persona, nombreAntes, nombreDespues, textoActual, textos: [textos de carpeta], donde: [..] }] */
  async function buscar() {
    var d = await CambiosDeDatos.leer();
    var conocidos = {};
    d.lineas.forEach(function (l) { (conocidos[l.clave] = conocidos[l.clave] || []).push(norm(l.nombreAntes)); });
    d.pendientes.forEach(function (p) { (conocidos[p.clave] = conocidos[p.clave] || []).push(norm(sinNumero(p.textoAntes))); });
    var apartadas = {};
    (d.noEsCambio || []).forEach(function (x) { apartadas[x.clave + '|' + x.texto] = true; });
    var listas = {};
    for (var i = 0; i < CLASES.length; i++) {
      try { listas[CLASES[i]] = (await Datos.cargar(App.E.datos, CLASES[i])).lista || []; } catch (e) { listas[CLASES[i]] = []; }
    }
    var filas = {};
    (await textosDeCarpetas()).forEach(function (t) {
      CLASES.forEach(function (clase) {
        if (t.categoria && t.categoria !== clase) return;
        var h = huella(t.texto, clase, listas[clase], t.donde);
        if (!h) return;
        var clave = CambiosDeDatos.claveDe(h.persona, clase);
        if (apartadas[clave + '|' + t.texto]) return;
        if ((conocidos[clave] || []).indexOf(norm(h.nombreAntes)) !== -1) return;
        var k = clave + '|' + norm(h.nombreAntes);
        var f = filas[k] || (filas[k] = { clave: clave, categoria: clase, persona: h.persona, nombreAntes: h.nombreAntes, nombreDespues: h.persona.nombre,
          textoActual: App.textoTercero(Object.assign({ categoria: clase }, h.persona)), textos: [], items: [], donde: [] });
        if (f.textos.indexOf(t.texto) === -1) { f.textos.push(t.texto); f.items.push({ texto: t.texto, donde: t.donde === 'archivo' ? 'ARCHIVO › ' + clase : 'asunto abierto' }); }
        f.donde.push(t.donde === 'archivo' ? 'ARCHIVO › ' + clase + ' › ' + t.texto : 'asunto abierto con ' + t.texto);
      });
    });
    return Object.keys(filas).map(function (k) { return filas[k]; });
  }

  /* «Está mal escrito»: solo renombra las carpetas con el nombre de hoy (y junta las que ya tenían ese). No apunta nada en
     la historia. Devuelve cuántas carpetas cambiaron de nombre. */
  async function ponerNombreDeHoy(f) {
    if (sinPermiso()) return 0;
    var cambiadas = 0;
    for (var i = 0; i < f.textos.length; i++) {
      var info = { categoria: f.categoria, textoAntes: f.textos[i], textoDespues: f.textoActual };
      var res = await TerceroRenombrar.aplicar(info, await TerceroRenombrar.preparar(info));
      cambiadas += res.renombrados;
    }
    try { Datos.olvidar(); if (App.verAbiertos) await App.verAbiertos(); } catch (e) { /* se pondrá al día al recargar */ }
    return cambiadas;
  }

  /* «Es un cambio de nombre»: apunta la línea y renombra las carpetas. */
  async function juntar(f) {
    if (sinPermiso()) return 0;
    var cambios = CambiosDeDatos._diferencias(f.categoria, { nombre: f.nombreAntes, sexo: '' }, { nombre: f.nombreDespues, sexo: '' });
    if (cambios.length) {
      await CambiosDeDatos.apuntarLinea({ clave: f.clave, categoria: f.categoria, cambios: cambios, nombreAntes: f.nombreAntes,
        nombreDespues: f.nombreDespues, como: 'encontrado en sus carpetas' }, 'huella');
    }
    return ponerNombreDeHoy(f);
  }

  /* «Dejarla como está»: no toca la carpeta; la apunta en `noEsCambio` para que no vuelva a salir (desde ningún ordenador). */
  async function apartar(f) {
    if (sinPermiso()) return;
    var quien = (window.Gestor && Gestor.usuario && Gestor.usuario()) || (App.E && App.E.usuario) || '', cuando = U.ahora();
    await CambiosDeDatos.cambiar(async function (d) {
      d.noEsCambio = Array.isArray(d.noEsCambio) ? d.noEsCambio : [];
      f.items.forEach(function (it) {
        var ya = d.noEsCambio.some(function (x) { return x.clave === f.clave && x.texto === it.texto; });
        if (!ya) d.noEsCambio.push({ clave: f.clave, texto: it.texto, donde: it.donde, quien: quien, cuando: cuando });
      });
    });
  }

  /* «Volver a enseñarla»: quita esa entrada de `noEsCambio`. */
  async function volverAEnsenar(clave, texto) {
    if (sinPermiso()) return;
    await CambiosDeDatos.cambiar(async function (d) {
      d.noEsCambio = (d.noEsCambio || []).filter(function (x) { return !(x.clave === clave && x.texto === texto); });
    });
  }

  /* ---------- el bloque de Herramientas ---------- */

  function $(id) { return document.getElementById(id); }

  /* Las apartadas, con el nombre de hoy de la persona si sigue en su lista. */
  async function listaDeApartadas() {
    var d = await CambiosDeDatos.leer(), hoy = {};
    for (var i = 0; i < CLASES.length; i++) {
      try { ((await Datos.cargar(App.E.datos, CLASES[i])).lista || []).forEach(function (p) { hoy[CambiosDeDatos.claveDe(p, CLASES[i])] = p.nombre; }); } catch (e) { /* sin esa lista */ }
    }
    return (d.noEsCambio || []).map(function (x) { return { clave: x.clave, texto: x.texto, donde: x.donde || '', persona: hoy[x.clave] || '' }; });
  }

  function htmlApartadas(apartadas, consulta) {
    if (!apartadas.length) return '';
    return '<details class="apartadas-cambios-anteriores" style="margin-top:12px"><summary>Ver las que dejé como están (' + apartadas.length + ')</summary>' +
      '<ul style="padding-left:0;list-style:none">' + apartadas.map(function (a, i) {
        return '<li data-apartada="' + i + '" style="margin:6px 0"><b>' + esc(a.persona || a.texto) + '</b><br><span class="suave">' + esc((a.donde ? a.donde + ' › ' : '') + a.texto) + '</span>' +
          (consulta ? '' : '<br><button type="button" class="boton" data-volver="' + i + '">Volver a enseñarla</button>') + '</li>';
      }).join('') + '</ul></details>';
  }

  async function mirar() {
    var salida = $('cambios-anteriores-salida');
    if (!salida || salida.dataset.mirando) return;
    salida.dataset.mirando = '1';
    salida.innerHTML = '<p class="suave">Mirando las carpetas…</p>';
    try {
      var filas = await buscar(), apartadas = await listaDeApartadas();
      var consulta = sinPermiso();
      var abiertas = !!salida.dataset.abiertas;
      var pieApartadas = htmlApartadas(apartadas, consulta);
      if (!filas.length) {
        salida.innerHTML = '<p>No he encontrado ninguna carpeta con un nombre distinto del de hoy.</p>' + pieApartadas;
      } else {
        salida.innerHTML = '<p class="explica">Estas carpetas llevan el número de una persona, pero con otro nombre. Di de cada una qué es; nada cambia hasta que pulses.</p>' +
          '<ul class="lista-cambios-anteriores" style="padding-left:0;list-style:none">' + filas.map(function (f, i) {
            return '<li data-fila="' + i + '" style="margin:8px 0"><b>' + esc(f.nombreAntes) + ' → ' + esc(f.nombreDespues) + '</b>' +
              '<ul style="margin:2px 0 4px;padding-left:20px">' + f.donde.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
              (consulta ? '' : '<button type="button" class="boton" data-mal="' + i + '">Está mal escrito: poner el nombre de hoy</button> ' +
                '<button type="button" class="boton" data-juntar="' + i + '">Es un cambio de nombre: apuntarlo y poner el nombre de hoy</button> ' +
                '<button type="button" class="boton" data-dejar="' + i + '">Dejarla como está</button>') + '</li>';
          }).join('') + '</ul>' + pieApartadas;
        var accion = function (atributo, hacer, aviso) {
          salida.querySelectorAll('[' + atributo + ']').forEach(function (b) {
            b.onclick = async function () {
              var f = filas[+b.getAttribute(atributo)];
              try {
                await U.mientrasGuarda(b, function () { return hacer(f); });
                U.aviso(aviso(f), 'bueno');
              } catch (e) { U.fallo('No he podido hacerlo con esas carpetas', e); }
              delete salida.dataset.mirando;
              mirar();
            };
          });
        };
        accion('data-mal', ponerNombreDeHoy, function (f) { return 'Las carpetas de ' + f.nombreDespues + ' tienen ya el nombre de hoy.'; });
        accion('data-juntar', juntar, function (f) { return 'Cambio apuntado. Las carpetas de ' + f.nombreDespues + ' tienen ya el nombre de hoy.'; });
        accion('data-dejar', apartar, function () { return 'No volverá a salir en esta lista.'; });
      }
      var det = salida.querySelector('.apartadas-cambios-anteriores');
      if (det && abiertas) det.open = true;
      if (det) det.addEventListener('toggle', function () { if (det.open) salida.dataset.abiertas = '1'; else delete salida.dataset.abiertas; });
      salida.querySelectorAll('[data-volver]').forEach(function (b) {
        b.onclick = async function () {
          var a = apartadas[+b.dataset.volver];
          try { await U.mientrasGuarda(b, function () { return volverAEnsenar(a.clave, a.texto); }); }
          catch (e) { U.fallo('No he podido volver a enseñarla', e); }
          delete salida.dataset.mirando;
          mirar();
        };
      });
    } catch (e) {
      salida.innerHTML = '';
      U.fallo('No he podido mirar las carpetas', e);
    }
    delete salida.dataset.mirando;
  }

  function crear() {
    if ($('bloque-cambios-anteriores')) return;
    var pantalla = $('ajustes-tab-mantenimiento');
    if (!pantalla || !(window.Gestor && Gestor.carpetaGestor && Gestor.carpetaGestor())) return;
    var d = document.createElement('details');
    d.className = 'bloque-ajustes';
    d.id = 'bloque-cambios-anteriores';
    d.innerHTML = '<summary><span class="bloque-titulo">Buscar cambios de nombre anteriores</span>' +
      '<span class="bloque-pie">Encuentra carpetas con el nombre antiguo de una persona y apunta el cambio en su ficha</span></summary>' +
      '<div class="bloque-cuerpo"><div id="cambios-anteriores-salida"></div></div>';
    pantalla.appendChild(d);
    d.addEventListener('toggle', function () { if (d.open) mirar(); });
  }

  return { crear: crear, buscar: buscar, juntar: juntar, ponerNombreDeHoy: ponerNombreDeHoy, apartar: apartar, volverAEnsenar: volverAEnsenar, mirar: mirar, _huella: huella };
})();
window.CambiosAnteriores = CambiosAnteriores;
