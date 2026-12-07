/* ============================================================
   guia-propuesta-pasos.js — los pasos que hará la app con cada tarea de una guía propuesta por Claude
   (fila 899, docs/899-REVISAR-LA-GUIA-PASO-A-PASO.md; parte del tema 889).

   La ventana de la propuesta (js/guia-propuesta-vista.js) enseña, para cada tarea con papel, sus pasos uno debajo de otro y en el
   orden en que pasarán: generar (con qué plantilla de Word y quién la firma), poner a la firma, registrar y enviar (a quién, por dónde
   y con qué plantilla de correo). Cada paso lleva su marca: «Ya está en el centro», «Lo pone esta propuesta», «Cambia» o, en rojo,
   «Falta». Aquí solo se calcula y se pinta; no se escribe nada en el centro.

   - `contexto(p)`: lee lo que el centro ya tiene (plantillas de Word y de correo del tipo, cargos) y la biblioteca (`plantillas/indice.json`
     si la propuesta trae `plantillas.indice`) y calcula las plantillas del tipo COMO QUEDARÍAN al ponerla.
   - `calcular(p, entrada)`: la parte pura de `contexto` (las pruebas la llaman con datos escritos a mano).
   - `pasosDe(p, tarea, ctx)`: los pasos de una tarea; `faltasDe(p, ctx)`: lo que falta (con algo, «Ponerla» no deja);
     `html(pasos, registro)`: los pasos pintados, con sus botones («Ver el texto» y «Así le llega»; los que se pintan se apuntan en `registro`).
   ============================================================ */
var GuiaPropuestaPasos = (function () {

  function n(t) { return U.normalizar(String(t == null ? '' : t)).trim(); }
  function lista(v) { return Array.isArray(v) ? v : []; }
  function esc(t) { return U.escapar(String(t == null ? '' : t)); }
  function tipoDelCentro(nombre) { return ((window.App && App.E && App.E.tipos) || []).filter(function (t) { return t.tipo === nombre; })[0] || null; }

  var MARCAS = {
    ya: { c: 'ya', t: 'Ya está en el centro' },
    pone: { c: 'pone', t: 'Lo pone esta propuesta' },
    cambia: { c: 'cambia', t: 'Cambia' }
  };

  /* ---------- lo que hay y lo que quedaría ---------- */

  function docDe(x, origen, marca) {
    return { origen: origen, marca: marca, nombre: x.nombre || '', tipoDocumento: x.tipoDocumento || '', firmante: x.firmante || '', vistoBueno: x.vistoBueno || '', fichero: x.fichero || '' };
  }
  function correoDe(x, origen, marca) {
    return { origen: origen, marca: marca, nombre: x.nombre || '', adjuntar: x.adjuntar || '', para: lista(x.para).slice(), copia: lista(x.copia).slice(), oculta: lista(x.oculta).slice(),
      asunto: x.asunto || '', saludo: x.saludo || '', texto: x.texto != null ? x.texto : (x.cuerpo || ''), html: x.html || '', firma: x.firma || '' };
  }

  /* Las plantillas de Word y de correo del tipo como quedarían al ponerla la propuesta.
     `e`: { datos (lo de Plantillas.cargar), indice (plantillas/indice.json), categoria, cargos: { id: nombre }, muestra }.
     Cada una lleva `marca`: 'ya' (ya está), 'pone' (la da de alta la propuesta) o 'cambia' (con `de` el valor de antes). */
  function calcular(p, e) {
    var pl = p.plantillas || {}, docs = [], correos = [];
    if (e.datos) {
      Plantillas.documentosDeTipo(e.datos, e.categoria, p.tipo).forEach(function (d) { docs.push(docDe(d, 'centro', 'ya')); });
      Plantillas.deTipo(e.datos, e.categoria, p.tipo).forEach(function (c) { correos.push(correoDe(c, 'centro', 'ya')); });
    }
    if (pl.indice) {
      lista(e.indice).forEach(function (x) {
        if (!x || x.tipo !== pl.indice) return;
        if (x.clase === 'documento') { if (!docs.some(function (d) { return n(d.nombre) === n(x.nombre); })) docs.push(docDe(x, 'propuesta', 'pone')); }
        else if (!correos.some(function (c) { return n(c.nombre) === n(x.nombre); })) correos.push(correoDe(x, 'propuesta', 'pone'));
      });
    }
    lista(pl.tipoDocumento).forEach(function (c) {
      var d = docs.filter(function (x) { return n(x.nombre) === n(c.nombre); })[0];
      if (!d || n(d.tipoDocumento) === n(c.a)) return;
      if (n(d.tipoDocumento) !== n(c.de)) { d.nota = 'Su tipo de documento lo ha cambiado alguien: no se toca'; return; }
      d.de = d.tipoDocumento; d.tipoDocumento = c.a; if (d.marca === 'ya') d.marca = 'cambia';
    });
    lista(pl.adjuntar).forEach(function (c) {
      var x = correos.filter(function (y) { return n(y.nombre) === n(c.nombre); })[0];
      if (!x || n(x.adjuntar) === n(c.a)) return;
      if (n(x.adjuntar) !== n(c.de)) { x.nota = 'Lo que adjunta lo ha cambiado alguien: no se toca'; return; }
      x.de = x.adjuntar; x.adjuntar = c.a; if (x.marca === 'ya') x.marca = 'cambia';
    });
    return { documentos: docs, correos: correos, cargos: e.cargos || {}, categoria: e.categoria || '', muestra: e.muestra || {} };
  }

  async function contexto(p) {
    var tipo = tipoDelCentro(p.tipo), categoria = (tipo && tipo.categoria) || '', datos = null, indice = [], cargos = {}, muestra = {};
    try { datos = await Plantillas.cargar(App.E.gestor); } catch (e) { datos = null; }
    if (p.plantillas && p.plantillas.indice) { try { indice = await App.leerFicheroDeLaApp('plantillas/indice.json', 'json'); } catch (e) { indice = []; } }
    try { Cargos.ordenados(await Cargos.leer()).forEach(function (c) { cargos[c.id] = c.nombre; }); } catch (e) { cargos = {}; }
    try { muestra = window.PlantillaCorreoPantalla ? PlantillaCorreoPantalla.muestra(categoria, p.tipo) : {}; } catch (e) { muestra = {}; }
    return calcular(p, { datos: datos, indice: indice, categoria: categoria, cargos: cargos, muestra: muestra });
  }

  /* ---------- los pasos de una tarea ---------- */

  /* El recorrido del tipo de documento: el del centro, o el que trae la propuesta si el centro aún no lo tiene. */
  function recorridoDe(p, papel) {
    if (window.RecorridoTipo && RecorridoTipo.tiene(papel)) return { r: RecorridoTipo.de(papel), origen: 'ya' };
    var d = GuiaPropuesta.tiposDocumentoDe(p).filter(function (x) { return n(x.nombre) === n(papel) && x.recorrido; })[0];
    return d ? { r: RecorridoTipo.limpiar(d.recorrido), origen: 'pone' } : { r: null, origen: '' };
  }

  function cargo(ctx, id) { return id ? (ctx.cargos[id] || id) : ''; }

  function firmaDe(ctx, d) {
    return 'Firma ' + cargo(ctx, d.firmante) + (d.vistoBueno ? ', con visto bueno de ' + cargo(ctx, d.vistoBueno) : '');
  }

  /* Los pasos de la tarea `g`: [{ k, titulo, texto?, lineas?, marca?, items?, falta?, nota? }]. Sin papel, ninguno. */
  function pasosDe(p, g, ctx) {
    if (!g || g.rotulo || !g.papel) return [];
    var rr = recorridoDe(p, g.papel), pasos = [];
    if (!rr.r) return [{ k: 'sin', titulo: 'Este tipo de documento todavía no tiene recorrido', texto: 'Se pone en Ajustes › El centro › Tipos de documento › «Recorrido».' }];
    var r = rr.r, marcaRec = MARCAS[rr.origen] || null;
    var docs = ctx.documentos.filter(function (d) { return n(d.tipoDocumento) === n(g.papel); });
    var correos = ctx.correos.filter(function (c) { return n(c.adjuntar) === n(g.papel); });

    if (r.entra) {
      pasos.push({ k: 'llega', titulo: 'Llega', texto: 'Este documento nos llega.', marca: marcaRec });
      if (r.registro) pasos.push({ k: 'registro', titulo: 'Registrar de entrada', marca: marcaRec });
    } else {
      pasos.push({ k: 'generar', titulo: 'Generar el documento', items: docs.map(function (d) { return { tipo: 'word', pl: d }; }),
        nota: docs.length > 1 ? 'Al generar elegirás entre ' + docs.length + ' plantillas.' : '',
        falta: docs.length ? '' : 'Falta: ninguna plantilla de Word de este tipo genera ese documento (' + g.papel + ').' });
    }
    var conFirma = !r.entra || r.devuelve;
    if (conFirma) {
      var firmantes = docs.filter(function (d) { return d.firmante; });
      if (firmantes.length) pasos.push({ k: 'firma', titulo: 'Poner a la firma', lineas: firmantes.map(function (d) { return (firmantes.length > 1 ? '«' + d.nombre + '»: ' : '') + firmaDe(ctx, d); }), marca: firmantes.length === 1 ? MARCAS[firmantes[0].marca === 'cambia' ? 'ya' : firmantes[0].marca] : marcaRec });
      else if (r.firma !== 'Nadie') pasos.push({ k: 'firma', titulo: 'Poner a la firma', texto: 'Firma: ' + r.firma, marca: marcaRec });
    }
    if (conFirma && (r.devuelve ? r.registroSalida : r.registro)) pasos.push({ k: 'registro', titulo: 'Registrar de salida', marca: marcaRec });
    if (conFirma && r.envia) {
      var porCorreo = window.TareaPapel && TareaPapel.viaEsCorreo(r.via);
      var quien = window.PapelEnviado ? PapelEnviado.quienTexto(r.aquien) : r.aquien, via = window.PapelEnviado ? PapelEnviado.viaTexto(r.via) : 'por ' + r.via;
      pasos.push({ k: 'enviar', titulo: 'Enviar', texto: 'A ' + quien + ' ' + via + '.', marca: marcaRec,
        items: porCorreo ? correos.map(function (c) { return { tipo: 'correo', pl: c }; }) : [],
        falta: porCorreo && !correos.length ? 'Falta: ninguna plantilla de correo de este tipo adjunta ' + g.papel + '.' : '' });
    }
    return pasos;
  }

  /* Lo que falta en toda la propuesta, sin repetir: [frase]. Con alguna, «Ponerla» no deja. */
  function faltasDe(p, ctx) {
    var r = [];
    GuiaPropuesta.tareasDe(p).forEach(function (g) {
      pasosDe(p, g, ctx).forEach(function (s) { if (s.falta && r.indexOf(s.falta) === -1) r.push(s.falta); });
    });
    return r;
  }

  /* ---------- pintarlos ---------- */

  function marcaHTML(m, detalle) {
    return m ? '<span class="gp-m gp-m-' + m.c + '">' + esc(m.t) + (detalle ? ' · ' + esc(detalle) : '') + '</span>' : '';
  }

  function nombresDe(ids) {
    return lista(ids).map(function (id) { return window.PlantillaPapeles ? PlantillaPapeles.nombreDe(id) : id; }).join(', ');
  }

  function itemWordHTML(d, i, ctx) {
    var firma = d.firmante ? firmaDe(ctx, d) : 'Sin firmante en la plantilla';
    return '<div class="gp-item" data-tipo="word"><div class="gp-item-cab"><b>' + esc(d.nombre) + '</b> ' +
      marcaHTML(MARCAS[d.marca], d.de ? 'antes «' + d.de + '», ahora «' + d.tipoDocumento + '»' : '') + '</div>' +
      '<div class="gp-paso-texto">' + esc(firma) + '</div>' + (d.nota ? '<div class="gp-paso-texto suave">' + esc(d.nota) + '</div>' : '') +
      '<button type="button" class="boton gp-ver-texto" data-item="' + i + '">Ver el texto</button></div>';
  }

  function itemCorreoHTML(c, i, ctx) {
    var l = [['Para', c.para], ['Copia', c.copia], ['Copia oculta', c.oculta]].filter(function (x) { return x[1].length; })
      .map(function (x) { return '<div class="gp-paso-texto">' + x[0] + ': ' + esc(nombresDe(x[1])) + '</div>'; }).join('');
    var asunto = '';
    try { asunto = AsuntoExtracto.asiSale(c.asunto || AsuntoExtracto.modeloGeneralDeAsunto(Plantillas.enMemoria()), { unaLinea: true, valores: ctx.muestra }); } catch (e) { asunto = ''; }
    return '<div class="gp-item" data-tipo="correo"><div class="gp-item-cab"><b>' + esc(c.nombre) + '</b> ' +
      marcaHTML(MARCAS[c.marca], c.de ? 'antes adjuntaba «' + c.de + '», ahora «' + c.adjuntar + '»' : '') + '</div>' +
      (l || '<div class="gp-paso-texto suave">Sin destinatarios en la plantilla</div>') +
      '<div class="gp-paso-texto">Asunto: ' + (asunto ? esc(asunto) : '<span class="suave">el de siempre del centro</span>') + '</div>' +
      (c.nota ? '<div class="gp-paso-texto suave">' + esc(c.nota) + '</div>' : '') +
      '<button type="button" class="boton gp-ver-texto" data-item="' + i + '">Así le llega</button></div>';
  }

  /* Los pasos pintados. Cada plantilla con botón se apunta en `registro` (el botón lleva su número en `data-item`). */
  function html(pasos, registro, ctx) {
    return pasos.map(function (s, k) {
      var h = '<div class="gp-paso" data-paso="' + s.k + '"><div class="gp-paso-cab"><span class="gp-paso-n">' + (k + 1) + '</span><b>' + esc(s.titulo) + '</b> ' + marcaHTML(s.marca) + '</div>';
      if (s.texto) h += '<div class="gp-paso-texto">' + esc(s.texto) + '</div>';
      (s.lineas || []).forEach(function (l) { h += '<div class="gp-paso-texto">' + esc(l) + '</div>'; });
      if (s.nota) h += '<div class="gp-paso-texto suave">' + esc(s.nota) + '</div>';
      (s.items || []).forEach(function (it) {
        registro.push(it);
        h += it.tipo === 'word' ? itemWordHTML(it.pl, registro.length - 1, ctx) : itemCorreoHTML(it.pl, registro.length - 1, ctx);
      });
      if (s.falta) h += '<div class="gp-falta gp-falta-paso">' + esc(s.falta) + '</div>';
      return h + '</div>';
    }).join('');
  }

  return { calcular: calcular, contexto: contexto, recorridoDe: recorridoDe, pasosDe: pasosDe, faltasDe: faltasDe, html: html, MARCAS: MARCAS };
})();
window.GuiaPropuestaPasos = GuiaPropuestaPasos;
