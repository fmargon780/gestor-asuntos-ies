/* ============================================================
   administraciones-destino.js — fila 1008 (docs/1008-PASAR-A-ADMINISTRACIONES-DESDE-LA-FICHA.md): elegir una
   Administración que YA existe (organismo o centro) y, si se quiere, uno de sus departamentos. Son dos casillas que se
   buscan escribiendo (no desplegables): la segunda sale al elegir la primera, con el árbol de departamentos del
   elegido, y se puede dejar sin departamento.
     - `pintar(contenedor, alCambiar)`: dibuja las casillas dentro de `contenedor` y devuelve { valor() , poner(o, dep) }.
       `valor()` da { org, dep } (`org` null si aún no se ha elegido; `dep` null si no se ha elegido departamento).
     - `elegir(titulo)`: un cuadro solo con ellas; devuelve { org, dep } o null (lo usa Ajustes › Mantenimiento).
   ============================================================ */
var AdministracionesDestino = (function () {
  var A = window.Administraciones;
  function esc(t) { return U.escapar(String(t)); }

  function buscador(campo, caja, lista, texto, alElegir) {
    function pintar() {
      var palabras = U.normalizar(campo.value).trim().split(/\s+/).filter(Boolean);
      caja.innerHTML = '';
      if (!palabras.length) return;
      lista.filter(function (x) { var n = U.normalizar(texto(x)); return palabras.every(function (w) { return n.indexOf(w) !== -1; }); })
        .slice(0, 30).forEach(function (x) {
          var li = document.createElement('li'), b = document.createElement('button');
          b.type = 'button'; b.className = 'enlace'; b.textContent = texto(x);
          b.onclick = function () { alElegir(x); };
          li.appendChild(b); caja.appendChild(li);
        });
    }
    campo.oninput = pintar;
  }

  async function pintar(contenedor, alCambiar) {
    await A.cargar(App.E.datos);
    var orgs = A.enMemoria().organismos.slice().sort(function (a, b) { return U.normalizar(A.tercero(a)) < U.normalizar(A.tercero(b)) ? -1 : 1; });
    var estado = { org: null, dep: null };
    contenedor.innerHTML =
      '<div id="ad-parte-org"><input type="text" class="campo" id="ad-buscar" autocomplete="off" placeholder="Escribe el organismo o el centro">' +
      '<ul id="ad-res" style="margin:6px 0;padding-left:0;list-style:none;max-height:10em;overflow-y:auto"></ul></div>' +
      '<div id="ad-org-elegido" class="explica oculto"></div>' +
      '<div id="ad-parte-dep" class="oculto"><input type="text" class="campo" id="ad-dep-buscar" autocomplete="off" placeholder="Escribe el departamento (o déjalo sin departamento)">' +
      '<ul id="ad-dep-res" style="margin:6px 0;padding-left:0;list-style:none;max-height:10em;overflow-y:auto"></ul></div>' +
      '<div id="ad-dep-elegido" class="explica oculto"></div>';
    function $(id) { return contenedor.querySelector('#' + id); }
    function avisar() { if (alCambiar) alCambiar(); }

    function verDep() {
      var d = $('ad-dep-elegido');
      d.classList.toggle('oculto', !estado.org);
      d.innerHTML = estado.dep ? 'Departamento: <b>' + esc(estado.dep.nombre) + '</b> <button type="button" class="enlace" id="ad-quitar-dep">Sin departamento</button>'
        : 'Sin departamento.';
      var q = $('ad-quitar-dep');
      if (q) q.onclick = function () { estado.dep = null; verDep(); avisar(); };
    }
    function elegirOrg(o) {
      estado.org = o; estado.dep = null;
      $('ad-parte-org').classList.add('oculto');
      var e = $('ad-org-elegido');
      e.classList.remove('oculto');
      e.innerHTML = 'Administración: <b>' + esc(A.tercero(o)) + '</b> <button type="button" class="enlace" id="ad-cambiar-org">Cambiar</button>';
      $('ad-cambiar-org').onclick = function () {
        estado.org = null; estado.dep = null;
        e.classList.add('oculto'); $('ad-parte-org').classList.remove('oculto'); $('ad-parte-dep').classList.add('oculto');
        $('ad-dep-elegido').classList.add('oculto'); $('ad-buscar').value = ''; $('ad-res').innerHTML = '';
        avisar();
      };
      var deps = A.aplanar(o);
      $('ad-parte-dep').classList.toggle('oculto', !deps.length);
      $('ad-dep-buscar').value = ''; $('ad-dep-res').innerHTML = '';
      buscador($('ad-dep-buscar'), $('ad-dep-res'), deps, function (x) { return x.nombre; }, function (x) {
        estado.dep = x; $('ad-dep-res').innerHTML = ''; $('ad-dep-buscar').value = ''; verDep(); avisar();
      });
      verDep(); avisar();
    }
    buscador($('ad-buscar'), $('ad-res'), orgs, function (o) { return A.tercero(o); }, elegirOrg);
    return { valor: function () { return { org: estado.org, dep: estado.dep }; } };
  }

  /* Un cuadro con solo las dos casillas. Devuelve { org, dep } o null. */
  async function elegir(titulo, explicacion) {
    var promesa = U.preguntar(titulo, (explicacion ? '<p class="explica">' + esc(explicacion) + '</p>' : '') + '<div id="ad-cuadro"></div>', 'Elegir');
    var aceptar = document.getElementById('cuadro-aceptar');
    aceptar.disabled = true;
    var sel = await pintar(document.getElementById('ad-cuadro'), function () { aceptar.disabled = !sel.valor().org; });
    var ok = await promesa;
    aceptar.disabled = false;
    var v = sel.valor();
    return ok && v.org ? v : null;
  }

  return { pintar: pintar, elegir: elegir };
})();
window.AdministracionesDestino = AdministracionesDestino;
