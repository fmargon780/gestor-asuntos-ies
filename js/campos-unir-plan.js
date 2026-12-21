/* ============================================================
   campos-unir-plan.js — las cuentas de «Unir con otro campo…» (fila 859,
   docs/859-CAMBIAR-Y-UNIR-CAMPOS.md). PURO: sin disco ni pantalla.

   Dos campos repetidos pasan a ser uno. El que se queda (`queda`) conserva su
   nombre; el que desaparece (`desaparece`) deja sus valores y sus sitios.

     campo = { origen: 'propio' | 'calculado' | 'app', id, nombre, clase, opciones, marca }

   `queda` puede ser un campo de la app (fila 860: horario de atención, firmante…): no guarda valores
   en los asuntos (`origen: 'app'`), así que el valor del que desaparece no pasa a ningún sitio y solo se
   apunta en el registro del asunto. En la pantalla, solo se unen campos del centro.

   - `clave(c)`                        la clave de sus valores en `ficha.campos` (`propio:<id>`), o '' si es de la app
   - `resumen(asuntos, queda, va)`     { conValor, pasan, losDos }: asuntos con valor del que desaparece, a cuántos pasa y en cuántos están rellenos los dos
   - `planDeMarcas(queda, va)`         el plan de `CamposCambioMarcas` para las plantillas y los «Solo si»
   - `opcionesQueFaltan(queda, va)`    las opciones del que desaparece que el que se queda no tiene (si los dos son listas)
   - `unirEnFicha(ficha, queda, va, o)` pasa los valores de una ficha; { cambiado, movido, apartado }
   - `unirEnConfig(config, queda, va, opciones)`  `campos.json` sin el que desaparece y con sus sitios en el que se queda
   - `quienLoUsa(config, va)`          los campos calculados que parten del que desaparece (no se puede unir mientras tanto)
   - `textoDelRegistro(nombre, valor)` «Al unir los campos, «X» tenía: V»
   ============================================================ */
var CamposUnirPlan = (function () {

  function norm(t) { return U.normalizar(String(t === undefined || t === null ? '' : t).trim()); }
  function vacio(g) { return !g || g.valor === undefined || g.valor === null || !String(g.valor).trim(); }

  function clave(c) { return c && c.origen !== 'app' && c.id ? c.origen + ':' + c.id : ''; }

  function fichaCampos(ficha) { return ficha && ficha.campos && !Array.isArray(ficha.campos) ? ficha.campos : {}; }

  function resumen(asuntos, queda, va) {
    var kq = clave(queda), kv = clave(va), r = { conValor: 0, pasan: 0, losDos: 0 };
    Object.keys(asuntos || {}).forEach(function (n) {
      var c = fichaCampos(asuntos[n]);
      if (vacio(c[kv])) return;
      r.conValor++;
      if (!kq) return;
      if (vacio(c[kq])) r.pasan++; else r.losDos++;
    });
    return r;
  }

  function planDeMarcas(queda, va) {
    var plan = { de: va.nombre, a: queda.nombre, hermanos: va.clase === 'personaAsunto', opciones: [] };
    if (queda.origen === 'app' && queda.marca && !/^\{campo:/i.test(queda.marca)) plan.marca = queda.marca;
    return plan;
  }

  function opcionesQueFaltan(queda, va) {
    if (queda.clase !== 'lista' || va.clase !== 'lista') return [];
    var tiene = {};
    (queda.opciones || []).forEach(function (o) { tiene[norm(o)] = true; });
    return (va.opciones || []).filter(function (o) { return !tiene[norm(o)]; });
  }

  function textoDelRegistro(nombre, valor, clase) {
    if (clase === 'iban') return 'Al unir los campos, «' + nombre + '» tenía una cuenta bancaria (no se copia al Registro)';   /* fila 1032 */
    return 'Al unir los campos, «' + nombre + '» tenía: ' + valor;
  }

  /* Pasa el valor del que desaparece a la ficha. `o`: { quien, cuando }. Cambia la ficha en su sitio. */
  function unirEnFicha(ficha, queda, va, o) {
    o = o || {};
    var salida = { cambiado: false, movido: false, apartado: null };
    if (!ficha) return salida;
    var kq = clave(queda), kv = clave(va);
    var campos = fichaCampos(ficha);
    var g = campos[kv];
    if (kv in campos) {
      campos = Object.assign({}, campos);
      delete campos[kv];
      ficha.campos = campos;
      salida.cambiado = true;
    }
    if (!vacio(g)) {
      if (kq && vacio(campos[kq])) {
        ficha.campos = Object.assign({}, campos);
        ficha.campos[kq] = Object.assign({}, g, { enNombre: false });
        salida.movido = true;
      } else {
        salida.apartado = String(g.valor);
        ficha.notas = (Array.isArray(ficha.notas) ? ficha.notas : []).concat([
          { texto: textoDelRegistro(va.nombre, salida.apartado, va.clase), quien: o.quien || '', cuando: o.cuando || '', auto: true }]);
      }
    }
    /* Los datos «solo aquí» del asunto: el que desaparece pasa a ser el que se queda (si ese ya estaba, se quita). */
    if (Array.isArray(ficha.camposPropiosDelAsunto)) {
      var lista = ficha.camposPropiosDelAsunto, yaEsta = kq && lista.some(function (c) { return Campos.claveDeCampo(c) === kq; });
      var nueva = [];
      lista.forEach(function (c) {
        if (Campos.claveDeCampo(c) !== kv) { nueva.push(c); return; }
        salida.cambiado = true;
        if (!kq || yaEsta) return;
        yaEsta = true;
        nueva.push(Object.assign({}, c, { origen: queda.origen, id: queda.id }));
      });
      if (nueva.length) ficha.camposPropiosDelAsunto = nueva; else delete ficha.camposPropiosDelAsunto;
    }
    if (salida.movido || salida.apartado !== null) salida.cambiado = true;
    return salida;
  }

  /* `campos.json` sin el que desaparece. Los tipos que lo pedían piden el que se queda (una sola vez). Si los dos son listas, las opciones que faltan. */
  function unirEnConfig(config, queda, va, opciones) {
    var c = JSON.parse(JSON.stringify(config || {}));
    var kq = clave(queda), kv = clave(va);
    c.propios = (c.propios || []).filter(function (p) { return !(va.origen === 'propio' && p.id === va.id); });
    c.calculados = (c.calculados || []).filter(function (p) { return !(va.origen === 'calculado' && p.id === va.id); });
    if (queda.origen === 'propio' && (opciones || []).length) {
      c.propios.forEach(function (p) { if (p.id === queda.id) p.valores = (p.valores || []).concat(opciones); });
    }
    Object.keys(c.porTipo || {}).forEach(function (tipo) {
      var nueva = [], visto = false;
      (c.porTipo[tipo] || []).forEach(function (e) {
        var k = Campos.claveDeCampo(e);
        if (k === kq) visto = true;
      });
      (c.porTipo[tipo] || []).forEach(function (e) {
        if (Campos.claveDeCampo(e) !== kv) { nueva.push(e); return; }
        if (!kq || visto) return;
        visto = true;
        nueva.push(Object.assign({}, e, { origen: queda.origen, id: queda.id }));
      });
      c.porTipo[tipo] = nueva;
    });
    return c;
  }

  /* Los campos calculados que parten del que desaparece: sus nombres. */
  function quienLoUsa(config, va) {
    if (va.origen !== 'calculado') return [];
    return ((config && config.calculados) || []).filter(function (c) {
      var uso = JSON.stringify([c.origen, c.pasos || [], c.parametros || {}]);
      return c.id !== va.id && (uso.indexOf('"id":"' + va.id + '"') !== -1);
    }).map(function (c) { return c.nombre; });
  }

  return { clave: clave, resumen: resumen, planDeMarcas: planDeMarcas, opcionesQueFaltan: opcionesQueFaltan, unirEnFicha: unirEnFicha,
    unirEnConfig: unirEnConfig, quienLoUsa: quienLoUsa, textoDelRegistro: textoDelRegistro };
})();
window.CamposUnirPlan = CamposUnirPlan;
