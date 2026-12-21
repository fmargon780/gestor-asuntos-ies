/* ============================================================
   listado-pago-tarea.js — las dos tareas del asunto colectivo de la AITE, en el asunto (fila 1033,
   docs/1033-LISTADO-PARA-EL-PAGO-AITE.md) y lo que dice la del alumno.

   «Preparar el listado para el pago» (acción `listadoPago`): botón «Preparar el listado» y debajo «N de M alumnos en un listado»;
   queda hecha al llegar a todos. «Enviar el listado a Secretaría» (acción `enviarListado`): botón «Enviar» y debajo «Sin enviar: el
   listado del <fecha>»; al hacer otro listado vuelve a quedar pendiente. «Apuntar la transferencia» (fila 1034, acción `apuntarTransferencia`):
   botón «Apuntar la fecha» y debajo «N de M alumnos pagados» (y cuántos hay en un listado sin apuntar); queda hecha al llegar a todos. En el asunto del alumno, la tarea «Pasar la documentación
   recibida a Secretaría…» dice «en el listado del <fecha>» cuando la marcó un listado.
   Se engancha en js/ayudas-tarea-asunto.js (`ofertaDe`, `accion` y `debajoHTML`).
   ============================================================ */
var ListadoPagoTarea = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  function D() { return window.ListadoPagoDatos; }

  /* Lo que ofrece la tarea a la derecha: { k, texto } (botón), { nota } o null. `d`, la acción de js/ayudas-tarea.js. */
  function oferta(ay, a, d) {
    var c = D().contarDe(a.nombre);
    if (!c) return { nota: 'Este tipo de asunto no lleva listado de pago.' };
    if (ay.tipo === 'enviarListado') return c.sinEnviar.length ? { k: ay.tipo, texto: d.boton } : null;
    if (ay.tipo === 'apuntarTransferencia') return c.esperan || c.apuntados ? { k: ay.tipo, texto: d.boton } : null;   /* fila 1034: sin nadie en un listado no hay nada que apuntar */
    return { k: ay.tipo, texto: d.boton };
  }

  function abrir(a, tipo) {
    if (window.SoloConsulta && SoloConsulta.activo()) return;
    if (tipo === 'listadoPago') ListadoPagoTabla.abrir(a);
    else if (tipo === 'apuntarTransferencia') ListadoPagoTransferenciaVentana.abrir(a).catch(function (e) { U.fallo('No he podido abrir la ventana', e); });
    else ListadoPagoHacer.enviar(a).catch(function (e) { U.fallo('No he podido preparar el correo', e); });
  }

  function subHTML(texto, rojo) { return '<div class="lp-tarea-sub' + (rojo ? ' lp-rojo' : '') + '">' + esc(texto) + '</div>'; }

  /* Lo que va bajo la tarea `g` del asunto `a`. */
  function lineaHTML(g, a) {
    if (!g) return '';
    if (g.hecho && g.hechoCon && g.hechoCon.listadoPago && g.hechoCon.listadoPago !== 'tarea' && g.hechoCon.texto) {
      return '<div class="guion-hecha-linea ay-hecha-linea">' + esc(g.hechoCon.texto) + '</div>';   /* la tarea del alumno */
    }
    var tipo = g.ayuda && g.ayuda.tipo;
    if ((tipo !== 'listadoPago' && tipo !== 'enviarListado' && tipo !== 'apuntarTransferencia') || !a || !D()) return '';
    var c = D().contarDe(a.nombre);
    if (!c) return '';
    if (tipo === 'apuntarTransferencia') return subHTML(c.hay ? c.pagados + ' de ' + c.m + ' alumnos pagados' + (c.esperan ? ' · ' + c.esperan + ' en un listado, sin apuntar' : '') : 'Todavía no hay ningún alumno con asunto de este curso');
    if (tipo === 'listadoPago') return subHTML(c.hay ? c.n + ' de ' + c.m + ' alumnos en un listado' : 'Todavía no hay ningún alumno con asunto de este curso');
    if (c.sinEnviar.length) return subHTML('Sin enviar: el listado del ' + D().fechaCorta(c.sinEnviar[0].fecha), true);
    if (c.ultimoEnviado) return subHTML('Enviado el ' + D().fechaCorta(c.ultimoEnviado.enviadoEl));
    return subHTML('Todavía no hay ningún listado');
  }

  return { oferta: oferta, abrir: abrir, lineaHTML: lineaHTML };
})();
window.ListadoPagoTarea = ListadoPagoTarea;
