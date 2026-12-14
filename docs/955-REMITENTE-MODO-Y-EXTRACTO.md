# 955 — El remitente o destinatario, el modo y el extracto del asiento

**Título llano:** Que el robot de Séneca acierte con quién envía o recibe el documento, con el modo y con el largo del extracto
**Para qué:** no tener que corregir a mano el remitente o el destinatario ni el modo en cada asiento.
**Partes:** tema «El robot de Séneca con los casos reales»: (1) el robot hace el recorrido entero (fila 953); (2) la clase de documento de cada libro (fila 954); (3) esta.

## Lo que escribió Francisco
11-dic-2026: «en el destinatario también hay problemas».

## Lo que entendió Claude (acordado con Francisco el 14-dic-2026)
De lo registrado a mano en 2026 (`docs/917-SENECA-VISTO.md`) salen estas reglas. «Procedencia» es la casilla del Libro de entrada y «Destino» la del de salida; «tipo» es «Tipo de remitente» o «Tipo de destinatario».

- **Según el tercero del asunto:**
  - Alumnado → procedencia o destino «Alumnado», tipo «Alumnado», con su DNI.
  - Tutor legal → «Tutores Legales», tipo «Familia de alumnado», con su DNI.
  - Personal del centro → tipo «Persona física», con su DNI; procedencia o destino «Profesorado» si es docente y «Personal de Administración y Servicios» si no lo es; si la aplicación no sabe cuál, esa casilla queda vacía.
  - Empresa → «Proveedores»; tipo «Persona jurídica» con su NIF, o «Persona física» con su DNI si es un autónomo (su número es el de una persona).
  - Organismo (Administraciones): procedencia o destino por su nombre («Ayuntamiento», «Fiscalía de Menores», «Delegación Territorial Educación»…), tipo «Otros» y su nombre en «Descripción». Si es la Delegación, tipo «Unidad administrativa», y el servicio concreto lo elige Francisco. Si es otro centro docente, «Centro Docente», tipo «Centro» y su código de centro.
  - Asunto de un grupo, o sin tercero: todo eso queda vacío.
- **El nombre lo trae Séneca:** tras escribir el número, el robot pulsa la lupa de esa casilla (con «Centro», la del código de centro). Si Séneca no encuentra a la persona, el robot deja el tipo elegido, escribe su nombre en «Descripción» y avisa en ámbar: «Séneca no encuentra a esta persona. He escrito su nombre en Descripción.»
- **Modo de recepción (entrada):** «Correo electrónico» si el documento entró en la aplicación desde un correo; «Entrega en mano» en los demás casos. Es una excepción, aprobada por Francisco el 14-dic-2026, a «lo dudoso se deja vacío»: él repasa el asiento antes de guardar. La aplicación empieza a apuntar de qué correo sale cada documento con este cambio; los documentos de antes salen como «Entrega en mano».
- **Modo de envío (salida):** como hoy, de la vía del recorrido; sin equivalente, vacío.
- **Extracto:** Séneca admite 370 caracteres. Si el de la aplicación es más largo, el robot escribe los primeros 370 y avisa en ámbar: «He recortado el extracto a 370 caracteres.»
- Lo que no esté en estas reglas se deja vacío. Nunca se inventa.

## Pantalla de prueba
- Sin pantalla: solo cambian los datos del asiento y dos avisos, descritos arriba.

## Casos
- Factura de una empresa: Proveedores, Persona jurídica, NIF, nombre traído por la lupa.
- Factura de un autónomo: Proveedores, Persona física, DNI.
- Baja de una profesora: Profesorado, Persona física, DNI.
- Permiso de alguien del personal de administración: Personal de Administración y Servicios, Persona física.
- Sanción a la familia de un alumno (asunto del alumno): como hoy sale del tercero del asunto, Alumnado / Alumnado con el DNI del alumno; Francisco lo cambia a la familia si quiere. No se añade nada para elegir al tutor.
- Oficio al Ayuntamiento: Ayuntamiento, Otros, nombre en Descripción.
- Informe a la Delegación: Delegación Territorial Educación, Unidad administrativa, servicio sin elegir.
- Persona que no está en Séneca: tipo puesto, nombre en Descripción y aviso ámbar.
- Extracto de 500 caracteres: recortado a 370 con aviso.
- Documento guardado desde un correo: «Correo electrónico»; añadido a mano: «Entrega en mano».

## Qué NO se hace en esta tarea
- Elegir el servicio de la Delegación ni guardar uno por organismo.
- Elegir en la aplicación a qué tutor va un papel de salida.
- El tipo de documento de identidad «Pasap.»: el robot deja el que Séneca marque solo.

## Notas técnicas de Claude
- **Necesita la fila 953** (el protocolo nuevo: orden de las casillas, esperar a que se enciendan y pulsar la lupa son pasos que la aplicación manda; si a ese protocolo le falta algo para esto, esta fila puede tocar `extension-seneca/` y subir su versión, y lo dice en su nota para que Claude prepare el paso de sustituir el robot).
- Casillas (`docs/917-SENECA-VISTO.md`): `X_PROASILIBCEN`, `D_TIP_REM`, `C_NUMIDE` (15 caracteres), `CODIGO_CENTRO`, `T_DESCRIPCION` (80 caracteres: recortar el nombre si pasa), `T_RESUMEN` (370). Al elegir el tipo, Séneca enciende unas casillas u otras: esperar a que la del número esté encendida antes de escribir.
- **No se ha visto en el Séneca real** qué hace la lupa cuando encuentra o no encuentra a la persona (con el número vacío no hace nada). Programa «no la ha encontrado» como «tras pulsarla, apellidos, nombre y empresa siguen vacíos pasado un momento», y deja escrito en la nota lo que no hayas podido ver; la copia local imita los dos casos.
- El DNI del alumnado y el documento entero del personal ya los da `Plantillas.valoresDeAsunto` (`js/plantillas-valores.js`); docente o no docente, del `tipoPersonal` o el puesto del personal (`Datos.cargarPersonal`). Autónomo: el número de la empresa con forma de DNI o NIE.
- De qué correo sale un documento: dato nuevo del documento (en `DocumentosDatos`), apuntado al guardar en un asunto un correo o un adjunto desde la bandeja; conservar las claves que no se conocen.
- Las reglas son una función pura de `js/robot-seneca.js` (o un fichero nuevo si pasa de 400 líneas), con sus pruebas. Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
1. Un caso por cada línea de «Casos», con la copia local de Séneca: las casillas quedan como dice la línea.
2. El número se escribe después de elegir el tipo y la lupa trae el nombre.
3. Persona que la copia no conoce: tipo puesto, nombre en «Descripción» y aviso ámbar.
4. Extracto largo: 370 caracteres y aviso ámbar; corto, sin aviso.
5. Documento guardado desde un correo de la bandeja: modo «Correo electrónico»; añadido a mano: «Entrega en mano».
6. Asunto de un grupo: procedencia o destino, tipo y número vacíos, sin aviso de fallo.
7. El robot sigue sin pulsar ningún botón de guardar.

## Qué mirar al terminar
- Claude, en el Séneca de Francisco: «Registrar» de una factura de una empresa y de un papel de una profesora; mirar las casillas y qué hace la lupa; salir sin guardar.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (14-dic-2026) Revisor (agente aparte, contexto limpio): **APROBADA**; los 6 puntos y las 3 fijas, BIEN. No lo pudo ver: (1) el DNI del alumnado (los alumnos de la demostración no traen DNI, solo un número de alumno: la casilla del número queda vacía, sin aviso, como dice «nunca se inventa»); (2) «documento guardado desde un correo» (no se puede en la demostración; lo cubre la prueba `robot-seneca-registrar`, puntos 6c y 6d). Observaciones: en la salida, el modo sale «Correo electrónico» cuando el recorrido del tipo envía por correo (es lo de antes, vía del recorrido); un grupo de alumnado («GRUPO 2ºB») sale con «Alumnado» / «Alumnado» sin número (el texto de la fila habla de «asunto de un grupo» y no distingue); el extracto recortado acababa con un « · » colgando: arreglado (se quitan los separadores del final).
- Para Claude (paso de Francisco, fila 956): el robot pasa a la **versión 2.1.0** (pulsa la lupa y escribe el nombre en Descripción si no encuentra a la persona); `docs/905-INSTALAR-ROBOT-DE-SENECA.md` ya lo dice. Un robot 2.0.0 también vale, pero sin lupa.
