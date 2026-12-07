/* ============================================================
   demo/datos-guia-propuesta.js — lo que necesita «Guía propuesta por Claude» (fila 858, docs/858-GUIA-PROPUESTA-POR-CLAUDE.md)
   en la copia de pruebas: cuatro tipos de asunto (los dos primeros, de la fila 858; los otros dos, de la 899, para ver los pasos de cada tarea), uno SIN guía («CERTIFICADO DE CONVIVENCIA») y otro CON hitos («AUSENCIA JUSTIFICADA», dos
   hitos y sin la casilla «Sin hitos»), cada uno con su propuesta de `datos-biblioteca/guias-propuestas-demo.json` (en la demostración no
   se lee el fichero real). La del primero trae rótulos, papeles, un «Solo si» sobre un dato nuevo, un tipo de documento nuevo y un recorrido
   nuevo. Todo inventado. `Demo.guiaPropuesta.construir({ crearTipoConGuia })` lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  /* Fila 899: las plantillas que el centro de la demostración ya tiene para los pasos de cada tarea (la propuesta trae el resto). Los Word son
     los de `plantillas/` de la app: «Ver el texto» los lee de allí si `_GESTOR/PLANTILLAS` no los tiene. */
  async function plantillas() {
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.documentos = a.documentos || []; a.lista = a.lista || [];
      a.documentos.push(
        { id: 'pd-demo-gp-justificante', tipo: 'CERTIFICADO DE CONVIVENCIA', categoria: 'ALUMNADO', nombre: 'Justificante de entrega del certificado', fichero: 'citacion-familia.docx',
          tipoDocumento: 'JUSTIFICANTE DE ENTREGA', texto: '', firmante: 'secretaria', vistoBueno: '' },
        { id: 'pd-demo-gp-citacion', tipo: 'CITACION POR FALTAS', categoria: 'ALUMNADO', nombre: 'Citación del centro', fichero: 'citacion-familia.docx',
          tipoDocumento: 'CITACION', texto: '', firmante: 'jefatura-estudios', vistoBueno: 'direccion' });
      a.lista.push(
        { id: 'pl-demo-gp-envio', tipo: 'CITACION POR FALTAS', categoria: 'ALUMNADO', nombre: 'Envío de la citación', adjuntar: 'CITACION', para: ['legales'], copia: ['tutor'], saludo: 'Buenas:',
          texto: 'Les enviamos adjunta la citación para hablar de la asistencia a clase de {{NOMBRE NATURAL}}.' },
        { id: 'pl-demo-gp-recordatorio', tipo: 'CITACION POR FALTAS', categoria: 'ALUMNADO', nombre: 'Recordatorio de la reunión', adjuntar: 'CITACION', para: ['legales'], saludo: 'Buenas:',
          texto: 'Les recordamos la reunión a la que les hemos citado en el centro.' });
      return a;
    });
  }

  /* Fila 900: los tipos con propuesta que la demostración aún no tiene (los crea, sin guía) y, para cada papel de sus tareas, las plantillas
     de Word (si se genera) y de correo (si se envía por correo) que no tenga, con textos cortos inventados. Es la misma pieza que calcula los pasos
     (`GuiaPropuestaPasos`): lo que ella echaría en falta, se pone. Los tipos que se tocan así se apuntan en `inventadas` (la ventana lo avisa). */
  var inventadas = {};

  async function propuestasReales(o) {
    var lista = [];
    try { lista = GuiaPropuesta._normalizar(await App.leerFicheroDeLaApp('datos-biblioteca/guias-propuestas.json', 'json')); } catch (e) { lista = []; }   /* sin fichero, la demostración arranca igual */
    for (var i = 0; i < lista.length; i++) {
      var p = lista[i];
      try {
        if (!(App.E.tipos || []).some(function (t) { return t.tipo === p.tipo; })) { await o.crearTipoConGuia(p.tipo, p.clase || 'ALUMNADO', [], null); inventadas[p.tipo] = true; }
        var tipo = App.E.tipos.filter(function (t) { return t.tipo === p.tipo; })[0], ctx = await GuiaPropuestaPasos.contexto(p), docs = [], correos = [], vistos = {};
        GuiaPropuesta.tareasDe(p).forEach(function (g) {
          if (!g.papel || vistos[g.papel]) return;
          vistos[g.papel] = true;
          var r = GuiaPropuestaPasos.recorridoDe(p, g.papel).r;
          if (!r) return;
          var tienePalabra = function (l, campo) { return l.some(function (x) { return U.normalizar(x[campo]) === U.normalizar(g.papel); }); };
          if (!r.entra && !tienePalabra(ctx.documentos, 'tipoDocumento'))
            docs.push({ id: Plantillas.idNuevoDocumento(), tipo: p.tipo, categoria: tipo.categoria, nombre: 'Plantilla de ' + g.papel, fichero: 'citacion-familia.docx', tipoDocumento: g.papel, texto: '', firmante: '', vistoBueno: '' });
          if (r.envia && TareaPapel.viaEsCorreo(r.via) && !tienePalabra(ctx.correos, 'adjuntar'))
            correos.push({ id: Plantillas.idNuevo(), tipo: p.tipo, categoria: tipo.categoria, nombre: 'Envío de ' + g.papel, adjuntar: g.papel, para: ['legales'], saludo: 'Buenas:', texto: 'Les enviamos adjunto el documento «' + g.papel + '».' });
        });
        if (docs.length || correos.length) {
          await Plantillas.guardar(App.E.gestor, function (a) { a.documentos = (a.documentos || []).concat(docs); a.lista = (a.lista || []).concat(correos); return a; });
          inventadas[p.tipo] = true;
        }
      } catch (e) { console.warn('demo guía propuesta real', p.tipo, e); }
    }
  }

  async function construir(o) {
    await o.crearTipoConGuia('CERTIFICADO DE CONVIVENCIA', 'ALUMNADO', [], null);
    await o.crearTipoConGuia('AUSENCIA JUSTIFICADA', 'ALUMNADO', [
      { titulo: 'Recibir el justificante', cuerpo: '<p>Anota cuándo llega.</p>', responsable: 'yo' },
      { titulo: 'Comprobar el motivo', cuerpo: '<p>Con el protocolo de absentismo.</p>', responsable: 'yo' }
    ], null);
    await o.crearTipoConGuia('CITACION POR FALTAS', 'ALUMNADO', [], null);   /* fila 899: Word con firmante y correo que ya están, correo que cambia y plantillas de la biblioteca */
    await o.crearTipoConGuia('AVISO A LA FAMILIA', 'ALUMNADO', [], null);   /* fila 899: un papel que se envía sin plantilla de Word ni de correo: «Falta» */
    await plantillas();
    await propuestasReales(o);   /* fila 900 */
  }

  window.Demo = window.Demo || {};
  window.Demo.guiaPropuesta = { construir: construir, inventada: function (tipo) { return !!inventadas[tipo]; } };
})();
