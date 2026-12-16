# 997 — Los documentos encuentran a la persona por su número

**Título llano:** Que los documentos encuentren a la persona por su número aunque su nombre haya cambiado
**Para qué:** que un documento no salga sin tutores, con «alumno/a» o con los datos de otra persona cuando la carpeta del asunto todavía lleva un nombre antiguo, y que la casilla Hombre/Mujer no se pierda al cambiar el nombre de una persona.
**Partes:** 1) Los documentos encuentran a la persona por su número (esta fila). 2) La historia de cambios de cada persona y el aviso de Séneca (fila 998). 3) Los cambios de antes y el documento que los justifica (fila 999).

## Lo que escribió Francisco

Aviso de soporte del 16-dic-2026, desde «Personas y empresas» (idea 993):

> ¿Qué podemos hacer para poder tener registrado los cambios de nombre, género, apellidos, etc?

## Lo que entendió Claude (acordado con Francisco el 16-dic-2026)

Esta parte no cambia nada que se vea en pantalla. Arregla dos cosas que hoy fallan cuando una persona cambia de nombre, y que las partes 2 y 3 necesitan:

- Al generar un documento de un asunto, la app busca a su persona primero por el número que lleva al final la carpeta (el Nº de identificación escolar del alumno, los cuatro últimos caracteres del documento del personal y de los tutores, el NIF de la empresa…) y solo si no la encuentra así la busca por el nombre, como hoy. Ejemplo: la carpeta dice «Cordero Navas, Lucía 1139877» y el listado de Séneca ya trae a «Cordero Navas, Leo» con el Nº 1139877: el documento sale con los datos, los tutores y el sexo de Leo.
- Si con el número salen dos personas o ninguna, se sigue como hoy (por el nombre). Nunca se elige a una persona por el nombre de pila solo si el número dice otra cosa.
- Al cambiar con «Cambiar los datos» el nombre de una persona dada de alta a mano que no tiene documento, su casilla Hombre/Mujer sigue con ella (hoy se pierde y sus documentos vuelven a salir con «alumno/a»).

## Pantalla de prueba
- Tarea pequeña: sin pantalla de prueba.

## Qué NO se hace en esta tarea
- La historia de cambios, el aviso de Séneca y la búsqueda por el nombre anterior (fila 998).
- Los cambios de antes y el documento que los justifica (fila 999).

## Notas técnicas de Claude
- `personaDelAsunto` de `js/plantillas-valores.js` (hacia la línea 218): hoy busca con `Datos.buscar` por el texto entero, después sin los dígitos del final y por último por `soloElNombreDe`. Antes de eso, sacar el último trozo del texto del tercero (el que pone `App.textoTercero`, `js/asuntos-nuevo-campos.js`) y buscar en `fuente.lista` la persona cuyo identificador coincide: `Nº Id. Escolar` (alumnado y solicitantes), los cuatro últimos caracteres de `Documento` (personal y tutores, como los pone `App.textoTercero`), `NIF` (empresas). Solo si sale exactamente una. Mirar también la búsqueda gemela de `js/tabla-personas.js` (hacia la línea 156) y cualquier otra que busque a la persona del asunto por `Datos.buscar(…, terceroTexto)`: que todas usen una sola función nueva (por ejemplo `Datos.porNumeroDelTexto(lista, texto)`), no copias.
- `js/genero.js`: `claveDe` usa el documento o, sin documento, el nombre normalizado. En `App.cambiarDatosDelTercero` (`js/tercero-cambiar-datos.js`), si la clave cambia por el nombre, mover en `_GESTOR/sexos.json` el valor de la clave vieja a la nueva (por `ColaGuardado`), antes de pintar la ficha.
- Demostración: un asunto abierto cuya carpeta lleve el nombre antiguo de un alumno de la demo que ya figure con otro nombre en el listado; caso en `docs/CASOS-DE-PRUEBA.md`. Una prueba que genere un documento de ese asunto y compruebe el nombre nuevo, el tutor y la forma en masculino o femenino; otra que cambie el nombre de un «Otros» sin documento y vea que la casilla Hombre/Mujer sigue marcada.
- Sin línea en `js/novedades.js` (no cambia nada visible). Poner al día `docs/contexto/` (el hijo de documentos o de personas que toque) y `docs/CONTEXTO-CORTO.md` si cambia una regla de código.

## Cómo lo comprueba el segundo revisor
- Tarea pequeña: sin segundo revisor (el revisor de `CLAUDE.md`).

## Qué mirar al terminar
- En la demostración, generar un documento del asunto con el nombre antiguo y ver que sale con el nombre actual, su tutor y el masculino o femenino que toca.

## Revisión y respuestas durante el trabajo
- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
