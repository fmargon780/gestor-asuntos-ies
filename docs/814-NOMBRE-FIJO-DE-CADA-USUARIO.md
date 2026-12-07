# 814 — Nombre fijo de cada usuario

**Título llano:** Nombre fijo de cada usuario
**Para qué:** que el nombre de cada usuario al entrar en la app no dependa de cómo lo escriba ese día (mayúsculas, tildes, segundos nombres, uno o dos apellidos).

## Lo que escribió Francisco

Aviso de usuario (propuesta de mejora), Inicio, 11-nov-2026 (idea 610, tema 625):

> El nombre de los usuarios del programa al inicio no debería estar sujeto al capricho de cómo escribe cada uno su nombre ese día (Mayúsculas, tildes, segundos nombres, uno o dos apellidos)

## Lo que entendió Claude (acordado con Francisco el 29-nov-2026)

- La única lista de nombres es la de Ajustes › El centro › «Quién usa la aplicación».
- **Al entrar, el nombre se elige de esa lista.** Desaparecen «Otro…» y la casilla «Tu nombre» para escribir.
- **Solo con la lista vacía** (la primera vez de todas, en una carpeta sin nadie) sale la casilla para escribir el nombre, como hoy.
- Entrar ya no apunta nombres nuevos en la lista.
- **Una persona nueva la da de alta Administración** en Ajustes, con «+ Añadir persona», como hoy.
- El ordenador recuerda el último nombre elegido, como hoy. Si ese nombre se ha unido a otro (abajo), sale elegido el bueno.
- **Unir nombres repetidos** (Francisco eligió «1»: en esta idea). En «Quién usa la aplicación», cada nombre lleva en su «⋮» la opción «Es la misma persona que…», que pregunta cuál es el bueno, entre los demás nombres de la lista.
  - El nombre repetido deja de salir al entrar y en la lista de Ajustes; el bueno queda con una línea debajo, en gris: «También: Francisco, francisco m.».
  - Su perfil y su correo pasan al bueno si el bueno no tiene; si los dos tienen, se queda el del bueno.
  - La app reconoce a esa persona en lo que hizo con el nombre repetido: sus encargos (un directivo sigue viendo los asuntos de sus encargos), sus notas privadas del tablón, sus «Entendido» de los avisos del tablón y sus columnas de Inicio.
  - Se deshace desde el mismo «⋮» del bueno: «Separar <nombre>».
- **Lo ya escrito no se cambia:** notas, historiales, Registro, papelera y llamadas siguen diciendo el nombre que se usó entonces (regla de la fila 72).

## Pantalla de prueba

- Sin pantalla: el cambio es una lista donde antes había una casilla, y una opción más en un menú que ya existe.

## Qué NO se hace en esta tarea

- Reescribir los nombres ya guardados en notas, historiales y fichas.
- Que la comparación pase por alto tildes y mayúsculas al entrar: con la lista cerrada no hace falta.

## Notas técnicas de Claude

- `_GESTOR/usuarios.json` pasa a `{ nombres: [...], uniones: { "<repetido>": "<bueno>" } }`; un fichero sin `uniones` vale igual. Las uniones se funden por clave en un conflicto, como `perfiles.json` (`Perfil.fusionarConflicto`). Todo guardado, por `ColaGuardado`.
- `Usuarios`: añadir `principalDe(nombre)` (sigue la cadena de uniones, sin bucles), `esLaMisma(a, b)` (mismo principal), `nombresParaEntrar()` (sin los repetidos), `unir(repetido, bueno)` y `separar(repetido)`. Un nombre unido no puede ser «bueno» de otra unión: se une al principal.
- Pantalla de entrada (`App.pintarListaUsuarios`, `js/nucleo.js`, `index.html`): con nombres, solo el desplegable, sin «Otro…», y `#campo-usuario` oculto; sin nombres, como hoy. `btn-entrar` no entra con el desplegable vacío. El nombre guardado en `Almacen` (`'usuario'`) se pasa por `principalDe` al pintar.
- Quitar la llamada a `Usuarios.anadirSiHaceFalta` del entrar (`js/nucleo.js`, hacia la línea 295), salvo con la lista vacía (para que el primer nombre quede apuntado). Ajustes («+ Añadir persona») la sigue usando.
- `App.E.usuario` es siempre el nombre bueno (el elegido ya lo es).
- Cada sitio que pregunta «¿es esta persona yo?» compara con `Usuarios.esLaMisma`, no con `===` ni con `U.normalizar`: `js/encargos.js` (`e.de === nombre`), `js/perfil.js` (`veAsunto`), `js/tablon.js` (líneas 69 y 144), `js/tablon-compacto.js` (línea 80), `js/tablon-avisos.js` («Entendido»). Buscar con `grep` si hay más antes de dar la lista por cerrada y apuntarlas en la revisión.
- Columnas de Inicio (`js/inicio-columnas.js`): si el fichero o la clave local del nombre bueno no existen, leer los de sus repetidos (el primero que exista); se guarda siempre con el bueno.
- `perfiles.json`: al unir, mover perfil y correo con `Perfil.guardar` si el bueno no los tiene, y borrar la entrada del repetido.
- Ajustes (`js/perfil-ajustes.js`, 97 líneas): «⋮» por fila con «Es la misma persona que…» (casilla que se busca escribiendo, con los demás nombres buenos) y, en el bueno con uniones, «Separar <nombre>». La línea gris «También: …». `Perfil.resumen` cuenta solo los buenos.
- Copia de pruebas: añadir a `docs/CASOS-DE-PRUEBA.md` y a la demo un `usuarios.json` con dos repetidos de un mismo nombre, uno unido y otro sin unir, y una nota privada del tablón y un encargo escritos con el repetido.
- Novedades: una línea en `js/novedades.js`.
- Tope de 400 líneas: si `js/usuarios.js` o `js/perfil-ajustes.js` crecen mucho, la parte de unir va a `js/usuarios-unir.js` (apuntado en su `js/cargar-piezas-N.js`).

## Cómo lo comprueba el segundo revisor

- En la entrada, con nombres en la lista, no hay «Otro…» ni casilla para escribir, y no se entra sin elegir.
- Con la lista vacía sale la casilla y el nombre escrito queda apuntado.
- Entrar con un nombre ya no añade nada a `usuarios.json`.
- «Es la misma persona que…» une: el repetido desaparece de la entrada y de Ajustes, y sale en «También: …».
- El perfil y el correo pasan al bueno cuando el bueno no tiene.
- Un directivo unido sigue viendo el asunto de un encargo hecho con su nombre repetido.
- Una nota privada del tablón escrita con el repetido la ve y la puede tocar el bueno; un «Entendido» dado con el repetido no vuelve a salir.
- Las columnas de Inicio guardadas con el repetido salen al entrar con el bueno.
- «Separar» lo deja como antes de unir.
- Un ordenador que recordaba el nombre repetido entra con el bueno elegido.
- Notas e historiales antiguos siguen diciendo el nombre de entonces.

## Qué mirar al terminar

- En la dirección de prueba (demostración): la entrada solo deja elegir; en Ajustes, unir y separar los repetidos inventados. Lo mira Claude con la extensión de Chrome.
- En la app de verdad, Francisco: en Ajustes › El centro › «Quién usa la aplicación», unir los nombres repetidos que haya. Es lo único que solo puede hacer él, porque los nombres reales solo están en su carpeta.

## Revisión y respuestas durante el trabajo

- (las apunta Claude Code, para Claude: qué ha hecho, qué no ha podido ver y sus dudas)
- 7-dic-2026, revisor local con contexto limpio: **APROBADA a la primera** (11 puntos y las 3 fijas). Todo coincide. **No lo ha podido ver:** un «Entendido» real de un aviso del tablón dado con el nombre repetido (no había ninguno a la vista en la demo); lo cubre `pruebas/nombre-fijo-de-cada-usuario.mjs` (`Tablon.atendidaPorMi`). La lista vacía la simuló por código.
- Decisiones de la sesión: (1) si el nombre con el que se entra no está en la lista (carpeta sin permiso al pintar y casilla visible), no se entra y se vuelve a pintar la lista con un aviso. (2) «Separar» no devuelve el perfil ni el correo que pasaron al bueno al unir; solo vuelve a sacar el nombre. (3) En la copia de pruebas, entrar otra vez con otro nombre (`Demo.entrarComo`, `&usuario=`) lo da de alta antes, como lo haría Administración. (4) La demo trae «Marta Ruiz» (con «marta ruiz» unido y «Marta R.» sin unir) y «Secretario de prueba» (con «Secretario prueba» unido y un encargo); `pruebas/perfil.mjs` cuenta ahora esos dos nombres más.
- Pruebas: `usuarios`, `perfil`, `nombre-fijo-de-cada-usuario`, encargos, tablón, conflictos, inicio-columnas, entrar, solo-consulta, liquidar y demo en verde; `tipos-nombre` falla igual en `main` sin este cambio (fila 878).
