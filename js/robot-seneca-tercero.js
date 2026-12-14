/* ============================================================
   robot-seneca-tercero.js — fila 955 (docs/955-REMITENTE-MODO-Y-EXTRACTO.md): quién envía o recibe el documento, el modo y el extracto
   del asiento de Séneca. Reglas puras (sin pantalla), con las listas de Séneca vistas el 14-dic-2026 (docs/917-SENECA-VISTO.md).
   Lo que no está en las reglas se deja vacío: nunca se inventa.
   ============================================================ */
var RobotSenecaTercero = (function () {

  var LARGO_EXTRACTO = 370, LARGO_DESCRIPCION = 80;
  /* Los organismos que Séneca tiene en su lista de procedencia o destino, buscados por una palabra de su nombre. */
  var ORGANISMOS = [
    ['delegacion', 'Delegación Territorial Educación'], ['ayuntamiento', 'Ayuntamiento'], ['fiscalia', 'Fiscalía de Menores'],
    ['servicio andaluz de salud', 'Servicio Andaluz de Salud'], ['universidad de malaga', 'Universidad de Málaga'],
    ['consejeria de inclusion', 'Consejería de inclusión Social, Juventud, Familias e Igualdad'], ['consejeria de educacion', 'Consejería de Educación y Deporte']
  ];

  function norm(t) { return U.normalizar(String(t || '')); }
  function esDocumentoDePersona(n) { return /^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z])$/.test(String(n || '').toUpperCase().replace(/[^0-9A-Z]/g, '')); }

  /* Función pura. Lo que se sabe de la otra parte del asiento. `v`: { dni, referencia, nombre, docente (true/false/null si no se sabe), clase ('centro' | 'organismo'), codigoCentro }.
     Devuelve { lista, tipo, documento, centro, descripcion, nombre }: `centro` es el código de centro (tipo «Centro»); `descripcion`, el nombre que va en «Descripción» (tipo «Otros»);
     `nombre`, el de la persona para «Descripción» si la lupa no la encuentra. */
  function contraparteDe(categoria, v) {
    v = v || {};
    var vacia = { lista: '', tipo: '', documento: '', centro: '', descripcion: '', nombre: '' };
    var r = Object.assign({}, vacia), nombre = String(v.nombre || '');
    if (categoria === 'ALUMNADO') { r.lista = 'Alumnado'; r.tipo = 'Alumnado'; r.documento = v.dni || ''; r.nombre = nombre; return r; }
    if (categoria === 'TUTORES LEGALES') { r.lista = 'Tutores Legales'; r.tipo = 'Familia de alumnado'; r.documento = v.dni || ''; r.nombre = nombre; return r; }
    if (categoria === 'PERSONAL') {
      r.tipo = 'Persona física'; r.documento = v.dni || ''; r.nombre = nombre;
      r.lista = v.docente === true ? 'Profesorado' : (v.docente === false ? 'Personal de Administración y Servicios' : '');
      return r;
    }
    if (categoria === 'EMPRESAS') {
      var n = v.referencia || '';
      r.lista = 'Proveedores'; r.tipo = esDocumentoDePersona(n) ? 'Persona física' : 'Persona jurídica'; r.documento = n; r.nombre = nombre;
      return r;
    }
    if (categoria === 'ADMINISTRACIONES') {
      if (v.clase === 'centro') { r.lista = 'Centro Docente'; r.tipo = 'Centro'; r.centro = v.codigoCentro || ''; r.nombre = nombre; return r; }
      var k = norm(nombre);
      ORGANISMOS.forEach(function (o) { if (!r.lista && k.indexOf(o[0]) !== -1) r.lista = o[1]; });
      if (r.lista === 'Delegación Territorial Educación') { r.tipo = 'Unidad administrativa'; return r; }   /* el servicio concreto lo elige la persona */
      r.tipo = 'Otros'; r.descripcion = nombre.slice(0, LARGO_DESCRIPCION);
      return r;
    }
    return vacia;
  }

  /* Función pura. El modo de recepción de un asiento de entrada: «Correo electrónico» si el documento entró desde un correo; si no, «Entrega en mano». */
  function modoDeRecepcion(deCorreo) { return deCorreo ? 'Correo electrónico' : 'Entrega en mano'; }

  /* Función pura. El extracto a 370 caracteres: { texto, recortado }. */
  function extractoDe(t) {
    t = String(t || '');
    return t.length > LARGO_EXTRACTO ? { texto: t.slice(0, LARGO_EXTRACTO).replace(/[\s·,;:\-–]+$/, ''), recortado: true } : { texto: t, recortado: false };   /* sin un separador colgando al final */
  }

  /* Los datos del tercero del asunto que hacen falta para las reglas, de los ficheros de Datos. `a`: el asunto; `valores`: Plantillas.valoresDeAsunto. */
  async function datosDeAsunto(a, categoria, valores) {
    var v = { dni: valores.dni || '', referencia: valores.referencia || '', nombre: valores.nombre || '', docente: null, clase: '', codigoCentro: '' };
    if (window.AsuntoDeGrupo && AsuntoDeGrupo.esGrupo(a)) return v;
    var persona = null;
    try { persona = window.Plantillas && Plantillas.personaDelAsunto ? await Plantillas.personaDelAsunto(categoria, Plantillas.terceroDelAsunto ? Plantillas.terceroDelAsunto(a) : valores.nombre) : null; } catch (e) { persona = null; }
    if (!persona) return v;
    if (categoria === 'PERSONAL') v.docente = persona.tipoPersonal === 'docente' ? true : (persona.tipoPersonal === 'no-docente' ? false : null);
    if (categoria === 'EMPRESAS') v.referencia = persona.nif || '';
    if (categoria === 'ADMINISTRACIONES') {
      v.clase = persona.clase === 'centro' ? 'centro' : 'organismo';
      v.codigoCentro = persona.codigoCentro || '';
      v.nombre = persona.corto || persona.oficial || persona.nombre || v.nombre;
    }
    return v;
  }

  return { LARGO_EXTRACTO: LARGO_EXTRACTO, LARGO_DESCRIPCION: LARGO_DESCRIPCION, contraparteDe: contraparteDe, modoDeRecepcion: modoDeRecepcion, extractoDe: extractoDe, datosDeAsunto: datosDeAsunto };
})();
window.RobotSenecaTercero = RobotSenecaTercero;
