/* ============================================================
   perfil-ajustes.js — la sección «Quién usa la aplicación» de Ajustes →
   El centro (7-oct-2026, fila 287, docs/PERFIL-DIRECTIVO.md, apartado 2).

   Una fila por nombre de `usuarios.json`: nombre, desplegable «Perfil»
   (Administración, Dirección, Secretaría, Jefatura de Estudios) y «Correo»
   (opcional). Se guarda al cambiar, sin botón «Guardar». «+ Añadir persona»
   escribe un nombre nuevo en `usuarios.json`. Solo la ve Administración (un
   directivo no tiene Ajustes). Como js/hitos-ajustes.js: se cuelga solo.

   Fila 814 (docs/814-NOMBRE-FIJO-DE-CADA-USUARIO.md): cada nombre lleva un «⋮»
   con «Es la misma persona que…» (une el nombre a otro de la lista; el repetido
   deja de salir aquí y al entrar) y, si ya tiene nombres unidos, «Separar <nombre>».
   Debajo del nombre, en gris, «También: …».
   ============================================================ */
var PerfilAjustes = (function () {

  function $(id) { return document.getElementById(id); }

  function bloque() {
    var ya = $('bloque-perfiles');
    if (ya) return ya;
    var pantalla = $('ajustes-tab-centro');
    if (!pantalla) return null;
    var d = document.createElement('details');
    d.className = 'bloque-ajustes';
    d.id = 'bloque-perfiles';
    d.innerHTML =
      '<summary>' +
        '<span class="bloque-titulo">Quién usa la aplicación</span>' +
        '<span class="bloque-pie" id="perfiles-pie"></span>' +
      '</summary>' +
      '<div class="bloque-cuerpo">' +
        '<p class="explica">Cada nombre de la lista de entrada es de Administración (lo de siempre) o de uno de los ' +
        'órganos del centro. Quien entra con un nombre de Dirección, Secretaría o Jefatura de Estudios ve solo ' +
        'Inicio y Asuntos cerrados, con los asuntos de su órgano, y no cambia nada.</p>' +
        '<div id="tabla-perfiles" class="lista"></div>' +
        '<div class="alta-tipo">' +
          '<input id="nueva-persona-perfil" class="campo" placeholder="NOMBRE" style="max-width:260px">' +
          '<button type="button" id="btn-anadir-persona-perfil" class="boton">+ Añadir persona</button>' +
        '</div>' +
      '</div>';
    pantalla.appendChild(d);
    $('btn-anadir-persona-perfil').onclick = anadir;
    return d;
  }

  async function pintar() {
    if (!bloque() || !window.Perfil || !window.Usuarios) return;
    var g = window.Gestor && Gestor.carpetaGestor();
    if (!g) return;
    await Perfil.cargar();
    await Usuarios.cargar(g);
    var nombres = Usuarios.nombresParaEntrar();
    var caja = $('tabla-perfiles');
    if (!caja) return;
    $('perfiles-pie').textContent = Perfil.resumen(nombres);
    caja.innerHTML = '';
    if (!nombres.length) { caja.innerHTML = '<div class="vacio">Todavía no ha entrado nadie.</div>'; return; }
    nombres.forEach(function (n) {
      var f = document.createElement('div');
      f.className = 'fila-tipo perfil-fila';
      f.dataset.nombre = n;
      var tambien = Usuarios.repetidosDe(n);
      f.innerHTML = '<span class="nombre-tipo perfil-nombre" style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">' +
          '<span>' + U.escapar(n) +
            (tambien.length ? '<span class="suave perfil-tambien" style="display:block;font-size:12px;font-weight:400">También: ' + U.escapar(tambien.join(', ')) + '</span>' : '') + '</span>' +
          '<button type="button" class="boton perfil-mas" title="Más opciones de ' + U.escapar(n) + '" aria-label="Más opciones de ' + U.escapar(n) + '">⋮</button>' +
        '</span>' +
        '<select class="campo perfil-elegir" data-ayuda-clave="perfil">' + Perfil.PERFILES.map(function (p) {
          return '<option value="' + p.valor + '"' + (Perfil.perfilDe(n) === p.valor ? ' selected' : '') + '>' + U.escapar(p.texto) + '</option>';
        }).join('') + '</select>' +
        '<input class="campo perfil-correo" placeholder="Correo (opcional)" value="' + U.escapar(Perfil.correoDe(n)) + '">';
      var sel = f.querySelector('.perfil-elegir'), cor = f.querySelector('.perfil-correo');
      sel.onchange = function () { cambiar(n, { perfil: sel.value }); };
      cor.onchange = function () { cambiar(n, { correo: cor.value }); };
      caja.appendChild(f);
      if (window.FichaMenus) {
        var opciones = [{ texto: 'Es la misma persona que…', alPulsar: function () { unir(n, nombres); } }];
        tambien.forEach(function (r) { opciones.push({ texto: 'Separar ' + r, alPulsar: function () { separar(r); } }); });
        FichaMenus.montar(f.querySelector('.perfil-mas'), opciones);
      }
    });
  }

  /* «Es la misma persona que…»: pregunta cuál es el bueno, entre los demás nombres de la lista. */
  async function unir(repetido, nombres) {
    var g = window.Gestor && Gestor.carpetaGestor();
    var otros = nombres.filter(function (x) { return x !== repetido; });
    if (!g) return;
    if (!otros.length) { U.aviso('No hay otro nombre en la lista con el que unir «' + repetido + '».', 'ambar'); return; }
    var ok = await U.preguntar('Es la misma persona que…',
      '<p>«' + U.escapar(repetido) + '» es la misma persona que… (escribe para buscar y elige el nombre bueno). ' +
      '«' + U.escapar(repetido) + '» dejará de salir al entrar y en esta lista; lo que hizo con ese nombre seguirá siendo suyo.</p>' +
      '<input id="unir-persona-bueno" class="campo" list="unir-persona-lista" placeholder="Nombre bueno" autocomplete="off">' +
      '<datalist id="unir-persona-lista">' + otros.map(function (x) { return '<option value="' + U.escapar(x) + '">'; }).join('') + '</datalist>',
      'Unir');
    if (!ok) return;
    var escrito = U.normalizar(($('unir-persona-bueno').value || '').trim());
    var bueno = otros.filter(function (x) { return U.normalizar(x) === escrito; })[0];
    if (!bueno) { U.aviso('Ese nombre no está en la lista. Elige uno de los que salen al escribir.', 'ambar'); return; }
    try {
      var hecho = await Usuarios.unir(g, repetido, bueno);
      if (hecho) U.aviso('«' + repetido + '» queda unido a «' + hecho + '».', 'bueno');
      else U.aviso('No se ha podido unir: «' + repetido + '» y «' + bueno + '» ya no están en la lista como antes. Mira la lista y vuelve a probar.', 'ambar');
    } catch (e) { U.fallo('No he podido unirlos', e); }
    pintar();
  }

  async function separar(repetido) {
    var g = window.Gestor && Gestor.carpetaGestor();
    if (!g) return;
    try { await Usuarios.separar(g, repetido); U.aviso('«' + repetido + '» vuelve a salir en la lista.', 'bueno'); }
    catch (e) { U.fallo('No he podido separarlo', e); }
    pintar();
  }

  async function cambiar(nombre, cambios) {
    try { await Perfil.guardar(nombre, cambios); }
    catch (e) { U.fallo('No he podido guardarlo', e); }
    pintar();
  }

  async function anadir() {
    var campo = $('nueva-persona-perfil');
    var nombre = (campo && campo.value || '').trim();
    var g = window.Gestor && Gestor.carpetaGestor();
    if (!nombre || !g) return;
    try { await Usuarios.anadirSiHaceFalta(g, nombre); campo.value = ''; }
    catch (e) { U.fallo('No he podido añadirla', e); return; }
    pintar();
  }

  function enganchar() {
    if (!window.Gestor) return;
    Gestor.alRefrescar.push(function () {
      if (window.App && App.pantallaALaVista && !App.pantallaALaVista('ajustes')) return;
      if (Gestor.carpetaGestor() && !(window.Perfil && Perfil.esDirectivo())) pintar();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enganchar); else enganchar();

  return { pintar: pintar, bloque: bloque };
})();
window.PerfilAjustes = PerfilAjustes;
