/* ============================================================
   demo/datos-nombres-unidos.js — los nombres repetidos de la copia de pruebas (fila 814,
   docs/814-NOMBRE-FIJO-DE-CADA-USUARIO.md; caso en docs/CASOS-DE-PRUEBA.md):
     - «Marta Ruiz» (el nombre bueno), «marta ruiz» (unido a ella) y «Marta R.» (otro repetido, SIN unir);
     - una nota privada del tablón escrita con «marta ruiz»;
     - «Secretario de prueba» (Secretaría) y «Secretario prueba» (unido a él), con un encargo hecho con
       «Secretario prueba» sobre un asunto de Matrícula, que a Secretaría no le toca por su órgano.
   Todo inventado. Lo llama `Demo.perfil.construir` (js/demo/datos-perfil.js) al final.
   ============================================================ */
(function () {
  'use strict';

  async function construir(o) {
    var BUENA = 'Marta Ruiz', UNIDA = 'marta ruiz', SIN_UNIR = 'Marta R.';
    var SEC = 'Secretario de prueba', SEC_UNIDO = 'Secretario prueba';
    var pedido = function (n) { return Usuarios.anadirSiHaceFalta(App.E.gestor, n); };
    var nuevos = [BUENA, UNIDA, SIN_UNIR, SEC_UNIDO];
    for (var i = 0; i < nuevos.length; i++) await pedido(nuevos[i]);
    await Usuarios.unir(App.E.gestor, UNIDA, BUENA);
    await Usuarios.unir(App.E.gestor, SEC_UNIDO, SEC);

    await Tablon.cambiar(function (lista) {
      lista.push({
        id: U.nuevoId('n'), texto: 'Nota privada de Marta (escrita con «marta ruiz», antes de unir los dos nombres).',
        color: 'amarillo', autor: UNIDA, creado: U.ahora(), para: '', privada: true, hecha: false, hechaPor: '', hechaEl: ''
      });
    });

    /* Un asunto abierto de Matrícula que ni la Jefa ni la Directora tienen por encargo: el del Secretario. */
    var registro = App.E.registro.asuntos || {};
    var clave = Object.keys(registro).filter(function (n) {
      var f = registro[n] || {};
      return f.tipo === 'MATRICULA' && f.estado === 'abierto' && !(f.encargos && f.encargos.length) && String(f.tercero || '').indexOf('Lara Quintero') === -1;
    })[0];
    if (!clave) return;
    var id = o.hace(3).slice(2).replace(/-/g, '') + '-09' + '50000-secretario', cuando = o.hace(3) + 'T09:00:00.000Z';
    await Encargos.cambiar(function (d) {
      d.encargos.push({ id: id, de: SEC_UNIDO, organo: 'Secretaría', cuando: cuando, estado: 'asunto',
        texto: 'Revisar los papeles de matrícula de este alumno antes del cierre de plazo (encargo hecho con el nombre «Secretario prueba»).',
        afecta: null, asunto: { numero: (registro[clave] || {}).numero || '', nombre: clave }, atendidoPor: 'Revisor', atendidoEl: cuando, documentos: [] });
    });
    await App.anotarLista(clave, 'encargos', { anadir: [{ id: id, de: SEC_UNIDO, cuando: cuando }] });
  }

  window.Demo = window.Demo || {};
  window.Demo.nombresUnidos = { construir: construir };
})();
