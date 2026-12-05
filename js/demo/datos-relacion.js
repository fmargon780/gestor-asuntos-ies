/* ============================================================
   demo/datos-relacion.js — lo que necesita la fila 806 (docs/806-RELACION-DEL-GRUPO-PARA-FIRMAR.md)
   en la copia de pruebas, solo con `?demo=1&auto=1&relacion=1`:
     - un asunto de grupo, «GRUPO Huelga de alumnado», con alumnado de cinco unidades (1º A, 2º B, 3º A, 1º Bach A y 2º Bach B, dos de
       ellas con dos personas) y dos personas sin unidad (una del personal y un alumno que no está en el listado), para ver las
       páginas por unidad y la última, «Sin unidad»;
     - la plantilla «Relación del grupo para firmar», puesta por js/relacion-grupo.js al acabar de montar.
   Sin el parámetro este fichero no hace nada (así no se mueven los recuentos de las demás pruebas). Todo inventado.
   `Demo.relacion.construir({ tipo, crearAsunto, hace })` y `Demo.relacion.alAcabar()` los llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  function pedido() { return /(?:^|[?&])relacion=1(?:&|$)/.test(location.search); }

  var ALUMNOS = [
    ['Ibarra Nieto, Sara', '2100010'], ['Gallardo Reyes, Vera', '2100008'], ['Herrera Lozano, Diego', '2100009'],
    ['Castro Reina, Noa', '2100004'], ['Lara Quintero, Bruno', '2100013'], ['Aguilar Ponce, Marina', '2100001']
  ];

  async function construir(o) {
    if (!pedido() || !o || !o.tipo) return;
    var personas = ALUMNOS.map(function (a) { return { categoria: 'ALUMNADO', nombre: Nombres.terceroAlumno({ nombre: a[0], id: a[1] }) }; });
    /* Sin unidad: una persona del personal y un alumno que no está en el listado. */
    var personal = [];
    try { personal = (await Datos.cargar(App.E.datos, 'PERSONAL')).lista || []; } catch (e) { personal = []; }
    if (personal[0]) personas.push({ categoria: 'PERSONAL', nombre: personal[0].nombre });
    personas.push({ categoria: 'ALUMNADO', nombre: Nombres.terceroAlumno({ nombre: 'Sinlistado Pérez, Aitor', id: '2199999' }) });
    var nombreGrupo = 'Huelga de alumnado';
    await o.crearAsunto(o.tipo, 'OTROS', 'GRUPO ' + nombreGrupo, o.hace(2), {
      abiertoEl: o.hace(2) + 'T09:00:00.000Z',
      datos: { grupo: { nombre: nombreGrupo, origen: 'mano', creado: o.hace(2) + 'T09:00:00.000Z' }, relacionados: personas }
    });
  }

  /* Ya montado todo lo demás: la plantilla de Word. */
  async function alAcabar() {
    if (!pedido() || !window.RelacionGrupo) return;
    var r = null;
    for (var i = 0; i < 40 && !r; i++) {   /* la pasada espera a que no haya un guardado en marcha */
      r = await RelacionGrupo.pasada({ forzar: true });
      if (!r) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
  }

  window.Demo = window.Demo || {};
  window.Demo.relacion = { construir: construir, alAcabar: alAcabar };
})();
