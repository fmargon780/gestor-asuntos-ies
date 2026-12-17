/* ============================================================
   ficha-tercero.js — "Datos y contacto" del tercero de un asunto.

   17-sep-2026, fila 37 de la cola (docs/FICHA-DEL-ASUNTO-NUEVA.md).
   `js/ficha-asunto.js` ya andaba por las 1.100 líneas y el encargo pide
   explícitamente no engordarlo más: este fichero hace todo el trabajo
   de "Datos y contacto" (la línea resumen y la ventana "Ver todo") y
   se habla con la ficha solo por `window.FichaTercero.pintarLinea(caja,
   a)`, igual que `window.FichaDocumentos.pintar(a, ...)`.

   La búsqueda del tercero es la misma que hacía antes
   `pintarContacto` en js/ficha-asunto.js: por el nombre que trae la
   ficha del asunto o, si se creó a mano, por lo que queda del nombre
   de la carpeta después del tipo.
   ============================================================ */
(function () {

  var ICONO_COPIAR = '⧉';

  /* ---------- buscar al tercero ----------

     La misma cascada de siempre: el nombre suele llevar pegado el
     número de identificación o el NIF, y a veces el año académico. */
  /* El orden de la fila 66 (docs/CONTACTO-GUARDADO-EN-LA-FICHA.md, 2.2):
     1) el CSV, como siempre, que es el dato más fresco; 2) si no está,
     `ficha.contacto`, la foto guardada al crear el asunto; 3) si
     tampoco hay eso, sin datos, como hasta ahora. */
  async function buscarPersona(a) {
    var categoria = (a.ficha && a.ficha.categoria) || (a.leido && a.leido.categoria) || '';
    var quien = (a.ficha && a.ficha.tercero) || (a.leido && a.leido.resto) || '';
    var contacto = a.ficha && a.ficha.contacto;

    /* Fila 293: un asunto de grupo no tiene una persona detrás. */
    if (window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a)) return { categoria: categoria, persona: null, aviso: AsuntoDeGrupo.textoCabecera(a) + '.' };
    if (!categoria || !quien) {
      return { categoria: categoria, persona: null,
               aviso: 'Este asunto no dice a qué tercero pertenece.' };
    }

    if (App.E.datos) {
      try {
        var fuente = await Datos.cargar(App.E.datos, categoria);
        var encontrados = Datos.porNumeroDelTexto(fuente.lista, quien);   /* fila 997 */
        if (!encontrados.length) encontrados = Datos.buscar(fuente.lista, quien, 1);
        if (!encontrados.length) {
          encontrados = Datos.buscar(fuente.lista, quien.replace(/[\s\d]+$/, ''), 1);
        }
        if (!encontrados.length) {
          var corto = quien.replace(/\b\d{2}-\d{2}\b/, '').replace(/\s+\S*\d\S*\s*$/, '').trim();
          if (corto) encontrados = Datos.buscar(fuente.lista, corto, 1);
        }
        if (encontrados.length) return { categoria: categoria, persona: encontrados[0] };
      } catch (e) {
        if (!contacto) {
          return { categoria: categoria, persona: null,
                   aviso: 'No he podido leer el fichero de datos: ' + U.mensajeDeError(e) };
        }
      }
    }

    if (contacto) {
      return { categoria: categoria, persona: Datos.personaDesdeFoto(contacto, categoria) };
    }

    return { categoria: categoria, persona: null,
             aviso: quien + ' no aparece en el fichero de ' + categoria + '.' };
  }

  /* ---------- copiar al pulsar ----------

     El botón es solo el icono ⧉, sin texto que cambiar: en vez del
     "Copiado" de U.copiar, se marca con la clase "copiado" 1.200 ms,
     como ya hacía. El copiado en sí (con su reserva y su aviso si
     falla) sí viene de U.copiar (fila 71, docs/COSAS-REPETIDAS.md). */
  function botonCopiar(texto, titulo) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'dato-copiable';
    b.title = titulo || ('Copiar ' + texto);
    b.textContent = ICONO_COPIAR;
    b.onclick = function (ev) {
      ev.stopPropagation();
      ev.preventDefault();
      U.copiar(texto, null, { avisoFallo: 'No he podido copiarlo. Es ' + texto + '.' }).then(function (ok) {
        if (!ok) return;
        b.classList.add('copiado');
        setTimeout(function () { b.classList.remove('copiado'); }, 1200);
      });
    };
    return b;
  }

  /* Un trozo de la línea, con su dato y el botón de copiar al lado.
     Lo que se enseña (con la etiqueta delante, "Tutor legal 1: ...")
     puede ser distinto de lo que se copia (solo el dato, sin ella). */
  function datoConCopiar(textoMostrado, valorACopiar, ayuda) {
    var span = document.createElement('span');
    span.className = 'tercero-dato-copiable';
    span.appendChild(document.createTextNode(textoMostrado + ' '));
    span.appendChild(botonCopiar(valorACopiar, ayuda));
    return span;
  }

  /* ---------- la línea resumen ---------- */

  function puntoHtml() { return '<span class="tercero-punto">·</span>'; }

  function grupoHtml(grupo) {
    if (!grupo || !grupo.texto) return '';
    if (!grupo.clase) return '<span class="tercero-grupo">' + U.escapar(grupo.texto) + '</span>';
    return '<span class="tercero-etiqueta tercero-etiqueta-' + grupo.clase + '">' +
           U.escapar(grupo.texto) + '</span>';
  }

  function suelto(texto) {
    return '<section class="ficha-bloque">' +
             '<h3 class="ficha-titulo">Datos y contacto</h3>' +
             '<p class="explica">' + U.escapar(texto) + '</p>' +
           '</section>';
  }

  var MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
                       'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* AAAA-MM-DD -> "5 de septiembre de 2026", para el aviso de que los
     datos son una foto guardada, no de hoy. */
  function fechaLargaDeIso(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '';
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    if (!y || !m || !d || m < 1 || m > 12) return iso || '';
    return d + ' de ' + MESES_LARGOS[m - 1] + ' de ' + y;
  }

  function avisoDeFotoHtml(persona) {
    if (!persona || !persona.foto) return '';
    return '<p class="tercero-detalle">Datos guardados el ' +
      U.escapar(fechaLargaDeIso(persona.fotoFecha)) +
      '; esta persona ya no está en ' + U.escapar(persona.fotoFichero || 'el fichero') + '.</p>';
  }

  function montarLinea(caja, persona, categoria, resumen, a) {
    caja.innerHTML =
      '<section class="ficha-bloque">' +
        '<h3 class="ficha-titulo">Datos y contacto</h3>' +
        '<div class="tercero-linea">' +
          '<span class="tercero-nombre">' + U.escapar(resumen.nombre) + '</span>' +
          (resumen.grupo && resumen.grupo.texto ? puntoHtml() + grupoHtml(resumen.grupo) : '') +
          (resumen.edad ? puntoHtml() + '<span class="tercero-edad">' + U.escapar(resumen.edad) + '</span>' : '') +
          (resumen.telefono ? puntoHtml() + '<span class="tercero-hueco" id="tercero-telefono-hueco"></span>' : '') +
          (resumen.documento && resumen.documento.valor
            ? puntoHtml() + '<span class="tercero-hueco" id="tercero-dni-hueco"></span>' : '') +
          (resumen.documento && resumen.documento.falta
            ? puntoHtml() + '<span class="tercero-falta-dni">FALTA EL DNI (' +
              U.escapar(String(resumen.documento.edad)) + ' años, ya debería tenerlo)</span>' : '') +
          (sePuedeCambiar(persona, a)
            ? '<button type="button" class="boton tercero-cambiar" id="tercero-cambiar-datos">Cambiar los datos</button>' : '') +
          '<button type="button" class="boton tercero-vertodo" id="tercero-ver-todo">Ver todo</button>' +
        '</div>' +
        (resumen.grupo && resumen.grupo.detalle
          ? '<p class="tercero-detalle">' + U.escapar(resumen.grupo.detalle) + '</p>' : '') +
        /* Fila 167: el departamento del organismo elegido para este asunto. */
        (a && a.ficha && a.ficha.departamento && a.ficha.departamento.nombre
          ? '<p class="tercero-detalle">Departamento: ' + U.escapar(a.ficha.departamento.nombre) +
            (a.ficha.departamento.correo ? '  ·  ' + U.escapar(a.ficha.departamento.correo) : '') + '</p>' : '') +
        avisoDeFotoHtml(persona) +
      '</section>';

    var huecoTel = document.getElementById('tercero-telefono-hueco');
    if (huecoTel && resumen.telefono) {
      var textoTel = (resumen.telefono.etiqueta ? resumen.telefono.etiqueta + ': ' : '') + resumen.telefono.valor;
      huecoTel.appendChild(datoConCopiar(textoTel, resumen.telefono.valor, 'Copiar el teléfono'));
    }
    var huecoDni = document.getElementById('tercero-dni-hueco');
    if (huecoDni && resumen.documento && resumen.documento.valor) {
      huecoDni.appendChild(datoConCopiar('DNI ' + resumen.documento.valor, resumen.documento.valor, 'Copiar el DNI'));
    }
    var btn = document.getElementById('tercero-ver-todo');
    if (btn) btn.onclick = function () { abrirVerTodo(persona, categoria, resumen, a); };
    var cambiar = document.getElementById('tercero-cambiar-datos');
    if (cambiar) cambiar.onclick = function () { cambiarDatos(persona, a, cambiar); };
  }

  /* Fila 266: «Cambiar los datos» del tercero, desde la ficha de un asunto ABIERTO.
     Solo si los datos son de hoy (no la foto guardada) y es de alta a mano. */
  function sePuedeCambiar(persona, a) {
    var N = window.FichaNucleo;
    if (!persona || persona.foto || !a || !N || N.modoActual !== 'abierto') return false;
    return !!(App.sePuedeCambiarElTercero && App.sePuedeCambiarElTercero(persona));
  }

  async function cambiarDatos(persona, a, boton) {
    var r = await App.cambiarDatosDelTercero(persona, boton);
    if (!r) return;
    /* La ficha sigue en el mismo asunto, con el nombre de carpeta nuevo si lo ha cambiado. */
    var nombre = r.nombres[a.nombre] || a.nombre;
    if (window.Navegacion && Navegacion.abrirAbierto(nombre)) return;
    App.volverALaLista();
  }

  /* La usa js/ficha-asunto.js (`pintarContacto`): busca al tercero y
     pinta la línea, o el aviso que toque si no se encuentra. */
  async function pintarLinea(caja, a) {
    if (!caja) return;
    caja.innerHTML = suelto('Buscando…');
    var r = await buscarPersona(a);
    if (!r.persona) { caja.innerHTML = suelto(r.aviso || 'No encontrado.'); return; }
    var resumen = Datos.resumenDeTercero(r.persona, r.categoria);
    montarLinea(caja, r.persona, r.categoria, resumen, a);
    /* Fila 110: sus filas en las tablas de datos (tutorías…), plegadas. */
    if (window.TablasDatosPantalla) TablasDatosPantalla.pintarEnFicha(caja, r.persona);
    /* Fila 111: la casilla Sexo, para el masculino o el femenino de las plantillas. */
    if (window.Genero) await Genero.pintarEnFicha(caja, r.persona, r.categoria);
  }

  /* ---------- la ventana "Ver todo" ---------- */

  function filasHtml(lista) {
    var buenas = (lista || []).filter(function (f) { return f && f.valor; });
    if (!buenas.length) return '<p class="explica">Nada que enseñar aquí.</p>';
    return '<div class="ficha-datos">' + buenas.map(function (f) {
      return '<div class="ficha-dato"><span>' + U.escapar(f.titulo) + '</span>' +
             '<span>' + U.escapar(f.valor) + '</span></div>';
    }).join('') + '</div>';
  }

  function seccion(titulo, contenidoHtml, claseExtra) {
    return '<div class="vertodo-seccion' + (claseExtra ? ' ' + claseExtra : '') + '">' +
             '<h4>' + U.escapar(titulo) + '</h4>' + contenidoHtml +
           '</div>';
  }

  /* La ventana de un alumno (tarjetas del alumno y de cada tutor, fila
     108) vive en js/ficha-tercero-alumno.js. */

  function ventanaPersonal(persona) {
    var dest = Datos.destacadosPersona(persona);

    var identificacion = filasHtml([
      { titulo: 'Nombre', valor: persona.nombre },
      { titulo: 'DNI', valor: persona.documento }
    ]);
    var situacion = filasHtml([
      { titulo: 'Puesto', valor: persona.puesto },
      { titulo: 'Situación', valor: persona.enElCentro
          ? 'En el centro' + (persona.fechaCese ? ' hasta el ' + persona.fechaCese : '')
          : persona.repetidaConSeneca && Datos.soloRepetida(persona) ? 'Repetida con Séneca'
          : ('Ya no está en el centro' + (persona.cursoUltimo ? ' · último curso aquí: ' + persona.cursoUltimo : '')) }
    ]);
    var contacto = filasHtml(dest.destacados.filter(function (f) {
      return /telefono|movil|correo|e-?mail|cuenta/i.test(f.titulo);
    }));
    var resto = filasHtml(dest.resto);

    var html =
      '<div class="vertodo-cols">' +
        seccion('Identificación', identificacion) +
        seccion('Situación en el centro', situacion) +
        seccion('Contacto', contacto) +
      '</div>' +
      '<details class="vertodo-resto"><summary>Todo lo que trae Séneca</summary>' + resto + '</details>';

    return { html: html, tutores: [] };
  }

  function ventanaGenerica(persona, categoria) {
    var extra = categoria === 'EMPRESAS'
      ? [{ titulo: 'Nombre comercial', valor: persona.comercial }, { titulo: 'NIF', valor: persona.nif }]
      : [{ titulo: 'Referencia', valor: persona.referencia }];
    var campos = persona.campos || {};
    var claves = Object.keys(campos);

    var identificacion = filasHtml([{ titulo: 'Nombre', valor: persona.nombre }].concat(extra));
    var contacto = filasHtml(claves.filter(function (c) { return /telefono|movil|correo|e-?mail/i.test(c); })
      .map(function (c) { return { titulo: c, valor: campos[c] }; }));
    var resto = filasHtml(claves.filter(function (c) { return !/telefono|movil|correo|e-?mail/i.test(c); })
      .map(function (c) { return { titulo: c, valor: campos[c] }; }));

    var html =
      '<div class="vertodo-cols">' +
        seccion('Identificación', identificacion) +
        seccion('Contacto', contacto) +
      '</div>' +
      '<details class="vertodo-resto"><summary>Todo lo que trae</summary>' + resto + '</details>';

    return { html: html, tutores: [] };
  }

  /* `enLinea` (fila 426): lo pide la franja «Datos del asunto», que pinta lo mismo que «Ver todo» pero sin cuadro. */
  function construirVerTodo(persona, categoria, resumen, a, enLinea) {
    return categoria === 'ALUMNADO' ? FichaTerceroAlumno.ventana(persona, resumen, a, enLinea)
      : categoria === 'PERSONAL' ? ventanaPersonal(persona)
      : ventanaGenerica(persona, categoria);
  }

  async function abrirVerTodo(persona, categoria, resumen, a) {
    var construido = construirVerTodo(persona, categoria, resumen, a, false);

    var promesa = U.preguntar(construido.titulo || persona.nombre, construido.html, 'Cerrar', true);
    var cuadro = document.querySelector('#capa .cuadro');
    if (cuadro) cuadro.classList.add('cuadro-ancho');
    if (construido.montar) construido.montar(document.getElementById('capa'));

    await promesa;
    if (cuadro) cuadro.classList.remove('cuadro-ancho');
    if (construido.alCerrar) construido.alCerrar();
  }

  /* Expuesta para js/ficha-nombre-acciones.js (18-sep-2026, fila 58,
     docs/AJUSTES-DE-USO-2026-09-18.md, 1): los botones "Nombre" y
     "DNI"/"CIF" de la fila de copiar necesitan el mismo tercero que ya
     busca `pintarLinea`, sin inventar otra búsqueda. `Datos.cargar`
     guarda en caché el fichero leído, así que buscarlo dos veces no
     vuelve a leer el CSV. */
  async function datosBasicos(a) {
    var r = await buscarPersona(a);
    if (!r.persona) return { categoria: r.categoria, persona: null, resumen: null };
    return { categoria: r.categoria, persona: r.persona,
             resumen: Datos.resumenDeTercero(r.persona, r.categoria) };
  }

  window.FichaTercero = {
    pintarLinea: pintarLinea, datosBasicos: datosBasicos, construirVerTodo: construirVerTodo, datoConCopiar: datoConCopiar,
    /* fila 637: el bloque «Datos» abre «Ver todo» y «Cambiar los datos» con las mismas ventanas de siempre */
    verTodo: abrirVerTodo, cambiarDatos: cambiarDatos, sePuedeCambiar: sePuedeCambiar,
    /* para las pruebas: la cascada CSV -> ficha.contacto -> nada, sin
       tener que montar un DOM entero para leer el resultado. */
    _buscarPersona: buscarPersona
  };

})();
