# 1008 — Pasar a Administraciones desde la ficha

**Título llano:** Pasar a Administraciones una ficha del personal hecha a mano por error, con sus asuntos
**Para qué:** que un organismo dado de alta por error como Personal se corrija desde su propia ficha, llevándolo a una Administración que ya existe (con su departamento) o a una nueva, sin tocar ficheros.
**Partes:** La ficha hecha a mano, con su fecha de cese (fila 1006) · Unir una ficha hecha a mano a otra persona (fila 1007) · Pasar a Administraciones desde la ficha (esta)

## Lo que escribió Francisco

El aviso de soporte de la idea 1005, copiado entero en `docs/1006-FICHA-A-MANO-CON-CESE.md`. Lo que toca a esta parte: «DTMa EDU-SG RRHH» es «una administración que por error se ha creado como Personal y no se puede cambiar».

## Lo que entendió Claude (acordado con Francisco el 17-dic-2026)

- En la ficha de una persona del Personal **dada de alta a mano** hay un botón **«Pasar a Administraciones…»** (opción 1 de Francisco: desde la ficha).
- Abre una ventana «¿A qué Administración pasa «<nombre>»?» con dos elecciones:
  - **«A una que ya existe»**: una casilla que se busca escribiendo con los organismos y centros de Administraciones y, al elegir uno, otra casilla que se busca escribiendo con sus departamentos (se puede dejar sin departamento).
  - **«A una nueva»**: nombre corto y clase (Organismo / Centro), como hoy en «Pasar a Administraciones» de Mantenimiento.
- La ventana dice cuántos asuntos abiertos y archivados pasan con ella, y los botones **«Pasar»** y **«Cancelar»**.
- Antes de enseñar «Pasar», la app comprueba que todo se puede mover (choques de nombre de carpeta, asuntos abiertos en otro ordenador); si algo lo impide, no aparece «Pasar» y la ventana dice qué y por qué. Nada se mueve a medias.
- Al pasar: los asuntos abiertos pasan a la Administración elegida, con su departamento si se eligió (es el que usarán sus correos); las carpetas archivadas pasan a la carpeta de esa Administración en el ARCHIVO, con el nombre corregido; donde la ficha figure en otros asuntos (relacionados, grupos, asuntos que se repiten), pasa a figurar la Administración. La ficha del Personal desaparece y se abre la de la Administración.
- La herramienta de Ajustes › Mantenimiento › «Pasar a Administraciones» sigue para Empresas y Otros, y gana también la elección «A una que ya existe» (con departamento).

## Casos

- «DTMa EDU-SG RRHH» con asuntos: «A una que ya existe» › la Delegación › departamento de Recursos Humanos: sus asuntos pasan a la Delegación con ese departamento; no se crea un organismo repetido.
- La Administración aún no existe: «A una nueva», con el nombre corto propuesto a partir del actual.
- Sin asuntos: se pasa igual (queda dada de alta en Administraciones) o se borra con «Borrar», como hoy.
- Un asunto suyo lo tiene abierto el otro ordenador: no sale «Pasar»; la ventana dice cuál.
- La carpeta archivada chocaría con otra del mismo nombre en la de la Administración: no sale «Pasar»; la ventana dice cuál.

## Pantalla de prueba

- Sin pantalla: boceto acordado en la conversación (ventana con «A una que ya existe» + departamento, o «A una nueva»).

## Qué NO se hace en esta tarea

- Pasar a Administraciones fichas de Séneca o de alumnado.
- Cambiar de clase en otras direcciones (de Administraciones a Personal, de Personal a Empresas u Otros).

## Notas técnicas de Claude

- **Necesita la fila 1007**: usa la misma comprobación previa de choques y presencia y el mismo traslado a una carpeta de ARCHIVO que ya existe; no se programan otra vez.
- Base: `AdministracionesTraer.pasarUno` (`js/administraciones-traer.js`). Hoy siempre hace `A.alta` y solo acepta `ORIGENES = ['OTROS', 'EMPRESAS']`. Cambios: (1) aceptar un candidato de PERSONAL hecho a mano (`deSeneca === false`; nunca las de Séneca); (2) aceptar un organismo existente (`id`) y un departamento (`A.departamentoParaFicha`) en vez de `A.alta`; el departamento va a la ficha de cada asunto abierto como lo guarda «Nuevo asunto» desde la fila 987; (3) hacer todas las comprobaciones antes de mover nada (hoy renombra los abiertos y después traslada, y puede quedar a medias); (4) usar `TerceroRenombrar.aplicar` o su parte de relacionados, grupos y recurrentes, que `pasarUno` no actualiza; (5) quitar la fila de `personal.csv` por nombre y documento (fila 1006). La lista de candidatos de Mantenimiento no incluye Personal (se pasa desde la ficha).
- Botón en la ficha por `App.trasPintarFicha`, sin envolver, solo para PERSONAL a mano y sin `SoloConsulta`. Casillas que se buscan escribiendo, no desplegables (regla de toda la app).
- Demostración: una ficha del Personal a mano que es un departamento de una Delegación que ya existe en Administraciones, con un asunto abierto y uno archivado.
- Novedades: una línea en `js/novedades.js`.

## Cómo lo comprueba el segundo revisor

- En la ficha hecha a mano de la demostración que es un organismo sale «Pasar a Administraciones…»; en una de Séneca no sale.
- «A una que ya existe»: buscar escribiendo la Delegación y su departamento; la ventana dice cuántos asuntos pasan.
- «Pasar»: se abre la ficha de la Delegación; el asunto abierto lleva el nombre de la Delegación y su departamento; el archivado está en la carpeta de la Delegación en el ARCHIVO; la ficha ya no sale en Personal.
- «A una nueva» con otra ficha: queda dada de alta en Administraciones con ese nombre corto.
- En Ajustes › Mantenimiento › «Pasar a Administraciones», con una empresa, existe también «A una que ya existe».

## Qué mirar al terminar

- Pasar, en el instituto, «DTMa EDU-SG RRHH» a la Delegación con su departamento de Recursos Humanos y ver que ya no sale en las etiquetas del personal.

## Revisión y respuestas durante el trabajo
