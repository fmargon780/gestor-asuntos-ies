/* ============================================================
   conservacion-fin-tramite-pasada.js — el «Fin del trámite» de los asuntos que ya estaban cerrados (fila 845,
   docs/845-PLAZO-DESDE-EL-FIN-DEL-TRAMITE.md).

   Una sola pasada de fondo por ordenador: a cada asunto del índice del ARCHIVO que aún no lo lleva le calcula su
   «Fin del trámite» con lo que dicen sus documentos (`FinTramite.calcular`) y lo apunta en su ficha de la carpeta
   y en su entrada del índice. Sin documentos con fecha, el día del cierre. Si no hay cierre, no apunta nada (el
   plazo usa la fecha del nombre de la carpeta, marcada «aprox.»).
   Es de fondo: mira `SoloConsulta.activo()` y no toca nada con un guardado en marcha; si no puede, lo deja para la
   próxima vez que se entre. Nunca lanza.
   ============================================================ */
var FinTramitePasada = (function () {

  var CLAVE = 'gestor-fin-tramite-pasada-v1';
  var enMarcha = false;

  function enConsulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function ocupado() { return enConsulta() || !!(window.ColaGuardado && ColaGuardado.hayGuardado()); }

  /* Espera a que el guardado en marcha acabe (también el de la propia pasada), hasta unos 20 segundos. */
  async function esperarLibre() {
    for (var i = 0; i < 100 && ocupado() && !enConsulta(); i++) await new Promise(function (r) { setTimeout(r, 200); });
    return !ocupado();
  }

  /* Devuelve cuántos asuntos ha puesto al día (o -1 si no se podía hacer ahora). */
  async function pasar() {
    if (enMarcha) return -1;
    try { if (window.localStorage.getItem(CLAVE) === 'hecho') return 0; } catch (e) { /* sin memoria: se hace igual */ }
    if (enConsulta() || !window.IndiceArchivo || !window.FichaArchivo) return -1;
    enMarcha = true;
    if (!(await esperarLibre())) { enMarcha = false; return -1; }
    var hechos = 0, seguro = true;
    try {
      var r = await IndiceArchivo.leerDisco({ todos: true });
      if (!r.ok) return -1;
      var pendientes = r.datos.asuntos.filter(function (e) { return !e.finTramite; });
      for (var i = 0; i < pendientes.length; i++) {
        if (!(await esperarLibre())) { seguro = false; break; }   /* con un guardado en marcha no se toca nada */
        var e = pendientes[i];
        try {
          var sitio = await IndiceArchivo.resolverHandle(e);
          if (!sitio) continue;
          var ficha = (await FichaArchivo.leer(sitio.handle)) || {};
          var dia = ficha.finTramite || FinTramite.calcular(ficha, ficha.cerradoEl || e.cerradoEl);
          if (!dia) continue;
          if (!ficha.finTramite) { ficha.finTramite = dia; await FichaArchivo.escribir(sitio.handle, ficha); }
          /* La entrada se vuelve a leer justo antes de escribirla: la de la lista de arriba puede estar vieja (alguien ha
             pedido «Conservar más tiempo…» o ha eliminado el asunto mientras la pasada seguía) y no se pisa. */
          await esperarLibre();
          var fresca = await IndiceArchivo.leerDisco({ curso: IndiceArchivo._cursoDeNombre(e.nombre) });
          var actual = fresca.ok ? fresca.datos.asuntos.filter(function (x) { return x.nombre === e.nombre; })[0] : null;
          if (!actual || actual.finTramite) continue;
          await IndiceArchivo.anadirEntrada(Object.assign({}, actual, { finTramite: dia, finTramiteAMano: ficha.finTramiteAMano || undefined }));
          hechos++;
        } catch (e2) { seguro = false; }
      }
      if (seguro) { try { window.localStorage.setItem(CLAVE, 'hecho'); } catch (e3) { /* se repetirá */ } }
    } catch (e4) { return -1; } finally { enMarcha = false; }
    if (hechos && window.Conservacion) Conservacion.pintar();
    return hechos;
  }

  if (window.Gestor && window.Gestor.alRefrescar) {
    window.Gestor.alRefrescar.push(function () { if (App.E && App.E.gestor) pasar(); });
  }

  return { pasar: pasar, CLAVE: CLAVE };
})();
window.FinTramitePasada = FinTramitePasada;
