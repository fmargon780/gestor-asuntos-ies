/* ============================================================
   grupo-firmas.js — los PDF firmados que vuelven de Séneca a un asunto de grupo (fila 972, docs/972-FIRMAS-DE-UN-GRUPO.md).

   Cada PDF de un trabajo en bloque lleva escrita su referencia («Ref. D26-01234», js/grupo-generar.js). Un PDF con firma digital que llega
   a la carpeta con otro nombre y SIN sello de registro (con sello lo coloca js/grupo-registro.js, que además anota sus firmas) se mira
   así: si trae una sola referencia que cuadra con un documento generado de una persona del grupo, ocupa el nombre de ese documento (el original
   se aparta a «Versiones previas», como al guardar un firmado encima) y sus firmas se apuntan en el documento
   (`DocumentosFirmados.anotarFirmas`, que es lo que cuenta la tarea «Poner a la firma» del grupo, js/tarea-de-grupo-firma.js).
   Sin referencia, o si no cuadra, no se toca: sigue el aviso de siempre de la ficha («Este papel lleva firma digital…»).
   Una sola nota para todos los que llegan; nunca dos pasadas a la vez; no en solo consulta ni con un guardado en marcha.
   ============================================================ */
var GrupoFirmas = (function () {

  var corriendo = {}, mirados = {};   /* mirados: asunto|nombre|tamaño → ya se miró */

  function fichaDe(a) {
    var viva = a && window.App && App.E && App.E.registro && App.E.registro.asuntos && App.E.registro.asuntos[a.nombre];
    return viva || (a && a.ficha) || {};
  }
  function sinExtension(n) { var p = n.lastIndexOf('.'); return p === -1 ? n : n.slice(0, p); }
  function extensionCon(n) { var p = n.lastIndexOf('.'); return p === -1 ? '' : n.slice(p); }

  /* El documento de la aplicación de este asunto con esa referencia, de una persona del grupo, que sigue en la carpeta (mejor su PDF). '' si no cuadra. */
  function originalDe(a, ref, lista) {
    var f = fichaDe(a), doc = (f.documentos || {})[ref];
    if (!doc || !doc.generadoDe || doc.generadoDe === 'informe-actividad') return '';
    var partes = String(doc.generadoDe).split('|'), nombre = partes.slice(2).join('|');
    if (!(f.relacionados || []).some(function (r) { return r.categoria === partes[1] && r.nombre === nombre; })) return '';
    var cand = lista.map(function (x) { return x.nombre; }).filter(function (n) { return n.indexOf(ref) !== -1 && Documentos.pareceDeLaAplicacion(n); });
    return cand.filter(function (n) { return /\.pdf$/i.test(n); })[0] || cand[0] || '';
  }

  /* El firmado ocupa el nombre del original; el original queda apartado («… SIN FIRMAR»). Devuelve el nombre final. */
  async function ocupar(a, firmado, original, previas) {
    var caso = previas > 0 ? 'masFirmas' : 'firmado';
    var nombres = (await Carpetas.ficheros(a.handle)).map(function (x) { return x.nombre; }).filter(function (n) { return n !== firmado; });
    var conservado = RegistroSellado.nombreLibreEntre(nombres, sinExtension(original) + DocumentosFirmados.sufijoDelAnterior(caso, previas) + extensionCon(original));
    var final = sinExtension(original) + extensionCon(firmado);
    await Carpetas.renombrarFichero(a.handle, original, conservado);
    var enPrevias = false;
    if (window.VersionesPrevias) { try { await VersionesPrevias.mover(a.handle, conservado); enPrevias = true; } catch (e) { enPrevias = false; } }
    if (final !== firmado) await Carpetas.renombrarFichero(a.handle, firmado, final);
    if (window.VersionesPrevias) await VersionesPrevias.ordenarTrasCambio(a.handle);
    if (!(await Carpetas.existeFichero(a.handle, final))) {
      if (enPrevias) { try { await VersionesPrevias.sacar(a.handle, conservado); } catch (e5) { /* queda donde está */ } }
      throw new Error('el documento firmado no ha quedado en la carpeta; he dejado el original donde estaba');
    }
    return final;
  }

  /* Mira la carpeta y coloca los firmados sin sello que cuadran. Devuelve cuántos ha colocado. */
  async function revisar(a) {
    if (!a || !a.handle || corriendo[a.nombre] || !window.DocumentosFirmados || !window.GrupoRegistro || !window.RegistroSellado) return 0;
    if (!(window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a))) return 0;
    if (window.SoloConsulta && SoloConsulta.activo()) return 0;
    if (window.ColaGuardado && ColaGuardado.hayGuardado()) return 0;
    if (window.Presencia && Presencia.ocupantePor && Presencia.ocupantePor(a.nombre)) return 0;
    var docs = fichaDe(a).documentos || {};
    if (!Object.keys(docs).some(function (n) { return docs[n] && docs[n].generadoDe; })) return 0;
    corriendo[a.nombre] = true;
    var colocados = 0;
    try {
      var lista = await Carpetas.ficheros(a.handle);
      var pdfs = lista.filter(function (f) { return /\.pdf$/i.test(f.nombre) && !(window.IndiceExpediente && IndiceExpediente.es(f.nombre)) && !Documentos.pareceDeLaAplicacion(f.nombre); });
      for (var i = 0; i < pdfs.length; i++) {
        var f = pdfs[i], fichero = await f.handle.getFile(), k = a.nombre + '|' + f.nombre + '|' + fichero.size;
        if (mirados[k]) continue;
        mirados[k] = true;
        var sello = null;
        try { sello = window.RegistroLector ? await RegistroLector.leerSello(fichero) : null; } catch (e1) { sello = null; }
        if (sello) continue;   /* con sello entra por js/grupo-registro.js */
        var firmas = await DocumentosFirmados.contar(fichero);
        if (!(firmas > 0)) continue;
        var info = await GrupoRegistro.referenciasDe(a, { nombre: f.nombre }, lista);
        if (!info || !info.ref) continue;
        var original = originalDe(a, info.ref, lista);
        if (!original) { delete mirados[k]; continue; }
        var previas = Math.max(await DocumentosFirmados.contarEn(a.handle, original), Number((docs[info.ref] || {}).firmas) || 0);
        var final = await ocupar(a, f.nombre, original, previas);
        await DocumentosFirmados.anotarFirmas(a, final, firmas, false);
        colocados++;
        lista = await Carpetas.ficheros(a.handle);
      }
      if (colocados) {
        var texto = colocados === 1 ? 'Ha vuelto firmado 1 documento del grupo' : 'Han vuelto firmados ' + colocados + ' documentos del grupo';
        if (window.RegistroAsunto) await RegistroAsunto.auto(a, texto);
        U.aviso(texto + '.', 'bueno');
      }
    } catch (e) { U.accesorio('No he podido colocar los documentos firmados del grupo', e); }
    finally { corriendo[a.nombre] = false; }
    return colocados;
  }

  return { revisar: revisar, _interno: { originalDe: originalDe, reiniciar: function () { mirados = {}; } } };
})();
window.GrupoFirmas = GrupoFirmas;
