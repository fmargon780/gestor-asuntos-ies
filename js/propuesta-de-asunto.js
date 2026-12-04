/* ============================================================
   propuesta-de-asunto.js — a qué asunto va un correo o un documento de «Por clasificar», y por qué
   (fila 811, docs/811-RECONOCER-EL-ASUNTO.md).

   Una sola pieza que ordena las propuestas para los dos sitios (la bandeja de correos y «Por clasificar»), con el mismo orden:
     1. el número de un asunto (A26-0588) → «Es de» (`esDe`, «por el número»); justo detrás, el registro de salida de un documento ya registrado del asunto («por el registro», fila 826);
     2. solo en correos, la respuesta a un correo nuestro → «Es de» («responde a nuestro correo»);
     3. un asunto abierto del mismo tercero y del mismo tipo que propone la app → «Podría ir en»;
     4. un asunto del mismo tercero, de otro tipo → «Podría ir en», con «otro tipo»;
     5. si no hay ninguno, nada: queda la propuesta de asunto nuevo de siempre.
   Los cerrados solo salen si no hay ningún abierto, del mismo tipo y con el índice guardado del ARCHIVO (fila 88).
   Nunca guarda nada: solo ordena y dibuja la línea; guardar es del botón «Guardar aquí».

   `ordenar(datos, abiertos, archivados)` es la parte pura (sin leer disco):
     datos = { porNumero: {nombre, ficha}|null, respuesta: {nombre, ficha}|null,
               tercero: {categoria, nombre, persona, por}|null, tipo: 'MATRICULA'|'' }
     abiertos = lista de `App.E.listaAbiertos` ({nombre, ficha}); archivados = entradas del índice del ARCHIVO, o null.
   devuelve { esDe: {nombre, ficha, por}|null, podria: [{nombre, ficha, por, otroTipo, cerrado, archivado}] } (tres como mucho).
   `por` es el porqué, en llano: «por el número», «responde a nuestro correo», «mismo tercero y tipo», «mismo tercero»
   o «su nombre sale en el texto» (cuando el tercero solo se ha reconocido por su nombre).
   ============================================================ */
window.PropuestaDeAsunto = (function () {

  var CUANTOS = 3;

  function mismoTercero(tercero, candidato) {
    return !!(window.SugerenciasAsuntoExistente && SugerenciasAsuntoExistente.esDelMismoTercero(tercero, candidato));
  }

  /* Cuándo se cerró una entrada del índice del ARCHIVO: su fecha de cierre, o la AAMMDD de delante del nombre de la carpeta. */
  function cuandoSeCerro(entrada) {
    var cuando = 0;
    var c = new Date((entrada && entrada.cerradoEl) || '');
    if (!isNaN(c.getTime())) cuando = c.getTime();
    if (!cuando) {
      var m = String((entrada && entrada.nombre) || '').match(/^(\d{2})(\d{2})(\d{2})(\D|$)/);
      if (m) {
        var f = new Date(2000 + parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
        if (!isNaN(f.getTime())) cuando = f.getTime();
      }
    }
    return cuando;
  }

  function porQueTercero(tercero, mismoTipo) {
    if (tercero && tercero.por === 'nombre') return 'su nombre sale en el texto';
    return mismoTipo ? 'mismo tercero y tipo' : 'mismo tercero';
  }

  function ordenar(datos, abiertos, archivados) {
    datos = datos || {};
    if (datos.porNumero) return { esDe: { nombre: datos.porNumero.nombre, ficha: datos.porNumero.ficha || {}, por: 'por el número' }, podria: [] };
    if (datos.porRegistro) return { esDe: { nombre: datos.porRegistro.nombre, ficha: datos.porRegistro.ficha || {}, por: 'por el registro' }, podria: [] };   /* fila 826 */
    if (datos.respuesta) return { esDe: { nombre: datos.respuesta.nombre, ficha: datos.respuesta.ficha || {}, por: 'responde a nuestro correo' }, podria: [] };

    var tercero = datos.tercero, tipo = datos.tipo || '';
    var vacio = { esDe: null, podria: [] };
    if (!tercero || !tercero.categoria) return vacio;

    var candidatos = (abiertos || []).filter(function (a) {
      var ficha = a.ficha || {};
      return ficha.categoria === tercero.categoria && mismoTercero(tercero, ficha.tercero);
    });
    if (candidatos.length) {
      candidatos.sort(function (a, b) {
        var ta = !!(tipo && a.ficha.tipo === tipo), tb = !!(tipo && b.ficha.tipo === tipo);
        if (ta !== tb) return ta ? -1 : 1;
        return ElegirAsunto.cuandoSeMovio(b.nombre, b.ficha) - ElegirAsunto.cuandoSeMovio(a.nombre, a.ficha);
      });
      return { esDe: null, podria: candidatos.slice(0, CUANTOS).map(function (a) {
        var igual = !!(tipo && a.ficha.tipo === tipo);
        return { nombre: a.nombre, ficha: a.ficha, por: porQueTercero(tercero, igual),
                 otroTipo: !!(tipo && !igual), cerrado: false, archivado: false };
      }) };
    }

    /* Sin ningún abierto: los cerrados del mismo tipo, y solo si hay índice (sin tipo no hay con qué filtrar). */
    if (!tipo || !archivados) return vacio;
    var cerrados = archivados.filter(function (e) {
      return e.categoria === tercero.categoria && e.tipo === tipo && mismoTercero(tercero, e.tercero);
    });
    cerrados.sort(function (a, b) { return cuandoSeCerro(b) - cuandoSeCerro(a); });
    return { esDe: null, podria: cerrados.slice(0, CUANTOS).map(function (e) {
      return { nombre: e.nombre, por: porQueTercero(tercero, true), otroTipo: false, cerrado: true, archivado: true,
               ficha: { categoria: e.categoria, tercero: e.tercero, estado: 'cerrado' } };
    }) };
  }

  /* Lo mismo, leyendo el índice del ARCHIVO solo si hace falta (nunca se recorre el ARCHIVO carpeta a carpeta). */
  async function resolver(datos) {
    var abiertos = (window.App && App.E && App.E.listaAbiertos) || [];
    var r = ordenar(datos, abiertos, null);
    if (r.esDe || r.podria.length || !datos || !datos.tipo || !datos.tercero || !window.IndiceArchivo) return r;
    var leido;
    try { leido = await IndiceArchivo.leerDisco({ todos: true }); } catch (e) { return r; }   /* fila 177: de cualquier curso */
    if (!leido || !leido.ok) return r;
    return ordenar(datos, abiertos, leido.datos.asuntos || []);
  }

  /* De un correo (`d`) y su propuesta (`p`, la de Bandeja.proponer; si no se pasa, se calcula): qué asunto es o podría ser.
     La respuesta y el número ya los resuelve Bandeja.asuntoDeEsteCorreo (tarjeta): aquí solo el tercero. */
  async function delCorreo(d, p) {
    if (!p && window.Bandeja && Bandeja.proponer) p = await Bandeja.proponer(d);
    var persona = p && p.tercero;
    var tercero = persona && persona.categoria
      ? { categoria: persona.categoria, nombre: App.textoTercero(persona), persona: persona, por: 'correo' } : null;
    var yaEsta = window.Bandeja && Bandeja.asuntoDeEsteCorreo(d);
    var datos = { tercero: tercero, tipo: (p && p.tipo && p.tipo.tipo) || '' };
    if (yaEsta) datos[yaEsta.por === 'por el número' ? 'porNumero' : 'respuesta'] = yaEsta;
    return resolver(datos);
  }

  /* La línea «Podría ir en: <asunto> <marca> · <porqué> [Guardar aquí]», la misma en la tarjeta del correo y en la del documento.
     `alPulsar` guarda (async); si falla, sale el aviso `fallo` + el motivo y el botón vuelve a poder pulsarse. */
  function linea(sugerencia, alPulsar, fallo) {
    var div = document.createElement('div');
    div.className = 'tarjeta-pie';
    div.textContent = 'Podría ir en: ';

    var nombre = document.createElement('strong');
    nombre.textContent = sugerencia.nombre;
    div.appendChild(nombre);

    if (sugerencia.otroTipo || sugerencia.archivado) {
      var marca = document.createElement('span');
      marca.className = 'suave';
      marca.textContent = '  ' + (sugerencia.archivado ? 'cerrado' : 'otro tipo');
      div.appendChild(marca);
    }
    if (sugerencia.por) {
      var por = document.createElement('span');
      por.className = 'suave porque-propuesta';
      por.textContent = '  ·  ' + sugerencia.por;
      div.appendChild(por);
    }

    var meter = document.createElement('button');
    meter.type = 'button';
    meter.className = 'boton boton-principal';
    meter.style.marginLeft = '10px';
    meter.textContent = 'Guardar aquí';
    meter.title = 'Lleva a la carpeta de ' + sugerencia.nombre;
    meter.onclick = async function (ev) {
      if (ev) ev.stopPropagation();
      meter.disabled = true;
      try { await alPulsar(sugerencia); }
      catch (e) {
        U.aviso((fallo || 'No he podido guardarlo en ese asunto: ') + U.mensajeDeError(e), 'malo');
        meter.disabled = false;
      }
    };
    div.appendChild(meter);
    return div;
  }

  return { ordenar: ordenar, resolver: resolver, delCorreo: delCorreo, linea: linea, cuandoSeCerro: cuandoSeCerro };
})();
