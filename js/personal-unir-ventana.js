/* ============================================================
   personal-unir-ventana.js — fila 1007 (docs/1007-UNIR-FICHA-A-MANO.md): la ventana «¿Es la misma persona que…?» de una
   ficha del personal hecha a mano (la elige entre las demás, la ventana dice qué pasa, y «Unir») y el recuadro
   «De la ficha hecha a mano» de la ficha buena. La lógica vive en js/personal-unir.js.
   El botón es el mismo `#es-la-misma-persona` de js/documento-nuevo-aviso.js, que aquí llama a `abrir`.
   ============================================================ */
var PersonalUnirVentana = (function () {
  function esc(t) { return U.escapar(String(t)); }

  /* 1. Elegir entre las demás fichas del Personal, con un buscador que se escribe. Devuelve la elegida o null. */
  async function elegir(manual) {
    var lista = await PersonalUnir.candidatas(manual);
    var promesa = U.preguntar('¿Es la misma persona que…?',
      '<p class="explica">Escribe el nombre de la persona buena. La ficha de ' + esc(manual.nombre) + ', hecha a mano, se unirá a ella.</p>' +
      '<input type="text" class="campo" id="pu-buscar" autocomplete="off" placeholder="Escribe para buscar"><ul id="pu-resultados" style="margin:8px 0;padding-left:0;list-style:none;max-height:16em;overflow-y:auto"></ul>',
      'Cancelar', true);
    var elegida = null, caja = document.getElementById('pu-resultados'), campo = document.getElementById('pu-buscar');
    function pintar() {
      var palabras = U.normalizar(campo.value).trim().split(/\s+/).filter(Boolean);
      caja.innerHTML = '';
      if (U.normalizar(campo.value).trim().length < 2) return;
      lista.filter(function (x) { var n = U.normalizar(x.nombre + ' ' + (x.documento || '')); return palabras.every(function (w) { return n.indexOf(w) !== -1; }); }).slice(0, 30).forEach(function (x) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.className = 'enlace'; b.textContent = x.nombre;
        var gris = document.createElement('span');
        gris.className = 'suave'; gris.textContent = ' · ' + PersonalUnir.situacionDe(x);
        b.onclick = function () { elegida = x; document.getElementById('cuadro-aceptar').click(); };
        li.appendChild(b); li.appendChild(gris); caja.appendChild(li);
      });
    }
    campo.oninput = pintar;
    campo.focus();
    await promesa;
    return elegida;
  }

  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  /* 2. Lo que pasará, con números reales. Con algo que lo impida no sale «Unir». */
  function cuerpoDe(manual, elegida, plano) {
    var origen = elegida.deSeneca === false ? 'hecha a mano' : 'Séneca';
    var l = ['<li><b>Se queda:</b> ' + esc(elegida.nombre) + ' (' + origen + ')</li>',
      '<li><b>Pasan a ella:</b> ' + plural(plano.abiertos, 'asunto abierto', 'asuntos abiertos') + ' y ' + plural(plano.archivadas, 'cerrado', 'cerrados') + '; sus carpetas toman su nombre</li>'];
    if (plano.tieneContacto) l.push('<li>Su teléfono y su correo se verán en su ficha</li>');
    l.push('<li>La ficha hecha a mano deja de salir en las listas</li>');
    return '<p class="explica">Vas a unir la ficha hecha a mano de ' + esc(manual.nombre) + ' a la de ' + esc(elegida.nombre) + '.</p>' +
      '<ul style="margin:4px 0 10px;padding-left:20px">' + l.join('') + '</ul>' +
      (plano.problemas.length
        ? '<div class="aviso aviso-ambar"><b>No se puede unir ahora:</b><ul style="margin:4px 0 0;padding-left:20px">' + plano.problemas.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>Nada se ha movido.</div>'
        : '');
  }

  async function abrir(manual) {
    var elegida = await elegir(manual);
    if (!elegida) return;
    var plano;
    try { plano = await PersonalUnir.planear(manual, elegida); }
    catch (e) { U.fallo('No he podido mirar qué carpetas pasarían', e); return; }
    var bloqueada = plano.problemas.length > 0;
    var ok = await U.preguntar('Unir las dos fichas', cuerpoDe(manual, elegida, plano), bloqueada ? 'Cerrar' : 'Unir', bloqueada, 'Cancelar');
    if (!ok || bloqueada) return;
    var res = null;
    try {
      res = await CuadroTrabajando.mientras('Uniendo…', 'Estoy uniendo las dos fichas. Un momento.', 'Uniendo…',
        function () { return PersonalUnir.unir(manual, elegida, plano); });
      if (res.saltados.length || res.fallos.length) U.accesorio('La unión no ha salido entera: ' + res.saltados.concat(res.fallos).join('; '));
      else U.aviso('Fichas unidas. ' + plural(res.abiertos, 'asunto abierto', 'asuntos abiertos') + ' y ' + plural(res.archivadas, 'carpeta archivada', 'carpetas archivadas') + ' pasan a ' + elegida.nombre + '.', 'bueno');
    } catch (e2) { U.fallo('No he podido unir las dos fichas', e2); return; }
    /* Fila 1016: primero se enseña el resultado (la ficha buena); el índice y la carpeta vieja van después. */
    try {
      Datos.olvidar();
      if (App.verAbiertos) await App.verAbiertos();
      if (App.pintarPersonas) await App.pintarPersonas();
      var l = (await Datos.cargar(App.E.datos, 'PERSONAL')).lista.filter(function (x) { return x.nombre === elegida.nombre && (x.documento || '') === (elegida.documento || ''); })[0];
      if (l && App.verFicha) App.verFicha(l);
    } catch (e3) { /* la ficha se repinta al volver */ }
    if (res.despues) {
      var d = await res.despues();
      d.fallos.forEach(function (f) { U.accesorio('No he podido poner al día el archivo: ' + f); });
      CarpetaVieja.avisar(d.carpetaVieja);
    }
  }

  /* El recuadro «De la ficha hecha a mano» de la ficha buena (solo lo que tenga). */
  async function recuadro(p) {
    if (p.categoria !== 'PERSONAL') return;
    var datos = await PersonalUnir.delasUnidas(p);
    if (!datos.length) return;
    var acciones = document.getElementById('ficha-persona-acciones');
    var cabecera = acciones && acciones.parentNode;
    if (!cabecera || document.getElementById('pu-de-la-mano')) return;
    var d = document.createElement('div');
    d.id = 'pu-de-la-mano'; d.className = 'fp-tarjeta'; d.style.cssText = 'padding:10px 14px;margin:8px 0';
    d.innerHTML = '<div class="fp-titulo">De la ficha hecha a mano</div>' + datos.map(function (u) {
      return '<div class="explica">' + [u.puesto && 'Puesto: ' + esc(u.puesto), u.telefono && 'Teléfono: ' + esc(u.telefono), u.correo && 'Correo: ' + esc(u.correo)].filter(Boolean).join(' · ') + '</div>';
    }).join('');
    cabecera.parentNode.insertBefore(d, cabecera.nextSibling);
  }

  if (window.App && App.trasPintarFicha) App.trasPintarFicha.push(function (p) { recuadro(p).catch(function () { /* sin recuadro, la ficha sigue */ }); });

  return { abrir: abrir, elegir: elegir, cuerpoDe: cuerpoDe };
})();
window.PersonalUnirVentana = PersonalUnirVentana;
