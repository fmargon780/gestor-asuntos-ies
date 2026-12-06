/* ============================================================
   demo/datos-plazo-conservacion.js — lo que necesita «El plazo para conservar un asunto cerrado empieza cuando termina
   el trámite» (fila 845, docs/845-PLAZO-DESDE-EL-FIN-DEL-TRAMITE.md) en la copia de pruebas, todo inventado:
     - «PLAZO CON TABLA» (4 años, tabla «TV 23») y «PLAZO SIN TABLA» (4 años, sin tabla de valoración);
     - cuatro asuntos cerrados, dos de cada tipo, con su `_ficha.json` (SIN «Fin del trámite» a propósito: lo pone la
       pasada de fondo, `js/conservacion-fin-tramite-pasada.js`):
         · CON TABLA, cerrado hace 3 años, con un papel enviado y un registro de hace 5 años: su fin del trámite es el
           del último envío o registro (hace 5 años) y, contado desde el cierre, aún no habría cumplido;
         · CON TABLA, cerrado hace 5 años y sin ningún documento con fecha: su fin del trámite es el día del cierre;
         · CON TABLA, cerrado hace 1 año: no ha cumplido;
         · SIN TABLA, cerrado hace 6 años: con años pero sin tabla no avisa nunca.
   Solo con `?demo=1&auto=1&plazo=1` (si no, Ajustes › Problemas tendría una tarjeta de más para las demás pruebas).
   `Demo.plazoConservacion.construir({ crearTipoConGuia, hace })` y `alAcabar()` los llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var CON = 'PLAZO CON TABLA', SIN = 'PLAZO SIN TABLA';

  function haceAnios(n, dias) {
    var d = new Date(Date.now() - (dias || 0) * 86400000);
    d.setFullYear(d.getFullYear() - n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  async function archivado(tipo, persona, id, cerrado, documentos) {
    var tercero = Nombres.terceroAlumno({ nombre: persona, id: id });
    var nombre = Nombres.montarAsunto({
      fecha: cerrado, tipo: tipo, categoria: 'ALUMNADO', curso: '', grupo: '', campos: [], descripcion: '', tercero: tercero, numero: ''
    }).nombre;
    var carpetaPersona = await Carpetas.bajar(App.E.archivo, ['ALUMNADO', tercero], true);
    var carpeta = await Carpetas.crear(carpetaPersona, nombre);
    await Carpetas.escribirTexto(carpeta, 'Documento del trámite.txt', 'Documento de prueba.');
    var ficha = { estado: 'cerrado', tipo: tipo, categoria: 'ALUMNADO', tercero: tercero, abiertoEl: cerrado + 'T09:00:00.000Z', cerradoEl: cerrado + 'T12:00:00.000Z', notas: [] };
    if (documentos) ficha.documentos = documentos;
    await FichaArchivo.escribir(carpeta, ficha);
    return nombre;
  }

  function pedida() { return /(^|[?&])plazo=1(&|$)/.test(location.search); }

  async function construir(o) {
    if (!pedida()) return {};
    var hecho = { nombres: [] };
    var con = await o.crearTipoConGuia(CON, 'ALUMNADO', [{ titulo: 'Tramitar', cuerpo: '', opciones: [] }], null);
    var sin = await o.crearTipoConGuia(SIN, 'ALUMNADO', [{ titulo: 'Tramitar', cuerpo: '', opciones: [] }], null);
    con.conservarAnios = 4; con.tablaValoracion = 'TV 23';
    sin.conservarAnios = 4;
    await App.guardarTipos();
    var cinco = haceAnios(5, 20), tres = haceAnios(3);
    hecho.nombres.push(await archivado(CON, 'Prieto Sanz, Lidia', '2100901', tres, {
      'D26-90001': { tipo: 'RESOLUCION', fecha: haceAnios(5, 40), registros: [{ ano: 2021, sentido: 'S', modo: 'M', numero: '0101', codigo: '21SM0101', fecha: cinco }],
        enviado: { a: 'la familia', cuando: cinco, via: 'en mano', quien: 'Demo', aMano: true } }
    }));
    hecho.nombres.push(await archivado(CON, 'Toledo Vega, Marcos', '2100902', haceAnios(5, 10), null));
    hecho.nombres.push(await archivado(CON, 'Alba Cruz, Irene', '2100903', haceAnios(1), null));
    hecho.nombres.push(await archivado(SIN, 'Garrido Mena, Pablo', '2100904', haceAnios(6), null));
    if (window.IndiceArchivo) await IndiceArchivo.guardar(await IndiceArchivo.construir());
    return hecho;
  }

  window.Demo = window.Demo || {};
  /* Ya recargado el Gestor, la pasada de fondo pone el «Fin del trámite» a los cuatro (el índice ya existe). */
  async function alAcabar() {
    if (!pedida() || !window.FinTramitePasada) return;
    try { window.localStorage.removeItem(FinTramitePasada.CLAVE); } catch (e) { /* sin memoria */ }
    await FinTramitePasada.pasar();
  }

  window.Demo.plazoConservacion = { construir: construir, alAcabar: alAcabar };
})();
