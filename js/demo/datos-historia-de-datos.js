/* ============================================================
   demo/datos-historia-de-datos.js — los casos de la fila 998 (docs/998-HISTORIA-DE-CAMBIOS-DE-DATOS.md) en la
   copia de pruebas, solo con `?demo=1&auto=1&cambios=1` (y `cambios=muchos`, que añade doce más). Todo inventado:
     - «Castro Reina, Noa» (Nº 2100004): Séneca la trae con otro nombre que en su carpeta («Nora»). Un asunto abierto
       de CERTIFICADO DE NOTAS y su carpeta del ARCHIVO llevan el nombre antiguo; hay una pendiente (aviso de Inicio) y
       su línea de historia (nombre y sexo, «lo trajo Séneca»).
     - «Mantenimientos del Sur, S.A.»: una línea «cambiado a mano por Francisco» (antes «Mantenimientos Sur, S.A.»).
   `?cambios=tutores` (fila 1003) hace todo eso y además deja en el RegAlum tres casos para el siguiente listado: «Ruiz Benítez, Mari»
   (tutora de Bermúdez Ortiz, Álvaro; DNI 45123456K) con un asunto abierto y su carpeta de TUTORES LEGALES, «Cano Mora, Pedro»
   (tutor de Delgado Prieto, Iker; DNI 30111222B) sin ninguna carpeta, Fuentes Calvo, Rubén con NIE (Y1234567X), Ponce Duarte, Rocío
   (tutora de los hermanos Aguilar) y Soto Mora, Elena (tutora de Klein Soto, Ana), también con documento.
   Sin el parámetro no hace nada (no mueve los recuentos de otras pruebas). `Demo.historiaDeDatos.construir({ tipo, crearAsunto, hace })`.
   ============================================================ */
(function () {
  'use strict';
  function modo() { var m = /(?:^|[?&])cambios=([a-z0-9]+)(?:&|$)/.exec(location.search); return m ? m[1] : ''; }

  /* Fila 999 (`?cambios=anteriores`, solo esto): un alumno con dos carpetas del ARCHIVO con otro nombre y su mismo número,
     una empresa con un cambio anterior apuntado a mano con documento, y una línea corregida (Aguilar Ponce, Marina).
     Fila 1024: una carpeta del ARCHIVO con una errata en el apellido de otro alumno, un asunto abierto del formato antiguo con «ESO E»
     delante del nombre de hoy (no debe salir) y una carpeta ya apartada en `noEsCambio` (sale solo en «Ver las que dejé como están»). */
  async function construirAnteriores(o) {
    var lista = ((await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || []).filter(function (p) { return p.id && p.id !== '2100001' && p.id !== '2100004' && p.nombre.indexOf(',') !== -1; });
    var alumno = lista[0];
    if (alumno) {
      var cat = await App.E.archivo.getDirectoryHandle('ALUMNADO', { create: true }), ap = alumno.nombre.split(',')[0].trim();
      await Carpetas.crear(cat, Nombres.terceroAlumno({ nombre: ap + ', Quirino', id: alumno.id }));
      await Carpetas.crear(cat, Nombres.terceroAlumno({ nombre: ap + ', Quirina', id: alumno.id }));
    }
    var errata = lista[3], apartada = lista[4], antiguo = lista[5];
    var cat2 = await App.E.archivo.getDirectoryHandle('ALUMNADO', { create: true }), textoApartada = '';
    if (errata) await Carpetas.crear(cat2, Nombres.terceroAlumno({ nombre: errata.nombre.replace(/^(\S)/, '$1$1'), id: errata.id }));
    if (apartada) {
      textoApartada = Nombres.terceroAlumno({ nombre: 'Música 1º ' + apartada.nombre, id: apartada.id });
      await Carpetas.crear(cat2, textoApartada);
    }
    if (antiguo && o && o.tipo && o.crearAsunto) await o.crearAsunto(o.tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: antiguo.nombre, id: antiguo.id }), o.hace(2), { descripcion: 'ESO E' });
    var dir = await App.E.gestor.getDirectoryHandle(CambiosDocumento.CARPETA, { create: true });
    var nombreDoc = CambiosDocumento.nombreDe({ id: 'demo-sur-antes', fecha: '2025-03-12' }, 'txt');
    var w = await (await dir.getFileHandle(nombreDoc, { create: true })).createWritable();
    await w.write('Escritura de cambio de razón social (documento de demostración).');
    await w.close();
    var quien = 'Francisco', cuando = '2026-12-01T10:00:00.000Z';
    await CambiosDeDatos.cambiar(async function (d) {
      if (apartada) d.noEsCambio = [{ clave: CambiosDeDatos.claveDe(apartada, 'ALUMNADO'), texto: textoApartada, donde: 'ARCHIVO › ALUMNADO', quien: quien, cuando: cuando }];
      d.lineas.push(
        { id: 'demo-sur-antes', clave: 'EMPRESAS:A87654321', categoria: 'EMPRESAS', fecha: '2025-03-12', nombreAntes: 'Mantenimientos Sur, S.A.', nombreDespues: 'Mantenimientos del Sur, S.A.',
          cambios: [{ dato: 'razon', antes: 'Mantenimientos Sur, S.A.', despues: 'Mantenimientos del Sur, S.A.' }], origen: 'anterior', como: 'escritura notarial', quien: quien, cuando: cuando, documento: nombreDoc },
        { id: 'demo-marina', clave: 'ALUMNADO:2100001', categoria: 'ALUMNADO', fecha: '2024-09-01', nombreAntes: 'Aguilar Ponce, Mariana', nombreDespues: 'Aguilar Ponce, Marina',
          cambios: [{ dato: 'nombre', antes: 'Mariana', despues: 'Marina' }], origen: 'anterior', como: 'cambio en el Registro Civil', quien: quien, cuando: cuando,
          correcciones: [{ quien: 'Elena', cuando: '2026-12-02T09:00:00.000Z', antes: '01-sep-2023 · nombre: Mariana → Marina' }] });
    });
  }

  /* Fila 1003 (`?cambios=tutores`): las columnas de documento y sexo de los tutores y el documento de un alumno, en el RegAlum; la tutora con
     asunto abierto y carpeta en el ARCHIVO con su nombre de ahora («Mari»). Los cambios se hacen después, con otro listado. */
  async function construirTutores(o) {
    var texto = (await Carpetas.leerTexto(App.E.datos, 'RegAlum.csv')).replace(/(\r?\n)+$/, '');
    var filas = texto.split(/\r?\n/).map(function (f) { return f.split(';'); });
    var columnas = filas[0].concat(['Documento Primer tutor', 'Sexo Primer tutor', 'DNI/NIE del alumno']);
    var casos = {
      '2100003': { 'Nombre Primer tutor': 'Mari', 'Primer apellido Primer tutor': 'Ruiz', 'Segundo apellido Primer tutor': 'Benítez', 'Documento Primer tutor': '45123456K', 'Sexo Primer tutor': 'M' },
      '2100005': { 'Nombre Primer tutor': 'Pedro', 'Primer apellido Primer tutor': 'Cano', 'Segundo apellido Primer tutor': 'Mora', 'Documento Primer tutor': '30111222B', 'Sexo Primer tutor': 'H' },
      '2100007': { 'DNI/NIE del alumno': 'Y1234567X' },
      '2100001': { 'Documento Primer tutor': '99999999R' },   /* Ponce Duarte, Rocío: tutora de dos hermanos, sin carpetas */
      '2100002': { 'Documento Primer tutor': '99999999R' },
      '2100012': { 'Documento Primer tutor': '88888888Q' }    /* Soto Mora, Elena */
    };
    var salida = [columnas].concat(filas.slice(1).map(function (f) {
      var v = casos[f[1]] || {}, resto = f.concat(['', '', '']);
      return columnas.map(function (c, i) { return v[c] !== undefined ? v[c] : (resto[i] || ''); });
    }));
    await Carpetas.escribirTexto(App.E.datos, 'RegAlum.csv', salida.map(function (f) { return f.join(';'); }).join('\r\n') + '\r\n');
    Datos.olvidar();
    var tutora = Nombres.terceroTutor({ nombre: 'Ruiz Benítez, Mari', documento: '45123456K' });
    await o.crearAsunto(o.tipo, 'TUTORES LEGALES', tutora, o.hace(5), { abiertoEl: o.hace(5) + 'T09:00:00.000Z' });
    await Carpetas.crear(await App.E.archivo.getDirectoryHandle('TUTORES LEGALES', { create: true }), tutora);
  }

  /* Fila 1004 (`?cambios=documento`): en el RegAlum, la tutora «Ruiz Benítez, María» (NIE Y1234567X, de Bermúdez Ortiz, Álvaro) con asunto
     abierto y carpeta del ARCHIVO, y el tutor «Cano Mora, Pedro» (NIE X7654321L, de Delgado Prieto, Iker) sin carpetas; en el personal, «Lozano Vera,
     Carmen» (NIE X1234567L) con asunto abierto y carpeta, y dos personas distintas con el mismo nombre de pila para unir a mano
     («Aranda Gil, Irene» 66554433F y «Aranda Gil, Irene María» 12312312Z). Los cambios se hacen después, con otro listado. */
  async function construirDocumentos(o) {
    var texto = (await Carpetas.leerTexto(App.E.datos, 'RegAlum.csv')).replace(/(\r?\n)+$/, '');
    var filas = texto.split(/\r?\n/).map(function (f) { return f.split(';'); });
    var columnas = filas[0].concat(['Documento Primer tutor', 'Sexo Primer tutor']);
    var casos = {
      '2100003': { 'Nombre Primer tutor': 'María', 'Primer apellido Primer tutor': 'Ruiz', 'Segundo apellido Primer tutor': 'Benítez', 'Documento Primer tutor': 'Y1234567X', 'Sexo Primer tutor': 'M' },
      '2100005': { 'Nombre Primer tutor': 'Pedro', 'Primer apellido Primer tutor': 'Cano', 'Segundo apellido Primer tutor': 'Mora', 'Documento Primer tutor': 'X7654321L', 'Sexo Primer tutor': 'H' }
    };
    var salida = [columnas].concat(filas.slice(1).map(function (f) {
      var v = casos[f[1]] || {}, resto = f.concat(['', '']);
      return columnas.map(function (c, i) { return v[c] !== undefined ? v[c] : (resto[i] || ''); });
    }));
    await Carpetas.escribirTexto(App.E.datos, 'RegAlum.csv', salida.map(function (f) { return f.join(';'); }).join('\r\n') + '\r\n');
    var fichero = 'RelPerCen ' + U.cursoActual() + '.csv', rel = (await Carpetas.leerTexto(App.E.datos, fichero)).replace(/(\r?\n)+$/, '');
    rel += '\r\n' + [['Lozano Vera, Carmen', 'X1234567L', 'Música P.E.S.', '01/09/2019', '', '650777888', 'clozano@correo-demo.es', 'Música'],
      ['Aranda Gil, Irene', '66554433F', 'Dibujo P.E.S.', '01/09/2014', '', '650888999', 'iaranda@correo-demo.es', 'Dibujo'],
      ['Aranda Gil, Irene María', '12312312Z', 'Dibujo P.E.S.', '01/09/2021', '', '650999000', 'imaria@correo-demo.es', 'Dibujo']].map(function (f) { return f.join(';'); }).join('\r\n') + '\r\n';
    await Carpetas.escribirTexto(App.E.datos, fichero, rel);
    Datos.olvidar();
    var tutora = Nombres.terceroTutor({ nombre: 'Ruiz Benítez, María', documento: 'Y1234567X' });
    await o.crearAsunto(o.tipo, 'TUTORES LEGALES', tutora, o.hace(5), { abiertoEl: o.hace(5) + 'T09:00:00.000Z' });
    await Carpetas.crear(await App.E.archivo.getDirectoryHandle('TUTORES LEGALES', { create: true }), tutora);
    var carmen = Nombres.terceroPersonal({ nombre: 'Lozano Vera, Carmen', documento: 'X1234567L' });
    await o.crearAsunto(o.tipo, 'PERSONAL', carmen, o.hace(4), { abiertoEl: o.hace(4) + 'T09:00:00.000Z' });
    await Carpetas.crear(await App.E.archivo.getDirectoryHandle('PERSONAL', { create: true }), carmen);
  }

  async function construir(o) {
    var m = modo();
    if (m === 'anteriores') return construirAnteriores(o);
    if (!m || !o || !o.tipo) return;
    var viejo = Nombres.terceroAlumno({ nombre: 'Castro Reina, Nora', id: '2100004' });
    var nuevo = Nombres.terceroAlumno({ nombre: 'Castro Reina, Noa', id: '2100004' });
    await o.crearAsunto(o.tipo, 'ALUMNADO', viejo, o.hace(6), { abiertoEl: o.hace(6) + 'T09:00:00.000Z' });
    var cat = await App.E.archivo.getDirectoryHandle('ALUMNADO', { create: true });
    await Carpetas.crear(cat, viejo);

    var hoy = U.hoyIso();
    var linea = { id: 'demo-noa', clave: 'ALUMNADO:2100004', categoria: 'ALUMNADO', fecha: hoy, nombreAntes: 'Castro Reina, Nora', nombreDespues: 'Castro Reina, Noa',
      cambios: [{ dato: 'nombre', antes: 'Nora', despues: 'Noa' }, { dato: 'sexo', antes: 'M', despues: 'H' }], origen: 'seneca', quien: '', cuando: U.ahora() };
    var pendiente = { id: 'demo-noa', clave: 'ALUMNADO:2100004', categoria: 'ALUMNADO', numero: '2100004', textoAntes: viejo, textoDespues: nuevo,
      nombreDespues: 'Castro Reina, Noa', cambios: linea.cambios, faltan: 0, aplicando: null };
    var manual = { id: 'demo-sur', clave: 'EMPRESAS:A87654321', categoria: 'EMPRESAS', fecha: hoy, nombreAntes: 'Mantenimientos Sur, S.A.', nombreDespues: 'Mantenimientos del Sur, S.A.',
      cambios: [{ dato: 'razon', antes: 'Mantenimientos Sur, S.A.', despues: 'Mantenimientos del Sur, S.A.' }], origen: 'a-mano', quien: 'Francisco', cuando: U.ahora() };

    var lista = [];
    if (m === 'muchos') {
      try { lista = ((await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || []).filter(function (p) { return p.id && p.id !== '2100004'; }).slice(0, 12); } catch (e) { lista = []; }
    }
    await CambiosDeDatos.cambiar(async function (d) {
      d.lineas.push(linea, manual);
      d.pendientes.push(pendiente);
      lista.forEach(function (p, i) {
        var previo = Nombres.terceroAlumno({ nombre: p.nombre.replace(/,\s*/, ', X'), id: p.id });
        var c = [{ dato: 'nombre', antes: 'X' + p.nombre.split(',').slice(1).join(',').trim(), despues: p.nombre.split(',').slice(1).join(',').trim() }];
        d.pendientes.push({ id: 'demo-m' + i, clave: 'ALUMNADO:' + p.id, categoria: 'ALUMNADO', numero: p.id, textoAntes: previo,
          textoDespues: Nombres.terceroAlumno({ nombre: p.nombre, id: p.id }), nombreDespues: p.nombre, cambios: c, faltan: 0, aplicando: null });
      });
    });
    if (m === 'tutores') await construirTutores(o);
    if (m === 'documento') await construirDocumentos(o);
  }

  window.Demo = window.Demo || {};
  window.Demo.historiaDeDatos = { construir: construir };
})();
