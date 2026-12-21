# 1034 — Apuntar la transferencia de la AITE

**Título llano:** Apuntar la transferencia una sola vez para todos
**Para qué:** no escribir la misma fecha en el asunto de cada alumno, y que un pago que no se hizo o que devolvió el banco no se quede olvidado.
**Partes (tema 1029):** 1) Comprobar que una cuenta bancaria está bien copiada al escribirla (fila 1032) · 2) Preparar el listado para pagar la ayuda de transporte (fila 1033) · 3) Apuntar la transferencia una sola vez para todos (fila 1034)

## Lo que escribió Francisco
Durante el diseño (21-dic-2026), a la propuesta de Claude: «Prefiero la opción 1, pero aunque no tenga que escribir doce veces la fecha de la transferencia, tengo que seguir abriendo un asunto por cada alumno para gestionar en él los documentos y trámites exclusivos de él, verdad?» (sí).

## Lo que entendió Claude (acordado con Francisco el 21-dic-2026)
- En «AITE - PAGO Y JUSTIFICACIÓN», tras «Enviar el listado a Secretaría», la tarea **«Apuntar la transferencia»** con el botón «Apuntar la fecha».
- La ventana enseña: el listado (se elige si hay más de uno con alguien sin apuntar), la fecha de la transferencia (hoy, se puede cambiar; nunca una futura) y sus alumnos sin apuntar, con su importe y, en cada uno, qué ha pasado: **«Pagado»** (de entrada), **«Todavía no»** o **«No se pudo pagar»**.
- «Apuntar la fecha a N alumnos» escribe esa fecha en «AITE - Fecha Transferencia» del asunto de cada «Pagado»: es la que usa el recibí. Ya no salen en la tabla del listado, que dice cuántos hay pagados.
- **«Todavía no»:** sigue en ese listado, a la espera, y no puede entrar en otro. Así, si Secretaría paga en dos días, nadie se paga dos veces.
- **«No se pudo pagar»:** vuelve a la tabla para otro listado, sin marcar, con «No se pudo pagar en el listado del <fecha>. Revisa la cuenta», y su tarea «Pasar la documentación recibida a Secretaría…» vuelve a quedar sin hacer.
- **Pago devuelto después de apuntado:** debajo, una sola línea, «¿El banco ha devuelto algún pago ya apuntado?», con un desplegable de los pagados de ese listado (nunca un botón por alumno) y «Borrar su fecha y devolverlo a la tabla». Borra la fecha del asunto del alumno y lo devuelve a la tabla, sin marcar, con «El banco devolvió el pago del listado del <fecha>. Revisa la cuenta».
- Si no hay ningún «Pagado», el botón dice «Devolver N a la tabla» o, con todos en «Todavía no», «Nada que apuntar» y no se puede pulsar.
- La tarea dice «N de M alumnos pagados» y cuántos hay en un listado sin apuntar; queda hecha al llegar a todos.
- Un listado con algún pago apuntado ya no se puede anular.
- La app no avisa a las familias: ese correo se envía desde el asunto de cada alumno, como hoy.

## Pantalla de prueba
- Aprobada el 21-dic-2026, con los tres resultados y el pago devuelto (Francisco: «1»): `docs/pantallas/1029.html` · https://claude.ai/artifact/9yfn6C9uMz33TVas36h5w7

## Qué NO se hace en esta tarea
- Avisar a todas las familias de una vez: no se pidió.
- Nada con el banco.

## Notas técnicas de Claude
- Necesita la fila 1033: los listados guardados (`listadosPago`), la marca `enListado` del alumno, la llegada al centro y la acción registrada ya están. Aquí se añaden la acción `apuntarTransferencia`, su tarea en la guía (la pasada de una sola vez de la fila 1033 ya habrá dejado su marca: hace falta una versión nueva de la marca; las tareas nuevas llegan al final de un asunto abierto, así que usar `AsuntoGuiaEncendida.ponerAlDia` para que quede en su sitio; un asunto colectivo ya abierto también la recibe, en su sitio y sin tocar lo hecho) y la ventana.
- En la fila del listado: `pagadoEl`, o `noPagado: 'no-se-pudo' | 'devuelto'` con su fecha; sin ninguno, a la espera. Un listado sin pagos se puede anular aunque algunos hayan vuelto a la tabla: a esos no se les toca. Se escribe primero en la ficha del colectivo y después la fecha en cada asunto; si falla alguno, ámbar con su nombre y se reintenta. Si el asunto del alumno ya está cerrado, no se toca su ficha y se dice: «El asunto de <nombre> está cerrado: su fecha no se ha escrito en él».
- Si alguien escribió a mano la fecha en el asunto del alumno, no se da por pagado en el listado: aparece en la ventana, como los demás, y al apuntar se sustituye por la nueva.
- La fecha se guarda con la clase `fecha`, por `DatosDelAsunto.guardar`.
- Releer las fichas antes de escribir (dos personas a la vez).
- Demostración: un listado con parte apuntada y otro sin apuntar. `js/novedades.js`, `docs/VOCABULARIO.md` y `docs/contexto/` al día.

## Cómo lo comprueba el segundo revisor
- «Todavía no» deja al alumno en el listado y no se puede meter en otro. Devolver un pago ya apuntado borra la fecha de su asunto y lo devuelve a la tabla.
- La tarea está en su sitio, también en un asunto colectivo que ya estaba abierto.
- La ventana sale con hoy y todos en «Pagado»; no admite una fecha futura.
- Al apuntar, cada asunto pagado tiene la fecha en «Datos» y el recibí generado la lleva.
- «No se pudo pagar» vuelve a la tabla, sin marcar y con su aviso; se puede meter en otro listado.
- Con dos listados se elige cuál, y cada uno enseña solo a los suyos.
- «N de M» cuenta bien y la tarea se marca sola al llegar a todos.
- Un listado con pagos no se puede anular.
- Qué hace la app que este texto no pide.

## Qué mirar al terminar
- Francisco, cuando Secretaría haga las primeras transferencias: apuntar la fecha y ver que sale en el recibí de un alumno.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- (21-dic-2026) Revisor (servidor local, `?demo=1&auto=1&pago=2`), vuelta 1: **APROBADA** (9 puntos BIEN y las 3 fijas BIEN). No lo ha podido ver: el recibí generado con la fecha (la demostración no tiene plantilla de recibí de AITE; la fecha sí está en «Datos» y la usa `Plantillas.valoresDeAsunto`, que cubre `pruebas/listado-transferencia.mjs`).
- Detalle menor visto por el revisor, sin arreglar: al cerrar la ventana, la casilla de «Apuntar la transferencia» al llegar a «20 de 20» tardaba en verse marcada hasta salir del asunto y volver a entrar (el texto ya decía «20 de 20»).
- Decidido por la sesión (el texto no lo dice): un pago devuelto por el banco también deja sin hacer la tarea «Pasar la documentación recibida…» del alumno, igual que «No se pudo pagar», para que al entrar en otro listado diga el listado nuevo.
- Lo que hace la app y el texto no pide, y se deja: ninguna cosa más; la acción «Apuntar la transferencia» solo se ofrece en «+ Acción» de un tipo con listado.
- No lo he podido ver (`docs/COMPROBAR-A-MANO.md`): la tarea nueva con los datos reales, dos ordenadores a la vez, y la primera transferencia real en un recibí.
