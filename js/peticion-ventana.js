/* ============================================================
   peticion-ventana.js — la ventana de «Recibir una petición de palabra» (fila 988, docs/988-RECIBIR-UNA-PETICION-DE-PALABRA.md; tema 984).

   La acción «Sin documento» que apunta quién vino al mostrador, cuándo y qué pidió de palabra. Se abre desde el botón «Apuntar la petición»
   de la tarea del asunto (js/acciones-sin-documento.js) y tiene el aspecto de las demás ventanas de acción (js/tarea-hecha-ventana.js):
   - «Quién vino»: las personas del asunto con su nombre y su papel (el alumno o la alumna, sus tutores legales…) y «Otra persona»,
     que enseña una casilla para escribir el nombre. Sale sin nadie («Sin decir»). No salen Dirección, Jefatura, Secretaría, Tutor/a
     ni «Familia» sin nombre: quien viene al mostrador es una persona concreta.
   - «Día y hora»: el momento actual; se puede cambiar. «Qué pidió»: texto de varias líneas.
   Ningún dato es obligatorio. Devuelve una promesa de { fecha, hora, aQuien (el texto de quien vino), nota } o null si se cancela.
   Lo guarda y lo deja en el Registro js/tarea-hecha.js (aplicar), como las demás acciones sin documento.

   Fila 990 (docs/990-PETICION-DESDE-LA-CABECERA.md): `abrir(a, h, g, o)` con `o.cabecera` es la ventana del botón de la cabecera del asunto:
   título «Petición de palabra», arriba «¿Es de una tarea?» (js/peticion-tarea.js, solo si el asunto tiene tareas) y el botón «Apuntar».
   Devuelve además `tarea` ({ h, g } o null). Con `o.guardar(r)` (función que escribe), la ventana lo espera: si el asunto se ha cerrado
   (AsuntoCerrado) sale el aviso rojo y la ventana sigue abierta con lo escrito. Sin `o`, idéntica a la de la fila 988.
   ============================================================ */
var PeticionVentana = (function () {

  function esc(t) { return U.escapar(t == null ? '' : String(t)); }
  function soloElNombre(t) { return String(t || '').replace(/\s+\S*\d\S*\s*$/, '').trim(); }
  function dos(n) { return (n < 10 ? '0' : '') + n; }

  /* El momento actual como pide un `datetime-local`: «2026-12-15T10:40». */
  function ahoraLocal() {
    var d = new Date();
    return (window.U && U.hoyIso ? U.hoyIso() : d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate())) + 'T' + dos(d.getHours()) + ':' + dos(d.getMinutes());
  }

  /* Las personas del asunto, con su nombre y su papel: «María López Ruiz (madre)». Con o sin teléfono (no es una llamada). Sin cargos ni
     «La familia» sin nombre. Nunca falla: lo que no se pueda saber, no sale. */
  async function personasDe(a) {
    var lista = [], vistos = {};
    function poner(nombre, papel) {
      nombre = String(nombre || '').trim();
      if (!nombre || /^la familia$/i.test(nombre) || vistos[U.normalizar(nombre)]) return;
      vistos[U.normalizar(nombre)] = true;
      papel = String(papel || '').replace(/^(el|la|los|las) /i, '').trim();
      lista.push(nombre + (papel ? ' (' + papel + ')' : ''));
    }
    var base = null;
    try { base = window.FichaTercero && a ? await FichaTercero.datosBasicos(a) : null; } catch (e) { base = null; }
    var persona = base && base.persona;
    try {
      var propio = soloElNombre((persona && persona.nombre) || '') || soloElNombre((a && a.ficha && a.ficha.tercero) || '');
      var papel = '';
      if (base && base.categoria === 'ALUMNADO') {
        var sexo = persona && window.FichaTerceroAlumno && FichaTerceroAlumno.sexoDelAlumno ? FichaTerceroAlumno.sexoDelAlumno(persona) : '';
        papel = sexo === 'M' ? 'alumna' : 'alumno';
      }
      poner(propio, papel);
      if (persona && base.categoria === 'ALUMNADO' && window.Datos && Datos.tutoresDe) {
        Datos.tutoresDe(persona).forEach(function (t) {
          var etiqueta = window.FichaTerceroAlumno && FichaTerceroAlumno.etiquetaDeTutor ? FichaTerceroAlumno.etiquetaDeTutor(t) : 'tutor legal';
          poner(t.nombre, String(t.relacion || etiqueta).toLowerCase());
        });
      }
    } catch (e1) { /* sin los datos del tercero, salen los demás */ }
    try {
      var lp = a && a.ficha && a.ficha.loPide;
      if (lp && lp.nombre) poner(lp.nombre, 'quien lo pide');
      ((a && a.ficha && a.ficha.relacionados) || []).forEach(function (r) { poner(soloElNombre(r && r.nombre), 'relacionado'); });
    } catch (e2) { /* sin quien lo pide ni los relacionados */ }
    return lista;
  }

  async function abrir(a, h, g, o) {
    o = o || {};
    var personas = o.personas || await personasDe(a);
    var grupos = o.cabecera && window.PeticionTarea ? await PeticionTarea.gruposDe(a) : [];
    return new Promise(function (resolver) {
      var previo = document.activeElement;
      var capa = document.createElement('div');
      capa.className = 'capa th-capa';
      capa.innerHTML = '<div class="cuadro th-cuadro" role="dialog" aria-modal="true" aria-labelledby="th-titulo">' +
        '<h3 id="th-titulo">' + esc(o.cabecera ? 'Petición de palabra' : 'Petición de palabra · ' + g.texto) + '</h3><div class="th-cuerpo">' +
        (o.cabecera ? '<div id="th-tarea"' + (grupos.length ? '' : ' hidden') + '></div>' : '') +
        '<label class="th-rotulo" for="th-persona">Quién vino</label><select class="campo" id="th-persona"><option value="">Sin decir</option>' +
        personas.map(function (t, i) { return '<option value="' + i + '">' + esc(t) + '</option>'; }).join('') + '<option value="otra">Otra persona</option></select>' +
        '<input type="text" class="campo oculto" id="th-otra" placeholder="Nombre de la persona" autocomplete="off" aria-label="Nombre de la otra persona">' +
        '<label class="th-rotulo" for="th-fecha">Día y hora</label><input type="datetime-local" class="campo" id="th-fecha">' +
        '<label class="th-rotulo" for="th-nota">Qué pidió</label><textarea class="campo" id="th-nota" rows="4" placeholder="Opcional"></textarea>' +
        '<p class="ll-falta" id="th-falta" role="alert" hidden></p></div><div class="cuadro-botones"><button type="button" class="boton" id="th-no">Cancelar</button>' +
        '<button type="button" class="boton boton-principal" id="th-ok">' + (o.cabecera ? 'Apuntar' : 'Guardar y marcar hecha') + '</button></div></div>';
      document.body.appendChild(capa);
      function $(id) { return capa.querySelector('#' + id); }
      $('th-fecha').value = ahoraLocal();
      var tarea = o.cabecera && window.PeticionTarea ? PeticionTarea.montar($('th-tarea'), grupos) : null;
      $('th-persona').onchange = function () {
        var otra = this.value === 'otra';
        $('th-otra').classList.toggle('oculto', !otra);
        if (otra) $('th-otra').focus();
      };
      var cerrado = false;
      function cerrar(valor) {
        if (cerrado) return;
        cerrado = true;
        document.removeEventListener('keydown', alTeclear, true);
        if (capa.parentNode) capa.parentNode.removeChild(capa);
        try { if (previo && previo.focus && document.contains(previo)) previo.focus(); } catch (e) { /* sin foco que devolver */ }
        resolver(valor);
      }
      function alTeclear(ev) {
        if (ev.key !== 'Escape') return;
        ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
        cerrar(null);
      }
      document.addEventListener('keydown', alTeclear, true);
      var guardando = false;
      async function aceptar() {
        if (guardando) return;
        var v = $('th-persona').value, quien = v === 'otra' ? $('th-otra').value.trim() : (v !== '' ? personas[+v] : '');
        var momento = $('th-fecha').value || '';
        var r = { fecha: momento.slice(0, 10), hora: momento.slice(11, 16), aQuien: quien, nota: $('th-nota').value.trim() };
        if (tarea) r.tarea = tarea.elegida();
        if (!o.guardar) { cerrar(r); return; }
        guardando = true; $('th-ok').disabled = true; $('th-falta').hidden = true;
        try { await o.guardar(r); cerrar(r); }
        catch (e) {
          if (e && e.name === 'AsuntoCerrado') U.aviso('Este asunto ya está cerrado. No he apuntado la petición.', 'malo');
          else U.fallo('No he podido apuntar la petición de palabra', e);
        } finally { guardando = false; if (!cerrado) $('th-ok').disabled = false; }
      }
      capa.addEventListener('click', function (ev) {
        var b = ev.target.closest('button');
        if (!b) return;
        if (b.id === 'th-no') cerrar(null);
        else if (b.id === 'th-ok') aceptar();
      });
      $('th-persona').focus();
    });
  }

  return { abrir: abrir, personasDe: personasDe };
})();
window.PeticionVentana = PeticionVentana;
