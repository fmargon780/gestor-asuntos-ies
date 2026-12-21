/* ============================================================
   demo/datos-listado-pago.js — lo que necesita la fila 1033 (docs/1033-LISTADO-PARA-EL-PAGO-AITE.md, el listado para el pago de la
   AITE) en la copia de pruebas, solo con `?demo=1&auto=1&pago=1`. Todo inventado (cuentas de un banco que no existe, el 9999):

     - los dos tipos COMO ESTÁN EN UN CENTRO ANTES DE LA FILA: «AITE - JUSTIFICACIÓN» (el colectivo, con sus cuatro tareas, sin rótulos) y
       «AITE - PAGO AL BENEFICIARIO» (con «Pasar la documentación recibida a Secretaría…»), sus datos y una guía vieja con un nombre antiguo;
     - un asunto colectivo del curso 2025/2026 y los casos de la pantalla de prueba, con los alumnos de siempre de la demostración
       (2100001 a 2100012): completo, sin cuenta, cuenta mal copiada, sin importe, sin cuenta ni importe, sin DNI, ya en el listado del
       14-12-2026; y además uno con la cuenta cambiada DESPUÉS de ese listado (2100020), uno cerrado sin pago (2100013), uno con dos
       asuntos del curso (2100014) y uno abierto sin curso (2100015);
     - al acabar de montar: la pasada de js/listado-pago-llegada.js (el nombre nuevo, la guía con «Pago» y «Justificación»).
   Con `?demo=1&auto=1&pago=2` (fila 1034, docs/1034-APUNTAR-LA-TRANSFERENCIA-AITE.md), todo lo de arriba y además cinco alumnos más (2100031 a 2100035) en
   otros dos listados: el del 10-12-2026 (enviado) con dos ya apuntados como pagados el 12-12-2026 (su asunto lleva esa fecha) y uno sin apuntar, y el
   del 17-12-2026 (sin enviar) con dos sin apuntar. Así hay tres listados y gente en cada estado.
   `Demo.listadoPago.construir({ crearAsunto, hace })` y `Demo.listadoPago.alAcabar()` los llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var COLECTIVO = 'AITE - JUSTIFICACIÓN', BENEFICIARIO = 'AITE - PAGO AL BENEFICIARIO', CURSO = '2025/2026';
  var NOMBRES = { cuenta: 'AITE - Cuenta bancaria', importe: 'AITE - Importe (€)', km: 'AITE - Kms reconocidos', fecha: 'AITE - Fecha Transferencia', curso: 'Curso Abono AITE' };
  var CLASES = { cuenta: 'iban', importe: 'importe', km: 'texto', fecha: 'fecha', curso: 'texto' };
  var o = null, ids = {};

  function pedido() { return /(?:^|[?&])pago=[12](?:&|$)/.test(location.search); }
  function conTransferencias() { return /(?:^|[?&])pago=2(?:&|$)/.test(location.search); }   /* fila 1034 */

  /* Cuentas inventadas (banco 9999, que no existe) con sus dígitos de control bien calculados. */
  function mod97(s) { return s.split('').reduce(function (r, c) { return (r * 10 + Number(c)) % 97; }, 0); }
  function num(s) { return s.replace(/[A-Z]/g, function (c) { return String(c.charCodeAt(0) - 55); }); }
  function dc(s) { var p = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6], t = 0; for (var i = 0; i < s.length; i++) t += Number(s[i]) * p[i]; var d = 11 - t % 11; return d === 11 ? 0 : d === 10 ? 1 : d; }
  function iban(k) {
    var b = '99990001', c = String(4100237000 + k * 7919).padStart(10, '0'), kk = b + dc('00' + b) + dc(c) + c;
    return 'ES' + String(98 - mod97(num(kk + 'ES00'))).padStart(2, '0') + kk;
  }
  function dni(k) { return String(10000000 + k).padStart(8, '0') + 'TRWAGMYFPDXBNJZSQVHLCKE'[(10000000 + k) % 23]; }

  /* [id escolar, nombre, cuenta, km, importe, DNI] ('' = no consta; null = falta). */
  function alumnos() {
    var mal = iban(3); mal = mal.slice(0, -1) + ((Number(mal.slice(-1)) + 1) % 10);
    return [
      ['2100001', 'Aguilar Ponce, Marina', iban(1), '9.4', '214.32', dni(1)],
      ['2100002', 'Aguilar Ponce, Pablo', '', '12.1', '275.88', dni(2)],
      ['2100003', 'Bermúdez Ortiz, Álvaro', mal, '7.8', '177.84', dni(3)],
      ['2100004', 'Castro Reina, Noa', iban(4), '15', '342.00', dni(4)],
      ['2100005', 'Delgado Prieto, Iker', iban(5), '10.2', '232.56', dni(5)],
      ['2100006', 'Espejo Montes, Carla', iban(6), '18.6', '424.08', dni(6)],
      ['2100007', 'Fuentes Calvo, Rubén', iban(7), '6.5', '', dni(7)],
      ['2100008', 'Gallardo Reyes, Vera', iban(8), '11', '250.80', dni(8)],
      ['2100009', 'Herrera Lozano, Diego', iban(9), '9', '205.20', ''],
      ['2100010', 'Ibarra Nieto, Sara', iban(10), '13.7', '312.36', dni(10)],
      ['2100011', 'Jimenez Rubio, Mateo', iban(11), '8.3', '189.24', dni(11)],
      ['2100012', 'Klein Soto, Ana', '', '14.2', '', dni(12)]
    ];
  }

  async function asegurarPropio(clave) {
    var campos = await Campos.leer(App.E.gestor);
    var p = (campos.propios || []).filter(function (x) { return x.nombre === NOMBRES[clave]; })[0];
    if (!p) {
      p = { id: 'p-pago-' + clave, nombre: NOMBRES[clave], clase: CLASES[clave], valores: [], grupo: 'Asunto', que: '' };
      await Campos.guardarPropios(App.E.gestor, function (lista) { return lista.concat([p]); });
    }
    return p.id;
  }

  async function conDni() {
    var d = App.E.datos, texto = await Carpetas.leerTexto(d, 'RegAlum.csv'), mapa = {};
    alumnos().forEach(function (a) { mapa[a[0]] = a[5]; });
    var lineas = String(texto).split(/\r?\n/).filter(function (l) { return l !== ''; });
    var cab = lineas[0].split(';'), iId = cab.indexOf('Nº Id. Escolar');
    var sal = lineas.map(function (l, i) { return l + ';' + (i === 0 ? 'DNI' : (mapa[l.split(';')[iId]] || '')); });
    await Carpetas.escribirTexto(d, 'RegAlum.csv', sal.join('\r\n') + '\r\n');
    if (window.Datos && Datos.olvidar) Datos.olvidar();
  }

  async function ponerValores(clave, v) {
    await App.guardarRegistroFresco(async function (r) {
      var f = r.asuntos[clave]; if (!f) return;
      var campos = (f.campos && !Array.isArray(f.campos)) ? Object.assign({}, f.campos) : {};
      Object.keys(v).forEach(function (k) { if (v[k] !== '' && v[k] != null) campos['propio:' + ids[k]] = { valor: v[k], enNombre: false }; });
      f.campos = campos;
    });
  }

  async function construir(opciones) {
    if (!pedido()) return;
    o = opciones;
    for (var k in NOMBRES) ids[k] = await asegurarPropio(k);
    await conDni();

    /* El tipo de los beneficiarios, con su guía y sus datos (sin pedirlos al crear, menos el curso). */
    var tb = await App.crearTipo({ nombre: BENEFICIARIO, categoria: 'ALUMNADO', sinHitos: true });
    await GuiasDelCentro.guardarPasos(BENEFICIARIO, Guias.normalizar([{ id: 'pb-0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [
      { id: 'pb-1', texto: 'Pasar la documentación recibida a Secretaría para que haga la transferencia' },
      { id: 'pb-2', texto: 'Avisar a la familia y citarla a firmar el recibí' },
      { id: 'pb-3', texto: 'Guardar el recibí firmado' }
    ] }]));
    var lista = ['curso', 'cuenta', 'importe', 'km', 'fecha'].map(function (c) { return { origen: 'propio', id: ids[c], obligatorio: false, enNombre: false, sinPedirAlCrear: c !== 'curso' }; });
    App.E.campos = await Campos.guardarConfigDeTipo(App.E.gestor, BENEFICIARIO, lista);

    /* El colectivo, como estaba: cuatro tareas y una guía vieja con otro nombre (la papelera se la queda). */
    var tc = await App.crearTipo({ nombre: COLECTIVO, categoria: 'ADMINISTRACIONES', sinHitos: true });
    await GuiasDelCentro.guardarPasos(COLECTIVO, Guias.normalizar([{ id: 'pc-0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [
      { id: 'pc-1', texto: 'Unificar todos los Recibís y DNIs de los perceptores' },
      { id: 'pc-2', texto: 'Poner a la firma el documento unificado, el recibí colectivo, la justificación y el anexo' },
      { id: 'pc-3', texto: 'Una vez firmados: hacer un zip con los recibís genéricos' },
      { id: 'pc-4', texto: 'Entregar a Secretaría' }
    ] }]));
    await GuiasDelCentro._guardarTipo('AITE - PAGO BENEFICIARIOS', Guias.normalizar([{ id: 'pv-0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true, guion: [{ id: 'pv-1', texto: 'Una tarea de la guía vieja' }] }]));

    var col = await o.crearAsunto(tc, 'ADMINISTRACIONES', Nombres.terceroAdministracion({ corto: 'Consejería', clase: 'otro' }), o.hace(10), { abiertoEl: o.hace(10) + 'T09:00:00.000Z' });
    await ponerValores(col, { curso: CURSO });
    if (window.Hitos && Hitos.crearDesdeGuia) await Hitos.crearDesdeGuia(col, tc.tipo);

    var hechos = {};
    var lista12 = alumnos();
    for (var i = 0; i < lista12.length; i++) {
      var a = lista12[i];
      var clave = await o.crearAsunto(tb, 'ALUMNADO', Nombres.terceroAlumno({ nombre: a[1], id: a[0] }), o.hace(9 - (i % 5)), { abiertoEl: o.hace(9) + 'T09:00:00.000Z' });
      await ponerValores(clave, { curso: CURSO, cuenta: a[2], km: a[3], importe: a[4] });
      if (window.Hitos && Hitos.crearDesdeGuia) await Hitos.crearDesdeGuia(clave, tb.tipo);
      hechos[a[0]] = clave;
    }
    /* Casos de más: la cuenta cambiada después del listado (2100020), cerrado sin pago (2100013), dos asuntos (2100014), sin curso (2100015). */
    async function alumno(id, nombre, valores, extra) {
      var c = await o.crearAsunto(tb, 'ALUMNADO', Nombres.terceroAlumno({ nombre: nombre, id: id }), o.hace(6), { abiertoEl: o.hace(6) + 'T09:00:00.000Z' });
      await ponerValores(c, valores);
      if (window.Hitos && Hitos.crearDesdeGuia) await Hitos.crearDesdeGuia(c, tb.tipo);
      return c;
    }
    var cambiada = await alumno('2100020', 'Quintero Maldonado, María Concepción Josefa Remedios', { curso: CURSO, cuenta: iban(20), km: '5', importe: '120.00' });
    var cerrado = await alumno('2100013', 'Lara Quintero, Bruno', { curso: CURSO, cuenta: iban(13), km: '8', importe: '190.00' });
    await App.guardarRegistroFresco(async function (r) { if (r.asuntos[cerrado]) { r.asuntos[cerrado].estado = 'cerrado'; r.asuntos[cerrado].cerradoEl = U.ahora(); } });
    await alumno('2100014', 'Navarro Gil, Lucía', { curso: CURSO, cuenta: iban(14), km: '6', importe: '140.00' });
    await alumno('2100014', 'Navarro Gil, Lucía', { curso: CURSO, cuenta: iban(14), km: '6', importe: '140.00' });
    await alumno('2100015', 'Ortega Paz, Darío', { cuenta: iban(15), km: '6', importe: '140.00' });

    /* El listado del 14-12-2026, ya enviado (sin PDF: es de demostración): Vera, y María Concepción con la cuenta que tenía entonces. */
    var antes = iban(21);
    await App.guardarRegistroFresco(async function (r) {
      var f = r.asuntos[col]; if (!f) return;
      f.listadosPago = [{ id: 'l-demo-1', fecha: '2026-12-14', numeroDoc: '', doc: '', enviadoEl: '2026-12-14', por: 'Revisor', filas: [
        { clave: hechos['2100008'], asunto: '', nombre: 'Gallardo Reyes, Vera', idEscolar: '2100008', dni: dni(8), unidad: '1º Bach A', cuenta: iban(8), km: '11', importe: 250.8, pagadoEl: '', noPagado: false, marcado: true },
        { clave: cambiada, asunto: '', nombre: 'Quintero Maldonado, María Concepción Josefa Remedios', idEscolar: '2100020', dni: '', unidad: '3º A', cuenta: antes, km: '5', importe: 120, pagadoEl: '', noPagado: false, marcado: true }
      ] }];
    });
    o.colectivo = col; o.hechos = hechos; o.cambiada = cambiada;
    if (conTransferencias()) await transferencias(col, alumno);
  }

  /* Fila 1034: cinco alumnos más, en otros dos listados (con pagos apuntados y sin apuntar). */
  async function transferencias(col, alumno) {
    var datos = [['2100031', 'Rivas Mena, Olivia', 31, '8.2', '195.00'], ['2100032', 'Soto Pardo, Jaime', 32, '10', '230.00'], ['2100033', 'Tapia Gil, Alma', 33, '12.5', '285.00'],
      ['2100034', 'Uribe Cano, Leo', 34, '7', '160.00'], ['2100035', 'Vidal Ruiz, Emma', 35, '9.5', '215.50']], claves = {};
    for (var i = 0; i < datos.length; i++) {
      var d = datos[i], v = { curso: CURSO, cuenta: iban(d[2]), km: d[3], importe: d[4] };
      if (i < 2) v.fecha = '2026-12-12';   /* ya apuntados como pagados: la fecha está en su asunto */
      claves[d[0]] = await alumno(d[0], d[1], v);
    }
    o.extra = claves;
    var fila = function (id, k, pagado) {
      var d = datos[k];
      return { clave: claves[id], asunto: '', nombre: d[1], idEscolar: id, dni: '', unidad: '2º ESO ' + 'ABC'[k % 3], cuenta: iban(d[2]), km: d[3], importe: Number(d[4]), pagadoEl: pagado || '', noPagado: false, marcado: true, escrito: !!pagado };
    };
    await App.guardarRegistroFresco(async function (r) {
      var f = r.asuntos[col]; if (!f) return;
      f.listadosPago = (f.listadosPago || []).concat([
        { id: 'l-demo-0', fecha: '2026-12-10', numeroDoc: '', doc: '', enviadoEl: '2026-12-10', por: 'Revisor', filas: [fila('2100031', 0, '2026-12-12'), fila('2100032', 1, '2026-12-12'), fila('2100033', 2, '')] },
        { id: 'l-demo-2', fecha: '2026-12-17', numeroDoc: '', doc: '', enviadoEl: '', por: 'Revisor', filas: [fila('2100034', 3, ''), fila('2100035', 4, '')] }
      ]);
    });
  }

  async function tareaHecha(clave, cfg) {
    var a = (App.E.listaAbiertos || []).filter(function (x) { return x.nombre === clave; })[0];
    var h = AsuntoSinHitos.hitoDe(await Hitos.hitosDe(clave));
    if (!a || !h) return false;
    var g = Hitos.guionDe(a, h).filter(function (x) { return x.origenGuia === cfg.tareaPasar; })[0];
    return !!(g && g.hecho);
  }

  /* Ya montado todo lo demás: la pasada de la llegada, y la marca de los dos del listado de antes. */
  async function alAcabar() {
    if (!pedido() || !o || !window.ListadoPagoLlegada) return;
    var r = null;
    for (var i = 0; i < 40 && !(r && !r.nada); i++) {
      r = await ListadoPagoLlegada.pasada({ forzar: true });
      if (!(r && !r.nada)) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    var cfg = ListadoPagoDatos.configDe(ListadoPagoLlegada.NUEVO);
    if (!cfg) return;
    /* El colectivo cambió de nombre al cambiar el tipo (su carpeta lleva el tipo): se busca por su tipo. */
    var reg = App.E.registro.asuntos, colectivo = Object.keys(reg).filter(function (k) { return reg[k].tipo === ListadoPagoLlegada.NUEVO; })[0];
    var listas = colectivo ? (reg[colectivo].listadosPago || []) : [];
    if (!listas.length) return;
    var por = []; listas.forEach(function (l) { (l.filas || []).forEach(function (f) { por.push({ l: l, f: f }); }); });   /* fila 1034: también los de los otros listados */
    for (var k = 0; k < 20; k++) {   /* hasta que la lista de asuntos abiertos ya los tenga: antes, la tarea no se encuentra */
      var hecho = true, m1 = '';
      for (var j = 0; j < por.length; j++) {
        m1 = await ListadoPagoHacer.marcarAlumno(por[j].f.clave, cfg, por[j].l);
        if (!await tareaHecha(por[j].f.clave, cfg)) hecho = false;
      }
      if (hecho) break;
      if (k === 19) console.warn('demo listado de pago: no he podido marcar la tarea de los del listado de antes', m1);
      await new Promise(function (ok) { setTimeout(ok, 300); });
    }
  }

  window.Demo = window.Demo || {};
  window.Demo.listadoPago = { construir: construir, alAcabar: alAcabar, COLECTIVO: COLECTIVO, BENEFICIARIO: BENEFICIARIO, CURSO: CURSO, iban: iban };
})();
