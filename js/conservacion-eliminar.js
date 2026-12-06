/* ============================================================
   conservacion-eliminar.js — «Eliminar con autorización…» (fila 845, docs/845-PLAZO-DESDE-EL-FIN-DEL-TRAMITE.md).

   Un asunto cerrado que ha cumplido su plazo de conservación no se puede eliminar sin la autorización de la Comisión
   Andaluza de Valoración de Documentos (Ley 7/2011, art. 18). Este botón de la tarjeta de Ajustes › Problemas pide el
   día de esa autorización y su número o referencia (los dos obligatorios) y, al aceptar, manda los elegidos a la
   papelera (como hacía el botón «Mandar a la papelera», que ya no existe) y apunta en cada ficha
   `eliminacionAutorizada: { dia, ref, quien }`. En la papelera, el asunto dice «Eliminación autorizada el dd/mm/aaaa · <ref>».
   ============================================================ */
var ConservacionEliminar = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }

  async function eliminar(lista, despues) {
    if (!lista || !lista.length) { U.aviso('Elige antes alguno de la lista.', 'ambar'); return; }
    if (!window.Papelera || !Papelera.mandarArchivado) { U.aviso('La papelera no está disponible ahora mismo.', 'malo'); return; }
    var n = lista.length;
    var promesa = U.preguntar('Eliminar con autorización',
      '<p>Se ' + (n === 1 ? 'elimina <strong>1 asunto</strong>' : 'eliminan <strong>' + n + ' asuntos</strong>') +
      ' del ARCHIVO: van a la papelera, con su carpeta entera.</p>' +
      '<label class="etiqueta" for="eliminar-dia">Día de la autorización</label>' +
      '<input type="date" class="campo" id="eliminar-dia">' +
      '<label class="etiqueta" for="eliminar-ref">Número o referencia de la autorización</label>' +
      '<input type="text" class="campo" id="eliminar-ref" maxlength="80" placeholder="p. ej. CAVD 2026/123">' +
      '<p class="nota">Hace falta la autorización de la Comisión Andaluza de Valoración de Documentos. Desde la papelera se pueden devolver a su sitio.</p>',
      'Eliminar');
    var aceptar = document.getElementById('cuadro-aceptar');
    var dia = document.getElementById('eliminar-dia'), ref = document.getElementById('eliminar-ref');
    function mirar() { if (aceptar) aceptar.disabled = !(FinTramite.iso(dia.value) && ref.value.trim()); }
    if (aceptar && dia && ref) { aceptar.disabled = true; dia.oninput = ref.oninput = dia.onchange = mirar; }
    var ok = await promesa;
    if (aceptar) aceptar.disabled = false;   /* el botón es de todos los cuadros: se deja como estaba */
    var autorizacion = { dia: FinTramite.iso(dia && dia.value), ref: ref ? ref.value.trim() : '', quien: (App.E && App.E.usuario) || '' };
    if (!ok) return;
    if (!autorizacion.dia || !autorizacion.ref) { U.aviso('Hace falta el día y el número de la autorización.', 'ambar'); return; }
    var bien = 0, fallos = [];
    for (var i = 0; i < n; i++) {
      try { await Papelera.mandarArchivado(lista[i].entrada, autorizacion); bien++; }
      catch (e) { fallos.push(lista[i].entrada.nombre + ': ' + U.mensajeDeError(e)); }
    }
    if (bien) U.aviso(bien + (bien === 1 ? ' asunto eliminado' : ' asuntos eliminados') + ' (a la papelera), con la autorización ' + esc(autorizacion.ref) + '.', 'bueno');
    if (fallos.length) U.aviso('No he podido con ' + fallos.length + ': ' + fallos.join(' · '), 'malo');
    if (despues) await despues();
    if (typeof App.pintarPapelera === 'function') { try { await App.pintarPapelera(); } catch (e) { /* solo pintar */ } }
  }

  return { eliminar: eliminar };
})();
window.ConservacionEliminar = ConservacionEliminar;
