/* ============================================================
   demo/datos.js — el juego de datos inventados de la copia de pruebas
   (fila 222, docs/COPIA-DE-PRUEBAS.md).

   Nada se fabrica a mano en el formato interno de la aplicación: los
   CSV de Séneca (RegAlum, RelPerCen) se escriben directos, como los
   escribiría de verdad la exportación del centro, pero los tipos, las
   guías, las plantillas y los propios asuntos se crean llamando a las
   MISMAS funciones que usan las pantallas (`App.crearTipo`,
   `GuiasDelCentro.guardarPasos`, `App.anotar`, `Hitos.marcar`,
   `Plantillas.guardar`...), para no arriesgarse a escribir un JSON que
   luego la aplicación no reconozca.

   Nombres, empresas y demás son inventados a propósito: ningún dato
   real de ninguna persona.

   `Demo.datos.construir()` se llama UNA vez, justo después de "entrar"
   con las carpetas de mentira ya activas (App.E.gestor / App.E.abiertos
   / App.E.archivo ya puestos por el paso normal de entrada). No hace
   falta volver a llamarla: "Volver a empezar" recarga la página entera
   (`Demo.reiniciar()`), y con el disco vacío todo se vuelve a construir
   desde cero.
   ============================================================ */
(function () {
  'use strict';

  window.Demo = window.Demo || {};
  window.Demo.datos = window.Demo.datos || {};
  /* Fila 560: las piezas que se cargan antes (datos-ficheros, datos-tipos, datos-resto, datos-asuntos) dejan aquí lo suyo. */
  var I = window.Demo.datos._interno = window.Demo.datos._interno || {};
  var hace = I.hace;
  var escribirDatos = I.escribirDatos;
  var crearTipos = I.crearTipos;
  var crearPlantillas = I.crearPlantillas;
  var crearTipoConGuia = I.crearTipoConGuia;
  var crearAsunto = I.crearAsunto;
  var crearFichaSinCarpeta = I.crearFichaSinCarpeta;
  var crearAsuntosAbiertos = I.crearAsuntosAbiertos;
  var crearArchivados = I.crearArchivados;
  var crearTablon = I.crearTablon;
  var crearPapelera = I.crearPapelera;
  var crearSueltos = I.crearSueltos;
  var crearBandeja = I.crearBandeja;

  /* ---------- todo junto ---------- */

  var construido = false;

  async function construir(disco) {
    if (construido) return;
    construido = true;
    window.Demo = window.Demo || {};
    window.Demo.montando = true;   /* fila 284: ninguna pasada de fondo recarga la app a mitad del montaje */
    try { await montar(disco); } finally { window.Demo.montando = false; }
  }

  async function montar(disco) {
    /* La entrada normal ya ha sembrado tipos.json con Nombres.POR_DEFECTO
       (fichero vacío la primera vez): se vacía antes de poner los tipos
       propios de la demo, para no mezclar treinta y tantos tipos reales
       con los cuatro inventados. */
    App.E.tipos = [];
    await Carpetas.guardarJson(App.E.gestor, App.FICHERO_TIPOS, []);
    await escribirDatos();
    if (window.Demo.grande) await Demo.grande.escribirPersonas();   /* fila 711: `grande=1` */
    /* Fila 375: el teléfono y el correo del centro, como si ya vinieran del Centro de datos (sin señalar su carpeta). */
    /* Fila 805: los dos horarios del centro, como si ya vinieran del Centro de datos. */
    try {
      await Plantillas.guardar(App.E.gestor, function (actual) {
        actual.horarioAtencion = 'de lunes a viernes, de 9:00 a 14:00';
        actual.horarioLectivo = '8:30 a 15:00';
        return actual;
      });
    } catch (e) { /* sin horarios, los documentos los preguntan */ }
    try {
      if (window.CentroDeDatos) await CentroDeDatos.apuntarConfiguracion({ actualizado: '', actualizadoPor: '', tomadoEl: new Date().toISOString(), vienen: ['horarioAtencion', 'horarioLectivo'], telefono: '958000000', direccionDelCentro: 'secretaria@centro-demo.es', web: '' });
    } catch (e) { /* sin esos dos datos, los huecos salen en blanco */ }
    /* Fila 249: quien ocupa Secretaría, para «Recibe» al liquidar. */
    try { if (window.Cargos) await Cargos.anadirOcupante('secretaria', 'Fernando Reyes Palma', '2020-09-01', 'H'); } catch (e) { /* sin cargo, «Recibe» sale vacío */ }
    try { if (window.Demo.cargos) await Demo.cargos.escribir(); } catch (e) { /* sin cargos de Dirección */ }   /* fila 330 */
    /* La entrada normal ya ha podido leer (y guardar en caché, vacíos)
       los CSV de personas al pintar Inicio, antes de que estos
       existieran: se tira esa caché para que la próxima lectura sí los
       encuentre. */
    if (window.Datos && Datos.olvidar) Datos.olvidar();
    var tipos = await crearTipos();
    await crearPlantillas();
    if (window.Demo.plantillasPdf) await Demo.plantillasPdf.construir();   /* fila 1042: con `&pdf=1`, dos formularios en PDF */
    if (window.Demo.plantillasPantalla) await Demo.plantillasPantalla.construir();   /* fila 320: plantillas de Word para la pantalla «Plantillas» */
    await crearAsuntosAbiertos(tipos);
    await crearArchivados(tipos);
    if (window.Demo.grupo) await Demo.grupo.construir({ tipo: tipos['CERTIFICADO DE NOTAS'], crearAsunto: crearAsunto, hace: hace });   /* fila 293 */
    if (window.Demo.relacion) await Demo.relacion.construir({ tipo: tipos['CERTIFICADO DE NOTAS'], crearAsunto: crearAsunto, hace: hace });   /* fila 806: ?relacion=1 */
    if (window.Demo.numero) await Demo.numero.construir({ tipo: tipos['CERTIFICADO DE NOTAS'], crearAsunto: crearAsunto, hace: hace });   /* fila 997: ?numero=1 */
    if (window.Demo.historiaDeDatos) await Demo.historiaDeDatos.construir({ tipo: tipos['CERTIFICADO DE NOTAS'], crearAsunto: crearAsunto, hace: hace });   /* fila 998: ?cambios=1 */
    if (window.Demo.union) await Demo.union.construir({ tipo: tipos['CERTIFICADO DE NOTAS'], crearAsunto: crearAsunto, hace: hace });   /* fila 1007: ?union=1 */
    if (window.Demo.pasarAdministraciones) await Demo.pasarAdministraciones.construir({ tipo: tipos['CERTIFICADO DE NOTAS'], crearAsunto: crearAsunto, hace: hace });   /* fila 1008: ?pasar=1 */
    if (window.Demo.actividades) await Demo.actividades.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 306 */
    if (window.Demo.biblioteca) await Demo.biblioteca.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 297 */
    if (window.Demo.tutor) await Demo.tutor.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 299 */
    if (window.Demo.orden) await Demo.orden.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 300 */
    if (window.Demo.soloSi) await Demo.soloSi.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 576 */
    if (window.Demo.baja) await Demo.baja.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 592 */
    if (window.Demo.aula) await Demo.aula.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 723 */
    if (window.Demo.absentismo) await Demo.absentismo.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 864: ?absentismo=1 */
    if (window.Demo.bajaPeticion) await Demo.bajaPeticion.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 807: ?bajapeticion=1 */
    if (window.Demo.cambioCentro) await Demo.cambioCentro.construir({ crearAsunto: crearAsunto, hace: hace });   /* fila 809: ?cambiocentro=1 */
    if (window.Demo.material) { try { await Demo.material.construir({ crearAsunto: crearAsunto, hace: hace }); } catch (e) { /* sin material de demostración */ } }   /* fila 750: «Material» */
    if (window.Demo.guiaSinHitos) await Demo.guiaSinHitos.construir({ crearTipoConGuia: crearTipoConGuia });   /* fila 737: «IPASEN ALUMNADO», sin hitos, para el editor de la guía a toda la pantalla */
    if (window.Demo.completarGuia) { try { await Demo.completarGuia.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace }); } catch (e) { console.warn('demo completar guía', e); } }   /* fila 1021: ?completar=1 */
    if (window.Demo.guiaPropuesta) await Demo.guiaPropuesta.construir({ crearTipoConGuia: crearTipoConGuia });   /* fila 858: dos tipos con una «Guía propuesta por Claude» */
    if (window.Demo.encargosClaude) await Demo.encargosClaude.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 901: tres tipos y cinco encargos de Claude */
    if (window.Demo.nosLlega) await Demo.nosLlega.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 802: «Nos llega y lo devolvemos resuelto» */
    if (window.Demo.anulacionTraslado) await Demo.anulacionTraslado.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace });   /* fila 808: ?anulaciontraslado=1 (después de la 802: completa su guía) */
    if (window.Demo.ventanillaComunicacion) { try { await Demo.ventanillaComunicacion.construir({ crearTipoConGuia: crearTipoConGuia, crearAsunto: crearAsunto, hace: hace }); } catch (e) { console.warn('demo ventanilla', e); } }   /* fila 826: la comunicación de la Ventanilla */
    if (window.Demo.facturaRepetida) { try { await Demo.facturaRepetida.construir({ crearAsunto: crearAsunto, hace: hace }); } catch (e) { /* sin esta demostración */ } }   /* fila 810: «Factura repetida» */
    if (window.Demo.cambiarCampos) { try { await Demo.cambiarCampos.construir(); } catch (e) { /* sin esta demostración */ } }   /* fila 859: dos campos repetidos, una lista y un texto con valor, y sus plantillas */
    if (window.Demo.cuentaBancaria) { try { await Demo.cuentaBancaria.construir(); } catch (e) { /* sin esta demostración */ } }   /* fila 1032: «AITE - Cuenta bancaria» (IBAN), con una cuenta bien, una mal copiada y una en blanco */
    if (window.Demo.listadoPago) { try { await Demo.listadoPago.construir({ crearAsunto: crearAsunto, hace: hace }); } catch (e) { console.warn('demo listado de pago', e); } }   /* fila 1033: ?pago=1 */
    if (window.Demo.ordenCampos) { try { await Demo.ordenCampos.construir(); } catch (e) { /* sin esta demostración */ } }   /* fila 860: campos sin grupo ni «Qué es» y una pareja repetida con uno de la app */
    if (window.Demo.grande) Demo.grande.resumen = await Demo.grande.construirAsuntos({ tipos: tipos, crearAsunto: crearAsunto, archivar: I.archivarDeMentira, hace: hace });   /* fila 711 */
    var sinCarpeta = await crearFichaSinCarpeta(tipos);   /* fila 288: «Problemas» tiene algo que enseñar */
    if (window.Demo.problemas) await Demo.problemas.construir(tipos, sinCarpeta);   /* fila 291: y más (js/demo/datos-problemas.js) */
    if (window.Demo.plazoConservacion) { try { await Demo.plazoConservacion.construir({ crearTipoConGuia: crearTipoConGuia, hace: hace }); } catch (e) { console.warn('demo plazo', e); } }   /* fila 845: cuatro asuntos cerrados con tipos con y sin tabla de valoración */
    await crearTablon();
    await crearPapelera();
    await crearSueltos();
    await crearBandeja(disco);
    if (window.Demo.propuestaDeAsunto) { try { await Demo.propuestaDeAsunto.construir({ tipos: tipos, crearAsunto: crearAsunto, hace: hace, disco: disco }); } catch (e) { /* sin esta demostración */ } }   /* fila 811: «Podría ir en» y el número en el cuerpo */
    /* Fila 284: la copia de pruebas lleva festivos puestos (sin ellos, la pasada avisa en ámbar de que faltan). */
    await Hitos.guardarFestivos(['2026-10-12', '2026-12-08', '2026-12-25', '2027-01-01', '2027-01-06']);
    /* Fila 284: la pasada de los plazos legales, ya con la guía de arriba montada (sale su línea verde). */
    if (window.PlazosDelCentro) {
      var plazos = await PlazosDelCentro.pasada({ forzar: true });
      if (plazos) PlazosDelCentro.avisar(plazos);
    }
    if (window.Demo.baja) await Demo.baja.alAcabar();   /* fila 592: BAJA pasa a BAJA MATRICULA (antes de recargar) */
    if (window.Demo.aula) await Demo.aula.alAcabar();   /* fila 723: la guía de la expulsión al aula de convivencia */
    if (window.Demo.relacion) await Demo.relacion.alAcabar();   /* fila 806: la plantilla «Relación del grupo para firmar» */
    if (window.Demo.absentismo) await Demo.absentismo.alAcabar();   /* fila 864: la guía del alumnado absentista y su asunto */
    if (window.Demo.bajaPeticion) await Demo.bajaPeticion.alAcabar();
    if (window.Demo.anulacionTraslado) await Demo.anulacionTraslado.alAcabar();   /* fila 808: la anulación a petición y de oficio, el traslado y sus asuntos */   /* fila 807: la baja a petición del alumno y sus asuntos */
    if (window.Demo.listadoPago) { try { await Demo.listadoPago.alAcabar(); } catch (e) { console.warn('demo listado de pago (al acabar)', e); } }   /* fila 1033: la llegada del listado para el pago */
    if (window.Demo.cambioCentro) await Demo.cambioCentro.alAcabar();   /* fila 809: el expediente de cambio de centro y sus asuntos */
    /* Fila 285: ya recargado, la pasada que coloca el PDF sellado (sale «1 listos para enviar»). */
    if (window.Gestor && Gestor.recargar) await Gestor.recargar();
    if (window.Demo.plazoConservacion) { try { await Demo.plazoConservacion.alAcabar(); } catch (e) { /* sin esta demostración */ } }   /* fila 845: ?plazo=1 */
    if (window.Demo.libros) await Demo.libros.construir();   /* fila 501: ?libros=1 */
    if (window.Demo.copiaAlumnado) await Demo.copiaAlumnado.construir();   /* fila 324: ?copiaalumnado= (al final: «Problemas» envejece el RegAlum) */
    if (window.Demo.tutor) await Demo.tutor.alAcabar();   /* fila 299: «Informar al tutor/a» (antes que la pasada de abajo, para no coincidir con ella) */
    if (window.Demo.hacer) await Demo.hacer.alAcabar();
  }

  window.Demo.datos.construir = construir;
})();
