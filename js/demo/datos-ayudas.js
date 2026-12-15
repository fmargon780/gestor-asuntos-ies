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
      { id: 'sd-d9', texto: 'Cobrar lo que toque', ayuda: { tipo: 'cobrar', concepto: CADA } },
      { id: 'sd-d10', texto: 'Recibir la petición en persona', ayuda: { tipo: 'peticion' } }   /* fila 988 */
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

  /* Fila 963: «Avisar por correo»: un tipo con siete tareas de aviso (con plantilla, dos con la misma, «Se elige en cada asunto», con espera, sin plantilla
     y con una plantilla que adjunta un documento) y sus plantillas de correo. */
  var TIPO_AVISOS = 'AVISO POR CORREO LISTA';
  async function construirAvisos(o) {
    var CADA = window.AyudasTarea ? AyudasTarea.CADA : 'Se elige en cada asunto';
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.documentos = a.documentos || []; a.lista = a.lista || [];
      a.lista.push(
        { id: 'pl-demo-av-jefatura', tipo: TIPO_AVISOS, categoria: 'ALUMNADO', nombre: 'Aviso a Jefatura y a la tutoría', para: ['tutor'], copia: ['pide'], saludo: 'Buenas:', texto: 'Os avisamos de la anulación de matrícula de {{NOMBRE NATURAL}}.' },
        { id: 'pl-demo-av-familia', tipo: TIPO_AVISOS, categoria: 'ALUMNADO', nombre: 'Aviso a la familia', para: ['legales'], saludo: 'Buenas:', texto: 'Les avisamos de que ya está tramitada la solicitud de {{NOMBRE NATURAL}}.' },
        { id: 'pl-demo-av-espera', tipo: TIPO_AVISOS, categoria: 'ALUMNADO', nombre: 'Aviso y esperar contestación', para: ['legales'], saludo: 'Buenas:', texto: 'Les pedimos que nos contesten a este correo.' },
        { id: 'pl-demo-av-adjunta', tipo: TIPO_AVISOS, categoria: 'ALUMNADO', nombre: 'Envío con la citación', adjuntar: 'CITACION', para: ['legales'], saludo: 'Buenas:', texto: 'Les enviamos adjunta la citación.' });
      return a;
    });
    var guion = [
      { id: 'av-d1', texto: 'Avisar a Jefatura y a la tutoría del grupo', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-av-jefatura', espera: 'No' } },
      { id: 'av-d2', texto: 'Volver a avisar a Jefatura y a la tutoría', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-av-jefatura', espera: 'No' } },
      { id: 'av-d3', texto: 'Avisar a la familia', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-av-familia', espera: 'No' } },
      { id: 'av-d4', texto: 'Avisar a quien toque', ayuda: { tipo: 'avisar', plantillaCorreo: CADA, espera: 'No' } },
      { id: 'av-d5', texto: 'Avisar y esperar contestación', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-av-espera', espera: 'Sí' } },
      { id: 'av-d6', texto: 'Aviso sin plantilla', ayuda: { tipo: 'avisar' } },
      { id: 'av-d7', texto: 'Aviso con una plantilla que adjunta un documento', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-av-adjunta', espera: 'No' } },
      { id: 'av-d8', texto: 'Una tarea sin acción' }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_AVISOS, 'ALUMNADO', [{ id: 'av-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Cano Bravo, Irene', id: '2100094' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO_AVISOS); }
  }


  /* Fila 964: «Abrir otro asunto»: la admisión (lista de tareas) que da paso a la matrícula. Los dos tipos comparten el dato «Curso solicitado»;
     otra tarea abre un tipo de personal (que no admite al alumnado) y otra no tiene tipo contestado. «Gallardo Reyes, Vera» ya tiene una matrícula abierta («Unir con ese»). */
  var TIPO_ADMISION = 'ADMISION LISTA', TIPO_MATRICULA = 'MATRICULA SIGUE LISTA', TIPO_PERSONAL_SIGUE = 'PERSONAL SIGUE LISTA';
  async function construirSiguiente(o) {
    var guion = [
      { id: 'sg-d1', texto: 'Abrir la matrícula', ayuda: { tipo: 'abrirAsunto', tipoNuevo: TIPO_MATRICULA } },
      { id: 'sg-d2', texto: 'Abrir un asunto de personal', ayuda: { tipo: 'abrirAsunto', tipoNuevo: TIPO_PERSONAL_SIGUE } },
      { id: 'sg-d3', texto: 'Abrir el asunto siguiente sin decir cuál', ayuda: { tipo: 'abrirAsunto' } },
      { id: 'sg-d4', texto: 'Una tarea sin acción' }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_ADMISION, 'ALUMNADO', [{ id: 'sg-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    var matricula = await o.crearTipoConGuia(TIPO_MATRICULA, 'ALUMNADO', [{ id: 'sg-m0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [{ id: 'sg-m1', texto: 'Grabar la matrícula' }] }], null);
    matricula.sinHitos = true;
    await o.crearTipoConGuia(TIPO_PERSONAL_SIGUE, 'PERSONAL', [{ id: 'sg-p0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [{ id: 'sg-p1', texto: 'Dar de alta' }] }], null);
    await App.guardarTipos();
    var campos = await Campos.guardarPropios(App.E.gestor, function (lista) { lista.push({ id: 'psg' + Date.now().toString(36), nombre: 'Curso solicitado', clase: 'lista', valores: ['1.º Bachillerato', '2.º Bachillerato', '3.º ESO'] }); return lista; });
    var propio = (campos.propios || []).filter(function (x) { return x.nombre === 'Curso solicitado'; })[0];
    for (var i = 0; i < 2; i++) {
      var nombreTipo = i ? TIPO_MATRICULA : TIPO_ADMISION;
      var conf = (((await Campos.leer(App.E.gestor)).porTipo || {})[nombreTipo] || []).slice();
      conf.push({ origen: 'propio', id: propio.id, obligatorio: false, enNombre: false });
      App.E.campos = await Campos.guardarConfigDeTipo(App.E.gestor, nombreTipo, conf);
    }
    var clave = Campos.claveDeCampo({ origen: 'propio', id: propio.id });
    var casos = [['Fuentes Calvo, Rubén', '2100007', '1.º Bachillerato'], ['Gallardo Reyes, Vera', '2100008', '2.º Bachillerato']];
    for (var c = 0; c < casos.length; c++) {
      var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: casos[c][0], id: casos[c][1] }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
      if (!asunto) continue;
      await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; });
      await Hitos.crearDesdeGuia(asunto, TIPO_ADMISION);
      await CampoDesdeElAsunto._i.escribirEnAsunto({ nombre: asunto }, clave, { valor: casos[c][2] });
    }
    await o.crearAsunto(matricula, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Gallardo Reyes, Vera', id: '2100008' }), o.hace(1), { abiertoEl: o.hace(1) + 'T10:00:00.000Z' });
  }


  /* Fila 965: «Dónde se hace»: un tipo con una tarea que lleva a una pantalla de Séneca (y además tiene su acción «Grabado»), otra con una página de internet,
     otra con una ruta cuyo segundo nombre no está en el menú y otra sin «Dónde se hace». «Herrera Lozano, Diego» es quien no hace anulaciones a menudo. */
  var TIPO_DONDE = 'DONDE SE HACE LISTA';
  async function construirDonde(o) {
    var guion = [
      { id: 'dh-d1', texto: 'Anular la matrícula en Séneca y quitarle la unidad', ayuda: { tipo: 'grabar' }, abrir: { tipo: 'seneca', ruta: ['Comunicaciones', 'Registro electrónico', 'Libro de salida'] } },
      { id: 'dh-d2', texto: 'Consultar la instrucción en la web de la Junta', abrir: { tipo: 'web', url: 'https://example.org/instruccion' } },
      { id: 'dh-d3', texto: 'Ir a una pantalla que Séneca ha cambiado', abrir: { tipo: 'seneca', ruta: ['Comunicaciones', 'Menú que ya no existe'] } },
      { id: 'dh-d4', texto: 'Una tarea sin «Dónde se hace»' }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_DONDE, 'ALUMNADO', [{ id: 'dh-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Herrera Lozano, Diego', id: '2100009' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO_DONDE); }
  }


  /* Fila 966 (docs/966-TAREAS-DE-GRUPO-POR-PERSONA.md): un asunto de grupo «GRUPO Abono de transporte» con seis personas (Vera sin correo y con una
     matrícula ya abierta) y tareas que cuentan por persona (Generar, Registrar, Enviar, Avisar, Recoger, Entregar, Abrir otro asunto) y una sola vez (Llamar). */
  var TIPO_GRUPO = 'TAREAS DE GRUPO LISTA';
  async function construirGrupo(o) {
    var CADA = window.AyudasTarea ? AyudasTarea.CADA : 'Se elige en cada asunto';
    var guion = [
      { id: 'tg-d1', texto: 'Generar el justificante del abono', ayuda: { tipo: 'generar', doc: 'CERTIFICADO', plantilla: 'Justificante del abono' } },
      { id: 'tg-d2', texto: 'Registrar el justificante', ayuda: { tipo: 'registrar', doc: 'CERTIFICADO', sentido: 'Salida' } },
      { id: 'tg-d3', texto: 'Enviar el justificante a la familia', ayuda: { tipo: 'enviar', doc: 'CERTIFICADO', aquien: 'Quien lo pide', via: CADA, espera: 'No' } },
      { id: 'tg-d4', texto: 'Avisar a la familia de la transferencia', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-gr-aviso', espera: 'No' } },
      { id: 'tg-d5', texto: 'Recoger el recibí firmado', ayuda: { tipo: 'recoger', aquienEntrega: CADA } },
      { id: 'tg-d6', texto: 'Entregar el justificante en mano', ayuda: { tipo: 'entregar', aquienEntrega: CADA } },
      { id: 'tg-d7', texto: 'Abrir la matrícula de cada persona', ayuda: { tipo: 'abrirAsunto', tipoNuevo: TIPO_MATRICULA } },
      { id: 'tg-d9', texto: 'Avisar y esperar contestación', ayuda: { tipo: 'avisar', plantillaCorreo: CADA, espera: 'Sí' } },
      { id: 'tg-d8', texto: 'Llamar a la Delegación', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' } }
    ];
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.documentos = a.documentos || []; a.lista = a.lista || [];
      a.lista.push({ id: 'pl-demo-gr-aviso', tipo: TIPO_GRUPO, categoria: 'ALUMNADO', nombre: 'Aviso de la transferencia', para: ['legales'], saludo: 'Buenas:', texto: 'Les avisamos de que ya se ha hecho la transferencia del abono de {{NOMBRE NATURAL}}.' });
      a.documentos.push({ id: Plantillas.idNuevoDocumento(), tipo: TIPO_GRUPO, categoria: 'ALUMNADO', nombre: 'Justificante del abono', fichero: 'Justificante del abono.docx', tipoDocumento: 'CERTIFICADO', texto: '', firmante: '', vistoBueno: '', conLogoCentro: false });
      return a;
    });
    var tipo = await o.crearTipoConGuia(TIPO_GRUPO, 'ALUMNADO', [{ id: 'tg-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var alumnos = [['Castro Reina, Noa', '2100004'], ['Delgado Prieto, Iker', '2100005'], ['Lara Quintero, Bruno', '2100013'], ['Ibarra Nieto, Sara', '2100010'], ['Gallardo Reyes, Vera', '2100008'], ['Pardo Luna, Nerea', '2100016']];
    var personas = alumnos.map(function (x) { return { categoria: 'ALUMNADO', nombre: Nombres.terceroAlumno({ nombre: x[0], id: x[1] }) }; });
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', 'GRUPO Abono de transporte', o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z',
      datos: { grupo: { nombre: 'Abono de transporte', origen: 'mano', creado: o.hace(1) + 'T09:00:00.000Z' }, relacionados: personas } });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO_GRUPO); }
  }

  /* Fila 971 (docs/971-AVISAR-POR-SENECA.md): «Avisar» por Séneca. Un tipo con tareas de aviso por Séneca, por correo y «Se elige en cada asunto», con una plantilla con texto
     propio para Séneca y otra sin él, para «Moreno Sanz, Hugo» (sus dos tutores legales tienen usuario de Séneca); y un asunto de grupo con dos tareas «Por Séneca», una con
     una plantilla con datos de cada persona y otra con un texto común. */
  var TIPO_SENECA = 'AVISO POR SENECA LISTA', TIPO_SENECA_GRUPO = 'AVISO POR SENECA GRUPO LISTA';
  async function construirSeneca(o) {
    var CADA = window.AyudasTarea ? AyudasTarea.CADA : 'Se elige en cada asunto';
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.documentos = a.documentos || []; a.lista = a.lista || [];
      a.lista.push(
        { id: 'pl-demo-se-familia', tipo: TIPO_SENECA, categoria: 'ALUMNADO', nombre: 'Aviso de la anulación a la familia', para: ['legales'], saludo: 'Buenas:', texto: 'Les avisamos de que ya está tramitada la anulación de matrícula de {{NOMBRE NATURAL}}.', textoSeneca: 'Les comunicamos que ya está tramitada la anulación de matrícula de {{NOMBRE NATURAL}}.' },
        { id: 'pl-demo-se-jefatura', tipo: TIPO_SENECA, categoria: 'ALUMNADO', nombre: 'Aviso a Jefatura', para: ['tutor'], saludo: 'Buenas:', texto: 'Se ha anulado la matrícula de {{NOMBRE NATURAL}}.' },
        { id: 'pl-demo-sg-datos', tipo: TIPO_SENECA_GRUPO, categoria: 'ALUMNADO', nombre: 'Aviso con el nombre de cada alumno', para: ['legales'], saludo: 'Buenas:', texto: 'Les avisamos de que {{NOMBRE NATURAL}} tiene que traer el justificante.' },
        { id: 'pl-demo-sg-comun', tipo: TIPO_SENECA_GRUPO, categoria: 'ALUMNADO', nombre: 'Aviso para todos igual', para: ['legales'], saludo: 'Buenas:', texto: 'Les recordamos que el viernes no hay clase.' });
      return a;
    });
    var guion = [
      { id: 'se-d1', texto: 'Avisar a la familia de la anulación', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-se-familia', viaAviso: 'Por Séneca', espera: 'No' } },
      { id: 'se-d2', texto: 'Avisar a Jefatura de la anulación', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-se-jefatura', espera: 'No' } },
      { id: 'se-d3', texto: 'Avisar a quien toque', ayuda: { tipo: 'avisar', plantillaCorreo: CADA, viaAviso: CADA, espera: 'No' } },
      { id: 'se-d4', texto: 'Una tarea sin acción' }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_SENECA, 'ALUMNADO', [{ id: 'se-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    var guionG = [
      { id: 'sg-g1', texto: 'Avisar a las familias con su nombre', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-sg-datos', viaAviso: 'Por Séneca', espera: 'No' } },
      { id: 'sg-g2', texto: 'Avisar a las familias del viernes', ayuda: { tipo: 'avisar', plantillaCorreo: 'pl-demo-sg-comun', viaAviso: 'Por Séneca', espera: 'No' } }
    ];
    var tipoG = await o.crearTipoConGuia(TIPO_SENECA_GRUPO, 'ALUMNADO', [{ id: 'sg-g0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guionG }], null);
    tipoG.sinHitos = true;
    await App.guardarTipos();
    var asunto = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Moreno Sanz, Hugo', id: '2100031' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    if (asunto) { await Hitos.cambiar(function (d) { delete d.porAsunto[asunto]; return d; }); await Hitos.crearDesdeGuia(asunto, TIPO_SENECA); }
    var alumnos = [['Castro Reina, Noa', '2100004'], ['Delgado Prieto, Iker', '2100005'], ['Lara Quintero, Bruno', '2100013'], ['Ibarra Nieto, Sara', '2100010'], ['Gallardo Reyes, Vera', '2100008'], ['Pardo Luna, Nerea', '2100016']];
    var personas = alumnos.map(function (x) { return { categoria: 'ALUMNADO', nombre: Nombres.terceroAlumno({ nombre: x[0], id: x[1] }) }; });
    var grupo = await o.crearAsunto(tipoG, 'ALUMNADO', 'GRUPO Aviso por Séneca', o.hace(1), { abiertoEl: o.hace(1) + 'T09:30:00.000Z',
      datos: { grupo: { nombre: 'Aviso por Séneca', origen: 'mano', creado: o.hace(1) + 'T09:30:00.000Z' }, relacionados: personas } });
    if (grupo) { await Hitos.cambiar(function (d) { delete d.porAsunto[grupo]; return d; }); await Hitos.crearDesdeGuia(grupo, TIPO_SENECA_GRUPO); }
  }

  /* Fila 972 (docs/972-FIRMAS-DE-UN-GRUPO.md): un asunto de grupo «GRUPO Entrega de libros» con una tarea «Poner a la firma» (Secretaría, con visto bueno de Dirección: dos firmas)
     y cinco personas con su certificado de entrega: Noa con las dos firmas (llegado), Iker con una (falta 1 de 2), Bruno y Sara sin ninguna, Vera sin certificado (no cuenta) y
     Nerea con su certificado en la papelera (no cuenta). Sara tiene además un «CERTIFICADO DE NOTAS» firmado, de otro documento con nombre parecido (no cuenta). */
  var TIPO_FIRMAS = 'FIRMAS DE GRUPO LISTA';
  async function construirFirmasGrupo(o) {
    var PDFLib = await PdfHerramientas.cargarPdfLib();
    await Plantillas.guardar(App.E.gestor, function (a) {
      a.documentos = a.documentos || [];
      a.documentos.push({ id: 'doc-demo-fg-entrega', tipo: TIPO_FIRMAS, categoria: 'ALUMNADO', nombre: 'Certificado de entrega', fichero: 'Certificado de entrega.docx', tipoDocumento: 'CERTIFICADO', texto: '', firmante: '', vistoBueno: '', conLogoCentro: false });
      a.documentos.push({ id: 'doc-demo-fg-notas', tipo: TIPO_FIRMAS, categoria: 'ALUMNADO', nombre: 'Certificado de notas', fichero: 'Certificado de notas.docx', tipoDocumento: 'CERTIFICADO DE NOTAS', texto: '', firmante: '', vistoBueno: '', conLogoCentro: false });
      return a;
    });
    var guion = [
      { id: 'fg-d1', texto: 'Poner a la firma los certificados de entrega', ayuda: { tipo: 'firma', doc: 'CERTIFICADO', quien: 'Secretaría, con visto bueno de Dirección' } },
      { id: 'fg-d2', texto: 'Llamar a la editorial', ayuda: { tipo: 'llamar', aquien: 'Quien lo pide', espera: 'No' } }
    ];
    var tipo = await o.crearTipoConGuia(TIPO_FIRMAS, 'ALUMNADO', [{ id: 'fg-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: guion }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    var alumnos = [['Castro Reina, Noa', '2100004'], ['Delgado Prieto, Iker', '2100005'], ['Lara Quintero, Bruno', '2100013'], ['Ibarra Nieto, Sara', '2100010'], ['Gallardo Reyes, Vera', '2100008'], ['Pardo Luna, Nerea', '2100016']];
    var personas = alumnos.map(function (x) { return { categoria: 'ALUMNADO', nombre: Nombres.terceroAlumno({ nombre: x[0], id: x[1] }) }; });
    var clave = await o.crearAsunto(tipo, 'ALUMNADO', 'GRUPO Entrega de libros', o.hace(2), { abiertoEl: o.hace(2) + 'T09:00:00.000Z',
      datos: { grupo: { nombre: 'Entrega de libros', origen: 'mano', creado: o.hace(2) + 'T09:00:00.000Z' }, relacionados: personas } });
    if (!clave) return;
    var carpeta = await App.E.abiertos.getDirectoryHandle(clave), fecha = o.hace(2);
    /* [persona, tipo del documento, firmas que trae, ¿su fichero está en la carpeta?] */
    var docs = [[0, 'CERTIFICADO', 2, true], [1, 'CERTIFICADO', 1, true], [2, 'CERTIFICADO', 0, true], [3, 'CERTIFICADO', 0, true], [5, 'CERTIFICADO', 0, false], [3, 'CERTIFICADO DE NOTAS', 2, true]];
    for (var i = 0; i < docs.length; i++) {
      var d = docs[i], texto = alumnos[d[0]][0], numeroDoc = (await Numeros.reservar('documentos', '')).numero;
      var nombre = Nombres.montarDocumento({ fecha: fecha, tipo: d[1], curso: texto, extension: 'pdf', numeroDoc: numeroDoc });
      if (d[3]) {
        var doc = await PDFLib.PDFDocument.create(), fuente = await doc.embedFont(PDFLib.StandardFonts.Helvetica), pagina = doc.addPage([595, 842]);
        pagina.drawText(d[1] + ' de ' + texto.split(', ').reverse().join(' ') + ' (copia de pruebas)', { x: 50, y: 780, size: 12, font: fuente });
        pagina.drawText('Ref. ' + numeroDoc, { x: 12, y: 82, size: 7, font: fuente, rotate: PDFLib.degrees(90) });
        await Carpetas.escribirBytes(carpeta, nombre, await doc.save(), 'application/pdf');
      }
      await DocumentosDatos.anotar(clave, numeroDoc, Object.assign({ tipo: d[1], fecha: fecha, texto: texto, campos: [], valores: {}, registros: [],
        generadoDe: (d[1] === 'CERTIFICADO' ? 'doc-demo-fg-entrega|' : 'doc-demo-fg-notas|') + personas[d[0]].categoria + '|' + personas[d[0]].nombre, hito: '' }, d[2] ? { firmas: d[2] } : {}));
    }
    await Hitos.cambiar(function (x) { delete x.porAsunto[clave]; return x; });
    await Hitos.crearDesdeGuia(clave, TIPO_FIRMAS);
  }

  async function construirTodo(o) {
    await construir(o);
    try { await construirSinDocumento(o); } catch (e) { /* la demostración sale igual, sin el tipo de las acciones sin documento */ }
    try { await construirDatos(o); } catch (e) { /* la demostración sale igual, sin el tipo de los datos del asunto */ }
    try { await construirCasos(o); } catch (e) { /* la demostración sale igual, sin el tipo de los dos casos */ }   /* fila 925 */
    try { await construirAvisos(o); } catch (e) { /* la demostración sale igual, sin el tipo de los avisos por correo */ }   /* fila 963 */
    try { await construirDonde(o); } catch (e) { /* la demostración sale igual, sin el tipo de «Dónde se hace» */ }   /* fila 965 */
    try { await construirSiguiente(o); } catch (e) { /* la demostración sale igual, sin los tipos de abrir el asunto siguiente */ }   /* fila 964 */
    try { await construirGrupo(o); } catch (e) { /* la demostración sale igual, sin el asunto de grupo con tareas por persona */ }   /* fila 966 */
    try { await construirSeneca(o); } catch (e) { /* la demostración sale igual, sin los avisos por Séneca */ }   /* fila 971 */
    try { await construirFirmasGrupo(o); } catch (e) { /* la demostración sale igual, sin el grupo con firmas */ }   /* fila 972 */
  }

  window.Demo = window.Demo || {};
  window.Demo.ayudas = { construir: construirTodo };
})();
