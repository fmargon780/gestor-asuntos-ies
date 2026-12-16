# 1003 — Los cambios de datos de los tutores legales y del documento del alumno

**Título llano:** Que quede registrado cuando un tutor legal cambia de nombre, apellidos o sexo
**Para qué:** que la app apunte en la historia de cada tutor legal los cambios que trae Séneca en el listado del alumnado, avise solo cuando el tutor tiene carpetas, y que la historia del alumno guarde también su cambio de documento (de NIE a DNI).
**Partes:** 1) Los cambios de datos de los tutores legales (esta fila). 2) Reconocer a la misma persona cuando cambia de documento (fila 1004).

## Lo que escribió Francisco

Tema 1002 (reflexión del 16-dic-2026), que reúne dos ideas:

> 1000 · Reconocer como la misma persona a quien cambia de documento (de NIE a DNI): hoy la app la vería como una persona nueva y su carpeta cambiaría de número
>
> 1001 · Detectar también los cambios de nombre o de sexo de los tutores legales que vienen en el listado del alumnado y apuntarlos en su historia

En el debate eligió «1»: que la historia del alumno guarde también la línea de su cambio de documento.

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)

**Los tutores legales.** Cuando llega un listado de alumnado de Séneca (por el Centro de datos o subido a mano), la app compara también a los tutores legales, reconocidos por su documento, igual que hoy compara al alumnado por su Nº escolar:
- Si un tutor que ya estaba trae otro nombre, otros apellidos u otro sexo, se apunta sola la línea en su historia, como en el alumnado: «17-dic-2026 · nombre: Mari → María · lo trajo Séneca». La ficha del tutor en «Personas y empresas» enseña la tarjeta «Cambios de sus datos» igual que la del alumno.
- El aviso de Inicio («Han cambiado los datos de una tutora legal: Ruiz Benítez, María (DNI …456K). Antes: …»; «de un tutor legal» si es hombre o no se sabe) y su ventana con «Adelante» y «Ahora no» salen **solo si el tutor tiene carpetas**: algún asunto abierto suyo o su carpeta en ARCHIVO › TUTORES LEGALES. Sin carpetas, la línea queda apuntada y no hay aviso (en un listado hay cientos de tutores y casi ninguno es parte de un asunto).
- La ventana y «Adelante» son los mismos de hoy para el alumnado: renombran sus asuntos abiertos y su carpeta del ARCHIVO; los cerrados de dentro no se tocan.
- Como en el alumnado: un cambio solo de mayúsculas, tildes o espacios no es un cambio; las altas y bajas de tutores no son cambios; más de diez cambios con aviso en un mismo listado dan un solo aviso, «Séneca parece haber cambiado su forma de escribir los nombres (N personas)».
- Un tutor que figura en dos alumnos (hermanos) es una sola persona: una sola línea y, si toca, un solo aviso.

**El documento del alumno.** Si un alumno que ya estaba (mismo Nº escolar) trae otro documento de identidad, se apunta sola en su historia la línea «17-dic-2026 · documento: Y1234567X → 45123456K · lo trajo Séneca». Sin aviso: su carpeta no cambia, porque va por el Nº escolar. Pasar de no tener documento a tenerlo no es un cambio (no deja línea).

## Pantalla de prueba
- No se pidió: Francisco aprobó el 16-dic-2026 lo descrito arriba (la ventana es la del alumnado, ya publicada en la fila 998).

## Qué NO se hace en esta tarea
- Reconocer a la misma persona cuando un tutor o una persona del personal cambia de documento (fila 1004).
- Renombrar asuntos cerrados o documentos ya hechos.

## Notas técnicas de Claude
- Todo sale de lo hecho en la fila 998: `CambiosDeDatos` (`js/cambios-de-datos.js`), `CambiosDeDatosDetectar` (`js/cambios-de-datos-detectar.js`), `CambiosDeDatosAviso` (`js/cambios-de-datos-aviso.js`), `CambiosDeDatosFicha` y `TerceroRenombrar`. No se programa otra ventana ni otro renombrado.
- **Detección de tutores:** en `CambiosDeDatosDetectar.despues`, cuando la clase es ALUMNADO, construir con `PersonasFamilias.indice(lista, true)` el índice de tutores de la foto de antes y el de la de después (la foto ya guarda `campos`, que es lo que lee `Datos.tutoresDe`), emparejar por su clave de documento (`d:<documento compacto>`; los que no tienen documento no se comparan) y comparar nombre (con `nombreApellidos`, «Apellidos, Nombre», para que `diferencias` parta igual que en el resto) y sexo (`Datos.sexoNormalizado`). Categoría `TUTORES LEGALES`; `numeroDe` ya la reconoce por `documento`. `textoAntes`/`textoDespues` con `Nombres.terceroTutor`. Una función pura nueva (por ejemplo `CambiosDeDatos.compararTutores(indiceAntes, indiceDespues)`), con su prueba sin navegador.
- **Aviso solo con carpetas:** para las pendientes de `TUTORES LEGALES`, antes de registrar el aviso mirar con `TerceroRenombrar.preparar` si hay afectados o carpeta en el ARCHIVO; sin ninguno, se apunta la línea pero no la pendiente (o la pendiente se quita al momento). Las demás categorías siguen como hoy. Lo de «más de diez» cuenta solo las que dan aviso.
- **Texto del aviso:** `textoAviso` gana la categoría TUTORES LEGALES («de una tutora legal» con sexo M, «de un tutor legal» en otro caso), con el DNI entero como en la ficha del tutor.
- **Documento del alumno:** en la misma comparación de ALUMNADO, `window.Dni.de(p)` de antes y de después (la foto ya lleva `campos`); si los dos tienen valor y difieren sin contar espacios, puntos, guiones ni mayúsculas, línea `{ dato: 'documento', antes, despues }` de origen `seneca`, sin pendiente. `textoDeCambios` gana la etiqueta `documento: 'documento'`. Una línea por alumno aunque cambien también nombre o sexo (los cambios van juntos en la misma línea; la pendiente con aviso solo si hay nombre, apellidos o sexo).
- **Ficha del tutor:** la tarjeta se engancha por `App.trasPintarFicha`; comprobar que la ficha de TUTORES LEGALES la pinta (la clave del tutor es `TUTORES LEGALES:<documento limpio>`, la misma que da `CambiosDeDatos.claveDe` con su `documento`). Si su ficha no pasa por ese punto, engancharla sin envolver.
- La búsqueda por nombre anterior de «Personas y empresas» vale también para los tutores (misma historia).
- Demostración (también la grande): un listado de alumnado de prueba con una tutora con asunto abierto y carpeta en el ARCHIVO que cambia de nombre, un tutor sin carpetas que cambia de sexo y un alumno que pasa de NIE a DNI; casos en `docs/CASOS-DE-PRUEBA.md` (junto a `?cambios=1`).
- Ficheros nuevos o tocados por debajo de 400 líneas (`js/tutores-legales.js` está en 386: no se le añade nada). Línea en `js/novedades.js`. `docs/VOCABULARIO.md` si hace falta «tutora legal». Poner al día `docs/contexto/PERSONAS.md` o `docs/contexto/TUTORES-Y-ADMINISTRACIONES.md`, `docs/contexto/QUE-ESTA-HECHO.md` y `docs/CONTEXTO-CORTO.md`.

## Cómo lo comprueba el segundo revisor
- Con el listado de prueba: en Inicio sale «Han cambiado los datos de una tutora legal: …» para la tutora con carpetas.
- Al pulsarlo, la ventana es la misma que la del alumnado: qué ha cambiado, sus carpetas (el asunto abierto y la del ARCHIVO), «Adelante» y «Ahora no»; «Adelante» renombra las dos y quita el aviso.
- El tutor sin carpetas no tiene aviso en Inicio, pero su ficha tiene la tarjeta «Cambios de sus datos» con la línea del sexo y «lo trajo Séneca».
- La ficha del alumno que pasó de NIE a DNI tiene la línea «documento: … → … · lo trajo Séneca» y no hay aviso por él.
- Buscar en «Personas y empresas» por el nombre anterior de la tutora la encuentra, con «antes: …» debajo.
- Un cambio solo de tildes o mayúsculas en un tutor no deja línea ni aviso.
- En «solo consulta», la ficha del tutor enseña la tarjeta y la ventana se abre sin botones.

## Qué mirar al terminar
- La próxima vez que Séneca traiga un cambio de nombre o de sexo de un tutor con asuntos, el aviso de Inicio y la tarjeta de su ficha.

## Revisión y respuestas durante el trabajo
- (16-dic-2026) Revisor independiente en local: APROBADA, los 8 puntos y las 3 fijas BIEN. Solo consulta lo montó pausando la protección mientras traía el listado (`&consulta=1` no existe); el resto, tal cual.
- Hecho: línea de historia de tutores (por documento, una por persona aunque sea de dos hermanos), aviso solo con carpetas (asunto abierto o ARCHIVO › TUTORES LEGALES), línea de documento del alumno sin aviso. El aviso lleva el DNI entero (las notas técnicas), no «…456K» como en el ejemplo.
- Dudas para Claude: (1) tras «Adelante» el aviso verde dice «1 carpeta» aunque se renombran dos (el asunto abierto y la del ARCHIVO): es de la fila 998 (cuenta solo las abiertas), no se ha tocado. (2) «Colgar el documento…» (fila 999) está en «No usar» de VOCABULARIO: anterior a esta fila.
- La prueba `tutores-legales.mjs` fallaba en `main` desde las filas 998 y 999 (dos ficheros que listan solo alumnado y personal salían como «lista de todas las categorías»); se añadieron a su excepción, como en la fila 584.
