/* ============================================================
   demo/datos-completar-guia.js — lo que necesita la fila 1021 (docs/1021-COMPLETAR-LA-GUIA-DESDE-EL-ASUNTO.md) en la copia de
   pruebas, solo con `?demo=1&auto=1&completar=1`: el tipo «TRÁMITE DE LA GUÍA» (alumnado, «Sin hitos») con una lista de tareas
   (una con «Cómo se hace», una con «Después se espera a: Familia», un rótulo con dos tareas debajo y otra tarea suelta) y un
   asunto abierto suyo con su lista ya creada. Todo inventado. `Demo.completarGuia.construir({ crearTipoConGuia, crearAsunto, hace })`
   lo llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  function pedido() { return /(?:^|[?&])completar=1(?:&|$)/.test(location.search); }

  async function construir(o) {
    if (!pedido()) return;
    var guion = [
      { id: 'cg-1', texto: 'Recibir la petición', comoSeHace: 'Mirar el registro de entrada y apuntar quién la trae.' },
      { id: 'cg-r1', texto: 'Al resolverla', rotulo: true },
      { id: 'cg-2', texto: 'Enviar la respuesta', esperaA: 'tutor' },
      { id: 'cg-3', texto: 'Anotar la fecha de envío' },
      { id: 'cg-4', texto: 'Archivar' }
    ];
    var tipo = await o.crearTipoConGuia('TRÁMITE DE LA GUÍA', 'ALUMNADO', [
      { id: 'cg-0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }
    ], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var clave = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Moya Ruiz, Elena', id: '2100091' }), o.hace(2), { abiertoEl: o.hace(2) + 'T09:00:00.000Z' });
    if (clave && window.Hitos && Hitos.crearDesdeGuia) await Hitos.crearDesdeGuia(clave, tipo.tipo);
  }

  window.Demo = window.Demo || {};
  window.Demo.completarGuia = { construir: construir };
})();
