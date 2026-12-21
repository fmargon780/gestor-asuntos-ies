/* ============================================================
   campos-cambiar-aplicar.js — guardar un «Cambiar» y un «Unir con otro campo…» (fila 859,
   docs/859-CAMBIAR-Y-UNIR-CAMPOS.md). Las cuentas están en `CamposCambiarPlan` y `CamposUnirPlan` (puras) y los textos en
   `CamposCambiarTextos`; aquí solo se escribe, siempre por colas:

     campos.json    `App.enFila('campos.json', …)` con `Campos.guardarPropios` / `guardarCalculados` (las claves que no se conocen se conservan)
     los asuntos    `App.guardarRegistroFresco` (la cola de asuntos.json): solo los abiertos; uno cerrado en el otro ordenador no se toca

   - `cambiar(campo, cambios)`  { pendientes }: `cambios` = { nombre, que, grupo, materia, clase, valores, opciones (de `CamposCambiarPlan.opciones`) };
                                en un calculado solo valen nombre, que, grupo y materia
   - `cambiarNombreDeUnCalculado(antes, despues)`  los textos, cuando el editor de calculados ya ha guardado el campo con otro nombre
   - `unir(queda, va)`          { pendientes, pasan, losDos }
   ============================================================ */
var CamposCambiarAplicar = (function () {

  function norm(t) { return U.normalizar(String(t === undefined || t === null ? '' : t).trim()); }
  function claveDe(origen, id) { return Campos.claveDeCampo({ origen: origen, id: id }); }

  /* Los asuntos abiertos que `quiere(ficha)` dice, por la cola de asuntos.json. `fn(ficha, nombre)` los cambia y dice si cambió algo. */
  async function enAsuntosAbiertos(quiere, fn) {
    var hay = Object.keys((App.E.registro && App.E.registro.asuntos) || {}).some(function (n) { return quiere(App.E.registro.asuntos[n]); });
    if (!hay) return 0;
    var tocados = 0;
    await App.guardarRegistroFresco(async function (registro) {
      var nombres = Object.keys(registro.asuntos || {});
      for (var i = 0; i < nombres.length; i++) {
        var ficha = registro.asuntos[nombres[i]];
        if (!quiere(ficha)) continue;
        try { await App.comprobarNoCerrado(nombres[i]); } catch (e) { continue; }   /* cerrado en el otro ordenador: no se toca */
        if (fn(ficha, nombres[i])) tocados++;
      }
    });
    return tocados;
  }

  function tieneValor(clave) {
    return function (ficha) { var c = ficha && ficha.campos; var g = c && !Array.isArray(c) ? c[clave] : null; return !!(g && String(g.valor === undefined || g.valor === null ? '' : g.valor).trim()); };
  }

  function guardarCampo(campo, cambios) {
    function poner(c) {
      c.nombre = cambios.nombre;
      ['que', 'grupo', 'materia'].forEach(function (k) {
        var v = String(cambios[k] === undefined ? '' : cambios[k]).trim();
        if (v) c[k] = v; else delete c[k];
      });
      if (c.grupo !== 'Del trámite') delete c.materia;
    }
    return App.enFila('campos.json', function () {
      if (campo.propioId) {
        return Campos.guardarPropios(App.E.gestor, function (lista) {
          lista.forEach(function (c) {
            if (c.id !== campo.propioId) return;
            poner(c);
            c.clase = cambios.clase || c.clase;
            c.valores = c.clase === 'lista' ? (cambios.valores || []).slice() : [];
          });
          return lista;
        });
      }
      return Campos.guardarCalculados(App.E.gestor, function (lista) {
        lista.forEach(function (c) { if (c.id === campo.calculadoId) poner(c); });
        return lista;
      });
    });
  }

  async function cambiar(campo, cambios) {
    var op = cambios.opciones || { cambiadas: [] };
    var plan = CamposCambiarPlan.planDeCambio(campo, { nombre: cambios.nombre, cambiadas: op.cambiadas });
    App.E.campos = await guardarCampo(campo, cambios);
    if (campo.propioId && op.cambiadas.length) {
      var clave = claveDe('propio', campo.propioId);
      await enAsuntosAbiertos(tieneValor(clave), function (ficha) {
        var g = ficha.campos[clave], nuevo = CamposCambioMarcas.opcionNueva(plan, g.valor);
        if (nuevo === g.valor) return false;
        ficha.campos = Object.assign({}, ficha.campos);
        ficha.campos[clave] = Object.assign({}, g, { valor: nuevo });
        return true;
      });
    }
    if (!CamposCambioMarcas.cambiaElNombre(plan) && !plan.opciones.length) return { pendientes: [] };
    return CamposCambiarTextos.aplicar(plan);
  }

  async function cambiarNombreDeUnCalculado(antes, despues) {
    var plan = { de: antes, a: despues, opciones: [] };
    if (!CamposCambioMarcas.cambiaElNombre(plan)) return { pendientes: [] };
    return CamposCambiarTextos.aplicar(plan);
  }

  async function unir(queda, va) {
    var resumen = CamposUnirPlan.resumen((App.E.registro && App.E.registro.asuntos) || {}, queda, va);
    var kv = CamposUnirPlan.clave(va), kq = CamposUnirPlan.clave(queda);
    var quien = (window.Gestor && Gestor.usuario && Gestor.usuario()) || '', cuando = U.ahora();
    /* 1. Los valores y los datos «solo aquí» de los asuntos abiertos: primero se copian, después se quita el que desaparece. */
    await enAsuntosAbiertos(function (ficha) {
      var c = ficha && ficha.campos && !Array.isArray(ficha.campos) ? ficha.campos : {};
      return (kv in c) || ((ficha && ficha.camposPropiosDelAsunto) || []).some(function (e) { return Campos.claveDeCampo(e) === kv; });
    }, function (ficha) { return CamposUnirPlan.unirEnFicha(ficha, queda, va, { quien: quien, cuando: cuando }).cambiado; });
    /* 2. campos.json: sin el que desaparece, y los tipos que lo pedían piden el que se queda. */
    var faltan = CamposUnirPlan.opcionesQueFaltan(queda, va);
    App.E.campos = await App.enFila('campos.json', async function () {
      var actual = await Campos.leer(App.E.gestor);
      var nuevo = Campos.normalizar(CamposUnirPlan.unirEnConfig(actual, queda, va, faltan));
      await Copias.guardar(App.E.gestor, Campos.FICHERO, nuevo);
      return nuevo;
    });
    if (window.ListadoPagoProtege) { try { await ListadoPagoProtege.alUnirCampos(queda, va); } catch (e) { U.accesorio('Los campos están unidos, pero no he podido poner al día el listado para el pago', e); } }   /* fila 1033 */
    /* 3. Las plantillas, los textos y los «Solo si» pasan a nombrar el que se queda. */
    var r = await CamposCambiarTextos.aplicar(CamposUnirPlan.planDeMarcas(queda, va));
    return { pendientes: r.pendientes, pasan: resumen.pasan, losDos: resumen.losDos, kq: kq };
  }

  return { cambiar: cambiar, cambiarNombreDeUnCalculado: cambiarNombreDeUnCalculado, unir: unir, _enAsuntosAbiertos: enAsuntosAbiertos };
})();
window.CamposCambiarAplicar = CamposCambiarAplicar;
