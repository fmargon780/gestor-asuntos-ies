# 860 — Lista para aprobar: poner en orden los campos

Fila 862 · preparada por Claude el 4-dic-2026. **Aprobada por Francisco el 4-dic-2026.** Los datos para programar están en `docs/860-DATOS.json`.

Qué hace: cada campo recibe su grupo, su materia (si es «Del trámite») y su «Qué es», y se unen los repetidos. Son 57 campos del centro (quedan 51) y 82 que trae la app.

## 1. Campos que se unen (6)

| Se queda | Desaparece | Por qué |
|---|---|---|
| Datos solicitante plaza - Tutor contacto | Datos solicitante plaza - Tutor contacto (el repetido, sin tipo) | Mismo nombre y mismo dato; el que se queda es el que usa ADMISION. |
| AITE - Kms reconocidos | Kilómetros reconocidos | Los dos son los kilómetros reconocidos; se queda el de clase número, que usa PAGO AYUDA TRANSPORTE. |
| AITE - Persona Perceptora | Perceptor | Los dos eligen a quien cobra de entre las personas del asunto. |
| «horario de atencion» (de la app) | Horario de atención al público | Ya viene del Centro de datos (fila 861). Las plantillas que lo usan pasan al del Centro de datos. |
| «firmante» (de la app) | Quien firma el documento (según el cargo, en su fecha) | Es copia de un campo que ya trae la app, con el mismo nombre. |
| «cargo firmante» (de la app) | El cargo de quien firma | Es copia de un campo que ya trae la app, con el mismo nombre. |

Las plantillas, los valores de los asuntos y los tipos que usaban el que desaparece pasan al que se queda (fila 859).

## 2. Campos del centro, por materia (51)

**Del trámite · Actividades extraescolares**

| Campo | Qué es |
|---|---|
| Actividades desde | Primer día del periodo de actividades que se certifica. |
| Actividades hasta | Último día del periodo de actividades que se certifica. |

**Del trámite · Admisión**

| Campo | Qué es |
|---|---|
| Datos solicitante plaza - Dirección | Dirección de quien solicita la plaza. |
| Datos solicitante plaza - Código Postal + Población | Código postal y población de quien solicita la plaza. |
| Datos solicitante plaza - Provincia | Provincia de quien solicita la plaza. |
| Datos solicitante plaza - Tutor contacto | Nombre del tutor al que se llama o escribe por la solicitud de plaza. |
| Datos solicitante plaza - Mail contacto | Correo del tutor de contacto de la solicitud de plaza. |
| Datos solicitante plaza - Curso solicitado | Curso para el que se pide la plaza. |
| Datos solicitante plaza - Tutor contacto (Sexo) | Sexo del tutor de contacto, para escribir en masculino o femenino. |
| Datos solicitante plaza - Sistema Educativo Centro Procedencia | Sistema educativo del centro del que viene quien pide la plaza. |
| ¿Hay que subsanar? | Si a la solicitud le falta algo y hay que pedir que lo arreglen. |

**Del trámite · Ayudas y becas**

| Campo | Qué es |
|---|---|
| Convocatoria | Nombre de la convocatoria de la beca, ayuda o subvención. |
| Curso Abono AITE | Curso al que corresponde el abono de la ayuda de transporte (AITE). |
| AITE - Fecha Transferencia | Fecha en que se hizo la transferencia de la ayuda de transporte (AITE). |
| AITE - Importe (€) | Importe que se paga de la ayuda de transporte (AITE). |
| AITE - Kms reconocidos | Kilómetros que se reconocen para la ayuda de transporte (AITE). |
| AITE - Persona Perceptora | Persona que cobra la ayuda de transporte, elegida entre las personas del asunto. |
| Nombre de la Persona Perceptora | Nombre de la persona que cobra la ayuda, escrito a mano. |
| DNI de la Persona perceptora | DNI de la persona que cobra la ayuda, escrito a mano. |

**Del trámite · Compras y facturas**

| Campo | Qué es |
|---|---|
| Objeto | Si lo que se contrata es una obra, un suministro o un servicio. |
| Importe sin IVA | Importe de la compra o del contrato, sin IVA. |
| Nº de Factura | Número que lleva la factura del proveedor. |
| Total Factura (€) | Total que dice la factura del proveedor, con IVA. |
| ¿Cómo hemos recibido la factura? | Cómo ha llegado la factura: en mano o por la carpeta digital de entrada. |
| Fecha Factura | Fecha que lleva la factura del proveedor. |
| Mes del servicio | Mes al que corresponde el servicio que se da por conforme. |

**Del trámite · Convivencia**

| Campo | Qué es |
|---|---|
| Protocolo | Protocolo de actuación que se pone en marcha: acoso escolar, maltrato infantil, violencia de género… |
| Clase de compromiso | Si el compromiso con la familia es educativo o de convivencia. |
| Primer día | Primer día que el alumno está en el aula de convivencia. |
| Días lectivos | Número de días lectivos que dura la estancia en el aula de convivencia. |

**Del trámite · Libros de texto**

| Campo | Qué es |
|---|---|
| Duplicado por extravío | Se marca cuando el alumno pide un duplicado por haber perdido el libro. |
| Fecha de la entrega original | Fecha en que se hizo la entrega de libros original. |
| Estado de los libros | Cómo están los libros que devuelve el alumno. |

**Del trámite · Matrícula**

| Campo | Qué es |
|---|---|
| Importe cobrado | Dinero que el centro ha cobrado del seguro escolar. |
| ¿El Expediente Académico del Alumno está en Séneca? | Si el expediente académico del alumno ya está en Séneca. |
| Motivo de la baja | Por qué se da de baja la matrícula. |
| País de destino | País al que se traslada el alumno. |
| Fecha de efectos de la baja | Día desde el que vale la baja de matrícula. |
| Protocolo de absentismo iniciado | Si el centro ya había iniciado el protocolo de absentismo. |
| Cómo se acredita el traslado | Con qué papel se prueba el traslado: declaración de la familia o diligencia de Dirección. |
| Aporta matrícula del país de destino | Si la familia entrega la matrícula del centro del país de destino. |

**Del trámite · Personal**

| Campo | Qué es |
|---|---|
| Colectivo | Colectivo de quien lo pide: docente, funcionario de administración o laboral. |
| Cursos que pide | Cursos de los que el profesorado pide la tutoría. |
| Fecha de la ausencia | Día en que falta la persona. |
| Tipo de ausencia | Clase de ausencia que se justifica. |

**Del trámite · sin materia**

| Campo | Qué es |
|---|---|
| ¿A quién va el informe? | A quién se dirige el informe de valoración del equipo educativo. |

**Persona**

| Campo | Qué es |
|---|---|
| el sexo de la persona del asunto (en su ficha, «Datos y contacto» → Sexo, o la c | Sexo de la persona del asunto, para escribir en masculino o femenino. |

**Asunto**

| Campo | Qué es |
|---|---|
| ¿Cómo se recibe la solicitud? | Por dónde y quién entrega la solicitud: en persona (alumno, otro alumno o tutor), por teléfono o por correo. |
| ¿Quién hace la solicitud? | Quién hace la solicitud: el alumnado, un tutor legal u otra persona. |
| Cómo llega la petición | Por qué medio llega la petición: en persona, teléfono, correo o iPasen/Séneca. |

**Documento**

| Campo | Qué es |
|---|---|
| Asunto Comunicado | Asunto o título de la comunicación que hemos recibido, tal como viene. |

**Calculados** (los que se fabrican a partir de otros)

| Campo | Grupo | Qué es |
|---|---|---|
| Curso | Persona | Curso de la persona (3.º ESO, 1.º Bachillerato…), sacado de su grupo. |
| Próximo Año Académico | Asunto | Año académico siguiente al del asunto. |

## 3. Campos que trae la app (82)

Estos no se pueden cambiar ni unir: solo reciben grupo, materia y «Qué es».

**Persona**

| Campo | Qué es |
|---|---|
| nombre | Nombre y apellidos de la persona del asunto, apellidos primero. |
| nombreNatural | Nombre de la persona del asunto, nombre primero. |
| grupo | Grupo del instituto en que está matriculado el alumno o la alumna. |
| referencia | Número que identifica a la persona: escolar, DNI o NIF. |
| dni | DNI del alumnado o del personal. |
| telefono | Teléfono de la persona del asunto. |
| correo | Correo de la persona del asunto. |
| especialidad | Especialidad del profesor o la profesora, del Centro de datos. |
| {DATO tabla: columna} | Un dato suelto de una tabla de datos, el de su curso más reciente. |
| {TABLA tabla: columna | columna} | Una tabla de datos entera, con las columnas que se elijan. |
| {TABLA CONSEJO ESCOLAR} | Periodos como miembro del Consejo Escolar: sector, cargo, nombramiento y cese. |
| {TABLA TUTORIAS} | Periodos de tutoría: cargo, curso, toma de posesión y cese. |

**Tutores**

| Campo | Qué es |
|---|---|
| tutor1 | Nombre del primer tutor legal. |
| tutor1telefono | Teléfono del primer tutor legal. |
| tutor1correo | Correo del primer tutor legal. |
| tutor2 | Nombre del segundo tutor legal. |
| tutor2telefono | Teléfono del segundo tutor legal. |
| tutor2correo | Correo del segundo tutor legal. |

**Asunto**

| Campo | Qué es |
|---|---|
| curso | Año académico del asunto. |
| tipo | Tipo del asunto. |
| descripcion | Descripción que se escribió al crear el asunto. |
| estado | En qué punto de la tramitación está el asunto. |
| numero del asunto | Número único del asunto, con el año (A26-0137). |
| limite | Fecha límite del asunto. |
| quienlopide | Quién ha pedido el asunto. |
| quienlopiderelacion | Qué es quien lo pide de la persona del asunto. |
| quienlopidevia | Por dónde lo pidió: en persona, teléfono, correo… |
| quienlopidefecha | Día en que lo pidió. |
| quienlopidecontacto | Contacto que se apuntó de quien lo pide. |
| quienlopidetelefono | Teléfono de quien lo pide. |
| quienlopidecorreo | Correo de quien lo pide. |
| hiton | Número del hito en que está el asunto. |
| hitosm | Cuántos hitos tiene el asunto en total. |
| {LO QUE FALTA} | Lo que hay que reunir, cuando se pide desde un hito. |
| hito | Hito desde el que se genera el documento o se avisa. |
| plazo del hito | Fecha límite de ese hito. |
| formularios | Formularios oficiales del tipo y de sus hitos, uno por línea. |

**Documento**

| Campo | Qué es |
|---|---|
| registro | Número de registro de Séneca del asunto. |
| fecha de registro | Fecha de registro de ese mismo documento. |
| tipo de documento | Tipo del documento que se genera o se registra. |
| fecha del documento | Fecha del documento. |
| numero del documento | Número único del documento, con el año (D26-01234). |

**Fechas**

| Campo | Qué es |
|---|---|
| hoy | Fecha de hoy, en números. |
| hoyLargo | Fecha de hoy, con el mes en letra. |
| lugarYFecha | Localidad y fecha de hoy, en letra, para cerrar un documento. |

**Centro**

| Campo | Qué es |
|---|---|
| centro | Nombre del centro. |
| localidad | Localidad del centro. |
| provincia | Provincia del centro. |
| direccionCentro | Dirección del centro. |
| codigoCentro | Código del centro. |
| telefono del centro | Teléfono del centro, del Centro de datos. |
| correo del centro | Correo común del centro, del Centro de datos. |
| horario de atencion | Horario de atención al público, del Centro de datos. |
| horario lectivo | Horario lectivo, del Centro de datos. |
| consejeria | Nombre de la Consejería, para el membrete. |
| departamento | Departamento del organismo al que se escribe. |
| departamentocorreo | Correo de ese departamento. |
| organismooficial | Nombre oficial del organismo o del centro. |

**Firmantes**

| Campo | Qué es |
|---|---|
| usuario | Quien firma, según los Ajustes. |
| cargo | Cargo de quien firma, según los Ajustes. |
| firma | Firma completa, ya rellena. |
| firmante | Quien firma el documento, según el cargo y la fecha. |
| cargo firmante | Cargo de quien firma. |
| tratamiento firmante | Tratamiento de quien firma («El Director»). |
| visto bueno | Quien da el visto bueno. |
| cargo visto bueno | Cargo de quien da el visto bueno. |
| tratamiento visto bueno | Tratamiento de quien da el visto bueno. |
| especialidad firmante | Especialidad de quien firma, del Centro de datos. |
| especialidad visto bueno | Especialidad de quien da el visto bueno, del Centro de datos. |

**Del trámite · Convivencia**

| Campo | Qué es |
|---|---|
| primer día | Primer día del aula de convivencia, sacado del dato «Primer día» del asunto. |
| duración | Días lectivos del aula de convivencia, sacados del dato «Días lectivos». |
| comenzarán | «Comenzará» o «comenzarán», según los días lectivos. |

**Del trámite · Actividades extraescolares**

| Campo | Qué es |
|---|---|
| actividad | Nombre de la actividad extraescolar. |
| actividad fechas | Fechas de la actividad extraescolar. |
| actividad lugar | Lugar de la actividad extraescolar. |
| actividad departamento | Departamento que organiza la actividad. |
| actividad salida | Hora de salida de la actividad. |
| actividad regreso | Hora de regreso de la actividad. |
| actividad alumnado | Cuántos alumnos y alumnas van a la actividad. |
| actividad profesorado | Profesorado que va a la actividad. |
| actividades periodo | Periodo de «Actividades desde» y «Actividades hasta», escrito «entre el … y el …». |
| {TABLA ACTIVIDADES EXTRAESCOLARES} | Actividades extraescolares realizadas: fecha, actividad, lugar y participación. |

## 4. Lo que no he unido

- «¿Cómo se recibe la solicitud?» y «Cómo llega la petición»: Se parecen (cómo llega la solicitud), pero tienen opciones distintas y los usan sitios distintos. Los dejo separados.

## 5. Cosas que no has pedido (van aparte si no dices otra cosa)

- El campo «el sexo de la persona del asunto (en su ficha, «Datos y contacto» → Sexo, o la columna «Sexo» del RegAlum.csv)» tiene un nombre que es una explicación. Mejor un nombre corto («Sexo de la persona del asunto»). Cambiarlo es posible con «Cambiar» (fila 859); no lo incluyo aquí.
- Las plantillas de correo usan 12 nombres de campo que no están en la lista: Día de la reunión, Hora de la reunión, Actividad, Fechas, Horas, Para qué se autoriza, Fecha de la visita, Órgano (Consejo Escolar o Claustro), Fecha de la sesión, Materia, Título y Curso. Hay que mirar de dónde salen.
- Para programar: unir un campo del centro con uno de la app (horario, firmante, cargo del firmante) pide que «Unir con otro campo…» admita como el que se queda uno de la app. Lo anoto para la fila 859.
