/* ============================================================
   demo/datos-union.js — los casos de la fila 1007 (docs/1007-UNIR-FICHA-A-MANO.md) en la copia de pruebas, solo con
   `?demo=1&auto=1&union=1` (y `union=choque`, que añade un caso donde una carpeta chocaría). Todo inventado:
     - «Blázquez Somorierra, Paula» (documento 12121212Q): ficha hecha a mano con una errata, con teléfono y correo, un asunto
       abierto y dos carpetas archivadas (una con el nombre del tercero al final). Séneca trae «Blázquez Somosierra, Paula»
       (34343434W), que ya no está en el centro (cese pasado) y tiene su carpeta del ARCHIVO con otra carpeta archivada.
     - `union=choque`: «Mena Soto, Rosa» (a mano, 56565656E) y «Mena Soto, Rosa María» (Séneca, 78787878T): las dos tienen en el
       ARCHIVO una carpeta con el mismo nombre («251001 A25-0200 CERT. NOTAS»), así que al unirlas chocan.
   Sin el parámetro no hace nada (no mueve los recuentos de otras pruebas). `Demo.union.construir({ tipo, crearAsunto, hace })`.
   ============================================================ */
(function () {
  'use strict';
  function modo() { var m = /(?:^|[?&])union=([a-z0-9]+)(?:&|$)/.exec(location.search); return m ? m[1] : ''; }

  async function anadirLinea(fichero, linea) {
    var t = (await Carpetas.leerTexto(App.E.datos, fichero)) || '';
    await Carpetas.escribirTexto(App.E.datos, fichero, t.replace(/(\r?\n)*$/, '\r\n') + linea.join(';') + '\r\n');
  }

  async function archivada(tercero, subcarpetas) {
    var cat = await App.E.archivo.getDirectoryHandle('PERSONAL', { create: true });
    var dir = await Carpetas.crear(cat, tercero);
    for (var i = 0; i < subcarpetas.length; i++) await Carpetas.crear(dir, subcarpetas[i]);
  }

  async function construir(o) {
    var m = modo();
    if (!m || !o || !o.tipo) return;
    var fichero = 'RelPerCen ' + U.cursoActual() + '.csv';
    var cese = o.hace(20).split('-').reverse().join('/');
    await anadirLinea(fichero, ['Blázquez Somosierra, Paula', '34343434W', 'Educación Física P.E.S.', '01/09/2018', cese, '650121212', 'pblazquez@correo-demo.es', 'Educación Física']);
    var personal = (await Carpetas.leerTexto(App.E.datos, 'personal.csv')) || 'Nombre;Documento;Puesto;Teléfono;Correo;Fecha de cese;Unida a\r\n';
    var cab = personal.split(/\r?\n/)[0].split(';');
    function fila(v) { return cab.map(function (c) { return v[c] || ''; }).join(';'); }
    var nuevas = [fila({ Nombre: 'Blázquez Somorierra, Paula', Documento: '12121212Q', Puesto: 'Educación Física PES', 'Teléfono': '655000111', Correo: 'paula.blazquez@correo-demo.es' })];
    if (m === 'choque') {
      await anadirLinea(fichero, ['Mena Soto, Rosa María', '78787878T', 'Lengua P.E.S.', '01/09/2015', '', '650343434', 'rmena@correo-demo.es', 'Lengua']);
      nuevas.push(fila({ Nombre: 'Mena Soto, Rosa', Documento: '56565656E', Puesto: 'Lengua' }));
    }
    await Carpetas.escribirTexto(App.E.datos, 'personal.csv', personal.replace(/(\r?\n)*$/, '\r\n') + nuevas.join('\r\n') + '\r\n');
    Datos.olvidar();

    var errata = Nombres.terceroPersonal({ nombre: 'Blázquez Somorierra, Paula', documento: '12121212Q' });
    var buena = Nombres.terceroPersonal({ nombre: 'Blázquez Somosierra, Paula', documento: '34343434W' });
    await o.crearAsunto(o.tipo, 'PERSONAL', errata, o.hace(3), { abiertoEl: o.hace(3) + 'T09:00:00.000Z' });
    await archivada(errata, ['250115 A25-0101 CERT. NOTAS', '250210 CERT. NOTAS ' + errata]);
    await archivada(buena, ['240930 A24-0300 CERT. NOTAS']);
    if (m === 'choque') {
      await archivada(Nombres.terceroPersonal({ nombre: 'Mena Soto, Rosa', documento: '56565656E' }), ['251001 A25-0200 CERT. NOTAS']);
      await archivada(Nombres.terceroPersonal({ nombre: 'Mena Soto, Rosa María', documento: '78787878T' }), ['251001 A25-0200 CERT. NOTAS']);
    }
  }

  window.Demo = window.Demo || {};
  window.Demo.union = { construir: construir };
})();
