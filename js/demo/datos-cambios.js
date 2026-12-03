/* ============================================================
   demo/datos-cambios.js — cambios hechos en los asuntos para repasarlos en la guía (fila 824,
   docs/824-CAMBIOS-DE-LOS-ASUNTOS-A-REPASAR.md), en la copia de pruebas con `?aula=1`:
   en el tipo «EXPULSIÓN AULA CONVICENCIA» (sin hitos), uno de cada clase, y una tarea añadida igual en dos asuntos.
   Todo inventado. `Demo.cambios.sembrar(tipo, asuntos)` lo llama js/demo/datos-aula.js.
   ============================================================ */
(function () {
  'use strict';

  async function sembrar(tipo, asuntos) {
    try {
      var guia = (GuiasDelCentro.pasosDe(tipo).filter(function (p) { return p.listaDeTareas; })[0] || { guion: [] }).guion.filter(function (g) { return !g.rotulo && !g.pregunta; });
      var campos = await Campos.leer(App.E.gestor);
      var nombre = 'Fecha de la ausencia';
      var propio = (campos.propios || []).filter(function (p) { return p.nombre === nombre; })[0];
      if (!propio) {
        propio = { id: 'p' + Date.now().toString(36) + 'cam', nombre: nombre, clase: 'fecha' };
        await Campos.guardarPropios(App.E.gestor, function (lista) { lista.push(propio); return lista; });
      }
      var docs = ((window.Plantillas && Plantillas.enMemoria() && Plantillas.enMemoria().documentos) || [])[0];
      var base = { tipo: tipo, quien: 'Diego', dia: U.hoyIso() };
      var n = 0;
      function c(clase, asunto, mas) { return Object.assign({ id: 'cad' + (++n), clase: clase, asunto: asunto }, base, mas); }
      var lista = [
        c('tarea-anadida', asuntos[0], { tarea: 'x1', despues: 'Pedir el informe del orientador' }),
        c('tarea-anadida', asuntos[1], { tarea: 'x2', despues: 'Pedir el informe del orientador' })
      ];
      if (guia[0]) lista.push(c('frase-cambiada', asuntos[0], { tarea: 'x3', origen: guia[0].id, antes: guia[0].texto, despues: guia[0].texto + ' y comprobarlo' }));
      if (guia[1]) lista.push(c('tarea-borrada', asuntos[1], { tarea: 'x4', origen: guia[1].id, antes: guia[1].texto }));
      lista.push(c('dato-anadido', asuntos[0], { clave: Campos.claveDeCampo({ origen: 'propio', id: propio.id }), despues: nombre, entrada: { origen: 'propio', id: propio.id, obligatorio: false, enNombre: false } }));
      if (docs) lista.push(c('plantilla-usada', asuntos[1], { clave: docs.id, despues: docs.nombre }));
      await Copias.guardar(App.E.gestor, 'cambios-asuntos.json', { cambios: lista });
    } catch (e) { /* la demostración sale igual, sin cambios que repasar */ }
  }

  window.Demo = window.Demo || {};
  window.Demo.cambios = { sembrar: sembrar };
})();
