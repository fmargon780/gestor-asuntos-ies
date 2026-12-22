/* ============================================================
   demo/arrancar.js — decide si esta visita es la copia de pruebas
   (fila 222, docs/COPIA-DE-PRUEBAS.md).

   Este fichero, unas pocas líneas, se carga SIEMPRE, también en
   producción: la Content-Security-Policy de `vercel.json`
   (`script-src 'self' blob:`, sin 'unsafe-inline') no deja poner esta
   comprobación en línea dentro de index.html, así que hace falta un
   fichero de verdad. El resto de `js/demo/` (el disco de mentira, los
   datos inventados y la franja) solo se pide si esta visita es de
   pruebas: en `asuntos.fmargon.com` no llega a descargarse ni un byte
   de ellos.

   Es de pruebas: `pruebas.fmargon.com`, una *preview* de Vercel de la
   rama "pruebas" (su dirección lleva "-git-pruebas-"), o cualquier
   dirección con `?demo=1` (la puerta de emergencia, también en
   producción, por si la copia de pruebas no estuviera publicada; y el
   camino normal en `localhost`, por lo de abajo).

   OJO, `localhost` a propósito NO entra sola, sin `?demo=1`: las 180 y
   pico pruebas de `pruebas/` sirven la aplicación real en
   `http://localhost:8123` con SU PROPIO disco de mentira, inyectado con
   `page.addInitScript` antes de que corra ningún script de la página
   (`pruebas/navegador.mjs` y compañía). Si esta comprobación entrara
   sola en `localhost`, `js/demo/disco.js` pisaría ese disco con el
   suyo propio en cuanto se cargara la página, y las 180 pruebas
   dejarían de ver los datos que ellas mismas escriben. `pruebas/copia-de-pruebas.mjs`
   (la prueba de esta misma fila) pide `?demo=1` como cualquier otro. */
(function () {
  'use strict';
  var h = location.hostname;
  var esDemo = h.indexOf('-git-pruebas-') !== -1 || h === 'pruebas.fmargon.com' || h === 'fmargon780.github.io' ||
    /(^|[?&])demo=1(&|$)/.test(location.search);
  if (!esDemo) return;

  var enlace = document.createElement('link');
  enlace.rel = 'stylesheet';
  enlace.href = 'css/demo.css';
  document.head.appendChild(enlace);

  ['js/demo/disco.js', 'js/demo/datos-plantilla.js', 'js/demo/datos-word-largo.js', 'js/demo/datos-hacer-hito.js', 'js/demo/datos-firmas.js', 'js/demo/datos-hueco-sello.js', 'js/demo/datos-plantillas-pantalla.js', 'js/demo/datos-plantillas-pdf.js', 'js/demo/datos-perfil.js', 'js/demo/datos-encargos.js', 'js/demo/datos-llamadas-sin-asunto.js', 'js/demo/datos-peticiones-sin-asunto.js', 'js/demo/datos-nombres-unidos.js', 'js/demo/datos-notas.js', 'js/demo/datos-problemas.js', 'js/demo/datos-grupo.js', 'js/demo/datos-relacion.js', 'js/demo/datos-numero.js', 'js/demo/datos-historia-de-datos.js', 'js/demo/datos-union.js', 'js/demo/datos-pasar-administraciones.js', 'js/demo/datos-actividades.js', 'js/demo/datos-biblioteca.js', 'js/demo/datos-plan-guias.js', 'js/demo/datos-tutor.js', 'js/demo/datos-orden.js', 'js/demo/datos-ayudas.js', 'js/demo/datos-solo-si.js', 'js/demo/datos-baja.js', 'js/demo/datos-cambios.js', 'js/demo/datos-aula.js', 'js/demo/datos-aula-correos.js', 'js/demo/datos-absentismo.js', 'js/demo/datos-absentismo-informe.js', 'js/demo/datos-baja-peticion.js', 'js/demo/datos-anulacion-traslado.js', 'js/demo/datos-cambio-centro.js', 'js/demo/datos-guia-sin-hitos.js', 'js/demo/datos-completar-guia.js', 'js/demo/datos-guia-propuesta.js', 'js/demo/datos-encargos-claude.js', 'js/demo/datos-nos-llega.js', 'js/demo/datos-ventanilla-comunicacion.js', 'js/demo/datos-factura-repetida.js', 'js/demo/datos-propuesta-de-asunto.js', 'js/demo/datos-cambiar-campos.js', 'js/demo/datos-cuenta-bancaria.js', 'js/demo/datos-listado-pago.js', 'js/demo/datos-orden-campos.js', 'js/demo/datos-plazo-conservacion.js', 'js/demo/datos-centro-de-datos.js', 'js/demo/copia-alumnado.js', 'js/demo/datos-libros.js', 'js/demo/datos-administraciones.js', 'js/demo/datos-cargos.js', 'js/demo/datos-material.js', 'js/demo/datos-ficheros.js', 'js/demo/datos-tipos.js', 'js/demo/datos-resto.js', 'js/demo/datos-asuntos.js', 'js/demo/datos.js', 'js/demo/permisos.js', 'js/demo/entrega.js', 'js/demo/entrada.js', 'js/demo/mas-nuevo.js', 'js/demo/personal-hecho.js', 'js/demo/version-nueva.js'].concat(/(^|[?&])grande=1(&|$)/.test(location.search) ? ['js/demo/datos-grande-personas.js', 'js/demo/datos-grande-asuntos.js'] : [], ['js/demo/franja.js']).forEach(function (src) {
    document.write('<script src="' + src + '"><' + '/script>');
  });
})();
