/* ============================================================
   campos-del-codigo.js — el «Qué es», el grupo y la materia de los campos que
   vienen en el código (huecos de `Plantillas.HUECOS`, Centro de datos, tablas)
   (fila 838, docs/838-VENTANA-DE-ELEGIR-CAMPO.md; rellenada por la fila 860,
   docs/860-PONER-EN-ORDEN-LOS-CAMPOS.md, con la lista que aprobó Francisco: docs/860-DATOS.json).

   Los campos propios y calculados llevan su `que` y su `materia` en
   `campos.json`; estos no, porque no se guardan. Su sitio es esta tabla, por
   el `id` de `CamposLista.reunir` ('h:nombre', 'd:…', 'f:…'):

     TABLA['h:nombre'] = { que: 'Apellidos y nombre de la persona…', grupo: 'Persona', materia: '' }

   Un campo del código que no está aquí (uno nuevo) sale sin «Qué es» y con el
   grupo de siempre. `grupo` y `materia` son opcionales. Las claves de `{DATO …}` y
   `{TABLA …}` están con `d:` (lo que usa la lista cuando el hueco no tiene sitio propio) y con `h:`.
   ============================================================ */
var CamposDelCodigo = (function () {
  var TABLA = {
    'h:nombre': { que: 'Nombre y apellidos de la persona del asunto, apellidos primero.', grupo: 'Persona' },
    'h:nombreNatural': { que: 'Nombre de la persona del asunto, nombre primero.', grupo: 'Persona' },
    'h:grupo': { que: 'Grupo del instituto en que está matriculado el alumno o la alumna.', grupo: 'Persona' },
    'h:referencia': { que: 'Número que identifica a la persona: escolar, DNI o NIF.', grupo: 'Persona' },
    'h:dni': { que: 'DNI del alumnado o del personal.', grupo: 'Persona' },
    'h:telefono': { que: 'Teléfono de la persona del asunto.', grupo: 'Persona' },
    'h:correo': { que: 'Correo de la persona del asunto.', grupo: 'Persona' },
    'h:especialidad': { que: 'Especialidad del profesor o la profesora, del Centro de datos.', grupo: 'Persona' },
    'd:{DATO tabla: columna}': { que: 'Un dato suelto de una tabla de datos, el de su curso más reciente.', grupo: 'Persona' },
    'h:{DATO tabla: columna}': { que: 'Un dato suelto de una tabla de datos, el de su curso más reciente.', grupo: 'Persona' },
    'd:{TABLA tabla: columna | columna}': { que: 'Una tabla de datos entera, con las columnas que se elijan.', grupo: 'Persona' },
    'h:{TABLA tabla: columna | columna}': { que: 'Una tabla de datos entera, con las columnas que se elijan.', grupo: 'Persona' },
    'd:{TABLA CONSEJO ESCOLAR}': { que: 'Periodos como miembro del Consejo Escolar: sector, cargo, nombramiento y cese.', grupo: 'Persona' },
    'h:{TABLA CONSEJO ESCOLAR}': { que: 'Periodos como miembro del Consejo Escolar: sector, cargo, nombramiento y cese.', grupo: 'Persona' },
    'd:{TABLA TUTORIAS}': { que: 'Periodos de tutoría: cargo, curso, toma de posesión y cese.', grupo: 'Persona' },
    'h:{TABLA TUTORIAS}': { que: 'Periodos de tutoría: cargo, curso, toma de posesión y cese.', grupo: 'Persona' },
    'h:tutor1': { que: 'Nombre del primer tutor legal.', grupo: 'Tutores' },
    'h:tutor1telefono': { que: 'Teléfono del primer tutor legal.', grupo: 'Tutores' },
    'h:tutor1correo': { que: 'Correo del primer tutor legal.', grupo: 'Tutores' },
    'h:tutor2': { que: 'Nombre del segundo tutor legal.', grupo: 'Tutores' },
    'h:tutor2telefono': { que: 'Teléfono del segundo tutor legal.', grupo: 'Tutores' },
    'h:tutor2correo': { que: 'Correo del segundo tutor legal.', grupo: 'Tutores' },
    'h:curso': { que: 'Año académico del asunto.', grupo: 'Asunto' },
    'h:tipo': { que: 'Tipo del asunto.', grupo: 'Asunto' },
    'h:descripcion': { que: 'Descripción que se escribió al crear el asunto.', grupo: 'Asunto' },
    'h:estado': { que: 'En qué punto de la tramitación está el asunto.', grupo: 'Asunto' },
    'h:numero del asunto': { que: 'Número único del asunto, con el año (A26-0137).', grupo: 'Asunto' },
    'h:limite': { que: 'Fecha límite del asunto.', grupo: 'Asunto' },
    'h:quienlopide': { que: 'Quién ha pedido el asunto.', grupo: 'Asunto' },
    'h:quienlopiderelacion': { que: 'Qué es quien lo pide de la persona del asunto.', grupo: 'Asunto' },
    'h:quienlopidevia': { que: 'Por dónde lo pidió: en persona, teléfono, correo…', grupo: 'Asunto' },
    'h:quienlopidefecha': { que: 'Día en que lo pidió.', grupo: 'Asunto' },
    'h:quienlopidecontacto': { que: 'Contacto que se apuntó de quien lo pide.', grupo: 'Asunto' },
    'h:quienlopidetelefono': { que: 'Teléfono de quien lo pide.', grupo: 'Asunto' },
    'h:quienlopidecorreo': { que: 'Correo de quien lo pide.', grupo: 'Asunto' },
    'h:hiton': { que: 'Número del hito en que está el asunto.', grupo: 'Asunto' },
    'h:hitosm': { que: 'Cuántos hitos tiene el asunto en total.', grupo: 'Asunto' },
    'h:{LO QUE FALTA}': { que: 'Lo que hay que reunir, cuando se pide desde un hito.', grupo: 'Asunto' },
    'h:hito': { que: 'Hito desde el que se genera el documento o se avisa.', grupo: 'Asunto' },
    'h:plazo del hito': { que: 'Fecha límite de ese hito.', grupo: 'Asunto' },
    'h:formularios': { que: 'Formularios oficiales del tipo y de sus hitos, uno por línea.', grupo: 'Asunto' },
    'h:registro': { que: 'Número de registro de Séneca del asunto.', grupo: 'Documento' },
    'h:fecha de registro': { que: 'Fecha de registro de ese mismo documento.', grupo: 'Documento' },
    'h:tipo de documento': { que: 'Tipo del documento que se genera o se registra.', grupo: 'Documento' },
    'h:fecha del documento': { que: 'Fecha del documento.', grupo: 'Documento' },
    'h:numero del documento': { que: 'Número único del documento, con el año (D26-01234).', grupo: 'Documento' },
    'h:hoy': { que: 'Fecha de hoy, en números.', grupo: 'Fechas' },
    'h:hoyLargo': { que: 'Fecha de hoy, con el mes en letra.', grupo: 'Fechas' },
    'h:lugarYFecha': { que: 'Localidad y fecha de hoy, en letra, para cerrar un documento.', grupo: 'Fechas' },
    'h:centro': { que: 'Nombre del centro.', grupo: 'Centro' },
    'h:localidad': { que: 'Localidad del centro.', grupo: 'Centro' },
    'h:provincia': { que: 'Provincia del centro.', grupo: 'Centro' },
    'h:direccionCentro': { que: 'Dirección del centro.', grupo: 'Centro' },
    'h:codigoCentro': { que: 'Código del centro.', grupo: 'Centro' },
    'h:telefono del centro': { que: 'Teléfono del centro, del Centro de datos.', grupo: 'Centro' },
    'h:correo del centro': { que: 'Correo común del centro, del Centro de datos.', grupo: 'Centro' },
    'h:horario de atencion': { que: 'Horario de atención al público, del Centro de datos.', grupo: 'Centro' },
    'h:horario lectivo': { que: 'Horario lectivo, del Centro de datos.', grupo: 'Centro' },
    'h:consejeria': { que: 'Nombre de la Consejería, para el membrete.', grupo: 'Centro' },
    'h:departamento': { que: 'Departamento del organismo al que se escribe.', grupo: 'Centro' },
    'h:departamentocorreo': { que: 'Correo de ese departamento.', grupo: 'Centro' },
    'h:organismooficial': { que: 'Nombre oficial del organismo o del centro.', grupo: 'Centro' },
    'h:usuario': { que: 'Quien firma, según los Ajustes.', grupo: 'Firmantes' },
    'h:cargo': { que: 'Cargo de quien firma, según los Ajustes.', grupo: 'Firmantes' },
    'h:firma': { que: 'Firma completa, ya rellena.', grupo: 'Firmantes' },
    'h:firmante': { que: 'Quien firma el documento, según el cargo y la fecha.', grupo: 'Firmantes' },
    'h:cargo firmante': { que: 'Cargo de quien firma.', grupo: 'Firmantes' },
    'h:tratamiento firmante': { que: 'Tratamiento de quien firma («El Director»).', grupo: 'Firmantes' },
    'h:visto bueno': { que: 'Quien da el visto bueno.', grupo: 'Firmantes' },
    'h:cargo visto bueno': { que: 'Cargo de quien da el visto bueno.', grupo: 'Firmantes' },
    'h:tratamiento visto bueno': { que: 'Tratamiento de quien da el visto bueno.', grupo: 'Firmantes' },
    'h:especialidad firmante': { que: 'Especialidad de quien firma, del Centro de datos.', grupo: 'Firmantes' },
    'h:especialidad visto bueno': { que: 'Especialidad de quien da el visto bueno, del Centro de datos.', grupo: 'Firmantes' },
    'h:primer día': { que: 'Primer día del aula de convivencia, sacado del dato «Primer día» del asunto.', grupo: 'Del trámite', materia: 'Convivencia' },
    'h:duración': { que: 'Días lectivos del aula de convivencia, sacados del dato «Días lectivos».', grupo: 'Del trámite', materia: 'Convivencia' },
    'h:comenzarán': { que: '«Comenzará» o «comenzarán», según los días lectivos.', grupo: 'Del trámite', materia: 'Convivencia' },
    'h:actividad': { que: 'Nombre de la actividad extraescolar.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad fechas': { que: 'Fechas de la actividad extraescolar.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad lugar': { que: 'Lugar de la actividad extraescolar.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad departamento': { que: 'Departamento que organiza la actividad.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad salida': { que: 'Hora de salida de la actividad.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad regreso': { que: 'Hora de regreso de la actividad.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad alumnado': { que: 'Cuántos alumnos y alumnas van a la actividad.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividad profesorado': { que: 'Profesorado que va a la actividad.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:actividades periodo': { que: 'Periodo de «Actividades desde» y «Actividades hasta», escrito «entre el … y el …».', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'd:{TABLA ACTIVIDADES EXTRAESCOLARES}': { que: 'Actividades extraescolares realizadas: fecha, actividad, lugar y participación.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
    'h:{TABLA ACTIVIDADES EXTRAESCOLARES}': { que: 'Actividades extraescolares realizadas: fecha, actividad, lugar y participación.', grupo: 'Del trámite', materia: 'Actividades extraescolares' },
  };
  function de(id) { return TABLA[id] || null; }
  return { TABLA: TABLA, de: de };
})();
window.CamposDelCodigo = CamposDelCodigo;
