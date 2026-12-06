/* ============================================================
   tablon-compacto-formulario.js — el formulario de la nota nueva y pegarla, marcarla o borrarla (fila 536: trozo de js/tablon-compacto.js, que sigue
   siendo el que explica el conjunto; mismas funciones, solo cambian de
   fichero). Se carga antes de js/tablon-compacto.js.
   ============================================================ */
var TablonCompactoNucleo = TablonCompactoNucleo || {};
(function () {

  var I = TablonCompactoNucleo;
  I.S = I.S || {};
  function $() { return I.$.apply(this, arguments); }
  function cambiar() { return I.cambiar.apply(this, arguments); }
  function pintar() { return I.pintar.apply(this, arguments); }

  /* Fila 815 (docs/815-TABLON-MAS-COMODO.md): la nota nueva es siempre una
     línea, «Escribir una nota…», con el botón «Más» al final. Escribir ya
     no despliega nada debajo: colores, día, hora, aviso, «Solo para mí» y
     «Pegar la nota» están en el cuadro flotante de js/tablon-mas.js.
     Intro la pega; Mayús+Intro hace un salto de línea; Esc la deja a
     medias, sin pegar. El campo sigue siendo #tablon-texto
     (pruebas/tablon-no-se-borra.mjs escribe directamente en él). */
  function formulario(escrito) {
    var caja = document.createElement('div');
    caja.className = 'tablon-nueva';

    /* Lo que haya ahora mismo pasa a ser el borrador: así, si algo de
       fuera destruye la columna sin avisar, el próximo pintado parte
       de aquí y no de un campo vacío (fila 33, 17-sep-2026). El día, la
       hora y el aviso viven en I.S.borrador* y los cambia el cuadro «Más». */
    I.S.borrador = escrito;

    var linea = document.createElement('div');
    linea.className = 'tablon-linea';

    var texto = document.createElement('textarea');
    texto.id = 'tablon-texto';
    texto.className = 'campo';
    texto.placeholder = 'Escribir una nota…';
    texto.value = escrito;
    ajustarFilas(texto);
    texto.oninput = function () { I.S.borrador = texto.value; ajustarFilas(texto); };
    texto.onkeydown = function (ev) {
      if (ev.isComposing) return;
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); pegarNota(); }
      else if (ev.key === 'Escape') texto.blur();   /* queda a medias, en el borrador */
    };
    linea.appendChild(texto);

    var mas = document.createElement('button');
    mas.type = 'button';
    mas.id = 'tablon-mas';
    mas.className = 'boton tablon-mas';
    mas.textContent = 'Más';
    mas.setAttribute('aria-haspopup', 'dialog');
    mas.setAttribute('aria-expanded', 'false');
    mas.onclick = function () { I.alternarMas(); };
    linea.appendChild(mas);

    caja.appendChild(linea);
    return caja;
  }

  /* Una línea de alto; crece solo con los saltos de línea (hasta cinco), no con el texto largo
     (que se desplaza dentro), para que la lista de abajo no se mueva al escribir. */
  function ajustarFilas(texto) {
    var filas = Math.min(5, (texto.value.match(/\n/g) || []).length + 1);
    if (texto.rows === filas) return;
    texto.rows = filas;
    if (window.InicioPlegados) InicioPlegados.remedir();
  }

  function pegarNota() {
    var campo = $('tablon-texto');
    var texto = (campo.value || '').trim();
    if (!texto) { campo.focus(); return; }
    var para = I.S.borradorFecha || '';
    var hora = para ? (I.S.borradorHora || '') : '';
    var antes = hora ? (typeof I.S.borradorAntes === 'number' ? I.S.borradorAntes : Tablon.ANTES_DE_FABRICA) : 0;
    var quien = Tablon.quienSoy();
    var privada = I.S.soloParaMi;
    var color = I.S.colorElegido;
    /* El permiso de los avisos de Windows se pide aquí, en el gesto de pegar la primera nota con hora. */
    if (hora && window.TablonAvisos && TablonAvisos.pedirPermiso) TablonAvisos.pedirPermiso();
    campo.value = '';
    I.S.borrador = '';
    I.S.borradorFecha = '';
    I.S.borradorHora = '';
    I.S.borradorAntes = null;
    ajustarFilas(campo);
    I.cerrarMas();
    cambiar(function (lista) {
      var nota = {
        id: 'n' + Date.now() + Math.floor(Math.random() * 1000),
        texto: texto, color: color, autor: quien,
        creado: new Date().toISOString(), para: para, privada: privada,
        hora: hora, antes: antes, atendido: [],
        hecha: false, hechaPor: '', hechaEl: ''
      };
      darPorAtendidoSiPasado(nota);
      lista.push(nota);
      return lista;
    });
  }

  /* Fila 372, decisión 9: una nota que nace (o cambia) con su aviso ya
     pasado la da por atendida quien la escribe; a los demás les sale. */
  function darPorAtendidoSiPasado(nota) {
    var aviso = Tablon.momentoAviso(nota), quien = Tablon.quienSoy();
    if (aviso && quien && aviso.getTime() <= TablonAvisos.ahora().getTime()) {
      nota.atendido.push({ q: quien, m: Tablon.claveAviso(nota) });
    }
  }

  /* ---------- marcar hecha y borrar: comunes al papel entero (dentro
     del overlay) y a la fila compacta ---------- */

  function marcarHecha(n) {
    var quien = Tablon.quienSoy();
    cambiar(function (lista) {
      lista.forEach(function (x) {
        if (x.id !== n.id) return;
        x.hecha = true; x.hechaPor = quien; x.hechaEl = new Date().toISOString();
      });
      return lista;
    });
  }

  /* Desde el 11-sep-2026 esto pasa por la papelera, igual que lo demás:
     se puede devolver desde Ajustes › Papelera. */
  async function borrarNota(n) {
    if (!window.Papelera) return;
    var ok = await window.Papelera.preguntarBorrar(n.texto);
    if (!ok) return;
    try {
      await window.Papelera.mandarDato('nota-tablon', n.texto, null, n);
      await cambiar(function (lista) {
        return lista.filter(function (x) { return x.id !== n.id; });
      });
    } catch (e) {
      U.aviso('No he podido mandarla a la papelera: ' + U.mensajeDeError(e), 'malo');
    }
  }

  /* ---------- cada papel (dentro del overlay) ---------- */

  /* Una nota hecha vuelve a estar pendiente («Devolver», o desmarcar su casilla). */
  function devolverNota(n) {
    cambiar(function (lista) {
      lista.forEach(function (x) {
        if (x.id !== n.id) return;
        x.hecha = false; x.hechaPor = ''; x.hechaEl = '';
      });
      return lista;
    });
  }

  I.formulario = formulario;
  I.pegarNota = pegarNota;
  I.devolverNota = devolverNota;
  I.darPorAtendidoSiPasado = darPorAtendidoSiPasado;
  I.marcarHecha = marcarHecha;
  I.borrarNota = borrarNota;
})();
