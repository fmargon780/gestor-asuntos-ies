# 844 — BAJA MATRICULA por fallecimiento del alumno

**Título llano:** La baja de matrícula cuando fallece un alumno
**Para qué:** que Administración sepa qué le toca hacer cuando fallece un alumno (Séneca, cerrar sus
otros asuntos y, si hacía falta, avisar a Servicios Sociales), sin papeles ni envíos a la familia.

## Lo que escribió Francisco

Idea 591 (10-nov-2026, apartada al diseñar el tema 519):

> Fallecimiento de un alumno: sin tipo. Estudiar qué hay que hacer (Séneca, expediente,
> comunicaciones) y diseñar su tipo o su supuesto dentro de BAJA MATRICULA. Parte del mapa de
> supuestos del tema 519.

A la propuesta de Claude (3-dic-2026): «Sí».

## Lo que entendió Claude (acordado con Francisco el 3-dic-2026)

**No es un tipo nuevo:** es el tercer motivo de BAJA MATRICULA. Comparte con la baja el paso de
Séneca y el aviso a Servicios Sociales; una guía por tipo, con «Solo si» en lo que cambia.

**Sin papeles:** no hay solicitud, resolución, firma de Dirección ni nada que enviar a la familia.
Dar la noticia es de Dirección; el acompañamiento en el duelo, de Orientación. Nada de eso va en la
guía.

**«Motivo de la baja»** gana una tercera opción: **«Fallecimiento»**. La fecha del fallecimiento va en
el dato que ya existe, «Fecha de efectos de la baja».

**La guía de BAJA MATRICULA** (la de la fila 807) queda así. Solo cambia lo marcado:

1. Recibir y resolver la solicitud · sin cambios (solo «A petición del alumno»).
2. Añadir la declaración de la familia o la diligencia de Dirección · sin cambios.
3. Resolución de baja por traslado al extranjero · sin cambios.
4. **Dar de baja en Séneca con su fecha** · siempre. A su «Cómo se hace» se le añade al final: «En la
   baja por fallecimiento, la fecha es la del fallecimiento.»
5. **Avisar a Jefatura y a la tutoría del grupo** · pasa a «Solo si» «Motivo de la baja» = «Traslado
   al extranjero» o «A petición del alumno». En el fallecimiento no sale: avisa Dirección.
6. **Comunicar la baja a Servicios Sociales** · pasa a «Solo si» «Protocolo de absentismo iniciado» =
   «Sí» **y** «Motivo de la baja» = «Traslado al extranjero» o «A petición del alumno».
7. Certificado de devolución de libros · pasa a «Solo si» la enseñanza es E.S.O. **y** «Motivo de la
   baja» = «Traslado al extranjero» o «A petición del alumno». En el fallecimiento no se piden libros.
8. **Nueva: «Cerrar los demás asuntos abiertos del alumno»** · sin papel · Solo si «Motivo de la
   baja» = «Fallecimiento». Va detrás de la 4. Cómo se hace: «Busca al alumno en Asuntos abiertos.
   Cierra sus demás asuntos sin enviar nada a la familia. Se marca a mano.»
9. **Nueva: «Comunicar el fallecimiento a Servicios Sociales»** · sin papel · Solo si «Protocolo de
   absentismo iniciado» = «Sí» y «Motivo de la baja» = «Fallecimiento». Va al final. Cómo se hace:
   «Antes, relacionar a Servicios Sociales con el asunto. Con Enviar ▾, el correo “Fallecimiento ·
   Servicios Sociales”; se marca a mano.»

Con «Fallecimiento», el asunto enseña solo las tareas 4, 8 y 9 (esta, en amarillo con «Falta:
Protocolo de absentismo iniciado» hasta que se conteste).

**Plantilla nueva del tipo:** el correo «Fallecimiento · Servicios Sociales» (texto abajo).

**Lo que desaparece:** nada. Los asuntos de BAJA MATRICULA ya abiertos no cambian.

**Aparte, fuera de esta guía:** si la familia pide un certificado para cobrar del seguro escolar los
gastos de sepelio (alumnado desde 3.º de ESO), es un asunto de certificado normal.

**Duda que queda abierta:** no se sabe si Séneca tiene un motivo de baja por fallecimiento ni dónde.
Se completará el «Cómo se hace» de la tarea 4 con el primer caso real.

## Texto de la plantilla nueva

Convenciones de `docs/592-TEXTOS-BAJA-MATRICULA.md`.

### Correo «Fallecimiento · Servicios Sociales»

Para: los relacionados del asunto (Servicios Sociales tiene que estar relacionado; si no, el aviso
del correo trae el botón para relacionarlo, fila 562). Sin adjunto.

Asunto: Baja de matrícula por fallecimiento · {{NOMBRE NATURAL}}

Les comunicamos que {{NOMBRE NATURAL}}, alumno/a de este centro con quien se había iniciado el
protocolo de absentismo escolar, falleció el {{FECHA DE EFECTOS DE LA BAJA}}. Por este motivo causa
baja en la matrícula del centro y el protocolo queda cerrado.

Quedamos a su disposición para cualquier cuestión.

(Saludo y firma: los de siempre de la plantilla de correo.)

## Pantalla de prueba

- Sin pantalla: no cambia ninguna pantalla; lo nuevo es contenido (una opción, dos tareas, tres
  «Solo si» cambiados y una plantilla de correo), escrito arriba.

## Qué NO se hace en esta tarea

- El certificado para el seguro escolar: asunto de certificado normal, ya existe.
- La ruta de Séneca para la baja por fallecimiento: se escribirá con el primer caso real.

## Notas técnicas de Claude

- **Necesita la fila 807**: parte de la guía que deja su pasada.
- Cómo llega al centro: una pasada única al entrar, como la de la fila 807 (marca de hecho en
  `_GESTOR`, `ColaGuardado`, `SoloConsulta.activo()`; fusiona, no pisa). Datos en un fichero propio,
  por ejemplo `datos-biblioteca/baja-fallecimiento.json`. Si la pasada de la 807 no se ha hecho aún
  en ese centro (falta «A petición del alumno» en «Motivo de la baja»), no hace nada y lo vuelve a
  mirar al entrar.
- La pasada: añade «Fallecimiento» a «Motivo de la baja»; en la guía de BAJA MATRICULA, añade la
  frase al «Cómo se hace» de la tarea 4 (si no la tiene), cambia el `soloSi` de las tareas 5, 6 y 7
  (`valores` con los dos motivos; dos condiciones con `ademas`, `js/solo-si.js`), mete la tarea 8
  detrás de la 4 y la 9 al final; añade la plantilla de correo al tipo. Encuentra las tareas por su
  frase; si alguna no está (alguien cambió la guía), no la toca y lo dice en el registro de la pasada.
- La plantilla nueva, con los papeles de destinatarios de la de la fila 592 para Servicios Sociales.
- Demostración: un asunto nuevo de BAJA MATRICULA por fallecimiento, con protocolo «Sí». Caso en
  `docs/CASOS-DE-PRUEBA.md`. Ampliar `pruebas/baja-matricula.mjs`.
- Línea en `js/novedades.js`.

- **Pieza común (fila 871, 4-dic-2026):** lo de esta fila se escribe como un paquete en `datos-biblioteca/` y se aplica con la pieza de la fila 871. La marca de hecho, `ColaGuardado`, `SoloConsulta`, el «no pisar», buscar las tareas por su texto, esperar a lo previo y el registro de la pasada los pone la pieza: no se programan aquí. Lo que estas notas dicen de «la pasada» es el contenido del paquete.

## Cómo lo comprueba el segundo revisor

- «Nuevo asunto» con un alumno y BAJA MATRICULA ofrece tres motivos: los dos de antes y
  «Fallecimiento».
- Con «Fallecimiento» salen solo la 4, la 8 y la 9 (esta en amarillo hasta contestar el protocolo).
- Con «Fallecimiento» y protocolo «No», solo la 4 y la 8.
- Con «A petición del alumno» y con «Traslado al extranjero» sale lo mismo que tras la fila 807 (sin
  la 8 ni la 9).
- La tarea 4 lleva la frase nueva al final de su «Cómo se hace»; la 8 y la 9, el suyo.
- El correo «Fallecimiento · Servicios Sociales» sale en Enviar ▾ y no deja `{{` sueltos.
- Un asunto de BAJA MATRICULA ya abierto no cambia.
- Al entrar dos veces, no se duplica nada.

## Qué mirar al terminar

- Crea una BAJA MATRICULA por fallecimiento: mira que solo salen las tres tareas.
- Contesta «No» al protocolo: mira que la de Servicios Sociales desaparece.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude)
