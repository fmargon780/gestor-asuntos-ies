/* ============================================================
   cambios-anteriores.js — fila 999 (docs/999-CAMBIOS-ANTERIORES-Y-DOCUMENTO.md): Herramientas › «Buscar cambios
   de nombre anteriores». Mira los nombres de las carpetas de los asuntos abiertos y de las personas del ARCHIVO
   (alumnado y personal), encuentra las que llevan el número de una persona de hoy pero con otro nombre, y por
   cada una ofrece «Apuntar el cambio y juntar las carpetas»: añade una línea `origen: 'huella'` a su historia
   (js/cambios-de-datos.js) y renombra las carpetas con `TerceroRenombrar`, el mismo camino de «Cambiar los datos».
   Nada se cambia sin pulsar. En «solo consulta» se ve la lista y no sale ningún botón.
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
  function huella(texto, clase, lista) {
    var p = Datos.porNumeroDelTexto(lista, texto)[0];
    if (!p) return null;
    var antes = sinNumero(texto);
    if (mismoNombre(antes, p.nombre)) return null;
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
    var listas = {};
    for (var i = 0; i < CLASES.length; i++) {
      try { listas[CLASES[i]] = (await Datos.cargar(App.E.datos, CLASES[i])).lista || []; } catch (e) { listas[CLASES[i]] = []; }
    }
    var filas = {};
    (await textosDeCarpetas()).forEach(function (t) {
      CLASES.forEach(function (clase) {
        if (t.categoria && t.categoria !== clase) return;
        var h = huella(t.texto, clase, listas[clase]);
        if (!h) return;
        var clave = CambiosDeDatos.claveDe(h.persona, clase);
        if ((conocidos[clave] || []).indexOf(norm(h.nombreAntes)) !== -1) return;
        var k = clave + '|' + norm(h.nombreAntes);
        var f = filas[k] || (filas[k] = { clave: clave, categoria: clase, persona: h.persona, nombreAntes: h.nombreAntes, nombreDespues: h.persona.nombre,
          textoActual: App.textoTercero(Object.assign({ categoria: clase }, h.persona)), textos: [], donde: [] });
        if (f.textos.indexOf(t.texto) === -1) f.textos.push(t.texto);
        f.donde.push(t.donde === 'archivo' ? 'ARCHIVO › ' + clase + ' › ' + t.texto : 'asunto abierto con ' + t.texto);
      });
    });
    return Object.keys(filas).map(function (k) { return filas[k]; });
  }

  /* Apunta la línea y renombra las carpetas. Devuelve cuántas carpetas cambiaron de nombre. */
  async function juntar(f) {
    if (sinPermiso()) return 0;
    var cambios = CambiosDeDatos._diferencias(f.categoria, { nombre: f.nombreAntes, sexo: '' }, { nombre: f.nombreDespues, sexo: '' });
    if (cambios.length) {
      await CambiosDeDatos.apuntarLinea({ clave: f.clave, categoria: f.categoria, cambios: cambios, nombreAntes: f.nombreAntes,
        nombreDespues: f.nombreDespues, como: 'encontrado en sus carpetas' }, 'huella');
    }
    var cambiadas = 0;
    for (var i = 0; i < f.textos.length; i++) {
      var info = { categoria: f.categoria, textoAntes: f.textos[i], textoDespues: f.textoActual };
      var res = await TerceroRenombrar.aplicar(info, await TerceroRenombrar.preparar(info));
      cambiadas += res.renombrados;
    }
    try { Datos.olvidar(); if (App.verAbiertos) await App.verAbiertos(); } catch (e) { /* se pondrá al día al recargar */ }
    return cambiadas;
  }

  /* ---------- el bloque de Herramientas ---------- */

  function $(id) { return document.getElementById(id); }

  async function mirar() {
    var salida = $('cambios-anteriores-salida');
    if (!salida || salida.dataset.mirando) return;
    salida.dataset.mirando = '1';
    salida.innerHTML = '<p class="suave">Mirando las carpetas…</p>';
    try {
      var filas = await buscar();
      var consulta = sinPermiso();
      if (!filas.length) {
        salida.innerHTML = '<p>No he encontrado ninguna carpeta con un nombre distinto del de hoy.</p>';
      } else {
        salida.innerHTML = '<p class="explica">Estas carpetas llevan el número de una persona, pero con otro nombre. Nada cambia hasta que pulses el botón de cada una.</p>' +
          '<ul class="lista-cambios-anteriores" style="padding-left:0;list-style:none">' + filas.map(function (f, i) {
            return '<li data-fila="' + i + '" style="margin:8px 0"><b>' + esc(f.nombreAntes) + ' → ' + esc(f.nombreDespues) + '</b>' +
              '<ul style="margin:2px 0 4px;padding-left:20px">' + f.donde.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
              (consulta ? '' : '<button type="button" class="boton" data-juntar="' + i + '">Apuntar el cambio y juntar las carpetas</button>') + '</li>';
          }).join('') + '</ul>';
        salida.querySelectorAll('[data-juntar]').forEach(function (b) {
          b.onclick = async function () {
            var f = filas[+b.dataset.juntar];
            try {
              await U.mientrasGuarda(b, function () { return juntar(f); });
              U.aviso('Cambio apuntado. Las carpetas de ' + f.nombreDespues + ' tienen ya el nombre de hoy.', 'bueno');
            } catch (e) { U.fallo('No he podido juntar las carpetas', e); }
            delete salida.dataset.mirando;
            mirar();
          };
        });
      }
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

  return { crear: crear, buscar: buscar, juntar: juntar, mirar: mirar, _huella: huella };
})();
window.CambiosAnteriores = CambiosAnteriores;
