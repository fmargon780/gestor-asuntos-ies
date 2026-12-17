# 1007 — Unir una ficha hecha a mano a otra persona

**Título llano:** Unir una ficha del personal hecha a mano a la persona buena, con sus asuntos
**Para qué:** corregir una ficha hecha a mano repetida (por ejemplo, con una errata en el nombre) pasando sus asuntos y sus carpetas a la ficha buena, sin tocar ficheros y sin perder su teléfono ni su correo.
**Partes:** La ficha hecha a mano, con su fecha de cese (fila 1006) · Unir una ficha hecha a mano a otra persona (esta) · Pasar a Administraciones desde la ficha (fila 1008)

## Lo que escribió Francisco

El aviso de soporte de la idea 1005, copiado entero en `docs/1006-FICHA-A-MANO-CON-CESE.md`. Lo que toca a esta parte: «Blázquez Somorierra, Paula» se dio de alta a mano con una errata; después Séneca trajo a «Blázquez Somosierra, Paula» y quedaron dos fichas.

## Lo que entendió Claude (acordado con Francisco el 17-dic-2026)

- En la ficha de una persona del Personal **dada de alta a mano** hay un botón **«Es la misma persona que…»** (el mismo nombre que ya tiene en las fichas con documento; en una ficha hecha a mano hace esto).
- Abre una ventana con una casilla que se busca escribiendo; salen las demás fichas del Personal (de Séneca o hechas a mano, también las que ya no están en el centro), cada una con su situación en gris.
- Al elegir una, la ventana dice, con números reales: **«Se queda: <la elegida> (Séneca | hecha a mano)»**, **«Pasan a ella: N asuntos abiertos y M archivados; sus carpetas toman su nombre»**, **«Su teléfono y su correo se verán en su ficha»** (si los tiene), **«La ficha hecha a mano deja de salir en las listas»**, y los botones **«Unir»** y **«Cancelar»**.
- Antes de enseñar «Unir», la app comprueba que todo se puede mover: si alguna carpeta chocaría con otra del mismo nombre en su destino, o si otro ordenador tiene abierto uno de esos asuntos, **no aparece «Unir»** y la ventana dice qué asunto es y por qué. Nada se mueve a medias.
- Al unir: los asuntos abiertos pasan a la persona elegida (carpeta y ficha con su nombre); las carpetas archivadas pasan a la carpeta de la persona elegida en el ARCHIVO, con el nombre corregido; **los documentos de dentro no se renombran**. Donde la ficha hecha a mano figure en otros asuntos (relacionados, grupos, asuntos que se repiten), pasa a figurar la elegida.
- La ficha hecha a mano **no se borra**: queda guardada como «unida a <la elegida>», deja de salir en las listas, en las búsquedas y en las etiquetas. No hay botón para deshacer.
- La ficha buena enseña un recuadro **«De la ficha hecha a mano»** con el teléfono, el correo y el puesto que tenía la hecha a mano (solo lo que tenga).
- La unión deja **una línea en la historia de cambios** de la persona elegida: «<fecha> · se unió la ficha hecha a mano «<nombre>» · a mano». **No avisa en Inicio** (opción 1 de Francisco, 17-dic-2026).
- Tras unir se abre la ficha de la persona elegida, con los asuntos de las dos.
- **Otro ordenador con la lista vieja:** si alguien elige la ficha ya unida al crear un asunto, la app vuelve a mirar, avisa «Esta ficha se unió a <la elegida>; el asunto se abre a su nombre» y usa la elegida.

## Casos

- Paula: la ficha hecha a mano «Blázquez Somorierra, Paula» con 1 asunto abierto y 2 archivados se une a «Blázquez Somosierra, Paula» (Séneca, ya no está en el centro): los tres asuntos pasan a ella, con su nombre en las carpetas; la línea queda en su historia; deja de salir en las etiquetas del personal actual.
- Paula ya tiene carpeta propia en el ARCHIVO: las archivadas de la hecha a mano entran en esa carpeta; la carpeta vacía de la hecha a mano desaparece.
- Dos fichas hechas a mano, ninguna de Séneca: se puede elegir la otra; se queda la elegida.
- Uno de los asuntos lo tiene abierto el otro ordenador: no sale «Unir»; la ventana dice cuál y quién lo tiene.
- Una carpeta archivada chocaría con otra del mismo nombre en el destino: no sale «Unir»; la ventana dice cuál.
- La ficha hecha a mano repetida con Séneca con el mismo nombre (fila 1006): se une igual; las carpetas cambian solo si cambia el texto del tercero (por ejemplo, el número del documento al final).
- Ficha hecha a mano sin asuntos: se puede unir (para guardar su teléfono) o borrar con «Borrar», como hoy.

## Pantalla de prueba

- Sin pantalla: boceto acordado en la conversación (ventana «Es la misma persona que…» con buscador y resumen, y recuadro «De la ficha hecha a mano» en la ficha buena).

## Qué NO se hace en esta tarea

- Deshacer una unión.
- Unir fichas de Empresas, Otros, alumnado o tutores legales.
- Que la app proponga sola uniones por nombre parecido.

## Notas técnicas de Claude

- **Necesita la fila 1006**: la marca de ficha a mano y la repetida visible, y `Datos.quitarDeLista` por nombre y documento.
- El botón existe hoy en `js/documento-nuevo-aviso.js` (`botonDeFicha`, solo PERSONAL/TUTORES con documento, para el cambio de documento). Para `p.categoria === 'PERSONAL' && p.deSeneca === false` el botón (mismo id, sin duplicarlo) abre la unión nueva; en las fichas de Séneca sigue como hoy. Código nuevo en un fichero aparte (p. ej. `js/personal-unir.js`, apuntado en su `js/cargar-piezas-N.js`), enganchado por `App.trasPintarFicha`, sin envolver.
- Movimiento de carpetas: reutilizar `TerceroRenombrar.preparar` / `aplicar` (`js/tercero-renombrar.js`), que ya renombra los abiertos por `AsuntoRenombrar`, la carpeta del ARCHIVO con su índice y actualiza relacionados, grupos y recurrentes. Diferencias: (1) si la persona elegida ya tiene carpeta en el ARCHIVO, no se renombra la carpeta entera sino que se trasladan sus subcarpetas dentro (`Carpetas.trasladar`, como `AdministracionesTraer.pasarUno` en `js/administraciones-traer.js` ≈118-135) y se pone al día cada `_ficha.json`; (2) las subcarpetas archivadas cuyo nombre lleva el texto viejo del tercero toman el nuevo; (3) **todas las comprobaciones (choques de nombre, asuntos con presencia de otro ordenador) se hacen antes de mover nada**.
- Marca de unida: columna nueva `Unida a` en `personal.csv` (texto del tercero elegido), escrita por la cola de guardado; `cargarLista`/`cargarPersonal` dejan fuera de `lista` las filas con `Unida a`, pero un `Datos.unidaA(texto)` las encuentra. No se usa `quitarDeLista`.
- Recuadro «De la ficha hecha a mano»: en la ficha de la persona cuyo texto aparece en algún `Unida a`, con Teléfono, Correo y Puesto de esa fila.
- Historia: `CambiosDeDatos` (`js/cambios-de-datos.js`) con una línea de origen `'a-mano'` y un tipo nuevo (p. ej. `union`) cuyo texto es «se unió la ficha hecha a mano «<nombre>»»; con la clave de la persona elegida. Sin pendiente ni aviso en Inicio. Si la ficha hecha a mano tenía líneas en la historia, pasan a la clave de la elegida (como hace `DocumentoNuevo.unir`).
- Crear un asunto (`js/asuntos-nuevo.js`): antes de crear la carpeta, `Datos.olvidar('PERSONAL')` y releer; si el tercero elegido tiene `Unida a`, aviso ámbar con el texto acordado y se crea con la persona elegida.
- Todo lo que escribe mira `SoloConsulta.activo()`; sin permiso de escritura no sale el botón.
- Demostración: una ficha hecha a mano con errata, con un asunto abierto y uno archivado, repetida de una de Séneca con carpeta en el ARCHIVO (`docs/CASOS-DE-PRUEBA.md`).
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- En la ficha hecha a mano con errata de la demostración sale «Es la misma persona que…»; en una de Séneca con documento el botón hace lo de antes (cambio de documento).
- Buscar escribiendo la persona buena, elegirla: la ventana dice qué se queda, cuántos asuntos abiertos y archivados pasan, y lo del teléfono.
- Pulsar «Unir»: se abre la ficha buena con los asuntos de las dos; la carpeta del asunto abierto lleva el nombre bueno; el archivado está dentro de la carpeta de la persona buena en el ARCHIVO.
- La ficha buena enseña «De la ficha hecha a mano» con su teléfono, y en su historia la línea «se unió la ficha hecha a mano …». En Inicio no sale ningún aviso nuevo.
- La ficha hecha a mano ya no sale en «Personas y empresas», ni en las búsquedas de «Nuevo asunto», ni en Etiquetas.
- Con un choque de carpetas preparado en la demostración, la ventana no enseña «Unir» y dice cuál choca; nada se ha movido.

## Qué mirar al terminar

- Unir, en el instituto, la ficha hecha a mano de Paula a la de Séneca y ver que sus asuntos están en la ficha buena.

## Revisión y respuestas durante el trabajo
