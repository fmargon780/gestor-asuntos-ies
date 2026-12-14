/* ============================================================
   recorrido-tipo.js — el recorrido de cada tipo de documento
   (17-nov-2026, fila 698, docs/698-RECORRIDO-DEL-TIPO-DE-DOCUMENTO.md).

   El recorrido de un papel se escribe una sola vez, en su tipo de
   documento, y vale para todos los documentos de ese tipo en todos los
   trámites. Esta fila solo lo guarda y lo da a leer; lo usan las filas
   siguientes (703 a 705). La ventana está en js/recorrido-tipo-ventana.js.

   Se guarda aparte, en `_GESTOR/recorridos-tipos.json`
   ({ version: 1, recorridos: { "COMUNICACION": { entra, devuelve, firma, registro,
   registroSalida, envia, aquien, via } } }), porque `tipos-documento.json` es una lista de
   nombres. Un tipo que nunca ha tenido recorrido sale como «Nos llega · no
   se registra»; la app no rellena ninguno a partir de las plantillas.
   ============================================================ */
var RecorridoTipo = (function () {

  var FICHERO = 'recorridos-tipos.json';
  var FIRMAS = ['Nadie', 'Administración', 'Secretaría', 'Secretaría, con visto bueno de Dirección', 'Dirección', 'Jefatura de Estudios'];
  var AQUIEN = ['Familia', 'Interesado', 'Quien lo pide', 'Tutor/a del grupo', 'Personas relacionadas', 'Otro centro u organismo', 'Proveedor'];   /* fila 782: «Otro centro u organismo»; fila 881: «Proveedor», el último */
  /* Fila 782: la Ventanilla Electrónica es una vía más de «Por dónde» (no es un sitio de la lista del centro). */
  var VIA_VENTANILLA = 'Ventanilla Electrónica';
  /* Las vías de envío de `Sitios` (js/sitios.js): por si no está cargado, y para saber cuáles lo son. */
  var IDS_VIAS = ['st-correo', 'st-ipasen', 'st-postal', 'st-en-mano', 'st-tablon'];
  var VIAS_POR_DEFECTO = ['Correo electrónico', 'iPasen', 'Correo postal', 'En mano', 'Tablón'];
  /* Fila 903: las clases de documento del registro de Séneca del centro (el texto, no el número de Séneca, que puede cambiar). */
  var CLASES_SALIDA = ['Actas', 'Certificado entrega libros de texto', 'Certificados', 'Comunicación', 'Informes', 'Notificaciones', 'Oficios', 'Orden de transferencia', 'Parte de Trabajo', 'Parte disciplinario', 'Propuesta - Nombramientos', 'Resoluciones', 'Sanción disciplinaria', 'Solicitudes', 'Ventanilla electrónica'];
  /* Fila 954: las clases del Libro de entrada (18, vistas el 14-dic-2026 en docs/917-SENECA-VISTO.md; las automáticas del filtro no se eligen a mano). */
  var CLASES_ENTRADA = ['Alegaciones', 'Bajas', 'Certificado', 'Comunicaciones', 'Denuncias', 'Facturas', 'Informes', 'Justificación', 'Matrícula', 'Permiso', 'Petición de informes', 'Proyecto de trabajo en prácticas', 'Recepción', 'Recibí', 'Reclamaciones', 'Recursos', 'Resolución', 'Solicitud'];
  var CLASES_SENECA = CLASES_SALIDA;   /* nombre de antes (fila 903) */
  var mapa = {};

  function gestor() { return window.App && App.E && App.E.gestor; }
  function clave(t) { return U.normalizar(String(t || '')); }

  /* «Por dónde»: las vías de envío de la lista de sitios del centro, con el nombre que tengan hoy. */
  function vias() {
    var salida = [];
    try {
      var d = window.Sitios && Sitios.datos ? Sitios.datos() : null;
      ((d && d.sitios) || []).forEach(function (s) { if (IDS_VIAS.indexOf(s.id) !== -1 && s.nombre) salida.push(s.nombre); });
    } catch (e) { salida = []; }
    return (salida.length ? salida : VIAS_POR_DEFECTO.slice()).concat([VIA_VENTANILLA]);
  }

  function viaEsVentanilla(via) { return clave(via) === clave(VIA_VENTANILLA); }

  /* Lo guardado, limpio y con lo que no encaja quitado. Fila 903/954: las clases del asiento en Séneca solo van si son de su lista. */
  function limpiar(r) {
    var l = limpiarBase(r);
    /* Fila 954: una clase por libro. La `claseSeneca` de antes era del Libro de salida. */
    if (r && l.entra && l.registro && CLASES_ENTRADA.indexOf(r.claseSenecaEntrada) !== -1) l.claseSenecaEntrada = r.claseSenecaEntrada;
    var salida = r && (r.claseSenecaSalida || r.claseSeneca);
    if (CLASES_SALIDA.indexOf(salida) !== -1) l.claseSenecaSalida = salida;
    return l;
  }
  function limpiarBase(r) {
    r = r || {};
    var entra = r.entra !== false;
    /* Fila 802: «Nos llega y lo devolvemos resuelto» (`devuelve`): llega, y además se firma, se registra de salida y se envía. */
    if (entra && r.devuelve === true) {
      var env = !!r.envia;
      return {
        entra: true, devuelve: true,
        firma: FIRMAS.indexOf(r.firma) !== -1 ? r.firma : 'Nadie',
        registro: !!r.registro, registroSalida: !!r.registroSalida,
        envia: env,
        aquien: env ? (AQUIEN.indexOf(r.aquien) !== -1 ? r.aquien : AQUIEN[0]) : '',
        via: env ? (String(r.via || '') || vias()[0]) : ''
      };
    }
    if (entra) return { entra: true, firma: 'Nadie', registro: !!r.registro, envia: false, aquien: '', via: '' };
    var envia = !!r.envia;
    return {
      entra: false,
      firma: FIRMAS.indexOf(r.firma) !== -1 ? r.firma : 'Nadie',
      registro: !!r.registro,
      envia: envia,
      aquien: envia ? (AQUIEN.indexOf(r.aquien) !== -1 ? r.aquien : AQUIEN[0]) : '',
      via: envia ? (String(r.via || '') || vias()[0]) : ''
    };
  }

  async function leerDisco() {
    var g = gestor();
    var r = g ? await Carpetas.leerJson(g, FICHERO) : null;
    return { version: 1, recorridos: (r && r.recorridos && typeof r.recorridos === 'object' && !Array.isArray(r.recorridos)) ? r.recorridos : {} };
  }

  async function cargar() {
    try { mapa = (await leerDisco()).recorridos; }
    catch (e) { mapa = {}; }   /* roto o ilegible: todos sin recorrido */
  }

  function guardado(tipo) {
    var k = clave(tipo), hallado = null;
    Object.keys(mapa).forEach(function (t) { if (clave(t) === k) hallado = mapa[t]; });
    return hallado;
  }

  /* ¿Tiene el tipo un recorrido guardado? */
  function tiene(tipo) { return !!guardado(tipo); }

  /* El recorrido del tipo: { entra, devuelve, firma, registro, registroSalida, envia, aquien, via }. Sin guardar: «Nos llega · no se registra». */
  function de(tipo) { return limpiar(guardado(tipo) || { entra: true }); }

  /* Los pasos que tendrá el papel, como en la pantalla de prueba: [{ k, t }]. */
  /* Fila 923: un recorrido con `soloPaso` (el de una ayuda de la guía, js/ayudas-tarea.js) tiene un solo paso. */
  function pasosDe(r) {
    var p = pasosCompletos(r);
    return r.soloPaso ? p.filter(function (x) { return x.k === r.soloPaso; }) : p;
  }
  function pasosCompletos(r) {
    var p = [];
    if (r.entra && r.devuelve) {   /* fila 802 */
      p.push({ k: 'recibido', t: 'Recibido' });
      if (r.registro) p.push({ k: 'registrado', t: 'Registrado de entrada' });
      if (r.firma !== 'Nadie') p.push({ k: 'firmado', t: 'Firmado' });
      if (r.registroSalida) p.push({ k: 'registradoSalida', t: 'Registrado de salida' });
      if (r.envia) p.push({ k: 'enviado', t: 'Enviado' });
      return p;
    }
    if (r.entra) {
      p.push({ k: 'recibido', t: 'Recibido' });
      if (r.registro) p.push({ k: 'registrado', t: 'Registrado de entrada' });
      return p;
    }
    p.push({ k: 'generado', t: 'Generado' });
    if (r.firma !== 'Nadie') p.push({ k: 'firmado', t: 'Firmado' });
    if (r.registro) p.push({ k: 'registrado', t: 'Registrado' });
    if (r.envia) p.push({ k: 'enviado', t: 'Enviado' });
    return p;
  }
  function pasos(tipo) { return pasosDe(de(tipo)); }

  /* El resumen en una frase. */
  function resumenDe(r) {
    if (r.entra && r.devuelve) {   /* fila 802 */
      return 'Nos llega y lo devolvemos resuelto' + (r.registro ? ' · se registra de entrada' : ' · no se registra de entrada') +
        (r.firma === 'Nadie' ? ' · sin firma' : ' · Firma: ' + r.firma) + (r.registroSalida ? ' · se registra de salida' : ' · no se registra de salida') +
        (r.envia ? ' · a ' + r.aquien + ' por ' + r.via : ' · no se envía');
    }
    if (r.entra) return 'Nos llega' + (r.registro ? ' · se registra de entrada' : ' · no se registra');
    return (r.firma === 'Nadie' ? 'Sin firma' : 'Firma: ' + r.firma) + (r.registro ? ' · se registra de salida' : ' · no se registra') +
      (r.envia ? ' · a ' + r.aquien + ' por ' + r.via : ' · no se envía');
  }
  function resumen(tipo) { return resumenDe(de(tipo)); }

  /* Fila 954. La clase del Libro de entrada que se llama como el tipo, o igual salvo una «s» o «es» al final; '' si ninguna (nunca se inventa). */
  function propuestaEntrada(tipo) {
    var t = clave(tipo);
    if (!t) return '';
    var hallada = '';
    CLASES_ENTRADA.forEach(function (c) {
      var k = clave(c);
      if (!hallada && (k === t || k === t + 's' || k === t + 'es' || k + 's' === t || k + 'es' === t)) hallada = c;
    });
    return hallada;
  }

  /* Fila 954. La clase que va en el asiento: la elegida en el recorrido del tipo; en entrada, si no hay, la propuesta. sentido: 'E' o 'S'. */
  function claseDe(tipo, sentido) {
    var r = tiene(tipo) ? de(tipo) : {};
    if (sentido === 'E') return r.claseSenecaEntrada || propuestaEntrada(tipo);
    return r.claseSenecaSalida || '';
  }

  /* Guarda el recorrido del tipo, releyendo antes el fichero por si el otro ordenador ha tocado algo. */
  function poner(tipo, recorrido) {
    var limpio = limpiar(recorrido);
    var hacer = async function () {
      if (window.SoloConsulta && SoloConsulta.activo()) throw new Error(SoloConsulta.textoError ? SoloConsulta.textoError() : 'Solo consulta: no se ha guardado nada.');
      var d = await leerDisco();
      Object.keys(d.recorridos).forEach(function (t) { if (clave(t) === clave(tipo)) delete d.recorridos[t]; });
      d.recorridos[tipo] = limpio;
      if (gestor()) await Copias.guardar(gestor(), FICHERO, d);
      mapa = d.recorridos;
    };
    return App.enFila ? App.enFila(FICHERO, hacer) : hacer();
  }

  /* Pasa el recorrido guardado de un tipo a otro nombre (al unir tipos): si el nuevo ya tiene el suyo, se queda ese. */
  function mover(viejo, nuevo) {
    var hacer = async function () {
      var d = await leerDisco(), cambia = false;
      Object.keys(d.recorridos).forEach(function (t) {
        if (clave(t) !== clave(viejo) || clave(t) === clave(nuevo)) return;
        var ya = Object.keys(d.recorridos).some(function (o) { return clave(o) === clave(nuevo); });
        if (!ya) d.recorridos[nuevo] = d.recorridos[t];
        delete d.recorridos[t];
        cambia = true;
      });
      if (cambia && gestor()) await Copias.guardar(gestor(), FICHERO, d);
      mapa = d.recorridos;
    };
    return App.enFila ? App.enFila(FICHERO, hacer) : hacer();
  }

  return {
    FICHERO: FICHERO, FIRMAS: FIRMAS, CLASES_SENECA: CLASES_SENECA, CLASES_SALIDA: CLASES_SALIDA, CLASES_ENTRADA: CLASES_ENTRADA, propuestaEntrada: propuestaEntrada, claseDe: claseDe, AQUIEN: AQUIEN, vias: vias, VIA_VENTANILLA: VIA_VENTANILLA, viaEsVentanilla: viaEsVentanilla,
    cargar: cargar, tiene: tiene, de: de, pasos: pasos, resumen: resumen,
    pasosDe: pasosDe, resumenDe: resumenDe, limpiar: limpiar, poner: poner, mover: mover
  };
})();
window.RecorridoTipo = RecorridoTipo;
