# 870 — Etiquetas para un solo tutor

**Título llano:** Etiquetas para un solo tutor
**Parte de:** tema 852
**Para qué:** poder sacar la etiqueta para uno solo de los tutores legales del alumno (padre, madre o tutor legal), como para los padres elegidos al Consejo Escolar.

## Lo que escribió Francisco
Reflexión del 3-dic-2026: «Etiquetas para un solo tutor. Para qué: poder sacar la etiqueta para uno solo de los tutores del alumno (padre, madre o tutor legal), como para los padres elegidos al Consejo Escolar.»

## Lo que entendió Claude (acordado con Francisco el 4-dic-2026)
- En Etiquetas, pestaña «Tutores legales», el buscador «Buscar a una persona…» encuentra también a los tutores legales por su nombre (desde 3 letras, como hoy).
- La sugerencia de un tutor dice quién es y de quién: «Rocío Ponce Duarte» y, al lado, «tutora de Marina y Pablo Aguilar Ponce» («tutor de …» si es hombre o no se sabe). Las sugerencias de alumnado siguen como hoy, con su unidad.
- Al elegir a un tutor, sale su propia etiqueta con el diseño «Tutores»: solo su nombre, «Tutor de Marina y Pablo Aguilar Ponce» (como hoy con un solo tutor) y la dirección de casa del alumno.
- En la lista con casillas sale como una línea más, con su nombre y «tutora de …». Se desmarca y se quita igual que cualquier otra.
- Elegir a un alumno, un grupo o pegar una lista sigue como hoy: la etiqueta de la familia lleva los dos tutores.
- Si eliges a un tutor y también a su hijo, salen las dos etiquetas: la suya sola y la de la familia. No se juntan.
- Los tutores elegidos así son solo de la pestaña «Tutores legales»: no salen en «Alumnado».
- «Empezar de cero» los quita, y la pantalla los recuerda al volver, como lo demás.
- Qué desaparece de la app: nada.

## Pantalla de prueba
- Sin pantalla: es la pantalla de hoy, con más sugerencias en el buscador de una pestaña.

## Qué NO se hace en esta tarea
- La dirección propia de cada tutor (sigue la del alumno).
- Buscar tutores al pegar una lista.
- Tratamientos («D.», «Dña.») delante de los nombres.

## Notas técnicas de Claude
- La pestaña «Tutores legales» comparte la selección de «Alumnado» (`E.pest.alumnado`). Los tutores sueltos necesitan un almacén propio solo de esa pestaña (por ejemplo `E.tutoresSolos`, clave `t:<documento compactado>` o `t:n:<nombre normalizado>`, la misma de `EtiquetasTutores.tutoresDe`), que no aparezca en «Alumnado». Guardarlo en el trabajo recordado (`guardarTrabajo`/`restaurar`, fila 450) con claves, no con personas; quien ya no esté en los listados no sale. «Empezar de cero» lo vacía.
- Buscador (`buscarPersonas` de `js/etiquetas-pantalla-calculo.js`): con `E.tutores`, añadir a las sugerencias los tutores de todo el alumnado (`Datos.tutoresDe`), sin repetir, cada uno con todos los alumnos que lo tienen (misma clave). Hasta 10 sugerencias en total, como hoy. `elegirPersona` distingue tutor y alumno; «Ya está en la lista» también para un tutor repetido.
- Construcción: `EtiquetasHoja.construir` con `para === 'tutores'` añade una etiqueta por cada tutor suelto marcado, con `valores` de `EtiquetasDatos` de sus hijos (dirección del primero en el orden) y `tutoresNombres` solo con ese nombre, `tutoresDe` «Tutor de …» (texto de `textoFamilia`). Orden: con las demás, en el sitio de su primer hijo; con orden «marcado», por `E.entrada`.
- «tutora de / tutor de» en la sugerencia y en la lista sale del `sexo` del tutor (`M` → «tutora»).
- Código nuevo en `js/etiquetas-tutores.js` (55 líneas). `js/etiquetas-pantalla-vista.js` (329) y `js/etiquetas-pantalla-calculo.js` (252) no deben pasar de 400.
- Demostración: la familia con dos tutores de la fila 721 sirve; apuntar el caso «tutor elegido solo» en `docs/CASOS-DE-PRUEBA.md`.
- Prueba: ampliar `pruebas/etiquetas.mjs` (apartado nuevo): buscar a un tutor por su nombre, elegirlo, etiqueta con su nombre solo; no sale en «Alumnado»; el trabajo recordado lo devuelve; «Empezar de cero» lo quita.
- Actualizar `docs/ETIQUETAS.md` y `docs/contexto/ETIQUETAS.md`, sustituyendo lo viejo. Regla en `docs/reglas-negocio/inicio-tablon-etiquetas.md` («Etiquetas»): ya la pone Claude al pasar la fila a PENDIENTE.
- Línea en `js/novedades.js`: sí, cambia lo que se ve.

## Cómo lo comprueba el segundo revisor
- En «Tutores legales», escribir tres letras del nombre de un tutor de la familia con dos tutores: sale como sugerencia con «tutor de …» o «tutora de …» y sus hijos.
- Elegirlo: sale una etiqueta con solo su nombre, «Tutor de …» y la dirección de casa.
- En la lista con casillas sale como una línea más; al desmarcarlo, su etiqueta desaparece.
- Elegir a un alumno sigue dando la etiqueta de su familia con los dos tutores.
- Ir a «Alumnado»: el tutor elegido no está ni en la lista ni en la hoja.
- Dejar la pantalla y volver: el tutor sigue elegido. «Empezar de cero» lo quita.
- Guardar PDF da las hojas que dice el pie.

## Qué mirar al terminar
- Claude, en la dirección de prueba con la extensión de Chrome: todo lo de la lista anterior.
- Francisco, en la app real: buscar por su nombre a un padre o madre del Consejo Escolar y ver que la etiqueta sale solo a su nombre.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- Revisor (servidor local, copia de demostración): APROBADA a la primera. Coinciden los 7 puntos y las 3 fijas (consola, pantallas, crear y cerrar un asunto). No lo he podido ver: el Consejo Escolar real (solo Francisco, en la app real).
- Detalle: la etiqueta dice siempre «Tutor de …» (como pide el texto), también si el tutor es una mujer; la sugerencia y la lista sí dicen «tutora de …» según el sexo.
