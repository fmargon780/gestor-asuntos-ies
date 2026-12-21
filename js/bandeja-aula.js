/* ============================================================
   bandeja-aula.js — crear los asuntos del aula de convivencia desde el propio correo de Jefatura
   (fila 1037, 21-dic-2026, docs/1037-ASUNTOS-DEL-AULA-DESDE-EL-CORREO.md).

   En «Ha llegado», la tarjeta de un correo que habla del aula de convivencia y en el que se reconoce a algún
   alumno lleva «Crear los asuntos del aula (N)» en lugar de «Crear el asunto». El botón abre la pantalla de la
   fila 1036 (AulaAvisoPantalla.abrir) con el texto del correo. Nada se crea ni se guarda sin pulsar.

   Después de crear, en el Registro de cada asunto queda «Lo comunicó <remitente> el <fecha>», solo la frase de
   ese alumno y «Abrir en Gmail». El PDF del correo NO se copia a ninguna carpeta (nombra a los demás alumnos).
   Que ese correo se repartió entre varios asuntos lo recuerda js/bandeja-aula-registro.js, no la huella del hilo.

   Lo que enseña la tarjeta (BandejaPantalla.tarjeta llama a `registroDe` y a `retocar`):
     · registro del hilo y mensaje ya visto → «Ya creados N asuntos por X» (sin «Crear el asunto»);
     · lo mismo en el buzón de un compañero (otro hilo, misma matrícula) → línea gris con «Quitar de mi bandeja»;
     · un mensaje nuevo en el hilo (respuesta) → no propone el asunto de ningún alumno; «Guardar en un asunto»
       copia solo ese mensaje; si nombra alumnos, también «Crear los asuntos del aula (N)»;
     · adjuntos → la tarjeta sigue: «Queda 1 documento por guardar».
   Al cerrar un asunto del correo no se archiva en Gmail hasta cerrar el último; al reabrir uno, vuelve a recibidos.
   ============================================================ */
var BandejaAula = (function () {

  var TOPE = 6000;   /* letras que guarda el script del último mensaje (MAX_LETRAS_TEXTO) */
  var cache = {};

  function N() { return window.BandejaNucleo; }
  function e(t) { return U.escapar(String(t)); }
  function soloConsulta() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function mensajes(d) { return parseInt(d && d.mensajes, 10) || 1; }

  /* ---------- solo lo nuevo del mensaje (el mismo corte que `soloLoNuevo` de apps-script/gestor-correos.gs) ---------- */

  var RE_REENVIO = /^-{2,}\s*(forwarded message|mensaje reenviado)\s*-{2,}$/i;
  var RE_CITA_ES = /escribi[oó]:\s*$/i;
  var RE_CITA_EN = /^on\s.*\bwrote:\s*$/i;
  var RE_ORIGINAL = /^-{2,}\s*(mensaje original|original message)\s*-{2,}$/i;
  var RE_DE = /^(de|from)\s*:/i;
  var RE_ENVIADO = /^(enviado|sent|fecha|date)\s*:/i;

  function inicioDeCita(lineas, i) {
    var una = lineas[i].trim(), dos = (una + ' ' + (lineas[i + 1] || '').trim()).trim();
    if (RE_CITA_ES.test(una) || RE_CITA_ES.test(dos)) return true;
    if ((/^on\s/i.test(una) && RE_CITA_EN.test(una)) || (/^on\s/i.test(dos) && RE_CITA_EN.test(dos))) return true;
    if (RE_ORIGINAL.test(una)) return true;
    if (RE_DE.test(una)) {
      for (var k = Math.max(0, i - 3); k < i; k++) if (RE_REENVIO.test(lineas[k].trim())) return false;   /* el «De:» de un reenvío es contenido */
      for (var j = i + 1; j <= i + 4 && j < lineas.length; j++) if (RE_ENVIADO.test(lineas[j].trim())) return true;
    }
    return false;
  }

  function bloqueFinalDeCitas(lineas) {
    var i = lineas.length - 1, hay = false;
    while (i >= 0 && !lineas[i].trim()) i--;
    while (i >= 0) {
      var t = lineas[i].trim();
      if (t.indexOf('>') === 0) { hay = true; i--; continue; }
      if (!t) { i--; continue; }
      break;
    }
    return hay ? i + 1 : -1;
  }

  /* El texto del mensaje sin la cita de los anteriores. Si lo que queda es nada, el texto entero (mejor repetido que perdido). */
  function soloLoNuevo(texto) {
    var original = String(texto || '').replace(/\r/g, ''), lineas = original.split('\n'), corte = -1;
    for (var i = 0; i < lineas.length && corte === -1; i++) if (inicioDeCita(lineas, i)) corte = i;
    if (corte === -1) corte = bloqueFinalDeCitas(lineas);
    if (corte === -1) return original;
    var nuevo = lineas.slice(0, corte).join('\n').replace(/\s+$/, '');
    return nuevo.trim() ? nuevo : original;
  }

  /* ---------- ¿habla del aula y a quién nombra? ---------- */

  function tipoAula() { return window.AulaAvisoPantalla && AulaAvisoPantalla.tipoAula ? AulaAvisoPantalla.tipoAula() : null; }

  function habla(d) {
    var junto = U.normalizar(String((d && d.asunto) || '') + ' ' + String((d && d.texto) || ''));
    return junto.indexOf('aula de convivencia') !== -1;
  }

  function dia(d) { var t = N().soloElDia(d.fechaUltimo || d.fecha); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : ''; }

  /* Lo que se ha leído de este mensaje, recordado por correo (clave: hilo, mensajes y largo del texto). Mientras se lee,
     `listo` es falso y al acabar se repinta la bandeja una vez. */
  function leer(d) {
    var k = d.id + '|' + mensajes(d) + '|' + String(d.texto || '').length;
    if (cache[k]) return cache[k];
    var c = cache[k] = { n: 0, listo: false, texto: soloLoNuevo(d.texto), largo: String(d.texto || '').length >= TOPE };
    if (!habla(d) || !tipoAula() || !window.AulaAviso || !window.Datos) { c.listo = true; return c; }
    (async function () {
      try {
        var lista = ((await Datos.cargar(App.E.datos, 'ALUMNADO')).lista || []);
        var r = AulaAviso.leer(c.texto, { lista: lista, ajustes: {}, referencia: dia(d) });
        c.n = r.filas.filter(function (f) { return f.persona; }).length;
      } catch (err) { c.n = 0; }
      c.listo = true;
      if (N() && N().repintarPantalla) N().repintarPantalla();
    })();
    return c;
  }

  /* ---------- lo que sabe la aplicación de este correo ---------- */

  /* { hilo, por, nuevo } si el registro de aula conoce este correo; `nuevo` si trae mensajes que aún no se atendieron. */
  function registroDe(d) {
    if (!window.BandejaAulaRegistro) return null;
    BandejaAulaRegistro.cargar(function () { if (N() && N().repintarPantalla) N().repintarPantalla(); });
    var r = BandejaAulaRegistro.delCorreo(d);
    return r ? { hilo: r.hilo, por: r.por, nuevo: mensajes(d) > (r.hilo.visto || 1) } : null;
  }

  /* El mismo correo ya repartido en el buzón de un compañero: no hay nada que atender aquí. */
  function esDeOtro(d) {
    var r = registroDe(d);
    return r && r.por === 'matricula' && !r.nuevo ? r : null;
  }

  function cuantos(h) {
    var n = (h.asuntos || []).length;
    return n === 1 ? 'Ya creado 1 asunto' : 'Ya creados ' + n + ' asuntos';
  }

  function frasePor(r) {
    var h = r.hilo, f = cuantos(h);
    if (h.por) f += ' por ' + h.por;
    return f;
  }

  /* ---------- la tarjeta ---------- */

  function restan(info, r) {
    return Math.max(0, info.n - (r && !r.nuevo ? (r.hilo.asuntos || []).length : 0));
  }

  function retocar(div, item, acciones, r) {
    var d = item.datos, info = leer(d);
    var texto = div.querySelector('.tarjeta-texto');
    var crear = acciones.querySelector('[data-crear]');
    var faltan = r || habla(d) ? restan(info, r) : 0;
    var linea = div.querySelector('.propuesta-correo');

    if (r && linea) linea.innerHTML = '<span class="marca-tipo">Aula</span>' + e(frasePor(r)) +
      (r.nuevo ? '<span class="suave porque-propuesta">  ·  hay un mensaje nuevo en este correo</span>' : '');

    if (info.n > 0 && faltan > 0 && !soloConsulta()) {
      if (!crear) {
        crear = document.createElement('button');
        crear.dataset.crear = '1';
        acciones.appendChild(crear);
      }
      crear.className = 'boton boton-principal';
      crear.textContent = 'Crear los asuntos del aula (' + faltan + ')';
      crear.dataset.aula = '1';
      crear.onclick = function () { abrir(item); };
      acciones.querySelectorAll('.boton-principal').forEach(function (b) { if (b !== crear) b.className = 'boton'; });
    } else if (r && crear) {
      crear.parentNode.removeChild(crear);   /* un correo repartido no propone el asunto de un alumno */
    }

    if (r && texto) {
      var n = (d.adjuntos || []).length;
      if (n) {
        var q = document.createElement('div');
        q.className = 'tarjeta-pie aula-adjuntos-quedan';
        q.textContent = n === 1 ? 'Queda 1 documento por guardar' : 'Quedan ' + n + ' documentos por guardar';
        texto.appendChild(q);
      }
    }
    if (info.largo && info.n > 0 && texto) {
      var av = document.createElement('div');
      av.className = 'aviso aviso-ambar aula-aviso-largo';
      av.textContent = 'El correo es muy largo y puede faltar texto: míralo en Gmail.';
      texto.appendChild(av);
    }
  }

  /* La línea gris del correo que un compañero ya repartió: con «Quitar de mi bandeja» (el correo sigue en Gmail). */
  function lineaGris(item, r) {
    var h = r.hilo, div = document.createElement('div');
    div.className = 'linea-ya-guardado linea-aula-repartido';
    var f = e(frasePor(r));
    if (h.el && Bandeja.fechaHoraLegible) f += ' el ' + e(Bandeja.fechaHoraLegible(h.el));
    div.innerHTML = '<span class="ya-guardado-texto"><strong>' + e((item.datos && item.datos.asunto) || '') + '</strong> · ' + f + '</span>';
    var acciones = document.createElement('div');
    acciones.className = 'acciones';
    var quitar = document.createElement('button');
    quitar.className = 'boton';
    quitar.textContent = 'Quitar de mi bandeja';
    quitar.onclick = async function () {
      var ok = await U.preguntar('Quitar de tu bandeja',
        '<p>Se quita de tu bandeja. El correo de verdad sigue en Gmail, y los asuntos siguen como están.</p>', 'Quitar');
      if (ok) await Bandeja.borrarDeLaBandeja(item);
    };
    acciones.appendChild(quitar);
    div.appendChild(acciones);
    return div;
  }

  /* ---------- crear ---------- */

  function abrir(item) {
    var d = item.datos, info = leer(d);
    if (!window.AulaAvisoPantalla || soloConsulta()) return;
    AulaAvisoPantalla.abrir({
      texto: info.texto, fecha: dia(d), origen: 'El correo',
      alTerminar: function (r) { return alTerminar(item, r); }
    });
  }

  function quienLoMando(d) { return (d.de && (d.de.nombre || d.de.correo)) || 'remitente desconocido'; }

  async function alTerminar(item, r) {
    var d = item.datos, creadas = (r && r.creadas) || [], cambiadas = (r && r.cambiadas) || [];
    if (!creadas.length && !cambiadas.length) return;
    /* Lo principal: que la aplicación recuerde qué asuntos salieron de este correo. */
    var registrado = true;
    try {
      await BandejaAulaRegistro.cargar();
      var hay = BandejaAulaRegistro.delCorreo(d);
      if (creadas.length || (hay && hay.por === 'id')) {
        await BandejaAulaRegistro.anotar(d, creadas.map(function (c) { return { nombre: c.asunto, persona: c.persona ? App.textoTercero(c.persona) : '' }; }));
      }
    } catch (err) {
      registrado = false;
      U.aviso('Los asuntos están creados, pero no he podido apuntar de qué correo salen: ' + U.mensajeDeError(err), 'malo');
    }
    N().repintarPantalla();   /* la tarjeta ya sabe cuántos asuntos salieron de este correo */
    /* Lo accesorio, cada cosa por su cuenta: el Registro de cada asunto y Gmail. */
    for (var i = 0; i < creadas.length; i++) {
      try {
        var enlace = d.enlace ? Bandeja.enlaceAGmail(d) : '';
        await Notas.anadirAuto({ nombre: creadas[i].asunto, ficha: {} },
          'Lo comunicó ' + quienLoMando(d) + ' el ' + Bandeja.fechaLegible(d.fechaUltimo || d.fecha) + '\n«' + creadas[i].frase + '»',
          { correo: d.id + '#' + mensajes(d), enlace: enlace, enlaceTexto: 'Abrir en Gmail' });
      } catch (err) { U.accesorio('El asunto de ' + creadas[i].asunto + ' está creado, pero no he podido anotar de qué correo salió', err); }
    }
    if (!registrado || !r.todas) return;   /* con alguna fila sin atender, la tarjeta sigue */
    try { if (window.CorreoGmail) CorreoGmail.metidoEnUnAsunto(d); } catch (err) { U.accesorio('No he podido marcar el correo como leído en Gmail', err); }
    if ((d.adjuntos || []).length) { N().repintarPantalla(); return; }   /* con documentos por guardar, la tarjeta sigue */
    try {
      var sinQuitar = await Bandeja.borrarDeLaBandeja(item);
      if (sinQuitar && sinQuitar.length) U.accesorio('Los asuntos están creados, pero no he podido quitar el correo de la bandeja. Bórralo de Ver todo');
    } catch (err) { U.accesorio('Los asuntos están creados, pero no he podido quitar el correo de la bandeja', err); }
  }

  /* ---------- Gmail al cerrar y reabrir los asuntos del correo ---------- */

  function estaCerrado(x) {
    var numero = x.numero, asuntos = (App.E.registro && App.E.registro.asuntos) || {};
    var nombre = Object.keys(asuntos).filter(function (k) { return k === x.nombre || (numero && Numeros.delNombreDeAsunto(k) === numero); })[0];
    return !nombre || (asuntos[nombre] || {}).estado === 'cerrado';   /* ya no está entre los de la ficha: cerrado */
  }

  async function alArchivar(nombre) {
    if (!window.CorreoGmail || !window.BandejaAulaRegistro) return;
    await BandejaAulaRegistro.cargar();
    BandejaAulaRegistro.delAsunto(nombre).forEach(function (h) {
      if ((h.asuntos || []).every(estaCerrado)) CorreoGmail.asuntoArchivado([{ id: h.id, matriculas: h.matriculas || [] }]);
    });
  }

  async function alReabrir(nombre) {
    if (!window.CorreoGmail || !window.BandejaAulaRegistro) return;
    await BandejaAulaRegistro.cargar();
    BandejaAulaRegistro.delAsunto(nombre).forEach(function (h) {
      CorreoGmail.asuntoReabierto([{ id: h.id, matriculas: h.matriculas || [] }]);
    });
  }

  /* Una respuesta guardada en un asunto: solo el mensaje nuevo, sin el hilo entero y sin huella (js/bandeja-guardar.js). */
  function esRepartido(d) { var r = registroDe(d); return !!r; }

  return {
    registroDe: registroDe, esDeOtro: esDeOtro, retocar: retocar, lineaGris: lineaGris, abrir: abrir, alTerminar: alTerminar,
    alArchivar: alArchivar, alReabrir: alReabrir, esRepartido: esRepartido, leer: leer, soloLoNuevo: soloLoNuevo, mensajes: mensajes
  };
})();
window.BandejaAula = BandejaAula;
