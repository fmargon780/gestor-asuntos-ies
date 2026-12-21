/* ============================================================
   bandeja-aula-registro.js — qué correos se repartieron entre varios asuntos (fila 1037, 21-dic-2026,
   docs/1037-ASUNTOS-DEL-AULA-DESDE-EL-CORREO.md).

   Un correo de Jefatura con tres alumnos del aula de convivencia no pertenece a ningún asunto en particular:
   la huella del hilo (js/bandeja-huella.js) lo ataría a uno solo y quitaría el hilo a los demás. Por eso la
   aplicación lleva su propio registro, en `aula-correos.json` de _GESTOR (por ColaGuardado, como los demás
   guardados), con, por cada hilo:

     { id, matriculas: [Message-ID…], visto: mensajes que tenía, asuntos: [{ nombre, numero, persona }],
       por, el }

   Se consulta ANTES que la huella, por el identificador del hilo (propio o de la respuesta) y por las
   matrículas (el mismo correo en el buzón de un compañero). `escribirSeguidos` incluye estos hilos para que
   el recolector siga mirándolos. Si un asunto se renombra o se cierra, se sigue encontrando por su número.
   ============================================================ */
var BandejaAulaRegistro = (function () {

  var FICHERO = 'aula-correos.json';
  var datos = null, cargando = null;

  function ahora() { return window.U && U.ahora ? U.ahora() : new Date().toISOString(); }
  function carpeta() { return window.App && App.E && App.E.gestor; }

  async function leerDisco() {
    var dir = carpeta();
    if (!dir || !window.Carpetas) return { hilos: [] };
    try {
      var r = await Carpetas.leerJson(dir, FICHERO);
      return r && Array.isArray(r.hilos) ? { hilos: r.hilos } : { hilos: [] };
    } catch (e) { return { hilos: [] }; }
  }

  /* Se lee una vez; cuando llega, `alCargar` repinta. Hasta entonces la lista está vacía. */
  function cargar(alCargar) {
    if (datos) return Promise.resolve(datos);
    if (!cargando) {
      cargando = leerDisco().then(function (d) { datos = d; cargando = null; if (alCargar) alCargar(); return d; });
    }
    return cargando;
  }

  function olvidar() { datos = null; cargando = null; }

  function hilos() { return datos ? datos.hilos : []; }

  function enComun(a, b) {
    return (a || []).some(function (m) { return m && (b || []).indexOf(m) !== -1; });
  }

  /* El registro de este correo: { hilo, por: 'id' | 'matricula' } o null. Por id primero (es este mismo hilo). */
  function delCorreo(d) {
    if (!d) return null;
    var lista = hilos(), i;
    for (i = 0; i < lista.length; i++) {
      if (lista[i].id && (lista[i].id === d.id || (d.respuestaDe && lista[i].id === d.respuestaDe))) return { hilo: lista[i], por: 'id' };
    }
    for (i = 0; i < lista.length; i++) {
      if (enComun(lista[i].matriculas, d.matriculas)) return { hilo: lista[i], por: 'matricula' };
    }
    return null;
  }

  /* Apunta (o suma) los asuntos creados desde este correo. `creados`: [{ nombre, persona }]. */
  function anotar(d, creados) {
    var dir = carpeta();
    if (!dir || !d || !d.id) return Promise.resolve();
    return ColaGuardado.poner(FICHERO, async function () {
      var actual = await leerDisco();
      var hilo = actual.hilos.filter(function (h) { return h.id === d.id; })[0];
      if (!hilo) {
        hilo = { id: d.id, matriculas: [], visto: 1, asuntos: [], por: App.E.usuario, el: ahora() };
        actual.hilos.push(hilo);
      }
      (Array.isArray(d.matriculas) ? d.matriculas : []).forEach(function (m) { if (m && hilo.matriculas.indexOf(m) === -1) hilo.matriculas.push(m); });
      hilo.visto = parseInt(d.mensajes, 10) || hilo.visto || 1;
      (creados || []).forEach(function (c) {
        var numero = window.Numeros ? Numeros.delNombreDeAsunto(c.nombre) : '';
        if (hilo.asuntos.some(function (x) { return x.nombre === c.nombre || (numero && x.numero === numero); })) return;
        hilo.asuntos.push({ nombre: c.nombre, numero: numero, persona: c.persona || '' });
      });
      await Carpetas.escribirTexto(dir, FICHERO, JSON.stringify({ hilos: actual.hilos }, null, 2));
      datos = actual;
    }).then(function () { if (window.Bandeja && Bandeja.escribirSeguidos) return Bandeja.escribirSeguidos(); });
  }

  /* Los registros que nombran este asunto (por su número, o por su nombre si no tiene). */
  function delAsunto(nombre) {
    var numero = window.Numeros ? Numeros.delNombreDeAsunto(nombre) : '';
    return hilos().filter(function (h) {
      return (h.asuntos || []).some(function (x) { return (numero && x.numero === numero) || x.nombre === nombre; });
    });
  }

  /* Para el fichero de seguidos del recolector (js/bandeja-huella.js, escribirSeguidos). */
  function paraSeguidos() {
    return hilos().map(function (h) { return { id: h.id, visto: h.visto || 1, asunto: '', matriculas: (h.matriculas || []).slice() }; });
  }

  return { cargar: cargar, olvidar: olvidar, hilos: hilos, delCorreo: delCorreo, anotar: anotar, delAsunto: delAsunto, paraSeguidos: paraSeguidos };
})();
window.BandejaAulaRegistro = BandejaAulaRegistro;
