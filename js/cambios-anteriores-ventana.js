/* ============================================================
   cambios-anteriores-ventana.js — fila 999 (docs/999-CAMBIOS-ANTERIORES-Y-DOCUMENTO.md): la ventana «Apuntar un
   cambio anterior» de la ficha de una persona (y la misma para «Corregir» una línea), y el «Borrar».
   Apunta un cambio de nombre, apellidos, razón social o sexo que ocurrió antes de usar el gestor, con la fecha
   en que ocurrió, cómo era antes, cómo se hizo y, si se quiere, el documento que lo justifica. No renombra
   carpetas: solo apunta la historia (para carpetas, Herramientas › «Buscar cambios de nombre anteriores»).
   ============================================================ */
var CambiosAnterioresVentana = (function () {
  var ETIQUETA = { nombre: 'Nombre', apellidos: 'Apellidos', razon: 'Razón social', sexo: 'Sexo' };

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function usuario() { return (window.Gestor && Gestor.usuario && Gestor.usuario()) || (window.App && App.E && App.E.usuario) || ''; }
  function esEmpresa(p) { return ['EMPRESAS', 'OTROS', 'ADMINISTRACIONES'].indexOf(p.categoria) !== -1; }
  function sexoActual(p) { return window.Genero && Genero.sexoDelFichero ? Genero.sexoDelFichero(p) : ''; }
  function datosPosibles(p) { return esEmpresa(p) ? ['razon'] : ['apellidos', 'nombre'].concat(sexoActual(p) ? ['sexo'] : []); }

  function cuerpo(p, linea) {
    var hoy = U.hoyIso(), previo = {};
    if (linea) linea.cambios.forEach(function (c) { previo[c.dato] = c.antes; });
    var filas = datosPosibles(p).map(function (d) {
      var marcado = previo[d] != null;
      var entrada = d === 'sexo'
        ? '<select data-antes="sexo" disabled><option value="">Cómo era antes…</option><option value="H">hombre</option><option value="M">mujer</option></select>'
        : '<input type="text" data-antes="' + d + '" placeholder="Cómo era antes" disabled style="min-width:14em">';
      return '<div style="margin:4px 0"><label><input type="checkbox" data-dato="' + d + '"' + (marcado ? ' checked' : '') + '> ' + ETIQUETA[d].toLowerCase() + '</label> ' + entrada + '</div>';
    }).join('');
    return '<label class="etiqueta" for="ca-fecha">Fecha del cambio</label><input type="date" id="ca-fecha" max="' + hoy + '" value="' + esc(linea ? linea.fecha : '') + '">' +
      '<label class="etiqueta">Qué cambió</label>' + filas +
      '<label class="etiqueta" for="ca-como">Cómo se hizo</label><input type="text" id="ca-como" placeholder="Por ejemplo: resolución del Registro Civil" style="width:100%" value="' + esc(linea ? linea.como : '') + '">' +
      (linea ? '' : '<label class="etiqueta">Documento que lo justifica</label><button type="button" class="boton" id="ca-doc">Elegir el documento…</button> <span id="ca-doc-nombre" class="explica"></span>') +
      '<p class="explica">Como mínimo, una cosa que cambió y cómo era antes.</p>';
  }

  /* Lo marcado y escrito en la ventana, como `cambios` de una línea (con el valor de hoy en `despues`). */
  function cambiosDe(p, cont) {
    var a = CambiosDeDatos._partes(p.nombre), salida = [];
    cont.querySelectorAll('[data-dato]').forEach(function (c) {
      var d = c.dataset.dato, v = cont.querySelector('[data-antes="' + d + '"]');
      if (!c.checked) return;
      salida.push({ dato: d, antes: String(v.value || '').trim(),
        despues: d === 'razon' ? p.nombre : (d === 'sexo' ? sexoActual(p) : (d === 'nombre' ? a.nombre : a.apellidos)) });
    });
    return salida;
  }

  function nombreAntesDe(p, cambios) {
    if (esEmpresa(p)) return (cambios.filter(function (c) { return c.dato === 'razon'; })[0] || { antes: p.nombre }).antes;
    var a = CambiosDeDatos._partes(p.nombre);
    var ap = cambios.filter(function (c) { return c.dato === 'apellidos'; })[0], no = cambios.filter(function (c) { return c.dato === 'nombre'; })[0];
    return (ap ? ap.antes : a.apellidos) + ', ' + (no ? no.antes : a.nombre);
  }

  /* Una cosa marcada sin su «antes» (o con un sexo igual al de hoy) no vale. */
  function valido(p, cont) {
    var f = cont.querySelector('#ca-fecha').value;
    if (!f || f > U.hoyIso()) return false;
    var c = cambiosDe(p, cont);
    return c.length > 0 && c.every(function (x) { return x.antes && (x.dato !== 'sexo' || x.antes !== x.despues); });
  }

  /* `linea` solo para corregir. Devuelve true si se guardó algo. */
  async function abrir(p, linea) {
    if (window.SoloConsulta && SoloConsulta.activo()) return false;
    var promesa = U.preguntar(linea ? 'Corregir este cambio' : 'Apuntar un cambio anterior', cuerpo(p, linea), 'Guardar');
    var cont = document.getElementById('cuadro-cuerpo'), aceptar = document.getElementById('cuadro-aceptar');
    var elegido = null;
    function pintar() {
      cont.querySelectorAll('[data-dato]').forEach(function (c) { cont.querySelector('[data-antes="' + c.dataset.dato + '"]').disabled = !c.checked; });
      aceptar.disabled = !valido(p, cont);
    }
    cont.addEventListener('input', pintar);
    cont.addEventListener('change', pintar);
    if (linea) linea.cambios.forEach(function (c) { var campo = cont.querySelector('[data-antes="' + c.dato + '"]'); if (campo) campo.value = c.antes; });
    var botonDoc = cont.querySelector('#ca-doc');
    if (botonDoc) botonDoc.onclick = async function () {
      try { elegido = await Carpetas.elegirFichero(); cont.querySelector('#ca-doc-nombre').textContent = elegido.name; }
      catch (e) { if (!e || e.name !== 'AbortError') U.fallo('No he podido elegir el documento', e); }
    };
    pintar();
    var ok = await promesa;
    aceptar.disabled = false;
    if (!ok) return false;
    var cambios = cambiosDe(p, cont), fecha = cont.querySelector('#ca-fecha').value, como = cont.querySelector('#ca-como').value.trim();
    var nombreAntes = nombreAntesDe(p, cambios);
    if (linea) {
      var antesTexto = CambiosDeDatosFicha._textoDeLinea(linea);
      await CambiosDeDatos.editarLinea(linea.id, function (l) {
        l.correcciones = (l.correcciones || []).concat([{ quien: usuario(), cuando: U.ahora(), antes: antesTexto }]);
        l.fecha = fecha; l.cambios = cambios; l.como = como; l.nombreAntes = nombreAntes;
      });
      return true;
    }
    var nueva = await CambiosDeDatos.apuntarLinea({ clave: CambiosDeDatos.claveDe(p), categoria: p.categoria, fecha: fecha, cambios: cambios,
      nombreAntes: nombreAntes, nombreDespues: p.nombre, como: como }, 'anterior');
    if (nueva && elegido) {
      try { await CambiosDocumento.colgar(nueva, elegido); }
      catch (e2) { U.accesorio('El cambio está apuntado, pero no he podido colgar el documento: ' + U.mensajeDeError(e2)); }
    }
    return !!nueva;
  }

  async function borrar(linea) {
    if (window.SoloConsulta && SoloConsulta.activo()) return false;
    var ok = await U.preguntar('Borrar este cambio', '<p>¿Borrar este cambio de su historia?</p>', 'Borrar');
    if (!ok) return false;
    if (linea.documento) { try { await (await CambiosDocumento.carpetaDe()).removeEntry(linea.documento); } catch (e) { /* ya no estaba */ } }
    await CambiosDeDatos.borrarLinea(linea.id);
    return true;
  }

  return { abrir: abrir, borrar: borrar, _cambiosDe: cambiosDe, _valido: valido };
})();
window.CambiosAnterioresVentana = CambiosAnterioresVentana;
