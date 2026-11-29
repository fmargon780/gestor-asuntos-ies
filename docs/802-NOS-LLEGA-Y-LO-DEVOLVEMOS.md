# 802 — El papel que nos llega y devolvemos resuelto

**Título llano:** El papel que nos llega y devolvemos resuelto
**Para qué:** que un papel que llega, se registra de entrada, lo firma Dirección, se registra de salida y se envía (como la solicitud de anulación de matrícula) tenga su propio recorrido, y la tarea avance sola en sus cinco pasos.
**Partes del tema 794:** El papel que nos llega y devolvemos resuelto · Elegir quién firma cada papel (fila 803)

## Lo que escribió Francisco
Idea 777 (27-nov-2026, apartada del tema 694): «un tercer recorrido de tipo de documento, "Nos llega y lo devolvemos resuelto", para papeles como SOLICITUD-RESOLUCIÓN: llega, se registra de entrada, lo firma Dirección, se registra de salida y se envía, con la tarea de papel avanzando sola en los cinco pasos. Hoy un tipo es "Nos llega" o "Lo hacemos nosotros".»

A la propuesta de Claude (29-nov-2026): «Me parece bien.»

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

**En la ventana «Recorrido»** (Ajustes › El centro › Tipos de documento › ⋮ › «Recorrido»):
- «Este papel» tiene tres opciones: «Lo hacemos nosotros», «Nos llega» y **«Nos llega y lo devolvemos resuelto»**.
- Con la tercera salen las mismas preguntas que con «Lo hacemos nosotros»: «Quién lo firma», «Se registra de entrada», «Se registra de salida», «Se envía» y, si se envía, «A quién» y «Por dónde».
- «Así saldrá en la tarea» enseña sus pasos, por ejemplo «Recibido › Registrado de entrada › Firmado › Registrado de salida › Enviado», y el resumen en una frase: «Nos llega y lo devolvemos resuelto · se registra de entrada · Firma: Dirección · se registra de salida · a Quien lo pide por Correo electrónico».
- Los pasos que no tocan no salen (sin firma, sin «Firmado»; sin registro de salida, sin «Registrado de salida»; etc.).

**En la tarea de un asunto «lista de tareas»** con un papel de ese tipo:
- El primer botón es «Añadir documento», como en un papel que nos llega.
- Después, cada paso ofrece el botón de siempre: «Registrar» (de entrada), «Poner a la firma», «Registrar» (de salida), «Enviar correo» o «Marcar enviado».
- Cada paso se marca solo con su prueba:
  - Registrado de entrada: el documento tiene un registro de entrada.
  - Firmado: el PDF trae **más firmas que cuando llegó** (una solicitud que llega ya firmada por la familia no se da por firmada).
  - Registrado de salida: el documento tiene un registro de salida. Vale tanto si el PDF sellado de salida trae los dos sellos como si trae solo el de salida.
  - Enviado: como hoy (correo enviado, «Marcar enviado», o por la Ventanilla al registrarse de salida).
- «Marcar el paso a mano» sigue en el ⋮ para cualquier paso.
- Con los cinco hechos, la tarea queda hecha.

**SOLICITUD-RESOLUCIÓN y la anulación de matrícula**, una sola vez y sin preguntar:
- El tipo de documento SOLICITUD-RESOLUCIÓN pasa a «Nos llega y lo devolvemos resuelto»: se registra de entrada, firma Dirección, se registra de salida y se envía a «Quien lo pide» por «Correo electrónico» (propuesta de Claude, aceptada; se cambia en su ventana «Recorrido» si no es así).
- En la guía de ANULACIÓN MATRÍCULA, la tarea «Firma del director, registro de salida y envío» desaparece: lo hace ya la tarea «Recibir la solicitud», que pasa a llamarse **«Recibir y resolver la solicitud»**.
- Los asuntos de anulación ya abiertos no cambian.

Lo que desaparece de la app: en la guía de la anulación, la tarea que se marcaba a mano.

## Pantalla de prueba
- Sin pantalla: es una opción más en una ventana que ya existe; lo que se ve está escrito arriba.

## Qué NO se hace en esta tarea
- Elegir quién firma en cada caso: fila 803.
- Los dos PDF que deja la Ventanilla al enviar (comunicación y documento): idea 800.
- Nada en los asuntos con hitos ni en los tipos que no están en el molde nuevo.

## Notas técnicas de Claude
- Necesita la fila 787: el cambio de SOLICITUD-RESOLUCIÓN y de la guía de la anulación se hace sobre lo que deja su botón. Si el botón aún no se ha pulsado en ese centro, la pasada no hace nada y lo vuelve a mirar al entrar la vez siguiente.
- `js/recorrido-tipo.js`: un dato nuevo, `devuelve: true` (con `entra: true`). `limpiar` conserva entonces `firma`, `registro` (de entrada), `registroSalida`, `envia`, `aquien` y `via`; sin `devuelve`, «Nos llega» queda como hoy. `pasosDe` da `recibido`, `registrado` (texto «Registrado de entrada»), `firmado`, `registradoSalida` («Registrado de salida») y `enviado`; `resumenDe`, la frase de arriba. Los recorridos guardados de antes no cambian.
- `js/recorrido-tipo-ventana.js`: la tercera opción de «Este papel» y sus preguntas. Fichero por debajo de 400 líneas.
- `js/tarea-papel.js` › `estado`: registro de entrada = un registro con `sentido` `E`; de salida = `S` (en los recorridos de hoy, `registrado` sigue valiendo con cualquiera). Firmado: `doc.firmas` ≥ las que tenía al llegar + las necesarias; guardar al asignar el documento `papelDoc.firmasAlLlegar` (lo que diga su ficha en ese momento). Por la Ventanilla, «Enviado» con el registro **de salida**. `botonDe`: «Registrar» para los dos registros (con `pideSello` separado para entrada y salida). El paso que toca manda el botón, como hoy.
- El sello: `RegistroLector.buscarEnTexto` coge hoy el primer sello del texto. Para el registro de salida tiene que encontrar también un sello de SALIDA aunque antes vaya el de ENTRADA (buscar todos y quedarse con el que falta en el documento). Mirar `js/registro-sellado.js`: un PDF con dos sellos encima del documento debe anotar el que no tenía, sin preguntar de qué documento es y sin apartar nada que no aparte hoy.
- La pasada única de SOLICITUD-RESOLUCIÓN y la guía: al entrar, con marca de hecho en `_GESTOR` y por `ColaGuardado`, como `js/baja-matricula*.js`. Buscar el tipo de asunto por su nombre exacto. No pisar un recorrido de SOLICITUD-RESOLUCIÓN que no sea el de la fila 787 (`entra` y `registro` solos): si ya se cambió a mano, no se toca. En la guía, quitar la tarea por su texto exacto y renombrar la de encima; si no están tal cual, no se toca nada.
- `SoloConsulta.activo()` antes de escribir. Sin envolver: puntos de enganche.
- Pruebas: las de `recorrido`, `tarea-de-papel` y `registro`; casos nuevos en `docs/CASOS-DE-PRUEBA.md` y en la demostración: un asunto de anulación con su SOLICITUD-RESOLUCIÓN, uno con la solicitud que llega con una firma y un PDF con los dos sellos.
- Línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor
- En la ventana «Recorrido» hay tres opciones en «Este papel», con esas palabras.
- Con «Nos llega y lo devolvemos resuelto» salen quién lo firma, los dos registros y el envío, y «Así saldrá en la tarea» cambia al momento.
- Tras guardar, el recorrido de ese tipo sigue ahí al volver a abrir la ventana.
- SOLICITUD-RESOLUCIÓN tiene ese recorrido, con Dirección, los dos registros y el envío a quien lo pide por correo electrónico.
- La guía de ANULACIÓN MATRÍCULA tiene «Recibir y resolver la solicitud» y ya no tiene «Firma del director, registro de salida y envío».
- En un asunto nuevo de anulación, la tarea enseña los cinco pasos y empieza con «Añadir documento».
- Al añadir la solicitud, el paso siguiente es «Registrar»; una solicitud que llega con una firma no marca «Firmado».
- Con el PDF firmado por Dirección (una firma más), «Firmado» se marca solo.
- Con el PDF de los dos sellos, «Registrado de salida» se marca solo.
- Al enviarlo, la tarea queda hecha.
- Los papeles «Nos llega» y «Lo hacemos nosotros» siguen igual.

## Qué mirar al terminar
- Ajustes › El centro › Tipos de documento › ⋮ de SOLICITUD-RESOLUCIÓN › «Recorrido»: la tercera opción, ya marcada.
- La guía de la anulación de matrícula: una tarea menos.
- [solo en: el instituto] Con una anulación real, que el PDF sellado de salida marca «Registrado de salida».

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
