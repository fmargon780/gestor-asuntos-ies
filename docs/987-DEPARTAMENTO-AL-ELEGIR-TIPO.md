# 987 — El departamento no se pierde al elegir el tipo

**Título llano:** El departamento elegido en «Nuevo asunto» se pierde al elegir después el tipo
**Para qué:** que el asunto de una Administración se guarde con el departamento que se eligió, y que su correo salga a la dirección de ese departamento y no a la general del organismo.

## Lo que escribió Francisco

Aviso de usuario (algo no funciona), enviado desde el botón de soporte el 15-dic-2026 a las 13:58,
pantalla «Ficha de un asunto», perfil Administración, versión 15-dic-2026 · 13:38:

> He creado este asunto indicando el departamento del Tercero, pero al ir a enviar un correo no me sale el correo del departamento si no del tercero.

Aviso completo y captura: https://drive.google.com/file/d/1DrDVEqms_TY-kXqXe1JUdeXbhFql2iYu/view?usp=drivesdk
(asunto A26-0824, ALUMNADO ABSENTISTA, Servicios Sociales Municipales).

## Lo que entendió Claude (acordado con Francisco el 15-dic-2026)

- La causa: en «Nuevo asunto», al elegir el organismo sale el desplegable «Departamento». Si después
  se elige el tipo, la app vuelve a fijar el tercero para rellenar los datos del tipo, y eso pone el
  desplegable otra vez en «Sin departamento», sin avisar. El asunto se crea sin departamento y el
  correo va a la dirección general del organismo. El cuadro de Correo (fila 717) funciona bien.
- Lo que verá Francisco: en «Nuevo asunto», con un organismo y un departamento elegidos, al elegir
  o cambiar el tipo el desplegable sigue en el departamento elegido, y el asunto se crea con él.
- El departamento solo se vacía si se cambia de organismo (otro tercero distinto); si se vuelve a
  elegir el mismo organismo, se conserva.
- Nada más cambia en la pantalla.

## Pantalla de prueba

- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea

- Corregir los asuntos ya creados sin departamento: Francisco lo hace con «⋯» › «Cambiar el asunto».
- Enseñar el departamento en el bloque «Datos» de la ficha (hoy solo sale en «Ver todo»). No se ha pedido.

## Notas técnicas de Claude

- El fallo está en `alFijarTercero` de `js/administraciones-ficha.js`: empieza con
  `App.E.nuevo.departamento = null` y pinta el desplegable con `opcionesDepartamento(o, '')`.
  `App.elegirTipo` (`js/asuntos-nuevo.js`) llama a `App.fijarTercero(terceroActual)`, que ejecuta los
  ganchos de `App.alFijarTercero`.
- Arreglo: recordar de qué organismo es el departamento elegido (por ejemplo
  `App.E.nuevo.departamentoDe = o.id` en el `onchange`). En `alFijarTercero`, si el tercero nuevo es
  del mismo organismo y ese departamento sigue en su árbol (`A.departamentoParaFicha(o, antes.id)`),
  se conserva y el desplegable sale con él elegido; si no, `null` como hoy. Añadir
  `departamentoDe: null` a `App.nuevoEnBlanco()`.
- Prueba: en `pruebas/administraciones.mjs`, después de la comprobación «al elegir el organismo en
  Nuevo asunto sale el desplegable con el árbol», añadir una que elige «— Sección de Escolarización»
  (disparando `change`), llama a `App.elegirTipo` con un tipo de ADMINISTRACIONES (si el juego de
  prueba no tiene ninguno, se añade uno a `App.E.tipos` copiando el primero con
  `categoria: 'ADMINISTRACIONES'`) y comprueba que `App.E.nuevo.departamento.nombre` es «Sección de
  Escolarización» y que el desplegable enseña «— Sección de Escolarización». Claude la escribió en el
  chat y, sin el arreglo, falla con `[null, "Sin departamento"]`. Añadir otra que, tras elegir otro
  organismo, el departamento queda `null`.
- Novedad visible: no hace falta línea en `js/novedades.js` (arregla algo que ya debía funcionar).

## Cómo lo comprueba el segundo revisor

- Tarea pequeña: sin segundo revisor.

## Qué mirar al terminar

- En la app real, «Nuevo asunto»: elegir Servicios Sociales Municipales, un departamento y después el
  tipo; el desplegable sigue en ese departamento. (Lo mira Claude con Chrome sin crear el asunto.)

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
