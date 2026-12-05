/* ============================================================
   demo/datos-absentismo.js — lo que necesita la fila 864 (docs/notas-diseno/absentista-oficio-y-listado.md, parte B)
   en la copia de pruebas, solo con `?demo=1&auto=1&absentismo=1`:
     - tres alumnos inventados en el RegAlum, con sus tutores y teléfonos: uno con dos tutores y teléfonos (1º B), uno con un solo
       tutor (1º B) y uno con dos tutores y ningún teléfono (2º A);
     - el código del centro (inventado) y el organismo «Servicios Sociales Municipales» (inventado) en las Administraciones, con su dirección y su correo;
     - el tipo «ALUMNADO ABSENTISTA» como estaba antes de la fila 864 (Sin hitos, con las dos tareas del plan de la fila 787) y el
       tipo de documento OFICIO con su recorrido;
     - al acabar de montar, la pasada de js/absentismo-tipo.js (datos, tipo de documento, plantilla y guía de cuatro tareas), y un
       asunto nuevo del tipo, sin personas, con los meses puestos como los pondría un asunto que se repite.
   Para ver el listado: en ese asunto, «+ Añadir varios» › «Pegar una lista» con los nombres de CUATRO_PARA_PEGAR (tres están en el
   RegAlum y el cuarto no).
   Todo inventado. `Demo.absentismo.construir({ crearTipoConGuia, crearAsunto, hace })` y `Demo.absentismo.alAcabar()` los llama
   js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var TIPO = 'ALUMNADO ABSENTISTA';
  var ORGANISMO = 'Servicios Sociales Municipales';
  var CUATRO_PARA_PEGAR = ['Ruiz Moreno, Elena', 'Vega Lozano, Paula', 'Castillo Pardo, Mario', 'Lorente Casas, Álvaro'];
  var o = null;

  function pedido() { return /(?:^|[?&])absentismo=1(?:&|$)/.test(location.search); }

  /* [nombre, id, curso, unidad, tutor 1 (nombre, apellido 1, apellido 2, teléfono), tutor 2 (ídem)] */
  var ALUMNOS = [
    ['Ruiz Moreno, Elena', '2100061', '1º de E.S.O.', '1º B', ['Carmen', 'Moreno', 'Gil', '600610001'], ['Luis', 'Ruiz', 'Pardo', '600610002']],
    ['Vega Lozano, Paula', '2100062', '1º de E.S.O.', '1º B', ['Marta', 'Lozano', 'Díaz', '600620001'], null],
    ['Castillo Pardo, Mario', '2100063', '2º de E.S.O.', '2º A', ['Raquel', 'Pardo', 'León', ''], ['Jorge', 'Castillo', 'Sanz', '']]
  ];

  /* Al RegAlum de siempre se le añaden las columnas de teléfono de cada tutor y estas tres filas. */
  async function escribirAlumnado() {
    var texto = (await Carpetas.leerTexto(App.E.datos, 'RegAlum.csv')).replace(/(\r?\n)+$/, '');
    var filas = texto.split(/\r?\n/).map(function (f) { return f.split(';'); });
    var cabecera = filas[0];
    var columnas = cabecera.concat(['Teléfono Primer tutor', 'Teléfono Segundo tutor']);
    var salida = [columnas].concat(filas.slice(1).map(function (f) { return f.concat(['', '']); }));
    var ano = '20' + U.cursoActual().slice(3);
    ALUMNOS.forEach(function (a) {
      var v = {
        'Alumno/a': a[0], 'Nº Id. Escolar': a[1], 'Curso': a[2], 'Unidad': a[3], 'Año de la matrícula': ano, 'Estado Matrícula': 'Matriculado',
        'Nombre Primer tutor': a[4][0], 'Primer apellido Primer tutor': a[4][1], 'Segundo apellido Primer tutor': a[4][2], 'Teléfono Primer tutor': a[4][3]
      };
      if (a[5]) {
        v['Nombre Segundo tutor'] = a[5][0]; v['Primer apellido Segundo tutor'] = a[5][1]; v['Segundo apellido Segundo tutor'] = a[5][2];
        v['Teléfono Segundo tutor'] = a[5][3];
      }
      salida.push(columnas.map(function (c) { return v[c] || ''; }));
    });
    await Carpetas.escribirTexto(App.E.datos, 'RegAlum.csv', salida.map(function (f) { return f.join(';'); }).join('\r\n') + '\r\n');
    if (window.Datos && Datos.olvidar) Datos.olvidar();
  }

  function organismo() {
    return { id: 'org-absentismo', clase: 'organismo', corto: ORGANISMO, oficial: 'Ayuntamiento de Villa Inventada · Servicios Sociales Municipales', dir3: '',
      codigoCentro: '', superior: '', correo: 'serviciossociales@example.com', telefono: '', direccion: 'Plaza Falsa, 1, 29000 Villa Inventada (Málaga)', antes: [], departamentos: [] };
  }

  async function escribirOrganismo() {
    var contenido = { superiores: [], organismos: [organismo()] };
    await Carpetas.escribirTexto(App.E.datos, 'administraciones.json', JSON.stringify(contenido, null, 1));
    if (window.Datos && Datos.olvidar) Datos.olvidar();
    if (window.Administraciones) await Administraciones.leer(App.E.datos);
  }

  async function construir(opciones) {
    if (!pedido()) return;
    o = opciones;
    await escribirAlumnado();
    await escribirOrganismo();
    /* El código del centro (inventado) para el oficio. */
    try { await Plantillas.guardar(App.E.gestor, function (a) { a.codigo = a.codigo || '29000099'; return a; }); } catch (e) { /* el oficio lo pregunta */ }
    /* La guía de antes de la fila 864, la del plan de la fila 787. */
    var tipo = await o.crearTipoConGuia(TIPO, 'ADMINISTRACIONES', [{
      id: 'ab-d0', titulo: 'Tareas', cuerpo: '', opciones: [], listaDeTareas: true,
      guion: [
        { id: 'ab-t1', texto: 'Revisar y escanear los protocolos' },
        { id: 'ab-t2', texto: 'Oficio a Servicios Sociales con la relación de alumnado absentista', papel: 'OFICIO', comoSeHace: 'Firma la secretaria con el visto bueno del director; se envía por el correo corporativo.' }
      ]
    }], null);
    tipo.sinHitos = true;
    await App.guardarTipos();
    if (App.E.tiposDocumento.indexOf('OFICIO') === -1) App.E.tiposDocumento.push('OFICIO');
    await App.guardarTiposDocumento();
    if (window.RecorridoTipo) {
      await RecorridoTipo.poner('OFICIO', { entra: false, firma: 'Secretaría, con visto bueno de Dirección', registro: true, envia: true, aquien: 'Otro centro u organismo', via: 'Correo electrónico' });
    }
  }

  /* Ya montado todo lo demás: la pasada y el asunto nuevo, ya con las cuatro tareas. */
  async function alAcabar() {
    if (!pedido() || !window.AbsentismoTipo || !o) return;
    var r = null;
    for (var i = 0; i < 40 && !(r && r.estado === 'hecho'); i++) {   /* la pasada espera a que no haya un guardado en marcha */
      r = await AbsentismoTipo.pasada({ forzar: true });
      if (!(r && r.estado === 'hecho')) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    if (!r || r.estado !== 'hecho') return;
    var tipo = App.E.tipos.filter(function (t) { return t.tipo === TIPO; })[0];
    /* Los meses, como los pondría «Crear» en un asunto que se repite. */
    var ficha = {};
    await AbsentismoMeses.alCrear({ tipo: TIPO }, ficha, U.hoyIso());
    await o.crearAsunto(tipo, 'ADMINISTRACIONES', Nombres.terceroAdministracion(organismo()), o.hace(0), {
      abiertoEl: new Date().toISOString(), datos: { campos: ficha.campos || {} }
    });
    U.aviso(AbsentismoTipo.textoAviso(r), 'bueno');
  }

  window.Demo = window.Demo || {};
  window.Demo.absentismo = { construir: construir, alAcabar: alAcabar, PARA_PEGAR: CUATRO_PARA_PEGAR };
})();
