/* ============================================================
   plantilla-sitio-membrete.js — el membrete de las plantillas de Word
   (1-dic-2026, fila 819, docs/819-MEMBRETE-EN-VER-Y-SIN-HUECO.md).

   - «Ver» una plantilla enseña el Word con el membrete (y el pie del
     centro) puesto, como sale al generar. Si el Word no tiene sitio
     para el membrete (`{{MEMBRETE}}`), se enseña como estaba y arriba
     del visor sale una línea que lo dice.
   - En la ventana de la plantilla («Cambiar»), junto a «Con el logo del
     centro», la misma línea y un botón «Poner el membrete», que hace en
     el Word lo mismo que «Convertir en plantilla» con su casilla.
   ============================================================ */
var PlantillaSitioMembrete = (function () {

  var TEXTO = 'Este Word no tiene sitio para el membrete: no saldrá al generar.';

  function interno() { return PlantillasDocumento._interno; }

  /* El Word tal cual, con membrete si se puede. Nunca lanza: un fallo es «sin membrete», como al generar. */
  async function ver(handle, p) {
    var fichero = await handle.getFile();
    var buffer = await fichero.arrayBuffer();
    var sitio = false;
    try { sitio = await Docx.tieneSitio(buffer); } catch (e) { sitio = false; }
    var blob = fichero;
    if (sitio) {
      try {
        var conMembrete = await interno().ponerMembrete(buffer, p);
        blob = new Blob([conMembrete], { type: fichero.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      } catch (e) { blob = fichero; }
    }
    await WordVisor.abrir({ blob: blob, nombre: p.fichero, soloVer: true });
    if (!sitio) {
      var f = WordVisor.franja(TEXTO);
      if (f) f.className = 'word-visor-franja aviso aviso-ambar';
    }
  }

  async function leerFichero(nombre) {
    var dir = await interno().carpetaDePlantillas();
    var h = await dir.getFileHandle(nombre);
    return { dir: dir, buffer: await (await h.getFile()).arrayBuffer() };
  }

  /* Pone el sitio del membrete en el Word `nombre`. El de antes va a la papelera. Devuelve true si lo ha hecho. */
  async function poner(nombre) {
    if (!(window.Papelera && Papelera.mandarFichero)) { U.aviso('No puedo poner el membrete: no encuentro la papelera.', 'malo'); return false; }
    var leido, nuevo, ficha;
    try {
      leido = await leerFichero(nombre);
      nuevo = await DocxSustituir.aplicar(leido.buffer, { cambios: [], quitarParrafos: [], sinCabecera: true, membrete: true });
    } catch (e) { U.fallo('No he podido preparar el Word', e); return false; }
    try {
      ficha = await Papelera.mandarFichero(leido.dir, nombre, 'plantilla-word', { plantillas: true });
    } catch (e) { U.fallo('No he podido mandar el Word anterior a la papelera', e); return false; }
    try {
      await interno().guardarBlobEnCarpeta(leido.dir, nombre, nuevo.blob);
    } catch (e) {
      /* Sin el Word nuevo, el de antes vuelve a su sitio. */
      try {
        var pap = await Papelera._interno.carpetaPapelera();
        var sub = await pap.getDirectoryHandle(ficha.carpeta);
        await Carpetas.moverFichero(sub, nombre, leido.dir, nombre);
      } catch (e2) { /* se queda en la papelera */ }
      U.fallo('No he podido guardar el Word con el membrete', e);
      return false;
    }
    U.aviso('Membrete puesto en la plantilla.', 'bueno');
    return true;
  }

  /* La línea y el botón del cuadro de la plantilla. `lugar`: un contenedor vacío; `selFichero`: el desplegable del Word. */
  function enganchar(lugar, selFichero) {
    if (!lugar || !selFichero) return;
    var turno = 0;
    async function pintar() {
      var mio = ++turno, nombre = selFichero.value;
      lugar.innerHTML = '';
      if (!nombre || /\.pdf$/i.test(nombre)) return;   /* fila 1042: un PDF no lleva membrete */
      var sitio = true;
      try { sitio = await Docx.tieneSitio((await leerFichero(nombre)).buffer); } catch (e) { return; }
      if (mio !== turno || sitio) return;
      var soloConsulta = !!(window.SoloConsulta && SoloConsulta.activo());
      lugar.innerHTML = '<p class="nota pd-sin-sitio">' + U.escapar(TEXTO) + ' ' +
        '<button type="button" class="boton" id="pd-poner-membrete"' + (soloConsulta ? ' disabled' : '') + '>Poner el membrete</button></p>';
      var b = document.getElementById('pd-poner-membrete');
      if (b) b.onclick = async function () {
        b.disabled = true;
        var ok = await poner(nombre);
        if (ok) lugar.innerHTML = ''; else if (!soloConsulta) b.disabled = false;
      };
    }
    selFichero.addEventListener('change', pintar);
    pintar();
  }

  return { ver: ver, poner: poner, enganchar: enganchar, TEXTO: TEXTO };
})();
window.PlantillaSitioMembrete = PlantillaSitioMembrete;
