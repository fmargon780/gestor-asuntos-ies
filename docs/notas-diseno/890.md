# Tema 890 · Registrar en Séneca con menos trabajo

Conversación de diseño del 7-dic-2026 con Francisco. Filas 879 y 880.

## Acordado hasta ahora

- **Hueco para el sello, automático** (Francisco, 7-dic-2026: «¿por qué no automatizar?»). Al pulsar
  «Registrar», si algo pisa el sitio del sello del lado que toca (entrada: arriba a la derecha;
  salida: arriba a la izquierda), la app hace el hueco sola, avisa «He hecho hueco para el sello» y
  deja el original en versiones previas. Un PDF con firma electrónica no se toca: solo aviso ámbar.
  Propuesto por Claude y sin cerrar: en los papeles que hacemos nosotros, mirarlo también al ponerlos
  a la firma (después ya no se pueden tocar).
- **Extensión de Chrome (robot de Séneca)**: rellena el asiento con los datos del asunto; Francisco
  lo repasa y pulsa «Guardar»; **solo después** la extensión adjunta el PDF con el clip (Séneca no deja
  adjuntar antes de guardar: lo dice el propio botón, «Solo se puede adjuntar documentación una vez
  creado el asiento»), descarga el sellado y lo devuelve a la app. Sin extensión, «Registrar» sigue
  copiando la ruta como hoy.

## Visto en Séneca por Claude (7-dic-2026, Chrome de Francisco, sin guardar nada)

Comunicaciones › Registro electrónico › Libro de salida. Lista con menú por fila: Detalle, Anular,
Borrar, Ver documentación, Descargar documentación. El icono de arriba a la derecha abre un asiento nuevo.

Asiento del Libro de salida (botones arriba: Aceptar, clip, Aceptar e ir a nuevo asiento, Volver):

- Fecha de trabajo (fija), Fecha de registro (hoy), Año, Año académico (lista).
- Clase de documento (lista del centro): Actas, Certificado entrega libros de texto, Certificados,
  Comunicación, Informes, Notificaciones, Oficios, Orden de transferencia, Parte de Trabajo, Parte
  disciplinario, Propuesta - Nombramientos, Resoluciones, Sanción disciplinaria, Solicitudes,
  Ventanilla electrónica.
- Destino (lista del centro): Alumnado, Ayuntamiento, Centro Docente, Consejería de Educación y
  Deporte, Consejería de Inclusión Social…, Delegación Territorial Educación, Fiscalía de Menores,
  Otros procedencia/destino sin definir, Personal de Administración y Servicios, Profesorado,
  Profesorado Licencias AI, Proveedores, Servicios Externos, Tablón de Anuncios, Tutores Legales,
  Universidad de Málaga.
- Extracto (obligatorio), Observaciones.
- Modo de envío: Correo certificado, Correo electrónico, Correo ordinario, Entrega en mano, Fax,
  Otros medios (los que vienen de la bandeja de firmas dicen «Bandeja de firmas»).
- Pestaña Remitentes/Destinatarios › Destinatario: Tipo (Alumnado, Centro, Familia de alumnado, Otros,
  Persona física, Persona jurídica, Unidad administrativa). Con «Familia de alumnado»: DNI/Pasaporte/CIF
  con lupa, apellidos y nombre, código y denominación de centro, descripción.
- Guardado, aparece la pestaña «Documentación asociada».

Ventana del clip («Archivos adjuntos del asiento»): lista de adjuntos (documento, fecha, eliminar) y
dos pestañas: «Nuevo fichero adjunto» (un campo de fichero normal y el botón «Adjuntar») y
«Documentos firmados digitalmente» (lo firmado en la bandeja de firmas de Séneca).

Sin ver todavía: qué descarga exactamente «Descargar documentación» (no se pulsó para no bajar
ficheros).

## De dónde salen los campos del asiento (acordado con Francisco, 7-dic-2026)

- Clase de documento: desplegable nuevo «Clase en Séneca» en el recorrido de cada tipo de documento.
- Destino y tipo de destinatario (o procedencia y remitente, en entrada): salen solos de la clase del
  tercero del asunto (alumno → Alumnado; tutor legal → Tutores Legales / Familia de alumnado; empresa
  → Proveedores / Persona jurídica…).
- Modo de envío: sale de la vía del recorrido.
- Lo que no esté claro se deja vacío en el asiento y lo rellena Francisco antes de guardar.
