/* ============================================================
   demo/datos-aula.js — lo que necesita la fila 723 (docs/723-AULA-CONVIVENCIA-NOTA-Y-SEGUIMIENTO.md)
   en la copia de pruebas, solo con `?demo=1&auto=1&aula=1`:
     - el tipo «EXPULSIÓN AULA CONVIVENCIA» (alumnado, alias «EXPULSIÓN AULA CONVICENCIA» (el nombre de antes de la fila 835) y «EXPULSIÓN CASA») con su guía genérica de
       antes y un asunto abierto suyo, con hitos;
     - al acabar de montar, la pasada de js/aula-convivencia.js (el tipo pasa a «Sin hitos», con sus dos
       datos, sus dos tipos de documento con recorrido, sus dos plantillas y su lista de tres tareas);
     - y dos asuntos nuevos de ese tipo: uno con «Primer día» y «Días lectivos» puestos y otro sin ellos.
   Todo inventado. `Demo.aula.construir({ crearTipoConGuia, crearAsunto, hace })` y `Demo.aula.alAcabar()`
   los llama js/demo/datos.js.
   ============================================================ */
(function () {
  'use strict';

  var o = null;

  function pedido() { return /(?:^|[?&])aula=1(?:&|$)/.test(location.search); }
  /* Fila 1036: `&aviso=1` añade lo que pide la lectura del texto de Jefatura (alumnado de nombres difíciles y asuntos cercanos).
     Aparte de `aula=1` para no cambiar el alumnado de las demás pruebas del aula. */
  function conAviso() { return pedido() && /(?:^|[?&])aviso=1(?:&|$)/.test(location.search); }

  /* Alumnado inventado para RegAlum.csv (mismas columnas que js/demo/datos-ficheros.js): apellidos compuestos, partículas,
     nombres árabes inventados, tres palabras de apellido y dos con el mismo nombre y apellidos (los de Soler Vega ya están). */
  function alumnadoDelAviso(ano) {
    if (!conAviso()) return [];
    var fila = function (n, id, curso, unidad, nac) { return [n, id, curso, unidad, '20' + ano, 'Matriculado', nac, '600' + id.slice(-6), 'tutor.' + id + '@correo-demo.es']; };
    return [
      fila('Vera Montes, Lucas', '2101001', '1º de E.S.O.', '1º F', '12/02/2014'),
      fila('Sanz Rey, Noa', '2101002', '1º de E.S.O.', '1º G', '03/05/2014'),
      fila('Pérez Gil, Hugo', '2101003', '2º de E.S.O.', '2º D', '19/09/2012'),
      fila('De la Cruz Ruiz, Álvaro', '2101004', '3º de E.S.O.', '3º D', '07/01/2011'),
      fila('Ben Ali, Yusuf Amin', '2101005', '2º de E.S.O.', '2º D', '28/06/2012'),
      fila('Haddad Rahmani, Samira', '2101006', '1º de E.S.O.', '1º F', '14/11/2013'),
      fila('Ruiz de la Torre Vidal, Inés', '2101007', '4º de E.S.O.', '4º B', '30/03/2010'),
      fila('García-Lomas Prieto, Julia', '2101008', '1º de Bachillerato', '1º Bach B', '22/08/2009')
    ];
  }

  async function construir(opciones) {
    if (!pedido()) return;
    o = opciones;
    var tipo = await o.crearTipoConGuia('EXPULSIÓN AULA CONVIVENCIA', 'ALUMNADO', [
      { id: 'ex-1', titulo: 'Tramitar', cuerpo: '<p>Preparar y enviar.</p>', responsable: 'yo' },
      { id: 'ex-2', titulo: 'Esperar respuesta', cuerpo: '<p>De la familia.</p>', responsable: 'yo' },
      { id: 'ex-3', titulo: 'Archivar', cuerpo: '<p>Cuando esté todo.</p>', responsable: 'yo' }
    ], null);
    tipo.alias = ['EXPULSIÓN AULA CONVICENCIA', 'EXPULSIÓN CASA'];
    tipo.nombreCorto = 'EXPUL. AULA CONVIVENCIA';
    await App.guardarTipos();
    await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Soto Lara, Daniel', id: '2100081' }), o.hace(12), { abiertoEl: o.hace(12) + 'T09:00:00.000Z' });
  }

  async function ponerDato(clave, nombreCampo, valor) {
    var campos = await Campos.leer(App.E.gestor);
    var propio = (campos.propios || []).filter(function (p) { return p.nombre === nombreCampo; })[0];
    if (!propio) return;
    await CampoDesdeElAsunto._i.escribirEnAsunto({ nombre: clave }, Campos.claveDeCampo({ origen: 'propio', id: propio.id }), { valor: valor });
  }

  /* Ya montado todo lo demás: la pasada, y los dos asuntos nuevos (ya con la guía de tres tareas). */
  async function alAcabar() {
    if (!pedido() || !window.AulaConvivencia || !o) return;
    var r = null;
    for (var i = 0; i < 40 && !r; i++) {   /* la pasada espera a que no haya un guardado en marcha */
      r = await AulaConvivencia.pasada({ forzar: true });
      if (!r) await new Promise(function (ok) { setTimeout(ok, 250); });
    }
    if (!r) return;
    var tipo = App.E.tipos.filter(function (t) { return t.tipo === 'EXPULSIÓN AULA CONVIVENCIA'; })[0];
    var con = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Rubio Vega, Marina', id: '2100082' }), o.hace(1), { abiertoEl: o.hace(1) + 'T09:00:00.000Z' });
    var hugo = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Lara Pardo, Hugo', id: '2100083' }), o.hace(0), { abiertoEl: o.hace(0) + 'T09:00:00.000Z' });
    await ponerDato(con, 'Primer día', '2026-11-23');
    await ponerDato(con, 'Días lectivos', '3');
    if (window.Demo.cambios) await Demo.cambios.sembrar(tipo.tipo, [con, hugo]);   /* fila 824: cambios por repasar en la guía */
    if (window.Demo.ayudas) { try { await Demo.ayudas.construir(o); } catch (e) { /* la demostración sale igual, sin el tipo de las ayudas */ } }   /* fila 923: CERT. MATRICULA con sus ayudas */
    if (conAviso()) { try { await construirAviso(tipo); } catch (e) { /* la demostración sale igual, sin los asuntos cercanos */ } }
    if (conAviso() && window.Demo.aulaCorreos) { try { await Demo.aulaCorreos.sembrarRegistro(); } catch (e) { /* sin lo que repartió el compañero */ } }   /* fila 1037 */
    U.aviso('El tipo «' + r.tipo + '» ya lleva su guía de tareas, con la nota a la familia.', 'bueno');
  }

  /* Fila 1036: Vera Montes, Lucas con un asunto ABIERTO con primer día el 14 de diciembre de 2026 (a siete días del 21);
     Sanz Rey, Noa con uno CERRADO del mismo 21 de diciembre; Haddad Rahmani, Samira con uno CERRADO del 14. */
  async function construirAviso(tipo) {
    var campos = await Campos.leer(App.E.gestor);
    var propio = function (n) { return (campos.propios || []).filter(function (p) { return p.nombre === n; })[0]; };
    var pd = propio('Primer día'), dl = propio('Días lectivos');
    if (!pd || !dl) return;
    var kPd = Campos.claveDeCampo({ origen: 'propio', id: pd.id }), kDl = Campos.claveDeCampo({ origen: 'propio', id: dl.id });
    var lucas = await o.crearAsunto(tipo, 'ALUMNADO', Nombres.terceroAlumno({ nombre: 'Vera Montes, Lucas', id: '2101001' }), '2026-12-14', { abiertoEl: '2026-12-14T09:00:00.000Z' });
    await ponerDato(lucas, 'Primer día', '2026-12-14');
    await ponerDato(lucas, 'Días lectivos', '2');
    var cerrados = [['Sanz Rey, Noa', '2101002', '2026-12-21'], ['Haddad Rahmani, Samira', '2101006', '2026-12-14']];
    for (var i = 0; i < cerrados.length; i++) {
      var c = cerrados[i], tercero = Nombres.terceroAlumno({ nombre: c[0], id: c[1] });
      var nombre = Nombres.montarAsunto({ fecha: c[2], tipo: Nombres.tipoParaCarpeta(tipo), categoria: 'ALUMNADO', curso: '', grupo: '', campos: [], descripcion: '', tercero: tercero, numero: '' }).nombre;
      var destino = await Carpetas.bajar(App.E.archivo, ['ALUMNADO', tercero], true);
      var carpeta = await Carpetas.crear(destino, nombre);
      var ficha = { estado: 'cerrado', tipo: tipo.tipo, categoria: 'ALUMNADO', tercero: tercero, abiertoEl: c[2] + 'T09:00:00.000Z', cerradoEl: c[2] + 'T15:00:00.000Z', campos: {} };
      ficha.campos[kPd] = { valor: c[2], enNombre: false }; ficha.campos[kDl] = { valor: '2', enNombre: false };
      await FichaArchivo.escribir(carpeta, ficha);
    }
    if (window.IndiceArchivo) await IndiceArchivo.guardar(await IndiceArchivo.construir());   /* lo cerrado entra en el índice del ARCHIVO… */
    /* …y en base/, que es de donde lo lee la pantalla (`Base.leer`). Si ya hay una pasada en marcha, se espera y se repite. */
    for (var i = 0; window.BasePonerAlDia && i < 80; i++) {
      var r = await BasePonerAlDia.ponerAlDia();
      if (r && r.ok) break;
      await new Promise(function (ok) { setTimeout(ok, 250); });
    }
  }

  window.Demo = window.Demo || {};
  window.Demo.aula = { construir: construir, alAcabar: alAcabar, alumnadoDelAviso: alumnadoDelAviso };
})();
