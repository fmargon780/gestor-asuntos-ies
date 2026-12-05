# 807 — BAJA MATRICULA en el molde nuevo, con la baja a petición del alumno

**Título llano:** La baja de matrícula que pide el alumno
**Para qué:** que la baja de matrícula sea una lista de tareas y cubra, además del traslado al extranjero, la baja que pide el propio alumno en ESO (con 16 años o más) y en Bachillerato.

## Lo que escribió Francisco

Ideas 586 y 587 (10-nov-2026, apartadas al diseñar el tema 519):

> BAJA MATRICULA, supuesto «a petición en ESO, con 16 años o más»: la solicitud la firma el alumno y,
> si es menor de 18, también su familia; Dirección la acepta por escrito y se graba en Séneca.

> BAJA MATRICULA, supuesto «a petición en Bachillerato»: la norma no la regula (solo la anulación);
> comprobar la normativa antes de redactar nada.

A la propuesta de Claude (29-nov-2026): «Me parece bien».

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

La norma (`docs/NORMATIVA-ANULACION-MATRICULA.md`, apartados 1 y 5): en ESO la baja a petición cabe
desde los 16 años (renuncia del interesado, LPAC art. 94.1). En Bachillerato no hay norma sobre la
baja; solo la anulación (tipo ANULACIÓN MATRÍCULA, que no se toca). Buscado otra vez el 29-nov-2026,
sin encontrar nada más. Por eso las dos van por el mismo camino.

**El tipo BAJA MATRICULA pasa al molde nuevo** («Sin hitos»). Solo cambian los asuntos nuevos; los
abiertos siguen con sus hitos.

**«Motivo de la baja»** (se pide al crear) tiene dos opciones: «Traslado al extranjero» y **«A
petición del alumno»** (vale para ESO y para Bachillerato).

**La guía**, una sola lista, en este orden:

1. **Recibir y resolver la solicitud** · papel SOLICITUD-RESOLUCIÓN · Solo si «Motivo de la baja» =
   «A petición del alumno». Cómo se hace: «El impreso es la plantilla “Solicitud de baja de
   matrícula” (Generar documento ▾). La firma el alumno y, si es menor de 18 años, también su
   familia. En ESO, solo con 16 años cumplidos: antes es edad obligatoria y no cabe la baja. En
   Bachillerato, si es antes de que acabe abril y algo le impide ir a clase, avisarle de que la
   anulación de matrícula (otro tipo de asunto) no le cuenta ese curso en los años de permanencia;
   la baja sí.»
2. **Añadir la declaración de la familia o la diligencia de Dirección** · papel ANEXO · Solo si
   «Motivo de la baja» = «Traslado al extranjero». Cómo se hace: «El anexo I lo firma la familia; el
   anexo II lo extiende Dirección. Los dos se sacan con Generar documento ▾.»
3. **Resolución de baja por traslado al extranjero** · papel RESOLUCIÓN BAJA · Solo si «Motivo de la
   baja» = «Traslado al extranjero». Cómo se hace: «Al generarla, la app pide los datos que falten.
   Léela entera antes de ponerla a la firma.»
4. **Dar de baja en Séneca con su fecha** · siempre. Cómo se hace: «En la matrícula del alumno, con
   la fecha de efectos. En la baja a petición, la del día en que firma Dirección.»
5. **Avisar a Jefatura y a la tutoría del grupo** · siempre. Cómo se hace: «Con Enviar ▾, el correo
   “Comunicación baja matrícula”; se marca a mano.»
6. **Comunicar la baja a Servicios Sociales** · Solo si «Protocolo de absentismo iniciado» = «Sí».
   Cómo se hace: «Antes, relacionar a Servicios Sociales con el asunto. Con Enviar ▾, el correo
   “Resolución de baja · Servicios Sociales”, con la resolución o la solicitud resuelta adjunta; se
   marca a mano.»
7. **Certificado de devolución de libros** · papel CERTIFICADO · Solo si la enseñanza del alumno es
   E.S.O. Cómo se hace: «Con la plantilla “Devolución de libros de gratuidad”.» (Propuesta de Claude,
   no pedida; aceptada con el resto.)

**Tipo de documento nuevo, RESOLUCIÓN BAJA**, con su recorrido: lo hacemos nosotros · firma
Dirección · se registra de salida · se envía a la Familia por correo electrónico. La plantilla
«Resolución de baja por traslado al extranjero» pasa a ese tipo. Hace falta porque RESOLUCION es un
papel que nos llega, y la resolución de baja la hacemos nosotros.

**ANEXO no lleva recorrido** (lo usan otros trámites): la tarea 2 dice «Añadir documento».

**Plantillas nuevas del tipo** (textos abajo):
- Word «Solicitud de baja de matrícula» (tipo de documento SOLICITUD-RESOLUCIÓN): la solicitud
  arriba y la resolución de Dirección debajo, en una sola hoja.
- Correo «Baja de matrícula aceptada», para enviar la solicitud resuelta: Para el alumno y sus
  tutores legales.

La plantilla «Devolución de libros de gratuidad» vale también para BAJA MATRICULA, con el dato
«Estado de los libros».

**Lo que desaparece** (en los asuntos nuevos de BAJA MATRICULA): los seis hitos; la tarea «Pedir los
datos de la baja» (los datos los pide la app al generar la resolución); las tareas sueltas de
firmar, registrar y comunicar a la familia, que pasan a ser pasos del papel.

## Textos de las plantillas nuevas

Convenciones de `docs/592-TEXTOS-BAJA-MATRICULA.md` (`{{…}}` campo variable con los nombres que ya
usa la app; `________` línea en blanco, no es un campo).

### Word «Solicitud de baja de matrícula»

{{MEMBRETE}}

**SOLICITUD DE BAJA EN LA MATRÍCULA**

Tabla de datos (dos columnas, etiqueta y valor):
- Alumno/a: {{NOMBRE}}
- N.º de identificación escolar: el NIE escolar del alumno
- Fecha de nacimiento: la del alumno
- Curso y grupo: {{CURSO}}, grupo {{GRUPO}} · Curso académico {{AÑO ACADÉMICO}}

**EXPONE:** Que está matriculado/a en este centro en el curso indicado y que desea dejar de cursar
estas enseñanzas.

**SOLICITA:** La baja en su matrícula.

Motivo (opcional): ________________________________________________

En {{LOCALIDAD}}, a ____ de ______________ de ______

| El alumno o la alumna | Su padre, madre o tutor legal (si es menor de 18 años) |
| Firma: ________________ | Firma: ________________ |
| Nombre: {{NOMBRE NATURAL}} | Nombre y DNI: ________________ |

---

**RESOLUCIÓN DE LA DIRECCIÓN**

Vista la solicitud anterior, y de acuerdo con el artículo 94.1 de la Ley 39/2015, de 1 de octubre,
del Procedimiento Administrativo Común, que permite al interesado renunciar a sus derechos cuando la
ley no lo prohíbe, esta Dirección **ACEPTA** la baja en la matrícula de {{NOMBRE NATURAL}}, con
efectos desde la fecha de esta resolución. Lo cursado hasta esa fecha queda en su expediente. Si
quiere volver a cursar estas enseñanzas, tendrá que pedir plaza de nuevo.

Contra esta resolución, que no pone fin a la vía administrativa, cabe recurso de alzada ante la
Delegación Territorial competente en materia de educación, en el plazo de un mes desde el día
siguiente a su notificación (artículos 121 y 122 de la Ley 39/2015).

{{LUGAR Y FECHA}}

El/La Director/a · Firma digital · {{FIRMANTE}}

---

Responsable del tratamiento: {{CENTRO}}. Finalidad: tramitar la baja en la matrícula. Puede ejercer
sus derechos de acceso, rectificación y supresión ante la dirección del centro, conforme al
Reglamento General de Protección de Datos.

### Correo «Baja de matrícula aceptada»

Para: el interesado y sus tutores legales.

Les enviamos firmada la resolución de la Dirección por la que se acepta la baja en la matrícula de
{{NOMBRE NATURAL}} en el {{CENTRO}}, que solicitaron.

Si necesitan cualquier documento del expediente, pueden pedirlo en la Secretaría del centro.

## Pantalla de prueba

- Sin pantalla: no cambia ninguna pantalla; lo nuevo es contenido (guía, datos, tipo de documento y
  plantillas), escrito arriba.

## Qué NO se hace en esta tarea

- Anulación de matrícula en Bachillerato: tiene su tipo (fila 588 y tema 694).
- Traslado a otro centro de España (589), cambio de centro disciplinario (590) y fallecimiento (591):
  otros temas.
- Los asuntos abiertos de BAJA MATRICULA: siguen con sus hitos.

## Notas técnicas de Claude

- **Necesita la fila 802** (y por ella la 787): usa el recorrido «Nos llega y lo devolvemos resuelto»
  de SOLICITUD-RESOLUCIÓN y el molde que deja el botón de la 787. BAJA MATRICULA no está en
  `docs/787-DATOS.json` (es uno de los 14 tipos largos).
- Cómo llega al centro: una pasada única al entrar, como `js/baja-matricula.js` (marca de hecho en
  `_GESTOR`, `ColaGuardado`, `SoloConsulta.activo()`; fusiona, no pisa). Datos nuevos en un fichero
  propio junto a `datos-biblioteca/baja-matricula.json` (no se toca el de la fila 592, para que la
  pasada de entonces siga igual). Si la 787 no se ha aplicado aún en ese centro, no hace nada y lo
  vuelve a mirar al entrar.
- La pasada: añade «A petición del alumno» a «Motivo de la baja»; marca el tipo «Sin hitos» y
  escribe su guía con el formato de `guias` de `docs/787-DATOS.json` (`texto`, `papel`, `soloSi`,
  `comoSeHace`); crea el tipo de documento RESOLUCIÓN BAJA con su recorrido (`js/recorrido-tipo.js`:
  `entra: false`, firma Dirección, `registro: true`, `envia: true`, `aquien: 'Familia'`, `via:
  'Correo electrónico'`); pasa la plantilla `pd-baja-resolucion` a ese tipo de documento; añade las
  dos plantillas nuevas al tipo; añade `tambien: BAJA MATRICULA` a `plantillas/devolucion-libros.md`
  y el dato «Estado de los libros» al tipo. Si BAJA MATRICULA ya está «Sin hitos» con una guía que
  no está vacía, no toca la guía y lo dice en el registro de la pasada.
- La tarea 7 usa el «Solo si» de la enseñanza (fila 781, `CAMPO_ENSENANZA` de `js/solo-si.js`).
- ANEXO: sin recorrido. Si ya tiene uno puesto, no se cambia.
- El envío de la solicitud resuelta: el recorrido de SOLICITUD-RESOLUCIÓN dice «a Quien lo pide»; en
  BAJA MATRICULA, si no hay quien lo pide, el correo propone al interesado y a sus tutores legales con
  la plantilla «Baja de matrícula aceptada» (papeles `interesado` y `legales`, tema 487).
- El correo «Comunicación baja matrícula» es del centro (no está en el repositorio): solo se nombra
  en «Cómo se hace».
- El Word nuevo, con el mismo aspecto que `plantillas/resolucion-baja-traslado-extranjero.md`
  (membrete, tabla de datos, firma). Nombres de campos: los que ya existen (`CamposLista.reunir`).
- Demostración: un asunto nuevo de BAJA MATRICULA de cada motivo (uno de ESO y otro de
  Bachillerato a petición). Casos en `docs/CASOS-DE-PRUEBA.md`. Prueba nueva o ampliada:
  `pruebas/baja-matricula.mjs`.
- Línea en `js/novedades.js`.

- **Pieza común (fila 871, 4-dic-2026):** lo de esta fila se escribe como un paquete en `datos-biblioteca/` y se aplica con la pieza de la fila 871. La marca de hecho, `ColaGuardado`, `SoloConsulta`, el «no pisar», buscar las tareas por su texto, esperar a lo previo y el registro de la pasada los pone la pieza: no se programan aquí. Lo que estas notas dicen de «la pasada» es el contenido del paquete.

## Cómo lo comprueba el segundo revisor

- «Nuevo asunto» con un alumno y BAJA MATRICULA pide «Motivo de la baja» con dos opciones:
  «Traslado al extranjero» y «A petición del alumno».
- Un asunto nuevo es una lista de tareas, sin hitos.
- Con «A petición del alumno» salen las tareas 1, 4, 5, 6 (en amarillo, «Falta: Protocolo de
  absentismo iniciado») y, si el alumno es de ESO, la 7. No salen la 2 ni la 3.
- Con «Traslado al extranjero» salen la 2, la 3, la 4, la 5, la 6 si el protocolo es «Sí» y la 7 en
  ESO. No sale la 1.
- Con un alumno de Bachillerato no sale la tarea 7.
- Cada tarea lleva su «Cómo se hace» con los textos de arriba.
- La tarea 1 enseña los pasos «Recibido › Registrado de entrada › Firmado › Registrado de salida ›
  Enviado».
- La tarea 3 enseña «Generado › Firmado › Registrado › Enviado» (o como los nombre la app para un
  papel que hacemos) y su tipo de documento es RESOLUCIÓN BAJA.
- En Ajustes › Tipos de documento está RESOLUCIÓN BAJA, con su recorrido: lo hacemos · firma
  Dirección · registro de salida · a Familia por correo electrónico.
- «Solicitud de baja de matrícula» se genera con los datos del alumno, las líneas en blanco sin
  pedir nada, y la resolución debajo, sin `{{` ni `{si:` sueltos.
- El correo «Baja de matrícula aceptada» propone al alumno y a sus tutores legales.
- El certificado de devolución de libros se puede generar desde un asunto de BAJA MATRICULA.
- Un asunto de BAJA MATRICULA de antes sigue con sus hitos.
- Al entrar dos veces, no se duplica nada.

## Qué mirar al terminar

- Crea una BAJA MATRICULA «A petición del alumno» de ESO: mira las tareas que salen.
- Genera la solicitud y léela entera.
- Crea una de «Traslado al extranjero»: mira que salen la declaración y la resolución.
- Abre una BAJA MATRICULA de antes: mira que sigue igual.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude)
- Segundo revisor (local, `?demo=1&auto=1&bajapeticion=1`): APROBADA a la primera. 13 puntos BIEN y el 14 («al entrar dos veces no se duplica nada») NO COMPROBADO: la copia se monta desde cero en cada carga; lo cubre la prueba `baja-a-peticion` (pasada forzada, sin duplicados). Punto 11: la copia no tiene correo del alumno, así que solo se vio a la familia como destinatario propuesto.
- Lo que el revisor anota que la app hace y el texto no pide: la tarea 5 nombra el correo «Comunicación baja matrícula», que es del centro y no está en el repositorio (como dice la instrucción); «Cómo se acredita el traslado» y «Aporta matrícula del país de destino» salen también con la baja a petición (vienen de la fila 592, sin tocar); el título de la tarea 5 dice «la tutoría del grupo» (texto pedido tal cual; el vocabulario pide «tutor/a del grupo»); en Inicio el asunto nuevo sale con el nombre corto BAJA MATRICULA. Una vez, «Falta: Enseñanza del alumno» salió un instante en la tarea 7 (llega de la unidad del Centro de datos; no reproducido).
- Sin ver: Word reales ni Chromebook; la pasada con un centro real (espera a las marcas de las filas 592 y 802).
