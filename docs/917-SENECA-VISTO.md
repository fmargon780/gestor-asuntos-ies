# Tema 917 · Lo visto en el Séneca real y lo registrado en 2026

De la conversación de diseño del 14-dic-2026 con Francisco (tema 917, de la fila 916 y de las 903 y 910). Lo usan las instrucciones de las filas 953, 954 y 955.
Aquí solo hay recuentos y nombres de campos: ningún nombre de persona ni extracto (el repositorio es público).

## Visto en el Séneca real por Claude (14-dic-2026, Chrome de Francisco, sin guardar ni descargar nada)

Séneca ya no va en marcos: es una sola página. Los botones de la barra no tienen `title`; se distinguen por
`aria-label`. Los campos tienen `id` fijo, igual en los dos libros.

**Menú:** pestaña del sobre (Comunicaciones) › Registro electrónico › Libro de entrada / Libro de salida.

**Lista del libro.** Botones: «Filtrar, Ordenar la tabla», «Exportar datos», **«Nuevo»** (icono `snc-i-file-add`,
llama a `nuevo()`), «Imprimir libro», «Volver». Tabla de 11 columnas: Nº registro, Fecha de trabajo, Fecha de
registro, Clase de documento, Estado, Tipo de remitente/destinatario, Remitente/Destinatario, Extracto,
Procedencia/Destino, Modo de recepción/envío, Doc. adjunta. Menú de cada fila: Detalle, Anular, Borrar, Ver
documentación, Descargar documentación. El número lleva la serie: `…/M…` manual, `…/A…` automática.

**Asiento (los dos libros, mismos `id`).** `F_REGISTRO` (fecha de registro), `CURSO` (año académico),
`C_CATALOGO` (clase de documento), `X_PROASILIBCEN` (procedencia o destino), `T_RESUMEN` (extracto, obligatorio),
`T_ANOTACION` (observaciones), `C_RECEPCION` (modo de recepción o de envío), `D_TIP_REM` (tipo de remitente o de
destinatario), `X_UNIADM` (unidad administrativa), `TIPO_DOCUMENTO` (DNI / Pasap. / CIF), `C_NUMIDE` (número, con
lupa), `T_EMPRESA`, `T_APELLIDO1`, `T_APELLIDO2`, `T_NOMBRE`, `CODIGO_CENTRO`, `DENOMINACION`, `T_DESCRIPCION`.
Barra: «Aceptar» (guarda), clip, «Aceptar e ir a nuevo asiento», «Volver»; abajo a la derecha hay otro botón
redondo que también guarda.

- **El clip sin guardar** no es un botón: es un `div` con el título «Solo se puede adjuntar documentación una vez
  creado el asiento». **Guardado**, es un enlace con `aria-label` «Adjuntar documentación» (icono `fa-paperclip`).
- **Los datos de la persona están apagados** hasta elegir el tipo, y cada tipo enciende cosas distintas:
  Alumnado, Familia de alumnado y Persona física → DNI o pasaporte, número y descripción; Persona jurídica → CIF,
  número y descripción; Centro → código de centro y descripción; Unidad administrativa → la lista de unidades y
  descripción; Otros → solo descripción. Apellidos, nombre y empresa no se escriben: los trae la lupa.
- **Unidades administrativas (9, todas de Málaga):** Secretaría General Provincial, Gestión de Recursos Humanos,
  Retribuciones, Ordenación Educativa, Planificación y Escolarización, Administración General y Gestión
  Económica, Inspección, Formación Profesional.

**Las clases de documento son distintas en cada libro.**
- Entrada (19): Alegaciones, Bajas, Certificado, Comunicaciones, Denuncias, Facturas, Informes, Justificación,
  Matrícula, Permiso, Petición de informes, Proyecto de trabajo en prácticas, Recepción, Recibí, Reclamaciones,
  Recursos, Resolución, Solicitud. (El filtro de la lista añade las automáticas: Solicitud de Licencia (Anexo I)
  y Comunicación electrónica de la Delegación/Consejería.)
- Salida (15): Actas, Certificado entrega libros de texto, Certificados, Comunicación, Informes, Notificaciones,
  Oficios, Orden de transferencia, Parte de Trabajo, Parte disciplinario, Propuesta - Nombramientos,
  Resoluciones, Sanción disciplinaria, Solicitudes, Ventanilla electrónica.

**Procedencia o destino (17, igual en los dos):** Alumnado, Ayuntamiento, Centro Docente, Consejería de Educación
y Deporte, Consejería de inclusión Social, Juventud, Familias e Igualdad, Delegación Territorial Educación,
Fiscalía de Menores, Otros procedencia/destino sin definir, Personal de Administración y Servicios, Profesorado,
Profesorado Licencias AI, Proveedores, Servicio Andaluz de Salud, Servicios Externos, Tablón de Anuncios, Tutores
Legales, Universidad de Málaga.

**Modo (a mano, igual en los dos):** Correo certificado, Correo electrónico, Correo ordinario, Entrega en mano,
Fax, Otros medios.

**Asiento ya guardado.** Aparece la pestaña «Documentación asociada»: «Archivos adjuntos firmados» y «Otros
ficheros adjuntos», donde el PDF es una fila (no un enlace) con un menú de una sola opción, «Ver adjunto».

**Ventana del clip («Archivos adjuntos del asiento»).** Es una página entera, no una ventana aparte: número de
registro, tabla Documento / Fecha adjunto / Eliminar (papelera), y dos pestañas: «Nuevo fichero adjunto» (campo
de fichero `RUTA_FICHERO` y botón «Adjuntar», `adjuntarFichero()`) y «Documentos firmados digitalmente». **No hay
ningún enlace de descarga.**

**De dónde sale el PDF con el sello (visto el 14-dic-2026, con permiso de Francisco, en una factura de ese día).**
«Ver documentación» y «Descargar documentación» del menú de la fila llaman a `llamarPagNoVisible("NVRegLibEntCen",
…)` con `MODO=UNIR_DOCUMENTOS` o `MODO=DESCARGAR_DOCUMENTACION`; Séneca contesta y la página pide
`nav/EnviarFichero.jsp`, que devuelve un `application/pdf` llamado `DocumentosPDF.pdf`. «Ver documentación» lo
abre en un visor dentro de la misma página: **lleva el sello** (ENTRADA, centro, número y fecha) arriba a la
derecha. Une todos los adjuntos del asiento en un solo PDF. El robot puede pedirlo igual, sin descargar nada al
disco, para el asiento que acaba de guardar (por su número de registro).

**Sin ver:** «Ver adjunto» de la pestaña «Documentación asociada» y qué pantalla sale justo después de pulsar
«Adjuntar».

## Lo registrado en 2026 (recuento del 14-dic-2026)

**Libro de entrada: 1.262 asientos.** 621 automáticos (521 solicitudes de licencia por la bandeja de firmas, 66
comunicaciones electrónicas, 34 sin clase) y **641 a mano**.
- Clase: Facturas 256 · Solicitud 187 · Bajas 61 · Comunicaciones 35 · Matrícula 24 · Permiso 20 · Proyecto de
  trabajo en prácticas 15 · Justificación 13 · Petición de informes 12 · Recibí 9 · Recepción 3 · Certificado 2 ·
  Resolución 2 · Informes 1 · Reclamaciones 1.
- Modo: Entrega en mano 388 · Correo electrónico 222 · vacío 18 · Correo ordinario 6 · Otros medios 5 · Correo
  certificado 2.
- Tipo de remitente: Persona física 213 · Persona jurídica 204 · Alumnado 105 · Familia de alumnado 85 · Otros
  22 · Centro 7 · Unidad administrativa 3 · vacío 2.
- Procedencia: Proveedores 247 · Alumnado 145 · Profesorado 109 · Tutores Legales 68 · Personal de
  Administración y Servicios 39 · Centro Docente 7 · Fiscalía de Menores 7 · Ayuntamiento 5 · resto 14.
- Combinaciones más repetidas (clase › tipo › procedencia › modo): Facturas › Persona jurídica › Proveedores ›
  Correo electrónico 104 y Entrega en mano 86 · Solicitud › Alumnado › Alumnado › Entrega en mano 67 · Bajas ›
  Persona física › Profesorado › Correo electrónico 46 · Facturas › Persona física › Proveedores 48 · Solicitud ›
  Familia de alumnado › Tutores Legales › Entrega en mano 29 · Solicitud › Persona física › Profesorado › Entrega
  en mano 26 · Permiso › Persona física › PAS › Entrega en mano 19. Hay 83 combinaciones distintas.
- Con documento adjunto: 639 de 641.

**Libro de salida: 1.140 asientos.** 261 automáticos (licencias) y 879 de la serie manual, de los que 466 dicen
«Bandeja de firmas» y 98 «Comunicación electrónica», «Comunicación intercentros» o «Documentos solicitados»
(los pone Séneca). **Escritos de verdad a mano: unos 315.**
- Clase (los 879): Certificados 348 · Sanción disciplinaria 217 · sin clase 100 · Notificaciones 77 · Oficios 35 ·
  Informes 24 · Parte de Trabajo 21 · Comunicación 20 · Resoluciones 14 · Certificado entrega libros 12 ·
  Solicitudes 8 · Actas 2 · Ventanilla electrónica 1.
- Modo: Bandeja de firmas 466 · Entrega en mano 242 · Comunicación electrónica 91 · Correo electrónico 35 ·
  Correo ordinario 18 · vacío 11 · Otros medios 9 · Comunicación intercentros 6.
- Tipo de destinatario: Familia de alumnado 253 · Persona física 216 · Alumnado 204 · Unidad administrativa 108 ·
  Otros 60 · Persona jurídica 21 · Centro 12.
- Destino: Alumnado 410 · Tutores Legales 135 · Profesorado 120 · vacío 104 · Tablón de Anuncios 27 · Servicios
  Externos 20 · Delegación Territorial 19 · Ayuntamiento 11 · Fiscalía de Menores 8 · Proveedores 6 · resto 19.
- A mano, lo más repetido: Sanción disciplinaria › Familia de alumnado › Tutores Legales o Alumnado › Entrega en
  mano (unos 200 con sus variantes) · Parte de Trabajo › Persona jurídica › Servicios Externos › Correo
  electrónico 18 · Comunicación › Familia de alumnado › Tutores Legales › Entrega en mano 12 · Notificaciones por
  correo ordinario 15 · Informes › Familia › Tutores Legales › Entrega en mano 9.

## Por qué falla hoy el robot (programa contra lo visto)

1. **No abre el asiento.** Busca un botón que diga «nuevo asiento»; el real dice «Nuevo». Tampoco va al libro.
2. **La clase.** La app solo conoce las 15 clases de salida; en entrada casi ninguna se llama igual («Solicitud»
   frente a «Solicitudes», «Resolución» frente a «Resoluciones»…) y «Facturas» no está en su lista.
3. **El destinatario.** Escribe el número con el campo aún apagado y no pulsa la lupa. No tiene regla para
   «Persona física» (profesorado, PAS, autónomos), que es el tipo más usado en entrada, ni elige la unidad
   administrativa, ni rellena «Descripción» (lo único que admite «Otros»).
4. **El sellado.** (a) El clip apagado lleva escrito «…adjuntar documentación…», así que el robot cree que el
   asiento ya está guardado nada más rellenarlo y empieza a contar 30 segundos; (b) en la ventana del clip no hay
   enlace de descarga. Con el programa delante no se explica que las facturas sí vuelvan.

## Datos que ya tiene la aplicación

- El DNI del alumnado y el documento entero del personal (`js/plantillas-valores.js`).
- No apunta hoy de qué correo salió cada documento (lo añade la fila 955).
