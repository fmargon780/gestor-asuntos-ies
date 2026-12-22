/* ============================================================
   absentismo-envio.js — el envío del alumnado absentista: un PDF y un correo
   (fila 1048, docs/1048-ENVIO-DE-ABSENTISMO-EN-UN-PDF.md).

   - «Guardar PDF» del oficio de absentismo lleva detrás el informe de Séneca (`WordVisor.antesDeGuardarPdf`).
   - El oficio dice cuántos protocolos se adjuntan (hueco {{PROTOCOLOS ABSENTISMO}}).
   - Si después cambian los protocolos o el informe, la tarea del oficio lo dice en ámbar.
   - «Enviar correo» del oficio marca también los protocolos (`adjuntosDe`, desde js/papel-enviado.js).
   En la ficha del documento del oficio queda `absentismo: { protocolos, informe }` (`informe` solo tras guardar el PDF).
   ============================================================ */
var AbsentismoEnvio = (function () {

  var TAREA = 'Oficio con el listado de contacto';
  var SIN_INFORME = 'Todavía no has guardado el informe de Jefatura: el PDF saldrá solo con el oficio y el listado.';

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function esDelTipo(a) { return !!window.AbsentismoListado && AbsentismoListado.esDelTipo(a); }
  function esOficio(plantilla) { return !!plantilla && /^oficio-remision-absentismo/i.test(plantilla.fichero || ''); }

  function frase(k) {
    if (!k) return '';
    return k === 1 ? 'Se adjunta 1 protocolo de absentismo.' : 'Se adjuntan ' + k + ' protocolos de absentismo.';
  }

  /* Lo apuntado de un documento del asunto, recién leído del registro (la copia del asunto abierto puede ir por detrás). */
  function datosDe(a, numero) { return numero ? DocumentosDatos.de(((App.E.registro && App.E.registro.asuntos) || {})[a.nombre], numero) : null; }

  async function cuantos(a) { return window.AbsentismoProtocolos ? (await AbsentismoProtocolos.de(a)).length : 0; }
  async function informeDe(a) { return window.AbsentismoInforme ? AbsentismoInforme.ultimoInforme(a) : null; }

  /* El hueco del oficio (Plantillas.valoresDeAsunto). */
  async function poner(valores, a) {
    valores['protocolos absentismo'] = '';
    if (!esDelTipo(a) || !a.handle) return;
    try { valores['protocolos absentismo'] = frase(await cuantos(a)); }
    catch (e) { U.accesorio('No he podido contar los protocolos de absentismo', e); }
  }

  /* Antes de generar el oficio: sin informe, se avisa y se puede seguir. false = no generar. */
  async function antesDeGenerar(a, plantilla) {
    if (!esOficio(plantilla) || !esDelTipo(a)) return true;
    var informe;
    try { informe = await informeDe(a); } catch (e) { return true; }
    if (informe) return true;
    return !!(await U.preguntar('Sin informe de absentismo', '<p>' + SIN_INFORME + '</p>', 'Seguir'));
  }

  /* Generado el oficio: cuántos protocolos dice. */
  async function alGenerar(a, plantilla, numero) {
    if (!esOficio(plantilla) || !esDelTipo(a) || !numero) return;
    await DocumentosDatos.anotar(a.nombre, numero, { absentismo: { protocolos: await cuantos(a) } });
  }

  /* El informe detrás del oficio. Devuelve null si no es el oficio; si lo es, { blob, nota, motivo, despues }. */
  async function unirInforme(actual, blob) {
    var a = actual.asunto;
    if (!a || !esDelTipo(a)) return null;
    var numero = Documentos.leerNombre(actual.nombre, a.ficha).numero;
    var datos = datosDe(a, numero);
    if (!datos || !datos.absentismo) return null;
    var informe = await informeDe(a);
    var salida = { blob: blob, nota: '', motivo: '', despues: function () {
      return DocumentosDatos.anotar(a.nombre, numero, { absentismo: { protocolos: datos.absentismo.protocolos, informe: informe ? informe.numero : '' } });
    } };
    if (!informe) return salida;
    if (!/\.pdf$/i.test(informe.nombre)) { salida.motivo = 'no es un PDF'; return salida; }
    try {
      var bytes = new Uint8Array(await (await (await a.handle.getFileHandle(informe.nombre)).getFile()).arrayBuffer());
      if (PdfMargenes.pareceFirmado(bytes)) { salida.motivo = 'lleva firma electrónica'; return salida; }
      salida.blob = new Blob([await PdfHerramientas.unir([new Uint8Array(await blob.arrayBuffer()), bytes])], { type: 'application/pdf' });
      salida.nota = ' Lleva detrás el informe de absentismo.';
    } catch (e) { salida.motivo = 'está protegido o roto'; }
    return salida;
  }

  /* Los protocolos que acompañan al oficio en el correo: sus nombres de fichero. */
  async function adjuntosDe(a, nombre) {
    if (!esDelTipo(a) || !window.AbsentismoProtocolos) return [];
    var numero = window.Numeros ? Numeros.delNombreDeDocumento(nombre) : '';
    var datos = datosDe(a, numero);
    if (!datos || !datos.absentismo) return [];
    return (await AbsentismoProtocolos.de(a)).map(function (p) { return p.nombre; });
  }

  /* Las líneas ámbar de la tarea del oficio: lo que ya no cuadra del último oficio generado. */
  async function avisos(a) {
    var oficio = (await Carpetas.ficheros(a.handle)).map(function (f) {
      var numero = window.Numeros ? Numeros.delNombreDeDocumento(f.nombre) : '';
      return { nombre: f.nombre, numero: numero, datos: datosDe(a, numero) };
    }).filter(function (d) { return d.datos && d.datos.absentismo; })
      .sort(function (x, y) { return y.numero.localeCompare(x.numero) || (/\.pdf$/i.test(y.nombre) ? 1 : -1); });
    if (!oficio.length) return [];
    var numero = oficio[0].numero, datos = oficio[0].datos, lleva = datos.absentismo, salida = [];
    var hay = await cuantos(a);
    if (lleva.protocolos !== hay) {
      salida.push('El oficio dice ' + lleva.protocolos + (lleva.protocolos === 1 ? ' protocolo' : ' protocolos') + ' y ahora hay ' + hay + '. Genéralo de nuevo.');
    }
    if (lleva.informe !== undefined) {
      var informe = await informeDe(a);
      if (informe && informe.numero !== lleva.informe) salida.push('El informe guardado no es el que lleva el PDF del oficio. Vuelve a «Guardar PDF».');
    }
    if (!salida.length) return [];
    var cerrado = (datos.registros || []).length || datos.firmas;
    var pdf = oficio.filter(function (d) { return d.numero === numero && /\.pdf$/i.test(d.nombre); })[0];
    if (!cerrado && pdf) cerrado = PdfMargenes.pareceFirmado(new Uint8Array(await (await (await a.handle.getFileHandle(pdf.nombre)).getFile()).arrayBuffer()));
    if (cerrado) salida.push('El oficio ya está firmado o registrado: habría que repetirlo.');
    return salida;
  }

  function debajoHTML(g, a) {
    return n(g.texto) === n(TAREA) && esDelTipo(a) ? '<div class="abs-envio"></div>' : '';
  }

  async function pintar(caja, a) {
    try {
      var lineas = await avisos(a);
      caja.innerHTML = lineas.map(function (t) { return '<div class="aviso aviso-ambar abs-cuadra">' + esc(t) + '</div>'; }).join('');
    } catch (e) { U.accesorio('No he podido mirar si el oficio de absentismo sigue cuadrando', e); }
  }

  function enganchar(el, a) {
    var caja = el.querySelector('.abs-envio');
    if (caja) pintar(caja, a);
  }

  function refrescar(a) {
    Array.prototype.forEach.call(document.querySelectorAll('.abs-envio'), function (caja) { pintar(caja, a); });
  }

  if (window.WordVisor) WordVisor.antesDeGuardarPdf.push(unirInforme);

  return { TAREA: TAREA, SIN_INFORME: SIN_INFORME, esOficio: esOficio, frase: frase, poner: poner, antesDeGenerar: antesDeGenerar,
    alGenerar: alGenerar, unirInforme: unirInforme, adjuntosDe: adjuntosDe, avisos: avisos, debajoHTML: debajoHTML, enganchar: enganchar,
    refrescar: refrescar };
})();
window.AbsentismoEnvio = AbsentismoEnvio;
