/* ============================================================
   demo/datos-aula-correos.js — los correos de Jefatura del aula de convivencia (fila 1037, docs/1037-ASUNTOS-DEL-AULA-DESDE-EL-CORREO.md),
   en la copia de pruebas, solo con `?demo=1&auto=1&aula=1&aviso=1`. Todo inventado:

     demo-aula-1  el correo de Jefatura con tres alumnos y sus PDF del correo y del hilo (para crear los tres asuntos);
     demo-aula-2  el mismo correo que un compañero ya repartió (otro hilo, misma matrícula): sale en gris;
     demo-aula-3  una respuesta del hilo que un compañero repartió, con un cambio de fechas de Lucas Vera Montes;
     demo-aula-4  un correo con dos alumnos y un documento adjunto.

   Lo llama js/demo/datos-resto.js (los correos) y js/demo/datos-aula.js (el registro del compañero, en _GESTOR).
   ============================================================ */
(function () {
  'use strict';
  window.Demo = window.Demo || {};

  function pedido() { return /(?:^|[?&])aula=1(?:&|$)/.test(location.search) && /(?:^|[?&])aviso=1(?:&|$)/.test(location.search); }

  var JEFATURA = { nombre: 'Ana Ruiz (Jefatura de Estudios)', correo: 'jefatura@correo-demo.es' };
  var ENLACE = 'https://mail.google.com/mail/u/0/#search/aula+de+convivencia';

  function textoPrimero() {
    return 'Buenas tardes,\nSoy Ana Ruiz, sustituta de Rosa Luna.\n\n' +
      'Para la semana que viene, tendremos tres alumnos para el aula de convivencia:\n' +
      'Hugo Pérez Gil de 2º ESO D estará 2 días lectivos; el 21 y 22 de diciembre.\n' +
      'Álvaro de la Cruz Ruiz de 3º ESO D estará 2 días lectivos; el 21 y 22 de diciembre.\n' +
      'Yusuf Ben Ali de 2º ESO D estará 2 días lectivos; el 21 y 22 de diciembre.\n\n' +
      'Agradecería que se avisara a las familias y se pidiera tarea a los profesores.';
  }

  function correos(pdf) {
    var uno = {
      id: 'demo-aula-1', asunto: 'ALUMNADO PARA EL AULA DE CONVIVENCIA', texto: textoPrimero(), de: JEFATURA, correos: [JEFATURA.correo],
      fecha: '2026-12-18T09:10:00.000Z', fechaUltimo: '2026-12-18T09:10:00.000Z', mensajes: 1, adjuntos: [], enlace: ENLACE,
      matriculas: ['<aula-1@jefatura-demo.es>'], pdf: 'demo-aula-1 - hilo.pdf', pdfMensaje: 'demo-aula-1 - mensaje.pdf'
    };
    var dos = {
      id: 'demo-aula-2', asunto: 'Aula de convivencia: alumnado del martes', de: JEFATURA, correos: [JEFATURA.correo],
      texto: 'Buenas,\nEl martes 22 de diciembre estarán en el aula de convivencia:\n- García-Lomas Prieto, Julia (1º Bach B)\n- Ruiz de la Torre Vidal, Inés (4º B)\nSon 1 día lectivo.',
      fecha: '2026-12-18T10:00:00.000Z', fechaUltimo: '2026-12-18T10:00:00.000Z', mensajes: 1, adjuntos: [], enlace: ENLACE,
      matriculas: ['<aula-2@jefatura-demo.es>']
    };
    var tres = {
      id: 'demo-aula-3', asunto: 'Re: Alumnado para el aula de convivencia (semana del 21)', de: JEFATURA, correos: [JEFATURA.correo],
      texto: 'Buenas,\nCorrección: Lucas Vera Montes de 1º ESO F estará 2 días lectivos; el 21 y 22 de diciembre.\n\n' +
        'El 18 dic 2026, Ana Ruiz escribió:\n> Para la semana que viene, tendremos tres alumnos para el aula de convivencia:\n> Hugo Pérez Gil de 2º ESO D estará 2 días lectivos; el 21 y 22 de diciembre.',
      fecha: '2026-12-18T08:00:00.000Z', fechaUltimo: '2026-12-19T09:00:00.000Z', mensajes: 2, adjuntos: [], enlace: ENLACE,
      matriculas: ['<aula-3@jefatura-demo.es>']
    };
    var cuatro = {
      id: 'demo-aula-4', asunto: 'Aula de convivencia del miércoles y tareas', de: JEFATURA, correos: [JEFATURA.correo],
      texto: 'Buenos días,\nEl miércoles 23 de diciembre estarán en el aula de convivencia Julia García-Lomas Prieto 1º Bach B y Inés Ruiz de la Torre Vidal 4º B, 1 día lectivo. Adjunto las tareas.',
      fecha: '2026-12-19T09:30:00.000Z', fechaUltimo: '2026-12-19T09:30:00.000Z', mensajes: 1, adjuntos: ['tareas del aula.pdf'], enlace: ENLACE,
      matriculas: ['<aula-4@jefatura-demo.es>']
    };
    return [uno, dos, tres, cuatro];
  }

  async function sembrarCorreos(disco, pdf) {
    if (!pedido() || !disco || !disco.bandeja) return;
    var lista = correos();
    var ficheros = ['demo-aula-1 - hilo.pdf', 'demo-aula-1 - mensaje.pdf', 'tareas del aula.pdf'];
    for (var i = 0; i < ficheros.length; i++) await Carpetas.escribirBytes(disco.bandeja, ficheros[i], pdf, 'application/pdf');
    for (var k = 0; k < lista.length; k++) await Carpetas.guardarJson(disco.bandeja, lista[k].id + '.json', lista[k]);
  }

  /* Lo que ya repartió un compañero (en _GESTOR): el correo 2 con otro hilo y la misma matrícula, y el hilo de la respuesta (correo 3). */
  async function sembrarRegistro() {
    if (!pedido() || !App.E.gestor) return;
    var tres = [{ nombre: 'Demo uno', numero: '', persona: 'García-Lomas Prieto, Julia' }, { nombre: 'Demo dos', numero: '', persona: 'Ruiz de la Torre Vidal, Inés' }, { nombre: 'Demo tres', numero: '', persona: 'Soler Vega, Adrián' }];
    var hilos = [
      { id: 'hilo-del-companero', matriculas: ['<aula-2@jefatura-demo.es>'], visto: 1, asuntos: tres, por: 'Elena Rubio', el: '2026-12-18T10:30:00.000Z' },
      { id: 'demo-aula-3', matriculas: ['<aula-3@jefatura-demo.es>'], visto: 1, asuntos: tres.slice(0, 2), por: 'Elena Rubio', el: '2026-12-18T11:00:00.000Z' }
    ];
    await Carpetas.escribirTexto(App.E.gestor, 'aula-correos.json', JSON.stringify({ hilos: hilos }, null, 2));
    if (window.BandejaAulaRegistro) BandejaAulaRegistro.olvidar();
  }

  window.Demo.aulaCorreos = { sembrarCorreos: sembrarCorreos, sembrarRegistro: sembrarRegistro };
})();
