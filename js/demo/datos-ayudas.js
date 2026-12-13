/* ============================================================
   demo/datos-ayudas.js — la tarea con su ayuda (fila 923, docs/923-LA-TAREA-CON-SU-AYUDA.md) en la copia de pruebas con `?aula=1`:
   el tipo «CERT. MATRICULA LISTA» (alumnado, lista de tareas) con las cinco tareas de la fila, cada una con su ayuda
   (Solicitud: llamar · Emisión: añadir uno hecho fuera · Firma: Dirección · Registro de salida · Envío: «Se elige en cada asunto»),
   una tarea sin ayuda y otra con una respuesta sin contestar; y un asunto con su certificado ya añadido. Fila 925: «CERT. MATRICULA CASOS»,
   con los dos casos del certificado («Clase de certificado»: Normal o Con horario) y un asunto «Normal».
   Todo inventado. `Demo.ayudas.construir(o)` lo llama js/demo/datos-aula.js.
   ============================================================ */
(function () {
  'use strict';

  var TIPO = 'CERT. MATRICULA LISTA';   /* «CERT. MATRICULA» ya existe en la demostración, con hitos */

  async function construir(o) {
    var CADA = window.AyudasTarea ? AyudasTarea.CADA : 'Se elige en cada asunto';
    if (App.E.tiposDocumento.indexOf('CERTIFICADO') === -1) { App.E.tiposDocumento.push('CERTIFICADO'); await App.guardarTiposDocumento(); }
    var guion = [
      { id: 'ay-d1', texto: 'Solicitud', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' } },
      { id: 'ay-d2', texto: 'Emisión del certificado en Séneca', ayuda: { tipo: 'fuera', doc: 'CERTIFICADO' } },
      { id: 'ay-d3', texto: 'Firma de Dirección en Séneca', ayuda: { tipo: 'firma', doc: 'CERTIFICADO', quien: 'Dirección' } },
      { id: 'ay-d4', texto: 'Registro de salida', ayuda: { tipo: 'registrar', doc: 'CERTIFICADO', sentido: 'Salida' } },
      { id: 'ay-d5', texto: 'Envío del documento', ayuda: { tipo: 'enviar', doc: 'CERTIFICADO', aquien: 'Quien lo pide', via: CADA, espera: 'No' } },
      { id: 'ay-d6', texto: 'Archivar la solicitud en papel' },
      { id: 'ay-d7', texto: 'Avisar a Jefatura', ayuda: { tipo: 'firma', doc: 'CERTIFICADO' } }
    ];
    var tipo = await o.crearTipoConGuia(TIPO, 'ALUMNADO', [{ id: 'ay-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Navarro Gil, Lucía', id: '2100091' }), o.hace(2), { abiertoEl: o.hace(2) + 'T09:00:00.000Z' });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO); }   /* nace con la lista de tareas de la guía */
    /* La ayuda llegó antes que el certificado: cuántos documentos del tipo había al llegar (ninguno), como lo apunta la aplicación. */
    if (asunto) await Hitos.cambiar(function (d) {
      var h = d.porAsunto[asunto] && AsuntoSinHitos.hitoDe(d.porAsunto[asunto].hitos);
      if (h) { h.guionHecho = h.guionHecho || {}; (h.guionPropio || []).forEach(function (x) { if (x.ayuda && x.ayuda.doc) h.guionHecho[x.id] = Object.assign(h.guionHecho[x.id] || {}, { ayudaBase: { doc: x.ayuda.doc, n: 0 } }); }); }
      return d;
    });
    if (asunto && window.DocumentosDatos) await DocumentosDatos.anotar(asunto, 'D26-90001', { tipo: 'CERTIFICADO', fecha: U.hoyIso(), registros: [], campos: [], texto: '' });
  }

  /* Fila 942: las acciones «Sin documento» de ventana (Grabado, Entregado, Recogido, Publicado, Pagado y Archivado): un tipo con una tarea de cada una. */
  var TIPO_SIN_DOC = 'TRAMITE SIN PAPEL LISTA';
  async function construirSinDocumento(o) {
    var CADA = window.AyudasTarea ? AyudasTarea.CADA : 'Se elige en cada asunto';
    var guion = [
      { id: 'sd-d1', texto: 'Grabar la matrícula en Séneca', comoSeHace: 'Entrar en Séneca\nAlumnado › Matrícula\nGrabar los datos y guardar', ayuda: { tipo: 'grabar' } },
      { id: 'sd-d2', texto: 'Entregar la copia a Dirección', ayuda: { tipo: 'entregar', aquienEntrega: 'Dirección' } },
      { id: 'sd-d3', texto: 'Recoger el justificante', ayuda: { tipo: 'recoger', aquienEntrega: CADA } },
      { id: 'sd-d4', texto: 'Publicar la lista en el tablón', ayuda: { tipo: 'publicar' } },
      { id: 'sd-d5', texto: 'Pagar la tasa', ayuda: { tipo: 'pagar' } },
      { id: 'sd-d6', texto: 'Archivar el original', ayuda: { tipo: 'archivar', donde: { sitio: 'st-archivo' } } },
      { id: 'sd-d7', texto: 'Entregar sin decir a quién', ayuda: { tipo: 'entregar' } },
      { id: 'sd-d8', texto: 'Cobrar las fotocopias', ayuda: { tipo: 'cobrar', concepto: 'cn-demo-fotocopia' } },   /* fila 943 */
      { id: 'sd-d9', texto: 'Cobrar lo que toque', ayuda: { tipo: 'cobrar', concepto: CADA } }
    ];
    /* Fila 943: la lista de precios de la demostración: uno con dos precios en su historia, uno ya usado por un cobro, uno que solo vale desde el año que viene. */
    if (window.PreciosGuardado) {
      await PreciosGuardado.cambiar(function () {
        var anio = String(Number(U.hoyIso().slice(0, 4)) + 1);
        return { version: 1, borrados: [], conceptos: [
          { id: 'cn-demo-seguro', nombre: 'Seguro escolar', activo: true, precios: [{ id: 'pr-demo-seguro-1', desde: '2024-09-01', precio: 1.12 }, { id: 'pr-demo-seguro-2', desde: '2026-09-01', precio: 1.20 }] },
          { id: 'cn-demo-fotocopia', nombre: 'Fotocopia', activo: true, precios: [{ id: 'pr-demo-fotocopia-1', desde: '2025-09-01', precio: 0.10 }] },
          { id: 'cn-demo-carnet', nombre: 'Carnet escolar', activo: true, precios: [{ id: 'pr-demo-carnet-1', desde: '2025-09-01', precio: 3, usado: true }] },
          { id: 'cn-demo-cuota', nombre: 'Cuota del año que viene', activo: true, precios: [{ id: 'pr-demo-cuota-1', desde: anio + '-01-01', precio: 25 }] }
        ] };
      });
    }
    var tipo = await o.crearTipoConGuia(TIPO_SIN_DOC, 'ALUMNADO', [{ id: 'sd-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Ruiz Peña, Mateo', id: '2100092' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO_SIN_DOC); }
  }

  /* Fila 944: «Rellenar datos del asunto» (Motivo, con una tarea que solo sale si el motivo es «Traslado») y «Comprobar» (DNI y fecha de nacimiento; y otra sin datos). */
  var TIPO_DATOS = 'PREGUNTAR MOTIVO LISTA';
  async function construirDatos(o) {
    var guion = [
      { id: 'dm-d1', texto: 'Preguntar el motivo', ayuda: { tipo: 'rellenar', datos: ['Motivo de la consulta'] } },
      { id: 'dm-d2', texto: 'Pedir el certificado de traslado', soloSi: { campo: 'Motivo de la consulta', valores: ['Traslado'] } },
      { id: 'dm-d3', texto: 'Comprobar la identidad', ayuda: { tipo: 'comprobar', ver: ['DNI del alumnado o del personal', 'Fecha de nacimiento'] } },
      { id: 'dm-d4', texto: 'Comprobar la firma del papel', ayuda: { tipo: 'comprobar', ver: [window.AyudasTarea ? AyudasTarea.NINGUNO : 'ninguno'] } },
      { id: 'dm-d5', texto: 'Una tarea sin acción' }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_DATOS, 'ALUMNADO', [{ id: 'dm-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var propio = { id: 'p' + Date.now().toString(36) + 'dm', nombre: 'Motivo de la consulta', clase: 'lista', valores: ['A petición', 'Traslado', 'Fallecimiento'], grupo: 'Asunto' };
    await Campos.guardarPropios(App.E.gestor, function (lista) { lista.push(propio); return lista; });
    var campos = await Campos.leer(App.E.gestor);
    var lista = ((campos.porTipo || {})[TIPO_DATOS] || []).slice();
    lista.push({ origen: 'propio', id: propio.id, obligatorio: false, enNombre: false });
    App.E.campos = await Campos.guardarConfigDeTipo(App.E.gestor, TIPO_DATOS, lista);
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Sanz Iglesias, Elena', id: '2100093' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO_DATOS); }
  }

  /* Fila 925: «CERT. MATRICULA CASOS», el certificado normal y el de con horario en una sola guía (caso 1 del tema 921): siete tareas;
     dos solo si «Clase de certificado» es «Normal», dos solo si es «Con horario» y tres siempre. Su asunto pide el «Normal»: salen cinco. */
  var TIPO_CASOS = 'CERT. MATRICULA CASOS';
  async function construirCasos(o) {
    var CADA = window.AyudasTarea ? AyudasTarea.CADA : 'Se elige en cada asunto';
    var DATO = 'Clase de certificado';
    var normal = { campo: DATO, valores: ['Normal'] }, horario = { campo: DATO, valores: ['Con horario'] };
    var guion = [
      { id: 'cc-d1', texto: 'Solicitud', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' } },
      { id: 'cc-d2', texto: 'Emisión del certificado en Séneca', ayuda: { tipo: 'fuera', doc: 'CERTIFICADO' }, soloSi: normal },
      { id: 'cc-d3', texto: 'Firma de Dirección en Séneca', ayuda: { tipo: 'firma', doc: 'CERTIFICADO', quien: 'Dirección' }, soloSi: normal },
      { id: 'cc-d4', texto: 'Emisión del certificado con horario', ayuda: { tipo: 'generar', doc: 'CERTIFICADO', plantilla: CADA }, soloSi: horario },
      { id: 'cc-d5', texto: 'Firma de Secretaría con visto bueno de Dirección', ayuda: { tipo: 'firma', doc: 'CERTIFICADO', quien: 'Secretaría con visto bueno de Dirección' }, soloSi: horario },
      { id: 'cc-d6', texto: 'Registro de salida', ayuda: { tipo: 'registrar', doc: 'CERTIFICADO', sentido: 'Salida' } },
      { id: 'cc-d7', texto: 'Envío del documento', ayuda: { tipo: 'enviar', doc: 'CERTIFICADO', aquien: 'Quien lo pide', via: CADA, espera: 'No' } }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_CASOS, 'ALUMNADO', [{ id: 'cc-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var campos = await Campos.guardarPropios(App.E.gestor, function (lista) { lista.push({ id: 'pcc' + Date.now().toString(36), nombre: DATO, clase: 'lista', valores: ['Normal', 'Con horario'] }); return lista; });
    var propio = (campos.propios || []).filter(function (x) { return x.nombre === DATO; })[0];
    var config = ((campos.porTipo || {})[tipo.tipo] || []).slice();
    config.push({ origen: 'propio', id: propio.id, obligatorio: false, enNombre: false });
    App.E.campos = await Campos.guardarConfigDeTipo(App.E.gestor, tipo.tipo, config);
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Gil Ortega, Rocío', id: '2100093' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    if (asunto) {
      await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; });
      await Hitos.crearDesdeGuia(asunto, TIPO_CASOS);
      await CampoDesdeElAsunto._i.escribirEnAsunto({ nombre: asunto }, Campos.claveDeCampo({ origen: 'propio', id: propio.id }), { valor: 'Normal' });
    }
  }

  async function construirTodo(o) {
    await construir(o);
    try { await construirSinDocumento(o); } catch (e) { /* la demostración sale igual, sin el tipo de las acciones sin documento */ }
    try { await construirDatos(o); } catch (e) { /* la demostración sale igual, sin el tipo de los datos del asunto */ }
    try { await construirCasos(o); } catch (e) { /* la demostración sale igual, sin el tipo de los dos casos */ }   /* fila 925 */
  }

  window.Demo = window.Demo || {};
  window.Demo.ayudas = { construir: construirTodo };
})();
