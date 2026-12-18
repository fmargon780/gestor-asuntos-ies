/* ============================================================
   personal-a-administraciones-ventana.js — fila 1008 (docs/1008-PASAR-A-ADMINISTRACIONES-DESDE-LA-FICHA.md): el botón
   «Pasar a Administraciones…» de la ficha del Personal hecha a mano y la ventana «¿A qué Administración pasa «…»?».
   Dos elecciones: «A una que ya existe» (casilla que se busca escribiendo + departamento, que puede quedar sin él) o
   «A una nueva» (nombre corto y clase). La ventana dice cuántos asuntos pasan y qué lo impide; con algo que lo impida,
   no sale «Pasar» (el botón queda apagado y la ventana dice qué y por qué). La lógica: js/personal-a-administraciones.js.
   El botón cuelga de `App.trasPintarFicha`, sin envolver nada.
   ============================================================ */
var PersonalAAdministracionesVentana = (function () {
  function esc(t) { return U.escapar(String(t)); }
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  function propuesta(nombre) { return AdministracionesTraer.propuesta(nombre); }

  function cuerpo(manual) {
    var pr = propuesta(manual.nombre);
    return '<p class="explica">Si «' + esc(manual.nombre) + '» se dio de alta en Personal por error y en realidad es un organismo o un centro, ' +
      'aquí pasa a Administraciones con sus asuntos.</p>' +
      '<label style="display:block;margin:6px 0"><input type="radio" name="pa-modo" value="existe" checked> A una que ya existe</label>' +
      '<div id="pa-existe" style="margin-left:22px"></div>' +
      '<label style="display:block;margin:10px 0 6px"><input type="radio" name="pa-modo" value="nueva"> A una nueva</label>' +
      '<div id="pa-nueva" class="oculto" style="margin-left:22px"><input class="campo" id="pa-corto" value="' + esc(pr.corto) + '" placeholder="Nombre corto">' +
      ' <select class="campo" id="pa-clase"><option value="organismo"' + (pr.clase === 'organismo' ? ' selected' : '') + '>Organismo</option>' +
      '<option value="centro"' + (pr.clase === 'centro' ? ' selected' : '') + '>Centro educativo</option></select>' +
      ' <input class="campo" id="pa-codigo" value="' + esc(pr.codigo) + '" placeholder="Código de centro"></div>' +
      '<div id="pa-resumen" class="explica" style="margin-top:10px"></div>';
  }

  async function abrir(manual) {
    var promesa = U.preguntar('¿A qué Administración pasa «' + manual.nombre + '»?', cuerpo(manual), 'Pasar');
    var aceptar = document.getElementById('cuadro-aceptar'), resumen = document.getElementById('pa-resumen');
    aceptar.disabled = true;
    var elegido = null, vuelta = 0, plano = null;
    function modo() { return document.querySelector('input[name="pa-modo"]:checked').value; }
    function destino() {
      if (modo() === 'existe') { var v = elegido.valor(); return v.org ? { org: v.org, dep: v.dep } : null; }
      return { nueva: { clase: document.getElementById('pa-clase').value, corto: document.getElementById('pa-corto').value.trim(), codigo: document.getElementById('pa-codigo').value.trim() } };
    }
    async function mirar() {
      var yo = ++vuelta, d = destino();
      plano = null; aceptar.disabled = true;
      if (!d) { resumen.textContent = 'Elige la Administración.'; return; }
      resumen.textContent = 'Mirando qué pasaría…';
      var p;
      try { p = await PersonalAAdministraciones.planear(manual, d); }
      catch (e) { if (yo === vuelta) resumen.textContent = 'No he podido mirar qué pasaría: ' + U.mensajeDeError(e); return; }
      if (yo !== vuelta) return;
      plano = p;
      resumen.innerHTML = '<b>Pasan a «' + esc(p.despues) + '»:</b> ' + plural(p.abiertos, 'asunto abierto', 'asuntos abiertos') + ' y ' + plural(p.archivadas, 'cerrado', 'cerrados') +
        (d.dep ? '; con el departamento «' + esc(d.dep.nombre) + '»' : '') + '. La ficha deja de salir en Personal.' +
        (p.problemas.length ? '<div class="aviso aviso-ambar" style="margin-top:6px"><b>No se puede pasar ahora:</b><ul style="margin:4px 0 0;padding-left:20px">' +
          p.problemas.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>Nada se ha movido.</div>' : '');
      aceptar.disabled = p.problemas.length > 0;
    }
    elegido = await AdministracionesDestino.pintar(document.getElementById('pa-existe'), mirar);
    Array.prototype.forEach.call(document.querySelectorAll('input[name="pa-modo"]'), function (r) {
      r.onchange = function () {
        document.getElementById('pa-existe').classList.toggle('oculto', modo() !== 'existe');
        document.getElementById('pa-nueva').classList.toggle('oculto', modo() !== 'nueva');
        mirar();
      };
    });
    ['pa-corto', 'pa-clase', 'pa-codigo'].forEach(function (id) { var c = document.getElementById(id); c.oninput = mirar; c.onchange = mirar; });
    mirar();
    var ok = await promesa;
    aceptar.disabled = false;
    if (!ok || !plano || plano.problemas.length) return;
    var d2 = destino();
    var res = null;
    try {
      res = await CuadroTrabajando.mientras('Pasando…', 'Estoy pasando «' + esc(manual.nombre) + '» a Administraciones. Un momento.', 'Pasando…',
        function () { return PersonalAAdministraciones.pasar(manual, d2, plano); });
      if (res.saltados.length || res.fallos.length) U.accesorio('El paso no ha salido entero: ' + res.saltados.concat(res.fallos).join('; '));
      else U.aviso('«' + manual.nombre + '» pasa a Administraciones: ' + plural(res.abiertos, 'asunto abierto', 'asuntos abiertos') + ' y ' + plural(res.archivadas, 'asunto cerrado', 'asuntos cerrados') + '.', 'bueno');
    } catch (e2) { U.fallo('No he podido pasar la ficha a Administraciones', e2); return; }
    /* Fila 1016: primero se enseña el resultado (la ficha buena); el índice y la carpeta vieja van después. */
    try {
      Datos.olvidar();
      if (App.verAbiertos) await App.verAbiertos();
      if (App.pintarPersonas) await App.pintarPersonas();
      var lista = (await Datos.cargar(App.E.datos, 'ADMINISTRACIONES')).lista;
      var o = res.organismo && lista.filter(function (x) { return x.idOrganismo === res.organismo.id; })[0];
      if (o && App.verFicha) App.verFicha(o);
    } catch (e3) { /* la ficha se abre al volver a la lista */ }
    if (res.despues) {
      var d = await res.despues();
      d.fallos.forEach(function (f) { U.accesorio('No he podido poner al día el archivo: ' + f); });
      CarpetaVieja.avisar(d.carpetaVieja);
    }
  }

  function botonDeFicha(p) {
    if (!PersonalAAdministraciones.sePuede(p)) return;
    var acciones = document.getElementById('ficha-persona-acciones');
    if (!acciones || acciones.querySelector('#pasar-a-administraciones')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'pasar-a-administraciones'; b.className = 'boton'; b.style.marginLeft = '8px';
    b.textContent = 'Pasar a Administraciones…';
    b.onclick = function () { abrir(p).catch(function (e) { U.fallo('No he podido abrir la ventana', e); }); };
    acciones.appendChild(b);
  }

  if (window.App && App.trasPintarFicha) App.trasPintarFicha.push(function (p) { try { botonDeFicha(p); } catch (e) { /* sin botón, la ficha sigue */ } });

  return { abrir: abrir };
})();
window.PersonalAAdministracionesVentana = PersonalAAdministracionesVentana;
