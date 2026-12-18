/* ============================================================
   demo/datos-pasar-administraciones.js — los casos de la fila 1008 (docs/1008-PASAR-A-ADMINISTRACIONES-DESDE-LA-FICHA.md)
   en la copia de pruebas, solo con `?demo=1&auto=1&pasar=1`. Todo inventado:
     - «DTMa EDU-SG RRHH»: ficha del Personal hecha a mano que en realidad es un departamento («Recursos Humanos») de la
       «Delegación de Mentira», que ya existe en Administraciones. Tiene un asunto abierto y uno cerrado en el ARCHIVO.
     - «Ayuntamiento Falso P2900700D»: otra ficha hecha a mano que es un organismo que NO existe aún (para «A una nueva»),
       con un asunto abierto (y, en el archivo, una carpeta con un fichero suelto de verdad: fila 1015).
   Sin el parámetro no hace nada. `Demo.pasarAdministraciones.construir({ tipo, crearAsunto, hace })`.
   ============================================================ */
(function () {
  'use strict';
  function activo() { return /(?:^|[?&])pasar=1(?:&|$)/.test(location.search); }

  async function construir(o) {
    if (!activo() || !o || !o.tipo) return;
    var personal = (await Carpetas.leerTexto(App.E.datos, 'personal.csv')) || 'Nombre;Documento;Puesto;Teléfono;Correo;Fecha de cese;Unida a\r\n';
    var cab = personal.split(/\r?\n/)[0].split(';');
    function fila(v) { return cab.map(function (c) { return v[c] || ''; }).join(';'); }
    await Carpetas.escribirTexto(App.E.datos, 'personal.csv', personal.replace(/(\r?\n)*$/, '\r\n') +
      [fila({ Nombre: 'DTMa EDU-SG RRHH', Correo: 'rrhh@example.com', 'Teléfono': '600 000 009' }), fila({ Nombre: 'Ayuntamiento Falso P2900700D' })].join('\r\n') + '\r\n');
    /* Un departamento «Recursos Humanos» en la Delegación de Mentira, que ya existe. */
    var texto = await Carpetas.leerTexto(App.E.datos, 'administraciones.json');
    if (texto) {
      var d = JSON.parse(texto);
      d.organismos.forEach(function (x) { if (x.id === 'org-demo1') x.departamentos.push({ id: 'dep-demo-rrhh', nombre: 'Recursos Humanos', correo: 'rrhh@example.com', telefono: '', contacto: '', dir3: '', hijos: [] }); });
      await Carpetas.escribirTexto(App.E.datos, 'administraciones.json', JSON.stringify(d, null, 1));
    }
    if (window.Datos) Datos.olvidar();
    var rrhh = Nombres.terceroPersonal({ nombre: 'DTMa EDU-SG RRHH', documento: '' });
    var ayto = Nombres.terceroPersonal({ nombre: 'Ayuntamiento Falso P2900700D', documento: '' });
    await o.crearAsunto(o.tipo, 'PERSONAL', rrhh, o.hace(2), { abiertoEl: o.hace(2) + 'T09:00:00.000Z' });
    await o.crearAsunto(o.tipo, 'PERSONAL', ayto, o.hace(4), { abiertoEl: o.hace(4) + 'T09:00:00.000Z' });
    var cat = await App.E.archivo.getDirectoryHandle('PERSONAL', { create: true });
    var dir = await Carpetas.crear(cat, rrhh);
    await Carpetas.crear(dir, '250301 A25-0300 CERT. NOTAS');
    /* Fila 1015: la carpeta vieja de «DTMa EDU-SG RRHH» lleva un fichero oculto de sincronización (cuenta como vacía y se quita);
       la de «Ayuntamiento Falso» lleva un fichero de verdad (se queda y sale el aviso ámbar). */
    await Carpetas.escribirTexto(dir, 'desktop.ini', '[.ShellClassInfo]');
    var dirAyto = await Carpetas.crear(cat, ayto);
    await Carpetas.crear(dirAyto, '250302 A25-0301 CERT. NOTAS');
    await Carpetas.escribirTexto(dirAyto, 'nota suelta.txt', 'esto no es de sincronización');
  }

  window.Demo = window.Demo || {};
  window.Demo.pasarAdministraciones = { construir: construir };
})();
