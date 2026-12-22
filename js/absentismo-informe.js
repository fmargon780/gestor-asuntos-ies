/* ============================================================
   absentismo-informe.js — la ventana «Alumnos del informe» del alumnado absentista
   (fila 1046, docs/1046-LEER-EL-INFORME-DE-ABSENTISMO.md). El lector y el cruce, puros, en js/absentismo-informe-leer.js.

   Se abre sola al guardar un PDF como «INFORME ABSENTISMO» en un asunto ALUMNADO ABSENTISTA (`alGuardar`, desde
   js/documentos-guardar.js) y con el botón «Alumnos del informe» de la tarea «Señalar al alumnado del informe»
   (`botonHTML` y `enganchar`, desde js/asunto-sin-hitos.js). Una fila por alumno; no añade a nadie sin pulsar
   «Añadir al asunto los N», que además deja hecha la tarea. Las faltas solo se enseñan: no se guardan.
   ============================================================ */
var AbsentismoInforme = (function () {

  var TIPO_DOC = 'INFORME ABSENTISMO';
  var TAREA = 'Señalar al alumnado del informe';
  var NO_LEIDO = 'No he podido leer los alumnos de este informe. Puedes añadirlos con «Pegar una lista».';

  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function soloLectura() { return !!(window.SoloConsulta && SoloConsulta.activo()); }
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function L() { return AbsentismoInformeLeer; }

  /* ---------- el PDF ---------- */

  /* Los trozos de texto en coordenadas de la hoja tal como se ve: el informe viene girado (/Rotate 90) y
     pdf.js los da sin girar, así que se pasan por la transformación de la vista. */
  async function trozosDe(bytes) {
    var pdfjs = await App.cargarPdfJs();
    var doc = await pdfjs.getDocument({ data: new Uint8Array(bytes).slice() }).promise;
    var salida = [];
    for (var p = 1; p <= doc.numPages; p++) {
      var pagina = await doc.getPage(p), vista = pagina.getViewport({ scale: 1 });
      (await pagina.getTextContent()).items.forEach(function (it) {
        if (!String(it.str || '').trim()) return;
        var t = pdfjs.Util.transform(vista.transform, it.transform);
        salida.push({ str: it.str, x: t[4], y: t[5], ancho: it.width, horizontal: Math.abs(t[0]) > Math.abs(t[1]), pagina: p });
      });
    }
    return salida;
  }

  /* null si no se puede leer o no es ese informe. */
  async function leerFichero(asunto, nombre) {
    if (!/\.pdf$/i.test(nombre)) return null;
    try {
      var f = await (await asunto.handle.getFileHandle(nombre)).getFile();
      var r = L().leer(await trozosDe(await f.arrayBuffer()));
      return (r.curso && r.alumnos.length) ? r : null;
    } catch (e) { return null; }
  }

  /* El «INFORME ABSENTISMO» guardado más reciente: por la fecha del documento y, a igualdad, por su número. */
  async function ultimoInforme(asunto) {
    var lista = (await Carpetas.ficheros(asunto.handle)).map(function (f) {
      var d = Documentos.leerNombre(f.nombre, asunto.ficha);
      var datos = d.numero && window.DocumentosDatos ? DocumentosDatos.de(asunto.ficha, d.numero) : null;
      return { nombre: f.nombre, tipo: (datos && datos.tipo) || d.tipo, fecha: d.fecha || '', numero: d.numero || '' };
    }).filter(function (d) { return n(d.tipo) === n(TIPO_DOC); });
    lista.sort(function (a, b) { return (b.fecha + b.numero).localeCompare(a.fecha + a.numero); });
    return lista[0] || null;
  }

  /* ---------- la ventana ---------- */

  function ventana() {
    var capa = document.createElement('div');
    capa.className = 'capa capa-absentismo';
    capa.innerHTML = '<div class="cuadro abs-cuadro" role="dialog" aria-modal="true" aria-label="Alumnos del informe">' +
      '<h3>Alumnos del informe</h3><div id="cuadro-cuerpo-abs" class="abs-cuerpo"><p class="suave">Leyendo el informe…</p></div>' +
      '<div class="cuadro-botones"><button type="button" class="boton abs-cerrar">Cerrar</button></div></div>';
    document.body.appendChild(capa);
    function cerrar() { document.removeEventListener('keydown', tecla, true); if (capa.parentNode) capa.parentNode.removeChild(capa); }
    function tecla(ev) {
      if (ev.key !== 'Escape' || ev.target.getAttribute('aria-expanded') === 'true') return;
      ev.preventDefault(); ev.stopPropagation(); cerrar();
    }
    document.addEventListener('keydown', tecla, true);
    capa.querySelector('.abs-cerrar').onclick = cerrar;
    return { capa: capa, cuerpo: capa.querySelector('.abs-cuerpo'), pie: capa.querySelector('.cuadro-botones'), cerrar: cerrar,
      abierta: function () { return !!capa.parentNode; } };
  }

  function sinLeer(v, asunto, texto, conPegar) {
    v.cuerpo.innerHTML = '<div class="aviso aviso-ambar">' + esc(texto) + '</div>';
    if (!conPegar) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'boton boton-principal abs-pegar'; b.textContent = 'Pegar una lista';
    b.onclick = async function () {
      v.cerrar();
      var cambiado = Relacionados.agregarVarios(asunto);   /* el cuadro de «Añadir varios» */
      var pegar = document.getElementById('rel-pegar');
      if (pegar) pegar.click();
      if (await cambiado) repintar(asunto);
    };
    v.pie.appendChild(b);
  }

  function repintar(asunto) {
    var a = App.asuntoDeLaFicha && App.asuntoDeLaFicha();
    if (a && a.nombre === asunto.nombre) {
      if (window.FichaNucleo && FichaNucleo.pintarRelacionados) FichaNucleo.pintarRelacionados(a, true);
      if (App.repintarAccionesFicha) App.repintarAccionesFicha(a.nombre);
    }
    if (window.HitosPanel) HitosPanel.programarRepintado();
  }

  function cursoDe(mes) { return mes.m >= 9 ? mes.a : mes.a - 1; }

  /* Los avisos de arriba: no impiden seguir. */
  function avisos(informe, meses) {
    var salida = [];
    var esperado = meses.length ? cursoDe(meses[meses.length - 1]) : cursoDe(AbsentismoMeses.mesDe(U.hoyIso()));
    if (informe.curso !== esperado) salida.push('El informe es de otro curso (' + informe.curso + '/' + (informe.curso + 1) + ').');
    if (!meses.length) salida.push('Al asunto le faltan los meses («Primer mes» y «Último mes»): no marco a nadie.');
    var sinDatos = meses.filter(function (m) {
      var nombre = AbsentismoMeses.textoDe(m).split(' ')[0];
      return !informe.alumnos.some(function (a) { return !!a.meses[nombre]; });
    });
    if (sinDatos.length) salida.push('El informe no trae datos de ' + sinDatos.map(AbsentismoMeses.textoDe).join(', ') + '.');
    return salida;
  }

  function faltasHTML(f) {
    if (!f || (f.dias === undefined && f.modulos === undefined)) return '<span class="suave">—</span>';
    var p = [];
    if (f.dias !== undefined) p.push(f.dias + (f.dias === 1 ? ' día' : ' días'));
    if (f.modulos !== undefined) p.push(f.modulos + ' mód.');
    return p.join(' · ');
  }

  function nombreDe(p) { return p.nombre + (p.unidad ? ' · ' + p.unidad : ''); }

  async function abrir(asunto, nombreFichero) {
    var v = ventana();
    try {
      var informe = await leerFichero(asunto, nombreFichero);
      if (!informe) { sinLeer(v, asunto, NO_LEIDO, true); return; }
      var lista = (await Datos.cargar(App.E.datos, 'ALUMNADO')).lista;
      if (!v.abierta()) return;
      pintar(v, asunto, informe, lista);
    } catch (e) {
      v.cerrar();
      U.fallo('No he podido abrir los alumnos del informe', e);
    }
  }

  function pintar(v, asunto, informe, lista) {
    var meses = AbsentismoMeses.delAsunto(asunto);
    var nombres = meses.map(function (m) { return AbsentismoMeses.textoDe(m).split(' ')[0]; });
    var yaEstan = ((asunto.ficha && asunto.ficha.relacionados) || []).filter(function (r) { return r.categoria === 'ALUMNADO'; })
      .map(function (r) { return n(r.nombre); });
    var filas = L().cruzar(informe.alumnos, lista, nombres, ListaPegada.claveNombre);
    function esta(f) { return !!f.persona && yaEstan.indexOf(n(App.textoTercero(f.persona))) !== -1; }
    /* Con varios del mismo nombre, si uno ya está en el asunto (y no es el de otra fila), la fila es la suya. */
    filas.forEach(function (f) {
      if (f.persona || f.estado !== 'varios') return;
      var suya = f.candidatas.filter(function (p) {
        return esta({ persona: p }) && !filas.some(function (o) { return o.persona === p; });
      })[0];
      if (!suya) return;
      f.persona = suya;
      f.otraUnidad = suya.unidad && L().claveUnidad(suya.unidad) !== L().claveUnidad(f.informe.unidad) ? suya.unidad : '';
    });
    filas.forEach(function (f) { f.marcada = !!f.persona && f.faltas && f.informe.cuadra && !esta(f); });

    var cab = '<tr><th></th><th>Alumno o alumna</th><th>Unidad</th>' +
      nombres.map(function (m) { return '<th>' + esc(mayus(m)) + '</th>'; }).join('') + '<th>Total del curso</th></tr>';
    v.cuerpo.innerHTML = avisos(informe, meses).map(function (t) { return '<div class="aviso aviso-ambar abs-aviso">' + esc(t) + '</div>'; }).join('') +
      '<table class="abs-tabla"><thead>' + cab + '</thead><tbody></tbody></table>';
    var cuerpo = v.cuerpo.querySelector('tbody');
    var boton = document.createElement('button');
    boton.type = 'button'; boton.className = 'boton boton-principal abs-anadir';
    v.pie.appendChild(boton);

    function elegidas() {
      var vistas = {}, salida = [];
      filas.forEach(function (f) {
        if (!f.marcada || !f.persona || esta(f)) return;
        var nombre = App.textoTercero(f.persona);
        if (vistas[n(nombre)]) return;
        vistas[n(nombre)] = 1;
        salida.push({ categoria: 'ALUMNADO', nombre: nombre });
      });
      return salida;
    }
    function contar() {
      var k = elegidas().length;
      boton.textContent = 'Añadir al asunto los ' + k;
      boton.disabled = !k || soloLectura();
    }
    function pintarFila(f, tr, i) {
      var ya = esta(f), dudas = [], extra = '';
      if (f.estado === 'varios' && !f.persona) {
        dudas.push('Hay varios con este nombre: elige cuál.');
        extra = '<div class="abs-candidatas">' + f.candidatas.map(function (p, k) {
          return '<button type="button" class="boton boton-chico abs-candidata" data-k="' + k + '">' + esc(nombreDe(p)) + '</button>';
        }).join(' ') + '</div>';
      } else if (f.estado === 'no' && !f.persona) {
        dudas.push('No encuentro a nadie con este nombre.');
        extra = CajaConSugerencias.html('abs-buscar-' + i, { placeholder: 'Búscalo escribiendo su nombre' });
      } else if (f.estado === 'baja') dudas.push('Ya no está matriculado: no se puede añadir.');
      if (!f.informe.cuadra) dudas.push('Las faltas no suman el total: compruébalo en el informe.');
      tr.className = 'abs-fila' + (dudas.length ? ' abs-duda' : '') + (ya ? ' abs-ya' : '');
      tr.innerHTML = '<td><input type="checkbox" class="abs-marca" aria-label="Añadir a ' + esc(f.informe.nombre) + '"' +
          (f.marcada && !ya ? ' checked' : '') + (f.persona && !ya && !soloLectura() ? '' : ' disabled') + '></td>' +
        '<td><div class="abs-nombre">' + esc(f.informe.nombre) + (ya ? ' <span class="abs-etq">Ya está</span>' : '') + '</div>' +
          (f.persona && n(f.persona.nombre) !== n(f.informe.nombre) ? '<div class="suave">' + esc(f.persona.nombre) + '</div>' : '') +
          dudas.map(function (d) { return '<div class="abs-motivo">' + esc(d) + '</div>'; }).join('') + extra + '</td>' +
        '<td>' + (f.otraUnidad ? 'Informe: ' + esc(f.informe.unidad) + '<br>Centro: ' + esc(f.otraUnidad) : esc(f.informe.unidad)) + '</td>' +
        nombres.map(function (m) { return '<td>' + faltasHTML(f.informe.meses[m]) + '</td>'; }).join('') +
        '<td>' + faltasHTML(f.informe.total) + '</td>';

      tr.querySelector('.abs-marca').onchange = function () { f.marcada = this.checked; contar(); };
      function elegir(p) {
        f.persona = p;
        f.otraUnidad = p.unidad && L().claveUnidad(p.unidad) !== L().claveUnidad(f.informe.unidad) ? p.unidad : '';
        f.marcada = !esta(f);
        pintarFila(f, tr, i); contar();
      }
      Array.prototype.forEach.call(tr.querySelectorAll('.abs-candidata'), function (b) {
        b.onclick = function () { elegir(f.candidatas[+b.dataset.k]); };
      });
      if (tr.querySelector('#abs-buscar-' + i)) {
        CajaConSugerencias.enganchar(tr, 'abs-buscar-' + i, {
          minimo: 2,
          fuente: function (texto) {
            return Datos.buscar(lista.filter(function (p) { return p.matriculado; }), texto, 8).map(function (p) {
              return { valor: p.nombre, texto: p.nombre, detalle: p.unidad || '', persona: p };
            });
          },
          alElegir: function (o) { elegir(o.persona); }
        });
      }
    }
    filas.forEach(function (f, i) {
      var tr = document.createElement('tr');
      cuerpo.appendChild(tr);
      pintarFila(f, tr, i);
    });
    contar();

    boton.onclick = async function () {
      var candidatos = elegidas();
      if (!candidatos.length) return;
      try {
        await U.mientrasGuarda(boton, async function () {
          var actuales = (asunto.ficha && asunto.ficha.relacionados) || [];
          var r = Relacionados.combinarRelacionados(actuales, (asunto.ficha && asunto.ficha.categoria) || '', (asunto.ficha && asunto.ficha.tercero) || '', candidatos);
          if (r.nuevos.length) await App.anotarLista(asunto.nombre, 'relacionados', { anadir: r.nuevos });
          if (window.TareaGrupo) await TareaGrupo.alAnadirPersona(asunto);
        });
      } catch (e) { U.fallo('No he podido añadirlos al asunto', e); return; }
      v.cerrar();
      U.aviso(candidatos.length === 1 ? '1 añadido al asunto.' : candidatos.length + ' añadidos al asunto.', 'bueno');
      try { await marcarTarea(asunto); }
      catch (e2) { U.accesorio('Están añadidos, pero no he podido marcar la tarea «' + TAREA + '»', e2); }
      repintar(asunto);
    };
  }

  /* La tarea, por su texto (la guía puede haberse cambiado: entonces no se marca nada). */
  async function marcarTarea(asunto) {
    var hitos = await Hitos.hitosDe(asunto.nombre);
    var lista = Array.isArray(hitos) ? hitos : ((hitos && hitos.hitos) || []);
    for (var i = 0; i < lista.length; i++) {
      var g = Hitos.guionDe(asunto, lista[i]).filter(function (x) { return n(x.texto) === n(TAREA); })[0];
      if (!g) continue;
      if (!g.hecho) {
        await Hitos.marcarGuion(asunto.nombre, lista[i].id, g.id, { hecho: true });
        if (window.RegistroAsunto) await RegistroAsunto.auto(asunto, 'Tarea hecha: ' + g.texto);
      }
      return;
    }
  }

  /* ---------- los dos caminos para abrirla ---------- */

  /* Tras guardar un documento (js/documentos-guardar.js). No se espera: el cuadro del documento sigue su camino. */
  function alGuardar(asunto, nombre, tipoDocumento) {
    if (soloLectura() || n(tipoDocumento) !== n(TIPO_DOC) || !AbsentismoListado.esDelTipo(asunto)) return;
    abrir(asunto, nombre);
  }

  function botonHTML(g, a, puede) {
    if (!puede || soloLectura() || n(g.texto) !== n(TAREA) || !AbsentismoListado.esDelTipo(a)) return '';
    return '<button type="button" class="boton boton-chico abs-abrir">Alumnos del informe</button>';
  }

  function enganchar(el, a) {
    var b = el.querySelector('.abs-abrir');
    if (!b) return;
    b.onclick = async function () {
      var ultimo;
      try { ultimo = await ultimoInforme(a); }
      catch (e) { U.fallo('No he podido buscar el informe', e); return; }
      if (!ultimo) { U.aviso('Todavía no hay ningún informe de absentismo guardado en este asunto.', 'ambar'); return; }
      abrir(a, ultimo.nombre);
    };
  }

  return { TIPO_DOC: TIPO_DOC, TAREA: TAREA, alGuardar: alGuardar, botonHTML: botonHTML, enganchar: enganchar, abrir: abrir,
    ultimoInforme: ultimoInforme, leerFichero: leerFichero };
})();
window.AbsentismoInforme = AbsentismoInforme;
