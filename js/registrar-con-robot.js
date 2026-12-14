/* ============================================================
   registrar-con-robot.js — «Registrar» con el robot de Séneca desde cualquier sitio
   (10-dic-2026, fila 910, docs/910-ROBOT-EN-TODOS-LOS-REGISTRAR.md).

   La fila 903 puso el robot solo en la tarea de papel. Aquí está la función común que llaman los otros «Registrar»:
   la tarea «Registrar» de una guía antigua (mesa del hito), el «⋯» del documento en la mesa y el «Registrar» de la lista
   de documentos de la ficha. `intentar` devuelve true si el asiento ha ido al robot; si devuelve false (sin robot en ese
   Chrome, «solo consultar», o se ha cancelado la pregunta de entrada o salida), quien llama hace lo de siempre
   (`Registro.abrirCuadro`) salvo que `cancelado` sea true: entonces no se hace nada.
   El sentido (entrada o salida): el de la tarea de la guía si lo trae; si no, el recorrido guardado del tipo de
   documento; si tampoco, una sola pregunta «¿Entrada o salida?». Nunca se inventa.
   ============================================================ */
var RegistrarConRobot = (function () {

  /* Función pura. El sentido de la receta de una tarea de la guía: 'E', 'S' o '' (sin elegir). */
  function sentidoDeReceta(g) {
    var s = g && g.receta && g.receta.sentido;
    return s === 'entrada' ? 'E' : (s === 'salida' ? 'S' : '');
  }

  /* Función pura. El sentido que dice el recorrido guardado del tipo; '' si no se sabe.
     `tiene`: ¿el tipo tiene recorrido guardado? (sin él, `RecorridoTipo.de` da «nos llega», que aquí NO cuenta como entrada).
     `yaEntrada`: ¿el documento ya tiene registro de entrada? (para «nos llega y lo devolvemos») */
  function sentidoDeTipo(tiene, rec, yaEntrada) {
    if (!tiene || !rec) return '';
    if (rec.entra && rec.devuelve) return yaEntrada ? 'S' : 'E';
    return rec.entra ? 'E' : 'S';
  }

  /* La pregunta de siempre de la app, con «Entrada» dentro del cuadro y «Salida» y «Cancelar» abajo. Devuelve 'E', 'S' o '' (cancelado). */
  async function preguntarSentido() {
    var elegido = '';
    var cuerpo = '<p>No sé si este documento se registra de entrada o de salida.</p>' +
      '<p><button type="button" class="boton" id="reg-robot-entrada">Entrada</button></p>';
    var promesa = U.preguntar('¿Entrada o salida?', cuerpo, 'Salida');
    var b = document.getElementById('reg-robot-entrada');
    if (b) b.onclick = function () { elegido = 'E'; document.getElementById('cuadro-aceptar').click(); };
    var ok = await promesa;
    if (elegido) return elegido;
    return ok ? 'S' : '';
  }

  async function sentidoDelDocumento(a, nombre, tipoYDatos) {
    var l = Documentos.leerNombre(nombre, a.ficha), tipo = l.tipo || '';
    var tiene = !!tipo && window.RecorridoTipo && RecorridoTipo.tiene(tipo);
    var rec = tiene ? RecorridoTipo.de(tipo) : null;
    var yaEntrada = false;
    if (tiene && rec.devuelve && l.numero && window.DocumentosDatos) {
      var d = DocumentosDatos.de(a.ficha, l.numero);
      yaEntrada = !!d && (d.registros || []).some(function (r) { return r && r.sentido !== 'S'; });
    }
    tipoYDatos.rec = rec || { entra: true };
    return sentidoDeTipo(tiene, rec, yaEntrada);
  }

  /* `o`: { sentido: 'E' | 'S' | '' (el de la tarea de la guía), alTerminar, antes (lo que va antes de mandarlo) }. Devuelve { robot, cancelado } (los dos true o false). */
  async function intentar(a, nombre, o) {
    o = o || {};
    var no = { robot: false, cancelado: false };
    if (!window.RobotSeneca || (window.SoloConsulta && SoloConsulta.activo()) || !(await RobotSeneca.hayExtension())) return no;
    var previo = await RobotSeneca.antesDeRegistrar();   /* fila 953: robot antiguo, Séneca cerrado o un registro a medias */
    if (previo === 'nada') return { robot: false, cancelado: true };
    if (previo === 'usual') return no;
    var datos = {}, sentido = o.sentido || '';
    var deTipo = await sentidoDelDocumento(a, nombre, datos);
    if (!sentido) sentido = deTipo;
    if (!sentido) {
      sentido = await preguntarSentido();
      if (!sentido) return { robot: false, cancelado: true };
    }
    if (o.antes) await o.antes();   /* fila 902: el hueco para el sello, solo si ya se sabe que se va a registrar */
    if (window.RutaCopia) await RutaCopia.alCopiarRuta(a, RutaCarpetas.modoDe(a), { nombre: nombre, subcarpeta: '' });   /* la copia de seguridad que necesita el sellado al llegar, como en la tarea de papel */
    var alLlegar = function () {
      if (window.HitosPanel) HitosPanel.programarRepintado();
      if (window.FichaDocumentos) { try { FichaDocumentos.pintar(a); } catch (e) { /* no crítico */ } }
      if (o.alTerminar) o.alTerminar();
    };
    var ok = await RobotSeneca.registrar(a, nombre, datos.rec, '', alLlegar, sentido);
    return { robot: ok, cancelado: false };
  }

  return { sentidoDeReceta: sentidoDeReceta, sentidoDeTipo: sentidoDeTipo, intentar: intentar };
})();
window.RegistrarConRobot = RegistrarConRobot;
