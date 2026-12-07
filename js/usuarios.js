/* ============================================================
   usuarios.js — la lista de nombres de quien entra (19-sep-2026, fila
   72, docs/DETALLES-DE-MANTENIMIENTO.md, punto 2) y, desde la fila 814
   (docs/814-NOMBRE-FIJO-DE-CADA-USUARIO.md), los nombres unidos.

   Se guarda en `_GESTOR/usuarios.json`, compartido con el resto de
   ordenadores, igual que `grupos.json` o `tipos.json`:
   `{ nombres: [...], uniones: { "<repetido>": "<bueno>" } }`. Un fichero
   sin `uniones` vale igual.

   Al entrar el nombre se ELIGE de esta lista (fila 814): nadie lo escribe
   ya cada día. Una persona nueva la da de alta Administración en Ajustes.
   Si la misma persona quedó apuntada con dos nombres («Francisco» y
   «francisco m.»), Administración los une: el repetido deja de salir, y
   la app lo reconoce como la misma persona en lo que hizo con él
   (`esLaMisma`). **No** se tocan los nombres ya escritos en notas e
   historiales: eso es historia y no se reescribe.

   Las uniones se tienen también en memoria (`cargar` las deja ahí) para
   que `principalDe` y `esLaMisma` sean de respuesta inmediata.
   ============================================================ */
var Usuarios = (function () {

  var FICHERO = 'usuarios.json';
  var memoria = { nombres: [], uniones: {} };

  function limpio(n) { return String(n == null ? '' : n).trim(); }

  /* PURA: el contenido del fichero, con la forma de siempre. Una unión de un nombre consigo mismo, o sin uno de los
     dos lados, no vale. */
  function normalizar(leido) {
    var nombres = [];
    ((leido && Array.isArray(leido.nombres)) ? leido.nombres : []).forEach(function (n) {
      var l = limpio(n);
      if (l && nombres.indexOf(l) === -1) nombres.push(l);
    });
    var uniones = {};
    var origen = (leido && leido.uniones && typeof leido.uniones === 'object' && !Array.isArray(leido.uniones)) ? leido.uniones : {};
    Object.keys(origen).forEach(function (rep) {
      var bueno = limpio(origen[rep]);
      if (rep && bueno && rep !== bueno) uniones[rep] = bueno;
    });
    var salida = { nombres: nombres, uniones: uniones };
    if (leido && Number(leido._esquema) > 0) salida._esquema = Number(leido._esquema);
    return salida;
  }

  async function leerFichero(gestor) {
    var leido = null;
    try { leido = await Carpetas.leerJson(gestor, FICHERO); } catch (e) { leido = null; }
    return normalizar(leido);
  }

  /* El bueno al que lleva un nombre, siguiendo la cadena de uniones (sin bucles). Un nombre sin unir es el suyo. */
  function principalEn(uniones, nombre) {
    var n = limpio(nombre), visto = {}, camino = [];
    while (uniones[n] && !visto[n]) { visto[n] = true; camino.push(n); n = uniones[n]; }
    /* Una vuelta (un fichero mal fundido a mano): el mismo bueno para todos los de la vuelta, el primero por orden de letras. */
    if (uniones[n]) n = camino.slice(camino.indexOf(n)).sort()[0];
    return n;
  }
  function principalDe(nombre) { return principalEn(memoria.uniones, nombre); }

  /* ¿Son la misma persona? Mismo bueno. Dos nombres en blanco no son nadie. */
  function esLaMisma(a, b) {
    var x = principalDe(a), y = principalDe(b);
    return !!x && x === y;
  }

  /* Los nombres unidos a un bueno (los que llevan a él), en el orden de la lista. */
  function repetidosDe(bueno) {
    var p = principalDe(bueno);
    return memoria.nombres.filter(function (n) { return n !== p && principalDe(n) === p; });
  }

  /* La lista tal como sale al entrar y en Ajustes: sin los repetidos. */
  function nombresParaEntrar() {
    return memoria.nombres.filter(function (n) { return principalDe(n) === n; });
  }

  function recordar(datos) { memoria = { nombres: datos.nombres.slice(), uniones: Object.assign({}, datos.uniones) }; }

  /* Todos los nombres de la lista, repetidos incluidos, o vacía si el fichero no existe todavía o no se puede leer
     (primera vez, o sin permiso). Deja las uniones en memoria. */
  async function cargar(gestor) {
    var datos = await leerFichero(gestor);
    recordar(datos);
    return datos.nombres.slice();
  }

  /* Guarda por la cola de guardados: lee el fichero de ahora, aplica `cambiar` y lo escribe si devuelve algo. */
  async function guardarCon(gestor, cambiar) {
    var hacer = async function () {
      var datos = await leerFichero(gestor);
      var salida = cambiar(datos);
      if (!salida) { recordar(datos); return false; }
      await Copias.guardar(gestor, FICHERO, salida);
      recordar(salida);
      return true;
    };
    return window.ColaGuardado ? ColaGuardado.poner(FICHERO, hacer) : hacer();
  }

  /* Añade un nombre si no estaba ya, con comparación exacta a propósito. Nunca impide entrar: un fallo aquí se traga,
     la sesión sigue igual que si esto no existiera. */
  async function anadirSiHaceFalta(gestor, nombre) {
    var l = limpio(nombre);
    if (!l || !gestor) return;
    try {
      await guardarCon(gestor, function (datos) {
        if (datos.nombres.indexOf(l) !== -1) return null;
        datos.nombres.push(l);
        return datos;
      });
    } catch (e) { /* no pasa nada: el nombre ya ha entrado en la sesión */ }
  }

  /* ---------- unir y separar (fila 814) ---------- */

  /* Une `repetido` al `bueno`. Si el bueno ya estaba unido a otro, se une al bueno de ese (un bueno nunca es repetido de
     otro); los que ya llevaban al repetido pasan a llevar al bueno. Devuelve el bueno de verdad, o '' si no se ha hecho
     (el mismo nombre, o un nombre que no está en la lista). */
  async function unir(gestor, repetido, bueno) {
    var rep = limpio(repetido), resultado = '';
    await guardarCon(gestor, function (datos) {
      var b = principalEn(datos.uniones, bueno);
      if (!rep || rep === b || datos.nombres.indexOf(rep) === -1 || datos.nombres.indexOf(b) === -1) return null;
      Object.keys(datos.uniones).forEach(function (k) { if (datos.uniones[k] === rep) datos.uniones[k] = b; });
      datos.uniones[rep] = b;
      resultado = b;
      return datos;
    });
    if (resultado) await pasarPerfil(rep, resultado);
    return resultado;
  }

  /* Deshace la unión de un repetido: vuelve a salir al entrar y en Ajustes. Lo que ya se pasó de su perfil y su correo
     al bueno se queda donde está. */
  async function separar(gestor, repetido) {
    var rep = limpio(repetido);
    return guardarCon(gestor, function (datos) {
      if (!datos.uniones[rep]) return null;
      delete datos.uniones[rep];
      return datos;
    });
  }

  /* El perfil y el correo del repetido pasan al bueno si el bueno no tiene (cada uno por su lado); si los dos tienen, se
     queda el del bueno. La entrada del repetido se borra. */
  async function pasarPerfil(rep, bueno) {
    if (!window.Perfil) return;
    try {
      await Perfil.cargar();
      var pasar = {};
      if (Perfil.perfilDe(bueno) === Perfil.ADMIN && Perfil.perfilDe(rep) !== Perfil.ADMIN) pasar.perfil = Perfil.perfilDe(rep);
      if (!Perfil.correoDe(bueno) && Perfil.correoDe(rep)) pasar.correo = Perfil.correoDe(rep);
      if (Object.keys(pasar).length) await Perfil.guardar(bueno, pasar);
      if (Perfil.perfilDe(rep) !== Perfil.ADMIN || Perfil.correoDe(rep)) await Perfil.guardar(rep, { perfil: Perfil.ADMIN, correo: '' });
    } catch (e) { /* la unión ya está hecha; el perfil se puede pasar a mano en Ajustes */ }
  }

  /* ---------- un conflicto de Dropbox en usuarios.json: los nombres se juntan, las uniones se funden por clave ---------- */

  async function fusionarConflicto(g, nombreConflicto) {
    var real, conflicto;
    try {
      real = await Carpetas.leerJson(g, FICHERO);
      conflicto = JSON.parse(await Carpetas.leerTexto(g, nombreConflicto));
    } catch (e) { return false; }
    if (!conflicto || !Array.isArray(conflicto.nombres)) return false;
    var a = normalizar(real), b = normalizar(conflicto);
    var fusion = { nombres: a.nombres.slice(), uniones: Object.assign({}, b.uniones, a.uniones) };   /* si las dos unen el mismo nombre, gana el fichero real */
    b.nombres.forEach(function (n) { if (fusion.nombres.indexOf(n) === -1) fusion.nombres.push(n); });
    var I = window.Conflictos && Conflictos._interno;
    if (I && I.conservarEsquemaMayor) I.conservarEsquemaMayor(fusion, real, conflicto);
    await Copias.guardar(g, FICHERO, fusion);
    if (I && I.archivarConflicto) await I.archivarConflicto(g, nombreConflicto);
    recordar(fusion);
    return true;
  }

  return {
    FICHERO: FICHERO, cargar: cargar, anadirSiHaceFalta: anadirSiHaceFalta,
    principalDe: principalDe, esLaMisma: esLaMisma, repetidosDe: repetidosDe, nombresParaEntrar: nombresParaEntrar,
    unir: unir, separar: separar, fusionarConflicto: fusionarConflicto,
    _normalizar: normalizar, _reiniciar: function () { memoria = { nombres: [], uniones: {} }; }
  };
})();
window.Usuarios = Usuarios;
