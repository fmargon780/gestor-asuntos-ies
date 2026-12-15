/* ============================================================
   tarea-de-grupo-firma.js — «Poner a la firma» en un asunto de grupo (fila 972, docs/972-FIRMAS-DE-UN-GRUPO.md; tema 969).

   En un asunto de grupo la tarea de poner a la firma se hace UNA SOLA VEZ para todo el grupo y trata todos los documentos de su
   plantilla (`delTipo`, js/tarea-de-grupo.js: el documento exacto): el botón no pregunta cuál. Aquí:
     - `situacion`: la cuenta «llegados N de M» (la misma forma que las demás tareas de grupo, js/tarea-de-grupo.js). M son las personas
       que tienen ese documento generado (el último de cada una; sin documento, o con «No le toca», no cuentan; un documento a la papelera
       deja de estar en la carpeta y no cuenta). Un documento está «llegado» cuando trae las firmas que pide la tarea (una o dos);
       si trae menos, la persona sigue en «Faltan» con «falta 1 de 2 firmas». Las firmas de cada documento son `ficha.documentos[n].firmas`
       (las anota js/grupo-firmas.js, o js/grupo-registro.js junto al sello);
     - `ponerAFirma`: el botón. Deja la tarea esperando a quien firma (una sola espera, un solo «Reclamar» para el grupo);
     - `sincronizar`: la tarea queda hecha cuando han llegado todos (y deja de esperar) y vuelve a sin hacer, esperando otra vez, si aparece
       un documento nuevo de la plantilla; desmarcada a mano no se vuelve a marcar sola hasta que cambie la cuenta (`sinMarcaSola` «g|N»).
   ============================================================ */
var TareaGrupoFirma = (function () {

  function editar(a, h, hacer) { return Hitos._guionInterno.editarHito(a.nombre, h.id, hacer); }

  /* Cuántas firmas pide la tarea: una o dos (visto bueno). Función pura salvo lo que lee de la ayuda. */
  function pide(g) {
    try { return Math.max(1, Number(TareaPapel.firmasNecesarias(AyudasTarea.recorridoDe(g), g.papelDoc || {})) || 1); } catch (e) { return 1; }
  }

  function faltan(n, total) { return (n === 1 ? 'falta 1' : 'faltan ' + n) + ' de ' + total + ' firmas'; }

  /* La cuenta: { personas: [{ clave, categoria, nombre, estado: hecho|falta|noToca|sinDoc, nota }], hechas, total, pide }. `est` es lo leído de la carpeta. */
  function situacion(a, g, est, marcas) {
    var p = pide(g), tr = TareaGrupo.trabajosDe(est, g);
    var personas = est.personas.map(function (per) {
      var k = TareaGrupo.clave(per), mk = marcas[k], h = null, estado, nota = '';
      tr.forEach(function (t) {
        var x = per.hechos[t.clave];
        if (x && x.generado && (!h || String(x.generado.numero) > String(h.generado.numero))) h = x;
      });
      if (mk && mk.tipo === 'noToca') { estado = 'noToca'; nota = mk.nota || ''; }
      else if (!h) estado = 'sinDoc';
      else if ((h.firmas || 0) >= p) estado = 'hecho';
      else { estado = 'falta'; if ((h.firmas || 0) > 0) nota = faltan(p - h.firmas, p); }
      return { clave: k, categoria: per.categoria, nombre: per.nombre, estado: estado, nota: nota, sinCorreo: false };
    });
    var cuentan = personas.filter(function (x) { return x.estado === 'hecho' || x.estado === 'falta'; });
    return { personas: personas, total: cuentan.length, hechas: cuentan.filter(function (x) { return x.estado === 'hecho'; }).length, pide: p };
  }

  /* El botón «Poner a la firma»: una sola vez para el grupo, sin preguntar cuál de los documentos. */
  async function ponerAFirma(a, h, g, boton, guardar, s) {
    if (!s.total) { U.aviso('Primero hay que generar los documentos para el grupo.', 'ambar'); return; }
    if (s.hechas === s.total) { U.aviso('Ya han llegado todos firmados.', 'bueno'); return; }
    var ay = AyudasTarea.efectiva(g), gp = Object.assign({}, g, { papel: (ay && ay.doc) || '' });
    var elegido = ay.quien && ay.quien !== AyudasTarea.CADA ? ay.quien : await TareaPapelFirmante.preguntar(gp);
    if (elegido === null) return;
    guardar(boton, 'poner los documentos a la firma', async function () {
      var nombre = TareaPapel.nombreDeFirma(elegido), dia = TareaPapel.diaPropuesto();
      await editar(a, h, function (hito) {
        hito.guionHecho = hito.guionHecho || {};
        var e = hito.guionHecho[g.id] = hito.guionHecho[g.id] || {};
        e.papelDoc = e.papelDoc || {};
        e.papelDoc.firmaElegida = String(elegido);
        e.espera = { quien: 'firma', nombre: nombre, paso: 'firmado', desde: U.hoyIso(), volver: dia };
      });
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Documentos puestos a la firma de ' + nombre + ' (' + (s.total - s.hechas) + ' de ' + s.total + '): ' + g.texto);
      if (window.TareaEspera) await TareaEspera.avisar();
    });
  }

  async function quitarEspera(a, h, g) {
    await editar(a, h, function (x) { var e = (x.guionHecho || {})[g.id]; if (e) delete e.espera; });
  }

  /* Pone la tarea hecha cuando han llegado todos; la deja sin hacer, esperando otra vez, si aparece un documento nuevo. true si cambió algo. */
  async function sincronizar(a, h, g, s) {
    if (!g.hecho && g.sinMarcaSola && String(g.sinMarcaSola).indexOf('g|') === 0) {
      if (g.sinMarcaSola === 'g|' + s.hechas) return false;   /* desmarcada a mano: no se vuelve a marcar con la misma cuenta */
      await editar(a, h, function (x) { var e = (x.guionHecho || {})[g.id]; if (e) delete e.sinMarcaSola; });
    }
    if (!g.hecho && !g.noaplica && s.total > 0 && s.hechas === s.total) {
      if (g.espera) await quitarEspera(a, h, g);
      var hoy = U.hoyIso();
      await Hitos.marcarConDatos(a.nombre, h.id, g.id, { fecha: hoy, grupo: true, personas: s.hechas,
        texto: 'Han llegado los ' + s.hechas + ' firmados · ' + TareaGrupo.fechaLarga(hoy) + ' · ' + TareaGrupo.quien() });
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: han llegado firmados los ' + s.hechas + ' documentos del grupo');
      if (window.PorLiquidar) await PorLiquidar.alMarcarTarea(a, h, g, true);
      return true;
    }
    if (g.hecho && g.hechoCon && g.hechoCon.grupo && s.hechas < s.total) {
      var nuevo = s.personas.filter(function (x) { return x.estado === 'falta' && !x.nota; })[0] || s.personas.filter(function (x) { return x.estado === 'falta'; })[0];
      await Hitos.deshacerGuion(a.nombre, h.id, g.id);
      var nombre = ((g.espera && g.espera.nombre) || TareaPapel.nombreDeFirma((g.papelDoc || {}).firmaElegida || (g.ayuda && g.ayuda.quien) || 'Dirección')), dia = TareaPapel.diaPropuesto();
      await editar(a, h, function (x) {
        x.guionHecho = x.guionHecho || {};
        var e = x.guionHecho[g.id] = x.guionHecho[g.id] || {};
        e.espera = { quien: 'firma', nombre: nombre, paso: 'firmado', desde: U.hoyIso(), volver: dia };
      });
      var texto = 'Ha aparecido un documento nuevo' + (nuevo ? ' de ' + TareaGrupoPintar.nombreLimpio(nuevo) : '') + ': la firma vuelve a esperar';
      if (window.RegistroAsunto) await RegistroAsunto.auto(a, 'Tarea «' + g.texto + '»: ' + texto + ' (' + s.hechas + ' de ' + s.total + ')');
      U.aviso(texto + '.', 'bueno');
      if (window.TareaEspera) await TareaEspera.avisar();
      return true;
    }
    return false;
  }

  return { situacion: situacion, ponerAFirma: ponerAFirma, sincronizar: sincronizar, pide: pide };
})();
window.TareaGrupoFirma = TareaGrupoFirma;
